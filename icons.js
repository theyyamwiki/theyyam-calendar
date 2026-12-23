/* ഇമോജികൾക്ക് പകരം Font Awesome ഐക്കണുകൾ (പേജിൽ കാണുന്ന എഴുത്തിൽ മാത്രം) */
(function(){
  var M={"📅":"calendar-alt","📍":"map-marker-alt","📷":"camera","📸":"images","🎥":"video","🗺":"map","📌":"thumbtack","📞":"phone",
    "📜":"scroll","🪔":"fire-alt","🔥":"fire","📣":"bullhorn","🙏":"praying-hands","🎨":"palette","🛡":"shield-alt","👑":"crown",
    "🗡":"khanda","🥁":"drum","🎵":"music","🏷":"tag","🏠":"home","🔸":"caret-right","✏":"pen","🏛":"landmark",
    "👹":"theater-masks","🌐":"globe","⚠":"exclamation-triangle","⏳":"hourglass-half","✅":"check-circle","❌":"times-circle","👆":"hand-point-up",
    "📋":"clipboard","📤":"upload","🔐":"lock","📝":"edit","🧾":"receipt","➕":"plus","⬅":"arrow-left","🟥":"square","🟩":"square-full"};
  var re=new RegExp("("+Object.keys(M).join("|")+")\\uFE0F?","gu");
  var l=document.createElement("link");l.rel="stylesheet";
  l.href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css";
  l.onload=function(){
    function swap(n){
      var p=n.parentNode,s=n.nodeValue;
      if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName))return;
      re.lastIndex=0;if(!re.test(s))return;
      var f=document.createDocumentFragment();
      s.split(re).forEach(function(x,i){
        if(i%2){var e=document.createElement("i");e.className="fas fa-"+M[x];e.setAttribute("aria-hidden","true");if(x==="🟥")e.style.color="#c62828";if(x==="🟩")e.style.color="#2e7d32";f.appendChild(e)}
        else if(x)f.appendChild(document.createTextNode(x));
      });
      p.replaceChild(f,n);
    }
    function walk(r){
      if(r.nodeType===3)return swap(r);
      var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),a=[],n;
      while((n=w.nextNode()))a.push(n);
      a.forEach(swap);
    }
    walk(document.body);
    new MutationObserver(function(ms){ms.forEach(function(m){
      if(m.type==="characterData")swap(m.target);else m.addedNodes.forEach(walk);
    })}).observe(document.body,{childList:true,subtree:true,characterData:true});
  };
  document.head.appendChild(l);
})();
