/* മഹോത്സവങ്ങൾ: index-test.html, event.html, theyyamkettu.html എന്നിവ പൊതുവായി ഉപയോഗിക്കുന്ന ഫയൽ */
(function () {
"use strict";
var Q = new URLSearchParams(location.search), DEMO = Q.get("demo") === "1";
var LANG = "ml";
try { LANG = localStorage.getItem("theyyam_lang") || Q.get("lang") || "ml"; } catch (e) {}
if (!/^(ml|en|hi)$/.test(LANG)) LANG = "ml";

var TX = {
ml: {pk:"പെരുങ്കളിയാട്ടം", tk:"തെയ്യംകെട്ട്", left:"ഇനി {n} ദിവസം", tom:"നാളെ തുടങ്ങും", day:"ഇന്ന് {n}-ാം ദിവസം", over:"സമാപിച്ചു", more:"കൂടുതൽ അറിയാൻ ക്ലിക്ക് ചെയ്യൂ", today:"ഇന്ന്", tomorrow:"നാളെ", next:"അടുത്തത്", now:"ഇന്ന് {n} സ്ഥലത്ത് നടക്കുന്നു", rit:"ചടങ്ങുകൾ", cul:"കലാപരിപാടി", live:"ലൈവ് കാണാം", map:"വഴി", call:"വിളിക്കാം", share:"ഷെയർ", notice:"നോട്ടീസ്", soon:"വിവരം ലഭ്യമാകുമ്പോൾ ചേർക്കും", guest:"വിശിഷ്ടാതിഥി", dayN:"ദിവസം {n}", all:"എല്ലാം", home:"← തെയ്യം കലണ്ടർ", none:"വിവരങ്ങൾ ലഭ്യമല്ല", load:"ലോഡ് ചെയ്യുന്നു…", copied:"കോപ്പി ചെയ്തു", demo:"ഇത് മാതൃകാ (demo) വിവരങ്ങളാണ്"},
en: {pk:"Perumkaliyattam", tk:"Theyyam Kettu", left:"{n} days to go", tom:"Starts tomorrow", day:"Today is day {n}", over:"Concluded", more:"Click to know more", today:"Today", tomorrow:"Tomorrow", next:"Next", now:"On today at {n} place(s)", rit:"Rituals", cul:"Cultural programmes", live:"Watch live", map:"Directions", call:"Call", share:"Share", notice:"Notice", soon:"Details will be added when available", guest:"Special guest", dayN:"Day {n}", all:"All", home:"← Theyyam Calendar", none:"No details available", load:"Loading…", copied:"Copied", demo:"This is sample (demo) data"},
hi: {pk:"पेरुम्कलियाट्टम", tk:"तेय्यमकेट्टु", left:"{n} दिन बाकी", tom:"कल से शुरू", day:"आज {n}वाँ दिन", over:"समाप्त", more:"अधिक जानने के लिए क्लिक करें", today:"आज", tomorrow:"कल", next:"अगला", now:"आज {n} जगह जारी", rit:"अनुष्ठान", cul:"सांस्कृतिक कार्यक्रम", live:"लाइव देखें", map:"रास्ता", call:"कॉल", share:"शेयर", notice:"सूचना", soon:"जानकारी मिलने पर जोड़ी जाएगी", guest:"विशेष अतिथि", dayN:"दिन {n}", all:"सभी", home:"← तेय्यम कैलेंडर", none:"जानकारी उपलब्ध नहीं", load:"लोड हो रहा है…", copied:"कॉपी हो गया", demo:"यह नमूना (demo) जानकारी है"}
};
function T(k, n) { return (TX[LANG][k] || TX.ml[k]).replace("{n}", n); }
function L(e, k) {
  var s = LANG === "hi" ? ["_h", "_e"] : LANG === "en" ? ["_e"] : [];
  for (var i = 0; i < s.length; i++) if (String(e[k + s[i]] || "").trim()) return String(e[k + s[i]]).trim();
  return String(e[k] || "").trim();
}
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function yes(v) { return String(v || "").trim().toLowerCase() === "yes"; }
function midnight(d) { d.setHours(0, 0, 0, 0); return d; }
function today() { return midnight(new Date()); }
function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return midnight(x); }
function diff(a, b) { return Math.round((a - b) / 864e5); }
function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function parseDate(s) {
  s = String(s || "").trim();
  if (!s) return null;
  if (/Z$/.test(s)) return midnight(new Date(s));
  var p = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  return p ? new Date(+p[1], p[2] - 1, +p[3]) : null;
}
function fmt(d) { return d.toLocaleDateString(LANG + "-IN", {day: "numeric", month: "long"}); }
function range(e) { return (e.e > e.s ? fmt(e.s) + " – " + fmt(e.e) : fmt(e.s)) + " " + e.s.getFullYear(); }
function phase(e) {
  var t = today(), n = diff(e.s, t);
  if (e.e < t) return {k: "over", text: T("over")};
  if (n > 1) return {k: "before", text: T("left", n)};
  if (n === 1) return {k: "before", text: T("tom")};
  return {k: "on", text: T("day", diff(t, e.s) + 1)};
}
function safeUrl(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  return u;
}
function imageUrl(u) {
  u = String(u || "").trim();
  if (!u) return "";
  var w = /^https?:\/\/(?:raw\.githubusercontent\.com|github\.com)\/theyyamwiki\/(?:Notice|theyyam-calendar)\/(?:(?:blob|raw)\/)?(?:refs\/heads\/)?[^\/]+\/(?:notices\/)?(.+?)(?:\?.*)?$/i.exec(u);
  if (w) return "https://raw.githubusercontent.com/theyyamwiki/Notice-webp/main/" + w[1].replace(/\.(png|jpe?g)$/i, ".webp");
  var d = /\/d\/([\w-]+)/.exec(u) || /[?&]id=([\w-]+)/.exec(u);
  return d ? "https://drive.google.com/thumbnail?id=" + d[1] + "&sz=w1000" : safeUrl(u);
}

/* ---------- ചടങ്ങുകൾ: "D1: 18:00 പേര്, പേര്; D2 upto D4: ..." ---------- */
function items(seg) {
  return String(seg).split(/[;\n]+/).map(function (part) {
    var s = part.trim(), m, time = "";
    if (s.charAt(0) === "*") s = s.slice(1).trim();
    if ((m = /^(\d{1,2})[:.](\d{2})(?:\s*[-–]\s*\d{1,2}[:.]\d{2})?\s*/.exec(s))) {
      var h = +m[1];
      time = (h % 12 || 12) + ":" + m[2] + " " + (h < 12 ? "AM" : "PM");
      s = s.slice(m[0].length);
    } else if ((m = /^(പുലർച്ചെ|രാവിലെ|ഉച്ചയ്ക്ക്|ഉച്ചക്ക്|വൈകുന്നേരം|വൈകീട്ട്|രാത്രി|തുടർന്ന്)\s*/.exec(s))) {
      time = m[1]; s = s.slice(m[0].length);
    }
    return {time: time, name: s.trim()};
  }).filter(function (x) { return x.name; });
}
function schedule(e) {
  /* theyyam.csv-ൽ വരികൾ ഉണ്ടെങ്കിൽ അത്; ഇല്ലെങ്കിൽ description-ലെ D1, D2 */
  if (e.th && e.th.length) {
    var by = {};
    e.th.forEach(function (r) {
      var n = diff(parseDate(r.date), e.s) + 1;
      (by[n] = by[n] || []).push({time: clock(r.time), name: L(r, "name")}); /* ഫയലിലെ ക്രമം തന്നെ: അർദ്ധരാത്രി കഴിഞ്ഞവ അതേ ദിവസത്തിൽ */
    });
    return {days: by, note: ""};
  }
  var raw = L(e, "description"), days = {}, total = diff(e.e, e.s) + 1;
  var re = /(?:^|[\s;,.])D\s?(\d{1,2})(?:\s*(?:upto|up\s*to|to|till|until|[-–—])\s*D?\s?(\d{1,2}))?\s*:/gi, marks = [], m;
  if (!/D\s?\d{1,2}\s*[:\-–—ut]/i.test(raw) && LANG !== "ml") raw = String(e.description || "").trim();
  while ((m = re.exec(raw))) marks.push({a: +m[1], b: +(m[2] || m[1]), cut: m.index, from: m.index + m[0].length});
  marks.forEach(function (x, i) {
    var list = items(raw.slice(x.from, i + 1 < marks.length ? marks[i + 1].cut : raw.length));
    for (var n = x.a; n <= Math.min(x.b, 31); n++) if (list.length) days[n] = (days[n] || []).concat(list);
  });
  if (!marks.length && /^\d{1,2}[:.]\d{2}/.test(raw)) for (var n = 1; n <= Math.min(total, 31); n++) days[n] = items(raw);
  return {days: days, note: marks.length ? raw.slice(0, marks[0].cut).trim() : (Object.keys(days).length ? "" : raw)};
}

/* ---------- ഡാറ്റ ---------- */
function prepare(rows) {
  return rows.filter(function (e) {
    e.s = parseDate(e.start_date); e.e = parseDate(e.end_date);
    var st = String(e.status || e["Confirm Status"] || "").trim().toLowerCase();
    return e.s && e.e && String(e.kavu_name || "").trim() && /^(yes|y|confirmed|true)$/.test(st);
  }).sort(function (a, b) { return a.s - b.s; });
}
function decode(text) {
  try {
    var bin = atob(text.trim()), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var out = new TextDecoder("utf-8").decode(bytes);
    if (out.indexOf("kavu_") > -1) return out;
  } catch (e) {}
  return text;
}
function csv(file) {
  return fetch(file + "?_=" + Date.now()).then(function (r) {
    if (!r.ok) throw new Error(file);
    return r.text();
  }).then(function (t) {
    return Papa.parse(decode(t), {header: true, skipEmptyLines: true, transformHeader: function (h) { return h.trim(); }}).data;
  });
}
function demo() {
  function row(id, type, name, place, district, from, len) {
    var o = {kavu_id: id, kavu_name: name, place: place, district: district, status: "yes",
      start_date: ymd(addDays(today(), from)), end_date: ymd(addDays(today(), from + len - 1)),
      description: "D1: 10:00 കലവറ നിറയ്ക്കൽ; 18:00 തോറ്റം; D2 upto D" + len + ": 06:00 തെയ്യം പുറപ്പാട്; 13:00 അന്നദാനം; 19:00 വെള്ളാട്ടം",
      theyyam_list: "മാതൃകാ തെയ്യം", scroll_box: "ഇത് മാതൃകാ അറിയിപ്പാണ്", cultural_scroll: "കലാപരിപാടി മാതൃകാ അറിയിപ്പ്",
      live_video_link: "", cultural_live_link: "", googlemap_link: "", contact_no: "", image_url: ""};
    o[type] = "yes"; return o;
  }
  return [
    row("D1", "perumkaliyattam", "മാതൃകാ കാവ് 1", "സ്ഥലം എ", "കണ്ണൂർ", -1, 4),
    row("D2", "perumkaliyattam", "മാതൃകാ കാവ് 2", "സ്ഥലം ബി", "കാസർഗോഡ്", 12, 4),
    row("D3", "perumkaliyattam", "മാതൃകാ കാവ് 3", "സ്ഥലം സി", "കണ്ണൂർ", 40, 4),
    row("K1", "theyyam_kettu", "മാതൃകാ തറവാട് 1", "സ്ഥലം ഡി", "കാസർഗോഡ്", 8, 3),
    row("K2", "theyyam_kettu", "മാതൃകാ തറവാട് 2", "സ്ഥലം ഇ", "കാസർഗോഡ്", 20, 3),
    row("K3", "theyyam_kettu", "മാതൃകാ തറവാട് 3", "സ്ഥലം എഫ്", "കണ്ണൂർ", 33, 3)
  ];
}
function demoCultural() {
  var out = [];
  ["D1", "D2", "D3", "K1", "K2", "K3"].forEach(function (id) {
    var e = prepare(demo()).filter(function (x) { return x.kavu_id === id; })[0];
    out.push({kavu_id: id, date: ymd(e.s), time: "18:00", name: "സാംസ്കാരിക സമ്മേളനം (മാതൃക)", special_guest: "അതിഥി"});
    out.push({kavu_id: id, date: ymd(addDays(e.s, 1)), time: "20:00", name: "ഗാനമേള (മാതൃക)", special_guest: ""});
  });
  return out;
}
function load() {
  var a = DEMO ? Promise.resolve(demo()) : csv("data.csv");
  var b = DEMO ? Promise.resolve(demoCultural()) : csv("cultural.csv").catch(function () { return []; });
  var c = DEMO ? Promise.resolve([]) : csv("scroll.csv").catch(function () { return []; });
  var th = DEMO ? Promise.resolve([]) : csv("theyyam.csv").catch(function () { return []; });
  return Promise.all([a, b, c, th]).then(function (r) {
    var events = prepare(r[0]);
    events.forEach(function (e) { /* scroll.csv-ലെ live, cultural_live വരികൾ */
      [["live", "live_video_link"], ["cultural_live", "cultural_live_link"]].forEach(function (p) {
        liveOnly(r[2], p[0]).forEach(function (x) { if (mine(x, e)) e[p[1]] = x.message; });
      });
    });
    attach(events, r[3]);
    return {events: events, cultural: r[1], scroll: r[2]};
  });
}
function attach(events, rows) {
  events.forEach(function (e) {
    e.th = rows.filter(function (r) {
      var d = parseDate(r.date);
      return d && mine(r, e) && d >= addDays(e.s, -30) && d <= addDays(e.e, 7) && String(r.name || "").trim();
    });
  });
}
/* live വരികൾ: date ഒഴിഞ്ഞതോ ഇന്നത്തേതോ; message-ൽ ലിങ്ക്. ഇന്നത്തെ തീയതിയുള്ളതിന് മുൻഗണന */
function liveOnly(rows, type) {
  var now = ymd(today());
  return rows.filter(function (r) {
    var d = String(r.date || "").trim();
    return String(r.type || "").trim() === type && String(r.message || "").trim() && (!d || (parseDate(d) && ymd(parseDate(d)) === now));
  }).sort(function (a, b) { return (a.date ? 1 : 0) - (b.date ? 1 : 0); });
}
function key(e) { return String(e.kavu_id || e.kavu_name || "").trim(); }
function ofType(list, type) {
  var t = today();
  return list.filter(function (e) { return yes(e[type]) && e.e >= t; }).sort(function (a, b) { return a.s - b.s; });
}
function withDemo(url) { return url + (DEMO ? (url.indexOf("?") < 0 ? "?" : "&") + "demo=1" : ""); }

/* ---------- രൂപം ---------- */
var css = document.createElement("style");
css.textContent =
".mj{margin:16px 0}.mj-pk{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px}" +
".mj-box{display:flex;flex-direction:column;gap:5px;padding:12px;border:2px solid #e5b23a;border-radius:12px;background:linear-gradient(150deg,#7f1010,#3a0505);color:#fff8e1;text-align:center;text-decoration:none;line-height:1.5;min-width:0}" +
".mj-tag{align-self:center;background:#e5b23a;color:#3a0505;border-radius:20px;padding:0 12px;font-size:.78em;font-weight:700}" +
".mj-name{font-size:1.08em;font-weight:800;color:#ffe082}.mj-sub{font-size:.82em;opacity:.9}" +
".mj-count{font-size:1.25em;font-weight:800;background:rgba(0,0,0,.35);border-radius:8px;padding:3px}" +
".mj-rit{text-align:left;font-size:.8em;border-top:1px dashed #e5b23a;padding-top:5px}.mj-rit b{color:#ffe082}" +
".mj-more{margin-top:auto;font-size:.8em;font-weight:700;text-decoration:underline;color:#ffe082}" +
".mj-tk{background:linear-gradient(150deg,#1b5e20,#0b2e0e)}" +
".mj-head{background:linear-gradient(150deg,#7f1010,#3a0505);color:#fff8e1;text-align:center;padding:14px;border-radius:12px;border:2px solid #e5b23a}.mj-head h1{color:#ffe082;font-size:1.4em;margin:6px 0}" +
".mj-back{display:inline-block;margin:0 0 8px;color:#7a1414;font-weight:700;text-decoration:none}" +
".mj-tabs{display:flex;gap:6px;margin:10px 0;flex-wrap:wrap}.mj-tabs button{flex:1;min-height:42px;border:2px solid #c62828;border-radius:8px;background:#fff;color:#c62828;font:inherit;font-weight:700;cursor:pointer}.mj-tabs button.on{background:#c62828;color:#fff}" +
".mj-scroll{overflow:hidden;white-space:nowrap;background:#1b5e20;color:#fff;padding:6px 0;margin:8px 0;font-weight:700}.mj-scroll span{display:inline-block;padding-left:100%;animation:mjs 25s linear infinite}@keyframes mjs{to{transform:translateX(-100%)}}" +
".mj-day{border:1px solid #e0c98a;border-radius:10px;margin:10px 0;background:#fffdf5;overflow:hidden}.mj-day h3{margin:0;padding:7px 10px;background:#f0d9a0;color:#7a1414;font-size:.95em}.mj-day.on{border:2px solid #2e7d32}" +
".mj-row{display:grid;grid-template-columns:84px 1fr;gap:8px;padding:7px 10px;border-top:1px dashed #e8d9a8}.mj-row i{font-style:normal;font-weight:700;color:#c62828;font-size:.85em}" +
".mj-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0}.mj-acts a,.mj-acts button{border:0;border-radius:8px;padding:9px 14px;background:#00695c;color:#fff;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.mj-acts .red{background:#c62828}" +
".mj-img{width:100%;height:auto;border-radius:8px}.mj-empty{text-align:center;color:#777;padding:14px}" +
".mj-demo{background:#fff59d;color:#5d4037;text-align:center;font-weight:700;padding:6px;border-radius:8px;margin-bottom:8px}" +
".mj-item{border:1px solid #d9b45a;border-radius:10px;margin:8px 0;background:#fff}.mj-item summary{padding:10px;cursor:pointer;line-height:1.6}.mj-item summary b{color:#1b5e20}.mj-item summary em{float:right;font-style:normal;font-weight:700;color:#c62828}.mj-body{padding:0 10px 10px}";
document.head.appendChild(css);

/* ---------- ഹോം പേജ് ബോക്സുകൾ ---------- */
function dayLine(sc, n, label) {
  var l = sc.days[n];
  if (!l) return "";
  return "<div><b>" + esc(label) + ":</b> " + esc(l.slice(0, 3).map(function (x) { return (x.time ? x.time + " " : "") + x.name; }).join(", ")) + (l.length > 3 ? " …" : "") + "</div>";
}
function renderHome(host, events) {
  var pk = ofType(events, "perumkaliyattam").slice(0, 3), tk = ofType(events, "theyyam_kettu"), h = "";
  if (pk.length) h += '<div class="mj-pk">' + pk.map(function (e) {
    var p = phase(e), rit = "";
    if (p.k === "on") {
      var sc = schedule(e), n = diff(today(), e.s) + 1;
      rit = dayLine(sc, n, T("today")) + dayLine(sc, n + 1, T("tomorrow"));
    }
    return '<a class="mj-box" href="' + esc(withDemo("event.html?k=" + encodeURIComponent(key(e)))) + '"><span class="mj-tag">' + esc(T("pk")) + '</span><span class="mj-name">' + esc(L(e, "kavu_name")) + '</span><span class="mj-sub">' + esc(L(e, "place")) + "<br>" + esc(range(e)) + '</span><span class="mj-count">' + esc(p.text) + "</span>" + (rit ? '<div class="mj-rit">' + rit + "</div>" : "") + '<span class="mj-more">' + esc(T("more")) + "</span></a>";
  }).join("") + "</div>";
  if (tk.length) {
    var on = tk.filter(function (e) { return e.s <= today(); }), nx = tk.filter(function (e) { return e.s > today(); })[0];
    h += '<a class="mj-box mj-tk" href="' + esc(withDemo("theyyamkettu.html")) + '"><span class="mj-name">' + esc(T("tk")) + " (" + tk.length + ")</span>" +
      (on.length ? '<span class="mj-count">' + esc(T("now", on.length)) + "</span>" : "") +
      (nx ? '<span class="mj-sub">' + esc(T("next") + ": " + L(nx, "kavu_name") + ", " + L(nx, "place") + " · " + phase(nx).text) + "</span>" : "") +
      '<span class="mj-more">' + esc(T("more")) + "</span></a>";
  }
  if (h && DEMO) h = '<div class="mj-demo">' + esc(T("demo")) + "</div>" + h;
  host.innerHTML = h;
}

/* ---------- വിശദാംശങ്ങൾ ---------- */
function mine(row, e) { var k = String(row.kavu_id || "").trim(); return !!k && (k === key(e) || k === String(e.kavu_name || "").trim()); }
/* scroll.csv: ഇന്നത്തെ അറിയിപ്പ്; ഇല്ലെങ്കിൽ അടുത്ത തീയതിയിലേത്; എല്ലാം കഴിഞ്ഞാൽ ഒന്നുമില്ല. വരി ഒന്നുമില്ലെങ്കിൽ ഷീറ്റിലെ പൊതു അറിയിപ്പ്. */
function scrollText(e, rows, type, fallback) {
  var list = (rows || []).filter(function (r) {
    var d = parseDate(r.date);
    return d && mine(r, e) && String(r.type || "").trim() === type && d >= addDays(e.s, -30) && d <= addDays(e.e, 7);
  });
  if (!list.length) return fallback;
  var next = list.map(function (r) { return ymd(parseDate(r.date)); }).filter(function (d) { return d >= ymd(today()); }).sort()[0];
  if (!next) return "";
  var label = next === ymd(today()) ? T("today") : fmt(parseDate(next));
  return label + ": " + list.filter(function (r) { return ymd(parseDate(r.date)) === next; }).map(function (r) { return L(r, "message"); }).join("   •   ");
}
function clock(v) {
  var m = /^(\d{1,2})[:.](\d{2})(?::\d{2})?$/.exec(String(v || "").trim());
  return m ? (+m[1] % 12 || 12) + ":" + m[2] + " " + (+m[1] < 12 ? "AM" : "PM") : String(v || "");
}
function ticker(text) { return text ? '<div class="mj-scroll"><span>' + esc(text) + "</span></div>" : ""; }
function liveBtn(u) { u = safeUrl(u); return u ? '<div class="mj-acts"><a class="red" href="' + esc(u) + '" target="_blank" rel="noopener">🔴 ' + esc(T("live")) + "</a></div>" : ""; }
function dayBlock(date, title, rows) {
  return '<div class="mj-day' + (ymd(date) === ymd(today()) ? " on" : "") + '"><h3>' + esc(title + date.toLocaleDateString(LANG + "-IN", {weekday: "long", day: "numeric", month: "long"})) + "</h3>" + rows + "</div>";
}
function rituals(e, news) {
  var sc = schedule(e), h = ticker(scrollText(e, news, "ritual", L(e, "scroll_box"))) + liveBtn(e.live_video_link);
  var ann = L(e, "thirumuttam").replace(/<[^>]*>/g, " ").trim();
  if (ann) h += '<div class="mj-day"><div class="mj-row" style="display:block">' + esc(ann) + "</div></div>";
  Object.keys(sc.days).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
    h += dayBlock(addDays(e.s, n - 1), n > 0 ? T("dayN", n) + " · " : "", sc.days[n].map(function (x) { return '<div class="mj-row"><i>' + esc(x.time) + "</i><span>" + esc(x.name) + "</span></div>"; }).join(""));
  });
  if (sc.note) h += "<p>" + esc(sc.note) + "</p>";
  if (!Object.keys(sc.days).length && !sc.note) h += '<div class="mj-empty">' + esc(T("soon")) + "</div>";
  var img = imageUrl(L(e, "image_url"));
  if (img) h += "<h3>" + esc(T("notice")) + '</h3><img class="mj-img" loading="lazy" src="' + esc(img) + '" alt="' + esc(T("notice")) + '">';
  return h;
}
function cultural(e, all, news) {
  var h = ticker(scrollText(e, news, "cultural", L(e, "cultural_scroll"))) + liveBtn(e.cultural_live_link), by = {};
  all.forEach(function (c) {
    var d = parseDate(c.date);
    if (!d || !mine(c, e)) return;
    if (d < addDays(e.s, -30) || d > addDays(e.e, 7)) return; /* മറ്റ് വർഷത്തെ പരിപാടികൾ ഒഴിവാക്കാൻ */
    (by[ymd(d)] = by[ymd(d)] || []).push(c);
  });
  var keys = Object.keys(by).sort();
  keys.forEach(function (k) {
    by[k].sort(function (a, b) { var x = String(a.time), y = String(b.time);
      return /^\d/.test(x) && /^\d/.test(y) ? x.padStart(5, "0").localeCompare(y.padStart(5, "0")) : 0; /* സമയമില്ലാത്തവ ഷീറ്റിലെ ക്രമത്തിൽ */ });
    h += dayBlock(parseDate(k), "", by[k].map(function (c) {
      var g = L(c, "special_guest");
      return '<div class="mj-row"><i>' + esc(clock(c.time)) + "</i><span>" + esc(L(c, "name")) + (g ? "<br><small>" + esc(T("guest") + ": " + g) + "</small>" : "") + "</span></div>";
    }).join(""));
  });
  return keys.length ? h : h + '<div class="mj-empty">' + esc(T("soon")) + "</div>";
}
function actions(e, url) {
  var map = safeUrl(e.googlemap_link), tel = String(e.contact_no || "").split(/[\/,]/)[0].replace(/[^\d+]/g, ""), h = "";
  if (map) h += '<a href="' + esc(map) + '" target="_blank" rel="noopener">📍 ' + esc(T("map")) + "</a>";
  if (tel) h += '<a href="tel:' + esc(tel) + '">📞 ' + esc(T("call")) + "</a>";
  var text = "*" + L(e, "kavu_name") + "*\n" + L(e, "place") + "\n" + range(e) + "\n" + new URL(url, location.href).href;
  h += '<button type="button" data-share="' + esc(text) + '">' + esc(T("share")) + "</button>";
  return '<div class="mj-acts">' + h + "</div>";
}
function detail(e, all, url, news) {
  return actions(e, url) +
    '<div class="mj-tabs"><button type="button" class="on" data-tab="r">' + esc(T("rit")) + '</button><button type="button" data-tab="c">' + esc(T("cul")) + "</button></div>" +
    '<div data-pane="r">' + rituals(e, news) + '</div><div data-pane="c" hidden>' + cultural(e, all, news) + "</div>";
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-tab],[data-share]");
  if (!b) return;
  if (b.hasAttribute("data-share")) {
    var text = b.getAttribute("data-share");
    if (navigator.share) navigator.share({text: text}).catch(function () {});
    else window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
    return;
  }
  var tabs = b.parentNode, root = tabs.parentNode, v = b.getAttribute("data-tab");
  tabs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
  root.querySelectorAll("[data-pane]").forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== v; });
});

/* ---------- ഭാഷ, ഫോട്ടോ ഗാലറി, വീഡിയോ, അപ്‌ലോഡ് ---------- */
var UPLOAD_URL = ""; /* Apps Script web app /exec ലിങ്ക് ഇവിടെ */
var GAL = "https://raw.githubusercontent.com/theyyamwiki/Perumkaliyattam2027/main/";
var GX = {ml:["ഫോട്ടോ ഗാലറി","വീഡിയോ","ഫോട്ടോ / വീഡിയോ ചേർക്കുക","അപ്‌ലോഡ് കോഡ്","പേര്","വീഡിയോ ലിങ്ക്","അപ്‌ലോഡ് ചെയ്യുക","അപ്‌ലോഡ് ചെയ്യുന്നു…","ചേർത്തു. 5 മിനിറ്റിനകം കാണാം","ഫോട്ടോകൾ ഉടൻ ചേർക്കും"],
en:["Photo gallery","Videos","Add photo / video","Upload code","Your name","Video link","Upload","Uploading…","Added. Visible within 5 minutes","Photos coming soon"],
hi:["फोटो गैलरी","वीडियो","फोटो / वीडियो जोड़ें","अपलोड कोड","आपका नाम","वीडियो लिंक","अपलोड करें","अपलोड हो रहा है…","जोड़ा गया। 5 मिनट में दिखेगा","फोटो जल्द आएँगी"]};
function langBar(host) {
  var d = document.createElement("div"); d.className = "mj-tabs";
  [["ml","മലയാളം"],["en","English"],["hi","हिन्दी"]].forEach(function (x) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; if (x[0] === LANG) b.className = "on";
    b.onclick = function () { try { localStorage.setItem("theyyam_lang", x[0]); } catch (e) {} location.reload(); };
    d.appendChild(b);
  });
  host.insertBefore(d, host.firstChild);
}
function video(u) {
  u = safeUrl(u);
  var y = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|shorts\/|embed\/))([\w-]{11})/.exec(u);
  return y ? '<iframe loading="lazy" allowfullscreen title="video" style="width:100%;aspect-ratio:16/9;border:0;border-radius:8px;margin-bottom:8px" src="https://www.youtube-nocookie.com/embed/' + y[1] + '"></iframe>'
    : '<p><a href="' + esc(u) + '" target="_blank" rel="noopener">▶ ' + esc(u) + "</a></p>";
}
function shrink(file) {
  return createImageBitmap(file).then(function (im) {
    var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1];
  });
}
function gallery(box, e, news) {
  var x = GX[LANG], dir = String(e.kavu_id || "").trim().replace(/[^\w-]/g, "_") || "general";
  fetch(GAL + dir + "/gallery.json?_=" + Date.now()).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (list) {
    var ph = list.filter(function (i) { return i.file; });
    var vd = list.filter(function (i) { return i.video; }).map(function (i) { return i.video; })
      .concat((news || []).filter(function (r) { return String(r.type).trim() === "video" && mine(r, e); }).map(function (r) { return r.message; }));
    var h = "<h3>📷 " + x[0] + "</h3>" + (ph.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px">' + ph.map(function (i) {
      var s = esc(GAL + dir + "/" + i.file);
      return '<a href="' + s + '" target="_blank" rel="noopener" title="' + esc(i.by || "") + '"><img loading="lazy" alt="' + esc(i.by || x[0]) + '" src="' + s + '" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px"></a>';
    }).join("") + "</div>" : '<div class="mj-empty">' + x[9] + "</div>");
    if (vd.length) h += "<h3>🎥 " + x[1] + "</h3>" + vd.map(video).join("");
    if (UPLOAD_URL) {
      var st = 'style="display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:9px;font:inherit"';
      h += "<details class=\"mj-item\"><summary><b>➕ " + x[2] + '</b></summary><div class="mj-body"><input id="gK" type="password" placeholder="' + x[3] + '" ' + st + '><input id="gN" placeholder="' + x[4] + '" ' + st + '><input id="gF" type="file" accept="image/*" multiple ' + st + '><input id="gV" type="url" placeholder="' + x[5] + '" ' + st + '><div class="mj-acts"><button type="button" id="gB">' + x[6] + '</button></div><div id="gS" role="status"></div></div></details>';
    }
    box.innerHTML = h;
    var b = box.querySelector("#gB"); if (!b) return;
    function v(id) { return box.querySelector(id).value.trim(); }
    function send(d) {
      d.kavu = dir; d.key = v("#gK"); d.by = v("#gN");
      return fetch(UPLOAD_URL, {method: "POST", body: JSON.stringify(d)}).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw new Error(r.error); });
    }
    b.onclick = function () {
      var files = [].slice.call(box.querySelector("#gF").files), s = box.querySelector("#gS"), q = Promise.resolve();
      if (!files.length && !v("#gV")) return;
      b.disabled = true; s.textContent = x[7];
      files.forEach(function (f) { q = q.then(function () { return shrink(f); }).then(function (data) { return send({image: data}); }); });
      if (v("#gV")) q = q.then(function () { return send({video: v("#gV")}); });
      q.then(function () { s.textContent = x[8]; box.querySelector("#gF").value = box.querySelector("#gV").value = ""; })
       .catch(function (err) { s.textContent = "⚠️ " + err.message; }).then(function () { b.disabled = false; });
    };
  });
}

/* ---------- രണ്ട് പേജുകൾ ---------- */
function shell(host) {
  document.documentElement.lang = LANG;
  host.innerHTML = '<a class="mj-back" href="' + esc(withDemo("index.html")) + '">' + esc(T("home")) + "</a>" + (DEMO ? '<div class="mj-demo">' + esc(T("demo")) + "</div>" : "") + '<div id="mjMain"><div class="mj-empty">' + esc(T("load")) + "</div></div>";
  return host.querySelector("#mjMain");
}
function fail(main) { return function (err) { console.error(err); main.innerHTML = '<div class="mj-empty">' + esc(T("none")) + "</div>"; }; }
function eventPage(host) {
  var main = shell(host), id = String(Q.get("k") || "").trim();
  langBar(host);
  load().then(function (d) {
    var mine = d.events.filter(function (e) { return key(e) === id && yes(e.perumkaliyattam); });
    var e = mine.filter(function (x) { return x.e >= today(); })[0] || mine[mine.length - 1];
    if (!e) return fail(main)("not found");
    document.title = L(e, "kavu_name") + " - " + T("pk");
    main.innerHTML = '<div class="mj-head"><span class="mj-tag">' + esc(T("pk")) + "</span><h1>" + esc(L(e, "kavu_name")) + "</h1><div>" + esc([L(e, "place"), L(e, "district")].filter(Boolean).join(", ")) + "<br>" + esc(range(e)) + '</div><div class="mj-count">' + esc(phase(e).text) + "</div></div><div>" + detail(e, d.cultural, withDemo("event.html?k=" + encodeURIComponent(id)), d.scroll) + "</div><div id=\"mjGal\"></div>";
    gallery(main.querySelector("#mjGal"), e, d.scroll);
  }).catch(fail(main));
}
function kettuPage(host) {
  var main = shell(host), district = "";
  document.title = T("tk");
  load().then(function (d) {
    var t = today();
    var list = d.events.filter(function (e) { return yes(e.theyyam_kettu) && e.e >= addDays(t, -180); });
    var order = list.filter(function (e) { return e.e >= t; }).concat(list.filter(function (e) { return e.e < t; }).reverse());
    var dists = [];
    order.forEach(function (e) { var x = L(e, "district"); if (x && dists.indexOf(x) < 0) dists.push(x); });
    var news = order.filter(function (e) { return e.e >= t; }).map(function (e) { var x = scrollText(e, d.scroll, "ritual", L(e, "scroll_box")); return x ? L(e, "kavu_name") + " - " + x : ""; }).filter(Boolean).join("   •   ");
    function draw() {
      var rows = order.filter(function (e) { return !district || L(e, "district") === district; });
      main.querySelector("#mjList").innerHTML = rows.map(function (e) {
        return '<details class="mj-item"><summary><em>' + esc(phase(e).text) + "</em><b>" + esc(L(e, "kavu_name")) + "</b><br>" + esc([L(e, "place"), L(e, "district")].filter(Boolean).join(", ")) + "<br><small>" + esc(range(e)) + '</small></summary><div class="mj-body">' + detail(e, d.cultural, withDemo("theyyamkettu.html"), d.scroll) + "</div></details>";
      }).join("") || '<div class="mj-empty">' + esc(T("none")) + "</div>";
    }
    main.innerHTML = '<div class="mj-head"><h1>' + esc(T("tk")) + " (" + order.length + ")</h1></div>" + ticker(news) +
      '<div class="mj-tabs" id="mjDist">' + [""].concat(dists).map(function (x) { return '<button type="button" data-d="' + esc(x) + '"' + (x ? "" : ' class="on"') + ">" + esc(x || T("all")) + "</button>"; }).join("") + '</div><div id="mjList"></div>';
    main.querySelector("#mjDist").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-d]");
      if (!b) return;
      district = b.getAttribute("data-d");
      this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      draw();
    });
    draw();
  }).catch(fail(main));
}

window.Major = {
  liveRows: function () { return csv("scroll.csv").then(function (rows) { return liveOnly(rows, "live").map(function (r) { return {kavu_id: r.kavu_id, live_video_link: r.message}; }); }).catch(function () { return []; }); },
  home: function (host, events) {
    if (DEMO) return renderHome(host, prepare(demo()));
    var list = prepare(events.map(function (r) { return Object.assign({}, r); })); /* തീയതികൾ തയ്യാറാക്കണം */
    renderHome(host, list);
    csv("theyyam.csv").then(function (rows) { attach(list, rows); renderHome(host, list); }).catch(function () {});
  },
  eventPage: eventPage,
  kettuPage: kettuPage
};
})();
