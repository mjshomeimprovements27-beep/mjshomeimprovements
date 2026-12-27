import React, { useState } from "react";
import { LineChart, Line, AreaChart, Area, ScatterChart, Scatter, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* ============================================================
   SERVICE BUSINESS CONSOLE - WHITE-LABEL PROTOTYPE
   Original Sidebar Nav layout + glassy look on solid off-white.
   Sidebar collapses into a side rail; the menu button expands it.
   CONFIG drives all client identity. Backend not wired yet;
   api() is the seam for the future Google Sheet / real server.
   ============================================================ */

const CONFIG = {
  /* ===================== TEMPLATE SETUP =====================
     Customize everything for the business here; the whole site
     reads from this one block. Nothing below it needs editing.
     1. businessName / tagline - shown in the header and footer
     2. phone / email / address / hours - contact info everywhere
     3. ownerPin - access code for the owner console
     4. services - one entry per service:
        { name, desc, base }  base = "from $X" price label
        Optional: estimate: [low, high] enables the instant ballpark
        calculator on the quote page for that service.
     ========================================================== */
  businessName: "MJ's Home Improvements",
  tagline: "Twin Cities landscaping and yard care. One crew, every season.",
  phone: "651-870-0943",
  email: "mjs.home.improvements27@gmail.com",
  address: "5653 Garfield Ave., Minneapolis, MN",
  hours: "Mon-Sat, 7am-7pm",
  ownerPin: "TEST",
  /* MJ Data Server hookup: paste the Apps Script Web App /exec URL here and
     the quote form, review form, and visit tracking go live automatically,
     using the server's public actions (submitQuote, submitReview, visit).
     Leave empty to keep everything local in demo mode. */
  backendUrl: "https://script.google.com/macros/s/AKfycbyzqNkKU8gjtMlyUsJvoVF_Gz7WPtc_oN2T-LvwbOvSVstLG1W49pkzuSezh6Bvqa8-DA/exec", // LIVE backend
    primary: "#141814",
  accent: "#c8f55a",
  services: [
    /* the real MJ's service list, taken from the current live site (Dec 2026) */
    { name: "Mowing", desc: "Weekly or biweekly mowing, trimming, and blow-down." },
    { name: "Weeding / Spraying", desc: "Bed weeding and spot spraying to keep beds and drives clean." },
    { name: "Mulching", desc: "Mulch delivery and spread, freshen beds in one visit." },
    { name: "Gutter Cleaning", desc: "Gutter cleaning and downspout flush." },
    { name: "Minor Tree Work", desc: "Trimming, small removals, and limb cleanup." },
    { name: "Staining / Painting", desc: "Decks, fences, and exterior wood staining and painting." },
    { name: "Power Washing", desc: "Siding, driveways, patios, and walkways." },
    { name: "Sod / Grass Seeding", desc: "New lawns and patch repair." },
    { name: "Window Cleaning", desc: "Interior and exterior window washing." },
    { name: "Snow Removal", desc: "Driveways and walkways, on-call or contract." },
    { name: "Grounds Maintenance Contracts", desc: "Seasonal contracts for commercial properties, HOAs, and senior communities. Same crew, same day every week. Ask about 2027 season pricing." },
    { name: "Patios / Retaining Walls", desc: "Paver patios, retaining walls, and hardscape installs." },
    { name: "Landscaping & Design", desc: "Bed design, plants, and full landscape installs." },
    { name: "Yard Maintenance", desc: "Ongoing upkeep, cleanup, pruning, and seasonal care." },
  ],
};

/* the real site's service photos, one per service (files already in the repo) */
const SERVICE_PHOTOS = {
  "Mowing": "mowing.jpg",
  "Weeding / Spraying": "weeding-spraying.jpg",
  "Mulching": "mulching.jpg",
  "Gutter Cleaning": "gutter-cleaning.jpg",
  "Minor Tree Work": "minor-tree-work-after.jpg",
  "Staining / Painting": "staining-painting-after.jpg",
  "Power Washing": "power-washing.jpg",
  "Sod / Grass Seeding": "sod-seeding.jpg",
  "Window Cleaning": "window-cleaning.jpg",
  "Snow Removal": "snow-removal.jpg",
  "Grounds Maintenance Contracts": "yard-maintenance-after.jpg",
  "Patios / Retaining Walls": "patios-walls-after.jpg",
  "Landscaping & Design": "patios-walls-before.jpg",
  "Yard Maintenance": "yard-maintenance-after.jpg",
};

/* TEMPLATE SETUP: sample reviews so the page is never empty at launch;
   replace with the business's real Google reviews (or let the live review
   form collect them) - or empty the array to start blank */
const REVIEWS = [
  { stars: 5, text: "Quoted a fair price, showed up on time, and the yard looks better than ever.", name: "Twin Cities homeowner" },
];

const GOOGLE_REVIEWS = [
  { stars: 5, text: "Great communication and the work was exactly what we agreed on.", name: "Google review", when: "recently" },
  { stars: 5, text: "Fast, tidy, and reasonably priced. Will call again next season.", name: "Google review", when: "recently" },
];

const DEMO_DATA = {
  /* all demo seed data removed Dec 15 2026; the console starts empty and
     fills live from the MJ Data Server once the tokened actions are wired */
  quotes: [],
  events: [],
  requests: [],
  messages: [],
  invoices: [],
  expenses: [],
  inventory: [],
  clients: [],
  contracts: [],
  policies: [],
  licenses: [],
  plannedJobs: [],
  jobPoints: [],
  crews: [],
  jobs: [],
  /* the real crew roster (no demo staff); pay rates to be set in the console */
  employees: [
    { name: "Matt", role: "Owner / 1099 contractor", phone: "", status: "Active", pay: 0 },
    { name: "Marco", role: "Crew leader / company consult", phone: "", status: "Active", pay: 0 },
    { name: "Carson", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Ruben", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Riley", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Nadav", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Ismeal", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Gabe", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
    { name: "Sergio", role: "Helper", phone: "", status: "Scheduled", pay: 0 },
  ],
  /* month and week figures stay structured but start at zero; the charts and
     projections keep working and fill with real numbers from the server */
  year: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month) => ({ month, revenue: 0, expenses: 0, jobs: 0 })),
  week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({ day, revenue: 0, expenses: 0, jobs: 0 })),
  revenueByMonth: ["Apr", "May", "Jun", "Jul", "Aug", "Sep"].map((month) => ({ month, revenue: 0 })),
};

/* ---------- API SEAM (backend wired here later) ---------- */
/* backend call helper: speaks the MJ Data Server protocol exactly as the live
   site does (Dec 2026): url = API_URL + "?action=" + action; POST with a JSON
   body of lowercase-key params, Content-Type text/plain, replies are JSON,
   errors as {error}. GET is used when no params are passed.
   Only public actions are ever called from the customer site (no session token).
   Returns null when no backendUrl is configured (local demo mode). */
function callServer(action, params) {
  if (!CONFIG.backendUrl) return Promise.resolve(null);
  const url = CONFIG.backendUrl + "?action=" + encodeURIComponent(action);
  /* admin actions carry the server-issued session token, exactly like the
     live site's original management layer (token in memory only) */
  const body = ADMIN_ACTIONS[action] ? Object.assign({ token: SESSION || "" }, params || {}) : params;
  const opts = body
    ? { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), redirect: "follow" }
    : { method: "GET", redirect: "follow" };
  return fetch(url, opts)
    .then((r) => r.json())
    .then((j) => {
      if (j && j.error) { console.warn("server error:", j.error); return null; }
      return j && j.ok && j.data !== undefined ? j.data : j;
    })
    .catch((e) => { console.warn("server unreachable:", e); return null; });
}

/* server session token: issued by the server's login action, kept in memory
   only (never localStorage, never in the code), lost on refresh or logout */
let SESSION = null;
/* server actions that require the session token; mirrors the server's
   admin action list. login is deliberately absent (it authenticates) */
const ADMIN_ACTIONS = {
  tbq: 1, tbc: 1, done: 1, clients: 1, quoteJob: 1, completeJob: 1, toggleTax: 1,
  dismiss: 1, assignCrew: 1, setCrew: 1, setSchedule: 1, cancelJob: 1, setWage: 1, submitHours: 1, uploadPhoto: 1,
  pendingHours: 1, confirmHours: 1, rejectHours: 1, payroll: 1, payEmployee: 1,
  squareCheckout: 1, adStats: 1,
  setConfig: 1, expenses: 1, expensesView: 1, taxData: 1, crewData: 1, addExpense: 1,
  delExpense: 1, ensureRecurring: 1, onboarding: 1, setOnboard: 1, setCrewAddr: 1,
  /* v4 console record actions (server v4) */
  records: 1, saveContract: 1, delContract: 1, savePolicy: 1, delPolicy: 1,
  saveLicense: 1, delLicense: 1, saveInventory: 1, delInventory: 1,
  /* v5: employee/client persistence + truck pings (submitLocation is public) */
  saveEmployee: 1, saveClient: 1, truckPings: 1,
  logout: 1, reqHistory: 1, markPaid: 1, unmarkPaid: 1, sendReminder: 1, markLost: 1,
  unmarkLost: 1, followUp: 1, resendQuote: 1, sources: 1, clientDetail: 1,
  setClientNotes: 1, importClients: 1, activity: 1, backupNow: 1, backups: 1,
};

/* visit session id, like the live site's VISIT_SID */
const VISIT_SID = "s" + Math.random().toString(36).slice(2, 11);

/* invoice due date: set to the day before the scheduled job */
function dueBeforeJob(scheduled) {
  if (!scheduled) return "Dec 29";
  const d = new Date(scheduled + "T00:00:00");
  d.setDate(d.getDate() - 1);
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()] + " " + d.getDate();
}

/* live quote requests shared between the public quote form and the owner console:
   submissions from the website are pushed here and appear on the console inbox */
const liveRequests = [
  { id: 2006, client: "Mama", service: "Mowing", note: "Details as submitted: \u201cBsnd\u201d", when: "Nov 16, 8:54am", property: "Address on file: Dh", timeline: "By Nov 26 (flexible)", budget: "Not specified", contact: "(612) 325-9825 \u00b7 ohara3542@gmail.com" },
];

/* live review list shared between the public review form and the Reviews page */
const liveReviews = GOOGLE_REVIEWS.map((r) => ({ ...r }));

/* live truck pings: crew phones check in from the crew page and their GPS
   lands here; the submitLocation server seam persists them once the
   Apps Script gains that public action */
const liveTrucks = [];

/* local persistence for console records: survives page refreshes while the
   tokened server read/write actions are being wired (interim measure; the
   server remains the eventual system of record) */
const STORE_KEY = "mjs-console-v1";
const loadStore = () => { try { return JSON.parse((typeof localStorage !== "undefined" && localStorage.getItem(STORE_KEY)) || "{}"); } catch (e) { return {}; } };
const saveStore = (data) => { try { if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ } };

/* visit tracking: every page view is logged like the MJ Data Server Visits sheet */
const visitLog = [
  /* seed rows transcribed from the real Visits sheet so analytics is not empty on load */
  { when: "Nov 13, 9:02am", page: "quote", kind: "view", session: "sab9m4jj8", referrer: "facebook.com" },
  { when: "Nov 12, 8:59pm", page: "quote", kind: "view", session: "sdhs6lto1", referrer: "direct" },
  { when: "Nov 11, 4:57pm", page: "thanks", kind: "view", session: "sutmgldbv", referrer: "m.facebook.com" },
  { when: "Nov 11, 4:57pm", page: "quote-submit", kind: "submit", session: "sutmgldbv", referrer: "m.facebook.com" },
  { when: "Nov 12, 5:03pm", page: "services", kind: "view", session: "sv7w33ucl", referrer: "google.com" },
];
const trackVisit = (page, kind) => {
  visitLog.unshift({
    when: "just now",
    page,
    kind: kind || "view",
    session: "s" + Math.random().toString(36).slice(2, 9),
    referrer: (typeof document !== "undefined" && document.referrer ? document.referrer.replace(/^https?:\/\//, "").split("/")[0] : "direct") || "direct",
  });
};

/* activity log: who did what, like the MJ Data Server Activity sheet */
const activityLog = [
  { when: "Dec 13, 2:16am", who: "System", action: "backupNow", details: "weekly automatic backup" },
  { when: "Nov 15, 4:33pm", who: "Matt", action: "login", details: "" },
];
const logActivity = (who, action, details) => activityLog.unshift({ when: "just now", who, action, details: details || "" });

/* quotes and invoices start as the demo data and grow live as quotes are filled */
const liveQuotes = DEMO_DATA.quotes.map((q) => ({ ...q, filled: true }));
const liveInvoices = DEMO_DATA.invoices.map((v) => ({ ...v }));
/* the calendar grows live when an invoice is generated with a scheduled job date */
const liveEvents = DEMO_DATA.events.map((e) => ({ ...e, jobs: e.jobs.map((j) => ({ ...j })) }));
/* outbound sync queue: filled invoices wait here until Slack registers them
   and relays the data to the website (real webhook plugs in at the marked seam) */
const syncQueue = [];
/* add the scheduled job to the live calendar */
function addJobToCalendar(client, service, isoDate) {
  if (!isoDate) return;
  const d = new Date(isoDate + "T00:00:00");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[d.getMonth()];
  const day = d.getDate();
  const existing = liveEvents.find((e) => e.day === day && e.month === month);
  if (existing) existing.jobs.push({ client, service, time: "TBD" });
  else liveEvents.push({ day, month, jobs: [{ client, service, time: "TBD" }] });
}

function api(action, body) {
  return { ...DEMO_DATA, requests: liveRequests, quotes: liveQuotes, invoices: liveInvoices, events: liveEvents };
}

function Stars({ n }) {
  return <span className="text-yellow-500">{"\u2605".repeat(n)}<span className="text-gray-300">{"\u2605".repeat(5 - n)}</span></span>;
}

const glass = "bg-white/60 backdrop-blur border border-black/5 shadow-sm rounded-xl";

function QuoteCTA({ go }) {
  return (
    <button type="button" onClick={() => go && go("quote")}
      className="inline-block text-white font-bold text-2xl px-12 py-5 rounded-xl shadow-lg hover:scale-105 transition-transform" style={{ background: CONFIG.accent }}>
      Get a free quote
    </button>
  );
}

function QuoteForm({ preselect }) {
  const [summary, setSummary] = useState(null); // when set, shows the thank-you confirmation
  const sent = summary !== null;
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", services: preselect ? [preselect] : [], details: "", urgency: "Flexible", wantedBy: "", photos: [], optin: false });
  /* instant ballpark estimate: service base range x property size x urgency */
  const [est, setEst] = useState({ service: CONFIG.services[0].name, size: "Single-family home", urgency: "Flexible" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const inputCls = "w-full border border-gray-200 bg-white/70 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition";
  const sizeMul = { "Single-family home": 1, "Apartment / condo": 0.85, "Townhouse": 0.95, "Small commercial": 1.4, "Large commercial": 2 };
  const urgMul = { "Flexible": 1, "Within a week": 1.1, "ASAP": 1.25 };
  /* ballpark range comes from each service's optional estimate: [low, high] in CONFIG */
  const estService = CONFIG.services.find((s) => s.name === est.service);
  const estAvailable = estService && estService.estimate;
  const estimate = (() => {
    const [lo, hi] = estService && estService.estimate ? estService.estimate : [0, 0];
    const m = sizeMul[est.size] * urgMul[est.urgency];
    return [Math.round(lo * m / 10) * 10, Math.round(hi * m / 10) * 10];
  })();
  /* v7 anti-spam: honeypot field (bots fill it, humans never see it) plus a
     fast-submit check - a form filled in under 1.5 seconds is a bot. Both are
     silently dropped: the bot sees the thank-you screen and moves on, while
     nothing reaches the server or the inbox. */
  const [openedAt] = React.useState(Date.now());
  const isBot = () => !!String(form.hp || "").trim() || Date.now() - openedAt < 1500;
  /* submitting the form pushes the request straight into the console inbox,
     logs the visit like the server's Visits sheet, and records an activity entry */
  const submit = (e) => {
    e.preventDefault();
    const bot = isBot();
    const src = (typeof document !== "undefined" && document.referrer ? document.referrer.replace(/^https?:\/\//, "").split("/")[0] : "direct") || "direct";
    /* SEAM -> MJ Data Server public action submitQuote, matching the live
       site's payload exactly (lowercase keys, services array, visitor source
       stamped into details). The live site uploads photos as
       {name, mime, base64}; this template counts them until the deploy. */
    if (bot) logActivity("System", "spamBlock", "Blocked a bot submission on the quote form" + (form.hp ? " (honeypot)" : " (too fast)"));
    else callServer("submitQuote", {
      name: form.name, phone: form.phone, email: form.email,
      address: form.address, services: form.services, details: (form.details || "") + (src !== "direct" ? "\n[visitor came from: " + src + "]" : ""),
      when: form.wantedBy || "", urgency: form.urgency, source: src,
      optin: form.optin, photos: form.photos.length, hp: form.hp,
    });
    if (!bot) liveRequests.unshift({
      id: 2007 + liveRequests.length,
      client: form.name,
      service: form.services.join(", ") || "Not specified",
      note: form.details || "No details provided.",
      when: "just now",
      property: form.address ? "Address: " + form.address : "Address not provided",
      timeline: (form.urgency === "ASAP" ? "ASAP" : form.urgency === "Within a week" ? "Within 1 week" : "Flexible") + (form.wantedBy ? " \u00b7 wanted by " + form.wantedBy : ""),
      budget: "Not specified",
      contact: form.phone + (form.email ? " \u00b7 " + form.email : ""),
      urgency: form.urgency,
      wantedBy: form.wantedBy,
      photoCount: form.photos.length,
      source: src,
    });
    trackVisit("quote-submit", "submit");
    callServer("visit", { page: "thanks", kind: "submit", sid: VISIT_SID, ref: src, ua: (typeof navigator !== "undefined" && navigator.userAgent) || "", src: src, cmp: "" });
    logActivity("Website", "submitQuote", "New quote request from " + form.name + " (" + form.services.join(", ") + ")");
    setSummary({ name: form.name, service: form.service, urgency: form.urgency, wantedBy: form.wantedBy, ref: "Q-" + Math.floor(Math.random() * 90000 + 10000) });
  };
  return (
    <div className={"max-w-lg " + glass + " p-6"}>
      {sent ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">&#10003;</div>
          <h3 className="text-xl font-bold mb-1" style={{ color: CONFIG.primary }}>Thank you, {summary.name.split(" ")[0]}!</h3>
          <div className="inline-block text-left rounded-lg bg-[#f0f7f1] p-4 my-2 text-sm">
            <div className="font-bold mb-1" style={{ color: CONFIG.primary }}>Request {summary.ref}</div>
            <div className="text-gray-600">Service: <span className="font-semibold">{summary.service}</span></div>
            <div className="text-gray-600">Urgency: <span className="font-semibold">{summary.urgency}{summary.wantedBy ? " (wanted by " + summary.wantedBy + ")" : ""}</span></div>
          </div>
          <p className="text-gray-500">We received your request and will call to confirm the appointment within 1-2 business days.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <h3 className="text-xl font-bold" style={{ color: CONFIG.primary }}>Get a free quote</h3>
          {/* instant ballpark estimate; only shows for services with an estimate range */}
          {estAvailable && (
          <div className="rounded-lg border border-black/10 p-3 bg-white/80">
            <div className="text-xs font-bold text-gray-500 uppercase mb-2">Instant ballpark estimate</div>
            <div className="grid grid-cols-1 gap-2 mb-2">
              <select className={inputCls} value={est.service} onChange={(e) => setEst({ ...est, service: e.target.value })}>
                {CONFIG.services.map((s) => <option key={s.name}>{s.name}</option>)}
              </select>
              <select className={inputCls} value={est.size} onChange={(e) => setEst({ ...est, size: e.target.value })}>
                {Object.keys(sizeMul).map((s) => <option key={s}>{s}</option>)}
              </select>
              <select className={inputCls} value={est.urgency} onChange={(e) => setEst({ ...est, urgency: e.target.value })}>
                {["Flexible", "Within a week", "ASAP"].map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="text-sm font-bold text-center" style={{ color: CONFIG.primary }}>
              ${estimate[0].toLocaleString()} &ndash; ${estimate[1].toLocaleString()}
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-0.5">Rough range only; the final quote is set after we hear the details.</p>
          </div>
          )}
          <input className={inputCls} placeholder="Your name" value={form.name} onChange={set("name")} required />
          <input className={inputCls} placeholder="Phone" value={form.phone} onChange={set("phone")} required />
          <input className={inputCls} placeholder="Email" type="email" value={form.email} onChange={set("email")} />
          <input className={inputCls} placeholder="Address" value={form.address} onChange={set("address")} />
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-1">Services needed (pick any)</div>
            <div className="flex flex-wrap gap-1.5">
              {CONFIG.services.map((s) => {
                const on = form.services.indexOf(s.name) > -1;
                return (
                  <button type="button" key={s.name}
                    onClick={() => setForm({ ...form, services: on ? form.services.filter((x) => x !== s.name) : form.services.concat(s.name) })}
                    className={"text-xs font-semibold rounded-full px-3 py-1.5 border transition-all duration-150 " + (on ? "text-white border-transparent shadow" : "bg-white/70 text-gray-600 border-gray-200 hover:border-gray-400")}
                    style={on ? { background: CONFIG.primary } : {}}>
                    {on ? "\u2713 " : ""}{s.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select className={inputCls} value={form.urgency} onChange={set("urgency")}>
              {["Flexible", "Within a week", "ASAP"].map((u) => <option key={u}>{u}</option>)}
            </select>
            <input className={inputCls} type="date" value={form.wantedBy} onChange={set("wantedBy")} title="Wanted by" />
          </div>
          {/* v7 honeypot: hidden from humans (off-screen, no label, autocomplete off),
              bots fill it and the submission is silently dropped */}
          <input type="text" name="company2" tabIndex={-1} autoComplete="off" aria-hidden="true"
            value={form.hp || ""} onChange={set("hp")}
            style={{ position: "absolute", left: "-9999px", top: "auto", width: 1, height: 1, opacity: 0 }} />
          <textarea className={inputCls} rows="3" placeholder="Tell us about the job" value={form.details} onChange={set("details")} />
          <div>
            <input type="file" accept="image/*" multiple onChange={(e) => setForm({ ...form, photos: Array.from(e.target.files || []) })}
              className="w-full text-sm" />
            {form.photos.length > 0 && (
              <div className="text-xs text-gray-500 mt-1">{form.photos.length} photo{form.photos.length > 1 ? "s" : ""} attached</div>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={form.optin} onChange={(e) => setForm({ ...form, optin: e.target.checked })}
              className="accent-green-700 w-4 h-4" />
            You may text or email me about this request
          </label>
          <button className="w-full text-white font-semibold rounded-lg px-4 py-3" disabled={form.services.length === 0}
            style={{ background: CONFIG.primary, opacity: form.services.length === 0 ? 0.5 : 1 }}>
            Request my quote
          </button>
        </form>
      )}
    </div>
  );
}

/* Example logo: a simple inline SVG mark standing in for a client's real logo */
function ExampleLogo() {
  return (
    <svg width="150" height="56" viewBox="0 0 150 56" className="drop-shadow-lg">
      <circle cx="26" cy="28" r="20" fill="rgba(255,255,255,0.18)" stroke="white" strokeWidth="2.5"/>
      <path d="M26 14 L34 34 L26 29 L18 34 Z" fill="white"/>
      <path d="M26 30 L26 42" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <text x="54" y="34" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="19" fill="white">MJ'S</text>
      <text x="54" y="48" fontFamily="Arial, sans-serif" fontSize="10" fill="rgba(255,255,255,0.85)" letterSpacing="2">HOME IMPROVEMENTS</text>
    </svg>
  );
}

function Hero({ wide }) {
  const [img, setImg] = useState("hero.jpg"); // real site photo; click to replace
  const [logo, setLogo] = useState("assets/logo.png"); // approved MJ logo (AGENTS.md)
  const pick = (setter) => (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setter(r.result);
    r.readAsDataURL(f);
  };
  return (
    <div className="relative h-[480px] w-full rounded-xl overflow-hidden shadow-lg mb-8 -mx-10 group cursor-pointer" onClick={(e) => { if (e.target.tagName !== "INPUT") e.currentTarget.querySelector("input.hero-photo").click(); }}>
      {img ? (
        <img src={img} alt="Company photo" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 15%" }} />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-100" style={{ background: `linear-gradient(160deg, ${CONFIG.primary}, ${CONFIG.accent})` }}>
          <div className="text-4xl mb-2">&#128247;</div>
          <div className="text-sm font-semibold">Company portrait</div>
          <div className="text-xs opacity-80 mt-1">click to upload a photo</div>
        </div>
      )}
      {/* dark scrim so the words stay high-contrast over any photo */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-5">
        <h1 className="text-3xl font-bold text-white drop-shadow leading-tight">{CONFIG.tagline}</h1>
        {/* logo floats over the picture below the motto, replacing the business name text */}
        <button onClick={(e) => { e.stopPropagation(); e.currentTarget.querySelector("input").click(); }}
          className="mt-3 transition-transform hover:scale-105" title="Click logo to upload a replacement">
          {logo ? (
            <img src={logo} alt="Company logo" className="h-16 object-contain drop-shadow-lg" />
          ) : (
            <ExampleLogo />
          )}
          <input type="file" accept="image/*" onChange={pick(setLogo)} className="hidden" />
        </button>
      </div>
      <input type="file" accept="image/*" onChange={pick(setImg)} className="hidden hero-photo" />
    </div>
  );
}

/* Work showcase: 4 sliding slides, each pairing a job photo with a customer review */
/* TEMPLATE SETUP: showcase slides pair each job with a review by position;
   keep at least as many reviews as slides, or add review: REVIEWS[i] per slide */
const SLIDES = [
  { job: "Minor tree work, Twin Cities", review: REVIEWS[0], grad: ["#134e4a", "#16a34a"], before: "minor-tree-work-before.jpg", after: "minor-tree-work-after.jpg" },
  { job: "Patio & retaining wall install", review: REVIEWS[0], grad: ["#0f172a", "#14532d"], before: "patios-walls-before.jpg", after: "patios-walls-after.jpg" },
  { job: "Deck staining & painting", review: REVIEWS[0], grad: ["#3f4a3a", "#5c714e"], before: "staining-painting-before.jpg", after: "staining-painting-after.jpg" },
  { job: "Yard maintenance, ongoing", review: REVIEWS[0], grad: ["#1e3a5f", "#134e4a"], before: "yard-maintenance-before.jpg", after: "yard-maintenance-after.jpg" },
];

function Showcase() {
  const n = SLIDES.length;
  const [i, setI] = useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000);
    return () => clearInterval(t);
  }, [i, n]);
  /* shortest signed distance from slide k to the current slide i */
  const offset = (k) => {
    let d = ((k - i) % n + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };
  return (
    <div className="mb-20 max-w-xl relative mx-auto">
      <div className="relative h-[420px]">
        {SLIDES.map((s, k) => {
          const d = offset(k);
          const style = {
            transform: `translateX(${d * 78}%) scale(${d === 0 ? 1 : 0.88})`,
            zIndex: 10 - Math.abs(d),
            opacity: Math.abs(d) > 1 ? 0 : (d === 0 ? 1 : 0.55),
            filter: d === 0 ? "none" : "blur(3px)",
          };
          return (
            <div key={k}
              onClick={() => d !== 0 && setI(k)}
              className={"absolute inset-0 flex flex-col rounded-xl overflow-hidden shadow-lg transition-all duration-700 ease-out cursor-pointer " + (d === 0 ? "cursor-default" : "")}
              style={style}>
              {/* real before/after photos on top */}
              <div className="relative flex-1 min-h-0" style={{ background: `linear-gradient(150deg, ${s.grad[0]}, ${s.grad[1]})` }}>
                {s.before && s.after ? (
                  <div className="absolute inset-0 flex">
                    <div className="w-1/2 relative">
                      <img src={s.before} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
                      <span className="absolute bottom-1 left-1 text-[10px] font-bold text-white bg-black/50 rounded px-1.5 py-0.5">BEFORE</span>
                    </div>
                    <div className="w-1/2 relative">
                      <img src={s.after} alt="After" className="absolute inset-0 w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 text-[10px] font-bold text-white bg-black/50 rounded px-1.5 py-0.5">AFTER</span>
                    </div>
                  </div>
                ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white/90 text-sm">
                  <div className="text-3xl mb-2">&#128247;</div>
                  <div className="font-semibold px-2 text-center">work photo</div>
                </div>
                )}
                <span className="absolute bottom-2 left-2 right-2 text-[11px] text-white/90 font-semibold drop-shadow">{s.job}</span>
              </div>
              {/* matching review below */}
              <div className="shrink-0 bg-white/70 backdrop-blur px-5 py-4">
                <Stars n={s.review ? s.review.stars : 5} />
                <p className="text-stone-600 italic text-sm mt-1">"{s.review ? s.review.text : "Template setup: pair this slide with a review in the SLIDES list."}"</p>
                <div className="text-xs text-stone-400 mt-1">- {s.review ? s.review.name : "sample"}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* dot indicators below the deck */}
      <div className="flex justify-center mt-3">
        <div className="flex gap-1.5">
          {SLIDES.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className={"h-2 rounded-full transition-all " + (k === i ? "w-5 bg-stone-700" : "w-2 bg-stone-400/50")}/>
          ))}
        </div>
      </div>
    </div>
  );
}

function Home({ wide, go }) {
  return (
    <div>
      <Hero wide={wide} />
      <p className="text-gray-500 mb-6 max-w-xl">
       MJ's Home Improvements is a small, locally owned, fully insured crew serving Minneapolis, St. Paul, and the surrounding Twin Cities area. Landscaping, property maintenance, seasonal cleanups, snow removal, and other outdoor projects: quality work, clear communication, and easy from estimate to final cleanup.
      </p>
      <div className="flex justify-center mb-16"><QuoteCTA go={go} /></div>
      <Showcase />
    </div>
  );
}

function Footer() {
  return (
    <div className="mt-24 py-4 px-6 rounded-lg bg-stone-700 text-white shadow flex items-center justify-between gap-4">
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6 text-sm">
        <span className="font-bold">{CONFIG.businessName}</span>
        <span className="text-white/80">{CONFIG.phone}</span>
        <span className="text-white/60">{CONFIG.email}</span>
        <span className="text-white/60">{CONFIG.hours}</span>
        <span className="text-white/60">{CONFIG.address}</span>
      </div>
      {/* logo spot on the right side */}
      <div className="shrink-0 w-24 h-12 rounded-md bg-white/10 border border-white/20 flex items-center justify-center text-white/60 text-xs">
        example logo
      </div>
    </div>
  );
}

function Services({ go }) {
  return (
    <div className="space-y-8">
      {CONFIG.services.map((s) => (
        <div key={s.name} className={"p-4 border-l-4 transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5 flex items-center gap-4 " + glass} style={{ borderColor: CONFIG.accent }}>
          {/* the real service photo from the site, square crop beside the text */}
          <img src={SERVICE_PHOTOS[s.name]} alt={s.name}
            className="shrink-0 w-24 h-24 rounded-lg border border-black/10 object-cover" />
          <div className="min-w-0 flex-1">
            <div className="font-bold">{s.name}{s.base && <span className="text-gray-400 font-normal text-sm"> ({s.base})</span>}</div>
            <p className="text-gray-500 text-sm">{s.desc}</p>
          </div>
          {/* bigger quote button anchored at the right end of the card,
              pre-selects this service on the quote form */}
          <button type="button" onClick={() => go && go(s.name)}
            className="shrink-0 text-white font-bold text-base px-6 py-3 rounded-xl shadow-md hover:scale-105 transition-transform whitespace-nowrap"
            style={{ background: CONFIG.accent }}>
            Get a free quote
          </button>
        </div>
      ))}
    </div>
  );
}

/* Crew check-in page: a crew member opens the site on their phone, names
   their vehicle, and shares GPS once; the ping appears on the console map's
   live-trucks layer and is mirrored to the server at the submitLocation seam */
function CrewCheckIn() {
  const [who, setWho] = useState("");
  const [status, setStatus] = useState(null); // {working} | {ok,...} | {error}
  const checkIn = () => {
    if (!navigator.geolocation) { setStatus({ error: "This phone cannot share GPS." }); return; }
    setStatus({ working: true });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const ping = { vehicle: who.trim() || "Unlabeled", lat: pos.coords.latitude, lng: pos.coords.longitude, when: "just now" };
        liveTrucks.unshift(ping);
        callServer("submitLocation", { vehicle: ping.vehicle, lat: ping.lat, lng: ping.lng, sid: VISIT_SID, ua: (typeof navigator !== "undefined" && navigator.userAgent) || "" });
        logActivity("Crew", "submitLocation", ping.vehicle + " checked in at " + ping.lat.toFixed(4) + ", " + ping.lng.toFixed(4));
        setStatus({ ok: true, ...ping });
      },
      () => setStatus({ error: "GPS permission was denied or is unavailable. Allow location access and try again." }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  return (
    <div className={"max-w-lg " + glass + " p-6"}>
      <h3 className="text-xl font-bold mb-1" style={{ color: CONFIG.primary }}>Crew check-in</h3>
      <p className="text-sm text-gray-500 mb-4">Tap below before you head out so the office map shows where you are working.</p>
      <input className="w-full border border-gray-200 bg-white/70 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition mb-3"
        placeholder="Your name or vehicle (e.g. Matt - Truck 1)" value={who} onChange={(e) => setWho(e.target.value)} />
      <button type="button" onClick={checkIn} disabled={status && status.working}
        className={"w-full text-white font-bold rounded-xl px-6 py-3 shadow-lg transition " + (status && status.working ? "opacity-60" : "hover:scale-105")}
        style={{ background: CONFIG.accent }}>
        {status && status.working ? "Getting GPS..." : "Check in my location"}
      </button>
      {status && status.error && <p className="text-sm text-red-600 mt-3">{status.error}</p>}
      {status && status.ok && (
        <div className="rounded-lg bg-[#f0f7f1] p-4 my-3 text-sm">
          <div className="font-bold mb-1" style={{ color: CONFIG.primary }}>Checked in. Thank you.</div>
          <div className="text-gray-600">{status.vehicle} &middot; {status.lat.toFixed(4)}, {status.lng.toFixed(4)}</div>
        </div>
      )}
      <p className="text-xs text-gray-400 mt-3">Your location is only used for the dispatch map and is not shown to customers.</p>
    </div>
  );
}

/* Owner console map: Leaflet + OpenStreetMap (free, no API key) with three
   toggleable layers: client addresses, scheduled jobs (color-scaled from
   bright blue = soonest to dark orange = later), and live truck pings */
function MapsSection({ clients, events }) {
  const [layer, setLayer] = useState("clients"); // clients | jobs | trucks
  const [geo, setGeo] = useState({}); // address -> [lat,lng] geocode cache
  const ref = React.useRef(null);
  const mapRef = React.useRef(null);
  const groupRef = React.useRef(null);
  const geoBusy = React.useRef(false);
  /* bright blue (soonest) to dark orange (later): hsl interpolation */
  const jobColor = (t) => "hsl(" + Math.round(197 + (24 - 197) * t) + "," + Math.round(100 + (88 - 100) * t) + "%," + Math.round(50 + (38 - 50) * t) + "%)";
  /* init the map once */
  React.useEffect(() => {
    if (!ref.current || mapRef.current) return;
    mapRef.current = L.map(ref.current, { scrollWheelZoom: true }).setView([44.9778, -93.2650], 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(mapRef.current);
    groupRef.current = L.layerGroup().addTo(mapRef.current);
    const t = setTimeout(() => { mapRef.current && mapRef.current.invalidateSize(); }, 200);
    return () => { clearTimeout(t); if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; groupRef.current = null; } };
  }, []);
  /* geocode missing client addresses one per second (Nominatim, free) */
  React.useEffect(() => {
    if (layer !== "clients" && layer !== "jobs") return;
    if (geoBusy.current) return;
    const pending = clients.filter((c) => c.address && !geo[c.address]);
    if (pending.length === 0) return;
    geoBusy.current = true;
    (async () => {
      const cache = { ...geo };
      for (const c of pending.slice(0, 30)) {
        try {
          const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=" + encodeURIComponent(c.address));
          const rows = await r.json();
          if (rows && rows[0]) cache[c.address] = [parseFloat(rows[0].lat), parseFloat(rows[0].lon)];
        } catch (e) { /* offline or blocked: marker silently skipped */ }
        await new Promise((res) => setTimeout(res, 1100));
      }
      setGeo(cache);
      geoBusy.current = false;
    })();
  }, [layer, clients, geo]);
  /* draw the active layer whenever inputs change */
  React.useEffect(() => {
    if (!mapRef.current || !groupRef.current) return;
    const g = groupRef.current;
    g.clearLayers();
    if (layer === "clients") {
      let shown = 0;
      clients.forEach((c) => {
        const at = geo[c.address];
        if (!at) return;
        shown++;
        L.circleMarker(at, { radius: 8, color: "#0f3520", weight: 2, fillColor: "#16a34a", fillOpacity: 0.85 })
          .bindPopup("<b>" + c.name + "</b><br>" + (c.address || "") + (c.phone ? "<br>" + c.phone : ""))
          .addTo(g);
      });
      if (shown === 0) L.rectangle([[44.70, -93.55], [45.25, -92.90]], { color: "#94a3b8", weight: 1, dashArray: "4" })
        .bindPopup("No client addresses mapped yet. Add clients with street addresses (or import clients.csv) to plot them.").addTo(g);
    } else if (layer === "jobs") {
      /* each scheduled job is plotted at its client's address, colored by
         how soon it is: bright blue soonest, dark orange latest */
      const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const today = new Date();
      const dated = [];
      events.forEach((e) => {
        const mi = MONTHS.indexOf(e.month);
        if (mi < 0) return;
        const date = new Date(2026, mi, e.day);
        (e.jobs || []).forEach((j) => dated.push({ ...j, date, client: j.client, address: (clients.find((c) => c.name === j.client) || {}).address }));
      });
      const withDays = dated.map((j) => ({ ...j, days: Math.round((j.date - today) / 86400000) }));
      const min = withDays.length ? Math.min(...withDays.map((j) => j.days)) : 0;
      const max = withDays.length ? Math.max(...withDays.map((j) => j.days)) : 1;
      let shown = 0;
      withDays.forEach((j) => {
        const at = geo[j.address];
        if (!at) return;
        const t = max > min ? (j.days - min) / (max - min) : 0;
        shown++;
        L.circleMarker(at, { radius: 9, color: "#1f2937", weight: 1, fillColor: jobColor(t), fillOpacity: 0.9 })
          .bindPopup("<b>" + j.client + "</b><br>" + j.service + "<br>" + (j.time || "time TBD") + "<br>" + (j.days <= 0 ? "today/overdue" : "in " + j.days + " days"))
          .addTo(g);
      });
      if (shown === 0) L.rectangle([[44.70, -93.55], [45.25, -92.90]], { color: "#94a3b8", weight: 1, dashArray: "4" })
        .bindPopup("No scheduled jobs with mapped client addresses yet. Schedule jobs from invoices and add client addresses.").addTo(g);
    } else {
      if (liveTrucks.length === 0) {
        L.rectangle([[44.70, -93.55], [45.25, -92.90]], { color: "#94a3b8", weight: 1, dashArray: "4" })
          .bindPopup("No truck pings yet. A crew member checks in from their phone: Menu > crew check-in on the site.").addTo(g);
      }
      liveTrucks.forEach((t) => {
        L.circleMarker([t.lat, t.lng], { radius: 10, color: "#7f1d1d", weight: 2, fillColor: "#dc2626", fillOpacity: 0.9 })
          .bindPopup("<b>" + t.vehicle + "</b><br>" + t.when + "<br>" + t.lat.toFixed(4) + ", " + t.lng.toFixed(4))
          .addTo(g);
      });
    }
  }, [layer, clients, events, geo]);
  const layerLabels = { clients: "Client addresses", jobs: "Scheduled jobs", trucks: "Live trucks" };
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.keys(layerLabels).map((k) => (
          <button key={k} onClick={() => setLayer(k)}
            className={"px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-150 " + (layer === k ? "text-white shadow-md" : "text-gray-600 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5")}
            style={layer === k ? { background: CONFIG.accent } : {}}>
            {layerLabels[k]}
          </button>
        ))}
      </div>
      <div className={"rounded-xl overflow-hidden shadow-lg " + glass} style={{ height: 560 }}>
        <div ref={ref} className="w-full h-full" />
      </div>
      {layer === "jobs" && (
        <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
          <span>soonest</span>
          <span className="inline-block w-40 rounded" style={{ height: 10, background: "linear-gradient(to right, hsl(197,100%,50%), hsl(24,88%,38%))" }}></span>
          <span>later</span>
        </div>
      )}
      {layer === "trucks" && <p className="text-xs text-gray-400 mt-3">Trucks appear here when crew check in from their phones (Menu &gt; crew check-in). Pings persist to the server's Trucks tab, so the last known position of every vehicle shows on any device.</p>}
      {layer === "clients" && <p className="text-xs text-gray-400 mt-3">Addresses are looked up with the free OpenStreetMap geocoder, one per second, the first time the console opens.</p>}
    </div>
  );
}

function About() {
  return (
    <div>
      <h1 className="text-4xl font-extrabold mb-12" style={{ color: CONFIG.primary }}>About</h1>
      {/* real site header photo above the story */}
      <div className="mb-6 rounded-xl overflow-hidden shadow-lg">
        <img src="about-header.jpg" alt="MJ's Home Improvements crew at work" className="w-full h-64 object-cover" style={{ objectPosition: "center 15%" }} />
      </div>
      {/* real story text from the live site */}
      <div className={"p-6 mb-12 " + glass}>
        <h2 className="font-bold text-lg mb-2">Owner-operated in Minneapolis-St. Paul</h2>
        <p className="text-gray-600 text-sm leading-relaxed">MJ's Home Improvements is a small, locally owned, and fully insured company serving homeowners throughout Minneapolis, St. Paul, and the surrounding Twin Cities area. We offer reliable help with landscaping, property maintenance, seasonal cleanups, snow removal, and other outdoor projects. Our goal is simple: do quality work, communicate clearly, and make the entire process easy, from the initial estimate to the final cleanup.</p>
        <ul className="text-gray-600 text-sm leading-relaxed mt-3 list-disc pl-5 space-y-1">
          <li>Local and owner-operated, Minneapolis-St. Paul and surrounding areas</li>
          <li>One crew, full service, no juggling multiple contractors</li>
          <li>Free quotes, honest pricing, no pressure</li>
        </ul>
      </div>
      {/* meet the team */}
      <h2 className="font-bold text-3xl text-center mb-8">Meet the Team</h2>
      <div className="grid grid-cols-2 gap-8">
        <div className={"p-5 " + glass}>
          <div className="h-40 rounded-lg bg-stone-100 border border-black/10 flex flex-col items-center justify-center text-stone-500 text-xs mb-4">
            <div className="text-2xl mb-1">&#128100;</div>
            MJ O&#39;Hara
          </div>
          <div className="font-bold">MJ O&#39;Hara</div>
          <div className="text-sm font-semibold text-gray-400 mb-2">President · Crew Leader · Sales</div>
          <p className="text-gray-600 text-sm leading-relaxed mb-3">I&#39;m MJ, the owner of MJ&#39;s Home Improvements. I started this business three years ago by going door to door, introducing myself to homeowners, and asking if they wanted pressure washing services. It slowly expanded into general landscaping, started with smaller jobs, and I slowly built it into the business it is today, taking on projects I had never dreamed of.</p>
          <p className="text-gray-600 text-sm leading-relaxed mb-3">I&#39;ve personally built MJ&#39;s Home Improvements from the ground up. I still talk directly with customers, prepare estimates, and work solo or with my crew on our projects. When you hire us, you&#39;re not dealing with a salesperson or a large company, you&#39;re working directly with the person responsible for making sure the job gets done right, so nothing is lost in communication.</p>
          <p className="text-gray-600 text-sm leading-relaxed mb-3">Since starting, we&#39;ve worked with more than 250 local customers in the Twin Cities and surrounding communities. A lot of our work now comes from repeat customers and referrals, which means a lot to me because that&#39;s how I know people trust our work. I take pride in being dependable, keeping customers updated, and leaving every property looking better than when we arrived.</p>
          <div className="text-sm text-gray-500 space-y-0.5">
            <div>{CONFIG.phone}</div>
            <div>MJ@mjshomeimprovements.net</div>
          </div>
        </div>
        <div className={"p-5 " + glass}>
          <div className="h-40 rounded-lg bg-stone-100 border border-black/10 flex flex-col items-center justify-center text-stone-500 text-xs mb-4">
            <div className="text-2xl mb-1">&#128100;</div>
            Marco Rodriguez-House
          </div>
          <div className="font-bold">Marco Rodriguez-House</div>
          <div className="text-sm font-semibold text-gray-400 mb-2">Crew Leader · General Company Consult</div>
          <p className="text-gray-600 text-sm leading-relaxed mb-3">The most recent addition to our team, Marco has joined with the goal of company growth. He mainly runs the management side of the business, while still working in the field, with expertise in property maintenance and landscape design. When not working for MJ&#39;s, he is an avid nordic skier with a love for the outdoors.</p>
          <div className="text-sm text-gray-500 space-y-0.5">
            <div>{CONFIG.phone}</div>
            <div>{CONFIG.email}</div>
          </div>
        </div>
      </div>
      {/* coming soon team members */}
      <div className="grid grid-cols-2 gap-8 mt-8">
        <div className={"p-5 " + glass + " opacity-80"}>
          <div className="h-40 rounded-lg bg-stone-100 border border-black/10 border-dashed flex flex-col items-center justify-center text-stone-400 text-xs mb-4">
            <div className="text-2xl mb-1">&#128100;</div>
            Coming soon
          </div>
          <div className="font-bold text-gray-500">Coming soon</div>
          <div className="text-sm font-semibold text-gray-400 mb-2">New crew member</div>
          <p className="text-gray-500 text-sm leading-relaxed mb-3">We&#39;re growing. A new crew member is joining the MJ&#39;s Home Improvements team soon.</p>
        </div>
        <div className={"p-5 " + glass + " opacity-80"}>
          <div className="h-40 rounded-lg bg-stone-100 border border-black/10 border-dashed flex flex-col items-center justify-center text-stone-400 text-xs mb-4">
            <div className="text-2xl mb-1">&#128100;</div>
            Coming soon
          </div>
          <div className="font-bold text-gray-500">Coming soon</div>
          <div className="text-sm font-semibold text-gray-400 mb-2">New crew member</div>
          <p className="text-gray-500 text-sm leading-relaxed mb-3">We&#39;re growing. A new crew member is joining the MJ&#39;s Home Improvements team soon.</p>
        </div>
      </div>
      {/* contact details from CONFIG */}
      <div className={"p-6 mt-12 " + glass}>
        <h2 className="font-bold text-lg mb-2">Get in touch</h2>
        <div className="text-gray-600 text-sm space-y-1">
          <div>{CONFIG.phone}</div>
          <div>{CONFIG.email}</div>
          <div>{CONFIG.address}</div>
          <div>{CONFIG.hours}</div>
        </div>
      </div>
    </div>
  );
}

function Reviews() {
  /* rotating card deck, same interaction as the home showcase;
     shows Google Business Profile reviews plus reviews submitted through the site form */
  const [siteReviews, setSiteReviews] = useState(liveReviews);
  /* SEAM -> MJ Data Server public action reviews: when connected, the real
     reviews replace the samples on load (reply rows match {stars, review}) */
  React.useEffect(() => {
    callServer("reviews", null).then((rows) => {
      if (Array.isArray(rows) && rows.length) {
        setSiteReviews(rows.map((r) => ({ stars: r.stars || 5, text: r.review || r.text || "", name: r.name || "Google review", when: r.when || "recently" })));
      }
    });
  }, []);
  const n = siteReviews.length;
  const [i, setI] = useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000);
    return () => clearInterval(t);
  }, [i, n]);
  const offset = (k) => {
    let d = ((k - i) % n + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };
  return (
    <div>
      <h1 className="text-2xl font-bold mb-12" style={{ color: CONFIG.primary }}>Reviews</h1>
      <div className="mb-24 max-w-sm relative mx-auto">
        <div className="relative h-[380px]">
          {siteReviews.map((r, k) => {
            const d = offset(k);
            const style = {
              transform: `translateX(${d * 78}%) scale(${d === 0 ? 1 : 0.88})`,
              zIndex: 10 - Math.abs(d),
              opacity: Math.abs(d) > 1 ? 0 : (d === 0 ? 1 : 0.55),
              filter: d === 0 ? "none" : "blur(3px)",
            };
            return (
              <div key={k}
                onClick={() => d !== 0 && setI(k)}
                className={"absolute inset-0 flex flex-col rounded-xl overflow-hidden shadow-lg transition-all duration-700 ease-out " + (d === 0 ? "cursor-default" : "cursor-pointer")}
                style={style}>
                <div className="flex-1 bg-white p-5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-2">
                    {/* Google review badge */}
                    <span className={"inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 border " + (r.when === "just now" ? "bg-green-50 text-green-700 border-green-100" : "bg-blue-50 text-blue-700 border-blue-100")}>
                      {r.when === "just now" ? <span className="font-bold">&#10003;</span> : <span className="text-blue-500 font-bold">G</span>} {r.when === "just now" ? "Website review" : "Google review"}
                    </span>
                    <span className="text-xs text-gray-400">{r.when}</span>
                  </div>
                  <Stars n={r.stars} />
                  <p className="text-stone-600 italic text-sm mt-1">"{r.text}"</p>
                  <div className="text-sm font-semibold mt-1">- {r.name}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-center mt-3">
          <div className="flex gap-1.5">
            {siteReviews.map((_, k) => (
              <button key={k} onClick={() => setI(k)}
                className={"h-2 rounded-full transition-all " + (k === i ? "w-6 bg-stone-700" : "w-2 bg-stone-300 hover:bg-stone-400")}
                aria-label={"review " + (k + 1)} />
            ))}
          </div>
        </div>
      </div>
      {/* leave a review: pushes straight into the deck above, like the server's submitReview action */}
      <LeaveReview onAdd={(r) => setSiteReviews((list) => [r].concat(list))} />
    </div>
  );
}

/* public review submission form */
function LeaveReview({ onAdd }) {
  const [form, setForm] = useState({ name: "", stars: 5, text: "" });
  const [done, setDone] = useState(false);
  const inputCls = "w-full border border-gray-200 bg-white/70 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition";
  if (done) {
    return (
      <div className={"max-w-md mx-auto p-5 text-center " + glass}>
        <div className="text-3xl mb-1">&#10003;</div>
        <div className="font-bold" style={{ color: CONFIG.primary }}>Thanks for the review!</div>
        <p className="text-sm text-gray-500">It is now showing in the deck above.</p>
      </div>
    );
  }
  return (
    <form className={"max-w-md mx-auto p-5 space-y-3 " + glass} onSubmit={(e) => {
      e.preventDefault();
      if (!form.name.trim() || !form.text.trim()) return;
      /* SEAM -> MJ Data Server public action submitReview, live payload is {stars, review} */
      callServer("submitReview", { stars: form.stars, review: form.text.trim() });
      const r = { stars: form.stars, text: form.text.trim(), name: form.name.trim(), when: "just now" };
      onAdd(r);
      logActivity("Website", "submitReview", "New " + form.stars + "-star review from " + form.name.trim());
      setDone(true);
    }}>
      <h3 className="text-lg font-bold" style={{ color: CONFIG.primary }}>Leave a review</h3>
      <input className={inputCls} placeholder="Your name" value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <select className={inputCls} value={form.stars} onChange={(e) => setForm({ ...form, stars: Number(e.target.value) })}>
        {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{s} star{s > 1 ? "s" : ""}</option>)}
      </select>
      <textarea className={inputCls} rows="3" placeholder="How did we do?" value={form.text}
        onChange={(e) => setForm({ ...form, text: e.target.value })} required />
      <button className="w-full text-white font-semibold rounded-lg px-4 py-3" style={{ background: CONFIG.primary }}>
        Submit review
      </button>
    </form>
  );
}

/* builds a simple one-page PDF for an invoice and triggers a browser download;
   swap this for the backend's real document service later */
function downloadInvoicePdf(v, CONFIG) {
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [
    CONFIG.businessName,
    "Invoice #" + v.id,
    "",
    "Client: " + v.client,
    "Amount: $" + v.amount,
    v.materials !== undefined ? "Est. materials: $" + v.materials : "",
    v.labor !== undefined ? "Labor: $" + v.labor : "",
    v.retainer !== undefined ? "Retainer fee: $" + v.retainer : "",
    "Due: " + v.due,
    "Status: " + v.status,
    "",
    CONFIG.address,
    CONFIG.phone + " | " + CONFIG.email,
  ];
  let text = "BT /F1 12 Tf 50 760 Td 18 TL\n";
  lines.forEach((l) => { text += "(" + esc(l) + ") Tj T*\n"; });
  text += "ET";
  const content = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n5 0 obj << /Length " + text.length + " >>\nstream\n" + text + "\nendstream endobj\ntrailer << /Root 1 0 R >>";
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "invoice-" + v.id + ".pdf";
  a.click();
  URL.revokeObjectURL(url);
}

/* builds a simple one-page PDF for an expense receipt and triggers a browser download;
   swap this for the backend's real receipt document service later */
function downloadReceiptPdf(e, CONFIG) {
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [
    CONFIG.businessName,
    "Expense receipt",
    "",
    "Date: " + e.date,
    "Vendor: " + e.vendor,
    "Category: " + e.category,
    "Amount: $" + e.amount,
    "",
    CONFIG.address,
    CONFIG.phone + " | " + CONFIG.email,
  ];
  let text = "BT /F1 12 Tf 50 760 Td 18 TL\n";
  lines.forEach((l) => { text += "(" + esc(l) + ") Tj T*\n"; });
  text += "ET";
  const content = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n5 0 obj << /Length " + text.length + " >>\nstream\n" + text + "\nendstream endobj\ntrailer << /Root 1 0 R >>";
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "receipt-" + e.vendor.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".pdf";
  a.click();
  URL.revokeObjectURL(url);
}

/* builds a simple one-page PDF for a payment record and triggers a browser download;
   swap this for the backend's real payment document service later */
function downloadPayslipPdf(e, hrs, gross, CONFIG) {
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [
    CONFIG.businessName,
    "Payslip",
    "",
    "Employee: " + e.name,
    "Role: " + e.role,
    "Hours: " + hrs,
    "Rate: $" + e.pay + "/hr",
    "Gross pay: $" + Math.round(gross).toLocaleString(),
    "",
    CONFIG.address,
    CONFIG.phone + " | " + CONFIG.email,
  ];
  let text = "BT /F1 12 Tf 50 760 Td 18 TL\n";
  lines.forEach((l) => { text += "(" + esc(l) + ") Tj T*\n"; });
  text += "ET";
  const content = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n5 0 obj << /Length " + text.length + " >>\nstream\n" + text + "\nendstream endobj\ntrailer << /Root 1 0 R >>";
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "payslip-" + e.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".pdf";
  a.click();
  URL.revokeObjectURL(url);
}

/* generic one-page PDF for contracts, licenses, and similar documents;
   swap this for the backend's real document service later */
function downloadDocPdf(title, rows, filename, CONFIG) {
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [CONFIG.businessName, title, ""].concat(rows.map((r) => r[0] + ": " + r[1]))
    .concat(["", CONFIG.address, CONFIG.phone + " | " + CONFIG.email]);
  let text = "BT /F1 12 Tf 50 760 Td 18 TL\n";
  lines.forEach((l) => { text += "(" + esc(l) + ") Tj T*\n"; });
  text += "ET";
  const content = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n5 0 obj << /Length " + text.length + " >>\nstream\n" + text + "\nendstream endobj\ntrailer << /Root 1 0 R >>";
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename + ".pdf";
  a.click();
  URL.revokeObjectURL(url);
}

function DataTable({ head, data, lift }) {
  return (
    <div className={"p-5 " + glass}>
      <table className="w-full text-sm">
        <thead>
          <tr>{head.map((h) => <th key={h} className="text-left text-gray-400 font-semibold py-2 pr-4">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className={"border-b border-gray-200/60 last:border-0" + (lift ? " transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5" : "")}>
              {row.map((cell, j) => <td key={j} className={"py-2 pr-4 " + (j === 0 ? "text-gray-400" : "text-gray-600")}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_ABBR = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* calendar grid renderer: weekday headers plus day cells; events show as chips, or dots when mini */
function MonthGrid({ year, monthIndex, events, mini }) {
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let dd = 1; dd <= days; dd++) cells.push(dd);
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => (
          <div key={i} className="text-center text-[10px] font-bold text-gray-400">{w}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((dd, i) => {
          const ev = dd && events.find((e) => e.day === dd);
          return (
            <div key={i} className={"rounded text-center" + (dd ? (mini ? " p-0.5" : " p-1 min-h-[56px]") : "") + (ev ? " bg-[#d9f0dd]" : "")}>
              {dd && <div className={"font-semibold " + (mini ? "text-[10px]" : "text-xs")}>{dd}</div>}
              {dd && ev && (mini
                ? <div className="text-[8px] leading-none text-gray-600">{"\u25CF".repeat(ev.jobs.length)}</div>
                : ev.jobs.map((j, k) => (
                  <div key={k} className="text-[9px] leading-tight text-gray-600 truncate bg-white rounded px-1 transition-all duration-150 hover:bg-[#c8ebcf] hover:shadow-md hover:-translate-y-0.5 cursor-pointer">{j.time} {j.service}</div>
                )))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Console({ section = "dashboard", go }) {
  /* password gate - management only; locks again when the page is left */
  /* console entry is gated at the App level via the server login action */
  const [calView, setCalView] = useState("month"); // calendar view: day / week / month / year
  /* reports page: the projection is driven only by planned jobs; there are no user-adjustable variables */
  /* fiscal-year actuals: 150 logged work days (about 75% of a year's ~200 work days),
     generated from the demo year data; the projection extends from the current point
     through the rest of the fiscal year and is added onto these actuals */
  const FY_ACTUAL_DAYS = 150;
  const fyData = React.useMemo(() => {
    /* walk the 2026 calendar, skipping weekends, until 150 work days are collected */
    const perMonth = Array.from({ length: 12 }, () => ({ revenue: 0, expenses: 0, jobs: 0 }));
    let collected = 0;
    for (let day = 1; day <= 365 && collected < FY_ACTUAL_DAYS; day++) {
      const date = new Date(2026, 0, day);
      const dow = date.getDay();
      if (dow === 0 || dow === 6) continue; // skip Sat/Sun
      const m = date.getMonth();
      const wm = DEMO_DATA.year[m];
      const perDayRev = (wm.revenue / 21) * (0.7 + 0.6 * Math.abs(Math.sin(day * 1.3)));
      const perDayExp = (wm.expenses / 21) * (0.85 + 0.3 * Math.abs(Math.cos(day * 0.9)));
      perMonth[m].revenue += perDayRev;
      perMonth[m].expenses += perDayExp;
      perMonth[m].jobs += Math.max(1, Math.round(wm.jobs / 21));
      collected++;
    }
    return perMonth;
  }, []);
  /* last month containing actual data; projection starts the month after */
  const fyActualMonths = fyData.reduce((n, m, i) => (m.jobs > 0 ? i + 1 : n), 0);
  const projection = React.useMemo(() =>
    MONTH_SHORT.map((month, i) => {
      const a = fyData[i];
      const row = { month, actualRevenue: null, actualProfit: null, projRevenue: null, projProfit: null };
      if (i < fyActualMonths) {
        row.actualRevenue = Math.round(a.revenue);
        row.actualProfit = Math.round(a.revenue - a.expenses);
      } else {
        /* projection comes only from planned jobs for the remainder of the fiscal year */
        const plan = DEMO_DATA.plannedJobs.find((p) => p.month === MONTH_SHORT[i]);
        if (plan) {
          const revenue = plan.jobs * plan.price;
          const profit = revenue * (1 - plan.expenseRatio / 100);
          row.projRevenue = Math.round(revenue);
          row.projProfit = Math.round(profit);
        }
      }
      return row;
    }), [fyData, fyActualMonths]);
  const fyTotals = React.useMemo(() => ({
    actualRevenue: fyData.slice(0, fyActualMonths).reduce((s, m) => s + m.revenue, 0),
    actualProfit: fyData.slice(0, fyActualMonths).reduce((s, m) => s + m.revenue - m.expenses, 0),
    projRevenue: projection.reduce((s, p) => s + (p.projRevenue || 0), 0),
    projProfit: projection.reduce((s, p) => s + (p.projProfit || 0), 0),
  }), [fyData, fyActualMonths, projection]);
  /* historical chart: demo series per range and metric; replace with real backend queries */
  const [histX, setHistX] = useState("Month"); // x-axis time range
  const [histY, setHistY] = useState("Revenue"); // y-axis metric
  const [histType, setHistType] = useState("Line"); // chart type: line / scatter / bar
  /* inventory: editable local copy plus live search; expenses are editable too,
     so refilling an item logs a matching expense that appears on the Expenses page */
  const [inventory, setInventory] = useState(() => { const st = loadStore(); return st.inventory || DEMO_DATA.inventory; });
  const [expenses, setExpenses] = useState(() => { const st = loadStore(); return st.expenses || DEMO_DATA.expenses; });
  /* refill: opens a form to pick quantity, unit price, and a receipt photo;
     submitting restocks the item and writes the purchase into the expenses ledger */
  const [refill, setRefill] = useState(null); // { item, qty, price, pic }
  const openRefill = (item) => setRefill({ item, qty: Math.max(3, item.reorderAt * 2), price: item.unitCost || 0, pic: null });
  const submitRefill = () => {
    if (!refill) return;
    const cost = refill.qty * refill.price;
    setInventory((list) => list.map((it) => it.item === refill.item.item ? { ...it, onHand: it.onHand + refill.qty } : it));
    setExpenses((list) => [{ date: "Today", vendor: "Supply purchase (" + refill.item.item + ")", category: "Materials", amount: cost, pic: refill.pic }].concat(list));
    logActivity("Owner", "inventoryRefill", "$" + cost + " of " + refill.item.item);
    /* the expense (with its receipt attachment) joins the Slack sync queue
       so the real site can post it and feed the financial data */
    syncQueue.push({ kind: "expense", client: "Supply purchase (" + refill.item.item + ")", amount: cost, when: "just now",
      receipt: refill.pic ? "receipt.pdf attached" : "no receipt" });
    logActivity("System", "notifySlack", "Expense of $" + cost + " queued for website sync" + (refill.pic ? " with receipt PDF" : ""));
    /* v4: the new on-hand count also persists to the Inventory tab;
        the purchase also lands in the Expenses tab like other expenses */
    if (SESSION && CONFIG.backendUrl) {
      const it = refill.item;
      callServer("saveInventory", { item: it.item, onHand: (it.onHand || 0) + refill.qty, unitCost: it.unitCost || 0, reorderAt: it.reorderAt || 0, category: it.category || "" });
      callServer("addExpense", { date: new Date().toISOString().slice(0, 10), category: "Materials", vendor: "Supply purchase (" + it.item + ")", description: "Inventory refill", amount: cost, salesTax: 0, deductible: true, method: "Cash", recurring: "One-time" });
    }
    setRefill(null);
  };
  const [invSearch, setInvSearch] = useState("");
  /* employees: editable local copy plus the add-employee form state */
  const [employees, setEmployees] = useState(() => { const st = loadStore(); return st.employees || DEMO_DATA.employees; });
  const [newEmp, setNewEmp] = useState(null);
  /* contracts, policies, licenses: editable local copies plus their form states */
  const [contracts, setContracts] = useState(() => { const st = loadStore(); return st.contracts || DEMO_DATA.contracts; });
  const [policies, setPolicies] = useState(() => { const st = loadStore(); return st.policies || DEMO_DATA.policies; });
  const [licenses, setLicenses] = useState(() => { const st = loadStore(); return st.licenses || DEMO_DATA.licenses; });
  const [newContract, setNewContract] = useState(null);
  const [newPolicy, setNewPolicy] = useState(null);
  const [newLicense, setNewLicense] = useState(null);
  /* crew hours: logged per employee, cost computed from their hourly pay */
  const [crewHours, setCrewHours] = useState(() => { const st = loadStore(); return st.crewHours || []; });
  const [hourEntry, setHourEntry] = useState(null);
  /* generate-invoice form state for the quote requests page */
  const [fillQuote, setFillQuote] = useState(null);
  /* v6: assign-crew modal for the scheduled jobs page ({ job, crew }) */
  const [crewAssign, setCrewAssign] = useState(null);
  /* v6: reschedule modal for the scheduled jobs page ({ job, date }) */
  const [reschedule, setReschedule] = useState(null);
  /* add-expense form state; saving writes the local list (persisted via the
     autosave effect) AND, when a server session is active, calls the server's
     existing tokened addExpense action (sheet tab Expenses; server assigns the
     EX-#### id, stored as serverId for a later server-side delete) */
  const [newExpense, setNewExpense] = useState(null);
  const submitExpense = async () => {
    const x = newExpense;
    if (!x || !x.vendor.trim() || !(Number(x.amount) > 0)) return;
    const iso = new Date().toISOString().slice(0, 10);
    const rec = { date: x.date || "Today", vendor: x.vendor.trim(), category: x.category, amount: Number(x.amount) || 0, description: x.description.trim(), method: x.method, pic: x.pic, serverId: null };
    setExpenses((list) => [rec].concat(list));
    logActivity("Owner", "addExpense", "$" + rec.amount + " " + rec.vendor + (x.date ? " on " + x.date : ""));
    setNewExpense(null);
    if (SESSION && CONFIG.backendUrl) {
      const res = await callServer("addExpense", { date: iso, category: rec.category, vendor: rec.vendor, description: rec.description, amount: rec.amount, salesTax: 0, deductible: true, method: rec.method, recurring: "One-time" });
      if (res && res.ok && res.id) { rec.serverId = res.id; setExpenses((list) => list.map((e) => (e === rec ? { ...rec } : e))); logActivity("System", "addExpense", "server row " + res.id); }
    }
  };
  /* v5 record removal: drops the row locally and, when a session is active,
     deletes the matching server row (delX actions key on name/item) */
  const removeRecord = (kind, obj) => {
    if (typeof window !== "undefined" && !window.confirm("Remove this " + kind + "? This also deletes the row on the server.")) return;
    const act = { contract: ["delContract", "name"], policy: ["delPolicy", "name"], license: ["delLicense", "name"], item: ["delInventory", "item"] }[kind];
    if (kind === "contract") setContracts((l) => l.filter((x) => x !== obj));
    if (kind === "policy") setPolicies((l) => l.filter((x) => x !== obj));
    if (kind === "license") setLicenses((l) => l.filter((x) => x !== obj));
    if (kind === "item") setInventory((l) => l.filter((x) => x !== obj));
    logActivity("Owner", act[0], (obj.name || obj.item || ""));
    if (SESSION && CONFIG.backendUrl) callServer(act[0], { [act[1]]: obj.name || obj.item });
  };
  /* remove an expense: deletes the server row when it has one (delExpense
     takes the EX-#### id), then drops the local row */
  const removeExpense = async (e) => {
    setExpenses((list) => list.filter((x) => x !== e));
    logActivity("Owner", "delExpense", "$" + e.amount + " " + e.vendor);
    if (e.serverId && SESSION && CONFIG.backendUrl) await callServer("delExpense", { id: e.serverId });
  };
  /* payment recording: method (Cash / Check / Card), date, and the Square link seam */
  const [payModal, setPayModal] = useState(null);
  /* v7 crew hours + payroll: hours entry writes the sheet's HoursLog via the
     tokened submitHours action; Pay buttons write the Payroll tab via payEmployee */
  const [hoursForm, setHoursForm] = useState(null);
  const [payEmp, setPayEmp] = useState(null);
  const saveHours = async () => {
    const f = hoursForm;
    if (!f || !f.name || !(Number(f.hours) > 0)) return;
    const emp = employees.find((x) => x.name === f.name);
    const owed = Math.round(Number(f.hours) * (emp ? emp.pay : 0) * 100) / 100;
    setCrewHours((list) => list.concat({ who: f.name, hours: Number(f.hours), jobId: Number(f.jobId) || 0, when: f.when || "today", owed, note: f.note || "" }));
    logActivity("Owner", "submitHours", f.hours + "h logged for " + f.name + (f.jobId ? " on job #" + f.jobId : "") + (owed ? ", owed $" + owed : ""));
    if (SESSION && CONFIG.backendUrl) {
      const res = await callServer("submitHours", { name: f.name, jobId: Number(f.jobId) || 0, hours: Number(f.hours) });
      if (!res) logActivity("System", "submitHours", "Hours could not be saved to the sheet (server unreachable)");
    }
    setHoursForm(null);
    setRerender((x) => !x);
  };
  const savePayEmp = async () => {
    const f = payEmp;
    if (!f || !(Number(f.amount) > 0)) return;
    logActivity("Owner", "payEmployee", "Paid " + f.name + " $" + f.amount + (f.checkNo ? " (check " + f.checkNo + ")" : ""));
    if (SESSION && CONFIG.backendUrl) {
      const res = await callServer("payEmployee", { name: f.name, amount: Number(f.amount), checkNo: f.checkNo || "", jobId: 0 });
      if (!res) {
        logActivity("System", "payEmployee", "Payment could not be saved to the sheet (server unreachable)");
      } else {
        setSrv((st) => st ? { ...st, pay: st.pay ? { ...st.pay, paid: (st.pay.paid || []).concat({ Name: f.name, Gross: Number(f.amount), PaidDate: new Date().toISOString(), CheckNo: f.checkNo || "", Status: "Paid" }) } : st.pay } : st);
      }
    }
    setPayEmp(null);
    setRerender((x) => !x);
  };
  const recordPayment = (v, method, date) => {
    v.status = "Paid";
    v.method = method;
    v.paidOn = date;
    logActivity("Owner", "recordPayment", "#" + v.id + " " + v.client + " paid by " + method.toLowerCase() + (date ? " on " + date : ""));
    /* server rows (real jobs from the Completed tab) also record the payment
       on the sheet via the tokened markPaid action */
    if (v.server && SESSION && CONFIG.backendUrl) callServer("markPaid", { id: v.id, method: method });
    setPayModal(null);
    setRerender((x) => !x);
  };
  /* Square seam: ask the server for a hosted checkout link for this invoice.
     The server's squareCheckout action (Square access token + location id in
     Apps Script Script Properties, never in this public code) creates the
     order and returns { url }; until Square is configured the button opens
     the modal with a notice instead */
  const requestSquareLink = async (v) => {
    const res = await callServer("squareCheckout", { id: v.id, client: v.client, amount: v.amount });
    if (res && res.url) {
      v.payLink = res.url;
      logActivity("System", "squareCheckout", "Online payment link created for invoice #" + v.id);
      setRerender((x) => !x);
    } else {
      setPayModal({ invoice: v, method: "Cash", date: "", notice: "Online payment is not wired yet. The server needs the Square keys (Matt creates the Square account; the access token and location id go into Apps Script Script Properties as SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID). Cash, check, and card payments can be recorded now." });
    }
  };
  /* forces a re-render when a live record is mutated in place (e.g. marking an invoice paid) */
  const [, setRerender] = useState(false);
  /* clients: editable local copy, add-client form state, and the new/recurring lookup.
     Declared BEFORE the persistence effects below: the autosave effect's
     dependency list reads this variable during render, so a later declaration
     would throw "Cannot access 'clients' before initialization" (the white-screen
     bug fixed Dec 15 2026) */
  const [clients, setClients] = useState(() => { const st = loadStore(); return st.clients || DEMO_DATA.clients; });
  const [newClient, setNewClient] = useState(null);
  /* local persistence: restore invoices/requests once, then save all console
     records on every change so a page refresh no longer loses them */
  const storeLoaded = React.useRef(false);
  React.useEffect(() => {
    if (storeLoaded.current) return;
    storeLoaded.current = true;
    const st = loadStore();
    if (Array.isArray(st.invoices) && st.invoices.length) { liveInvoices.length = 0; st.invoices.forEach((v) => liveInvoices.push(v)); }
    if (Array.isArray(st.requests) && st.requests.length) { liveRequests.length = 0; st.requests.forEach((v) => liveRequests.push(v)); }
    setRerender((x) => !x);
  }, []);
  React.useEffect(() => {
    saveStore({ employees, clients, contracts, policies, licenses, inventory, expenses, crewHours, invoices: liveInvoices, requests: liveRequests });
  }, [employees, clients, contracts, policies, licenses, inventory, expenses, crewHours]);
  /* client file modal: full history pulled live from the console data */
  const [clientFile, setClientFile] = useState(null);
  /* client status from the client database: anyone with 2026 jobs is recurring */
  const clientMeta = (name) => {
    const c = clients.find((x) => x.name === name);
    if (!c) return { tag: "New", cls: "bg-blue-100 text-blue-700", last: null, note: null };
    return { tag: c.visits2026 > 0 ? "Recurring" : "New", cls: c.visits2026 > 0 ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700", last: c.last || null, note: c.notes || null };
  };
  /* small inline badge + link to the client's last completed work + owner note marker */
  const ClientTag = ({ name }) => {
    const m = clientMeta(name);
    return (
      <span className="inline-flex items-center gap-2">
        <span className={"px-2 py-0.5 rounded-full text-[10px] font-bold " + m.cls}>{m.tag}</span>
        {m.note && (
          <span title={m.note}
            className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-yellow-100 text-yellow-700 cursor-help">
            &#9997; note
          </span>
        )}
        {m.last && (
          <button onClick={() => go && go("filled invoices")}
            className="text-[10px] text-blue-600 underline hover:text-blue-800 truncate max-w-[180px]">
            Last: {m.last}
          </button>
        )}
      </span>
    );
  };
  const invMatches = React.useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    if (!q) return inventory;
    return inventory.filter((it) => it.item.toLowerCase().includes(q) || it.category.toLowerCase().includes(q));
  }, [inventory, invSearch]);
  const [histGran, setHistGran] = useState("By week"); // scatter granularity: by job / by day / by week
  /* single light-blue palette for the historical chart */
  const HIST_BLUE = "#60a5fa";
  const histSeries = React.useMemo(() => {
    /* one year of example data; week view uses the daily example week */
    const rows = histX === "Week"
      ? DEMO_DATA.week.map((w) => ({ label: w.day, revenue: w.revenue, expenses: w.expenses, profit: w.revenue - w.expenses, jobs: w.jobs }))
      : DEMO_DATA.year.map((m) => ({ label: m.month, revenue: m.revenue, expenses: m.expenses, profit: m.revenue - m.expenses, jobs: m.jobs }));
    return rows.map((r) => ({ label: r.label, value: r[histY.toLowerCase()], color: HIST_BLUE }));
  }, [histX, histY]);
  /* scatter data at the chosen granularity; the y value follows the selected data group */
  const scatterData = React.useMemo(() => {
    if (histGran === "By job") {
      /* job-level points: y is the selected metric for that job */
      return DEMO_DATA.jobPoints.map((p) => ({
        label: p.label,
        value: histY === "Revenue" ? p.value : histY === "Expenses" ? p.cost : histY === "Profit" ? p.value - p.cost : 1,
        color: HIST_BLUE,
      }));
    }
    if (histGran === "By day") {
      /* example month of daily figures derived deterministically from the demo year data */
      return Array.from({ length: 28 }, (_, i) => {
        const m = DEMO_DATA.year[Math.floor((i / 28) * 12)];
        const rev = Math.round((m.revenue / 30) * (0.7 + 0.6 * Math.abs(Math.sin(i * 1.3))));
        const exp = Math.round((m.expenses / 30) * (0.85 + 0.3 * Math.abs(Math.cos(i * 0.9))));
        return {
          label: "Day " + (i + 1),
          value: histY === "Revenue" ? rev : histY === "Expenses" ? exp : histY === "Profit" ? rev - exp : m.jobs > 20 ? 2 : 1,
          color: HIST_BLUE,
        };
      });
    }
    return DEMO_DATA.week.map((w) => ({
      label: w.day,
      value: histY === "Revenue" ? w.revenue : histY === "Expenses" ? w.expenses : histY === "Profit" ? w.revenue - w.expenses : w.jobs,
      color: HIST_BLUE,
    }));
  }, [histGran, histY]);
  /* refresh crew vehicle positions every 5 minutes; dots stay put between refreshes.
     replace the tick with the real GPS poll of each crew's vehicle when the backend is wired in */
  const [gpsTick, setGpsTick] = useState(0);
  React.useEffect(() => {
    if (section !== "live") return;
    const id = setInterval(() => setGpsTick((t) => t + 1), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [section]);
  React.useEffect(() => { /* gpsTick re-run marker: positions re-read from the data source here */ }, [gpsTick]);
  /* the console itself no longer carries a second hardcoded passcode gate;
     entry is controlled at the App level through the server's login action
     (the redundant local gate with the public "TEST" string was removed) */
  const d = api("dashboard", {});
  /* ===== STAGE ONE SERVER HYDRATION (Dec 15 2026) =====
     With an active session the console reads the real business data from the
     MJ Data Server: tbq = new quote requests, done = completed jobs (become
     the invoice list), clients = the Clients tab, expensesView = the Expenses
     tab. Server rows JOIN the local ones (server JobIDs are small numbers,
     locally generated invoices use 3000+ ids, so there are no collisions);
     duplicate requests are deduped by client name. */
  const TAX_RATE = 0.09875; // St. Paul sales tax, same as the server's jobTotals
  const [srv, setSrv] = useState(null);
  React.useEffect(() => {
    if (!SESSION || !CONFIG.backendUrl) return;
    let alive = true;
    Promise.all([callServer("tbq", {}), callServer("done", {}), callServer("clients", {}), callServer("expensesView", {}), callServer("records", {}), callServer("tbc", {}), callServer("truckPings", {}), callServer("payroll", {}), callServer("adStats", {})])
      .then(([reqs, jobs, cls, exps, recs, tbc, trucks, pay, ads]) => { if (alive) setSrv({ reqs: reqs || [], jobs: jobs || [], clients: cls || [], expenses: exps || [], recs: recs || null, tbc: tbc || [], trucks: trucks || [], pay: pay || null, ads: ads || null }); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  const fmtDay = (v) => { const dte = v ? new Date(v) : null; return dte && !isNaN(dte) ? dte.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : String(v || ""); };
  const serverRequests = (srv ? srv.reqs : []).map((r, i) => ({
    id: r.JobID || 2000 + i, client: r.Name, service: String(r.Services || "").split(", ").filter(Boolean).join(", "),
    note: r.Details || "", when: fmtDay(r.Timestamp), property: r.Address || "no address given",
    timeline: r.WantedBy || "flexible", budget: r.Urgency || "not specified",
    contact: [r.Phone, r.Email].filter(Boolean).join(" \u00b7 ") || "no contact info",
    ts: r.Timestamp, name: r.Name, server: true }));
  const serverInvoices = (srv ? srv.jobs : []).map((j) => {
    const total = (Number(j.laborEst) || 0) + (Number(j.actualMaterials) || Number(j.materialsEst) || 0) + (Number(j.actualGas) || Number(j.gasEst) || 0);
    const tax = j.taxExempt ? 0 : Math.round(total * TAX_RATE * 100) / 100;
    return { id: j.id, client: j.client, services: (j.services || []).join(", "), amount: Math.round((total + tax) * 100) / 100,
      status: j.paidDate ? "Paid" : "Unpaid", method: j.paidMethod || "", paidOn: j.paidDate ? fmtDay(j.paidDate) : "",
      due: j.completedDate ? fmtDay(j.completedDate) : "", server: true };
  });
  const reqList = serverRequests.concat(d.requests.filter((r) => !serverRequests.some((s) => s.client && r.client === s.client)));
  const invList = serverInvoices.concat(d.invoices);
  /* server clients + expenses hydrate the editable lists once, keeping any
     purely local rows; sheet rows are recognizable by their serverId */
  React.useEffect(() => {
    if (!srv || !srv.clients.length) return;
    setClients((list) => srv.clients.map((c) => ({ name: c.Name, phone: c.Phone, email: c.Email, address: c.Address, status: c.Status || "One Time", source: c.Source || "", optin: !!c.optin, notes: c.Notes || "", last: null, visits2026: 0 })).concat(list.filter((x) => !srv.clients.some((c) => c.Name === x.name))));
    // eslint-disable-next-line
  }, [srv]);
  React.useEffect(() => {
    if (!srv || !srv.expenses.length) return;
    setExpenses((list) => srv.expenses.map((e) => ({ date: fmtDay(e.Date), vendor: e.Vendor || "", category: e.Category || "Other", amount: Number(e.Amount) || 0, description: e.Description || "", method: e.Method || "", pic: null, serverId: e.ID })).concat(list.filter((x) => !x.serverId)));
    // eslint-disable-next-line
  }, [srv]);
  /* v4 record hydration: the server's Contracts/Policies/Licenses/Inventory
     tabs join the local lists once; rows only in the browser are kept */
  React.useEffect(() => {
    const recs = srv && srv.recs;
    if (!recs) return;
    if (recs.contracts && recs.contracts.length) setContracts((list) => recs.contracts.concat(list.filter((x) => !recs.contracts.some((c) => c.name === x.name))));
    if (recs.policies && recs.policies.length) setPolicies((list) => recs.policies.concat(list.filter((x) => !recs.policies.some((c) => c.name === x.name))));
    if (recs.licenses && recs.licenses.length) setLicenses((list) => recs.licenses.concat(list.filter((x) => !recs.licenses.some((c) => c.name === x.name))));
    if (recs.inventory && recs.inventory.length) setInventory((list) => recs.inventory.concat(list.filter((x) => !recs.inventory.some((c) => c.item === x.item))));
    /* v5: employees come from the Crew tab (console shape); browser-only rows kept */
    if (recs.employees && recs.employees.length) setEmployees((list) => recs.employees.concat(list.filter((x) => !recs.employees.some((c) => c.name === x.name))));
    // eslint-disable-next-line
  }, [srv]);
  /* v5: truck pings from the server's Trucks tab repopulate the map's
     live-trucks layer, so crew check-ins persist across sessions */
  React.useEffect(() => {
    if (!srv || !srv.trucks || !srv.trucks.length) return;
    srv.trucks.forEach((t) => { if (!liveTrucks.some((x) => x.vehicle === t.vehicle)) liveTrucks.push({ ...t, when: t.when || "earlier" }); });
    setRerender((x) => !x);
    // eslint-disable-next-line
  }, [srv]);
  const kpi = [
    { label: "Revenue (YTD)", value: "$" + d.year.reduce((s, m) => s + m.revenue, 0).toLocaleString() },
    { label: "Jobs completed", value: String(d.year.reduce((s, m) => s + m.jobs, 0)) },
    { label: "Pending invoices", value: String(invList.filter((v) => v.status === "Unpaid" || v.status === "Overdue").length) },
    { label: "Unpaid invoices", value: "$" + invList.filter((v) => v.status === "Unpaid" || v.status === "Overdue").reduce((s, v) => s + v.amount, 0).toLocaleString() },
  ];
  const statusColor = { New: "bg-blue-100 text-blue-700", Quoted: "bg-yellow-100 text-yellow-700", Scheduled: "bg-purple-100 text-purple-700", Completed: "bg-green-100 text-green-700" };
  const max = Math.max(1, ...d.year.map((m) => m.revenue));
  return (
    <div>
      <h1 className="text-3xl font-bold mb-1" style={{ color: "#0f3520" }}>{section === "dashboard" ? "Owner dashboard" : section.charAt(0).toUpperCase() + section.slice(1)}</h1>
      <p className="text-gray-400 mb-6 text-sm">live data</p>
      {section === "calendar" && (
        <div>
          {/* day / week / month / year view toggle */}
          <div className="flex gap-2 mb-4">
            {["day", "week", "month", "year"].map((v) => (
              <button key={v} onClick={() => setCalView(v)}
                className={"px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-150 " + (calView === v ? "text-white shadow-md" : "text-gray-600 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5")}
                style={calView === v ? { background: CONFIG.accent } : {}}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          {calView === "year" ? (
            /* year: twelve mini month grids with job dots */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 12 }, (_, mi) => (
                <div key={mi} className={"p-4 " + glass}>
                  <div className="font-bold text-sm mb-2">{MONTH_NAMES[mi]} 2026</div>
                  <MonthGrid year={2026} monthIndex={mi} events={d.events.filter((e) => MONTH_ABBR[e.month] === mi)} mini />
                </div>
              ))}
            </div>
          ) : calView === "day" ? (
            /* day: hour-by-hour column, 8am to 6pm */
            <div className={"p-5 " + glass}>
              <div className="font-bold mb-3">{(d.events[0] || { month: "Dec", day: new Date().getDate() }).month} {(d.events[0] || { month: "Dec", day: new Date().getDate() }).day}, 2026</div>
              {Array.from({ length: 11 }, (_, h) => {
                const hour = h + 8;
                const label = (hour > 12 ? hour - 12 : hour) + ":00" + (hour >= 12 ? "pm" : "am");
                const dayJobs = (d.events[0] ? d.events[0].jobs : []).filter((j) => j.time.startsWith(String(hour > 12 ? hour - 12 : hour)));
                return (
                  <div key={h} className="flex gap-4 text-sm py-2 border-b border-gray-200/60 last:border-0 min-h-[40px]">
                    <span className="text-gray-400 w-20 shrink-0">{label}</span>
                    <div className="flex flex-wrap gap-2">
                      {dayJobs.map((j, i) => (
                        <span key={i} className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded-full text-xs font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5 hover:scale-105 inline-block cursor-pointer" style={{ background: CONFIG.accent }}>{j.client} &middot; {j.service}</span>
                          <ClientTag name={j.client} />
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : calView === "week" ? (
            /* week: seven-day column grid */
            <div className={"p-4 " + glass}>
              <div className="grid grid-cols-7 gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                  <div key={wd} className="text-center text-xs font-bold text-gray-400 pb-2">{wd}</div>
                ))}
                {Array.from({ length: 7 }, (_, ci) => {
                  const dayJobs = d.events.filter((e) => new Date(2026, 11, e.day).getDay() === ci);
                  return (
                    <div key={ci} className="rounded-lg bg-black/[0.03] min-h-[120px] p-2 space-y-1">
                      {dayJobs.length === 0 && <div className="text-xs text-gray-300 text-center pt-4">&ndash;</div>}
                      {dayJobs.map((e) => e.jobs.map((j, i) => (
                        <div key={i} className="text-[10px] leading-tight bg-white rounded px-1.5 py-1 border border-black/5 transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
                          <div className="font-bold">{e.month} {e.day} &middot; {j.time}</div>
                          <div className="text-gray-500">{j.client} &mdash; {j.service}</div>
                          <div className="mt-1"><ClientTag name={j.client} /></div>
                        </div>
                      )))}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* month: full calendar grid */
            <div className={"p-5 " + glass}>
              <div className="font-bold mb-3">December 2026</div>
              <MonthGrid year={2026} monthIndex={11} events={d.events.filter((e) => MONTH_ABBR[e.month] === 11)} />
            </div>
          )}
        </div>
      )}
      {section === "scheduled jobs" && (() => {
        /* live scheduled jobs straight from the server's Scheduled tab (tbc):
           everything quoted and booked but not yet completed. Lost/declined
           quotes leave the pipeline and move to the lost panel below */
        const jobs = (srv && srv.tbc) || [];
        const isLost = (j) => j.quoteStatus === "Lost" || j.quoteStatus === "Declined";
        const isOut = (j) => isLost(j) || j.quoteStatus === "Cancelled";
        const toRow = (j) => {
          const total = (Number(j.laborEst) || 0) + (Number(j.materialsEst) || 0) + (Number(j.gasEst) || 0);
          const tax = j.taxExempt ? 0 : Math.round(total * TAX_RATE * 100) / 100;
          return { id: j.id, client: j.client, services: (j.services || []).join(", "), date: j.scheduleDate || "",
            crew: (j.crew || []).join(", ") || "\u2013", crewList: j.crew || [], quote: j.quoteStatus || "\u2013",
            total: total + tax, recurring: j.recurring || "" };
        };
        const rowsOut = jobs.filter((j) => !isOut(j)).map(toRow);
        const lostRows = jobs.filter(isOut).map(toRow);
        /* success rate: of the quotes that reached a decision (accepted vs
           lost/declined), the share accepted. Completed jobs count as won
           (they left the Scheduled tab by being finished), jobs booked
           directly from the console ("Not sent") and quotes still awaiting
           a reply are excluded. Cancelled jobs count as neither won nor lost */
        const won = jobs.filter((j) => j.quoteStatus === "Accepted").length + ((srv && srv.done) || []).length;
        const lost = jobs.filter(isLost).length;
        const cancelled = jobs.filter((j) => j.quoteStatus === "Cancelled").length;
        const decided = won + lost;
        const successRate = decided ? Math.round((won / decided) * 100) + "%" : "\u2013";
        /* shared writer for the per-row status buttons: calls the tokened
           action, updates srv.tbc locally, and logs the activity */
        const setStatus = async (r, action, status, why) => {
          if (SESSION && CONFIG.backendUrl) {
            const res = await callServer(action, action === "setSchedule" ? { jobId: r.id, scheduleDate: r.date } : { id: r.id });
            if (res && res.ok) {
              setSrv((s) => ({ ...s, tbc: (s.tbc || []).map((j) => (j.id === r.id ? (status ? { ...j, quoteStatus: status } : { ...j, scheduleDate: r.date }) : j)) }));
              logActivity("Owner", action, "Job #" + r.id + " (" + r.client + ") " + why);
            } else {
              logActivity("System", action, "Could not save: " + ((res && res.error) || "no response"));
            }
          }
        };
        const markLost = (r, undo) => setStatus(r, undo ? "unmarkLost" : "markLost", undo ? "Sent" : "Lost", undo ? "reopened in the pipeline" : "marked lost — client turned the quote down");
        const cancelJob = (r, undo) => setStatus(r, undo ? "unmarkLost" : "cancelJob", undo ? "Sent" : "Cancelled", undo ? "reopened after cancellation" : "cancelled by the client");
        const reopenJob = (r) => setStatus(r, "unmarkLost", "Sent", "reopened in the pipeline");
        const saveSchedule = (r) => setStatus(r, "setSchedule", null, "rescheduled to " + (r.date || "(no date)"));
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Scheduled jobs", value: String(rowsOut.length) },
                { label: "Accepted quotes", value: String(rowsOut.filter((r) => r.quote === "Accepted").length) },
                { label: "Awaiting response", value: String(rowsOut.filter((r) => r.quote === "Sent").length) },
                { label: "Booked value", value: "$" + rowsOut.reduce((s, r) => s + r.total, 0).toLocaleString() },
                { label: "Lost quotes", value: String(lost) },
                { label: "Cancelled", value: String(cancelled) },
                { label: "Success rate", value: successRate },
                { label: "Lost value", value: "$" + lostRows.reduce((s, r) => s + r.total, 0).toLocaleString() },
              ].map((k) => (
                <div key={k.label} className={"p-4 " + glass}>
                  <div className="text-gray-500 text-sm">{k.label}</div>
                  <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
                </div>
              ))}
            </div>
            <DataTable lift head={["Job", "Client", "Services", "Date", "Crew", "Quote status", "Total", "Recurring", "Actions"]}
              data={rowsOut.map((r) => ["#" + r.id, r.client, r.services, r.date || "\u2013", r.crew, r.quote,
                "$" + r.total.toLocaleString(), r.recurring || "\u2013",
                <span key={"ac" + r.id} className="flex items-center gap-1 whitespace-nowrap">
                  <button key={"ce" + r.id} onClick={() => setCrewAssign({ job: r, crew: r.crewList.slice() })}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                    style={{ background: CONFIG.accent }}>
                    {r.crewList.length ? "Edit crew" : "Assign crew"}
                  </button>
                  {/* v6: client turned the quote down — mark it lost; it leaves the
                      pipeline (row stays in the sheet, calendar event gets the ❌) */}
                  <button key={"ml" + r.id} onClick={() => markLost(r, false)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white bg-red-500 hover:bg-red-600 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
                    Mark lost
                  </button>
                  {/* v6: reschedule — new date modal; the calendar event moves too */}
                  <button key={"rs" + r.id} onClick={() => setReschedule({ job: r, date: r.date || "" })}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white bg-gray-500 hover:bg-gray-600 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
                    Reschedule
                  </button>
                  {/* v6: client cancels — row kept, calendar gets the ❌, not a lost quote */}
                  <button key={"cx" + r.id} onClick={() => cancelJob(r, false)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-gray-700 bg-black/10 hover:bg-black/20 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
                    Cancel
                  </button>
                </span>])} />
            <p className="text-xs text-gray-400">Live from the Scheduled tab; completed jobs move to the invoice lists automatically. Crew changes save to the sheet and update the Google Calendar event.</p>
            {/* v6: assign-crew modal — checkboxes of active employees; saving calls the
                tokened setCrew action, which rewrites the job's Crew column and re-syncs
                the calendar event */}
            {crewAssign && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setCrewAssign(null)}>
                <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="font-bold">Assign crew</div>
                      <div className="text-xs text-gray-400">Job #{crewAssign.job.id} &middot; {crewAssign.job.client} &middot; {crewAssign.job.date || "no date"}</div>
                    </div>
                    <button onClick={() => setCrewAssign(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {employees.filter((e) => (e.status || "Active") === "Active").map((e) => (
                      <label key={e.name} className="flex items-center gap-2 text-sm text-gray-700 bg-black/[0.03] rounded-lg px-2 py-1.5 cursor-pointer hover:bg-[#d9f0dd] transition-colors duration-150">
                        <input type="checkbox" checked={crewAssign.crew.indexOf(e.name) > -1}
                          onChange={(ev) => setCrewAssign((c) => ({ ...c, crew: ev.target.checked ? c.crew.concat(e.name) : c.crew.filter((n) => n !== e.name) }))} />
                        {e.name}
                      </label>
                    ))}
                  </div>
                  <div className="flex justify-end pt-2 gap-2">
                    <button onClick={() => setCrewAssign(null)}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Cancel</button>
                    <button
                      onClick={async () => {
                        if (SESSION && CONFIG.backendUrl) {
                          const res = await callServer("setCrew", { jobId: crewAssign.job.id, crew: crewAssign.crew });
                          if (res && res.ok) {
                            setSrv((s) => ({ ...s, tbc: (s.tbc || []).map((j) => (j.id === crewAssign.job.id ? { ...j, crew: crewAssign.crew } : j)) }));
                            logActivity("Owner", "setCrew", "Job #" + crewAssign.job.id + " crew set to " + (crewAssign.crew.join(", ") || "none"));
                          } else {
                            logActivity("System", "setCrew", "Crew could not be saved: " + ((res && res.error) || "no response"));
                          }
                        }
                        setCrewAssign(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      Save crew
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* v6: reschedule modal — new date only; crew, quote, and everything
                else stay attached, and the Google Calendar event moves with it */}
            {reschedule && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setReschedule(null)}>
                <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="font-bold">Reschedule job</div>
                      <div className="text-xs text-gray-400">Job #{reschedule.job.id} &middot; {reschedule.job.client} &middot; currently {reschedule.job.date || "undated"}</div>
                    </div>
                    <button onClick={() => setReschedule(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">New job date</div>
                    <input type="date" value={reschedule.date} onChange={(e) => setReschedule((m) => ({ ...m, date: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    <div className="text-xs text-gray-500 mt-1">The calendar event moves to the new day automatically.</div>
                  </div>
                  <div className="flex justify-end pt-4 gap-2">
                    <button onClick={() => setReschedule(null)}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Cancel</button>
                    <button
                      onClick={() => { if (reschedule.date) { saveSchedule(reschedule); setReschedule(null); } }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      Save new date
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* v6: lost quotes — kept for the success rate, out of the pipeline.
                Reopen puts the row back as "Sent" (awaiting response) */}
            {lostRows.length > 0 && (
              <div className={"p-4 " + glass}>
                <div className="flex justify-between items-baseline mb-2">
                  <div className="font-bold text-sm">Lost &amp; cancelled ({lostRows.length})</div>
                  <div className="text-xs text-gray-400">Kept for the records and the success rate; not part of the booked pipeline</div>
                </div>
                <DataTable lift head={["Job", "Client", "Services", "Date", "Quote status", "Value", "Actions"]}
                  data={lostRows.map((r) => ["#" + r.id, r.client, r.services, r.date || "\u2013", r.quote,
                    "$" + r.total.toLocaleString(),
                    <button key={"ro" + r.id} onClick={() => reopenJob(r)}
                      className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      Reopen
                    </button>])} />
              </div>
            )}
          </div>
        );
      })()}
      {section === "quote requests" && (
        <div className="space-y-4">
          {reqList.map((r) => (
            <div key={r.id} className={"p-5 " + glass}>
              <div className="flex justify-between items-baseline">
                <span className="font-bold">#{r.id} &middot; {r.client}</span>
                <span className="text-xs text-gray-400">{r.when}</span>
              </div>
              <div className="text-sm font-semibold text-gray-700 mt-1">{r.service}</div>
              <div className="mt-1"><ClientTag name={r.client} /></div>
              <p className="text-sm text-gray-500 mt-1">{r.note}</p>
              {/* full info from the quote request; fields will be expanded later */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-3 text-sm">
                <div><span className="text-gray-400">Property: </span><span className="text-gray-600">{r.property}</span></div>
                <div><span className="text-gray-400">Timeline: </span><span className="text-gray-600">{r.timeline}</span></div>
                <div><span className="text-gray-400">Budget: </span><span className="text-gray-600">{r.budget}</span></div>
                <div><span className="text-gray-400">Contact: </span><span className="text-gray-600">{r.contact}</span></div>
              </div>
              {/* generating the invoice removes the request: it now lives in the invoices list */}
              <div className="mt-4">
                <button onClick={() => setFillQuote({ req: r, materials: 0, labor: 0, retainer: 0, scheduled: "", crew: [] })}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: CONFIG.accent }}>
                  Generate invoice
                </button>
              </div>
            </div>
          ))}
          {/* fill-quote form: the quoted total becomes a quote and an invoice is auto-generated */}
          {fillQuote && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setFillQuote(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <div className="font-bold">Generate invoice</div>
                    <div className="text-xs text-gray-400">{fillQuote.req.client} &middot; {fillQuote.req.service}</div>
                  </div>
                  <button onClick={() => setFillQuote(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  {/* cost breakdown: materials, labor, retainer; total is computed live */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Est. materials ($)</div>
                      <input type="number" min="0" step="0.01" value={fillQuote.materials}
                        onChange={(e) => setFillQuote((f) => ({ ...f, materials: Math.max(0, Number(e.target.value) || 0) }))}
                        className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Labor ($)</div>
                      <input type="number" min="0" step="0.01" value={fillQuote.labor}
                        onChange={(e) => setFillQuote((f) => ({ ...f, labor: Math.max(0, Number(e.target.value) || 0) }))}
                        className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Retainer fee ($)</div>
                    <input type="number" min="0" step="0.01" value={fillQuote.retainer}
                      onChange={(e) => setFillQuote((f) => ({ ...f, retainer: Math.max(0, Number(e.target.value) || 0) }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div className="rounded-lg bg-[#f0f7f1] p-3 text-sm space-y-1">
                    <div className="flex justify-between text-gray-500"><span>Materials</span><span>${fillQuote.materials.toLocaleString()}</span></div>
                    <div className="flex justify-between text-gray-500"><span>Labor</span><span>${fillQuote.labor.toLocaleString()}</span></div>
                    <div className="flex justify-between text-gray-500"><span>Retainer</span><span>${fillQuote.retainer.toLocaleString()}</span></div>
                    <div className="flex justify-between font-bold pt-1 border-t border-black/10" style={{ color: CONFIG.primary }}>
                      <span>Total cost</span><span>${(fillQuote.materials + fillQuote.labor + fillQuote.retainer).toLocaleString()}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Scheduled job date</div>
                    <input type="date" value={fillQuote.scheduled} onChange={(e) => setFillQuote((f) => ({ ...f, scheduled: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    <div className="text-xs text-gray-500 mt-1">
                      Invoice due <span className="font-semibold" style={{ color: CONFIG.primary }}>{dueBeforeJob(fillQuote.scheduled)}</span> (day before the job)
                    </div>
                  </div>
                  {/* v6: assign crew while generating the invoice; the list is saved to
                      the job's Crew column and shows on the Google Calendar event */}
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Assign crew</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {employees.filter((e) => (e.status || "Active") === "Active").map((e) => (
                        <label key={e.name} className="flex items-center gap-2 text-sm text-gray-700 bg-black/[0.03] rounded-lg px-2 py-1.5 cursor-pointer hover:bg-[#d9f0dd] transition-colors duration-150">
                          <input type="checkbox" checked={fillQuote.crew.indexOf(e.name) > -1}
                            onChange={(ev) => setFillQuote((f) => ({ ...f, crew: ev.target.checked ? f.crew.concat(e.name) : f.crew.filter((n) => n !== e.name) }))} />
                          {e.name}
                        </label>
                      ))}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">{fillQuote.crew.length ? "Crew: " + fillQuote.crew.join(", ") : "No crew assigned yet; you can assign later from Scheduled jobs."}</div>
                  </div>
                  <div className="flex justify-end pt-2 gap-2">
                    <button onClick={() => setFillQuote(null)}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Cancel</button>
                    <button
                      onClick={async () => {
                        const req = fillQuote.req;
                        const total = fillQuote.materials + fillQuote.labor + fillQuote.retainer;
                        let invoiceId = 3000 + liveInvoices.length + 1;
                        /* v6: a server request (from the Requests sheet) becomes a real
                           Scheduled row via the tokened quoteJob action — the sheet gets the
                           quote breakdown and the crew assignment, and the server creates
                           the Google Calendar event (calSync). The retainer rides in the
                           gas field so the server total matches the invoice total. */
                        let serverJob = false;
                        if (req.server && SESSION && CONFIG.backendUrl && req.ts) {
                          const res = await callServer("quoteJob", {
                            ts: new Date(req.ts).getTime(), name: req.name,
                            labor: fillQuote.labor, materials: fillQuote.materials, gas: fillQuote.retainer,
                            scheduleDate: fillQuote.scheduled || "", taxExempt: false, sendQuote: false,
                            crew: fillQuote.crew,
                          });
                          if (res && res.ok && res.id) {
                            invoiceId = res.id; serverJob = true;
                            logActivity("System", "quoteJob", "Server job #" + res.id + " created in the Scheduled tab" + (fillQuote.crew.length ? " with crew " + fillQuote.crew.join(", ") : "") + "; calendar event synced");
                          } else {
                            logActivity("System", "quoteJob", "Server job could not be created: " + ((res && res.error) || "no response"));
                          }
                        }
                        /* the request is removed: the invoice now carries it.
                           A server request was already marked Quoted by quoteJob,
                           so only browser-only requests need nothing further */
                        const idx = liveRequests.indexOf(req);
                        if (idx > -1) liveRequests.splice(idx, 1);
                        if (!serverJob) addJobToCalendar(req.client, req.service, fillQuote.scheduled);
                        liveInvoices.unshift({
                          id: invoiceId, client: req.client, amount: total, due: dueBeforeJob(fillQuote.scheduled), status: "Unpaid",
                          materials: fillQuote.materials, labor: fillQuote.labor, retainer: fillQuote.retainer,
                          service: req.service,
                        });
                        logActivity("Owner", "generateInvoice", "Invoice #" + invoiceId + " for " + req.client + " \u2014 $" + total.toLocaleString() + " (M $" + fillQuote.materials.toLocaleString() + " / L $" + fillQuote.labor.toLocaleString() + " / R $" + fillQuote.retainer.toLocaleString() + ")");
                        /* record the invoice and push it out: the Slack integration
                           registers the filled invoice and relays it to the website.
                           SEAM: replace the queued entry with the real Slack webhook /
                           Apps Script call when the backend is wired up. */
                        syncQueue.push({
                          kind: "invoice", id: invoiceId, client: req.client, amount: total,
                          materials: fillQuote.materials, labor: fillQuote.labor, retainer: fillQuote.retainer,
                          due: dueBeforeJob(fillQuote.scheduled), when: "just now",
                        });
                        logActivity("System", "notifySlack", "Invoice #" + invoiceId + " queued for website sync");
                        setFillQuote(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      Generate invoice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "pending invoices" && (
        <DataTable lift head={["Invoice", "Client", "Client status", "Amount", "Breakdown", "Due", "Status", "Payment", "Document"]}
          data={invList.filter((v) => v.status === "Unpaid" || v.status === "Overdue").map((v) => [<span key="i">#{v.id}</span>, v.client, <ClientTag key="ct" name={v.client} />, "$" + v.amount.toLocaleString(),
            v.materials !== undefined ? <span key="b" className="text-[11px] text-gray-500 whitespace-nowrap">M ${v.materials.toLocaleString()} &middot; L ${v.labor.toLocaleString()} &middot; R ${v.retainer.toLocaleString()}</span> : <span key="b">&ndash;</span>,
            v.due,
            <span key="s" className={"px-2 py-1 rounded-full text-xs font-semibold " + (v.status === "Paid" ? "bg-green-100 text-green-700" : v.status === "Unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700")}>{v.status}</span>,
            <span key="p" className="flex items-center gap-1 whitespace-nowrap">
              <button key="m" onClick={() => setPayModal({ invoice: v, method: "Cash", date: "" })}
                className="text-xs font-bold px-2 py-1 rounded-md bg-green-600 text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
                Record payment
              </button>
              {v.payLink
                ? <a key="l" href={v.payLink} target="_blank" rel="noopener noreferrer"
                    className="text-xs font-bold px-2 py-1 rounded-md text-white" style={{ background: "#2e7d32" }}>
                    Square link
                  </a>
                : <button key="l" onClick={() => requestSquareLink(v)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5" style={{ background: "#2e7d32" }}>
                    Square
                  </button>}
            </span>,
            <button key="d" onClick={() => downloadInvoicePdf(v, CONFIG)}
              className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              PDF
            </button>])} />
      )}
      {section === "invoices" && (
        <DataTable lift head={["Invoice", "Client", "Amount", "Breakdown", "Due", "Status", "Payment", "Document"]}
          data={invList.map((v) => [<span key="i">#{v.id}</span>, v.client, "$" + v.amount.toLocaleString(),
            v.materials !== undefined
              ? <span key="b" className="text-[11px] text-gray-500 whitespace-nowrap">M ${v.materials.toLocaleString()} &middot; L ${v.labor.toLocaleString()} &middot; R ${v.retainer.toLocaleString()}</span>
              : <span key="b" className="text-gray-300">&ndash;</span>, v.due,
            <span key="s" className={"px-2 py-1 rounded-full text-xs font-semibold " + (v.status === "Paid" ? "bg-green-100 text-green-700" : v.status === "Unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700")}>{v.status}</span>,
            v.status !== "Paid"
              ? <span key="p" className="flex items-center gap-1 whitespace-nowrap">
                  <button key="m" onClick={() => setPayModal({ invoice: v, method: "Cash", date: "" })}
                    className="text-xs font-bold px-2 py-1 rounded-md bg-green-600 text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
                    Record payment
                  </button>
                  {v.payLink
                    ? <a key="l" href={v.payLink} target="_blank" rel="noopener noreferrer"
                        className="text-xs font-bold px-2 py-1 rounded-md text-white" style={{ background: "#2e7d32" }}>
                        Square link
                      </a>
                    : <button key="l" onClick={() => requestSquareLink(v)}
                        className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5" style={{ background: "#2e7d32" }}>
                        Square
                      </button>}
                </span>
              : <span key="p" className="text-xs text-gray-600 whitespace-nowrap">{v.method || "Paid"}{v.paidOn ? " \u00b7 " + v.paidOn : ""}</span>,
            <button key="d" onClick={() => downloadInvoicePdf(v, CONFIG)}
              className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              PDF
            </button>])} />
      )}
            {section === "ads" && (() => {
        /* v7 ad telemetry: Visits + Requests aggregates from the server's
           adStats action - which referrer, source, and campaign produces leads */
        const a = (srv && srv.ads) || null;
        const kpi = (label, val) => (
          <div key={label} className={"p-4 " + glass}>
            <div className="text-gray-500 text-sm">{label}</div>
            <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{val}</div>
          </div>
        );
        const table = (title, rows2) => rows2 && rows2.length > 0 ? (
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">{title}</div>
            <DataTable lift head={["Source", "Count"]} data={rows2.map((r) => [r[0], r[1]])} />
          </div>
        ) : null;
        const conv = a && a.total > 0 ? Math.round((a.quotes / a.total) * 1000) / 10 : 0;
        const maxDay = a && a.byDay && a.byDay.length ? Math.max.apply(null, a.byDay.map((d2) => d2[1])) : 0;
        return (
          <div className="space-y-4">
            {!a && <div className="text-sm text-gray-500">Ad statistics load from the server after login.</div>}
            {a && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {kpi("Total visits", a.total.toLocaleString())}
                  {kpi("Unique sessions", a.sessions.toLocaleString())}
                  {kpi("Last 30 days", a.last30.toLocaleString())}
                  {kpi("Quote requests", a.quotes.toLocaleString())}
                </div>
                {a.byDay && a.byDay.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Visits, last 14 days</div>
                    <div className="flex items-end gap-1.5 h-32 px-1">
                      {a.byDay.map((d2) => (
                        <div key={d2[0]} className="flex-1 flex flex-col items-center justify-end h-full" title={d2[0] + ": " + d2[1] + " visits"}>
                          <div className="w-full rounded-t" style={{ background: CONFIG.accent, height: Math.max(6, (d2[1] / maxDay) * 100) + "%" }} />
                          <div className="text-[9px] text-gray-400 mt-1">{d2[0].slice(5)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {table("Visits by source", a.bySource)}
                  {table("Quotes by source (conversion " + conv + "%)", a.quotesBySource)}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {table("Visits by campaign", a.byCampaign)}
                  {table("Visits by referrer", a.byReferrer)}
                </div>
                {table("Top pages", a.byPage)}
              </>
            )}
          </div>
        );
      })()}
      {section === "payroll" && (() => {
        /* payroll computed live from logged crew hours x each employee's rate;
           v7: Log hours writes the sheet's HoursLog, Pay writes the Payroll tab */
        const rows = employees.map((e) => {
          const hrs = crewHours.filter((h) => h.who === e.name).reduce((s2, h) => s2 + h.hours, 0);
          return { e, hrs, gross: hrs * e.pay };
        });
        const total = rows.reduce((s2, r) => s2 + r.gross, 0);
        const conJobs = (srv && srv.pay && srv.pay.jobs) || [];
        const paidRows = (srv && srv.pay && srv.pay.paid) || [];
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-gray-500">Current pay period, from logged crew hours</span>
              <span className="text-sm">Total payroll: <span className="font-bold" style={{ color: CONFIG.primary }}>${Math.round(total).toLocaleString()}</span></span>
            </div>
            <div className="flex justify-end">
              <button onClick={() => setHoursForm({ name: "", jobId: "", hours: "", when: "", note: "" })}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                Log hours
              </button>
            </div>
            <DataTable lift head={["Employee", "Role", "Hours logged", "Rate", "Gross pay", "Payslip", "Pay"]}
              data={rows.map((r) => [r.e.name, r.e.role, r.hrs, "$" + r.e.pay + "/hr", "$" + Math.round(r.gross).toLocaleString(),
                <button key="p" onClick={() => downloadPayslipPdf(r.e, r.hrs, r.gross, CONFIG)}
                  className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: CONFIG.accent }}>
                  PDF
                </button>,
                <button key="x" onClick={() => setPayEmp({ name: r.e.name, amount: String(Math.round(r.gross)), checkNo: "" })}
                  className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: CONFIG.primary }}
                  disabled={!(r.gross > 0)}>
                  Pay
                </button>])} />
            <div>
              <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Hours log</div>
              <DataTable lift head={["Date", "Employee", "Job", "Hours", "Owed", "Note", "Remove"]}
                data={crewHours.slice().reverse().map((h) => [h.when || "today", h.who, h.jobId ? "#" + h.jobId : "-", h.hours,
                  h.owed ? "$" + h.owed : "-", h.note || "",
                  <button key="r" onClick={() => { logActivity("Owner", "delHours", h.hours + "h for " + h.who); setCrewHours((list) => list.filter((x) => x !== h)); setRerender((x) => !x); }}
                    className="text-xs font-bold px-2 py-1 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-150">
                    Remove
                  </button>])} />
            </div>
            {paidRows.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Payments recorded on the sheet</div>
                <DataTable lift head={["Paid", "Employee", "Gross", "Check", "Status"]}
                  data={paidRows.slice().reverse().map((py) => [fmtDay(py.PaidDate || py.WeekStart), py.Name, "$" + (Number(py.Gross) || 0).toLocaleString(), py.CheckNo || "-", py.Status || "Paid"])} />
              </div>
            )}
            {conJobs.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Contractor labor by job (50% share basis)</div>
                <DataTable lift head={["Job", "Client", "Labor quoted", "Labor paid", "Completed"]}
                  data={conJobs.map((jb) => ["#" + jb.id, jb.client, "$" + (Number(jb.laborEst) || 0).toLocaleString(), "$" + (Number(jb.laborPaid) || 0).toLocaleString(), jb.completedDate || "-"])} />
              </div>
            )}
          </div>
        );
      })()}
      {section === "expenses" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setNewExpense({ date: "", vendor: "", category: "Materials", amount: "", description: "", method: "Cash", pic: null })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              Add expense
            </button>
          </div>
          <DataTable lift head={["Date", "Vendor", "Category", "Amount", "Receipt pic", "Receipt", "Remove"]}
            data={expenses.map((e) => [e.date, e.vendor, e.category, "$" + e.amount,
              e.pic
                ? <img key="p" src={e.pic} alt="Receipt" className="h-9 w-9 object-cover rounded-md border border-black/10 cursor-pointer transition-all duration-150 hover:scale-150 hover:shadow-md" />
                : <span key="p" className="text-gray-300">&ndash;</span>,
              <button key="r" onClick={() => downloadReceiptPdf(e, CONFIG)}
                className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                PDF
              </button>,
              <button key="x" onClick={() => removeExpense(e)}
                className="text-xs font-bold px-2 py-1 rounded-md text-red-600 border border-red-200 transition-all duration-150 hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5">
                Remove
              </button>])} />
          {newExpense && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewExpense(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">Add expense</div>
                  <button onClick={() => setNewExpense(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Date</div>
                      <input value={newExpense.date} onChange={(e) => setNewExpense((n) => ({ ...n, date: e.target.value }))}
                        placeholder="Today" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Category</div>
                      <select value={newExpense.category} onChange={(e) => setNewExpense((n) => ({ ...n, category: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                        {["Materials", "Fuel / Gas", "Equipment", "Insurance", "Marketing", "Vehicle", "Software", "Other"].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Vendor</div>
                    <input value={newExpense.vendor} onChange={(e) => setNewExpense((n) => ({ ...n, vendor: e.target.value }))}
                      placeholder="e.g. Home Depot" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Amount ($)</div>
                      <input value={newExpense.amount} onChange={(e) => setNewExpense((n) => ({ ...n, amount: e.target.value }))}
                        placeholder="e.g. 84.20" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-500 mb-1">Paid by</div>
                      <select value={newExpense.method} onChange={(e) => setNewExpense((n) => ({ ...n, method: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                        {["Cash", "Check", "Card"].map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Description (optional)</div>
                    <input value={newExpense.description} onChange={(e) => setNewExpense((n) => ({ ...n, description: e.target.value }))}
                      placeholder="What was purchased" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Receipt photo (optional)</div>
                    <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setNewExpense((n) => ({ ...n, pic: r.result })); r.readAsDataURL(f); }}
                      className="text-xs" />
                    {newExpense.pic && <img src={newExpense.pic} alt="Receipt" className="mt-2 max-h-40 rounded-lg border border-black/10" />}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button onClick={submitExpense}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.primary }}>
                      Save expense
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "taxes" && (() => {
        /* tax summary computed live from the actual console data:
           paid invoices, logged expenses, and payroll from crew hours */
        const paidRevenue = invList.filter((v) => v.status === "Paid").reduce((s, v) => s + v.amount, 0);
        const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
        const payroll = Math.round(crewHours.reduce((s, h) => { const e = employees.find((x) => x.name === h.who); return s + h.hours * (e ? e.pay : 0); }, 0));
        const profit = paidRevenue - totalExpenses - payroll;
        const fed = Math.round(profit * 0.15);
        const state = Math.round(profit * 0.068);
        const se = Math.round(profit * 0.0765);
        const owed = fed + state + se;
        const summary = [
          ["Paid revenue (YTD)", paidRevenue],
          ["Materials & supplies (expenses)", -totalExpenses],
          ["Labor (payroll)", -payroll],
          ["Taxable profit", profit],
          ["Federal (est. 15%)", -fed],
          ["MN state (est. 6.8%)", -state],
          ["Self-employment (est. 7.65%)", -se],
          ["Estimated taxes due", -owed],
        ];
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Taxable profit", value: "$" + profit.toLocaleString() },
                { label: "Estimated taxes due", value: "$" + owed.toLocaleString() },
                { label: "Effective rate", value: profit > 0 ? Math.round(owed / profit * 100) + "%" : "\u2013" },
                { label: "Quarterly est. (Q4)", value: "$" + Math.round(owed / 4).toLocaleString() },
              ].map((k) => (
                <div key={k.label} className={"p-4 " + glass}>
                  <div className="text-gray-500 text-sm">{k.label}</div>
                  <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
                </div>
              ))}
            </div>
            <DataTable lift head={["Line item", "Amount"]}
              data={summary.map(([label, amt]) => [label,
                <span key="a" className={(amt < 0 ? "text-red-600" : "text-stone-800") + " font-semibold"}>{amt < 0 ? "\u2212$" + Math.abs(amt).toLocaleString() : "$" + amt.toLocaleString()}</span>])} />
            <div className="flex justify-end">
              <button onClick={() => downloadDocPdf("Tax summary", [
                ["Business", CONFIG.businessName],
                ...summary.map(([label, amt]) => [label, (amt < 0 ? "\u2212$" : "$") + Math.abs(amt).toLocaleString()]),
                ["", ""],
                ["Note", "Estimated figures for planning only; consult your accountant."],
              ], "tax-summary", CONFIG)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                Download tax summary PDF
              </button>
            </div>
            <p className="text-xs text-gray-400">Estimated figures for planning only; consult your accountant before filing.</p>
          </div>
        );
      })()}
      {section === "reports" && (
        <div className="space-y-4">
          {/* year-to-date summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* year-to-date summary: computed from the year data like the
                dashboard KPIs, never hardcoded (demo figures removed Dec 15) */}
            {(() => {
              const ytdRevenue = d.year.reduce((s, m) => s + m.revenue, 0);
              const ytdExpenses = d.year.reduce((s, m) => s + m.expenses, 0);
              return [
                { label: "Revenue (YTD)", value: "$" + ytdRevenue.toLocaleString() },
                { label: "Avg / month", value: "$" + Math.round(ytdRevenue / 12).toLocaleString() },
                { label: "Expenses (YTD)", value: "$" + ytdExpenses.toLocaleString() },
                { label: "Profit (YTD)", value: "$" + Math.round(ytdRevenue - ytdExpenses).toLocaleString() },
              ].map((k) => (
                <div key={k.label} className={"p-4 " + glass}>
                  <div className="text-gray-500 text-sm">{k.label}</div>
                  <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
                </div>
              ));
            })()}
          </div>
          {/* revenue forecast: avg month + pipeline converting at 50% */}
          {(() => {
            const avgMonth = d.year.reduce((s, m) => s + m.revenue, 0) / d.year.length;
            const pipeline = liveQuotes.reduce((s, q) => s + (q.status === "New" || q.status === "Quoted" ? q.total : 0), 0)
              + reqList.length * Math.round(avgMonth * 0.15);
            const projected = Math.round((avgMonth + pipeline * 0.5) / 100) * 100;
            return (
              <div className={"p-5 " + glass + " border-l-4"} style={{ borderColor: CONFIG.accent }}>
                <h2 className="font-bold mb-2">Next-month forecast</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div><div className="text-gray-500">Avg month</div><div className="font-bold">${Math.round(avgMonth).toLocaleString()}</div></div>
                  <div><div className="text-gray-500">Open pipeline</div><div className="font-bold">${Math.round(pipeline).toLocaleString()}</div></div>
                  <div><div className="text-gray-500">Assumed conversion</div><div className="font-bold">50%</div></div>
                  <div><div className="text-gray-500">Projected next month</div><div className="font-bold" style={{ color: CONFIG.primary }}>${projected.toLocaleString()}</div></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">Pipeline = open quotes + a rough estimate from un-quoted requests in the inbox.</p>
              </div>
            );
          })()}
          {/* historical performance: switchable x-axis range and y-axis metric */}
          <div className={"p-5 " + glass}>
            <div className="flex flex-wrap gap-4 items-end mb-4">
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Time range (x-axis)</div>
                <select value={histX} onChange={(e) => setHistX(e.target.value)}
                  className="border border-black/10 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-600 bg-white focus:outline-none focus:border-green-700">
                  {["Week", "Month", "Year", "YTD"].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Data (y-axis)</div>
                <select value={histY} onChange={(e) => setHistY(e.target.value)}
                  className="border border-black/10 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-600 bg-white focus:outline-none focus:border-green-700">
                  {["Revenue", "Expenses", "Profit", "Jobs"].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Chart type</div>
                <select value={histType} onChange={(e) => setHistType(e.target.value)}
                  className="border border-black/10 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-600 bg-white focus:outline-none focus:border-green-700">
                  {["Line", "Scatter", "Bar"].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              {histType === "Scatter" && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">Granularity</div>
                  <select value={histGran} onChange={(e) => setHistGran(e.target.value)}
                    className="border border-black/10 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-600 bg-white focus:outline-none focus:border-green-700">
                    {["By job", "By day", "By week"].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              )}
              <div className="flex gap-4 ml-auto text-xs font-semibold text-gray-500 pb-1"></div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {histType === "Scatter" ? (
                  <ScatterChart margin={{ left: 10, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e0" />
                    <XAxis type="category" dataKey="label" allowDuplicatedCategory={false} tick={{ fontSize: 10, fill: "#9ca3af" }} />
                    <YAxis type="number" dataKey="value" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                    <Tooltip />
                    <Scatter data={scatterData} name={histY} fill={HIST_BLUE}>
                      {scatterData.map((p, i) => <Cell key={i} fill={p.color} />)}
                    </Scatter>
                  </ScatterChart>
                ) : histType === "Bar" ? (
                  <BarChart data={histSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                    <Tooltip />
                    <Bar dataKey="value" name={histY} radius={[4, 4, 0, 0]}>
                      {histSeries.map((p, i) => <Cell key={i} fill={p.color} />)}
                    </Bar>
                  </BarChart>
                ) : (
                  <AreaChart data={histSeries}>
                    <defs>
                      {/* faded light-blue fill for the line chart */}
                      <linearGradient id="histFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={HIST_BLUE} stopOpacity={0.5} />
                        <stop offset="100%" stopColor={HIST_BLUE} stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke={HIST_BLUE} strokeWidth={2.5} fill="url(#histFill)" name={histY}
                      dot={{ r: 4, fill: HIST_BLUE, stroke: "white", strokeWidth: 1.5 }} />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
          {/* fiscal-year projection: actual daily data to date plus projected remainder of the year */}
          <div className={"p-5 " + glass}>
            <h2 className="font-bold mb-1">Fiscal year 2026 projection</h2>
            <p className="text-gray-400 text-xs mb-4">
              solid lines = actuals from {FY_ACTUAL_DAYS} logged work days (historical, fixed); dashed lines = projection for the remainder of the fiscal year, driven only by planned jobs.
            </p>
            {/* the projection cannot be manipulated: it is computed from planned jobs, shown here */}
            <div className="flex flex-wrap gap-2 mb-6">
              {DEMO_DATA.plannedJobs.map((p) => (
                <span key={p.month} className="text-xs font-semibold px-3 py-1 rounded-full bg-[#d9f0dd] text-gray-600">
                  {p.month}: {p.jobs} planned jobs
                </span>
              ))}
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {/* actuals: solid */}
                  <Line type="monotone" dataKey="actualRevenue" stroke={HIST_BLUE} strokeWidth={2.5} dot={false} name="Revenue (actual)" connectNulls />
                  <Line type="monotone" dataKey="actualProfit" stroke={CONFIG.primary} strokeWidth={2.5} dot={false} name="Profit (actual)" connectNulls />
                  {/* projection: dashed, added onto this year's actuals */}
                  <Line type="monotone" dataKey="projRevenue" stroke={HIST_BLUE} strokeWidth={2} strokeDasharray="6 4" dot={false} name="Revenue (projected)" connectNulls />
                  <Line type="monotone" dataKey="projProfit" stroke={CONFIG.primary} strokeWidth={2} strokeDasharray="6 4" dot={false} name="Profit (projected)" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* fiscal-year totals: actuals to date plus the projected remainder */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Actual revenue (to date)", value: "$" + Math.round(fyTotals.actualRevenue).toLocaleString() },
              { label: "Projected remainder", value: "$" + Math.round(fyTotals.projRevenue).toLocaleString() },
              { label: "Full-year revenue", value: "$" + Math.round(fyTotals.actualRevenue + fyTotals.projRevenue).toLocaleString() },
              { label: "Full-year profit", value: "$" + Math.round(fyTotals.actualProfit + fyTotals.projProfit).toLocaleString() },
            ].map((k) => (
              <div key={k.label} className={"p-4 " + glass}>
                <div className="text-gray-500 text-sm">{k.label}</div>
                <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {section === "filled invoices" && (
        <DataTable lift head={["Invoice", "Client", "Client status", "Amount", "Breakdown", "Due", "Status", "Paid via", "Document"]}
          data={invList.map((v) => [<span key="i">#{v.id}</span>, v.client, <ClientTag key="ct" name={v.client} />, "$" + v.amount.toLocaleString(),
            v.materials !== undefined ? <span key="b" className="text-[11px] text-gray-500 whitespace-nowrap">M ${v.materials.toLocaleString()} &middot; L ${v.labor.toLocaleString()} &middot; R ${v.retainer.toLocaleString()}</span> : <span key="b">&ndash;</span>,
            v.due,
            <span key="s" className={"px-2 py-1 rounded-full text-xs font-semibold " + (v.status === "Paid" ? "bg-green-100 text-green-700" : v.status === "Unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700")}>{v.status}</span>,
            <span key="pm" className="text-xs text-gray-600 whitespace-nowrap">{v.status === "Paid" ? (v.method || "Paid") + (v.paidOn ? " \u00b7 " + v.paidOn : "") : <span className="text-gray-300">&ndash;</span>}</span>,
            <button key="d" onClick={() => downloadInvoicePdf(v, CONFIG)}
              className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              PDF
            </button>])} />
      )}
      {section === "website visits" && (
        <div className="space-y-4">
          {/* page views and sources computed from the live visit log */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(() => {
              const views = visitLog.filter((v) => v.kind === "view").length;
              const submits = visitLog.filter((v) => v.kind === "submit").length;
              const sources = new Set(visitLog.map((v) => v.referrer)).size;
              const quoteViews = visitLog.filter((v) => v.page === "quote").length;
              return [
                { label: "Page views", value: views },
                { label: "Quote page views", value: quoteViews },
                { label: "Form submits", value: submits },
                { label: "Traffic sources", value: sources },
              ].map((k) => (
                <div key={k.label} className={"p-4 " + glass}>
                  <div className="text-gray-500 text-sm">{k.label}</div>
                  <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
                </div>
              ));
            })()}
          </div>
          <div className={"p-5 " + glass}>
            <h2 className="font-bold mb-3">Visits by source</h2>
            <div className="space-y-2">
              {(() => {
                const counts = {};
                visitLog.forEach((v) => { counts[v.referrer] = (counts[v.referrer] || 0) + 1; });
                const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
                const top = rows[0][1];
                return rows.map(([src, c]) => (
                  <div key={src} className="flex items-center gap-2">
                    <span className="w-32 text-sm text-gray-500 truncate">{src}</span>
                    <div className="flex-1 bg-gray-100 rounded h-4 overflow-hidden">
                      <div className="h-4 rounded" style={{ width: (c / top * 100) + "%", background: CONFIG.accent }} />
                    </div>
                    <span className="text-sm font-semibold w-8 text-right">{c}</span>
                  </div>
                ));
              })()}
            </div>
          </div>
          <DataTable lift head={["When", "Page", "Kind", "Session", "Referrer"]}
            data={visitLog.slice(0, 15).map((v) => [v.when, v.page, v.kind, v.session, v.referrer])} />
        </div>
      )}
      {section === "ad campaigns" && (() => {
        /* campaign performance: seeded from the real Visits sheet's campaign/source data,
           plus live form submits from the current visit log */
        const campaigns = [
          { name: "Facebook paid ad (ID 120252808242160203)", views: 47, quoteViews: 6, submits: 1, spend: 180 },
          { name: "Facebook organic / page links", views: 21, quoteViews: 3, submits: 0, spend: 0 },
          { name: "Google organic search", views: 14, quoteViews: 2, submits: 1, spend: 0 },
          { name: "Direct / QR / word of mouth", views: 18, quoteViews: 2, submits: 1, spend: 0 },
          { name: "Bing organic search", views: 2, quoteViews: 0, submits: 0, spend: 0 },
        ];
        const liveSubmits = visitLog.filter((v) => v.kind === "submit").length;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Campaign views", value: campaigns.reduce((s, c) => s + c.views, 0) },
                { label: "Quote page views", value: campaigns.reduce((s, c) => s + c.quoteViews, 0) },
                { label: "Form submits (period)", value: campaigns.reduce((s, c) => s + c.submits, 0) + liveSubmits },
                { label: "Ad spend", value: "$" + campaigns.reduce((s, c) => s + c.spend, 0) },
              ].map((k) => (
                <div key={k.label} className={"p-4 " + glass}>
                  <div className="text-gray-500 text-sm">{k.label}</div>
                  <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
                </div>
              ))}
            </div>
            <DataTable lift head={["Campaign", "Views", "Quote views", "Submits", "Conversion", "Spend", "Cost / submit"]}
              data={campaigns.map((c) => {
                const submits = c.submits + (c.name.indexOf("Direct") > -1 ? liveSubmits : 0);
                return [c.name, c.views, c.quoteViews, submits,
                  c.views > 0 ? (submits / c.views * 100).toFixed(1) + "%" : "\u2013",
                  c.spend > 0 ? "$" + c.spend : "\u2013",
                  submits > 0 && c.spend > 0 ? "$" + Math.round(c.spend / submits) : "\u2013"];
              })} />
            <p className="text-xs text-gray-400">Campaign rows are seeded from the real visit data and track live form submits; connect the backend to pull spend and submits per campaign automatically.</p>
          </div>
        );
      })()}
      {section === "employees" && (
        <div>
          {/* add-employee form: name, role, phone, and hourly pay */}
          <div className="flex justify-end mb-4">
            <button onClick={() => setNewEmp({ name: "", role: "Apprentice", phone: "", pay: 20 })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              + Add employee
            </button>
          </div>
          <DataTable lift head={["Name", "Role", "Phone", "Pay", "Status", ""]}
            data={employees.map((e, i) => [e.name, e.role, e.phone, "$" + e.pay + "/hr",
              <span key="s" className={"px-2 py-1 rounded-full text-xs font-semibold " + (e.status === "Active" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700")}>{e.status}</span>,
              <button key="e" onClick={() => setNewEmp({ ...e, _i: i })}
                className="text-xs font-bold px-3 py-1 rounded-md border border-black/10 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
                Edit
              </button>])} />
          {newEmp && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewEmp(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">{newEmp._i != null ? "Edit employee" : "Add employee"}</div>
                  <button onClick={() => setNewEmp(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Name</div>
                    <input value={newEmp.name} onChange={(e) => setNewEmp((n) => ({ ...n, name: e.target.value }))}
                      placeholder="Full name" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Role</div>
                    <input value={newEmp.role} onChange={(e) => setNewEmp((n) => ({ ...n, role: e.target.value }))}
                      placeholder="e.g. Crew leader, Helper, Office manager"
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Phone</div>
                    <input value={newEmp.phone} onChange={(e) => setNewEmp((n) => ({ ...n, phone: e.target.value }))}
                      placeholder="(555) 410-xxxx" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Pay ($/hr)</div>
                    <input type="number" min="0" value={newEmp.pay}
                      onChange={(e) => setNewEmp((n) => ({ ...n, pay: Math.max(0, Number(e.target.value) || 0) }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Status</div>
                    <select value={newEmp.status || "Active"} onChange={(e) => setNewEmp((n) => ({ ...n, status: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                      {["Active", "Scheduled", "Inactive"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        if (!newEmp.name.trim()) return;
                        const { _i, ...clean } = { ...newEmp, name: newEmp.name.trim(), status: newEmp.status || "Active" };
                        setEmployees((list) => _i != null ? list.map((x, k) => k === _i ? clean : x) : list.concat(clean));
                        /* v5: also persist to the Crew tab (upsert by name;
                            pay -> HourlyWage, Inactive -> Active=false) */
                        if (SESSION && CONFIG.backendUrl) callServer("saveEmployee", { name: clean.name, pay: clean.pay, role: clean.role, phone: clean.phone, status: clean.status });
                        logActivity("Owner", _i != null ? "editEmployee" : "addEmployee", clean.name + " \u00b7 " + clean.role);
                        setNewEmp(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      {newEmp._i != null ? "Save employee" : "Add employee"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "inventory" && (
        <div>
          {/* suggested purchase order: items at or below their reorder point */}
          {(() => {
            const low = inventory.filter((it) => it.onHand <= it.reorderAt);
            if (low.length === 0) return null;
            const est = low.reduce((s, it) => s + (it.reorderAt * 2 - it.onHand) * it.unitCost, 0);
            return (
              <div className={"p-5 mb-4 " + glass + " border-l-4"} style={{ borderColor: "#f59e0b" }}>
                <h2 className="font-bold mb-2">Suggested purchase order</h2>
                <p className="text-sm text-gray-500 mb-2">
                  {low.length} item{low.length > 1 ? "s" : ""} at or below reorder point &middot; est. cost to restock:
                  <span className="font-bold text-stone-800"> ${est.toLocaleString()}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {low.map((it) => (
                    <span key={it.item} className="text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2 py-1 font-semibold">
                      {it.item} &middot; {it.onHand} on hand
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}
          {/* inventory search; unmatched searches can be added straight into the list */}
          <div className="flex gap-2 mb-4">
            <input
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder="Search inventory..."
              className="flex-1 px-4 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700"
            />
            {invSearch && (
              <button onClick={() => setInvSearch("")}
                className="px-3 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Clear</button>
            )}
          </div>
          {invMatches.length === 0 && invSearch.trim() !== "" ? (
            <div className={"p-5 " + glass}>
              <div className="font-bold mb-1">No results for &ldquo;{invSearch.trim()}&rdquo;</div>
              <p className="text-sm text-gray-500 mb-3">That item is not in the inventory yet. Add it now?</p>
              <button
                onClick={() => {
                  const item = invSearch.trim();
                  setInventory((list) => list.concat({ item, category: "Uncategorized", onHand: 0, reorderAt: 1, unitCost: 0 }));
                  /* v4: also persist to the Inventory tab (upsert by item) */
                  if (SESSION && CONFIG.backendUrl) callServer("saveInventory", { item, onHand: 0, unitCost: 0, reorderAt: 1, category: "Uncategorized" });
                  setInvSearch("");
                }}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                Add &ldquo;{invSearch.trim()}&rdquo; to inventory
              </button>
            </div>
          ) : (
            <>
            <DataTable lift head={["Item", "Category", "On hand", "Reorder at", "Status", ""]}
              data={invMatches.map((it) => [it.item, it.category, it.onHand, it.reorderAt,
                <span key="s" className={"px-2 py-1 rounded-full text-xs font-semibold " + (it.onHand <= it.reorderAt ? "bg-red-100 text-red-700" : it.onHand <= it.reorderAt * 2 ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700")}>
                  {it.onHand <= it.reorderAt ? "Reorder" : it.onHand <= it.reorderAt * 2 ? "Low" : "OK"}
                </span>,
                <span key="a" className="flex items-center gap-1 whitespace-nowrap">
                  <button key="rf" onClick={() => openRefill(it)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                    style={{ background: CONFIG.accent }}>
                    Refill
                  </button>
                  <button key="x" onClick={() => removeRecord("item", it)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-red-600 border border-red-200 hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
                    Remove
                  </button>
                </span>])} />
          {/* refill form: quantity, unit price, and a receipt photo, logged to expenses on submit */}
          {refill && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setRefill(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <div className="font-bold">Refill stock</div>
                    <div className="text-xs text-gray-400">{refill.item.item}</div>
                  </div>
                  <button onClick={() => setRefill(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Quantity</div>
                    <input type="number" min="1" value={refill.qty}
                      onChange={(e) => setRefill((r) => ({ ...r, qty: Math.max(1, Number(e.target.value) || 1) }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Unit price ($)</div>
                    <input type="number" min="0" step="0.01" value={refill.price}
                      onChange={(e) => setRefill((r) => ({ ...r, price: Math.max(0, Number(e.target.value) || 0) }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Receipt photo</div>
                    <input type="file" accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files[0];
                        if (!f) return;
                        const reader = new FileReader();
                        reader.onload = () => setRefill((r) => ({ ...r, pic: reader.result }));
                        reader.readAsDataURL(f);
                      }}
                      className="w-full text-sm" />
                    {refill.pic && <img src={refill.pic} alt="Receipt" className="mt-2 max-h-40 rounded-lg border border-black/10" />}
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm text-gray-500">Total: <span className="font-bold" style={{ color: CONFIG.primary }}>${(refill.qty * refill.price).toLocaleString()}</span></span>
                    <button onClick={submitRefill}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      Add to expenses
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
            </>
          )}
        </div>
      )}
      {section === "clients" && (
        <div>
          {/* add-client form: name, type, and phone */}
          <div className="flex justify-end mb-4">
            <button onClick={() => setNewClient({ name: "", type: "Residential", phone: "", email: "", address: "", notes: "" })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              + Add client
            </button>
          </div>
          <DataTable lift head={["Client", "Type", "Visits (2026)", "Phone", "Email", "Address", "Notes", ""]}
            data={clients.map((c, i) => [<button key="n" onClick={() => setClientFile(c)} className="font-bold text-left underline decoration-dotted hover:text-blue-700">{c.name}</button>, c.type, c.visits2026, c.phone, c.email, c.address,
              c.notes ? <span key="n" title={c.notes} className="text-[11px] text-gray-600 cursor-help max-w-[220px] inline-block truncate align-middle">&#9997; {c.notes}</span> : <span key="n" className="text-gray-300">&ndash;</span>,
              <button key="e" onClick={() => setNewClient({ ...c, _i: i })}
                className="text-xs font-bold px-3 py-1 rounded-md border border-black/10 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
                Edit
              </button>])} />
          {newClient && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewClient(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">{newClient._i != null ? "Edit client" : "Add client"}</div>
                  <button onClick={() => setNewClient(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Name</div>
                    <input value={newClient.name} onChange={(e) => setNewClient((n) => ({ ...n, name: e.target.value }))}
                      placeholder="Client or company name" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Type</div>
                    <select value={newClient.type} onChange={(e) => setNewClient((n) => ({ ...n, type: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                      {["Residential", "Commercial"].map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Phone</div>
                    <input value={newClient.phone} onChange={(e) => setNewClient((n) => ({ ...n, phone: e.target.value }))}
                      placeholder="(555) 410-xxxx" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Email</div>
                    <input value={newClient.email} onChange={(e) => setNewClient((n) => ({ ...n, email: e.target.value }))}
                      placeholder="name@example.com" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Address</div>
                    <input value={newClient.address} onChange={(e) => setNewClient((n) => ({ ...n, address: e.target.value }))}
                      placeholder="Street, city, MN" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Note to self</div>
                    <textarea value={newClient.notes} onChange={(e) => setNewClient((n) => ({ ...n, notes: e.target.value }))}
                      rows="2" placeholder="Shows wherever this client's name appears"
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        if (!newClient.name.trim()) return;
                        const { _i, ...clean } = { ...newClient, name: newClient.name.trim() };
                        setClients((list) => _i != null
                          ? list.map((x, k) => k === _i ? clean : x)
                          : list.concat({ ...clean, visits2026: clean.visits2026 || 0, billed2026: clean.billed2026 || 0 }));
                        /* v5: also persist to the Clients tab (upsert by name) */
                        if (SESSION && CONFIG.backendUrl) callServer("saveClient", { name: clean.name, phone: clean.phone, email: clean.email, address: clean.address, status: clean.status, source: clean.source, optin: !!clean.optin, notes: clean.notes });
                        logActivity("Owner", _i != null ? "editClient" : "addClient", clean.name);
                        setNewClient(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      {newClient._i != null ? "Save client" : "Add client"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* client file: everything the console knows about this client in one view */}
          {clientFile && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setClientFile(null)}>
              <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl p-6 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-baseline mb-4">
                  <div>
                    <div className="font-bold text-lg">{clientFile.name}</div>
                    <div className="text-xs text-gray-400">{clientFile.type} client</div>
                  </div>
                  <button onClick={() => setClientFile(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                {clientFile.notes && (
                  <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm mb-4">
                    <div className="text-xs font-bold text-yellow-700 mb-1">&#9997; Note</div>
                    <div className="text-gray-700">{clientFile.notes}</div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-4">
                  <div><span className="text-gray-400">Phone: </span>{clientFile.phone}</div>
                  <div className="truncate"><span className="text-gray-400">Email: </span>{clientFile.email}</div>
                  <div className="col-span-2"><span className="text-gray-400">Address: </span>{clientFile.address}</div>
                  <div><span className="text-gray-400">Visits (2026): </span><span className="font-semibold">{clientFile.visits2026}</span></div>
                  <div><span className="text-gray-400">Total billed: </span><span className="font-semibold">${clientFile.billed2026.toLocaleString()}</span></div>
                  <div className="col-span-2"><span className="text-gray-400">Last work: </span>{clientFile.last || "No completed work yet"}</div>
                </div>
                <div className="border-t border-black/10 pt-3">
                  <div className="text-xs font-bold text-gray-500 uppercase mb-2">Invoices</div>
                  {invList.filter((v) => v.client === clientFile.name).length === 0 ? (
                    <p className="text-sm text-gray-400">No invoices yet.</p>
                  ) : invList.filter((v) => v.client === clientFile.name).map((v) => (
                    <div key={v.id} className="flex justify-between text-sm py-1">
                      <span>#{v.id} &middot; due {v.due}</span>
                      <span className="font-semibold">${v.amount.toLocaleString()} <span className={"text-xs " + (v.status === "Paid" ? "text-green-600" : "text-yellow-600")}>{v.status}</span></span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-black/10 mt-3 pt-3">
                  <div className="text-xs font-bold text-gray-500 uppercase mb-2">Open requests</div>
                  {reqList.filter((r) => r.client === clientFile.name).length === 0 ? (
                    <p className="text-sm text-gray-400">No open requests.</p>
                  ) : reqList.filter((r) => r.client === clientFile.name).map((r) => (
                    <div key={r.id} className="flex justify-between text-sm py-1">
                      <span>#{r.id} &middot; {r.service}</span>
                      <span className="text-xs text-gray-500">{r.when}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "contracts" && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setNewContract({ name: "", client: "", signed: "", status: "Active" })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              + Add contract
            </button>
          </div>
          <DataTable lift head={["Contract", "Client", "Signed", "Status", "Document", ""]}
            data={contracts.map((c, i) => [c.name, c.client, c.signed, c.status,
            <button key="d" onClick={() => downloadDocPdf("Service contract", [
              ["Contract", c.name], ["Client", c.client], ["Signed", c.signed], ["Status", c.status],
            ], "contract-" + c.client.toLowerCase().replace(/[^a-z0-9]+/g, "-"), CONFIG)}
              className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              PDF
            </button>,
            <button key="e" onClick={() => setNewContract({ ...c, _i: i })}
              className="text-xs font-bold px-3 py-1 rounded-md border border-black/10 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
              Edit
            </button>,
            <button key="x" onClick={() => removeRecord("contract", c)}
              className="text-xs font-bold px-3 py-1 rounded-md text-red-600 border border-red-200 hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
              Remove
            </button>])} />
          {newContract && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewContract(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">{newContract._i != null ? "Edit contract" : "Add contract"}</div>
                  <button onClick={() => setNewContract(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Contract name</div>
                    <input value={newContract.name} onChange={(e) => setNewContract((n) => ({ ...n, name: e.target.value }))}
                      placeholder="e.g. Grounds maintenance agreement" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Client</div>
                    <input value={newContract.client} onChange={(e) => setNewContract((n) => ({ ...n, client: e.target.value }))}
                      placeholder="Client or company name" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Signed</div>
                    <input value={newContract.signed} onChange={(e) => setNewContract((n) => ({ ...n, signed: e.target.value }))}
                      placeholder="e.g. Jan 2026" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Status</div>
                    <select value={newContract.status} onChange={(e) => setNewContract((n) => ({ ...n, status: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                      {["Active", "Expires soon", "Ended"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        if (!newContract.name.trim()) return;
                        const { _i, ...clean } = { ...newContract, name: newContract.name.trim() };
                        setContracts((list) => _i != null ? list.map((x, k) => k === _i ? clean : x) : list.concat(clean));
                        /* v4: also persist to the Contracts tab (upsert by name) */
                        if (SESSION && CONFIG.backendUrl) callServer("saveContract", { name: clean.name, client: clean.client, signed: clean.signed, status: clean.status });
                        logActivity("Owner", _i != null ? "editContract" : "addContract", clean.name);
                        setNewContract(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      {newContract._i != null ? "Save contract" : "Add contract"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "policies" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setNewPolicy({ name: "", updated: "", note: "" })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              + Add policy
            </button>
          </div>
          {policies.map((p, i) => (
            <div key={i} className={"p-5 transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5 " + glass}>
              <div className="flex justify-between items-baseline">
                <span className="font-bold">{p.name}</span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">updated {p.updated}</span>
                  <button onClick={() => downloadDocPdf("Company policy", [
                    ["Policy", p.name], ["Updated", p.updated], ["Summary", p.note],
                  ], "policy-" + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), CONFIG)}
                    className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                    style={{ background: CONFIG.accent }}>
                    PDF
                  </button>
                  <button onClick={() => setNewPolicy({ ...p, _i: i })}
                    className="text-xs font-bold px-3 py-1 rounded-md border border-black/10 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
                    Edit
                  </button>
                  <button key="x" onClick={() => removeRecord("policy", p)}
                    className="text-xs font-bold px-3 py-1 rounded-md text-red-600 border border-red-200 hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
                    Remove
                  </button>
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{p.note}</p>
            </div>
          ))}
          {newPolicy && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewPolicy(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">{newPolicy._i != null ? "Edit policy" : "Add policy"}</div>
                  <button onClick={() => setNewPolicy(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Policy name</div>
                    <input value={newPolicy.name} onChange={(e) => setNewPolicy((n) => ({ ...n, name: e.target.value }))}
                      placeholder="e.g. Job-site safety policy" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Updated</div>
                    <input value={newPolicy.updated} onChange={(e) => setNewPolicy((n) => ({ ...n, updated: e.target.value }))}
                      placeholder="e.g. Dec 2026" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Summary</div>
                    <textarea value={newPolicy.note} onChange={(e) => setNewPolicy((n) => ({ ...n, note: e.target.value }))} rows="3"
                      placeholder="What the policy covers" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        if (!newPolicy.name.trim()) return;
                        const { _i, ...clean } = { ...newPolicy, name: newPolicy.name.trim() };
                        setPolicies((list) => _i != null ? list.map((x, k) => k === _i ? clean : x) : list.concat(clean));
                        /* v4: also persist to the Policies tab (upsert by name) */
                        if (SESSION && CONFIG.backendUrl) callServer("savePolicy", { name: clean.name, updated: clean.updated, note: clean.note });
                        logActivity("Owner", _i != null ? "editPolicy" : "addPolicy", clean.name);
                        setNewPolicy(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      {newPolicy._i != null ? "Save policy" : "Add policy"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "licenses" && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setNewLicense({ name: "", issuer: "", expires: "", status: "Current" })}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              + Add license
            </button>
          </div>
          <DataTable lift head={["License", "Issuer", "Expires", "Status", "Document", ""]}
            data={licenses.map((l, i) => [l.name, l.issuer, l.expires, l.status,
            <button key="d" onClick={() => downloadDocPdf("License record", [
              ["License", l.name], ["Issuer", l.issuer], ["Expires", l.expires], ["Status", l.status],
            ], "license-" + l.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), CONFIG)}
              className="text-xs font-bold px-2 py-1 rounded-md text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
              style={{ background: CONFIG.accent }}>
              PDF
            </button>,
            <button key="e" onClick={() => setNewLicense({ ...l, _i: i })}
              className="text-xs font-bold px-3 py-1 rounded-md border border-black/10 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
              Edit
            </button>,
            <button key="x" onClick={() => removeRecord("license", l)}
              className="text-xs font-bold px-3 py-1 rounded-md text-red-600 border border-red-200 hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
              Remove
            </button>])} />
          {newLicense && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewLicense(null)}>
              <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <div className="font-bold">{newLicense._i != null ? "Edit license" : "Add license"}</div>
                  <button onClick={() => setNewLicense(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">License / record name</div>
                    <input value={newLicense.name} onChange={(e) => setNewLicense((n) => ({ ...n, name: e.target.value }))}
                      placeholder="e.g. General liability insurance" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Issuer</div>
                    <input value={newLicense.issuer} onChange={(e) => setNewLicense((n) => ({ ...n, issuer: e.target.value }))}
                      placeholder="e.g. State licensing board" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Expires</div>
                    <input value={newLicense.expires} onChange={(e) => setNewLicense((n) => ({ ...n, expires: e.target.value }))}
                      placeholder="e.g. Jun 2027" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 mb-1">Status</div>
                    <select value={newLicense.status} onChange={(e) => setNewLicense((n) => ({ ...n, status: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                      {["Current", "Renew soon", "Expired"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        if (!newLicense.name.trim()) return;
                        const { _i, ...clean } = { ...newLicense, name: newLicense.name.trim() };
                        setLicenses((list) => _i != null ? list.map((x, k) => k === _i ? clean : x) : list.concat(clean));
                        /* v4: also persist to the Licenses tab (upsert by name) */
                        if (SESSION && CONFIG.backendUrl) callServer("saveLicense", { name: clean.name, issuer: clean.issuer, expires: clean.expires, status: clean.status });
                        logActivity("Owner", _i != null ? "editLicense" : "addLicense", clean.name);
                        setNewLicense(null);
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                      style={{ background: CONFIG.accent }}>
                      {newLicense._i != null ? "Save license" : "Add license"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {section === "map" && (
        <MapsSection clients={clients} events={liveEvents} />
      )}
      {section === "dashboard" && (
        <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {kpi.map((k) => (
          <div key={k.label} className={"p-4 " + glass}>
            <div className="text-gray-500 text-sm">{k.label}</div>
            <div className="text-xl font-bold" style={{ color: CONFIG.primary }}>{k.value}</div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className={"p-5 transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5 " + glass}>
          <h2 className="font-bold mb-3">Revenue by month</h2>
          <div className="space-y-2">
            {/* full 12-month year (d.year), not the old 6-month revenueByMonth list */}
            {d.year.map((m) => (
              <div key={m.month} className="flex items-center gap-2">
                <span className="w-8 text-sm text-gray-500">{m.month}</span>
                <div className="flex-1 bg-gray-100 rounded h-4 overflow-hidden">
                  <div className="h-4 rounded" style={{ width: (m.revenue / max * 100) + "%", background: CONFIG.accent }} />
                </div>
                <span className="text-sm font-semibold w-14 text-right">${(m.revenue / 1000).toFixed(1)}k</span>
              </div>
            ))}
          </div>
        </div>
        <div className={"p-5 " + glass + " md:col-span-2"}>
          <h2 className="font-bold mb-3">Quote pipeline</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-200/60">
                  <th className="py-2 pr-2 font-semibold">Quote</th>
                  <th className="py-2 pr-2 font-semibold">Client</th>
                  <th className="py-2 pr-2 font-semibold">Service</th>
                  <th className="py-2 pr-2 font-semibold text-right">Total</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {d.quotes.map((q) => (
                  <tr key={q.id} className="border-b border-gray-200/60 last:border-0 transition-all duration-150 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5">
                    <td className="py-2 pr-2 text-gray-400 whitespace-nowrap">#{q.id}</td>
                    <td className="py-2 pr-2 font-semibold whitespace-nowrap">{q.client}</td>
                    <td className="py-2 pr-2 text-gray-500">{q.services}</td>
                    <td className="py-2 pr-2 text-right font-semibold whitespace-nowrap">${q.total.toLocaleString()}</td>
                    <td className="py-2"><span className={"px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap " + statusColor[q.status]}>{q.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </>
      )}
      {/* v7 log-hours modal: employee, optional job, hours; writes the HoursLog */}
      {hoursForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setHoursForm(null)}>
          <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="font-bold">Log crew hours</div>
                <div className="text-xs text-gray-400">Saved to the HoursLog tab of the sheet</div>
              </div>
              <button onClick={() => setHoursForm(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Employee</div>
                <select value={hoursForm.name} onChange={(e) => setHoursForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700">
                  <option value="">Choose employee</option>
                  {employees.map((e) => <option key={e.name} value={e.name}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Job (optional)</div>
                <select value={hoursForm.jobId} onChange={(e) => setHoursForm((f) => ({ ...f, jobId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700">
                  <option value="">No specific job</option>
                  {(((srv && srv.tbc) || []).map((jb) => ({ id: jb.id, label: "#" + jb.id + " " + jb.client })))
                    .concat((((srv && srv.jobs) || []).map((jb) => ({ id: jb.id, label: "#" + jb.id + " " + jb.client + " (completed)" }))))
                    .map((jb) => <option key={jb.id} value={jb.id}>{jb.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">Hours</div>
                  <input type="number" min="0" step="0.25" value={hoursForm.hours} onChange={(e) => setHoursForm((f) => ({ ...f, hours: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">Date</div>
                  <input value={hoursForm.when} placeholder="today" onChange={(e) => setHoursForm((f) => ({ ...f, when: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Note (optional)</div>
                <input value={hoursForm.note} onChange={(e) => setHoursForm((f) => ({ ...f, note: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
              </div>
            </div>
            <div className="flex justify-end pt-4 gap-2">
              <button onClick={() => setHoursForm(null)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Cancel</button>
              <button onClick={() => saveHours()}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                Save hours
              </button>
            </div>
          </div>
        </div>
      )}
      {/* v7 pay-employee modal: writes the Payroll tab via payEmployee */}
      {payEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setPayEmp(null)}>
          <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="font-bold">Pay {payEmp.name}</div>
                <div className="text-xs text-gray-400">Recorded in the Payroll tab of the sheet</div>
              </div>
              <button onClick={() => setPayEmp(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Amount ($)</div>
                <input type="number" min="0" step="0.01" value={payEmp.amount} onChange={(e) => setPayEmp((f) => ({ ...f, amount: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Check / reference no. (optional)</div>
                <input value={payEmp.checkNo} onChange={(e) => setPayEmp((f) => ({ ...f, checkNo: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
              </div>
            </div>
            <div className="flex justify-end pt-4 gap-2">
              <button onClick={() => setPayEmp(null)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-500 hover:bg-[#d9f0dd]">Cancel</button>
              <button onClick={() => savePayEmp()}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: CONFIG.accent }}>
                Record payment
              </button>
            </div>
          </div>
        </div>
      )}
      {/* record-payment modal: how the client paid (cash, check, or card) */}
      {payModal && payModal.invoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setPayModal(null)}>
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div className="font-bold">Record payment &middot; #{payModal.invoice.id} {payModal.invoice.client}</div>
              <button onClick={() => setPayModal(null)} className="text-gray-300 hover:text-gray-500 text-xl leading-none">&times;</button>
            </div>
            {payModal.notice && <div className="mb-4 rounded-lg bg-blue-50 border border-blue-100 p-3 text-xs text-blue-800 leading-relaxed">{payModal.notice}</div>}
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Amount</div>
                <div className="text-lg font-bold" style={{ color: CONFIG.primary }}>${payModal.invoice.amount.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Payment method</div>
                <select value={payModal.method} onChange={(e) => setPayModal((p) => ({ ...p, method: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm bg-white focus:outline-none focus:border-green-700">
                  {["Cash", "Check", "Card (Square)"].map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-1">Date paid</div>
                <input value={payModal.date} onChange={(e) => setPayModal((p) => ({ ...p, date: e.target.value }))}
                  placeholder="e.g. Dec 16, 2026" className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm focus:outline-none focus:border-green-700" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                {payModal.invoice.payLink && (
                  <a href={payModal.invoice.payLink} target="_blank" rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg text-sm font-bold text-white" style={{ background: "#2e7d32" }}>
                    Open Square link
                  </a>
                )}
                <button
                  onClick={() => recordPayment(payModal.invoice, payModal.method, payModal.date)}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: CONFIG.accent }}>
                  Save payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("home"); // live mode: customers land on home
  /* service pre-selected on the quote form when a Services card button is used */
  const [quotePreselect, setQuotePreselect] = useState("");
  const goQuote = (service) => { setQuotePreselect(service || ""); setPage("quote"); setOpen(false); };
  const [open, setOpen] = useState(false); // expanded permanently while in the owner console
  /* client-side passcode gate for the owner console on the live site;
     SEAM: swap for the backend's real login action + session token */
  const [pinPrompt, setPinPrompt] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const lockRef = React.useRef({ fails: 0, until: 0 }); // client-side backoff on top of the server's own lockout
  /* console access goes through the server's login action: the real passcode
     lives only in the Apps Script, never in this public code. When no backend
     is configured (template/demo mode), the local CONFIG.ownerPin is used. */
  const tryPin = async () => {
    if (!pin.trim() || pinBusy) return;
    if (Date.now() < lockRef.current.until) {
      setPinError("Too many attempts. Try again in " + Math.ceil((lockRef.current.until - Date.now()) / 1000) + " seconds.");
      return;
    }
    if (!CONFIG.backendUrl) {
      if (pin === CONFIG.ownerPin) { setPin(""); setPinError(""); setPinPrompt(false); setPage("console"); setOpen(true); }
      else { lockRef.current.fails++; if (lockRef.current.fails >= 5) lockRef.current.until = Date.now() + 60000; setPinError("Wrong access code."); }
      return;
    }
    setPinBusy(true); setPinError("");
    const res = await callServer("login", { passcode: pin, who: "Marco" });
    setPinBusy(false);
    if (res && res.token) {
      SESSION = res.token;
      lockRef.current.fails = 0;
      setPin(""); setPinError(""); setPinPrompt(false);
      setPage("console"); setOpen(true);
    } else if (res && res.locked) {
      setPinError("Too many failed attempts on the server. Try again in 15 minutes.");
    } else if (res === null) {
      setPinError("Server unreachable. Check your connection and try again.");
    } else {
      lockRef.current.fails++;
      if (lockRef.current.fails >= 5) lockRef.current.until = Date.now() + Math.min(30000 * Math.pow(2, lockRef.current.fails - 5), 900000);
      setPinError("Wrong access code." + (lockRef.current.fails >= 5 ? " Locked; wait before retrying." : ""));
    }
  };
  /* leaving the console ends the server session, like the original site */
  const exitConsole = () => { if (SESSION && CONFIG.backendUrl) callServer("logout", {}); SESSION = null; setPage("home"); setOpen(false); };
  const [ownerSection, setOwnerSection] = useState("dashboard"); // active section inside the owner console
  const nav = { home: "Home", services: "Services", quote: "Get a Quote", about: "About", reviews: "Reviews" };
  /* every page navigation is logged locally like the server's visit tracking,
     and mirrored to the MJ Data Server's public visit action when connected,
     using the live payload shape {page, kind, sid, ref, ua, src, cmp} */
  React.useEffect(() => {
    trackVisit(page);
    callServer("visit", {
      page, kind: "view", sid: VISIT_SID,
      ref: (typeof document !== "undefined" && document.referrer) || "",
      ua: (typeof navigator !== "undefined" && navigator.userAgent) || "",
      src: (typeof document !== "undefined" && document.referrer ? document.referrer.replace(/^https?:\/\//, "").split("/")[0] : "direct") || "direct",
      cmp: "",
    });
  }, [page]);
  /* owner-only menu shown while on the console page; the last item returns to the customer site */
  const ownerMenu = [
    { name: "Dashboard", page: "dashboard" },
    { name: "Calendar", page: "calendar" },
    { name: "Map", page: "map" },
    { name: "Inbox", children: ["Quote requests", "Scheduled jobs", "Pending invoices", "Filled invoices"] },
    { name: "Finances", children: ["Invoices", "Payroll", "Expenses", "Taxes", "Reports", "Ads"] },
    { name: "Analytics", children: ["Website visits", "Ad campaigns"] },
    { name: "Records", children: ["Employees", "Inventory", "Clients"] },
    { name: "Legal", children: ["Contracts", "Licenses", "Policies"] },
  ];
  const [openMenu, setOpenMenu] = useState(null); // which owner drop-down is expanded
  const PAGES = { home: <Home wide={!open} go={(k) => { if (k === "quote") goQuote(); else setPage(k); }} />, services: <Services go={goQuote} />, reviews: <Reviews />, quote: <QuoteForm preselect={quotePreselect} />, about: <About />, crew: <CrewCheckIn />, console: <Console section={ownerSection} go={setOwnerSection} /> };
  return (
    <div className="min-h-screen flex bg-[#f4f3ef] text-stone-800 overflow-x-hidden">
      {/* Sidebar: expanded panel, or collapsed rail with the menu button */}
      <aside className={"fixed top-0 left-0 h-screen z-50 transition-all duration-200 bg-white border-r border-black/5 shadow-sm " + (open ? "w-60" : "w-14")}>
        <div className="h-screen p-3 flex flex-col">
          {/* Menu button - always visible in the rail */}
          <button onClick={() => setOpen(!open)}
            className={"self-start px-2 py-2 rounded-lg transition-all duration-150 flex items-center gap-3 " + (open ? "hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5" : "shadow")}
            style={open ? {} : { background: CONFIG.accent }}
            title="Menu">
            <span className="text-xl leading-none block w-6 text-center" style={{ color: open ? CONFIG.primary : "white" }}>&#9776;</span>
            {open && <span className="font-bold" style={{ color: CONFIG.primary }}>Menu</span>}
          </button>
          {open && page === "console" && (
            <nav className="mt-4 flex-1 min-h-0 overflow-y-auto">
              <div className="text-sm font-bold text-gray-800 uppercase tracking-wide px-3 mb-2">Owner console</div>
              {ownerMenu.map((m) => (
                <div key={m.name} className="mb-1">
                  <button
                    onClick={() => {
                      if (m.children) setOpenMenu(openMenu === m.name ? null : m.name);
                      else { setOwnerSection(m.page); }
                    }}
                    className={"w-full flex items-center justify-between text-left py-2.5 px-3 rounded-lg text-sm font-bold transition-all duration-150 " + (!m.children && ownerSection === m.page ? "bg-white shadow-sm" : "text-stone-900 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5")}
                    style={{}}>
                    {m.name}
                    {m.children && <span className="text-xs text-gray-500 font-bold">{openMenu === m.name ? "\u25B2" : "\u25BC"}</span>}
                  </button>
                  {m.children && openMenu === m.name && (
                    <div className="pl-3 pt-1">
                      {m.children.map((c) => (
                        <button key={c} onClick={() => { setOwnerSection(c.toLowerCase()); }}
                          className={"w-full flex items-center gap-2 text-left py-2 px-3 rounded-lg mb-1 text-sm font-bold transition-all duration-150 " + (ownerSection === c.toLowerCase() ? "bg-white shadow-sm" : c === "Live" ? "hover:bg-[#d9f0dd]" : "text-gray-500 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5")}
                          style={c === "Live" ? { color: "#dc2626" } : {}}>
                          {c === "Live" && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <button onClick={exitConsole}
                className="w-full text-left py-2.5 px-3 rounded-lg mb-1 text-sm font-bold transition-all duration-150 text-gray-600 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5">
                Customer page
              </button>
            </nav>
          )}
          {open && page !== "console" && (
            <nav className="mt-4 flex-1 min-h-0 overflow-y-auto">
              {Object.keys(nav).map((k) => (
                <button key={k} onClick={() => { setQuotePreselect(""); setPage(k); setOpen(false); }}
                  className={"w-full text-left py-2.5 px-3 rounded-lg mb-1 text-sm font-bold transition-all duration-150 " + (page === k ? "bg-white shadow-sm" : "text-gray-600 hover:bg-[#d9f0dd] hover:shadow-md hover:-translate-y-0.5")}>
                  {nav[k]}
                </button>
              ))}
            </nav>
          )}
          {open && (
            <div className="mt-auto pt-4 border-t border-black/5 text-xs text-gray-500 leading-relaxed">
              <div className="font-semibold text-gray-700">{CONFIG.phone}</div>
              <div>{CONFIG.email}</div>
              <div>{CONFIG.hours}</div>
              {/* minimal owner console access, management only */}
              <button onClick={() => setPinPrompt(true)}
                className="mt-2 text-xs text-gray-400 hover:text-gray-700 underline underline-offset-2 text-left">
                owner console access
              </button>
              {/* crew GPS check-in: opens the phone check-in page */}
              <button onClick={() => { setPage("crew"); setOpen(false); }}
                className="mt-1 text-xs text-gray-400 hover:text-gray-700 underline underline-offset-2 text-left">
                crew check-in
              </button>
              {pinPrompt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setPinPrompt(false)}>
                  <div className="w-full max-w-xs rounded-xl bg-white shadow-2xl p-5" onClick={(e) => e.stopPropagation()}>
                    <div className="font-bold mb-1" style={{ color: CONFIG.primary }}>Owner console</div>
                    <p className="text-xs text-gray-500 mb-3">Management only. Enter the access code.</p>
                    <input type="password" value={pin} onChange={(e) => setPin(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && tryPin()}
                      autoFocus className={"w-full px-3 py-2 rounded-lg border text-sm mb-2 focus:outline-none " + (pinError ? "border-red-400 bg-red-50" : "border-black/10 focus:border-green-700")}
                      placeholder="Access code" />
                    {pinError && <div className="text-xs text-red-600 mb-2 leading-relaxed">{pinError}</div>}
                    <button onClick={tryPin} disabled={pinBusy}
                      className={"w-full text-white font-bold rounded-lg px-4 py-2 text-sm " + (pinBusy ? "opacity-60" : "")}
                      style={{ background: CONFIG.primary }}>
                      {pinBusy ? "Checking..." : "Unlock"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
      {/* Main content - same structure as the original sidebar layout;
          on the console page the content scrolls within the viewport box */}
      <main className={"relative z-0 flex-1 p-10 transition-all duration-200 " + (page === "console" ? "h-screen overflow-y-auto" : "")} style={{ marginLeft: open ? 240 : 56 }}>
        {/* floating quote button: fixed in the upper-right corner on every
            customer page, stays put while the page scrolls */}
        {page !== "console" && (
          <button type="button" onClick={() => goQuote()}
            className="fixed top-4 right-4 z-40 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg hover:scale-105 transition-transform"
            style={{ background: CONFIG.accent }}>
            Get a Free Quote
          </button>
        )}
        {PAGES[page]}
        {page !== "about" && page !== "console" && <Footer />}
      </main>
    </div>
  );
}