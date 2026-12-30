#!/usr/bin/env python3
"""Pull the latest Instagram posts into data/instagram.json (+ images in assets/ig/).
Run by .github/workflows/instagram.yml every night. Needs env IG_TOKEN (long-lived
Instagram User token with instagram_business_basic). Prints a refreshed token to
$GITHUB_OUTPUT as new_token when the token was refreshed."""
import json, os, pathlib, sys, urllib.parse, urllib.request

API = "https://graph.instagram.com"
ROOT = pathlib.Path(__file__).resolve().parent.parent
TOKEN = os.environ.get("IG_TOKEN", "")
if not TOKEN:
    print("Instagram is not connected yet (no IG_TOKEN secret), so there is nothing to update. See README > Instagram feed.")
    sys.exit(0)
COUNT = 8

def get(url, **params):
    q = urllib.parse.urlencode({**params, "access_token": TOKEN})
    with urllib.request.urlopen(f"{url}?{q}", timeout=30) as r:
        return json.load(r)

me = get(f"{API}/me", fields="user_id,username,biography")
media = get(f"{API}/me/media", fields="id,caption,media_type,media_url,thumbnail_url,permalink,timestamp", limit=COUNT)["data"]

imgdir = ROOT / "assets" / "ig"
imgdir.mkdir(parents=True, exist_ok=True)
keep, posts = set(), []
for m in media[:COUNT]:
    src = m.get("thumbnail_url") if m["media_type"] == "VIDEO" else m.get("media_url")
    if not src:
        continue
    name = f"{m['id']}.jpg"
    path = imgdir / name
    if not path.exists():
        urllib.request.urlretrieve(src, path)
    keep.add(name)
    cap = (m.get("caption") or "").strip()
    posts.append({"url": m["permalink"], "image": f"assets/ig/{name}",
                  "caption": cap[:140] + ("…" if len(cap) > 140 else ""),
                  "video": m["media_type"] == "VIDEO", "date": m.get("timestamp", "")[:10]})
for f in imgdir.glob("*.jpg"):  # drop images no longer shown
    if f.name not in keep:
        f.unlink()

out = ROOT / "data" / "instagram.json"
old = json.loads(out.read_text()) if out.exists() else {}
profile = old.get("profile", {})
profile.update({"username": me.get("username", profile.get("username")),
                "url": f"https://www.instagram.com/{me.get('username')}/"})
if me.get("biography"):
    profile["bio"] = me["biography"]
out.write_text(json.dumps({"_readme": old.get("_readme", "Latest Instagram posts, refreshed nightly by GitHub Actions."),
                           "profile": profile, "posts": posts}, indent=2, ensure_ascii=False) + "\n")
print(f"Saved {len(posts)} posts")

# Refresh the token (valid 60 days from each refresh); only needed occasionally.
if os.environ.get("REFRESH") == "1":
    try:
        new = get(f"{API}/refresh_access_token", grant_type="ig_refresh_token")["access_token"]
    except Exception as e:  # e.g. token younger than 24h; try again next week
        print(f"Token refresh skipped: {e}", file=sys.stderr); sys.exit(0)
    with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as gh:
        print(f"::add-mask::{new}")
        gh.write(f"new_token={new}\n")
