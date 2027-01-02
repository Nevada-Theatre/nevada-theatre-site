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
  ["index.html", "Nevada Theatre", [["index.html", "Home"], ["index.html#upcoming-events", "Upcoming Events"], ["index.html#visit", "Plan Your Visit"], ["gallery.html", "Gallery"]]],
  ["events.html", "Events", [["events.html", "All Events"], ["index.html#onyx-downtown", "Onyx Downtown"], [ONYX_CALENDAR, "Onyx Downtown Monthly Calendar"], ["index.html#nt-live", "National Theatre Live"]]],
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
  return `<img class="blur" ${picSet(src, "160px")} alt="" loading="lazy">${whole(src, w, h, phone)}`; };
const whole = (src, w, h, phone) => { // the same without the blurred copy
  const p = PICS[src], fit = (a, b) => p ? `min(${a}, ${Math.ceil(b * p[0] / p[1])}px)` : a;
  return `<img class="whole" ${picSet(src, `${phone ? `(max-width:${phone[0]}px) ${fit("100vw", phone[1])}, ` : ""}${fit(w, h)}`)} alt="" loading="lazy">`; };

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

function footer() {
  const links = [["events.html", "Upcoming events"], ["calendar.html", "Calendar"], ["gallery.html", "Look inside"], ["contact.html#rentals", "Rent the theatre"], ["contact.html", "Contact"]];
  return `<footer><div class="wrap"><div class="cols">
    <address><h2>401 Broad Street</h2><p>Nevada City, CA 95959</p>
      <p class="tel"><a href="tel:5302656161">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
      <p>Mail: PO Box 1066, Nevada City, CA&nbsp;95959</p></address>
    <ul class="f-links">${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul>
    <div class="f-join"><h2>Get the newsletter</h2>
      <form class="signup" action="${SITE.newsletter.replace("/subscribe?", "/subscribe/post?").replace("&", "&amp;")}" method="post" target="_blank"><input name="EMAIL" type="email" autocomplete="email" required aria-label="Email address" placeholder="Email address"><button>Subscribe</button></form>
      <h2>Support the theatre</h2><p>Your contribution will go toward the restoration and preservation of this historic landmark, under the leadership of the Nevada Theatre Commission.</p>${donateForm()}</div>
  </div>
  <div class="county"><img src="${IMG}2023/04/image.png" width="615" height="338" loading="lazy" alt="Nevada County, California"><p>Funds were provided through the County of Nevada’s American Rescue Plan Act allocation for Community &amp; Economic Resiliency.</p></div>
  <div class="socket"><span>© Copyright - Nevada Theatre</span>${socials()}</div></div></footer>`;
}
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("afterbegin", header());
  document.body.insertAdjacentHTML("beforeend", footer());
  document.body.insertAdjacentHTML("beforeend", '<button class="to-top" aria-label="Back to top"></button>');
  document.querySelectorAll("[data-form]").forEach(el => { el.innerHTML = el.dataset.form === "donate" ? donateForm() : newsletterForm(); });
  document.querySelector(".skip").addEventListener("click", e => { e.preventDefault(); const m = document.getElementById("main"); if (m) { m.focus(); m.scrollIntoView(); } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-poster]"); if (b) lightbox([{ image: b.dataset.poster, caption: b.dataset.title, alt: b.dataset.title + " poster" }]); });
  menu(); toTop(); mailLinks();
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

/* Email without relying on the visitor's computer having an email app set up: the message opens ready-written in their own Gmail,
   Outlook or Yahoo, or can be copied. Nothing passes through the website. Phones always have an email app, so there it is offered first. */
const onPhone = () => matchMedia("(hover:none) and (pointer:coarse)").matches;
const MAIL_WAYS = [
  ["Gmail", m => `https://mail.google.com/mail/?view=cm&fs=1&to=${m.to}&su=${m.subject}&body=${m.body}`],
  ["Outlook", m => `https://outlook.live.com/mail/0/deeplink/compose?to=${m.to}&subject=${m.subject}&body=${m.body}`],
  ["Yahoo Mail", m => `https://compose.mail.yahoo.com/?to=${m.to}&subject=${m.subject}&body=${m.body}`],
  ["Email app", m => `mailto:${m.to}?subject=${m.subject}&body=${m.body}`]
];
function mailWays(box, said, message, ready = () => true) { // box: gets the buttons; said: where to say what happened; message: () => ({ to, subject, body })
  const ways = MAIL_WAYS.map(([name], k) => [name, k]).filter(([name]) => !onPhone() || name === "Email app"), m0 = message();
  box.innerHTML = ways.map(([name, k], n) => `<a href="#" data-way="${k}"${n ? "" : ' class="tix"'}${name === "Email app" ? "" : ' target="_blank" rel="noopener"'}>${name}</a>`).join("") + `<button type="button">${m0.body ? "Copy message" : "Copy address"}</button>`;
  const fillIn = a => { const m = message(); a.href = MAIL_WAYS[a.dataset.way][1]({ to: m.to, subject: encodeURIComponent(m.subject), body: encodeURIComponent(m.body.replace(/\n/g, "\r\n")) }).replace(/\?subject=&body=$/, ""); };
  box.querySelectorAll("a").forEach(a => {
    fillIn(a);
    a.addEventListener("click", e => {
      if (!ready()) return e.preventDefault();
      fillIn(a);
      said.textContent = a.target ? `Your message is opening in ${a.textContent}. It isn't sent until you press Send there.` : "Your email app should open with the message. If nothing happens, use another button.";
    });
  });
  box.querySelector("button").addEventListener("click", async () => {
    if (!ready()) return;
    const m = message();
    try { await navigator.clipboard.writeText(m.body ? `To: ${m.to}\nSubject: ${m.subject}\n\n${m.body}` : m.to); said.textContent = m.body ? `Copied. Paste it into an email to ${m.to}.` : "Copied."; }
    catch (_) { said.textContent = `Couldn't copy. Please write to ${m.to}.`; }
  });
}
function mailLinks() { // on a computer, every email link on the site offers the same choices
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.dataset.way || onPhone() || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const u = new URL(a.href), to = decodeURIComponent(u.pathname), subject = u.searchParams.get("subject") || "";
    const d = document.createElement("dialog"); d.className = "mail-box"; d.setAttribute("aria-labelledby", "mail-to");
    d.innerHTML = `<button type="button" class="x" aria-label="Close">×</button><p>Write to</p><h2 id="mail-to">${esc(to)}</h2><div class="cal-acts mail-ways"></div><p class="mail-said" role="status"></p>`;
    mailWays(d.querySelector(".mail-ways"), d.querySelector(".mail-said"), () => ({ to, subject, body: "" }));
    d.addEventListener("click", x => { if (x.target === d || x.target.closest(".x")) d.close(); });
    d.addEventListener("close", () => d.remove());
    document.body.append(d); d.showModal();
  });
}
function rentForm() {
  const f = document.getElementById("rent-form"), v = n => f.elements[n].value.trim();
  f.hidden = false;
  f.addEventListener("submit", e => e.preventDefault());
  mailWays(f.querySelector(".mail-ways"), f.querySelector(".mail-said"), () => ({
    to: SITE.email,
    subject: ["Rental inquiry", [v("event"), v("dates")].filter(Boolean).join(", ")].filter(Boolean).join(": "),
    body: ["Hello Chase,", "I'd like to ask about renting the Nevada Theatre.",
      [["Kind of event", "event"], ["Dates in mind", "dates"], ["Expected audience", "people"], ["Phone", "phone"]].filter(([, n]) => v(n)).map(([l, n]) => `${l}: ${v(n)}`).join("\n"),
      v("more"), `Thank you,\n${v("name")}`].filter(Boolean).join("\n\n")
  }), () => f.reportValidity());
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
function slider(el, cards, tabs) { // one show at a time; moves on every 7 seconds and loops. tabs: [small picture, date, title] of each show, to jump straight to it
  const n = cards.length;
  if (n < 2) { el.innerHTML = `<div class="slides">${cards.join("")}</div>`; return; }
  const auto = !calm(), arrow = d => `<button type="button" class="turn" data-d="${d}" aria-label="${d < 0 ? "Previous" : "Next"} show"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg></button>`;
  el.innerHTML = `<div class="slider" role="group" aria-roledescription="carousel" aria-label="Upcoming events"><div class="slides">${[cards[n - 1], ...cards, cards[0]].join("")}</div></div>
    <div class="slide-nav">${arrow(-1)}<div class="tabs">${tabs.map(([pic, date, title], k) => `<button type="button" data-k="${k + 1}" aria-label="${esc(`${date}: ${title}`)}"><span class="pic">${pic}</span><b>${date}</b><i></i></button>`).join("")}</div>${arrow(1)}${auto ? `<button type="button" class="turn pause" aria-label="Pause the slider"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M8 5v14M16 5v14"/><path class="go" d="M8 5l11 7-11 7z"/></svg></button>` : ""}</div>`;
  const track = el.querySelector(".slides"), strip = el.querySelector(".tabs"), pause = el.querySelector(".pause"); let i = 1, wrap, x0 = null;
  const place = move => {
    track.style.transition = move && !calm() ? "" : "none"; track.style.transform = `translateX(${-100 * i}%)`;
    [...track.children].forEach((c, k) => { c.inert = k !== i; if (Math.abs(k - i) < 2) c.querySelectorAll("img").forEach(m => { m.loading = "eager"; }); });
    const at = (i + n - 1) % n;
    [...strip.children].forEach((b, k) => { if (k === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const b = strip.children[at]; strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: move && !calm() ? "smooth" : "instant" }); // on a phone the strip follows along
  };
  const settle = () => { clearTimeout(wrap); if (i === 0 || i === n + 1) { i = i ? 1 : n; place(false); track.offsetWidth; } };
  const to = k => { i = k; place(true); wrap = setTimeout(settle, 600); };
  const go = d => { settle(); to(i + d); };
  // the gold line under the current show is the clock: when it has filled, the next show comes on. The CSS holds it while someone is pointing at or tabbing through the slider.
  el.addEventListener("animationend", e => { if (auto && e.animationName === "slide-clock") go(1); });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => el.classList.toggle("away", !es[es.length - 1].isIntersecting), { threshold: .25 }).observe(el); // and while it is off the screen
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-d]"), t = e.target.closest("[data-k]");
    if (b) go(+b.dataset.d); else if (t) { settle(); if (+t.dataset.k !== i) to(+t.dataset.k); }
    else if (pause && e.target.closest(".pause")) pause.setAttribute("aria-label", el.classList.toggle("paused") ? "Play the slider" : "Pause the slider");
  });
  track.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); });
  place(false);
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
const seriesLabel = e => (SITE.series[e.series] || SITE.series["nevada-theatre"]).label;

const PRETTY_EVENT_URLS = false; // the publish step (tools/build.py) switches this on: each show then has its own page at events/<id>/
const evUrl = e => PRETTY_EVENT_URLS ? `events/${encodeURIComponent(e.id)}/` : `event.html?id=${encodeURIComponent(e.id)}`;
const FALLBACK_IMG = "assets/event-fallback.svg"; // shown for an event that has no poster yet
const HALL = "assets/wp/2022/02/AkimAginsky21-1303.jpg"; // the murals and the red seats, behind an event page that has no poster
const evImg = e => e.image || FALLBACK_IMG;
const excerpt = e => { const t = (e.runLabel ? e.runLabel + " " : "") + (Array.isArray(e.description) ? e.description.join(" ") : (e.description || e.summary || "")); return t.length > 230 ? t.slice(0, 230).replace(/\s+\S*$/, "") + " […]" : t; };
const upcomingRows = (evs) => { const r = []; evs.forEach(e => upcomingPerfs(e).forEach(p => r.push({ e, p }))); return r.sort((a, b) => a.p.at - b.p.at); };

const MONTH_DAY = { month: "long", day: "numeric" };
function runDates(ps) { // "January 8", "January 8 – 9", "January 30 – February 1"
  const a = ps[0].at, b = ps[ps.length - 1].at, f = MONTH_DAY;
  return a.toLocaleDateString("en-US", f) + (a.toDateString() === b.toDateString() ? "" : ` – ${a.getMonth() === b.getMonth() ? b.getDate() : b.toLocaleDateString("en-US", f)}`);
}
function ucard(e) { // home "Upcoming Events": one per show, with every date still to come
  const ps = upcomingPerfs(e), one = ps.length === 1, shown = ps.length > 4 ? ps.slice(0, 3) : ps, v = venueOf(e), link = evUrl(e);
  const time = p => `<div>${fmtSpan(p).toLowerCase()}${p.note ? ` <span>${esc(p.note)}</span>` : ""}</div>`;
  return `<article class="ucard"><div class="info">
    <p class="date">${one ? ps[0].at.toLocaleDateString("en-US", { weekday: "long", ...MONTH_DAY }) : runDates(ps)}</p>
    <h3><a href="${link}">${esc(e.title)}</a></h3>
    ${e.presenter ? `<p class="by">${esc(e.presenter.replace(/Presents$/, "presents"))}</p>` : ""}
    ${e.summary ? `<p class="sum">${esc(e.summary)}</p>` : ""}
    <ul class="times">${shown.map(p => `<li>${one ? "" : `<b>${p.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</b>`}${time(p)}</li>`).join("")}${ps.length > shown.length ? `<li><a href="${link}">and ${ps.length - shown.length} more showings</a></li>` : ""}</ul>
    ${v === VENUE ? "" : `<p class="sum">At ${esc(v.name)}, ${esc(venueLine(v))}</p>`}
    <div class="cal-acts">${e.tickets ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : ""}<a href="${link}" aria-label="Show details: ${esc(e.title)}">Show details</a></div></div>
    ${enlarge(e, "img", whole(evImg(e), "660px", 500, [767, 340]))}</article>`;
}
function film(e, mixed) { // a poster with its title and showtimes underneath. mixed: a row that also holds wide posters, which sit over a blurred copy of themselves
  const ps = upcomingPerfs(e), times = ps.slice(0, 3).map(p => `<span>${p.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${fmtTime(p.at).toLowerCase().replace(" ", "&nbsp;")}</span>`).join("");
  return `<li class="film-card"><a href="${evUrl(e)}"><span class="pic">${mixed ? poster(evImg(e), "220px", 330) : `<img ${picSet(evImg(e), "(max-width:767px) 44vw, 220px")} alt="" loading="lazy">`}</span><span class="t">${times}${ps.length > 3 ? `<span>and ${ps.length - 3} more</span>` : ""}</span><h3>${esc(e.title)}</h3></a>${e.tickets ? `<a class="get" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : ""}</li>`;
}
function shelf(el, cards, what = "films") { // one row of posters that slides sideways: swipe it, or use the arrows
  const arrow = d => `<button type="button" class="turn" data-d="${d}" aria-label="${d < 0 ? "Earlier" : "Later"} ${what}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg></button>`;
  const box = document.createElement("template"); box.innerHTML = `<ul class="films">${cards.join("")}</ul><div class="films-nav">${arrow(-1)}${arrow(1)}</div>`; // a template fetches nothing
  if ("IntersectionObserver" in window) { // fetch each poster shortly before it is seen; the browser's own lazy loading starts a few screens too early
    const io = new IntersectionObserver(es => es.forEach(({ target: m, isIntersecting }) => { if (isIntersecting) { io.unobserve(m); m.srcset = m.dataset.srcset; m.src = m.dataset.src; } }), { rootMargin: "500px 300px" });
    box.content.querySelectorAll("img").forEach(m => { m.dataset.src = m.getAttribute("src"); m.dataset.srcset = m.getAttribute("srcset") || ""; m.removeAttribute("src"); m.removeAttribute("srcset"); io.observe(m); });
  }
  el.replaceChildren(box.content);
  const row = el.querySelector(".films"), [back, on] = el.querySelectorAll(".turn");
  const show = () => { const end = row.scrollWidth - row.clientWidth; el.lastChild.hidden = end < 2; back.disabled = row.scrollLeft < 2; on.disabled = row.scrollLeft > end - 2; };
  el.lastChild.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) row.scrollBy({ left: b.dataset.d * row.clientWidth * .8, behavior: calm() ? "auto" : "smooth" }); });
  row.addEventListener("scroll", show, { passive: true }); addEventListener("resize", show); show();
}
const nearDay = d => { const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - today0()) / 864e5); return n === 0 ? (d.getHours() < 17 ? "Today" : "Tonight") : n === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); };
const finds = (e, q) => `${e.title} ${e.presenter || ""} ${(e.performers || []).join(" ")} ${(e.categories || []).join(" ")} ${seriesLabel(e)}`.toLowerCase().includes(q); // the search box on the events and calendar pages
const SHOT = "(max-width:1236px) calc(100vw - 40px), 1196px"; // width of the large gallery photos
const LIST_STEP = 10; // how many shows the events page opens with, and how many each press of the button adds

/* Events page: one poster per show. Posters in a row share one height and keep their own shape, so nothing is cropped and the rows still line up. */
const shape = e => { const p = PICS[e.image]; return p ? Math.min(2, Math.max(.6, p[0] / p[1])) : 1; }; // width over height
const shortPrice = e => { const t = e.price || "", d = (t.match(/\$\d+(\.\d\d)?/g) || []); return /^free/i.test(t) ? "Free" : d.length > 1 ? `${d[0]} to ${d[d.length - 1]}` : d[0] || ""; };
function posterRows(shows, room) { // splits shows, in order, into rows whose shapes add up to about "room"
  const best = [{ cost: 0, rows: [] }];
  for (let j = 1; j <= shows.length; j++) for (let i = j - 1, sum = 0; i >= 0; i--) {
    sum += shape(shows[i]); if (sum > room * 1.3 && i < j - 1) break;
    const short = j === shows.length && sum < room, cost = best[i].cost + (short ? .2 * (1 - sum / room) : Math.log(sum / room) ** 2); // the last row may stop short
    if (!best[j] || cost < best[j].cost) best[j] = { cost, rows: [...best[i].rows, { shows: shows.slice(i, j), room: short ? Math.max(sum, room * .9) : sum }] };
  }
  return best[shows.length].rows;
}
function monthsOf(shows) { // [{ name, shows }]: a month each; quiet months share a heading, so one show never sits alone on a row
  const out = [], first = e => e.next[0].at, name = d => d.toLocaleDateString("en-US", { month: "long", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  shows.forEach(x => { const last = out[out.length - 1], m = name(first(x)); if (last && (last.to === m || last.shows.length < 4)) { last.shows.push(x); last.to = m; } else out.push({ from: m, to: m, shows: [x] }); });
  if (out.length > 1 && out[out.length - 1].shows.length < 4) { const tail = out.pop(), g = out[out.length - 1]; g.shows.push(...tail.shows); g.to = tail.to; }
  return out.map(g => ({ name: g.from === g.to ? g.from : `${g.from} – ${g.to}`, shows: g.shows }));
}
const buy = e => `<div class="ev-buy">${e.tickets ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : ""}${shortPrice(e) ? `<span>${esc(shortPrice(e))}</span>` : ""}</div>`;
const at12 = p => fmtTime(p.at).toLowerCase().replace(" ", "&nbsp;");
function lead(e) { // the first two shows, with their dates and a line about them
  const ps = e.next, shown = ps.length > 4 ? ps.slice(0, 3) : ps;
  return `<article class="ev-lead"><a class="pic" href="${evUrl(e)}" tabindex="-1" aria-hidden="true"><img ${picSet(evImg(e), "(max-width:767px) 130px, 260px")}${e.image ? "" : ' style="width:260px"'} alt=""></a><div>
    <h3><a href="${evUrl(e)}">${esc(e.title)}</a></h3>
    <ul>${shown.map(p => `<li>${nearDay(p.at)}, ${at12(p)}${p.note ? ` <span>${esc(p.note)}</span>` : ""}</li>`).join("")}${ps.length > shown.length ? `<li><span>and ${ps.length - shown.length} more showings</span></li>` : ""}</ul>
    ${e.summary ? `<p>${esc(e.summary)}</p>` : ""}${buy(e)}</div></article>`;
}
function bill(e, room, n) { // one poster on the wall. room: the shapes in its row added up, n: how many share the row
  const r = shape(e), ps = e.next, p = PICS[e.image], w = `${Math.round(1196 * r / room)}px`, sizes = `(max-width:767px) 124px, (max-width:1236px) ${Math.round(100 * r / room)}vw, ${w}`;
  const exact = p && Math.abs(p[0] / p[1] - r) < .01, short = d => d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), a = ps[0].at, b = ps[ps.length - 1].at;
  const when = ps.length === 1 ? `${nearDay(a)}, ${at12(ps[0])}` : `${short(a)}${a.toDateString() === b.toDateString() ? "" : ` – ${a.getMonth() === b.getMonth() ? b.getDate() : short(b)}`}, ${ps.length} showings`;
  return `<article class="ev-show" style="--r:${r.toFixed(3)};--w:${(r / room).toFixed(4)};--n:${n - 1}"><a class="pic" href="${evUrl(e)}" tabindex="-1" aria-hidden="true">${exact ? "" : `<img class="blur" ${picSet(evImg(e), "160px")} alt="" loading="lazy">`}<img class="whole" ${picSet(evImg(e), sizes)} alt="" loading="lazy"></a>
    <div><p class="t">${when}</p><h3><a href="${evUrl(e)}">${esc(e.title)}</a></h3>${buy(e)}</div></article>`;
}

function ics(e, p) { // a calendar file for one performance, for any calendar app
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
}
const saveIcs = (e, k) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics(e, e.performances[k])], { type: "text/calendar" })); a.download = e.id + ".ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };

/* ---------- pages ---------- */
const PAGES = {
  contact() { // today's office hours, by the theatre's clock wherever the visitor is, and a copy button for the email address
    rentForm();
    const at = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })), day = at.getDay(), h = at.getHours(), now = document.getElementById("office-now");
    document.querySelectorAll(".hours [data-days]").forEach(r => r.classList.toggle("now", r.dataset.days.split(" ").includes(String(day))));
    const workday = day > 0 && day < 6, next = workday && h < 10 ? "today" : day >= 5 || day === 0 ? (day === 0 ? "tomorrow" : "Monday") : "tomorrow"; // regular hours only: the page doesn't know about holidays
    now.innerHTML = workday && h >= 10 && h < 15 ? "Regular office hours: <b>open until 3 pm today</b>" : `Regular office hours: closed now, <b>open ${next === "today" ? "today at 10 am" : next + " at 10 am"}</b>`;
    const b = document.getElementById("copy-email");
    if (navigator.clipboard) { b.hidden = false; b.setAttribute("aria-live", "polite"); b.onclick = async () => { const was = "Copy email address"; try { await navigator.clipboard.writeText(SITE.email); b.textContent = "Copied"; } catch (_) { b.textContent = SITE.email; } setTimeout(() => { b.textContent = was; }, 2500); }; }
  },

  async home() {
    document.getElementById("watch-film").addEventListener("click", () => lightbox([{ video: SITE.film }]));
    const all = await loadEvents(), now = new Date();
    // the next three shows, from every series, each with its own ticket button
    const coming = upcomingRows(all).filter(r => r.p.at > now), next = [...new Map(coming.map(r => [r.e, r]).reverse()).values()].reverse().slice(0, 3);
    document.querySelector(".soon-list").innerHTML = next.length ? `<ul>${next.map(({ e, p }) => `<li><div><p>${nearDay(p.at)}, ${fmtTime(p.at).toLowerCase()}</p><h3><a href="${evUrl(e)}">${esc(e.title)}</a></h3></div>${e.tickets ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : /^free/i.test(e.price || "") ? "<span>Free</span>" : ""}</li>`).join("")}</ul>` : "<p>New shows are being booked. Check back soon.</p>";

    const shows = [...new Set(upcomingRows(all.filter(e => e.series === "nevada-theatre")).map(r => r.e))].slice(0, 10), up = document.getElementById("upcoming");
    if (shows.length) slider(up, shows.map(ucard), shows.map(e => [poster(evImg(e), "110px", 84), upcomingPerfs(e)[0].at.toLocaleDateString("en-US", { month: "short", day: "numeric" }), e.title]));
    else up.innerHTML = `<div class="empty">New shows are being booked. Check back soon or subscribe to our newsletter.</div>`;
    for (const s of ["onyx-downtown", "nt-live"]) {
      const el = document.getElementById("series-" + s), films = [...new Set(upcomingRows(all.filter(e => e.series === s)).map(r => r.e))];
      if (films.length) shelf(el, films.map(e => film(e))); else el.innerHTML = `<p>New screenings are on the way. Check back soon.</p>`;
    }

    // every month that still has shows, each opening the calendar there
    const months = new Map(); coming.forEach(r => { const k = r.p.date.slice(0, 7); months.set(k, (months.get(k) || 0) + 1); });
    document.getElementById("home-months").innerHTML = `<ul>${[...months].map(([k, n]) => `<li><a href="calendar.html#${k}"><b>${toDate(k + "-01").toLocaleDateString("en-US", { month: "long" })}</b>${n} ${n === 1 ? "showing" : "showings"}</a></li>`).join("")}</ul>`;

    try { // Instagram: only while the posts are recent, so old "see you tomorrow" posts never greet a visitor
      const ig = await (await fetch("data/instagram.json", { cache: "no-cache" })).json();
      if (ig.posts.length && ig.posts[0].date && now - toDate(ig.posts[0].date) < 60 * 864e5) document.getElementById("ig").innerHTML = `<h2><a href="${SITE.instagram}" target="_blank" rel="noopener">@${esc(ig.profile.username)} on Instagram</a></h2>
        <div class="ig">${ig.posts.slice(0, 6).map(p => `<a class="${p.video ? "video" : ""}" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.caption || "Instagram post")}">${poster(p.image, "min(33vw, 190px)", 190)}</a>`).join("")}</div>`;
    } catch (_) {}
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
    const all = await loadEvents(), now = new Date(), $ = id => document.getElementById(id), list = $("list"), find = $("ev-find"), chips = $("ev-kinds");
    const shows = all.map(e => ({ ...e, next: e.performances.filter(p => p.at > now) })).filter(e => e.next.length).sort((a, b) => a.next[0].at - b.next[0].at); // one entry per show, by its next date
    const is = (...c) => e => (e.categories || []).some(x => c.includes(x.trim().toLowerCase())), from = s => e => e.series === s;
    const kinds = [["all", "All", () => true], ["music", "Music", is("music", "concert")], ["theatre", "Theatre", is("theatre", "theater")], ["dance", "Dance & circus", is("dance", "circus")], ["film", "Film", is("film")], ["community", "Community", is("community")],
      ["onyx-downtown", "Onyx Downtown", from("onyx-downtown")], ["nt-live", "National Theatre Live", from("nt-live")]].map(([key, label, test]) => ({ key, label, test, n: shows.filter(test).length })).filter(k => k.n);
    const ask = new URLSearchParams(location.search), wide = matchMedia("(min-width:1000px)");
    let kind = kinds.find(k => k.key === (ask.get("show") || ask.get("series"))) || kinds[0], count = LIST_STEP;
    chips.innerHTML = kinds.map(k => `<button type="button" data-kind="${k.key}">${esc(k.label)} <small>${k.n}</small></button>`).join("");

    const draw = () => {
      const q = find.value.trim().toLowerCase(), searching = q.length > 1, hits = shows.filter(e => searching ? finds(e, q) : kind.test(e));
      chips.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", !searching && b.dataset.kind === kind.key));
      const on = chips.querySelector("[aria-pressed=true]"); if (on) { const l = on.offsetLeft - chips.offsetLeft; if (l < chips.scrollLeft || l + on.offsetWidth > chips.scrollLeft + chips.clientWidth) chips.scrollLeft = l - 40; } // on a phone, bring the chosen button into view
      const last = hits.reduce((d, e) => Math.max(d, e.next[e.next.length - 1].at), 0);
      $("ev-count").textContent = hits.length ? `${hits.length} ${hits.length === 1 ? "show" : "shows"}${searching ? ` matching “${find.value.trim()}”` : ""}${hits.length === 1 ? "." : `, from now to ${new Date(last).toLocaleDateString("en-US", MONTH_DAY)}.`}` : "";
      if (!hits.length) { list.innerHTML = shows.length ? `<div class="cal-none"><p>No upcoming shows match “${esc(find.value.trim())}”.</p><button type="button" data-clear>Show every event</button></div>` : `<p class="ev-none">New shows are being booked. Check back soon, or get the newsletter below.</p>`; return; }
      let shown = Math.min(2, hits.length), html = `<h2>${searching ? "Found" : "Next up"}</h2><div class="ev-leads">${hits.slice(0, 2).map(lead).join("")}</div>`;
      for (const g of monthsOf(hits.slice(2))) { // whole rows only, so a press of the button never moves the posters already on the wall
        const rows = []; for (const r of posterRows(g.shows, wide.matches ? 3.5 : 2.5)) { if (shown >= count) break; rows.push(r); shown += r.shows.length; }
        if (rows.length) html += `<h2>${g.name}</h2>${rows.map(r => `<div class="ev-wall">${r.shows.map(e => bill(e, r.room, r.shows.length)).join("")}</div>`).join("")}`;
      }
      const rest = hits.length - shown;
      list.innerHTML = html + (rest ? `<div class="ev-more"><button type="button" data-more>Show ${rest > LIST_STEP ? "more events" : `the last ${rest === 1 ? "event" : rest + " events"}`}</button></div>` : "");
      return shown;
    };
    const pick = k => { kind = k; find.value = ""; count = LIST_STEP; draw(); history.replaceState(null, "", location.pathname + (k.key === "all" ? "" : "?show=" + k.key)); };
    chips.addEventListener("click", ev => { const b = ev.target.closest("[data-kind]"); if (b) pick(kinds.find(k => k.key === b.dataset.kind)); });
    find.addEventListener("input", () => { count = LIST_STEP; draw(); });
    list.addEventListener("click", ev => {
      if (ev.target.closest("[data-clear]")) { pick(kinds[0]); find.focus(); }
      if (ev.target.closest("[data-more]")) { const was = list.querySelectorAll("article").length; count = was + LIST_STEP; draw(); list.querySelectorAll("article")[was].querySelector("h3 a").focus({ preventScroll: true }); }
    });
    wide.addEventListener("change", draw);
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

    const acts = (e, perfs, full) => `<div class="cal-acts">${e.tickets && !perfs.every(over) ? `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>` : ""}${full ? `<a href="${evUrl(e)}" aria-label="Show details: ${esc(e.title)}">Show details</a>${perfs.filter(p => !over(p)).map((p, k, a) => `<button type="button" data-ics="${esc(e.id)}" data-k="${e.performances.indexOf(p)}">Add ${a.length > 1 ? clock(p) + " " : ""}to my calendar</button>`).join("")}` : ""}</div>`;
    const pic = (e, sizes) => enlarge(e, "pic", `<img ${picSet(evImg(e), sizes)} alt="" loading="lazy">`);

    const cell = (d, x, i) => {
      const today = +d === +day0, cls = `day${d.getMonth() !== month.getMonth() ? " out" : ""}${today ? " today" : ""}${d < day0 ? " gone" : ""}`, num = `<span class="num"><b>${d.getDate()}</b>${today ? " <i>Today</i>" : ""}</span>`;
      if (!x) return `<div class="${cls}">${d.getMonth() !== month.getMonth() ? "" : num}</div>`;
      // the label says what the square shows, in the same order, so "click" by voice finds it too
      const label = `${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${today ? ", today" : ""}: ${x.shows.map(s => `${s.e.title}, ${times(s.perfs).replace(/&nbsp;/g, " ").replace("&amp;", "&")}`).join("; ")}`;
      return `<button type="button" class="${cls} on" style="--i:${i}" data-day="${x.date}" aria-expanded="false" aria-label="${esc(label)}">${num}
        <span class="pics">${x.shows.map(s => `<span>${poster(evImg(s.e), "170px", 176, [767, 62])}</span>`).join("")}${x.shows.length > 1 ? `<span class="more-shows" data-n="+${x.shows.length - 1}"></span>` : ""}</span>
        ${x.shows.map(s => `<span class="show"><strong>${esc(s.e.title)}</strong> ${dot(s.e)}${times(s.perfs)}</span>`).join(" ")}</button>`;
    };
    const act = ({ e, perfs }) => {
      const rest = upcomingPerfs(e).filter(p => p.date !== perfs[0].date);
      return `<div class="act">${pic(e, "230px")}<div><p>${dot(e)}${esc(e.presenter || seriesLabel(e))}</p><h4><a href="${evUrl(e)}">${esc(e.title)}</a></h4>
        <ul class="when">${perfs.map(p => `<li><b>${fmtSpan(p).toLowerCase()}</b>${esc(p.note || "")}</li>`).join("")}</ul>
        <p>${esc(e.summary || excerpt(e))}</p>${e.price ? `<p><b>${esc(e.price)}</b></p>` : ""}
        ${rest.length ? `<p>Also ${rest.slice(0, 4).map(p => `${p.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${clock(p)}`).join("; ")}${rest.length > 4 ? `; and ${rest.length - 4} more` : ""}</p>` : ""}
        ${perfs.every(over) ? "<p>This show has passed.</p>" : ""}${acts(e, perfs, true)}</div></div>`;
    };
    const row = (x, h = "h4") => x.shows.map(({ e, perfs }) => `<article class="${x.at < day0 ? "gone" : ""}"><time datetime="${x.date}">${x.at.toLocaleDateString("en-US", { weekday: "short" })}<b>${x.at.getDate()}</b>${x.at.toLocaleDateString("en-US", { month: "short" })}</time>${pic(e, "110px")}
      <div><${h}><a href="${evUrl(e)}">${esc(e.title)}</a></${h}><p class="t">${perfs.map(p => clock(p) + (p.note ? ` (${esc(p.note)})` : "")).join(", ")}</p><p>${dot(e)}${esc(e.presenter || seriesLabel(e))}</p></div>${acts(e, perfs)}</article>`).join("");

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
        return `<button type="button" data-m="${key(d)}" aria-pressed="${!q && key(d) === key(month)}">${d.toLocaleDateString("en-US", { month: "short" })}<span class="unseen"> ${d.getFullYear()}, </span><small>${n ? `${n} ${n === 1 ? "show" : "shows"}` : "None yet"}</small></button>`; }).join("");
      const on = months.querySelector("[aria-pressed=true]"); if (on) months.scrollLeft = on.offsetLeft - months.offsetLeft - 60;
      seriesEl.innerHTML = [["all", "All shows"], ...Object.entries(SITE.series).map(([k, v]) => [k, v.label])].map(([k, l]) => `<button type="button" data-s="${k}" aria-pressed="${k === series}">${k === "all" ? "" : `<i class="dot ${SITE.series[k].cls}"></i>`}${l}</button>`).join("");
      page.classList.toggle("searching", q.length > 1);
      if (q.length > 1) { // search looks through every month, coming shows first
        const hits = daysOf(wanted().filter(e => finds(e, q)));
        const soon = hits.filter(x => x.at >= day0), past = hits.filter(x => x.at < day0).reverse();
        title.textContent = "Search";
        list.innerHTML = `<div class="agenda">${soon.length ? `<h3>Coming up</h3>${soon.map(x => row(x)).join("")}` : ""}${past.length ? `<h3>Past shows</h3>${past.map(x => row(x)).join("")}` : ""}${hits.length ? "" : `<div class="cal-none"><p>No ${name}shows match “${esc(find.value.trim())}”.</p><button type="button" data-clear>Clear search</button></div>`}</div>`;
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
      list.innerHTML = here.length ? `<div class="agenda">${here.map(x => row(x, "h3")).join("")}</div>` : `<div class="agenda list-none">${none}</div>`;
    };
    const go = (d, from) => { // from: the button that was pressed, if drawing replaces it. The lights go down, the month changes, the lights come up
      month = d; find.value = ""; history.replaceState(null, "", "#" + key(d));
      page.classList.add("turning"); setTimeout(() => { const held = from && document.activeElement === from; draw(); if (held) months.querySelector("[aria-pressed=true]").focus({ preventScroll: true }); page.classList.remove("turning"); }, calm() ? 0 : 220);
    };
    const step = n => go(new Date(month.getFullYear(), month.getMonth() + n, 1));

    $("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
    find.addEventListener("input", draw);
    page.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.m) go(toDate(d.m + "-01"), b);
      else if (d.s) { series = d.s; draw(); seriesEl.querySelector(`[data-s="${series}"]`).focus({ preventScroll: true }); }
      else if (d.v) { page.dataset.view = d.v; $("cal-view").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (find.value) { find.value = ""; draw(); } }
      else if ("clear" in d) { find.value = ""; draw(); find.focus(); }
      else if (d.day) show(open === d.day ? null : d.day, true);
      else if (b.matches(".x")) show(null, true);
      else if (d.ics) saveIcs(all.find(e => e.id === d.ics), +d.k);
    });
    cal.addEventListener("keydown", ev => { if (ev.key === "Escape" && open) show(null, true); });
    addEventListener("hashchange", () => { if (/^#\d{4}-(0[1-9]|1[0-2])$/.test(location.hash) && location.hash.slice(1) !== key(month)) go(toDate(location.hash.slice(1) + "-01")); });

    const up = upcomingRows(all).find(r => r.p.at > now) || upcomingRows(all)[0];
    $("cal-next").innerHTML = up ? `<div class="nextup">${pic(up.e, "216px")}<div><p>Next show: ${+toDate(up.p.date) === +day0 ? "today" : up.p.at.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${clock(up.p)}</p><h2><a href="${evUrl(up.e)}">${esc(up.e.title)}</a></h2><p>${esc(up.e.presenter || seriesLabel(up.e))}</p>${acts(up.e, [up.p])}</div></div>` : `<p>New shows are being booked. Check back soon.</p>`;
    draw();
  },

  async event() { // tools/build.py writes the same markup into each published page, so nothing jumps when this redraws it with today's date in mind
    const id = document.body.dataset.eventId || new URLSearchParams(location.search).get("id");
    const all = await loadEvents(), e = all.find(x => x.id === id), el = document.getElementById("detail"), visit = document.getElementById("visit"), more = document.getElementById("more");
    if (!e) { visit.hidden = true; el.innerHTML = `<div class="bill"><div class="wrap"><div class="bill-info"><h1>We couldn't find that show</h1><div class="cal-acts"><a class="tix" href="events.html">See all events</a></div></div></div></div>`; return; }
    if (!document.body.dataset.eventId) document.title = `${e.title} · Nevada Theatre`; // a published event page already has its full title
    const left = upcomingPerfs(e), gone = !left.length, ps = gone ? e.performances : left, one = ps.length === 1, many = ps.length > 6, o = e.organizer || {}, v = venueOf(e), pic = PICS[e.image];
    const day = (d, weekday = "long", month = "long") => d.toLocaleDateString("en-US", { weekday, month, day: "numeric", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
    const time = p => fmtSpan(p).toLowerCase(), soon = p => { const t = nearDay(p.at); return !gone && /^To/.test(t) ? `, ${t.toLowerCase()}` : ""; };
    const save = (p, words) => gone ? "" : `<button type="button" data-k="${e.performances.indexOf(p)}"${words ? "" : ` aria-label="Add ${day(p.at)}, ${time(p)} to my calendar" title="Add to my calendar"`}>${words || ICON.cal}</button>`;
    const when = !ps.length ? "" : one ? `<p class="bill-date">${day(ps[0].at)}</p><p class="bill-time">${time(ps[0])}${soon(ps[0])}${ps[0].note ? `<span>${esc(ps[0].note)}</span>` : ""}</p>`
      : many ? `<p class="bill-date">${esc(e.runLabel || runDates(ps))}</p><p class="bill-time">${ps.length} showings${gone ? "" : `, the next on ${day(ps[0].at)} at ${time(ps[0])}`}</p>`
      : `<p class="bill-date">${runDates(ps)}</p><ul class="dates">${ps.map(p => `<li><b>${day(p.at, "short", "short")}</b><div>${time(p)}${soon(p)}${p.note ? `<span>${esc(p.note)}</span>` : ""}</div>${save(p)}</li>`).join("")}</ul>`;
    const price = (e.price || "").split(" / ").filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(""), sell = e.tickets && !gone, host = sell ? (e.tickets.match(/^https?:\/\/(?:www\.)?([^/?#:]+)/i) || ["", ""])[1] : "";
    const tix = `<a class="tix" href="${esc(e.tickets)}" target="_blank" rel="noopener" aria-label="Tickets: ${esc(e.title)}">Tickets</a>`;
    // the poster: whole, no taller than the opening screen, and a small one is not blown up much past its real size
    const r = pic ? pic[0] / pic[1] : 1, sizes = pic ? `(max-width:860px) ${Math.ceil(300 * r)}px, ${Math.ceil(Math.min(500, pic[0] * 1.25, 600 * r))}px` : "";
    const art = e.image ? enlarge(e, "bill-poster", `<img ${picSet(e.image, sizes)}${pic ? ` style="--w:${pic[0]};--r:${r.toFixed(4)}"` : ' class="raw"'} fetchpriority="high" alt="${esc(e.title)} poster">`) : "";
    const text = (Array.isArray(e.description) ? e.description : [e.description]).filter(t => t && t !== e.summary);
    const days = new Map(); if (many) ps.forEach(p => days.set(p.date, [...(days.get(p.date) || []), p]));
    const kept = el.querySelector(".bill-poster img"), glow = el.querySelector(".bill-glow");
    el.innerHTML = `<div class="bill${e.image ? "" : " plain"}">${e.image ? `<img class="bill-glow" ${picSet(e.image, "160px")} alt="">` : `<img class="house-photo" ${picSet(HALL, "(max-width:767px) 100vw, 75vw")} alt="">`}
      <div class="wrap"><div class="bill-info"><a class="back" href="events.html">All events</a>
        ${e.presenter ? `<p class="by">${esc(e.presenter.replace(/Presents$/, "presents"))}</p>` : ""}
        <h1${e.title.length > 26 ? ' class="long"' : ""}>${esc(e.title)}</h1>
        ${e.summary ? `<p class="sum">${esc(e.summary)}</p>` : ""}
        ${when}${gone ? `<p class="bill-gone">This show has passed.</p>` : ""}
        ${price && !gone ? `<p class="price">${price}</p>` : ""}
        <div class="cal-acts">${sell ? tix : gone ? `<a class="tix" href="calendar.html">See what's coming up</a>` : ""}${many ? `<a href="${evUrl(e)}#showings">See every showing</a>` : one ? save(ps[0], "Add to my calendar") : ""}<button type="button" class="share" aria-live="polite">Share</button></div>
        ${host ? `<p class="host">Tickets are sold at ${esc(host)}</p>` : ""}</div>${art}</div></div>
      ${many ? `<section class="showings" id="showings"><div class="wrap"><h2>Every showing</h2><div class="days">${[...days.values()].map(d => `<div><h3>${d[0].at.toLocaleDateString("en-US", { weekday: "long" })}<b>${d[0].at.toLocaleDateString("en-US", MONTH_DAY)}</b></h3><ul>${d.map(p => `<li><div><b>${time(p)}</b>${p.note ? `<span>${esc(p.note)}</span>` : ""}</div>${save(p)}</li>`).join("")}</ul></div>`).join("")}</div></div></section>` : ""}
      ${text.length || o.name ? `<section class="about"><div class="wrap">${text.length ? `<div class="story"><h2>${e.series === "onyx-downtown" ? "About the film" : "About the show"}</h2>${text.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
        ${o.name ? `<div class="from"><h2>Presented by</h2>${o.logo ? `<img src="${esc(o.logo)}" width="83" height="83" alt="" loading="lazy">` : ""}<p><b>${esc(o.name)}</b>${o.phone ? `<a href="tel:${esc(o.phone.replace(/\D/g, ""))}">${esc(o.phone)}</a>` : ""}${o.email ? `<a href="mailto:${esc(o.email)}">${esc(o.email)}</a>` : ""}${o.website ? `<a href="${esc(o.website)}" target="_blank" rel="noopener">Website</a>` : ""}</p></div>` : ""}</div></section>` : ""}`;
    // the pictures the page already holds stay where they are, so they never blink
    [[".bill-poster img", kept], [".bill-glow", glow]].forEach(([q, was]) => { const now = el.querySelector(q); if (now && was) now.replaceWith(was); });
    el.onclick = async ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.k) return saveIcs(e, +b.dataset.k);
      if (!b.matches(".share")) return;
      const url = new URL(evUrl(e), document.baseURI).href;
      if (navigator.share && matchMedia("(pointer:coarse)").matches) return navigator.share({ title: e.title, url }).catch(() => {});
      try { await navigator.clipboard.writeText(url); b.textContent = "Link copied"; } catch (_) { b.textContent = "Copy the address above"; }
      setTimeout(() => { b.textContent = "Share"; }, 2500);
    };

    visit.hidden = gone;
    if (v !== VENUE) { // a show somewhere else: only its own address
      document.getElementById("ev-where").innerHTML = `${esc(v.name)}, ${esc(venueLine(v))}. <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(`${v.name}, ${venueLine(v)}`)}" target="_blank" rel="noopener">Get directions</a>`;
      visit.querySelectorAll(".ours").forEach(x => x.remove());
    }

    // phones: the date and the ticket button stay within reach whenever the main button is off the screen
    if (sell && "IntersectionObserver" in window) {
      document.body.insertAdjacentHTML("beforeend", `<div class="buy" role="region" aria-label="Tickets"><p><b>${many || !one ? esc(runDates(ps)) : ps[0].at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</b>${one ? time(ps[0]) : `${ps.length} showings`}</p>${tix}</div>`);
      const bar = document.body.lastElementChild;
      new IntersectionObserver(es => { const on = !es[es.length - 1].isIntersecting; bar.classList.toggle("on", on); document.body.classList.toggle("buying", on); }).observe(el.querySelector(".cal-acts .tix"));
    }

    const now = new Date(), next = [...new Set(upcomingRows(all).filter(r => r.e !== e && r.p.at > now).map(r => r.e))].slice(0, 12);
    if (next.length) {
      more.hidden = false; more.innerHTML = `<div class="wrap"><div class="up-head"><h2>${gone ? "Coming up" : "More at the theatre"}</h2><a href="calendar.html">See the full calendar</a></div><div></div></div>`;
      shelf(more.querySelector(".wrap").lastChild, next.map(x => film(x, true)), "shows");
    }
  }
};
