import json,re,sys
root=sys.argv[1]; out=sys.argv[2]
pages={}
for f in ["index","events","calendar","event","gallery","contact"]:
    h=open(f"{root}/{f}.html").read()
    body=re.search(r"<body([^>]*)>(.*)</body>",h,re.S)
    pages[f+".html"]={"title":re.search(r"<title>(.*?)</title>",h,re.S).group(1),
      "page":re.search(r'data-page="(\w+)"',body.group(1)).group(1),"body":body.group(2).strip()}
head='<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;700&family=Arvo:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">'  # one file can't carry the fonts
import base64
fallback="data:image/svg+xml;base64,"+base64.b64encode(open(f"{root}/assets/event-fallback.svg","rb").read()).decode()
js=open(f"{root}/assets/site.js").read().replace('"assets/event-fallback.svg"',json.dumps(fallback)).replace("location.pathname","__loc.pathname").replace("location.search","__loc.search")
B={"js":js,"data":{k:json.load(open(f"{root}/{k}")) for k in ["data/events.json","data/news.json","data/instagram.json","data/gallery.json","data/venue.json"]},"pages":pages}
runner=r"""
const __loc={pathname:"/index.html",search:""};
window.fetch=async u=>{const k=String(u).match(/data\/\w+\.json/);return new Response(JSON.stringify(B.data[k&&k[0]]));};
function render(file){
  const [name,q]=file.split("#")[0].split("?"); const p=B.pages[name]||B.pages["index.html"];
  __loc.pathname="/"+name; __loc.search=q?"?"+q:"";
  document.title=p.title.replace("&amp;","&"); document.body.dataset.page=p.page; document.body.innerHTML=p.body; scrollTo(0,0);
  let init; const add=document.addEventListener;
  document.addEventListener=(t,fn,...r)=>{if(t==="DOMContentLoaded")init=fn;else add.call(document,t,fn,...r);};
  try{ new Function("__loc",B.js)(__loc);} finally{document.addEventListener=add;}
  init&&init();
  history.replaceState(null,"","#"+name+(__loc.search||""));
  const at=file.split("#")[1]; if(at) setTimeout(()=>{const t=document.getElementById(at); t&&t.scrollIntoView();},300);
}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a");if(!a)return;const h=a.getAttribute("href")||"";
  if(/^(index|events|calendar|event|gallery|contact)\.html/.test(h)){e.preventDefault();render(h);}},true);
render(location.hash.slice(1)||"index.html");
"""
html=f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nevada Theatre (preview)</title>{head}
<style>{open(f"{root}/assets/style.css").read()}</style></head><body>
<script>const B={json.dumps(B,ensure_ascii=False).replace("</","<\\/")};{runner}</script></body></html>"""
open(out,"w").write(html)
