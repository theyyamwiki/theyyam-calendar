/* =====================================================================
   തെയ്യം കലണ്ടർ — "നോട്ടീസ് അപ്‌ലോഡ് ചെയ്യുക" പോപ്പ്-അപ്പ് (notice-widget.js)

   പ്രധാന സൈറ്റിൽ ചേർക്കേണ്ടത്:
     <script>window.TC_API_URL = 'https://script.google.com/macros/s/.../exec';</script>
     <script src="/s/notice-widget.js"></script>

   ഉപയോഗം:
     TheyyamNotice.register(kavuList);          // (ഓപ്ഷണൽ) സൈറ്റ് ലോഡ് ചെയ്ത കാവ് ലിസ്റ്റ്, ID വഴി തിരയാൻ
     TheyyamNotice.open(kavuObjectOrId, 'ml');  // lang: 'ml' | 'en' | 'hi'  (ഇപ്പോൾ തുറന്ന ഭാഷ)
     TheyyamNotice.button(kavuId, 'ml');        // ബട്ടൺ HTML തിരികെ തരും

   kavu ഒബ്ജക്റ്റിലെ ഫീൽഡുകൾ (ഷീറ്റ് കോളം പേരുകൾ):
     kavu_id, kavu_name, kavu_name_e, place, place_e, start_date, end_date, contact_no, googlemap_link
   ===================================================================== */
(function () {
  'use strict';

  var LANG_NAME = { ml: 'മലയാളം', en: 'English', hi: 'हिन्दी' };
  var OKMIME = ['image/jpeg', 'image/png', 'image/webp'];
  var SKEY = 'tc_notice_widget';
  var kavuList = [];
  var S = null;   // ഇപ്പോൾ തുറന്നിരിക്കുന്ന പോപ്പ്-അപ്പിന്റെ അവസ്ഥ

  /* ---------- ചെറിയ സഹായികൾ ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function both(en, ml) {            // "English (മലയാളം)"
    en = String(en || '').trim(); ml = String(ml || '').trim();
    if (en && ml && en.toLowerCase() !== ml.toLowerCase()) return en + ' (' + ml + ')';
    return en || ml;
  }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return m ? m[3] + '-' + m[2] + '-' + m[1] : String(iso || '').trim();
  }
  function dateRange(k) {
    var s = fmtDate(k.start_date), e = fmtDate(k.end_date);
    return (s && e && s !== e) ? s + ' മുതൽ ' + e + ' വരെ' : (s || e);
  }
  function readUrl(file) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { rej(new Error('ഫയൽ വായിക്കാനായില്ല')); }; r.readAsDataURL(file); });
  }
  function resize(file, max, q) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', q));
      };
      img.onerror = function () { reject(new Error('ചിത്രം വായിക്കാനായില്ല')); };
      img.src = url;
    });
  }
  function sha256(file) {
    try {
      if (window.crypto && crypto.subtle) {
        return file.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); })
          .then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); })
          .catch(function () { return ''; });
      }
    } catch (e) {}
    return Promise.resolve('');
  }

  async function api(action, payload) {
    var url = window.TC_API_URL || '';
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(url)) throw new Error('TC_API_URL സെറ്റ് ചെയ്തിട്ടില്ല.');
    var res;
    try { res = await fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ action: action }, payload || {})) }); }
    catch (e) { throw new Error('നെറ്റ്‌വർക്ക് പിഴവ്. ഇന്റർനെറ്റ് പരിശോധിക്കുക.'); }
    var raw = await res.text(), j;
    try { j = JSON.parse(raw); } catch (e) { throw new Error('സെർവർ മറുപടി വായിക്കാനായില്ല (HTTP ' + res.status + ').'); }
    if (!j || !j.ok) throw new Error((j && j.error) || 'അജ്ഞാത പിഴവ്');
    return ('data' in j) ? j.data : j;
  }

  /* ---------- സ്റ്റൈൽ ---------- */
  function injectCss() {
    if (document.getElementById('tcn-css')) return;
    var st = document.createElement('style');
    st.id = 'tcn-css';
    st.textContent =
      '.tcn-ov{position:fixed;inset:0;background:rgba(20,10,8,.62);z-index:99999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px;font-family:"Noto Sans Malayalam","Noto Sans Devanagari",system-ui,sans-serif}' +
      '.tcn-box{background:#fffdf8;color:#1b1614;width:100%;max-width:520px;border-radius:14px;border:1px solid #e5d5c0;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden}' +
      '.tcn-head{background:linear-gradient(135deg,#5c0000,#8b0000);color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #d4af37}' +
      '.tcn-head h3{margin:0;font-size:1.05rem}.tcn-x{background:none;border:0;color:#fff;font-size:1.5rem;cursor:pointer;line-height:1}' +
      '.tcn-body{padding:16px}.tcn-info{background:#fff;border:1px solid #e5d5c0;border-radius:10px;padding:10px 12px}' +
      '.tcn-r{margin:4px 0;font-size:.95rem;word-break:break-word}.tcn-r b{color:#8b0000}' +
      '.tcn-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.tcn-two>div{background:#f9f3e8;border-radius:8px;padding:8px 10px;font-size:.9rem;word-break:break-word}' +
      '.tcn-two a{color:#8b0000;font-weight:700;text-decoration:none}' +
      '.tcn-lbl{display:block;font-weight:700;margin:14px 0 6px;font-size:.92rem}' +
      '.tcn input[type=text],.tcn input[type=password],.tcn input[type=file]{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbb79d;border-radius:8px;font-family:inherit;font-size:.95rem;background:#fff}' +
      '.tcn-pz{border:2px dashed #d4af37;background:#fffaf0;border-radius:8px;padding:9px 10px;margin-top:8px;font-size:.88rem;color:#6b5e58}' +
      '.tcn-prev{text-align:center;margin-top:10px}.tcn-prev img{max-width:100%;max-height:240px;border-radius:8px;border:1px solid #e5d5c0}' +
      '.tcn-btn{border:0;border-radius:8px;padding:10px 16px;font-family:inherit;font-weight:700;font-size:.94rem;cursor:pointer;background:#8b0000;color:#fff}' +
      '.tcn-btn.sec{background:#efe3d2;color:#1b1614;border:1px solid #cbb79d}.tcn-btn.ok{background:#15803d}.tcn-btn.gold{background:#d4af37;color:#1b1614}' +
      '.tcn-btn:disabled{opacity:.5;cursor:not-allowed}.tcn-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
      '.tcn-msg{margin-top:12px;padding:10px 12px;border-radius:8px;font-weight:700;font-size:.92rem}' +
      '.tcn-msg.ok{background:#eefaf1;color:#166534;border:1px solid #86efac}.tcn-msg.warn{background:#fff7ed;color:#9a3412;border:1px solid #fdba74}' +
      '.tcn-admin{margin-top:16px;padding-top:12px;border-top:1px dashed #cbb79d;font-size:.88rem}.tcn-admin a{color:#6b5e58;cursor:pointer;text-decoration:underline}' +
      '.tcn-hide{display:none!important}.tcn-chk{display:flex;gap:8px;align-items:center;margin-top:8px;font-size:.9rem}' +
      '@media(max-width:480px){.tcn-two{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }

  /* ---------- പോപ്പ്-അപ്പ് ---------- */
  function close() {
    if (!S) return;
    document.removeEventListener('paste', S.onPaste);
    document.removeEventListener('keydown', S.onKey);
    if (S.ov && S.ov.parentNode) S.ov.parentNode.removeChild(S.ov);
    S = null;
  }

  function open(kavuOrId, lang) {
    var k = kavuOrId;
    if (typeof k === 'string') k = kavuList.filter(function (x) { return String(x.kavu_id) === k; })[0];
    if (!k || !k.kavu_id) { alert('കാവ് വിവരങ്ങൾ ലഭ്യമല്ല.'); return; }
    lang = LANG_NAME[lang] ? lang : 'ml';
    injectCss(); close();

    var ov = document.createElement('div');
    ov.className = 'tcn-ov tcn';
    var contact = String(k.contact_no || '').trim(), map = String(k.googlemap_link || '').trim();
    var hasMap = /^https?:\/\//i.test(map);

    var infoRows =
      '<div class="tcn-r"><b>കാവ്:</b> ' + esc(both(k.kavu_name_e, k.kavu_name)) + '</div>' +
      '<div class="tcn-r"><b>സ്ഥലം:</b> ' + esc(both(k.place_e, k.place)) + '</div>' +
      (dateRange(k) ? '<div class="tcn-r"><b>കളിയാട്ടം:</b> ' + esc(dateRange(k)) + '</div>' : '') +
      '<div class="tcn-r"><b>നോട്ടീസ് ഭാഷ:</b> ' + esc(LANG_NAME[lang]) + '</div>';
    var two = (contact || hasMap)
      ? '<div class="tcn-two"><div>' + (contact ? '📞 <a href="tel:' + esc(contact.replace(/[^\d+]/g, '')) + '">' + esc(contact) + '</a>' : '') + '</div>' +
        '<div>' + (hasMap ? '📍 <a href="' + esc(map) + '" target="_blank" rel="noopener">Google Location</a>' : '') + '</div></div>'
      : '';

    ov.innerHTML =
      '<div class="tcn-box"><div class="tcn-head"><h3>📤 നോട്ടീസ് അപ്‌ലോഡ് ചെയ്യുക</h3><button type="button" class="tcn-x" data-a="close" aria-label="അടയ്ക്കുക">×</button></div>' +
      '<div class="tcn-body">' +
      '<div class="tcn-info">' + infoRows + two + '</div>' +

      '<label class="tcn-lbl">നോട്ടീസ് ചിത്രം (JPG / PNG / WebP)</label>' +
      '<input type="file" data-r="file" accept="image/jpeg,image/png,image/webp" />' +
      '<div class="tcn-pz">📋 ചിത്രം കോപ്പി ചെയ്തിട്ടുണ്ടെങ്കിൽ <b>Ctrl+V</b>, അല്ലെങ്കിൽ ' +
      '<div class="tcn-bar" style="margin-top:6px"><button type="button" class="tcn-btn sec" data-a="paste">ക്ലിപ്ബോർഡിൽ നിന്ന് പേസ്റ്റ് ചെയ്യുക</button></div></div>' +
      (/; wv\)/.test(navigator.userAgent || '') ? '<div class="tcn-msg warn">ആപ്പിനുള്ളിൽ ചിത്രം തിരഞ്ഞെടുക്കാൻ കഴിയില്ല. <a href="https://www.theyyamcalendar.in/s/" target="_blank" rel="noopener" style="color:#8b0000">ബ്രൗസറിൽ തുറക്കുക</a></div>' : '') + '<div class="tcn-prev tcn-hide" data-r="prev"><img alt="പ്രിവ്യൂ" /></div>' +
      '<div class="tcn-msg warn tcn-hide" data-r="dup"><div data-r="duptxt"></div>' +
      '<label class="tcn-chk"><input type="checkbox" data-r="dupok" /> ഇത് വ്യത്യസ്തമായ നോട്ടീസ് ആണ്</label></div>' +

      '<label class="tcn-chk" data-r="latestbox"><input type="checkbox" data-r="latest" /> <span>ഇത് <b>' +
      esc([both(k.kavu_name_e, k.kavu_name), both(k.place_e, k.place), both(k.district_e, k.district)].filter(Boolean).join(', ')) +
      '</b> യുടെ ഏറ്റവും പുതിയ നോട്ടീസ് ആണ്</span></label>' +

      '<div data-r="staffbox" class="tcn-hide">' +
      '<label class="tcn-lbl">കോൺടാക്ട് നമ്പർ</label><input type="text" data-r="contact" placeholder="+91 ..." />' +
      '<label class="tcn-lbl">Google ലൊക്കേഷൻ ലിങ്ക്</label><input type="text" data-r="map" placeholder="https://maps.app.goo.gl/..." />' +
      '</div>' +

      '<div class="tcn-bar"><button type="button" class="tcn-btn" data-a="submit" data-r="submit">നോട്ടീസ് സമർപ്പിക്കുക</button></div>' +
      '<div class="tcn-msg tcn-hide" data-r="msg"></div>' +

      '<div class="tcn-admin"><a data-a="showlogin" data-r="loginlink">🔐 അഡ്മിൻ ലോഗിൻ</a>' +
      '<div class="tcn-hide" data-r="loginbox" style="margin-top:8px"><div style="display:flex;gap:8px">' +
      '<input type="password" data-r="pin" placeholder="പിൻ" autocomplete="off" /><button type="button" class="tcn-btn" data-a="login">ലോഗിൻ</button></div></div>' +
      '<div class="tcn-hide" data-r="who" style="margin-top:6px"></div></div>' +
      '</div></div>';

    document.body.appendChild(ov);
    var q = function (n) { return ov.querySelector('[data-r="' + n + '"]'); };

    S = { ov: ov, k: k, lang: lang, b64: '', mime: '', hash: '', name: '', dup: null, pin: '', role: '', who: '', q: q };

    S.onKey = function (e) { if (e.key === 'Escape') close(); };
    S.onPaste = function (e) {
      var cd = e.clipboardData; if (!cd) return;
      for (var i = 0; i < cd.items.length; i++) {
        var it = cd.items[i];
        if (it.kind === 'file' && it.type.indexOf('image/') === 0) { e.preventDefault(); setFile(new File([it.getAsFile()], '', { type: it.type })); return; }
      }
    };
    document.addEventListener('paste', S.onPaste);
    document.addEventListener('keydown', S.onKey);

    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'close') close();
      else if (a === 'paste') pasteBtn();
      else if (a === 'submit') submit();
      else if (a === 'showlogin') { q('loginbox').classList.remove('tcn-hide'); q('pin').focus(); }
      else if (a === 'login') login(q('pin').value.trim(), true);
      else if (a === 'export') exportNow();
    });
    q('file').addEventListener('change', function () { setFile(this.files && this.files[0], true); });
    q('pin').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(q('pin').value.trim(), true); });

    // മുൻപ് ലോഗിൻ ചെയ്തിട്ടുണ്ടെങ്കിൽ തനിയെ
    try { var sp = sessionStorage.getItem(SKEY); if (sp) login(sp, false); } catch (e) {}
  }

  function msg(type, text) {
    var m = S.q('msg'); m.className = 'tcn-msg ' + type; m.textContent = text;
  }

  async function setFile(f, fromInput) {
    if (!S) return;
    S.b64 = ''; S.hash = ''; S.dup = null;
    S.q('dup').classList.add('tcn-hide'); S.q('dupok').checked = false; S.q('msg').classList.add('tcn-hide');
    if (!fromInput) S.q('file').value = '';
    if (!f) { S.q('prev').classList.add('tcn-hide'); return; }
    if (OKMIME.indexOf(f.type) === -1) { msg('warn', 'JPG / PNG / WebP ചിത്രങ്ങൾ മാത്രം.'); S.q('file').value = ''; return; }
    try {
      var url, mime = f.type;
      if (f.size > 7 * 1024 * 1024) { url = await resize(f, 2400, 0.88); mime = 'image/jpeg'; }
      else url = await readUrl(f);
      if (!S) return;
      S.b64 = url.split(',')[1] || ''; S.mime = mime;
      S.name = f.name || ('pasted_' + Date.now() + '.' + (f.type.split('/')[1] || 'png'));
      S.q('prev').querySelector('img').src = url;
      S.q('prev').classList.remove('tcn-hide');
      if (!S.role) {   // പബ്ലിക്: ഡ്യൂപ്ലിക്കേറ്റ് പരിശോധന
        S.hash = await sha256(f);
        if (S.hash) {
          try {
            var r = await api('hash', { fileHash: S.hash });
            if (S && r.duplicateFound && r.duplicate) {
              S.dup = r.duplicate;
              S.q('duptxt').textContent = r.duplicate.approved
                ? 'ഇതേ നോട്ടീസ് നേരത്തെ പ്രസിദ്ധീകരിച്ചിട്ടുണ്ട് (' + (r.duplicate.kavu_name || '-') + ').'
                : 'ഇതേ നോട്ടീസ് നേരത്തെ ലഭിച്ചിട്ടുണ്ട്, പരിശോധനയിലാണ്.';
              S.q('dup').classList.remove('tcn-hide');
            }
          } catch (e) { /* പരിശോധന പരാജയപ്പെട്ടാലും അയക്കാം */ }
        }
      }
    } catch (e) { if (S) { msg('warn', e.message); S.q('file').value = ''; } }
  }

  async function pasteBtn() {
    try {
      var items = await navigator.clipboard.read(), blob = null;
      for (var i = 0; i < items.length && !blob; i++) {
        for (var j = 0; j < items[i].types.length; j++) {
          if (items[i].types[j].indexOf('image/') === 0) { blob = await items[i].getType(items[i].types[j]); break; }
        }
      }
      if (!blob) { msg('warn', 'ക്ലിപ്ബോർഡിൽ ചിത്രം ഇല്ല. ആദ്യം ചിത്രം കോപ്പി ചെയ്യുക.'); return; }
      setFile(new File([blob], '', { type: blob.type }));
    } catch (e) { msg('warn', 'ക്ലിപ്ബോർഡ് വായിക്കാനായില്ല. ബ്രൗസർ അനുമതി നൽകുക, അല്ലെങ്കിൽ Ctrl+V ഉപയോഗിക്കുക.'); }
  }

  async function login(pin, manual) {
    if (!S) return;
    if (!pin) { if (manual) msg('warn', 'പിൻ നൽകുക.'); return; }
    try {
      var who = await api('login', { pin: pin });
      if (!S) return;
      S.pin = pin; S.role = who.role; S.who = who.name;
      try { sessionStorage.setItem(SKEY, pin); } catch (e) {}
      S.q('loginlink').classList.add('tcn-hide'); S.q('loginbox').classList.add('tcn-hide');
      var w = S.q('who'); w.classList.remove('tcn-hide');
      w.innerHTML = '✅ ' + esc(who.role === 'admin' ? 'അഡ്മിൻ' : 'മോഡറേറ്റർ: ' + who.name) + ' — <a data-a="logout" style="cursor:pointer;text-decoration:underline">ലോഗൗട്ട്</a>';
      w.querySelector('[data-a="logout"]').onclick = function () { try { sessionStorage.removeItem(SKEY); } catch (e) {} var k = S.k, l = S.lang; open(k, l); };
      S.q('staffbox').classList.remove('tcn-hide');
      S.q('latestbox').classList.add('tcn-hide');
      S.q('contact').value = String(S.k.contact_no || '');
      S.q('map').value = String(S.k.googlemap_link || '');
      S.q('dup').classList.add('tcn-hide');
      S.q('submit').textContent = who.role === 'admin' ? 'ഷീറ്റിൽ നേരിട്ട് അപ്ഡേറ്റ് ചെയ്യുക' : 'അപ്ഡേറ്റ് അഡ്മിൻ അംഗീകാരത്തിന് അയക്കുക';
      S.q('submit').className = 'tcn-btn ok';
      S.q('msg').classList.add('tcn-hide');
    } catch (e) {
      try { sessionStorage.removeItem(SKEY); } catch (x) {}
      if (manual && S) msg('warn', e.message);
    }
  }

  async function submit() {
    if (!S) return;
    var btn = S.q('submit'), label = btn.textContent;
    try {
      if (S.role) {                       // അഡ്മിൻ / മോഡറേറ്റർ: നേരിട്ട് അപ്ഡേറ്റ്
        var payload = {
          pin: S.pin, kavu_id: S.k.kavu_id, lang: S.lang,
          fields: { contact_no: S.q('contact').value.trim(), googlemap_link: S.q('map').value.trim() }
        };
        if (S.b64) { payload.base64Data = S.b64; payload.mimeType = S.mime; }
        btn.disabled = true; btn.textContent = 'അയക്കുന്നു...';
        var r = await api('moderatorSubmitUpdate', payload);
        msg('ok', r.message);
        if (r.applied && S.role === 'admin') {
          var bar = document.createElement('div'); bar.className = 'tcn-bar';
          bar.innerHTML = '<button type="button" class="tcn-btn gold" data-a="export">ഇപ്പോൾ സൈറ്റിൽ പ്രസിദ്ധീകരിക്കുക</button>';
          S.q('msg').parentNode.insertBefore(bar, S.q('msg').nextSibling);
        }
      } else {                            // പബ്ലിക്: പെൻഡിംഗ് ലിസ്റ്റിലേക്ക്
        if (!S.b64) { msg('warn', 'ആദ്യം നോട്ടീസ് ചിത്രം തിരഞ്ഞെടുക്കുക / പേസ്റ്റ് ചെയ്യുക.'); return; }
        if (!S.q('latest').checked) { msg('warn', 'ഇത് ഏറ്റവും പുതിയ നോട്ടീസ് ആണെന്ന് ടിക്ക് ചെയ്ത് ഉറപ്പാക്കുക.'); return; }
        var ok = S.q('dupok').checked;
        if (S.dup && !ok) { msg('warn', 'ഇത് നേരത്തെ ലഭിച്ച നോട്ടീസ് ആണ്. വ്യത്യസ്തമാണെങ്കിൽ ടിക്ക് ചെയ്യുക.'); return; }
        btn.disabled = true; btn.textContent = 'അയക്കുന്നു...';
        var res = await api('submit', {
          fileName: S.name, mimeType: S.mime, base64Data: S.b64, fileHash: S.hash,
          matchedKavuId: S.k.kavu_id, isNewKavu: false, confirmedDifferent: ok, lang: S.lang
        });
        msg('ok', res.message || 'സമർപ്പിച്ചു. അഡ്മിൻ അംഗീകരിച്ച ശേഷം പ്രദർശിപ്പിക്കും.');
        S.b64 = ''; S.q('latest').checked = false; S.q('file').value = ''; S.q('prev').classList.add('tcn-hide'); S.q('dup').classList.add('tcn-hide');
      }
    } catch (e) { if (S) msg('warn', e.message); }
    if (S) { btn.disabled = false; btn.textContent = label; }
  }

  async function exportNow() {
    if (!S || S.role !== 'admin') return;
    msg('ok', 'സൈറ്റിലേക്ക് പ്രസിദ്ധീകരിക്കുന്നു...');
    try {
      var r = await api('triggerSiteUpdate', { pin: S.pin });
      msg('ok', r.message + ' സൈറ്റ് റീഫ്രഷ് ചെയ്താൽ കാണാം (ഒരു മിനിറ്റ് വരെ എടുത്തേക്കാം).');
    } catch (e) { msg('warn', 'പ്രസിദ്ധീകരണ പിഴവ്: ' + e.message); }
  }

  /* ---------- പൊതു API ---------- */
  window.TheyyamNotice = {
    register: function (list) { kavuList = Array.isArray(list) ? list : []; },
    open: open,
    button: function (kavuId, lang) {
      var id = String(kavuId).replace(/[^\w\-]/g, '');
      return '<button type="button" class="tcn-open" style="border:0;border-radius:8px;padding:9px 14px;background:#8b0000;color:#fff;font-weight:700;cursor:pointer;font-family:inherit" ' +
        'onclick="TheyyamNotice.open(\'' + id + '\',\'' + (LANG_NAME[lang] ? lang : 'ml') + '\')">📤 നോട്ടീസ് അപ്‌ലോഡ് ചെയ്യുക</button>';
    },
    close: close
  };
})();
