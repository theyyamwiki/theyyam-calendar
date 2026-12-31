/* അഡ്മിൻ PIN ലോഗിൻ ചെയ്താൽ മാത്രം താരിഫും WhatsApp ഷെയറും */
(function () {
  const API = "https://script.google.com/macros/s/AKfycbwF3Z17vFEcA6g1z6Zi-WxyvDOgaDeLUNnidrkg7dQQGiv4QyUXmss0ekzVgYkdCg-q/exec";
  const box = document.createElement("div");
  box.style.cssText = "max-width:640px;margin:16px auto;padding:12px;text-align:center;font-family:sans-serif";
  document.body.appendChild(box);
  const get = () => { try { return sessionStorage.getItem("adPin"); } catch (e) { return null; } };
  const set = p => { try { p ? sessionStorage.setItem("adPin", p) : sessionStorage.removeItem("adPin"); } catch (e) {} document.dispatchEvent(new Event("adpin")); };

  function btn(text, fn) {
    const b = document.createElement("button");
    b.textContent = text;
    b.style.cssText = "margin:6px;padding:10px 14px;border:0;border-radius:8px;background:#128c4a;color:#fff;font-size:14px;cursor:pointer";
    b.onclick = fn;
    return b;
  }
  const wa = text => window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");

  function loggedOut() {
    box.textContent = "";
    const b = btn("🔒 Admin", () => { const p = prompt("അഡ്മിൻ PIN"); if (p) login(p.trim()); });
    b.style.background = "#777";
    b.style.fontSize = "12px";
    box.appendChild(b);
  }

  async function login(pin) {
    box.textContent = "പരിശോധിക്കുന്നു...";
    try {
      const r = await (await fetch(API, { method: "POST", body: pin })).json();
      if (!r.ok) { set(null); alert(r.error); return loggedOut(); }
      set(pin);
      show(r.tariff);
    } catch (e) {
      alert("Web App-മായി ബന്ധപ്പെടാനായില്ല");
      loggedOut();
    }
  }

  function show(tariff) {
    box.textContent = "";
    const lines = tariff.map(t => `${t[0]} (${t[1]} ദിവസം) – ₹${t[2]}` + (t[3] ? ` (ബാനർ: ${t[3]} px)` : ""));
    const card = document.createElement("div");
    card.style.cssText = "background:#fff;color:#222;border:1px solid #ccc;border-radius:10px;padding:10px";
    card.textContent = "പരസ്യ താരിഫ്\n\n" + lines.join("\n");
    card.style.whiteSpace = "pre-line";
    const text = "തെയ്യം കലണ്ടർ – പരസ്യ താരിഫ്\n\n" + lines.join("\n") + "\n\n" + location.href;
    box.append(card,
      btn("📤 താരിഫ് ഷെയർ ചെയ്യുക", () => wa(text)),
      btn("📤 ഈ പേജ് ഷെയർ ചെയ്യുക", () => wa(document.title + "\n" + location.href)),
      btn("ലോഗൗട്ട്", () => { set(null); loggedOut(); }));
  }

  get() ? login(get()) : loggedOut();
})();
