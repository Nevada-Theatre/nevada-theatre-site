/* Nevada Theatre site: shared header/footer + event rendering from data/events.json */
const SITE = {
  phone: "(530) 265-6161",
  email: "nevadatheatre@gmail.com",
  address: "401 Broad Street, Nevada City, CA 95959",
  mailing: "PO Box 1066, Nevada City, CA 95959",
  facebook: "https://www.facebook.com/nevadatheatre",
  instagram: "https://www.instagram.com/nevadatheatre",
  newsletter: "https://nevadatheatre.us11.list-manage.com/subscribe?u=9f3a7d10d5655a19888702d9e&id=53525c2f03",
  series: {
    "nevada-theatre": { label: "Nevada Theatre", cls: "" },
    "onyx-downtown": { label: "Onyx Downtown", cls: "onyx" },
    "nt-live": { label: "National Theatre Live", cls: "ntlive" }
  }
};

const NAV = [
  ["index.html", "Nevada Theatre"], ["events.html", "Events"], ["calendar.html", "Calendar"], ["contact.html", "Contact"]
];
const IMG = "https://nevadatheatre.com/wp-content/uploads/"; // before WordPress is switched off, tools/import_wp_images.py copies these into assets/wp/ and changes this line
const ICON = {
  fb: '<svg viewBox="0 0 24 24"><path d="M14 8V6c0-.9.6-1 1-1h3V1h-4C10.3 1 9 3.7 9 6v2H6v4h3v11h5V12h3.5l.5-4z"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.7.1 3.9 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.2 2.7-1.4 3.9-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.2-3.9-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4.1 5.3 5.3 4.1 8 4c1-.1 1.3-.2 4-.2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><path d="M2 5h20v14H2zm2 2v.5l8 5 8-5V7zm16 2.8l-8 5-8-5V17h16z"/></svg>',
  cal: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  clock: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
};
const socials = () => `<div class="social"><a href="${SITE.facebook}" aria-label="Facebook">${ICON.fb}</a><a href="${SITE.instagram}" aria-label="Instagram">${ICON.ig}</a><a href="mailto:info@nevadatheatre.com" aria-label="Email">${ICON.mail}</a></div>`;

function header() {
  const here = document.body.dataset.page === "event" ? "event.html" : (location.pathname.split("/").pop() || "index.html");
  const links = NAV.map(([h, t]) =>
    `<li><a href="${h}"${h === here || (here === "event.html" && h === "events.html") ? ' aria-current="page"' : ""}>${t}</a></li>`).join("");
  return `<header class="site-header"><div class="wrap">
    <a class="brand" href="index.html"><img src="${IMG}2021/09/nevada-theatre-header.png" alt="Nevada Theatre"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
    <div class="nav-wrap"><nav id="nav"><ul>${links}</ul></nav>${socials()}</div></div></header>`;
}

function footer() {
  return `<footer><div class="wrap"><div class="cols">
    <div><h3>Contact</h3>
      <p><b>THEATRE</b></p><p>401 Broad Street</p><p>Nevada City, CA 95959</p>
      <p><b>MAILING ADDRESS</b></p><p>PO Box 1066</p><p>Nevada City, CA 95959</p>
      <p><b>PHONE</b></p><p><a href="tel:5302656161">${SITE.phone}</a></p></div>
    <div><h3>Rental Info</h3><p>Contact Office Manager Chase Coney at <a href="mailto:${SITE.email}"><b>${SITE.email}</b></a> to inquire about rental rates and availability</p>
      <h3 style="margin-top:34px">Events</h3><p><a href="events.html"><b>UPCOMING EVENTS</b></a></p><p><a href="calendar.html"><b>CALENDAR</b></a></p>
      <h3 style="margin-top:34px">Subscribe to our Events Newsletter</h3>
      <form action="${SITE.newsletter}" method="get" target="_blank"><input name="LNAME" placeholder="Last Name"><input name="FNAME" placeholder="First Name"><input name="EMAIL" type="email" required placeholder="Email Address*"><button>Subscribe</button></form></div>
    <div><h3>Donate</h3><p>Your contribution will go toward the restoration and preservation of this historic landmark, under the leadership of the Nevada Theatre Commission.</p>
      <a class="btn light" href="contact.html#donate">Donate</a>
      <div class="county"><img src="${IMG}2023/04/image.png" alt="Nevada County, California">Funds were provided through the County of Nevada's American Rescue Plan Act allocation for Community &amp; Economic Resiliency.</div></div>
  </div></div></footer>
  <div class="socket"><div class="wrap"><span>© Copyright - Nevada Theatre</span>${socials()}</div></div>`;
}
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("afterbegin", header());
  document.body.insertAdjacentHTML("beforeend", footer());
  const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  btn.addEventListener("click", () => { nav.classList.toggle("open"); btn.setAttribute("aria-expanded", nav.classList.contains("open")); });
  const page = document.body.dataset.page;
  if (PAGES[page]) PAGES[page]();
});

/* ---------- data helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let _events;
// Default venue, replaced by data/venue.json when it loads. An event with its own "venue" (a different place) overrides it.
let VENUE = { name: "Nevada Theatre", street: "401 Broad Street", city: "Nevada City", region: "CA", postalCode: "95959" };
const venueOf = e => (e && e.venue && e.venue.name) ? e.venue : VENUE;
const venueLine = v => [v.street, [v.city, [v.region, v.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(", ");
const venueHtml = e => { const v = venueOf(e); return `${ICON.pin}<span>${esc(v.name)}<br>${esc(venueLine(v))}</span>`; };
async function loadEvents() {
  if (!_events) {
    const [r, v] = await Promise.all([fetch("data/events.json", { cache: "no-cache" }), fetch("data/venue.json", { cache: "no-cache" }).catch(() => null)]);
    if (v && v.ok) VENUE = await v.json();
    _events = (await r.json()).events.map(e => ({
      ...e,
      performances: (e.performances || []).map(p => ({ ...p, at: toDate(p.date, p.time) })).sort((a, b) => a.at - b.at)
    }));
  }
  return _events;
}
function toDate(d, t = "00:00") { const [y, m, dd] = d.split("-").map(Number); const [h, mi] = t.split(":").map(Number); return new Date(y, m - 1, dd, h, mi); }
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const fmtDate = d => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const fmtTime = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(":00", "");
const upcomingPerfs = e => e.performances.filter(p => p.at >= today0());
function runText(e) {
  if (e.runLabel) return e.runLabel;
  const ps = e.performances; if (!ps.length) return "";
  if (ps.length === 1) return `${fmtDate(ps[0].at)} · ${fmtTime(ps[0].at)}`;
  const a = ps[0].at, b = ps[ps.length - 1].at;
  return `${a.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${b.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}
function nextText(e) {
  const u = upcomingPerfs(e); if (!u.length) return "Past event";
  return `Next: ${fmtDate(u[0].at)}, ${fmtTime(u[0].at)}` + (u.length > 1 ? ` · ${u.length} performances left` : "");
}
const seriesLabel = e => (SITE.series[e.series] || SITE.series["nevada-theatre"]).label;

const PRETTY_EVENT_URLS = false; // the publish step (tools/build.py) switches this on: each show then has its own page at events/<id>/
const evUrl = e => PRETTY_EVENT_URLS ? `events/${encodeURIComponent(e.id)}/` : `event.html?id=${encodeURIComponent(e.id)}`;
const FALLBACK_IMG = "assets/event-fallback.svg"; // shown for an event that has no poster yet
const evImg = e => e.image || FALLBACK_IMG;
const excerpt = e => { const t = (e.runLabel ? e.runLabel + " " : "") + (Array.isArray(e.description) ? e.description.join(" ") : (e.description || e.summary || "")); return t.length > 230 ? t.slice(0, 230).replace(/\s+\S*$/, "") + " […]" : t; };
const upcomingRows = (evs) => { const r = []; evs.forEach(e => upcomingPerfs(e).forEach(p => r.push({ e, p }))); return r.sort((a, b) => a.p.at - b.p.at); };

function ucard({ e, p }) { // home "Upcoming Events" card: one per performance
  return `<article class="ucard"><div class="info">
    <div class="dline">${ICON.cal}<b>${p.at.getDate()}</b><span style="font-size:.75rem;color:#999">${p.at.toLocaleDateString("en-US", { month: "long" })}, ${p.at.getFullYear()}</span></div>
    <div style="font-family:var(--head);text-transform:uppercase;font-size:.8rem;margin-top:-6px">${p.at.toLocaleDateString("en-US", { weekday: "long" })}</div>
    <h4><a href="${evUrl(e)}">${esc(e.presenter ? e.presenter.replace(/Presents$/i, "presents").replace(/presents presents$/i,"presents") + " " : "")}${esc(e.title)}</a></h4>
    <div class="meta">${ICON.pin}${esc(venueOf(e) === VENUE ? venueLine(VENUE) : venueOf(e).name + ", " + venueLine(venueOf(e)))}</div><div class="meta">${ICON.clock}${fmtTime(p.at).toLowerCase()}</div>
    <div style="margin-top:auto"><a class="btn small" href="${evUrl(e)}">View Detail</a></div></div>
    <div class="img" style="background-image:url('${esc(evImg(e))}')"></div></article>`;
}
function erow({ e, p }) { // list row: one per performance
  return `<article class="erow"><a class="img" href="${evUrl(e)}" style="background-image:url('${esc(evImg(e))}')" aria-label="${esc(e.title)}"></a>
    <div class="txt"><h3><a href="${evUrl(e)}">${esc(e.title)}</a></h3><p>${esc(excerpt(e))}</p></div>
    <div class="side"><div class="meta">${ICON.cal}<b>${p.at.getDate()} ${p.at.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</b></div>
      <div class="meta">${ICON.clock}${fmtTime(p.at)}${p.note ? " · " + esc(p.note) : ""}</div><div class="meta">${venueHtml(e)}</div>
      ${e.tickets ? `<a class="btn" style="margin-top:6px;text-align:center" href="${esc(e.tickets)}" target="_blank" rel="noopener">Tickets</a>` : ""}</div>
    <div class="foot"><a class="btn small" href="${evUrl(e)}">View Detail</a></div></article>`;
}
function monthGroups(rows) {
  let html = "", cur = "";
  rows.forEach(r => { const m = r.p.at.toLocaleDateString("en-US", { month: "long", year: "numeric" }); if (m !== cur) { html += `${cur ? "</div>" : ""}<div class="divider"><h2>${m}</h2></div><div class="elist">`; cur = m; } html += erow(r); });
  return html ? html + "</div>" : "";
}

/* ---------- pages ---------- */
const PAGES = {
  async home() {
    const all = await loadEvents();
    const rows = upcomingRows(all.filter(e => e.series === "nevada-theatre"));
    document.getElementById("upcoming").innerHTML = rows.length ? rows.slice(0, 6).map(ucard).join("")
      : `<div class="empty">New shows are being booked. Check back soon or subscribe to our newsletter.</div>`;
    for (const s of ["onyx-downtown", "nt-live"]) {
      const el = document.getElementById("series-" + s); if (!el) continue;
      const r = upcomingRows(all.filter(e => e.series === s));
      el.innerHTML = r.length ? `<div class="elist">${r.map(erow).join("")}</div>` : `<div class="empty">No event found!</div>`;
    }
    try {
      const ig = await (await fetch("data/instagram.json", { cache: "no-cache" })).json();
      const el = document.getElementById("ig");
      if (el && ig.posts.length) el.innerHTML = `<div class="ig-head"><img src="${IMG}2021/09/nevada-theatre-header.png" alt=""><div><h3>${esc(ig.profile.username)}</h3><p>${esc(ig.profile.bio)}</p></div></div>
        <div class="ig">${ig.posts.slice(0, 8).map(p => `<a class="${p.video ? "video" : ""}" href="${esc(p.url)}" target="_blank" rel="noopener" style="background-image:url('${esc(p.image)}')"><span>${esc(p.caption)}</span></a>`).join("")}</div>`;
    } catch (_) {}
    document.getElementById("events-list").innerHTML = monthGroups(upcomingRows(all)) || `<div class="empty">No event found!</div>`;
  },

  async gallery() {
    const g = await (await fetch("data/gallery.json", { cache: "no-cache" })).json();
    document.getElementById("gallery").innerHTML = g.photos.map(p => `<figure><img src="${esc(p.image)}" alt="${esc(p.caption || "Nevada Theatre")}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("");
  },

  async events() {
    const all = await loadEvents();
    const listEl = document.getElementById("list"), fEl = document.getElementById("filters");
    let filter = new URLSearchParams(location.search).get("series") || "all";
    const opts = [["all", "All events"], ...Object.entries(SITE.series).map(([k, v]) => [k, v.label])];
    const draw = () => {
      fEl.innerHTML = opts.map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === filter}">${l}</button>`).join("");
      listEl.innerHTML = monthGroups(upcomingRows(all.filter(e => filter === "all" || e.series === filter))) || `<div class="empty">No event found!</div>`;
    };
    fEl.addEventListener("click", ev => { const k = ev.target.dataset.k; if (k) { filter = k; draw(); } });
    draw();
  },

  async calendar() {
    const all = await loadEvents();
    const t = new Date(); let y = t.getFullYear(), m = t.getMonth(), sel = null;
    const el = document.getElementById("cal"), title = document.getElementById("cal-title"), side = document.getElementById("cal-list");
    const prevB = document.getElementById("prev"), nextB = document.getElementById("next");
    const perfsOn = d => { const r = []; all.forEach(e => e.performances.forEach(p => { if (p.at.toDateString() === d.toDateString()) r.push({ e, p }); })); return r.sort((a, b) => a.p.at - b.p.at); };
    const item = ({ e, p }) => `<div class="cal-item"><img src="${esc(evImg(e))}" alt=""><div>${p.at.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}<br>${ICON.clock} ${fmtTime(p.at).toLowerCase()}<br><a href="${evUrl(e)}">${esc(e.title)}</a><br><span class="muted">Nevada Theatre</span></div></div>`;
    const draw = () => {
      const label = d => d.toLocaleDateString("en-US", { month: "long" });
      title.textContent = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
      prevB.textContent = "‹ " + label(new Date(y, m - 1, 1)); nextB.textContent = label(new Date(y, m + 1, 1)) + " ›";
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
      let html = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => `<div class="dow">${d}</div>`).join("");
      for (let i = 0; i < 42; i++) {
        const d = new Date(start); d.setDate(start.getDate() + i);
        if (i >= 35 && d.getMonth() !== m) break;
        const has = perfsOn(d).length > 0, isSel = sel && d.toDateString() === sel.toDateString();
        html += `<div class="d ${d.getMonth() !== m ? "out" : ""} ${has ? "has" : ""} ${isSel ? "sel" : ""}" data-d="${d.toISOString()}">${d.getDate()}</div>`;
      }
      el.innerHTML = html;
      const rows = sel ? perfsOn(sel) : (() => { const r = []; all.forEach(e => e.performances.forEach(p => { if (p.at.getMonth() === m && p.at.getFullYear() === y) r.push({ e, p }); })); return r.sort((a, b) => a.p.at - b.p.at); })();
      side.innerHTML = rows.length ? rows.map(item).join("") : `<div class="empty">No events this ${sel ? "day" : "month"}.</div>`;
    };
    el.addEventListener("click", ev => { const c = ev.target.closest(".d.has"); if (!c) return; const d = new Date(c.dataset.d); sel = sel && sel.toDateString() === d.toDateString() ? null : d; draw(); });
    prevB.onclick = () => { m--; if (m < 0) { m = 11; y--; } sel = null; draw(); };
    nextB.onclick = () => { m++; if (m > 11) { m = 0; y++; } sel = null; draw(); };
    draw();
  },

  async event() {
    const id = document.body.dataset.eventId || new URLSearchParams(location.search).get("id");
    const e = (await loadEvents()).find(x => x.id === id);
    const el = document.getElementById("detail");
    if (!e) { el.innerHTML = `<div class="empty">Sorry, we couldn't find that event. <a href="events.html">See all events</a>.</div>`; return; }
    document.title = `${e.title} · Nevada Theatre`;
    document.getElementById("ev-title").textContent = (e.presenter ? e.presenter.replace(/Presents$/i, "presents").replace(/presents presents$/i,"presents") + " " : "") + e.title;
    document.getElementById("ev-crumb").textContent = e.title;
    const now = today0(), o = e.organizer || {}, next = upcomingPerfs(e)[0];
    el.innerHTML = `<div>
        <img src="${esc(evImg(e))}" alt="${e.image ? esc(e.title) + " poster" : "Nevada Theatre"}" style="margin-bottom:24px;width:100%">
        ${e.runLabel ? `<p><b>${esc(e.runLabel)}</b></p>` : ""}
        ${(Array.isArray(e.description) ? e.description : [e.description || e.summary || ""]).map(p => `<p>${esc(p)}</p>`).join("")}
        ${e.tickets ? `<p>Get your tickets <a href="${esc(e.tickets)}" target="_blank" rel="noopener"><b>HERE</b></a>.</p>` : ""}
      </div>
      <aside>
        <div class="box">${e.tickets ? `<a class="btn-tix" href="${esc(e.tickets)}" target="_blank" rel="noopener">Tickets</a>` : ""}
          ${next ? `<div class="meta" style="font-size:.85rem;color:#444">${ICON.cal}<b>${fmtDate(next.at)}</b></div><div class="meta" style="font-size:.85rem;color:#444;margin-top:6px">${ICON.clock}${fmtTime(next.at)}</div>` : ""}
          ${e.price ? `<p style="margin:10px 0 0"><b>Cost:</b> ${esc(e.price)}</p>` : ""}</div>
        ${e.performances.length > 1 ? `<div class="box"><h4>All performances</h4><ul class="perf">${e.performances.map(p => `<li class="${p.at < now ? "past" : ""}"><span>${fmtDate(p.at)}${p.note ? `<br><small class="muted">${esc(p.note)}</small>` : ""}</span><b>${fmtTime(p.at)}</b></li>`).join("")}</ul></div>` : ""}
        <div class="box"><h4>Location</h4><div class="meta" style="font-size:.8rem">${venueHtml(e)}</div></div>
        ${o.name ? `<div class="box"><h4>Organizer</h4>${o.logo ? `<img src="${esc(o.logo)}" alt="" style="width:83px;height:83px;object-fit:cover;border-radius:3px;margin-bottom:8px">` : ""}<p style="margin:0;font-size:.85rem"><b>${esc(o.name)}</b>${o.phone ? `<br>${esc(o.phone)}` : ""}${o.email ? `<br><a href="mailto:${esc(o.email)}">${esc(o.email)}</a>` : ""}${o.website ? `<br><a href="${esc(o.website)}" target="_blank" rel="noopener">Website</a>` : ""}</p></div>` : ""}
        ${(e.categories || []).length ? `<div class="box"><h4>Category</h4>${e.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}</div>` : ""}
      </aside>`;
  }
};
