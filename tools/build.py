#!/usr/bin/env python3
"""Build the published site into an output folder.

Run automatically by .github/workflows/deploy.yml on every change. Nobody needs to run it by hand.
From data/events.json it makes, with no extra input:
  - a finished page for every show at events/<id>/ (readable by search engines without JavaScript)
  - schema.org Event data on each of those pages, one entry per performance, so Google can list the shows
  - a title, description, canonical link and share image (Open Graph / Twitter) on every page
  - plain links to every upcoming show on the home, events and calendar pages, and the gallery photos,
    so search engines find them without running JavaScript or pressing any button
  - small WebP copies of every photo and poster, in several sizes, so each screen downloads only what it needs
  - sitemap.xml, robots.txt, a 404 page, and redirects from old addresses (data/redirects.json)

Usage: python3 tools/build.py --out _site --url https://nevadatheatre.com
"""
import argparse, datetime, hashlib, html, json, math, pathlib, re, shutil
from zoneinfo import ZoneInfo
try: from PIL import Image, ImageEnhance, ImageFilter, ImageOps
except ImportError: Image = None  # shows then share their plain poster

ROOT = pathlib.Path(__file__).resolve().parent.parent
TZ = ZoneInfo("America/Los_Angeles")
NAME = "Nevada Theatre"
DEFAULT_VENUE = json.loads((ROOT / "data" / "venue.json").read_text())  # every event is here unless it has its own "venue"

def place(v, kind="Place"):
    """schema.org location from a venue entry (data/venue.json or an event's own "venue")."""
    out = {"@type": kind, "name": v["name"],
           "address": {"@type": "PostalAddress", "streetAddress": v.get("street", ""), "addressLocality": v.get("city", ""),
                       "addressRegion": v.get("region", ""), "postalCode": v.get("postalCode", ""), "addressCountry": v.get("country", "US")}}
    digits = re.sub(r"\D", "", v.get("phone") or "")
    if len(digits) == 10: out["telephone"] = f"+1-{digits[:3]}-{digits[3:6]}-{digits[6:]}"
    return out

VENUE = place(DEFAULT_VENUE, "PerformingArtsTheater")
venue_of = lambda e: e["venue"] if (e.get("venue") or {}).get("name") else DEFAULT_VENUE
venue_line = lambda v: ", ".join(x for x in [v.get("street"), ", ".join(y for y in [v.get("city"), " ".join(z for z in [v.get("region"), v.get("postalCode")] if z)] if y)] if x)
DEFAULT_IMAGE = "assets/share.jpg"  # share picture for pages and for events with no poster
PAGES = {  # page file -> (title, description)
    "index.html": ("Nevada Theatre · Live Theatre, Music & Film in Nevada City, CA", "The Nevada Theatre is the oldest continuously operated theatre venue on the West Coast. Live theatre, music, film and events in downtown Nevada City, California."),
    "events.html": ("Upcoming Events & Tickets · Nevada Theatre, Nevada City, CA", "Every upcoming show, concert, film and performance at the Nevada Theatre in Nevada City, California, with dates, times and tickets."),
    "calendar.html": ("Event Calendar · Nevada Theatre, Nevada City, CA", "Month-by-month calendar of events at the Nevada Theatre, including Onyx Downtown films and National Theatre Live screenings."),
    "gallery.html": ("Photo Gallery & Mural · Nevada Theatre, Nevada City, CA", "Photos of the renovated Nevada Theatre interior and the auditorium mural by Sarah Coleman."),
    "contact.html": ("Contact & Theatre Rental · Nevada Theatre, Nevada City, CA", "Contact the Nevada Theatre at 401 Broad Street, Nevada City, CA. Phone, email, office hours, rental inquiries and donations."),
}
SKIP = {"tools", "hosting", ".github", ".git", "README.md", "_site", "event.html"}
LIVE = re.compile(r"^https://nevadatheatre\.com$", re.I)  # the only address search engines should list; any other, or a folder inside it, is a test copy
HOST_RULES = r"""# Made by tools/build.py for the theatre's web host. Changes made here are overwritten on the next publish.
Options -Indexes
DirectoryIndex index.html
# The file's real place on the host: HostRocket's server does not find it through the launch rules
ErrorDocument 404 /newsite/404.html
# Having its own (empty) rules keeps WordPress's rules, one folder up, out of this folder
RewriteEngine On
<Files ".publish-manifest.json">
  Require all denied
</Files>
<IfModule mod_expires.c>
  ExpiresActive Off
</IfModule>
<IfModule mod_headers.c>
  # Edits show right away; pictures whose address changes with their content are kept for a year
  Header set Cache-Control "no-cache"
  <FilesMatch "-[0-9a-f]{{8}}(-[0-9]+)?\.(webp|jpg)$">
    Header set Cache-Control "public, max-age=31536000"
  </FilesMatch>
{test}</IfModule>
"""
esc = lambda s: html.escape(str(s or ""), quote=True)


def paragraphs(e):
    d = e.get("description") or e.get("summary") or ""
    return [p for p in (d if isinstance(d, list) else [d]) if p]

def full_title(e):
    pres = re.sub(r"\s*presents$", "", e.get("presenter") or "", flags=re.I)
    return f"{pres} presents {e['title']}" if pres else e["title"]

def when(p):
    return datetime.datetime.fromisoformat(f"{p['date']}T{p.get('time') or '00:00'}").replace(tzinfo=TZ)

def ends(p):
    """When a performance finishes, or None. An end at or before the start is after midnight."""
    if not p.get("end"): return None
    start, end = when(p), when({**p, "time": p["end"]})
    return end if end > start else (end + datetime.timedelta(days=1))

def times(p):
    return nice(when(p))[1] + (f" – {nice(ends(p))[1]}" if p.get("end") else "")

def performer(name):
    """A name from an event's "performers" list; "(group)" after it marks a band, choir or company."""
    band = re.sub(r"\s*\(group\)\s*$", "", name, flags=re.I)
    return {"@type": "PerformingGroup" if band != name else "Person", "name": band.strip()}

def nice(dt):
    t = dt.strftime("%-I:%M %p").replace(":00", "")
    return dt.strftime("%a, %b %-d, %Y"), t

def run_text(e, perfs):
    if e.get("runLabel"): return e["runLabel"]
    if not perfs: return ""
    a, b = when(perfs[0]), when(perfs[-1])
    if a.date() == b.date(): return " · ".join(nice(a))
    return f"{a.strftime('%b %-d')} – {b.strftime('%b %-d, %Y')}"

def plain_listing(e, today):
    """One show as plain text and links: every date still to come, the price and the ticket link. Read by search engines and AI assistants, which may not run the page scripts."""
    left = sorted((p for p in e["performances"] if when(p).date() >= today), key=lambda p: (p["date"], p.get("time", "")))
    dates = "; ".join(f"{nice(when(p))[0]}, {times(p)}" + (f" ({p['note']})" if p.get("note") else "") for p in left)
    v = venue_of(e)
    away = "" if v is DEFAULT_VENUE else f", at {v['name']}, {venue_line(v)}"
    return (f'<p><a href="events/{esc(e["id"])}/">{esc(full_title(e))}</a>{esc(away)}: {esc(dates)}.' + (f' {esc(e["price"])}.' if e.get("price") else "") +
            (f' <a href="{esc(e["tickets"])}">Tickets for {esc(e["title"])}</a>' if e.get("tickets") else "") + "</p>")

def absolute(url, site):
    return url if re.match(r"https?://", url or "") else f"{site}/{(url or '').lstrip('/')}"

def schema_type(e):
    cats = " ".join(e.get("categories") or []).lower()
    if e.get("series") in ("onyx-downtown", "nt-live") or "film" in cats: return "ScreeningEvent"
    if "theatre" in cats or "theater" in cats: return "TheaterEvent"
    if "music" in cats or "concert" in cats: return "MusicEvent"
    if "dance" in cats: return "DanceEvent"
    if "comedy" in cats: return "ComedyEvent"
    return "Event"

def share_card(e, out):
    """A 1200x630 link-preview picture: the whole poster over a dark, blurred copy of itself, so no app crops it. Returns its path, or None."""
    src = ROOT / (e.get("image") or "")
    if not e.get("image") or Image is None or not src.is_file() or src.suffix.lower() == ".svg": return None
    try:
        poster = ImageOps.exif_transpose(Image.open(src)).convert("RGBA")
        poster = Image.alpha_composite(Image.new("RGBA", poster.size, "black"), poster).convert("RGB")
        card = ImageOps.fit(poster, (300, 158)).filter(ImageFilter.GaussianBlur(9)).resize((1200, 630), Image.BICUBIC)
        card = ImageEnhance.Brightness(card).enhance(.45)
        front = ImageOps.contain(poster, (1200, 630), Image.LANCZOS)
        card.paste(front, ((1200 - front.width) // 2, (630 - front.height) // 2))
    except (OSError, ValueError, Image.DecompressionBombError) as err:
        print(f"NOTE: no share image for {e['id']}: {err}")
        return None
    path = f"assets/share/{e['id']}-{hashlib.sha1(src.read_bytes()).hexdigest()[:8]}.jpg"  # a new poster gets a new address, so apps don't show the old one
    (out / path).parent.mkdir(parents=True, exist_ok=True)
    card.save(out / path, quality=82, optimize=True, progressive=True)
    return path

PIC_WIDTHS = (160, 320, 640, 960, 1280, 1800)

def make_pictures(out):
    """Small WebP copies of every photo and poster, whichever way it arrived (admin page, email, Instagram, WordPress).
    Returns {original: [width, height, address of the copies, [widths]]}. The originals stay; share images are made from them."""
    pics = {}
    if Image is None: return pics
    for folder in ("uploads", "wp", "ig"):
        for src in sorted((ROOT / "assets" / folder).rglob("*")):
            if src.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"): continue
            try:
                raw = src.read_bytes()
                im = ImageOps.exif_transpose(Image.open(src))
                if im.width <= 200 and len(raw) < 20000: continue  # already tiny
                clear = im.has_transparency_data  # ask Pillow: where a PNG keeps its transparency differs between versions
                im = im.convert("RGBA" if clear else "RGB")
                widths = [w for w in PIC_WIDTHS if w < im.width * .85] + [min(im.width, PIC_WIDTHS[-1])]
                path = f"assets/pic/{re.sub(r'[^A-Za-z0-9-]+', '-', src.stem)[:50]}-{hashlib.sha1(raw + b'clear' * clear).hexdigest()[:8]}"  # a changed picture gets a new address
                (out / path).parent.mkdir(parents=True, exist_ok=True)
                for w in widths:
                    small = im if w == im.width else im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
                    small.save(out / f"{path}-{w}.webp", quality=80, method=4)
                if len(widths) == 1 and (out / f"{path}-{widths[0]}.webp").stat().st_size >= len(raw): continue
            except Exception as err:  # one odd file must never stop the site from publishing
                print(f"NOTE: {src.relative_to(ROOT)} is used at full size: {err}")
                continue
            pics[src.relative_to(ROOT).as_posix()] = [im.width, im.height, path, widths]
    return pics

def small_pictures(page, pics):
    """Point the pictures written in a page at the small copies (site.js does the same for the ones it draws)."""
    def img(m):
        tag, src = m.group(0), m.group(1)
        p = pics.get(html.unescape(src))
        if not p: return tag
        sizes = "" if "sizes=" in tag else ' sizes="(max-width:1236px) calc(100vw - 40px), 1196px"'
        copies = ", ".join(f"{p[2]}-{w}.webp {w}w" for w in p[3])
        return tag.replace(f'src="{src}"', f'src="{src}" srcset="{copies}"{sizes} width="{p[0]}" height="{p[1]}"', 1)
    def background(m):  # a full-width background photo: a smaller copy on phones
        p = pics.get(m.group(2))
        if not p: return m.group(0)
        small = next((w for w in p[3] if w >= 960), p[3][-1])
        return (f'<style>.{m.group(1)}{{background-image:url({p[2]}-{p[3][-1]}.webp)}}@media(max-width:767px){{.{m.group(1)}{{background-image:url({p[2]}-{small}.webp)}}}}</style>\n'
                f'<section class="{m.group(1)}"')
    page = re.sub(r'<img\b[^>]*?\ssrc="([^"]+)"[^>]*>', img, page)
    return re.sub(r"""<section class="([\w-]+)" style="background-image:url\('([^']+)'\)\"""", background, page)

def event_schema(e, perfs, url, site, card):
    today = datetime.datetime.now(TZ).date()
    desc = " ".join(paragraphs(e))[:500]
    out = []
    for p in perfs:
        item = {"@type": schema_type(e), "name": full_title(e), "startDate": when(p).isoformat(),
                "eventStatus": "https://schema.org/EventScheduled",
                "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
                "location": place(e["venue"]) if (e.get("venue") or {}).get("name") else VENUE, "url": url, "description": desc,
                "image": [absolute(x, site) for x in (card, e["image"]) if x] if e.get("image") else [absolute(DEFAULT_IMAGE, site)]}
        if ends(p): item["endDate"] = ends(p).isoformat()
        if e.get("performers"): item["performer"] = [performer(n) for n in e["performers"]]
        org = e.get("organizer") or {}
        if org.get("name"):
            item["organizer"] = {"@type": "Organization", "name": org["name"], **({"url": org["website"]} if org.get("website") else {})}
        if item["@type"] == "ScreeningEvent":
            item["workPresented"] = {"@type": "Movie", "name": e["title"], "image": item["image"][-1]}
        free = bool(re.match(r"\s*free\b", e.get("price") or "", re.I))
        if free: item["isAccessibleForFree"] = True
        if (e.get("tickets") or free) and when(p).date() >= today:  # nothing is on sale for a date that has passed
            offer = {"@type": "Offer", "url": e.get("tickets") or url, "availability": "https://schema.org/InStock"}
            m = re.search(r"\$\s*(\d+(?:\.\d\d)?)", e.get("price") or "")
            if m: offer.update(price=m.group(1), priceCurrency="USD")
            elif free: offer.update(price="0", priceCurrency="USD")
            item["offers"] = offer
        out.append(item)
    crumbs = [("Home", f"{site}/"), ("Events", f"{site}/events.html"), (e["title"], url)]
    out.append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i, "name": n, "item": u} for i, (n, u) in enumerate(crumbs, 1)]})
    return {"@context": "https://schema.org", "@graph": out}

def head_tags(title, desc, url, image, extra="", alt="The Nevada Theatre building in Nevada City, California", sized=True):
    return (f'<title>{esc(title)}</title>\n<meta name="description" content="{esc(desc)}">\n' + (f'<link rel="canonical" href="{esc(url)}">\n' if url else "") +
            '<link rel="icon" href="favicon.ico" sizes="48x48">\n<link rel="icon" type="image/png" sizes="192x192" href="assets/icon-192.png">\n<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">\n<link rel="manifest" href="site.webmanifest">\n<meta name="theme-color" content="#492332">\n'
            f'<meta property="og:site_name" content="{NAME}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="{esc(title)}">\n'
            f'<meta property="og:description" content="{esc(desc)}">\n' + (f'<meta property="og:url" content="{esc(url)}">\n' if url else "") + f'<meta property="og:image" content="{esc(image)}">\n<meta property="og:image:alt" content="{esc(alt)}">\n' +
            ('<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' if sized else "") +
            f'<meta property="og:locale" content="en_US">\n<meta name="twitter:card" content="summary_large_image">\n{extra}')

def ld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") + "</script>\n"

def set_head(page, tags):
    """Replace the page's own title/description/og tags with the generated ones."""
    page = re.sub(r"<title>.*?</title>\s*", "", page, flags=re.S)
    page = re.sub(r'<meta (?:name="description"|property="og:[^"]+")[^>]*>\s*', "", page)
    return page.replace("</head>", tags + "</head>", 1)

CAL_ICON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'
HALL = "assets/wp/2022/02/AkimAginsky21-1303.jpg"  # behind a show that has no poster

def event_body(e, perfs, pics):
    """The finished event page. site.js (PAGES.event) draws the same markup again with today's date in mind: keep the two alike, or the page jumps as it loads."""
    now = datetime.datetime.now(TZ).date()
    left = [p for p in perfs if when(p).date() >= now]
    gone, ps = not left, left or perfs
    one, many, org = len(ps) == 1, len(ps) > 6, e.get("organizer") or {}
    year = lambda d: "" if d.year == now.year else f", {d.year}"
    day = lambda p: when(p).strftime("%A, %B %-d") + year(when(p))
    time = lambda p: times(p).lower()
    note = lambda p: f'<span>{esc(p["note"])}</span>' if p.get("note") else ""
    save = lambda p, words="": "" if gone else f'<button type="button">{words or CAL_ICON}</button>'
    def span():
        a, b = when(ps[0]), when(ps[-1])
        return a.strftime("%B %-d") + ("" if a.date() == b.date() else f" – {b.day}" if a.month == b.month else b.strftime(" – %B %-d"))
    if not ps: dates = ""
    elif one: dates = f'<p class="bill-date">{day(ps[0])}</p><p class="bill-time">{time(ps[0])}{note(ps[0])}</p>'
    elif many: dates = f'<p class="bill-date">{esc(e.get("runLabel") or span())}</p><p class="bill-time">{len(ps)} showings' + ("" if gone else f", the next on {day(ps[0])} at {time(ps[0])}") + "</p>"
    else: dates = f'<p class="bill-date">{span()}</p><ul class="dates">' + "".join(f'<li><b>{when(p).strftime("%a, %b %-d")}{year(when(p))}</b><div>{time(p)}{note(p)}</div>{save(p)}</li>' for p in ps) + "</ul>"
    sell = bool(e.get("tickets")) and not gone
    host = re.match(r"https?://(?:www\.)?([^/?#:]+)", e.get("tickets") or "", re.I)
    price = "".join(f"<span>{esc(x)}</span>" for x in (e.get("price") or "").split(" / ") if x)
    if e.get("image"):
        src, pic = esc(e["image"]), pics.get(e["image"])
        r = pic[0] / pic[1] if pic else 1
        fit = f' sizes="(max-width:860px) {math.ceil(300 * r)}px, {math.ceil(min(500, pic[0] * 1.25, 600 * r))}px" style="--w:{pic[0]};--r:{r:.4f}"' if pic else ' class="raw"'
        back = f'<img class="bill-glow" src="{src}" sizes="160px" alt="">'
        art = f'<button type="button" class="bill-poster" data-poster="{src}" data-title="{esc(e["title"])}" aria-label="Enlarge poster: {esc(e["title"])}"><img src="{src}"{fit} fetchpriority="high" alt="{esc(e["title"])} poster"></button>'
    else: back, art = f'<img class="house-photo" src="{HALL}" sizes="(max-width:767px) 100vw, 75vw" alt="">', ""
    acts = (f'<a class="tix" href="{esc(e["tickets"])}" target="_blank" rel="noopener" aria-label="Tickets: {esc(e["title"])}">Tickets</a>' if sell else '<a class="tix" href="calendar.html">See what\'s coming up</a>' if gone else "") + \
           (f'<a href="events/{esc(e["id"])}/#showings">See every showing</a>' if many else save(ps[0], "Add to my calendar") if one else "") + '<button type="button" class="share">Share</button>'
    out = (f'<div class="bill{"" if e.get("image") else " plain"}">{back}<div class="wrap"><div class="bill-info"><a class="back" href="events.html">All events</a>' +
           (f'<p class="by">{esc(re.sub("Presents$", "presents", e["presenter"]))}</p>' if e.get("presenter") else "") +
           f'<h1{" class=long" if len(e["title"]) > 26 else ""}>{esc(e["title"])}</h1>' + (f'<p class="sum">{esc(e["summary"])}</p>' if e.get("summary") else "") + dates +
           ('<p class="bill-gone">This show has passed.</p>' if gone else "") + (f'<p class="price">{price}</p>' if price and not gone else "") +
           f'<div class="cal-acts">{acts}</div>' + (f'<p class="host">Tickets are sold at {esc(host.group(1))}</p>' if sell and host else "") + f"</div>{art}</div></div>")
    if many:
        days = {}
        for p in ps: days.setdefault(p["date"], []).append(p)
        out += '<section class="showings" id="showings"><div class="wrap"><h2>Every showing</h2><div class="days">' + "".join(
            f'<div><h3>{when(d[0]).strftime("%A")}<b>{when(d[0]).strftime("%B %-d")}</b></h3><ul>' + "".join(f"<li><div><b>{time(p)}</b>{note(p)}</div>{save(p)}</li>" for p in d) + "</ul></div>" for d in days.values()) + "</div></div></section>"
    text = [t for t in paragraphs({"description": e.get("description")}) if t != e.get("summary")]
    if text or org.get("name"):
        out += '<section class="about"><div class="wrap">'
        if text: out += f'<div class="story"><h2>About the {"film" if e.get("series") == "onyx-downtown" else "show"}</h2>' + "".join(f"<p>{esc(t)}</p>" for t in text) + "</div>"
        if org.get("name"):
            out += ('<div class="from"><h2>Presented by</h2>' + (f'<img src="{esc(org["logo"])}" width="83" height="83" alt="" loading="lazy">' if org.get("logo") else "") + f'<p><b>{esc(org["name"])}</b>' +
                    (f'<a href="tel:{re.sub(chr(92) + "D", "", org["phone"])}">{esc(org["phone"])}</a>' if org.get("phone") else "") + (f'<a href="mailto:{esc(org["email"])}">{esc(org["email"])}</a>' if org.get("email") else "") +
                    (f'<a href="{esc(org["website"])}" target="_blank" rel="noopener">Website</a>' if org.get("website") else "") + "</p></div>")
        out += "</div></section>"
    return out

def event_page(template, e, site, card=None, pics=None):
    perfs = sorted(e.get("performances") or [], key=lambda p: (p["date"], p.get("time", "")))
    url = f"{site}/events/{e['id']}/"
    v = venue_of(e)
    title = f"{full_title(e)} · {v['name']}" + (f", {v['city']}" if v.get("city") else "")
    run = run_text(e, perfs)
    desc = (f"{run} at {'the ' if v is DEFAULT_VENUE else ''}{v['name']}. " if run else "") + (e.get("summary") or " ".join(paragraphs(e)))
    desc = desc if len(desc) <= 160 else desc[:157].rsplit(" ", 1)[0] + "…"
    image = absolute(card or e.get("image") or DEFAULT_IMAGE, site)
    share = {"alt": f"{e['title']} poster", "sized": bool(card)} if e.get("image") else {}
    body = event_body(e, perfs, pics or {})
    page = template.replace('<meta name="robots" content="noindex">\n', "")
    page = set_head(page, head_tags(title, desc, url, image, ld(event_schema(e, perfs, url, site, card)), **share))
    page = page.replace("<head>", '<head><base href="../../">', 1)
    page = page.replace('<body data-page="event">', f'<body data-page="event" data-event-id="{esc(e["id"])}">', 1)
    blank = '<div id="detail"><div class="bill"><div class="wrap"><h1>Loading…</h1></div></div></div>'
    assert blank in page, "event.html template changed; update tools/build.py"
    page = page.replace(blank, f'<div id="detail">{body}</div>')
    if v is not DEFAULT_VENUE:  # a show somewhere else: its own address, and nothing about parking or access at the theatre
        page = re.sub(r'(<dd id="ev-where">).*?</dd>', lambda m: f"{m.group(1)}{esc(v['name'])}, {esc(venue_line(v))}.</dd>", page)
        page = re.sub(r'\s*<(div|figure) class="ours">.*?</\1>', "", page, flags=re.S)
    if not any(when(p).date() >= datetime.datetime.now(TZ).date() for p in perfs): page = page.replace('class="plan" id="visit"', 'class="plan" id="visit" hidden')
    return page

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="_site")
    ap.add_argument("--url", default="https://nevadatheatre.com", help="public address of the site, no trailing slash needed")
    a = ap.parse_args()
    site, out = a.url.rstrip("/"), pathlib.Path(a.out).resolve()
    if not re.match(r"http://(localhost|127\.)", site): site = re.sub(r"^http://", "https://", site)  # one address per page, always the secure one
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    for item in ROOT.iterdir():
        if item.name in SKIP or item.resolve() == out: continue
        (shutil.copytree if item.is_dir() else shutil.copy2)(item, out / item.name)

    data = json.loads((ROOT / "data" / "events.json").read_text())
    events = [e for e in data["events"] if not e.get("hidden")]  # "Hide" on the admin page: no page, no listing, not in the published data
    (out / "data" / "events.json").write_text(json.dumps({**data, "events": events}, ensure_ascii=False, indent=2) + "\n")
    today = datetime.datetime.now(TZ).date()
    upcoming = lambda e: any(when(p).date() >= today for p in e.get("performances") or [])

    # per-event pages (event.html?id= keeps working as a fallback and is marked noindex)
    pics = make_pictures(out)
    template = (ROOT / "event.html").read_text()
    shutil.copy2(ROOT / "event.html", out / "event.html")
    for e in events:
        d = out / "events" / e["id"]; d.mkdir(parents=True)
        (d / "index.html").write_text(event_page(template, e, site, share_card(e, out), pics))
    js = out / "assets" / "site.js"
    src = js.read_text(); assert "const PRETTY_EVENT_URLS = false;" in src
    assert "const PICS = {};" in src
    js.write_text(src.replace("const PRETTY_EVENT_URLS = false;", "const PRETTY_EVENT_URLS = true;", 1).replace("const PICS = {};", f"const PICS = {json.dumps(pics, separators=(',', ':'))};", 1))

    # head tags on the main pages; plain links to every upcoming show, which the page scripts then replace
    links = "".join(plain_listing(e, today) for e in events if upcoming(e))
    photos = "".join(f'<figure><img src="{esc(p["image"])}" alt="{esc(p.get("alt") or p.get("caption") or NAME)}" loading="lazy">' + (f'<figcaption>{esc(p["caption"])}</figcaption>' if p.get("caption") else "") + "</figure>"
                     for p in json.loads((ROOT / "data" / "gallery.json").read_text())["photos"])
    for name, (title, desc) in PAGES.items():
        page = (ROOT / name).read_text()
        url = f"{site}/" if name == "index.html" else f"{site}/{name}"
        extra = ""
        if name == "index.html":
            extra = ld({"@context": "https://schema.org", "@graph": [
                {"@type": "WebSite", "name": NAME, "url": f"{site}/"},
                {**VENUE, "@id": f"{site}/#theatre", "url": f"{site}/", "image": absolute(DEFAULT_IMAGE, site), "logo": f"{site}/assets/icon-192.png", "description": desc,
                 "sameAs": ["https://www.facebook.com/nevadatheatre", "https://www.instagram.com/nevadatheatre"]}]})
        page = set_head(page, head_tags(title, desc, url, absolute(DEFAULT_IMAGE, site), extra))
        for target, old, new in (("events.html", '<div class="empty">Loading…</div>', links or '<div class="empty">No events found.</div>'),
                                 ("index.html", '<div id="home-months"></div>', f'<div id="home-months">{links}</div>'),
                                 ("calendar.html", '<div id="cal-list"></div>', f'<div id="cal-list">{links}</div>'),
                                 ("gallery.html", '<div class="wrap shots" id="gallery-full"></div>', f'<div class="wrap shots" id="gallery-full">{photos}</div>')):
            if name == target:
                assert old in page, f"{name} changed; update tools/build.py"
                page = page.replace(old, new)
        (out / name).write_text(page)

    urls = [f"{site}/"] + [f"{site}/{n}" for n in PAGES if n != "index.html"] + [f"{site}/events/{e['id']}/" for e in events]
    (out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "".join(f"  <url><loc>{esc(u)}</loc></url>\n" for u in urls) + "</urlset>\n")
    (out / "robots.txt").write_text(f"User-agent: *\nDisallow:\n\nSitemap: {site}/sitemap.xml\n")
    nf = set_head((ROOT / "events.html").read_text(), head_tags(f"Page not found · {NAME}", "That page could not be found.", "", absolute(DEFAULT_IMAGE, site), '<meta name="robots" content="noindex">\n'))
    base = re.sub(r"^https?://[^/]+", "", site) + "/"
    nf = nf.replace("<head>", f'<head><base href="{esc(base)}">', 1)
    nf, n = re.subn(r"(<h1[^>]*>)Events</h1>", r"\1Page not found</h1><p>That page has moved or no longer exists. Here is what's coming up:</p>", nf, count=1)
    assert n == 1, "events.html heading changed; update the 404 page in tools/build.py"
    (out / "404.html").write_text(nf)
    # old addresses (the WordPress site and the one before it) lead to the matching new page
    for old, new in json.loads((ROOT / "data" / "redirects.json").read_text())["redirects"].items():
        f = out / (old + "index.html" if old.endswith("/") else old)
        if f.exists(): continue  # a real page lives here now
        page = re.split(r"[?#]", new)[0]
        if not (out / page).exists(): new = page = "events.html"
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{NAME}</title><link rel="canonical" href="{esc(site)}/{esc(page)}">'
                     f'<meta http-equiv="refresh" content="0; url={esc(site)}/{esc(new)}"></head><body><a href="{esc(site)}/{esc(new)}">Continue</a></body></html>\n')
    for p in out.rglob("*.html"):
        if "admin" not in p.relative_to(out).parts: p.write_text(small_pictures(p.read_text(), pics))
    if not LIVE.search(site):  # test address: keep every page out of search results until the real domain is in use
        for p in out.rglob("*.html"):
            t = p.read_text()
            if 'name="robots"' not in t: p.write_text(re.sub(r"(<meta charset=[^>]*>)", r'\1<meta name="robots" content="noindex">', t, count=1))
    (out / ".nojekyll").write_text("")
    (out / ".htaccess").write_text(HOST_RULES.format(test="" if LIVE.search(site) else '  Header set X-Robots-Tag "noindex"\n'))  # read by HostRocket, ignored by GitHub Pages
    print(f"Built {len(events)} event pages, {len(urls)} sitemap URLs -> {out}")

if __name__ == "__main__":
    main()
