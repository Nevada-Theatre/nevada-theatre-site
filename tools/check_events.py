#!/usr/bin/env python3
"""Validate data/events.json before publishing. Usage: python3 tools/check_events.py"""
import json, re, sys, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "data" / "events.json"
d = json.loads(p.read_text())
ids, errs = set(), []
SERIES = {"nevada-theatre", "onyx-downtown", "nt-live"}
for i, e in enumerate(d.get("events", [])):
    w = f"event #{i} ({e.get('id', '?')})"
    for k in ("id", "title", "series", "performances"):
        if not e.get(k): errs.append(f"{w}: missing {k}")
    if e.get("id") in ids: errs.append(f"{w}: duplicate id")
    ids.add(e.get("id"))
    if e.get("series") not in SERIES: errs.append(f"{w}: series must be one of {sorted(SERIES)}")
    for pf in e.get("performances", []):
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", pf.get("date", "")): errs.append(f"{w}: bad date {pf.get('date')}")
        if not re.fullmatch(r"\d{2}:\d{2}", pf.get("time", "")): errs.append(f"{w}: bad time {pf.get('time')}")
        if pf.get("end") and not re.fullmatch(r"\d{2}:\d{2}", pf["end"]): errs.append(f"{w}: bad end time {pf['end']}")
    if not isinstance(e.get("performers", []), list) or not all(isinstance(n, str) and n.strip() for n in e.get("performers", [])): errs.append(f"{w}: performers must be a list of names")
    v = e.get("venue")
    if v is not None and not (isinstance(v, dict) and v.get("name")): errs.append(f"{w}: venue needs a name (or remove it to use the Nevada Theatre)")
venue = json.loads((p.parent / "venue.json").read_text())
for k in ("name", "street", "city", "region", "postalCode"):
    if not venue.get(k): errs.append(f"data/venue.json: missing {k}")
orgs = json.loads((p.parent / "organizers.json").read_text()).get("organizers", [])
names = [o.get("name", "").strip().lower() for o in orgs]
for n in sorted({n for n in names if not n or names.count(n) > 1}): errs.append(f"data/organizers.json: {'entry without a name' if not n else 'duplicate organizer ' + n}")
hidden = [e.get("title", "?") for e in d.get("events", []) if e.get("hidden")]
if hidden: print("NOTE: hidden from the website: " + "; ".join(hidden))
nopic = [e.get("title", "?") for e in d.get("events", []) if not e.get("image")]
if nopic: print("NOTE: no poster yet (the site shows the plain Nevada Theatre picture): " + "; ".join(nopic))
print("\n".join(errs) or f"OK: {len(ids)} events, {sum(len(e['performances']) for e in d['events'])} performances")
sys.exit(1 if errs else 0)
