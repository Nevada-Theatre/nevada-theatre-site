#!/usr/bin/env python3
"""Copy every picture the site still loads from the old WordPress site into this repository.

Finds each https://nevadatheatre.com/wp-content/uploads/... address used by the pages, the data
files and the scripts, downloads the picture into assets/wp/ (same folders as on WordPress) and
rewrites the address to point at the local copy. Safe to run again: pictures already copied are
skipped, and an address whose download fails is left as it is and listed at the end.

Run it from the "Copy images from WordPress" action (Actions tab) or: python3 tools/import_wp_images.py
Add --dry-run to only list what would be copied. Must be done BEFORE WordPress is switched off.
"""
import argparse, pathlib, re, sys, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
PREFIX = "https://nevadatheatre.com/wp-content/uploads/"
LOCAL = "assets/wp/"
URL = re.compile(re.escape(PREFIX) + r"[A-Za-z0-9_./%@+-]+\.(?:jpe?g|png|gif|webp|svg)", re.I)
VIA_IMG = re.compile(r"\$\{IMG\}([A-Za-z0-9_./%@+-]+\.(?:jpe?g|png|gif|webp|svg))", re.I)  # site.js: `${IMG}2021/09/x.png`
IMG_CONST = 'const IMG = "' + PREFIX + '"'
SKIP_DIRS = {".git", "_site", "node_modules", "__pycache__"}
ME = pathlib.Path(__file__).resolve()

def text_files():
    for p in ROOT.rglob("*"):
        if p.is_file() and p.suffix in {".html", ".js", ".css", ".json", ".py"} and p.resolve() != ME and not (SKIP_DIRS & set(p.relative_to(ROOT).parts)):
            yield p

def fetch(url, dest):
    if dest.exists() and dest.stat().st_size: return True
    try:
        req = urllib.request.Request(urllib.parse.quote(url, safe=":/%"), headers={"User-Agent": "Mozilla/5.0 (site image copy)"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        if not data or "html" in (r.headers.get("Content-Type") or ""): raise ValueError("not a picture")
        dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(data)
        return True
    except Exception as e:
        print(f"  FAILED {url}: {e}"); return False

def main():
    dry = argparse.ArgumentParser(); dry.add_argument("--dry-run", action="store_true"); dry = dry.parse_args().dry_run
    files = {p: p.read_text(encoding="utf-8") for p in text_files()}
    urls = sorted({m.group(0) for s in files.values() for m in URL.finditer(s)})
    via = sorted({m.group(1) for s in files.values() for m in VIA_IMG.finditer(s)})
    wanted = sorted(set(urls) | {PREFIX + v for v in via})
    print(f"{len(wanted)} WordPress pictures in use")
    if dry: print("\n".join(wanted)); return 0
    local = lambda u: LOCAL + urllib.parse.unquote(u[len(PREFIX):])
    ok = {u for u in wanted if fetch(u, ROOT / local(u))}
    for p, s in files.items():
        new = URL.sub(lambda m: local(m.group(0)) if m.group(0) in ok else m.group(0), s)
        if all(PREFIX + v in ok for v in via): new = new.replace(IMG_CONST, f'const IMG = "{LOCAL}"')
        if new != s: p.write_text(new, encoding="utf-8"); print("updated", p.relative_to(ROOT))
    failed = [u for u in wanted if u not in ok]
    print(f"Copied {len(ok)} of {len(wanted)}." + (" Still on WordPress:\n" + "\n".join(failed) if failed else " Nothing loads from WordPress any more."))
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
