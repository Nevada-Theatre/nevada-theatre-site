/* Nevada Theatre site: shared header/footer + event rendering from data/events.json */
const SITE = {
  phone: "(530) 265-6161",
  email: "nevadatheatre@gmail.com",
  address: "401 Broad Street, Nevada City, CA 95959",
  mailing: "PO Box 1066, Nevada City, CA 95959",
  facebook: "https://www.facebook.com/nevadatheatre",
  instagram: "https://www.instagram.com/nevadatheatre",
  newsletter: "https://nevadatheatre.us11.list-manage.com/subscribe?u=9f3a7d10d5655a19888702d9e&id=53525c2f03",
  paypal: "ntc@nevadatheatre.com",
  stats: "", // GoatCounter account name for visitor stats, e.g. "nevadatheatre" for nevadatheatre.goatcounter.com. Empty = no stats.
  film: "1ACe44QVRSA", // YouTube id of "A Vision of Here"
  series: {
    "nevada-theatre": { label: "Nevada Theatre", cls: "" },
    "onyx-downtown": { label: "Onyx Downtown", cls: "onyx" },
    "nt-live": { label: "National Theatre Live", cls: "ntlive" }
  }
};

const ONYX_CALENDAR = "https://www.theonyxtheatre.com/onyx-downtown-monthly-calendar/";
const NAV = [ // page, label, dropdown
  ["index.html", "Nevada Theatre", [["index.html", "Home"], ["index.html#upcoming-events", "Upcoming Events"], ["index.html#news-and-updates", "News & Updates"], ["gallery.html", "Gallery"], ["index.html#list-of-events", "List of Events"]]],
  ["events.html", "Events", [["events.html", "All Events"], ["index.html#list-of-events", "List of Upcoming Events"], ["index.html#onyx-downtown", "Onyx Downtown"], [ONYX_CALENDAR, "Onyx Downtown Monthly Calendar"], ["index.html#nt-live", "National Theatre Live"]]],
  ["calendar.html", "Calendar", [["calendar.html", "Calendar of Events"], [ONYX_CALENDAR, "Onyx Downtown Monthly Calendar"]]],
  ["contact.html", "Contact", [["contact.html", "Contact Us"], ["contact.html#rentals", "Rental Information"], ["contact.html#donate", "Donate"]]]
];
const IMG = "assets/wp/"; // before WordPress is switched off, tools/import_wp_images.py copies these into assets/wp/ and changes this line
const ICON = {
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8V6c0-.9.6-1 1-1h3V1h-4C10.3 1 9 3.7 9 6v2H6v4h3v11h5V12h3.5l.5-4z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.7.1 3.9 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.2 2.7-1.4 3.9-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.2-3.9-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4.1 5.3 5.3 4.1 8 4c1-.1 1.3-.2 4-.2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20v14H2zm2 2v.5l8 5 8-5V7zm16 2.8l-8 5-8-5V17h16z"/></svg>',
  cal: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  clock: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
};

/* Pictures: the publish step (tools/build.py) makes small WebP copies of every photo and poster and lists them here, and each
   screen loads the size it needs. Unpublished, the list is empty and the originals are used. */
const PICS = {}; // original -> [width, height, address of the copies, [widths]]
const picSet = (src, sizes) => { const p = PICS[src]; return p ? `src="${esc(src)}" srcset="${p[3].map(w => `${p[2]}-${w}.webp ${w}w`).join(", ")}" sizes="${sizes}" width="${p[0]}" height="${p[1]}"` : `src="${esc(src)}"`; };
const picBest = src => { const p = PICS[src]; return p ? `${p[2]}-${p[3][p[3].length - 1]}.webp` : src; };
const fill = (src, w, h, phone) => { const p = PICS[src], wide = `${Math.ceil(h * (p ? p[0] / p[1] : 1))}px`; return picSet(src, `${phone ? `(max-width:560px) max(${phone}, ${wide}), ` : ""}max(${w}, ${wide})`); }; // for a picture cropped to fill a box w wide (CSS) and h px high
const poster = (src, w, h, phone) => { // a show's poster: always whole, never cropped, up to w wide (CSS) and h px high. A soft blurred copy of itself fills any space left over.
  const p = PICS[src], fit = (a, b) => p ? `min(${a}, ${Math.ceil(b * p[0] / p[1])}px)` : a;
  return `<img class="blur" ${picSet(src, "160px")} alt="" loading="lazy"><img class="whole" ${picSet(src, `${phone ? `(max-width:${phone[0]}px) ${fit("100vw", phone[1])}, ` : ""}${fit(w, h)}`)} alt="" loading="lazy">`; };

const enlarge = (e, cls, html) => e.image ? `<button type="button" class="${cls}" data-poster="${esc(e.image)}" data-title="${esc(e.title)}" aria-label="Enlarge poster: ${esc(e.title)}">${html}</button>` : `<span class="${cls}">${html}</span>`; // a poster that opens large when clicked

const socials = () => `<div class="social"><a href="${SITE.facebook}" aria-label="Facebook">${ICON.fb}</a><a href="${SITE.instagram}" aria-label="Instagram">${ICON.ig}</a><a href="mailto:info@nevadatheatre.com" aria-label="Email">${ICON.mail}</a></div>`;

function header() {
  const here = document.body.dataset.page === "event" ? "event.html" : (location.pathname.split("/").pop() || "index.html");
  const link = ([h, t], cur) => `<a href="${h}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ""}${cur ? ' aria-current="page"' : ""}>${t.replace("&", "&amp;")}</a>`;
  const links = NAV.map(([h, t, sub]) =>
    `<li>${link([h, t], h === here || (here === "event.html" && h === "events.html"))}<ul class="sub">${sub.map(x => `<li>${link(x)}</li>`).join("")}</ul></li>`).join("");
  const home = document.body.dataset.page === "home"; // on the home page the header lies over the photo, in white
  return `<a class="skip" href="#main">Skip to content</a><header class="site-header${home ? " over" : ""}"><div class="wrap">
    <a class="brand" href="index.html"><img class="logo" src="${IMG}2021/09/nevada-theatre-header.png" width="340" height="156" alt="Nevada Theatre">${home ? `<img class="logo-white" src="${IMG}2021/09/nevada-theatre-header-white.png" width="340" height="156" alt="Nevada Theatre">` : ""}</a>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i><i></i></button>
    <div class="nav-shade"></div>
    <div class="nav-wrap"><nav id="nav"><ul class="top">${links}</ul></nav>${socials()}</div></div></header>`;
}

/* The same forms the WordPress site used: Mailchimp signup and PayPal donation */
const newsletterForm = () => `<form class="signup" action="${SITE.newsletter.replace("/subscribe?", "/subscribe/post?").replace("&", "&amp;")}" method="post" target="_blank"><input name="LNAME" autocomplete="family-name" aria-label="Last Name" placeholder="Last Name"><input name="FNAME" autocomplete="given-name" aria-label="First Name" placeholder="First Name"><input name="EMAIL" type="email" autocomplete="email" required aria-label="Email Address" placeholder="Email Address*"><button>Subscribe</button></form>`;
const donateForm = () => `<form class="donate" action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank"><input type="hidden" name="cmd" value="_donations"><input type="hidden" name="business" value="${SITE.paypal}"><input type="hidden" name="item_name" value="Support Nevada Theatre - (change to any amount)"><input type="hidden" name="rm" value="0"><input type="hidden" name="currency_code" value="USD"><button>Donate</button><small>Opens PayPal</small></form>`;

/* The footer: the theatre at night. tonight() puts the next show beside the building and its poster in the case by the door,
   lights the upstairs windows on a show day, and hangs the moon at its real phase. */
const facade = () => {
  const arch = (x, y, w, bottom, cls) => `<path class="${cls}" d="M${x - w / 2} ${bottom}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${bottom}z"/>`;
  const leaf = (x, y, w, bottom, left) => `<path class="shut" d="${left ? `M${x} ${bottom}V${y + w * .7}Q${x + w * .1} ${y} ${x + w} ${y}V${bottom}z` : `M${x + w} ${bottom}V${y + w * .7}Q${x + w * .9} ${y} ${x} ${y}V${bottom}z`}"/><path class="seam" d="M${x + w / 2} ${y + 22}V${bottom - 6}M${x + 5} ${(y + bottom) / 2}h${w - 10}"/>`;
  const win = x => `${leaf(x - 88, 176, 44, 300, true)}${leaf(x + 44, 176, 44, 300)}${arch(x, 170, 84, 304, "trim")}${arch(x, 177, 70, 297, "glass")}${arch(x, 177, 70, 297, "glow up")}<path class="bars" d="M${x} 177V297M${x - 35} 213h70M${x - 35} 255h70"/>`;
  const door = x => `${leaf(x - 102, 376, 48, 540, true)}${leaf(x + 54, 376, 48, 540)}${arch(x, 370, 104, 540, "trim")}${arch(x, 378, 88, 418, "glass")}${arch(x, 378, 88, 418, "glow door")}<path class="sill" d="M${x - 52} 420h104v7h-104z"/>
    ${[-40, 4].map(d => `<path class="glass" d="M${x + d} 434h36v66h-36z"/><path class="glow door" d="M${x + d} 434h36v66h-36z"/><path class="panel" d="M${x + d} 508h36v24h-36z"/>`).join("")}<path class="seam" d="M${x} 428V540"/>`;
  const lamp = x => `<circle class="halo" cx="${x}" cy="368" r="120"/><path class="iron" d="M${x - 3} 540V396h6V540zM${x - 9} 540l3-26h12l3 26zM${x - 12} 350h24l-5 44h-14zM${x - 15} 350L${x} 334l15 16z"/><path class="glow lamp" d="M${x - 8} 353h16l-4 37h-8z"/>`;
  const pine = (x, h) => `<path class="pine" d="M${x} ${540 - h}l${h * .11} ${h * .3}h-${h * .05}l${h * .1} ${h * .28}h-${h * .05}l${h * .1} ${h * .42}h-${h * .42}l${h * .1}-${h * .42}h-${h * .05}l${h * .1}-${h * .28}h-${h * .05}z"/>`;
  return `<svg class="facade" viewBox="0 0 900 560" aria-hidden="true">
    <defs><pattern id="brick" width="26" height="16" patternUnits="userSpaceOnUse"><path d="M0 .5h26M0 8.5h26M6.5 0v8M19.5 8v8" fill="none" stroke="#1d0d17" stroke-opacity=".34"/></pattern>
      <radialGradient id="halo"><stop stop-color="#ffcf70" stop-opacity=".62"/><stop offset=".35" stop-color="#f2a94e" stop-opacity=".2"/><stop offset="1" stop-color="#f2a94e" stop-opacity="0"/></radialGradient>
      <radialGradient id="pool"><stop stop-color="#ffcf70" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#15142a" stop-opacity=".62"/><stop offset=".75" stop-color="#15142a" stop-opacity="0"/></linearGradient></defs>
    ${[[-34, 250], [14, 170], [-96, 180], [-150, 120], [888, 210], [940, 290], [1000, 190], [1054, 130]].map(a => pine(...a)).join("")}
    <path class="wall" d="M70 540V134L450 36l380 98V540z"/><path fill="url(#brick)" d="M70 540V134L450 36l380 98V540z"/>
    ${[[160, 176, 124], [338, 118, 210], [562, 118, 210], [740, 176, 124]].map(([x, y, w]) => arch(x, y, w, 540, "bay")).join("")}
    <path fill="url(#dusk)" d="M70 540V134L450 36l380 98V540z"/><path class="roof" d="M58 136L450 34l392 102"/>
    <text x="450" y="104" class="est">EST. 1865</text>
    ${win(338)}${win(562)}${door(338)}${door(562)}
    <text x="338" y="350" class="sign">NEVADA</text><text x="562" y="350" class="sign">THEATRE</text>
    ${arch(158, 352, 112, 532, "trim")}<path class="glass" d="M112 404h92v118h-92z"/><path class="glow case" d="M112 404h92v118h-92zM112 398a46 40 0 0 1 92 0z"/><image id="f-poster" x="115" y="407" width="86" height="112"/>
    <path class="plaque" d="M712 430q28-20 56 0v42h-56z"/><path class="seam" d="M720 440h40M720 448h40M720 456h40M720 464h26"/>
    ${lamp(64)}${lamp(836)}<g class="pools"><ellipse cx="338" cy="550" rx="120" ry="9"/><ellipse cx="562" cy="550" rx="120" ry="9"/><ellipse cx="64" cy="550" rx="80" ry="8"/><ellipse cx="836" cy="550" rx="80" ry="8"/></g></svg>`;
};
const stars = () => { let n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647; // the same sky every time
  return `<svg class="stars" aria-hidden="true">${Array.from({ length: 90 }, () => `<circle cx="${(r() * 100).toFixed(1)}%" cy="${(r() * r() * 84).toFixed(1)}%" r="${(.5 + r() * r() * 1.3).toFixed(1)}" opacity="${(.25 + r() * .7).toFixed(2)}"/>`).join("")}</svg>`; };
function moon(at = new Date()) { // drawn from the days since a known new moon (6 January 2000, 18:14 UTC)
  const age = (((at - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1 + 1) % 1, k = Math.cos(age * 2 * Math.PI), waxing = age < .5;
  return `<svg class="moon" viewBox="-60 -60 120 120" aria-hidden="true"><circle class="dark" r="40"/><path d="M0-40A40 40 0 0 ${waxing ? 1 : 0} 0 40A${(Math.abs(k) * 40).toFixed(1)} 40 0 0 ${(k > 0) === waxing ? 0 : 1} 0-40z"/></svg>`;
}

function footer() {
  const list = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div>`;
  return `<footer><div class="scene">${stars()}${moon()}
    <svg class="hills" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path opacity=".5" d="M0 46C90 10 160 30 250 42S420 4 520 22s170 42 260 18 150-28 220-10V100H0z"/><path d="M0 74c110-34 190-8 300-4s160-36 270-24 150 34 240 22 130-26 190-14V100H0z"/></svg>
    <div class="wrap"><div class="billing" id="billing"><h2><a href="events.html">See what’s on at the theatre</a></h2><div class="cal-acts"><a href="calendar.html">Full calendar</a></div></div>${facade()}</div></div>
  <div class="wrap"><div class="cols">
    <address><h2>401 Broad Street</h2><p>Nevada City, CA 95959</p>
      <p class="tel"><a href="tel:5302656161">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
      <p>Office open Monday to Friday, 10&nbsp;am to 3&nbsp;pm<br>Mail: PO Box 1066, Nevada City, CA&nbsp;95959</p>
      <p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=Nevada+Theatre%2C+401+Broad+Street%2C+Nevada+City%2C+CA+95959" target="_blank" rel="noopener">Get directions</a></p></address>
    ${list("What’s on", [["events.html", "Upcoming events"], ["calendar.html", "Calendar"], ["index.html#onyx-downtown", "Onyx Downtown"], ["index.html#nt-live", "National Theatre Live"]])}
    ${list("The theatre", [["gallery.html", "Look inside"], ["contact.html#rentals", "Rent the theatre"], ["index.html#news-and-updates", "News &amp; updates"], ["contact.html", "Contact"]])}
    <div class="f-news"><h2>Get the newsletter</h2><p>Hear about coming shows by email.</p>
      <form class="signup" action="${SITE.newsletter.replace("/subscribe?", "/subscribe/post?").replace("&", "&amp;")}" method="post" target="_blank"><input name="EMAIL" type="email" autocomplete="email" required aria-label="Email address" placeholder="Email address"><button>Subscribe</button></form></div>
  </div>
  <div class="f-give"><div><h2>Donate</h2><p>Your contribution will go toward the restoration and preservation of this historic landmark, under the leadership of the Nevada Theatre Commission.</p></div>${donateForm()}</div>
  <div class="county"><img src="${IMG}2023/04/image.png" width="615" height="338" loading="lazy" alt="Nevada County, California"><p>Funds were provided through the County of Nevada’s American Rescue Plan Act allocation for Community &amp; Economic Resiliency.</p></div>
  <div class="socket"><span>© Copyright - Nevada Theatre</span>${socials()}</div></div></footer>`;
}
async function tonight() { // what's next, by the theatre's own clock wherever the visitor is
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })), day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), here = document.body.dataset.page === "event" && (document.body.dataset.eventId || new URLSearchParams(location.search).get("id"));
  const over = p => (p.end && p.end > p.time ? toDate(p.date, p.end) : new Date(+p.at + 2 * 36e5)) < now, clock = p => fmtTime(p.at).toLowerCase();
  const all = (await loadEvents()).flatMap(e => e.performances.map(p => ({ e, p }))).filter(({ e, p }) => venueOf(e) === VENUE && !over(p)).sort((a, b) => a.p.at - b.p.at);
  document.querySelector("footer .scene").classList.toggle("show-night", all.some(x => +day(x.p.at) === +day(now)));
  const shows = [...new Map(all.filter(x => x.e.id !== here).reverse().map(x => [x.e.id, x])).values()].sort((a, b) => a.p.at - b.p.at), [next, ...rest] = shows; // the next date of each show, leaving out the one this page is about
  if (!next) return;
  const { e, p } = next, away = Math.round((day(p.at) - day(now)) / 864e5), when = away === 0 ? (p.at.getHours() >= 17 ? "Tonight" : "Today") : away === 1 ? "Tomorrow" : p.at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  document.getElementById("billing").innerHTML = `<p class="when">${when} at ${clock(p)}</p><h2><a href="${evUrl(e)}">${esc(e.title)}</a></h2><p>${e.presenter ? "Presented by " + esc(e.presenter.replace(/\s+presents?$/i, "")) : seriesLabel(e)}</p>
    <div class="cal-acts">${e.tickets ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : `<a class="tix" href="${evUrl(e)}" aria-label="Show details: ${esc(e.title)}">Show details</a>`}<a href="calendar.html">Full calendar</a></div>
    ${rest.length ? `<ul>${rest.slice(0, 2).map(x => `<li><a href="${evUrl(x.e)}">${esc(x.e.title)}</a> <span>${x.p.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${clock(x.p)}</span></li>`).join("")}</ul>` : ""}`;
  const pic = evImg(e), c = PICS[pic];
  document.getElementById("f-poster").setAttribute("href", c ? `${c[2]}-${c[3].find(w => w >= 300) || c[3][c[3].length - 1]}.webp` : pic);
}
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("afterbegin", header());
  document.body.insertAdjacentHTML("beforeend", footer());
  document.body.insertAdjacentHTML("beforeend", '<button class="to-top" aria-label="Back to top"></button>');
  document.querySelectorAll("[data-form]").forEach(el => { el.innerHTML = el.dataset.form === "donate" ? donateForm() : newsletterForm(); });
  document.querySelector(".skip").addEventListener("click", e => { e.preventDefault(); const m = document.getElementById("main"); if (m) { m.focus(); m.scrollIntoView(); } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-poster]"); if (b) lightbox([{ image: b.dataset.poster, caption: b.dataset.title, alt: b.dataset.title + " poster" }]); });
  menu(); toTop(); waves();
  const scene = document.querySelector("footer .scene"); whenSeen(scene, .35); // the lights come on as the theatre comes into view
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); tonight().catch(() => {}); } }, { rootMargin: "800px" }); io.observe(scene); } else tonight().catch(() => {});
  document.querySelectorAll(".fade").forEach(el => whenSeen(el, .5));
  const page = document.body.dataset.page;
  if (PAGES[page]) PAGES[page]();
  stats();
});

/* Visitor stats: counts page views with GoatCounter, without cookies. Off until SITE.stats is set; the admin page is never counted. */
function stats() {
  if (!SITE.stats) return;
  const s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = `https://${SITE.stats}.goatcounter.com/count`;
  document.head.appendChild(s);
}

/* ---------- motion, matched to the WordPress site ---------- */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches; // visitors who ask their device for less motion
function whenSeen(el, threshold = .15, delay = 0) { // adds .seen the first time an element scrolls into view; the CSS does the rest
  if (!("IntersectionObserver" in window)) return;
  el.classList.add("wait");
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => el.classList.add("seen"), delay); } }, { threshold });
  io.observe(el);
}
function menu() { // phone menu: a panel that slides in from the right
  const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  const set = open => { document.documentElement.classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", open); };
  set(false);
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.querySelector(".nav-shade").addEventListener("click", () => set(false));
  nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  document.querySelector(".site-header").addEventListener("keydown", e => { if (e.key === "Escape") { if (btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); } else document.activeElement.blur(); } });
}
function toTop() {
  const b = document.querySelector(".to-top"), show = () => b.classList.toggle("on", scrollY > 500);
  b.addEventListener("click", () => scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }));
  addEventListener("scroll", show, { passive: true }); show();
}
function waves() { // the layered hills along the top edge of a section
  document.querySelectorAll("section[data-wave]").forEach(s => s.insertAdjacentHTML("afterbegin", `<div class="wave" aria-hidden="true"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path opacity=".33" d="M473,67.3c-203.9,88.3-263.1-34-320.3,0C66,119.1,0,59.7,0,59.7V0h1000v59.7c0,0-62.1,26.1-94.9,29.3c-32.8,3.3-62.8-12.3-75.8-22.1C806,49.6,745.3,8.7,694.9,4.7S492.4,59,473,67.3z"/><path opacity=".66" d="M734,67.3c-45.5,0-77.2-23.2-129.1-39.1c-28.6-8.7-150.3-10.1-254,39.1s-91.7-34.4-149.2,0C115.7,118.3,0,39.8,0,39.8V0h1000v36.5c0,0-28.2-18.5-92.1-18.5C810.2,18.1,775.7,67.3,734,67.3z"/><path d="M766.1,28.9c-200-57.5-266,65.5-395.1,19.5C242,1.8,242,5.4,184.8,20.6C128,35.8,132.3,44.9,89.9,52.5C28.6,63.7,0,0,0,0h1000c0,0-9.9,40.9-83.6,48.1S829.6,47,766.1,28.9z"/></svg></div>`));
}
function slider(el, cards) { // one show at a time; moves on every 6 seconds and loops, like the old site
  const n = cards.length;
  if (n < 2) { el.innerHTML = `<div class="slider"><div class="slides">${cards.join("")}</div></div>`; return; }
  el.innerHTML = `<div class="slider" role="group" aria-roledescription="carousel" aria-label="Upcoming events"><div class="slides">${[cards[n - 1], ...cards, cards[0]].join("")}</div></div>
    <div class="slide-nav"><button data-d="-1">‹ &nbsp;Prev</button><button data-d="1">Next&nbsp; ›</button>${calm() ? "" : `<button class="pause">Pause</button>`}</div>`;
  const track = el.querySelector(".slides"); let i = 1, wrap, x0 = null, held = false, paused = false;
  const place = move => { track.style.transition = move && !calm() ? "" : "none"; track.style.transform = `translateX(${-100 * i}%)`; [...track.children].forEach((c, k) => { c.inert = k !== i; if (Math.abs(k - i) < 2) c.querySelectorAll("img").forEach(m => { m.loading = "eager"; }); }); };
  const settle = () => { clearTimeout(wrap); if (i === 0 || i === n + 1) { i = i ? 1 : n; place(false); track.offsetWidth; } };
  const go = d => { settle(); i += d; place(true); wrap = setTimeout(settle, 300); };
  let timer; const run = () => { clearInterval(timer); if (!calm()) timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); if (!held && !paused && !document.hidden && !el.contains(document.activeElement)) go(1); }, 6000); };
  el.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) { go(+b.dataset.d); run(); } const p = e.target.closest(".pause"); if (p) { paused = !paused; p.textContent = paused ? "Play" : "Pause"; } });
  el.addEventListener("pointerenter", e => { held = e.pointerType === "mouse"; }); el.addEventListener("pointerleave", () => { held = false; });
  track.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) { go(dx < 0 ? 1 : -1); run(); } });
  place(false); run();
}
function lightbox(items, at = 0) { // items: {image, caption} or {video}
  const d = document.createElement("dialog"); d.className = "lightbox"; d.setAttribute("aria-label", items[0].video ? "Film" : items.length > 1 ? "Photo gallery" : "Poster");
  d.innerHTML = `<div class="lb-body"></div>${items.length > 1 ? '<button class="lb-prev" aria-label="Previous photo">‹</button><button class="lb-next" aria-label="Next photo">›</button>' : ""}<button class="lb-close" aria-label="Close">×</button>`;
  const body = d.querySelector(".lb-body");
  const show = k => { at = (k + items.length) % items.length; const x = items[at];
    body.innerHTML = x.video ? `<iframe src="https://www.youtube-nocookie.com/embed/${x.video}?autoplay=1&amp;rel=0" title="A Vision of Here" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`
      : `<figure><img src="${esc(picBest(x.image))}" alt="${esc(x.alt || x.caption || "Nevada Theatre")}"><figcaption>${esc(x.caption || "")}${items.length > 1 ? `<span>${at + 1} of ${items.length}</span>` : ""}</figcaption></figure>`; };
  const close = () => { d.classList.remove("on"); setTimeout(() => { d.close(); d.remove(); }, calm() ? 0 : 300); };
  d.addEventListener("click", e => { if (e.target.closest(".lb-prev")) show(at - 1); else if (e.target.closest(".lb-next")) show(at + 1); else if (!e.target.closest("img,iframe,figcaption")) close(); });
  d.addEventListener("keydown", e => { if (items.length > 1 && e.key === "ArrowLeft") show(at - 1); if (items.length > 1 && e.key === "ArrowRight") show(at + 1); });
  d.addEventListener("cancel", e => { e.preventDefault(); close(); });
  document.body.append(d); show(at); d.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on")));
}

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
    _events = (await r.json()).events.filter(e => !e.hidden).map(e => ({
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
const fmtSpan = p => fmtTime(p.at) + (p.end ? ` – ${fmtTime(toDate(p.date, p.end))}` : ""); // with the end time, when the theatre has given one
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
    <div class="dline">${ICON.cal}<b>${String(p.at.getDate()).padStart(2, "0")}</b><span style="font-size:.75rem;color:#999">${p.at.toLocaleDateString("en-US", { month: "long" })}, ${p.at.getFullYear()}</span></div>
    <div class="wday">${p.at.toLocaleDateString("en-US", { weekday: "long" })}</div>
    <h4><a href="${evUrl(e)}">${esc(e.presenter ? e.presenter.replace(/Presents$/i, "presents").replace(/presents presents$/i,"presents") + " " : "")}${esc(e.title)}</a></h4>
    <div class="meta">${ICON.pin}${esc(venueOf(e) === VENUE ? venueLine(VENUE) : venueOf(e).name + ", " + venueLine(venueOf(e)))}</div><div class="meta">${ICON.clock}${fmtTime(p.at).toLowerCase()}</div>
    <div><a class="btn small" href="${evUrl(e)}" aria-label="View Detail: ${esc(e.title)}">View Detail</a></div></div>
    ${enlarge(e, "img", poster(evImg(e), "640px", 500, [767, 360]))}</article>`;
}
function erow({ e, p }) { // list row: one per performance
  return `<article class="erow">${enlarge(e, "img", poster(evImg(e), "285px", 320, [560, 220]))}
    <div class="txt"><h3><a href="${evUrl(e)}">${esc(e.title)}</a></h3><p>${esc(excerpt(e))}</p></div>
    <div class="side"><div class="meta">${ICON.cal}<b>${p.at.getDate()} ${p.at.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</b></div>
      <div class="meta">${ICON.clock}${fmtTime(p.at)}${p.note ? " · " + esc(p.note) : ""}</div><div class="meta">${venueHtml(e)}</div>
      ${e.tickets ? `<a class="btn" style="margin-top:6px;text-align:center" href="${esc(e.tickets)}" aria-label="Tickets: ${esc(e.title)}" target="_blank" rel="noopener">Tickets</a>` : ""}</div>
    <div class="foot"><a class="btn small" href="${evUrl(e)}" aria-label="View Detail: ${esc(e.title)}">View Detail</a></div></article>`;
}
function film(e) { // Onyx Downtown and National Theatre Live: a movie poster with its title and showtimes underneath
  const times = upcomingPerfs(e).map(p => `<span>${p.at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} ·&nbsp;${fmtTime(p.at).toLowerCase().replace(" ", "&nbsp;")}</span>`).join("");
  return `<a class="film-card" href="${evUrl(e)}"><div class="pic"><img ${picSet(evImg(e), "(max-width:767px) 50vw, 320px")} alt="" loading="lazy"></div><h4>${esc(e.title)}</h4><p>${times}</p></a>`;
}
function monthGroups(rows) {
  let html = "", cur = "";
  rows.forEach(r => { const m = r.p.at.toLocaleDateString("en-US", { month: "long", year: "numeric" }); if (m !== cur) { html += `${cur ? "</div>" : ""}<div class="divider"><h2>${m}</h2></div><div class="elist">`; cur = m; } html += erow(r); });
  return html ? html + "</div>" : "";
}

const SHOT = "(max-width:1236px) calc(100vw - 40px), 1196px"; // width of the large gallery photos
const LIST_STEP = 10, POSTER_STEP = 6; // how many events / posters show before "Load More", and how many each press adds
function loadMore(el, items, step, render) {
  let n = step;
  const draw = from => {
    el.innerHTML = render(items.slice(0, n)) + (n < items.length ? `<div class="more"><button class="btn" type="button">Load More</button></div>` : "");
    if (from) { const added = [...el.querySelectorAll(".erow,.film-card")].slice(from); added.forEach(x => x.classList.add("fresh")); const a = added[0] && (added[0].matches("a") ? added[0] : added[0].querySelector("h3 a")); if (a) a.focus({ preventScroll: true }); }
    const b = el.querySelector(".more button"); if (b) b.onclick = () => { const was = n; n += step; draw(was); };
  };
  draw(0);
}

/* ---------- pages ---------- */
const PAGES = {
  contact() { // today's office hours, by the theatre's clock wherever the visitor is, and a copy button for the email address
    const at = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })), day = at.getDay(), h = at.getHours(), now = document.getElementById("office-now");
    document.querySelectorAll(".hours [data-days]").forEach(r => r.classList.toggle("now", r.dataset.days.split(" ").includes(String(day))));
    const workday = day > 0 && day < 6, next = workday && h < 10 ? "today" : day >= 5 || day === 0 ? (day === 0 ? "tomorrow" : "Monday") : "tomorrow"; // regular hours only: the page doesn't know about holidays
    now.innerHTML = workday && h >= 10 && h < 15 ? "Regular office hours: <b>open until 3 pm today</b>" : `Regular office hours: closed now, <b>open ${next === "today" ? "today at 10 am" : next + " at 10 am"}</b>`;
    const b = document.getElementById("copy-email");
    if (navigator.clipboard) { b.hidden = false; b.setAttribute("aria-live", "polite"); b.onclick = async () => { const was = "Copy email address"; try { await navigator.clipboard.writeText(SITE.email); b.textContent = "Copied"; } catch (_) { b.textContent = SITE.email; } setTimeout(() => { b.textContent = was; }, 2500); }; }
  },

  async home() {
    const all = await loadEvents();
    const rows = upcomingRows(all.filter(e => e.series === "nevada-theatre"));
    const up = document.getElementById("upcoming");
    if (rows.length) slider(up, rows.slice(0, 10).map(ucard));
    else up.innerHTML = `<div class="empty">New shows are being booked. Check back soon or subscribe to our newsletter.</div>`;
    for (const s of ["onyx-downtown", "nt-live"]) {
      const el = document.getElementById("series-" + s); if (!el) continue;
      const r = upcomingRows(all.filter(e => e.series === s));
      if (r.length) loadMore(el, [...new Set(r.map(x => x.e))], POSTER_STEP, x => `<div class="films">${x.map(film).join("")}</div>`);
      else el.innerHTML = `<p class="none-yet">New screenings are on the way. Check back soon.</p>`;
    }
    try {
      const ig = await (await fetch("data/instagram.json", { cache: "no-cache" })).json();
      const el = document.getElementById("ig");
      if (el && ig.posts.length) el.innerHTML = `<div class="ig-head"><img width="340" height="156" src="${IMG}2021/09/nevada-theatre-header.png" alt=""><div><h3>${esc(ig.profile.username)}</h3><p>${esc(ig.profile.bio)}</p></div></div>
        <div class="ig">${ig.posts.slice(0, 8).map(p => `<a class="${p.video ? "video" : ""}" href="${esc(p.url)}" target="_blank" rel="noopener">${poster(p.image, "min(50vw, 300px)", 300)}<span>${esc(p.caption)}</span></a>`).join("")}</div>`;
    } catch (_) {}
    loadMore(document.getElementById("events-list"), upcomingRows(all), LIST_STEP, x => monthGroups(x) || `<div class="empty">No event found!</div>`);
    const jump = /^#[\w-]+$/.test(location.hash) && document.querySelector(location.hash); // the page grew while loading: land on the section asked for
    if (jump) jump.scrollIntoView({ behavior: "instant" });
  },

  async gallery() {
    const g = await (await fetch("data/gallery.json", { cache: "no-cache" })).json();
    const el = document.getElementById("gallery"), full = document.getElementById("gallery-full"), P = g.photos;
    const grid = P.slice(0, P.length > 3 ? P.length - P.length % 3 : P.length); // whole rows of three; every photo is also shown large below
    el.innerHTML = grid.map((p, k) => `<button class="tile" data-k="${k}" aria-label="Enlarge photo ${k + 1}"><span><img ${fill(p.image, "max(41vw, 240px)", 0)} loading="lazy" alt="${esc(p.alt || p.caption || "Nevada Theatre")}"></span></button>`).join("");
    full.innerHTML = P.map((p, k) => `<figure><img data-k="${k}" ${picSet(p.image, SHOT)} alt="${esc(p.alt || p.caption || "Nevada Theatre")}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("");
    el.querySelectorAll(".tile").forEach((t, k) => whenSeen(t, .1, (k % 3) * 120));
    el.addEventListener("click", e => { const t = e.target.closest("[data-k]"); if (t) lightbox(P, +t.dataset.k); });
    document.getElementById("play").addEventListener("click", () => lightbox([{ video: SITE.film }]));
  },

  async events() {
    const all = await loadEvents();
    const listEl = document.getElementById("list"), fEl = document.getElementById("filters");
    let filter = new URLSearchParams(location.search).get("series") || "all";
    const opts = [["all", "All events"], ...Object.entries(SITE.series).map(([k, v]) => [k, v.label])];
    const draw = () => {
      fEl.innerHTML = opts.map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === filter}">${l}</button>`).join("");
      loadMore(listEl, upcomingRows(all.filter(e => filter === "all" || e.series === filter)), LIST_STEP, x => monthGroups(x) || `<div class="empty">No event found!</div>`);
    };
    fEl.addEventListener("click", ev => { const k = ev.target.dataset.k; if (k) { filter = k; draw(); } });
    draw();
  },

  async calendar() {
    const all = await loadEvents(), $ = id => document.getElementById(id);
    const page = $("cal-page"), cal = $("cal"), list = $("cal-list"), title = $("cal-title"), find = $("cal-find"), months = $("cal-months"), seriesEl = $("cal-series");
    const now = new Date(), day0 = today0(), key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, long = d => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    let month = /^#\d{4}-(0[1-9]|1[0-2])$/.test(location.hash) ? toDate(location.hash.slice(1) + "-01") : new Date(now.getFullYear(), now.getMonth(), 1);
    let series = "all", open = null; // open = date of the day whose shows are on display
    const dot = e => { const s = SITE.series[e.series] || SITE.series["nevada-theatre"]; return `<i class="dot ${s.cls}"></i>`; };
    const clock = p => fmtTime(p.at).toLowerCase().replace(" ", "&nbsp;");
    const over = p => p.at < day0;

    // every day with shows, in order: [{ date, shows: [{ e, perfs }] }]
    const daysOf = evs => {
      const m = new Map();
      evs.flatMap(e => e.performances.map(p => ({ e, p }))).sort((a, b) => a.p.at - b.p.at).forEach(({ e, p }) => {
        if (!m.has(p.date)) m.set(p.date, { date: p.date, at: toDate(p.date), shows: [] });
        const s = m.get(p.date).shows, x = s.find(s => s.e === e); x ? x.perfs.push(p) : s.push({ e, perfs: [p] });
      });
      return [...m.values()];
    };
    const wanted = () => all.filter(e => series === "all" || e.series === series);
    const times = ps => ps.length > 2 ? `${ps.length} showings from ${clock(ps[0])}` : ps.map(clock).join(" &amp; ");

    const ics = (e, p) => { // a calendar file for one performance, for any calendar app
      const t = s => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n"), v = venueOf(e), end = p.end ? toDate(p.date, p.end) : new Date(p.at.getTime() + 72e5);
      if (end < p.at) end.setDate(end.getDate() + 1); // runs past midnight
      const z = n => String(n).padStart(2, "0"), at = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${z(d.getHours())}${z(d.getMinutes())}00`;
      const rule = (name, from, to, start, by) => [`BEGIN:${name}`, `TZOFFSETFROM:${from}`, `TZOFFSETTO:${to}`, `DTSTART:${start}`, `RRULE:FREQ=YEARLY;${by}`, `END:${name}`];
      const url = new URL(evUrl(e), document.baseURI).href;
      return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nevada Theatre//Calendar//EN", "BEGIN:VTIMEZONE", "TZID:America/Los_Angeles",
        ...rule("DAYLIGHT", "-0800", "-0700", "20070311T020000", "BYMONTH=3;BYDAY=2SU"), ...rule("STANDARD", "-0700", "-0800", "20071104T020000", "BYMONTH=11;BYDAY=1SU"), "END:VTIMEZONE",
        "BEGIN:VEVENT", `UID:${e.id}-${p.date}-${p.time.replace(":", "")}@nevadatheatre.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
        `DTSTART;TZID=America/Los_Angeles:${at(p.at)}`, `DTEND;TZID=America/Los_Angeles:${at(end)}`, `SUMMARY:${t(e.title)}`, `LOCATION:${t(`${v.name}, ${venueLine(v)}`)}`,
        `DESCRIPTION:${t([p.note, p.end ? "" : "The end time is a guess.", url].filter(Boolean).join("\n"))}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    };
    const acts = (e, perfs, full) => `<div class="cal-acts">${e.tickets && !perfs.every(over) ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : ""}${full ? `<a href="${evUrl(e)}" aria-label="Show details: ${esc(e.title)}">Show details</a>${perfs.filter(p => !over(p)).map((p, k, a) => `<button type="button" data-ics="${esc(e.id)}" data-k="${e.performances.indexOf(p)}">Add ${a.length > 1 ? clock(p) + " " : ""}to my calendar</button>`).join("")}` : ""}</div>`;
    const pic = (e, sizes) => enlarge(e, "pic", `<img ${picSet(evImg(e), sizes)} alt="" loading="lazy">`);

    const cell = (d, x, i) => {
      const today = +d === +day0, cls = `day${d.getMonth() !== month.getMonth() ? " out" : ""}${today ? " today" : ""}${d < day0 ? " gone" : ""}`, num = `<span class="num"><b>${d.getDate()}</b>${today ? "<i>Today</i>" : ""}</span>`;
      if (!x) return `<div class="${cls}">${d.getMonth() !== month.getMonth() ? "" : num}</div>`;
      const label = `${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}: ${x.shows.map(s => `${s.e.title}, ${times(s.perfs).replace(/&nbsp;/g, " ").replace("&amp;", "and")}`).join("; ")}`;
      return `<button type="button" class="${cls} on" style="--i:${i}" data-day="${x.date}" aria-expanded="false" aria-label="${esc(label)}">${num}
        <span class="pics">${x.shows.map(s => `<span>${poster(evImg(s.e), "170px", 176, [767, 62])}</span>`).join("")}${x.shows.length > 1 ? `<span class="more-shows">+${x.shows.length - 1}</span>` : ""}</span>
        ${x.shows.map(s => `<span class="show"><strong>${esc(s.e.title)}</strong>${dot(s.e)}${times(s.perfs)}</span>`).join("")}</button>`;
    };
    const act = ({ e, perfs }) => {
      const rest = upcomingPerfs(e).filter(p => p.date !== perfs[0].date);
      return `<div class="act">${pic(e, "230px")}<div><p>${dot(e)}${esc(e.presenter || seriesLabel(e))}</p><h4><a href="${evUrl(e)}">${esc(e.title)}</a></h4>
        <ul class="when">${perfs.map(p => `<li><b>${fmtSpan(p).toLowerCase()}</b>${esc(p.note || "")}</li>`).join("")}</ul>
        <p>${esc(e.summary || excerpt(e))}</p>${e.price ? `<p><b>${esc(e.price)}</b></p>` : ""}
        ${rest.length ? `<p>Also ${rest.slice(0, 4).map(p => `${p.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${clock(p)}`).join("; ")}${rest.length > 4 ? `; and ${rest.length - 4} more` : ""}</p>` : ""}
        ${perfs.every(over) ? "<p>This show has passed.</p>" : ""}${acts(e, perfs, true)}</div></div>`;
    };
    const row = x => x.shows.map(({ e, perfs }) => `<article class="${x.at < day0 ? "gone" : ""}"><time datetime="${x.date}">${x.at.toLocaleDateString("en-US", { weekday: "short" })}<b>${x.at.getDate()}</b>${x.at.toLocaleDateString("en-US", { month: "short" })}</time>${pic(e, "110px")}
      <div><h4><a href="${evUrl(e)}">${esc(e.title)}</a></h4><p class="t">${perfs.map(p => clock(p) + (p.note ? ` (${esc(p.note)})` : "")).join(", ")}</p><p>${dot(e)}${esc(e.presenter || seriesLabel(e))}</p></div>${acts(e, perfs)}</article>`).join("");

    const show = (date, focus) => { // open a day under its week, or close it
      const old = cal.querySelector(".stage"); if (old) old.remove();
      cal.querySelectorAll("[aria-expanded=true]").forEach(b => b.setAttribute("aria-expanded", false));
      const was = open; open = date;
      if (!date) { const b = was && cal.querySelector(`[data-day="${was}"]`); if (b && focus) b.focus(); return; }
      const b = cal.querySelector(`[data-day="${date}"]`), cells = [...cal.querySelectorAll(".day")], k = cells.indexOf(b), x = daysOf(wanted()).find(d => d.date === date);
      b.setAttribute("aria-expanded", true);
      cells[k - k % 7 + 6].insertAdjacentHTML("afterend", `<div class="stage" role="region" aria-labelledby="stage-day" style="--col:${k % 7}"><h3 id="stage-day" tabindex="-1">${x.at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h3>${x.shows.map(act).join("")}<button type="button" class="x" aria-label="Close">×</button></div>`);
      const s = cal.querySelector(".stage"); s.querySelector("h3").focus({ preventScroll: true });
      const r = s.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) scrollBy({ top: Math.min(r.bottom - innerHeight + 20, b.getBoundingClientRect().top - 12), behavior: calm() ? "auto" : "smooth" });
    };
    const draw = () => {
      open = null;
      const q = find.value.trim().toLowerCase(), days = daysOf(wanted()), here = days.filter(x => key(x.at) === key(month)), name = series === "all" ? "" : SITE.series[series].label + " ";
      // month buttons: this month to the last one with a show, and the one on view
      const last = days.length && days[days.length - 1].at > now ? days[days.length - 1].at : now, tabs = [];
      for (let d = new Date(now.getFullYear(), now.getMonth(), 1); d <= last; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) tabs.push(d);
      months.innerHTML = tabs.map(d => { const n = days.filter(x => key(x.at) === key(d)).reduce((s, x) => s + x.shows.reduce((a, y) => a + y.perfs.length, 0), 0);
        return `<button type="button" data-m="${key(d)}" aria-pressed="${!q && key(d) === key(month)}" aria-label="${long(d)}, ${n || "no"} ${n === 1 ? "show" : "shows"}">${d.toLocaleDateString("en-US", { month: "short" })}<small>${n ? `${n} ${n === 1 ? "show" : "shows"}` : "None yet"}</small></button>`; }).join("");
      const on = months.querySelector("[aria-pressed=true]"); if (on) months.scrollLeft = on.offsetLeft - months.offsetLeft - 60;
      seriesEl.innerHTML = [["all", "All shows"], ...Object.entries(SITE.series).map(([k, v]) => [k, v.label])].map(([k, l]) => `<button type="button" data-s="${k}" aria-pressed="${k === series}">${k === "all" ? "" : `<i class="dot ${SITE.series[k].cls}"></i>`}${l}</button>`).join("");
      page.classList.toggle("searching", q.length > 1);
      if (q.length > 1) { // search looks through every month, coming shows first
        const hits = daysOf(wanted().filter(e => `${e.title} ${e.presenter || ""} ${(e.performers || []).join(" ")} ${(e.categories || []).join(" ")} ${seriesLabel(e)}`.toLowerCase().includes(q)));
        const soon = hits.filter(x => x.at >= day0), past = hits.filter(x => x.at < day0).reverse();
        title.textContent = "Search";
        list.innerHTML = `<div class="agenda">${soon.length ? `<h3>Coming up</h3>${soon.map(row).join("")}` : ""}${past.length ? `<h3>Past shows</h3>${past.map(row).join("")}` : ""}${hits.length ? "" : `<div class="cal-none"><p>No ${name}shows match “${esc(find.value.trim())}”.</p><button type="button" data-clear>Clear search</button></div>`}</div>`;
        return;
      }
      title.textContent = long(month);
      const then = days.find(x => x.at >= day0 && x.at > month && key(x.at) !== key(month));
      const none = here.length ? "" : `<div class="cal-none"><p>No ${name}shows ${key(month) < key(now) ? "were listed" : "are listed yet"} for ${long(month)}.</p>${then ? `<button type="button" data-m="${key(then.at)}">Go to ${long(then.at)}</button>` : ""}</div>`;
      let html = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(d => `<div class="dow"><abbr title="${d}" style="text-decoration:none">${d.slice(0, 3)}</abbr></div>`).join("");
      const lead = month.getDay(), size = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      for (let i = 0, n = 0; i < Math.ceil((lead + size) / 7) * 7; i++) { const d = new Date(month.getFullYear(), month.getMonth(), 1 - lead + i), x = here.find(x => +x.at === +d); html += cell(d, x, x ? n++ : 0); }
      cal.innerHTML = none + html;
      cal.classList.remove("fresh"); cal.offsetWidth; cal.classList.add("fresh");
      list.innerHTML = here.length ? `<div class="agenda">${here.map(row).join("")}</div>` : `<div class="agenda list-none">${none}</div>`;
    };
    const go = d => { // the lights go down, the month changes, the lights come up
      month = d; find.value = ""; history.replaceState(null, "", "#" + key(d));
      page.classList.add("turning"); setTimeout(() => { draw(); page.classList.remove("turning"); }, calm() ? 0 : 220);
    };
    const step = n => go(new Date(month.getFullYear(), month.getMonth() + n, 1));

    $("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
    find.addEventListener("input", draw);
    page.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.m) go(toDate(d.m + "-01"));
      else if (d.s) { series = d.s; draw(); seriesEl.querySelector(`[data-s="${series}"]`).focus({ preventScroll: true }); }
      else if (d.v) { page.dataset.view = d.v; $("cal-view").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (find.value) { find.value = ""; draw(); } }
      else if ("clear" in d) { find.value = ""; draw(); find.focus(); }
      else if (d.day) show(open === d.day ? null : d.day, true);
      else if (b.matches(".x")) show(null, true);
      else if (d.ics) { const e = all.find(e => e.id === d.ics), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics(e, e.performances[+d.k])], { type: "text/calendar" })); a.download = e.id + ".ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
    });
    cal.addEventListener("keydown", ev => { if (ev.key === "Escape" && open) show(null, true); });
    addEventListener("hashchange", () => { if (/^#\d{4}-(0[1-9]|1[0-2])$/.test(location.hash) && location.hash.slice(1) !== key(month)) go(toDate(location.hash.slice(1) + "-01")); });

    const up = upcomingRows(all).find(r => r.p.at > now) || upcomingRows(all)[0];
    $("cal-next").innerHTML = up ? `<div class="nextup">${pic(up.e, "216px")}<div><p>Next show: ${+toDate(up.p.date) === +day0 ? "today" : up.p.at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${clock(up.p)}</p><h2><a href="${evUrl(up.e)}">${esc(up.e.title)}</a></h2><p>${esc(up.e.presenter || seriesLabel(up.e))}</p>${acts(up.e, [up.p])}</div></div>` : `<p>New shows are being booked. Check back soon.</p>`;
    draw();
  },

  async event() {
    const id = document.body.dataset.eventId || new URLSearchParams(location.search).get("id");
    const e = (await loadEvents()).find(x => x.id === id);
    const el = document.getElementById("detail");
    if (!e) { el.innerHTML = `<div class="empty">Sorry, we couldn't find that event. <a href="events.html">See all events</a>.</div>`; return; }
    if (!document.body.dataset.eventId) document.title = `${e.title} · Nevada Theatre`; // a published event page already has its full title
    document.getElementById("ev-title").textContent = (e.presenter ? e.presenter.replace(/Presents$/i, "presents").replace(/presents presents$/i,"presents") + " " : "") + e.title;
    document.getElementById("ev-crumb").textContent = e.title;
    const now = today0(), o = e.organizer || {}, next = upcomingPerfs(e)[0];
    const when = next || e.performances[e.performances.length - 1];
    el.innerHTML = `${when ? `<div class="datebar"><div>${ICON.cal}<p><b>${next ? (e.performances.length > 1 ? "Next show" : "Date") : "Date"}</b>${fmtDate(when.at)}${next ? "" : '<em>This event has passed</em>'}</p></div><div>${ICON.clock}<p><b>Time</b>${fmtSpan(when)}${when.note ? `<br><small>${esc(when.note)}</small>` : ""}</p></div></div>` : ""}
      <div>
        ${enlarge(e, "show-poster", `<img ${picSet(evImg(e), "(max-width:860px) calc(100vw - 40px), 860px")} fetchpriority="high" alt="${e.image ? esc(e.title) + " poster" : "Nevada Theatre"}" style="width:100%">`)}
        <div class="box story">${(e.categories || []).length ? `<div class="tags">${e.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}</div>` : ""}
        ${e.runLabel ? `<p><b>${esc(e.runLabel)}</b></p>` : ""}
        ${(Array.isArray(e.description) ? e.description : [e.description || e.summary || ""]).map(p => `<p>${esc(p)}</p>`).join("")}
        ${e.tickets ? `<p>Get your tickets <a href="${esc(e.tickets)}" target="_blank" rel="noopener"><b>HERE</b></a>.</p>` : ""}</div>
      </div>
      <aside>
        ${e.tickets || e.price ? `<div class="box">${e.tickets ? `<a class="btn-tix" href="${esc(e.tickets)}" target="_blank" rel="noopener">Tickets</a>` : ""}${e.price ? `<p style="margin:0"><b>Cost:</b> ${esc(e.price)}</p>` : ""}</div>` : ""}
        ${e.performances.length > 1 ? `<div class="box"><h2>All performances</h2><ul class="perf">${e.performances.map(p => `<li class="${p.at < now ? "past" : ""}"><span>${fmtDate(p.at)}${p.note ? `<br><small class="muted">${esc(p.note)}</small>` : ""}</span><b>${fmtSpan(p)}</b></li>`).join("")}</ul></div>` : ""}
        <div class="box"><h2>Location</h2><div class="meta" style="font-size:.8rem">${venueHtml(e)}</div></div>
        ${o.name ? `<div class="box"><h2>Organizer</h2>${o.logo ? `<img src="${esc(o.logo)}" alt="" style="width:83px;height:83px;object-fit:contain;border-radius:3px;margin-bottom:8px">` : ""}<p style="margin:0;font-size:.85rem"><b>${esc(o.name)}</b>${o.phone ? `<br>${esc(o.phone)}` : ""}${o.email ? `<br><a href="mailto:${esc(o.email)}">${esc(o.email)}</a>` : ""}${o.website ? `<br><a href="${esc(o.website)}" target="_blank" rel="noopener">Website</a>` : ""}</p></div>` : ""}
      </aside>`;
    // tabs on the screen edges that slide open to the previous and next show
    const order = _events.filter(x => x.performances.length).sort((a, b) => a.performances[0].at - b.performances[0].at), k = order.findIndex(x => x.id === e.id);
    const tab = (x, c, t) => x ? `<a class="ev-tab ${c}" href="${evUrl(x)}" aria-label="${t} event: ${esc(x.title)}"><i>${c === "prev" ? "‹" : "›"}</i><span>${esc(x.title)}</span><img ${picSet(evImg(x), "80px")} alt="" loading="lazy"></a>` : "";
    if (k >= 0) (document.getElementById("main") || document.body).insertAdjacentHTML("beforeend", tab(order[k - 1], "prev", "Previous") + tab(order[k + 1], "next", "Next"));
  }
};
