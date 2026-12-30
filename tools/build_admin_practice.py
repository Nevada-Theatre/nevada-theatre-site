#!/usr/bin/env python3
"""Make a single-file practice copy of the admin page (opens in practice mode, saves nothing).
Usage: python3 tools/build_admin_practice.py <site folder> <output.html>"""
import json, pathlib, sys
root, out = pathlib.Path(sys.argv[1]), sys.argv[2]
page = (root / "admin" / "index.html").read_text()
data = {f"data/{f.name}": json.loads(f.read_text()) for f in sorted((root / "data").glob("*.json"))}
tag = '<script src="config.js"></script>'
assert tag in page, "admin/index.html changed; update this script"
inline = ('<script>window.ADMIN_CONFIG={repo:"",branch:"main"};const __D=' + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") +
          ';const __f=window.fetch.bind(window);window.fetch=async(u,o)=>{const m=String(u).match(/data\\/\\w+\\.json/);'
          'return m?new Response(JSON.stringify(__D[m[0]])):__f(u,o)};history.replaceState(null,"","?demo");</script>')
pathlib.Path(out).write_text(page.replace(tag, inline))
