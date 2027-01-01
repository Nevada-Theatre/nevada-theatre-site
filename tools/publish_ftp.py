#!/usr/bin/env python3
"""Copy the finished site to the theatre's web host (HostRocket) over an encrypted FTP connection.

Run by .github/workflows/hostrocket.yml. The login comes from GitHub's encrypted secrets and is limited, on the
host's side, to the new site's own folder. On top of that, this script:
  - stops if the folder it lands in looks like WordPress or the top of the hosting account
  - uploads only files that changed since last time
  - removes only files it uploaded itself earlier, listed in .publish-manifest.json; it never touches anything else

Usage: FTP_USER=... FTP_PASSWORD=... python3 tools/publish_ftp.py --from _site --host sh2.hostrocket.com
"""
import argparse, ftplib, hashlib, io, json, os, pathlib, ssl, sys

MANIFEST = ".publish-manifest.json"
TEMP = ".publish-upload.tmp"
NOT_OURS = {"wp-config.php", "wp-admin", "wp-content", "wp-includes", "wp-login.php", "public_html", "private_html", "domains", "public_ftp", "backups"}


class Host(ftplib.FTP_TLS):
    """FTP_TLS, plus reusing the login's TLS session for each file, which many hosts insist on."""
    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session)
        return conn, size


def connect(a):
    ctx = ssl.create_default_context(cafile=a.ca)  # checks the host's certificate; there is no unencrypted fallback
    ctx.maximum_version = ssl.TLSVersion.TLSv1_2  # session reuse is unreliable with TLS 1.3
    ftp = Host(context=ctx, timeout=60)
    ftp.connect(a.host, a.port)
    ftp.login(os.environ["FTP_USER"], os.environ["FTP_PASSWORD"])
    ftp.prot_p()
    return ftp


def check_folder(ftp):
    try: names = {n for n, _ in ftp.mlsd()}
    except ftplib.error_perm: names = {n.rstrip("/").rsplit("/", 1)[-1] for n in ftp.nlst()}  # older servers; if this fails too, we stop here and nothing is changed
    bad = sorted(names & NOT_OURS)
    if bad:
        sys.exit(f"STOPPED, nothing was changed: this login opens a folder containing {', '.join(bad)}. It must open only the new site's own folder.")


def read_manifest(ftp):
    buf = io.BytesIO()
    try: ftp.retrbinary(f"RETR {MANIFEST}", buf.write)
    except ftplib.error_perm: return {}  # first publish
    return json.loads(buf.getvalue())


def write_manifest(ftp, files):
    ftp.storbinary(f"STOR {TEMP}", io.BytesIO(json.dumps(files, indent=0, sort_keys=True).encode()))
    ftp.rename(TEMP, MANIFEST)


def make_folders(ftp, path, made):
    parts = path.split("/")[:-1]
    for i in range(1, len(parts) + 1):
        d = "/".join(parts[:i])
        if d in made: continue
        try: ftp.mkd(d)
        except ftplib.error_perm: pass  # already there; if it really failed, the upload right after says so
        made.add(d)


def order(path):
    """Settings first, then pictures, scripts and data, then pages, so no page appears before what it needs."""
    return (path != ".htaccess", path == "version.txt", path.endswith(".html"), path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--from", dest="src", default="_site")
    ap.add_argument("--host", required=True)
    ap.add_argument("--port", type=int, default=21)
    ap.add_argument("--ca", help="certificate file to trust, for local testing only")
    a = ap.parse_args()
    src = pathlib.Path(a.src)
    new = {p.relative_to(src).as_posix(): hashlib.sha1(p.read_bytes()).hexdigest() for p in src.rglob("*") if p.is_file()}
    if "index.html" not in new: sys.exit("STOPPED, nothing was changed: the site was not built.")

    ftp = connect(a)
    check_folder(ftp)
    old = read_manifest(ftp)
    changed = sorted((p for p in new if old.get(p) != new[p]), key=order)
    gone = sorted(p for p in old if p not in new)
    if not changed and not gone: return print("Nothing has changed since the last publish.")
    print(f"{len(changed)} files to upload, {len(gone)} to remove, {len(new) - len(changed)} unchanged")
    write_manifest(ftp, {**{p: "" for p in changed}, **{p: h for p, h in old.items() if new.get(p, h) == h}})  # if this run is cut short, the next one still knows every file

    made = set()
    for n, path in enumerate(changed, 1):
        for attempt in (1, 2, 3):
            try:
                make_folders(ftp, path, made)
                with open(src / path, "rb") as f: ftp.storbinary(f"STOR {TEMP}", f)
                ftp.rename(TEMP, path)  # visitors never get a half-uploaded file
                break
            except (OSError, EOFError, ftplib.error_temp) as err:
                if attempt == 3: raise
                print(f"  {path}: {err}; connecting again")
                ftp.close(); ftp = connect(a); check_folder(ftp)
        if n % 50 == 0: print(f"  {n} of {len(changed)}")
    for path in gone:
        try: ftp.delete(path)
        except ftplib.error_perm as err: print(f"  could not remove {path}: {err}")
    for d in sorted({"/".join(p.split("/")[:i]) for p in gone for i in range(1, p.count("/") + 1)}, key=len, reverse=True):
        try: ftp.rmd(d)  # the host refuses unless the folder is empty
        except ftplib.error_perm: pass
    write_manifest(ftp, new)
    ftp.quit()
    print("Published.")


if __name__ == "__main__":
    main()
