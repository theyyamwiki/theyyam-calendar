#!/usr/bin/env python3
"""
Theyyam Calendar - static page + SEO asset generator  (v2: rich kavu pages)
---------------------------------------------------------------------------
Builds, from data.csv (plain or base64-encoded, same as the website):

  kavu_pages/<slug>.html      English page   (one language per page)
  kavu_pages/<slug>-ml.html   Malayalam page
  kavu_pages/<slug>-hi.html   Hindi page
  sitemap.xml, robots.txt, kavu_slugs.json   (unchanged behaviour)

What is new in v2 (the page itself):
  * hero photo of the kavu (optional column  kavu_photo  - see below)
  * live status badge (Happening now / Starts in N days / Ended)
  * dates, kollavarsham, tags, notice image(s), notice text (scroll_box)
  * Google Maps / Call / WhatsApp-share buttons (+ sticky bar on phones)
  * theyyam cards WITH photos (from theyyam_photos.csv, same file the
    home page uses)
  * "More kavus in <district> around the same time" links
  * language switch links + hreflang tags (better for Google)
  * every piece of text is real static HTML, so Google can read it, and
    the pages are rebuilt automatically whenever data.csv changes.

OPTIONAL new sheet column:
  kavu_photo   one or more photo URLs of the kavu (separate several with a
               space, comma, | or new line). Google Drive share links,
               github.com/.../blob/... links and relative paths such as
               kavu-photos/abc.jpg all work. If the column is missing or
               empty, the page simply has no photo (nothing breaks).

USAGE (same as before - the GitHub Action already runs this):
    python3 generate_static_pages.py data.csv https://theyyamcalendar.in
"""

import base64
import csv
import json
import os
import re
import sys
from datetime import date
from html import escape as h
from io import StringIO
from urllib.parse import quote
from xml.sax.saxutils import escape as x

try:
    csv.field_size_limit(sys.maxsize)
except OverflowError:
    csv.field_size_limit(2**31 - 1)

OUTPUT_DIR = "kavu_pages"
SKIP_STATUS_VALUES = {"draft", "inactive", "hide", "no"}

TAG_COLUMNS = {
    "kativanur_veeran": "Kativanur Veeran",
    "kandanar_kelan": "Kandanar Kelan",
    "muchilot_bhagavathy": "Muchilot Bhagavathy",
    "perumkaliyattam": "Perumkaliyattam",
    "thalappoli": "Thalappoli",
    "theyyam_kettu": "Theyyam Kettu",
    "thulu_theyyam": "Thulu Theyyam",
    "mookambika_gulikan": "Mookambika Gulikan",
    "panchuruli": "Panchuruli",
    "kozhikode_district_theyyam": "Kozhikode District Theyyam",
    "theekuttichathan": "Theekuttichathan",
    "neeliyar_kottam": "Neeliyar Kottam",
    "parassini_madappura": "Parassini Madappura",
}
TRUE_VALUE = "yes"

PAGE_SUFFIX = {"en": "", "ml": "-ml", "hi": "-hi"}
OG_LOCALE = {"en": "en_IN", "ml": "ml_IN", "hi": "hi_IN"}
LANG_NAME = {"en": "English", "ml": "മലയാളം", "hi": "हिन्दी"}

# --------------------------------------------------------------------------
# Texts shown on the page, per language
# --------------------------------------------------------------------------
T = {
    "en": {
        "back": "Theyyam Calendar", "dates": "Dates", "place": "Place",
        "theyyams": "Theyyams", "kolla": "Kollavarsham year",
        "notice": "Notice", "notice_other": "Notice in another language",
        "about": "About this kavu", "contact": "Contact",
        "map": "Google Maps", "call": "Call", "share": "Share",
        "photos": "Photos", "more": "More kavus in {d} around the same time",
        "tap": "Tap the notice to open it full size",
        "announce": "Announcement", "upd": "Know something that is missing? Tell us",
        "tags": "Special", "perf": "Theyyams performed here",
        "live": "Happening now", "today": "Starts today", "tomorrow": "Starts tomorrow",
        "soon": "Starts in {n} days", "ended": "Ended", "kavu": "Kavu",
        "auto": "{t} will be performed at {n}, {p}{d}. Dates: {r}.",
        "share_txt": "{n} – {r}",
    },
    "ml": {
        "back": "തെയ്യം കലണ്ടർ", "dates": "തീയതി", "place": "സ്ഥലം",
        "theyyams": "തെയ്യങ്ങൾ", "kolla": "കൊല്ലവർഷം",
        "notice": "നോട്ടീസ്", "notice_other": "മറ്റ് ഭാഷയിലെ നോട്ടീസ്",
        "about": "ഈ കാവിനെക്കുറിച്ച്", "contact": "ബന്ധപ്പെടാൻ",
        "map": "ഗൂഗിൾ മാപ്പ്", "call": "വിളിക്കുക", "share": "ഷെയർ",
        "photos": "ഫോട്ടോകൾ", "more": "{d} ജില്ലയിലെ അടുത്ത ദിവസങ്ങളിലെ കാവുകൾ",
        "tap": "നോട്ടീസ് വലുതായി കാണാൻ അതിൽ തൊടുക",
        "announce": "അറിയിപ്പ്", "upd": "വിവരം വിട്ടുപോയോ? ഞങ്ങളെ അറിയിക്കൂ",
        "tags": "പ്രത്യേകത", "perf": "ഇവിടെ കെട്ടിയാടുന്ന തെയ്യങ്ങൾ",
        "live": "ഇപ്പോൾ നടക്കുന്നു", "today": "ഇന്ന് തുടങ്ങുന്നു", "tomorrow": "നാളെ തുടങ്ങുന്നു",
        "soon": "{n} ദിവസം കഴിഞ്ഞ് തുടങ്ങും", "ended": "കഴിഞ്ഞു", "kavu": "കാവ്",
        "auto": "{n}, {p}{d} {t} കെട്ടിയാടുന്നു. തീയതി: {r}.",
        "share_txt": "{n} – {r}",
    },
    "hi": {
        "back": "तेय्यम कैलेंडर", "dates": "तिथि", "place": "स्थान",
        "theyyams": "तेय्यम", "kolla": "कोल्लवर्षम",
        "notice": "सूचना", "notice_other": "दूसरी भाषा में सूचना",
        "about": "इस कावु के बारे में", "contact": "संपर्क",
        "map": "गूगल मैप", "call": "कॉल करें", "share": "शेयर",
        "photos": "फ़ोटो", "more": "{d} में आसपास की तिथियों के कावु",
        "tap": "सूचना को पूरा देखने के लिए उस पर टैप करें",
        "announce": "घोषणा", "upd": "कोई जानकारी छूट गई? हमें बताएं",
        "tags": "विशेष", "perf": "यहाँ होने वाले तेय्यम",
        "live": "अभी चल रहा है", "today": "आज शुरू", "tomorrow": "कल शुरू",
        "soon": "{n} दिन में शुरू", "ended": "समाप्त", "kavu": "कावु",
        "auto": "{n}, {p}{d} में {t} होंगे। तिथि: {r}।",
        "share_txt": "{n} – {r}",
    },
}

MONTHS = {
    "en": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    "ml": ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ", "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"],
    "hi": ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
}


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def is_truthy(value):
    return (value or "").strip().lower() == TRUE_VALUE


def to_direct_image_url(url, base_url=""):
    if not url:
        return ""
    url = str(url).strip()
    if not url:
        return ""
    g = re.match(r"https?://github\.com/([^/]+)/([^/]+)/(?:blob|raw)/([^?#]+)", url)
    if g:
        return f"https://raw.githubusercontent.com/{g.group(1)}/{g.group(2)}/{g.group(3)}"
    if base_url and not re.match(r"https?://", url) and not re.search(r"/d/|[?&]id=", url):
        return base_url.rstrip("/") + "/" + quote(re.sub(r"^(\./|/)+", "", url), safe="/%")
    m = re.search(r"/d/([a-zA-Z0-9_-]+)", url) or re.search(r"[?&]id=([a-zA-Z0-9_-]+)", url)
    if m:
        return f"https://drive.google.com/thumbnail?id={m.group(1)}&sz=w1000"
    return url


def slugify(text):
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-") or "kavu"


def _maybe_b64(text, must_contain):
    """Return decoded text when `text` is base64 of something containing
    `must_contain`, else the text itself (same idea as the site's JS)."""
    text = (text or "").strip()
    if not text:
        return text
    try:
        decoded = base64.b64decode(text, validate=False).decode("utf-8")
        if must_contain in decoded:
            return decoded
    except Exception:
        pass
    return text


def decode_csv_payload(text):
    return _maybe_b64(text, "kavu_name")


def read_rows(csv_path):
    with open(csv_path, encoding="utf-8-sig") as f:
        raw = f.read()
    return list(csv.DictReader(StringIO(decode_csv_payload(raw))))


def is_primary_row(row):
    return (row.get("status") or "").strip().lower() not in SKIP_STATUS_VALUES


def parse_latlon(googlemap_link):
    if not googlemap_link:
        return None, None
    m = re.search(r"@(-?\d+\.\d+),(-?\d+\.\d+)", googlemap_link) or re.search(
        r"q=(-?\d+\.\d+),(-?\d+\.\d+)", googlemap_link)
    return (m.group(1), m.group(2)) if m else (None, None)


def build_slug_map(rows):
    used, slugs = set(), {}
    for row in rows:
        kavu_id = (row.get("kavu_id") or "").strip()
        slug = slugify(row.get("kavu_name_e") or row.get("kavu_name") or kavu_id)
        if slug in used:
            slug = f"{slug}-{kavu_id}"
        used.add(slug)
        slugs[kavu_id] = slug
    return slugs


def _parse_day(value):
    try:
        return date.fromisoformat((value or "").strip()[:10])
    except ValueError:
        return None


def fmt_range(lang, start, end):
    s_d, e_d = _parse_day(start), _parse_day(end)
    if not s_d:
        return (start or "").strip()
    m = MONTHS[lang]
    if not e_d or e_d == s_d:
        return f"{s_d.day} {m[s_d.month - 1]} {s_d.year}"
    if s_d.year == e_d.year and s_d.month == e_d.month:
        a = f"{s_d.day}"
    elif s_d.year == e_d.year:
        a = f"{s_d.day} {m[s_d.month - 1]}"
    else:
        a = f"{s_d.day} {m[s_d.month - 1]} {s_d.year}"
    b = f"{e_d.day} {m[e_d.month - 1]} {e_d.year}"
    if lang == "ml":
        return f"{a} മുതൽ {b} വരെ"
    if lang == "hi":
        return f"{a} से {b}"
    return f"{a} to {b}"


def split_list(value):
    """'A, B ,C' / 'A、B' / 'A / B' -> ['A','B','C']"""
    parts = re.split(r"[,\u060c;\n|/]+", value or "")
    out, seen = [], set()
    for p in parts:
        p = p.strip()
        if p and p.lower() not in seen:
            seen.add(p.lower())
            out.append(p)
    return out


def split_urls(value):
    return [u for u in re.split(r"[\s,|]+", value or "") if u]


def ty_norm(s):
    return re.sub(r"[\s\u200b-\u200d\u00a0]+", "", str(s or "").lower())


def load_theyyam_photos(csv_dir, base_url):
    """theyyam_photos.csv -> {normalised name: direct image url}.
    Same columns the home page reads: theyyam_name, theyyam_name_e,
    theyyam, image_url. File may be plain or base64-encoded."""
    path = os.path.join(csv_dir, "theyyam_photos.csv")
    if not os.path.exists(path):
        return {}
    try:
        with open(path, encoding="utf-8-sig") as f:
            raw = f.read()
        text = _maybe_b64(raw, "image_url")
        out = {}
        for r in csv.DictReader(StringIO(text)):
            r = {(k or "").strip(): v for k, v in r.items()}
            url = to_direct_image_url(r.get("image_url"), base_url)
            if not url:
                continue
            for k in ("theyyam_name", "theyyam_name_e", "theyyam"):
                n = ty_norm(r.get(k))
                if n:
                    out[n] = url
        return out
    except Exception as e:  # never break page generation because of photos
        print("WARNING: theyyam_photos.csv not used:", e)
        return {}


def phones(contact_no):
    """-> [(label, tel)] for up to 3 numbers found in the contact cell."""
    out = []
    for part in re.split(r"[,;/\n|]+", contact_no or ""):
        digits = re.sub(r"\D", "", part)
        if len(digits) >= 7:
            tel = ("+" + digits) if part.strip().startswith("+") else digits
            out.append((part.strip(), tel))
        if len(out) == 3:
            break
    return out


# --------------------------------------------------------------------------
# per-language view of one row
# --------------------------------------------------------------------------
def view(row, lang):
    g = lambda k: (row.get(k) or "").strip()
    if lang == "ml":
        return dict(name=g("kavu_name") or g("kavu_name_e"), place=g("place") or g("place_e"),
                    district=g("district") or g("district_e"), theyyams=g("theyyam_list") or g("theyyam_list_e"),
                    desc=g("description") or g("description_e"), kolla=g("kollavarsham") or g("kollavarsham_e"),
                    scroll=g("scroll_box") or g("scroll_box_e"))
    if lang == "hi":
        return dict(name=g("kavu_name_h") or g("kavu_name_e") or g("kavu_name"),
                    place=g("place_h") or g("place_e"), district=g("district_h") or g("district_e"),
                    theyyams=g("theyyam_list_h") or g("theyyam_list_e"),
                    desc=g("description_h") or g("description_e"),
                    kolla=g("kollavarsham_h") or g("kollavarsham_e"),
                    scroll=g("scroll_box_h") or g("scroll_box_e"))
    return dict(name=g("kavu_name_e") or g("kavu_name") or "Theyyam Kavu", place=g("place_e"),
                district=g("district_e"), theyyams=g("theyyam_list_e"), desc=g("description_e"),
                kolla=g("kollavarsham_e"), scroll=g("scroll_box_e"))


def pick_image(row, lang, base_url):
    en, ml, hi = (row.get("image_url_en") or ""), (row.get("image_url") or ""), (row.get("image_url_hi") or "")
    order = {"ml": [ml, en], "en": [en, ml], "hi": [hi, en, ml]}[lang]
    for cand in order:
        url = to_direct_image_url(cand, base_url)
        if url:
            return url
    return ""


def notice_images(row, lang, base_url):
    """(primary, [others]) - distinct notice image URLs."""
    main = pick_image(row, lang, base_url)
    seen, others = {main}, []
    for k in ("image_url_en", "image_url", "image_url_hi"):
        u = to_direct_image_url(row.get(k) or "", base_url)
        if u and u not in seen:
            seen.add(u)
            others.append(u)
    return main, others


# --------------------------------------------------------------------------
# page
# --------------------------------------------------------------------------
CSS = """
:root{--red:#8f1414;--dark:#500300;--gold:#eab308;--cream:#fffaf6;--ink:#2b2b2b;--mute:#6b5b57}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:'Manjari','Noto Sans Malayalam','Noto Sans Devanagari',system-ui,-apple-system,Arial,sans-serif;background:#f4e9dc;color:var(--ink);line-height:1.65;padding-bottom:76px}
a{color:#8f1414}
.wrap{max-width:820px;margin:0 auto;padding:12px}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:4px 0 10px}
.back{color:#7a1414;font-weight:700;text-decoration:none;font-size:.9em}
.langs{display:flex;gap:6px}
.langs a{padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;text-decoration:none;font-size:.82em;font-weight:700}
.langs a.on{background:#15803d;color:#fff;border-color:#fde047}
.card{background:var(--cream);border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.18);overflow:hidden;margin-bottom:14px}
.hero{position:relative;background:var(--dark);color:#fff}
.hero img.cover{display:block;width:100%;max-height:300px;object-fit:cover}
.hero .over{padding:14px 16px 14px;background:var(--dark)}
.hero h1{margin:0 0 4px;font-size:1.45em;line-height:1.3}
.hero .sub{color:#fde68a;font-size:.95em}
.badge{display:inline-block;margin-top:8px;padding:3px 11px;border-radius:999px;font-size:.8em;font-weight:700;background:#fde68a;color:#5c0909}
.badge.live{background:#16a34a;color:#fff}.badge.end{background:#cbd5e1;color:#334155}
.sec{padding:14px 16px;border-top:1px solid #f0e2d3}
.sec:first-of-type{border-top:0}
.sec h2{margin:0 0 8px;font-size:1.05em;color:#8f1414}
.facts{display:grid;gap:6px;margin:0}
.facts div{display:grid;grid-template-columns:7.5em 1fr;gap:8px}
.facts dt{font-weight:700;color:#5a4b47}
.facts dd{margin:0}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chip{background:#fceceb;color:#7a1414;border-radius:999px;padding:3px 11px;font-size:.82em}
.notice img{width:100%;height:auto;border-radius:10px;border:1px solid #e7d6c6;display:block}
.hint{color:var(--mute);font-size:.8em;margin:6px 0 0}
.ann{background:#fff7d6;border-left:4px solid var(--gold);padding:8px 12px;border-radius:6px;margin:0 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.ty{background:#fff;border:1px solid #ecd9c8;border-radius:10px;overflow:hidden;text-align:center}
.ty img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#f1e6da}
.ty span{display:block;padding:6px 6px 8px;font-weight:700;font-size:.9em;color:#5c0909}
.ty.noimg{padding:14px 6px}
.ty.noimg span{padding:0}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;display:block}
.more{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.more a{display:block;background:#fff;border:1px solid #ecd9c8;border-radius:8px;padding:8px 12px;text-decoration:none;color:#5c0909;font-weight:700}
.more small{display:block;color:var(--mute);font-weight:400}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#380404;border-top:2px solid var(--gold);padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;justify-content:center}
.bar a{flex:1;max-width:220px;text-align:center;text-decoration:none;color:#fff;font-weight:700;font-size:.9em;padding:10px 6px;border-radius:10px}
.b-map{background:#1d4ed8}.b-call{background:#c2410c}.b-wa{background:#16a34a}
.foot{text-align:center;color:var(--mute);font-size:.85em;margin:8px 0 18px}
"""

JS = """
(function(){
var el=document.getElementById('badge');if(!el)return;
var S=el.getAttribute('data-start'),E=el.getAttribute('data-end')||S;
var M={live:%LIVE%,today:%TODAY%,tomorrow:%TOMORROW%,soon:%SOON%,ended:%ENDED%};
function d(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]).getTime()}
if(!S||isNaN(d(S)))return;
var n=new Date();n=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
var a=d(S),b=d(E),day=864e5,t,c='';
if(n>b){t=M.ended;c='end'}
else if(n>=a){t=(a===n&&b>a)?M.today:M.live;c='live'}
else{var k=Math.round((a-n)/day);t=k===1?M.tomorrow:M.soon.replace('{n}',k)}
el.textContent=t;if(c)el.className='badge '+c;
})();
"""


def build_page(row, slug, base_url, lang, ctx):
    """ctx = dict(ty_photos=..., related=[...], tags=...)"""
    L = T[lang]
    v = view(row, lang)
    nm, pl, di, ty_str = v["name"], v["place"], v["district"], v["theyyams"]
    start, end = (row.get("start_date") or "").strip(), (row.get("end_date") or "").strip()
    rng = fmt_range(lang, start, end)
    page_url = f"{base_url.rstrip('/')}/kavu_pages/{slug}{PAGE_SUFFIX[lang]}.html"
    maplink = (row.get("googlemap_link") or "").strip()
    contact = (row.get("contact_no") or "").strip()
    active_tags = [lbl for col, lbl in TAG_COLUMNS.items() if is_truthy(row.get(col))]

    # ---- titles / meta ---------------------------------------------------
    if lang == "en":
        title = f"{nm} Kaliyattam & Theyyam Dates | Theyyam Calendar"
        meta_desc = f"{ty_str or nm} at {pl}, {di}. Dates: {rng}."
    else:
        title = f"{nm} - {ty_str or nm} | Theyyam Calendar"
        meta_desc = f"{ty_str or nm}, {pl}, {di}. {rng}"
    place_line = ", ".join(q for q in [pl, di] if q)
    og_description = " \u00b7 ".join(p for p in [rng, place_line] if p)
    notice_main, notice_others = notice_images(row, lang, base_url)
    photos = [to_direct_image_url(u, base_url) for u in split_urls(row.get("kavu_photo"))]
    photos = [p for p in photos if p]
    og_image = photos[0] if photos else notice_main
    if og_image:
        og_img_tags = f'<meta property="og:image" content="{h(og_image)}">\n'
        tw_img = f'<meta name="twitter:image" content="{h(og_image)}">\n'
        tw_card = "summary_large_image"
    else:
        og_img_tags = tw_img = ""
        tw_card = "summary"

    # ---- JSON-LD -----------------------------------------------------------
    lat, lon = parse_latlon(maplink)
    e_v = view(row, "en")
    place_obj = {"@type": "Place", "name": e_v["place"] or e_v["name"],
                 "address": {"@type": "PostalAddress",
                             "addressLocality": e_v["district"] or di, "addressRegion": "Kerala",
                             "addressCountry": "IN"}}
    if lat and lon:
        place_obj["geo"] = {"@type": "GeoCoordinates", "latitude": float(lat), "longitude": float(lon)}
    ld = {"@context": "https://schema.org", "@type": "Event",
          "name": f"{e_v['theyyams'] or e_v['name']} - Kaliyattam",
          "startDate": start, "endDate": end or start,
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "eventStatus": "https://schema.org/EventScheduled",
          "location": place_obj, "description": e_v["desc"] or v["desc"], "url": page_url}
    if og_image:
        ld["image"] = og_image
    if active_tags:
        ld["keywords"] = ", ".join(active_tags)

    # ---- hero ---------------------------------------------------------------
    hero_img = (f'<img class="cover" src="{h(photos[0])}" alt="{h(nm)}" fetchpriority="high" onerror="this.remove()">'
                if photos else "")
    hero = (f'<div class="hero{" hasimg" if photos else ""}">{hero_img}<div class="over">'
            f'<h1>{h(nm)}</h1><div class="sub">{h(place_line)}</div>'
            f'<span id="badge" class="badge" data-start="{h(start)}" data-end="{h(end)}">{h(rng)}</span>'
            f'</div></div>')

    # ---- facts ---------------------------------------------------------------
    facts = [f'<div><dt>{h(L["dates"])}</dt><dd>{h(rng)}</dd></div>']
    if place_line:
        facts.append(f'<div><dt>{h(L["place"])}</dt><dd>{h(place_line)}</dd></div>')
    if v["kolla"]:
        facts.append(f'<div><dt>{h(L["kolla"])}</dt><dd>{h(v["kolla"])}</dd></div>')
    if contact:
        links = " &middot; ".join(f'<a href="tel:{h(t)}">{h(lbl)}</a>' for lbl, t in phones(contact)) or h(contact)
        facts.append(f'<div><dt>{h(L["contact"])}</dt><dd>{links}</dd></div>')
    facts_html = '<dl class="facts">' + "".join(facts) + "</dl>"
    tags_html = ""
    if active_tags:
        tags_html = ('<div class="chips" aria-label="' + h(L["tags"]) + '">' +
                     "".join(f'<span class="chip">{h(t)}</span>' for t in active_tags) + "</div>")
    sec_info = f'<div class="sec">{facts_html}{tags_html}</div>'

    # ---- announcement + notice ----------------------------------------------
    sec_notice = ""
    ann = f'<p class="ann"><strong>{h(L["announce"])}:</strong> {h(v["scroll"])}</p>' if v["scroll"] else ""
    if notice_main or ann:
        img = ""
        if notice_main:
            img = (f'<a href="{h(notice_main)}" target="_blank" rel="noopener">'
                   f'<img src="{h(notice_main)}" alt="{h(L["notice"])} - {h(nm)}" loading="lazy" onerror="this.parentNode.remove()"></a>'
                   f'<p class="hint">{h(L["tap"])}</p>')
            if notice_others:
                img += (f'<p class="hint">{h(L["notice_other"])}: ' +
                        " &middot; ".join(f'<a href="{h(u)}" target="_blank" rel="noopener">{i + 1}</a>'
                                          for i, u in enumerate(notice_others)) + "</p>")
        sec_notice = f'<div class="sec notice"><h2>{h(L["notice"])}</h2>{ann}{img}</div>'

    # ---- about ---------------------------------------------------------------
    desc = v["desc"]
    if not desc and ty_str:
        desc = L["auto"].format(t=ty_str, n=nm, p=pl or "", d=(", " + di) if di else "", r=rng)
    sec_about = f'<div class="sec"><h2>{h(L["about"])}</h2><p style="margin:0">{h(desc)}</p></div>' if desc else ""

    # ---- theyyam cards (with photos) -----------------------------------------
    sec_ty = ""
    items = split_list(ty_str)
    if items:
        ml_items, en_items = split_list(view(row, "ml")["theyyams"]), split_list(view(row, "en")["theyyams"])
        cards = []
        for i, name in enumerate(items):
            cands = [name]
            if len(ml_items) == len(items):
                cands.append(ml_items[i])
            if len(en_items) == len(items):
                cands.append(en_items[i])
            url = next((ctx["ty_photos"][ty_norm(c)] for c in cands if ty_norm(c) in ctx["ty_photos"]), "")
            if url:
                cards.append(f'<div class="ty"><img src="{h(url)}" alt="{h(name)} Theyyam" loading="lazy" onerror="this.remove()">'
                             f'<span>{h(name)}</span></div>')
            else:
                cards.append(f'<div class="ty noimg"><span>{h(name)}</span></div>')
        sec_ty = f'<div class="sec"><h2>{h(L["perf"])}</h2><div class="grid">{"".join(cards)}</div></div>'

    # ---- more photos of the kavu ----------------------------------------------
    sec_gal = ""
    if len(photos) > 1:
        sec_gal = (f'<div class="sec"><h2>{h(L["photos"])}</h2><div class="gal">' +
                   "".join(f'<a href="{h(p)}" target="_blank" rel="noopener"><img src="{h(p)}" '
                           f'alt="{h(nm)}" loading="lazy" onerror="this.parentNode.remove()"></a>' for p in photos[1:]) + "</div></div>")

    # ---- related kavus ---------------------------------------------------------
    sec_more = ""
    if ctx["related"]:
        lis = []
        for r in ctx["related"]:
            rv = r["v"][lang]
            sub = " &middot; ".join(q for q in [fmt_range(lang, r["start"], r["end"]), rv["place"]] if q)
            lis.append(f'<li><a href="{h(r["slug"])}{PAGE_SUFFIX[lang]}.html">{h(rv["name"])}'
                       f'<small>{sub}</small></a></li>')
        sec_more = (f'<div class="sec"><h2>{h(L["more"].format(d=di))}</h2>'
                    f'<ul class="more">{"".join(lis)}</ul></div>')

    # ---- language switch + action bar --------------------------------------------
    switch = "".join(
        f'<a href="{slug}{PAGE_SUFFIX[l]}.html" hreflang="{l}" lang="{l}"{" class=on aria-current=page" if l == lang else ""}>{LANG_NAME[l]}</a>'
        for l in ("en", "ml", "hi"))
    share_text = L["share_txt"].format(n=nm, r=rng) + "\n" + page_url
    bar = []
    if maplink:
        bar.append(f'<a class="b-map" href="{h(maplink)}" target="_blank" rel="noopener">&#128205; {h(L["map"])}</a>')
    ph = phones(contact)
    if ph:
        bar.append(f'<a class="b-call" href="tel:{h(ph[0][1])}">&#128222; {h(L["call"])}</a>')
    bar.append(f'<a class="b-wa" href="https://wa.me/?text={quote(share_text)}" target="_blank" rel="noopener">'
               f'&#128172; {h(L["share"])}</a>')

    alternates = "".join(
        f'<link rel="alternate" hreflang="{l}" href="{h(base_url.rstrip("/"))}/kavu_pages/{slug}{PAGE_SUFFIX[l]}.html">\n'
        for l in ("en", "ml", "hi"))
    alternates += (f'<link rel="alternate" hreflang="x-default" href="{h(base_url.rstrip("/"))}'
                   f'/kavu_pages/{slug}.html">\n')

    js = JS
    for k in ("live", "today", "tomorrow", "soon", "ended"):
        js = js.replace("%" + k.upper() + "%", json.dumps(L[k], ensure_ascii=False))

    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{h(title)}</title>
<meta name="description" content="{h(meta_desc)}">
<link rel="canonical" href="{h(page_url)}">
{alternates}<meta property="og:type" content="article">
<meta property="og:site_name" content="Theyyam Calendar">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta property="og:title" content="{h(nm)}">
<meta property="og:description" content="{h(og_description)}">
{og_img_tags}<meta property="og:url" content="{h(page_url)}">
<meta name="twitter:card" content="{tw_card}">
<meta name="twitter:title" content="{h(nm)}">
<meta name="twitter:description" content="{h(og_description)}">
{tw_img}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manjari:wght@400;700&family=Noto+Sans+Malayalam:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&display=swap">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
</script>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
  <div class="topbar"><a class="back" href="../index.html">&larr; {h(L["back"])}</a><nav class="langs" aria-label="Language">{switch}</nav></div>
  <main class="card">
    {hero}
    {sec_info}
    {sec_notice}
    {sec_about}
    {sec_ty}
    {sec_gal}
    {sec_more}
  </main>
  <p class="foot"><a href="../contact.html">{h(L["upd"])}</a></p>
</div>
<div class="bar">{"".join(bar)}</div>
<script>{js}</script>
</body>
</html>
"""


# --------------------------------------------------------------------------
# sitemap / robots / links (unchanged behaviour)
# --------------------------------------------------------------------------
def build_sitemap(entries, base_url):
    base_url = base_url.rstrip("/")
    today = date.today().isoformat()
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
             f"  <url><loc>{x(base_url)}/</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>"]
    for slug, _, _, _ in entries:
        loc = f"{base_url}/kavu_pages/{slug}.html"
        lines.append(f"  <url><loc>{x(loc)}</loc><lastmod>{today}</lastmod>"
                     f"<changefreq>monthly</changefreq><priority>0.6</priority></url>")
    lines.append("</urlset>")
    return "\n".join(lines)


def build_robots_txt(base_url):
    return f"User-agent: *\nAllow: /\n\nSitemap: {base_url.rstrip('/')}/sitemap.xml\n"


def related_for(row, slug, all_info, limit=6):
    d = (row.get("district_e") or "").strip().lower()
    s = _parse_day(row.get("start_date"))
    if not d or not s:
        return []
    cand = [i for i in all_info if i["slug"] != slug and i["district"] == d and i["start_day"]]
    cand.sort(key=lambda i: abs((i["start_day"] - s).days))
    return cand[:limit]


def main():
    if len(sys.argv) < 3:
        print("Usage: python3 generate_static_pages.py <path-to-data.csv> <site-base-url>")
        sys.exit(1)
    csv_path, base_url = sys.argv[1], sys.argv[2]
    rows = [r for r in read_rows(csv_path) if is_primary_row(r)]
    slug_map = build_slug_map(rows)
    ty_photos = load_theyyam_photos(os.path.dirname(os.path.abspath(csv_path)), base_url)

    all_info = []
    for row in rows:
        kid = (row.get("kavu_id") or "").strip()
        all_info.append(dict(slug=slug_map.get(kid, slugify(kid or "kavu")),
                             district=(row.get("district_e") or "").strip().lower(),
                             start=(row.get("start_date") or "").strip(),
                             end=(row.get("end_date") or "").strip(),
                             start_day=_parse_day(row.get("start_date")),
                             v={l: view(row, l) for l in ("en", "ml", "hi")}))

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    entries = []
    for row in rows:
        kid = (row.get("kavu_id") or "").strip()
        slug = slug_map.get(kid, slugify(kid or "kavu"))
        ctx = {"ty_photos": ty_photos, "related": related_for(row, slug, all_info)}
        for lang in ("en", "ml", "hi"):
            page = build_page(row, slug, base_url, lang, ctx)
            with open(os.path.join(OUTPUT_DIR, f"{slug}{PAGE_SUFFIX[lang]}.html"), "w", encoding="utf-8") as f:
                f.write(page)
        ev = view(row, "en")
        entries.append((slug, ev["name"], ev["place"], ev["district"]))

    with open("sitemap.xml", "w", encoding="utf-8") as f:
        f.write(build_sitemap(entries, base_url))
    with open("robots.txt", "w", encoding="utf-8") as f:
        f.write(build_robots_txt(base_url))
    with open("kavu_slugs.json", "w", encoding="utf-8") as f:
        json.dump(slug_map, f, ensure_ascii=False)

    print(f"Generated {len(entries)} kavus x 3 language variants = {len(entries) * 3} pages in ./{OUTPUT_DIR}/")
    print(f"Theyyam photos available: {len(ty_photos)}")
    print("Also wrote: sitemap.xml, robots.txt, kavu_slugs.json")


if __name__ == "__main__":
    main()
