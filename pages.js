var API="https://script.google.com/macros/s/AKfycbyQTfSgfBaM_7rziDdYzVXlE6Y9-89MISo93WHviLzSimbx6yy_3JHIl71mhbdKJUgj/exec";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function norm(s){return String(s||"").replace(/ന്\u200d/g,"ൻ").replace(/ര്\u200d/g,"ർ").replace(/ല്\u200d/g,"ൽ").replace(/ള്\u200d/g,"ൾ").replace(/ണ്\u200d/g,"ൺ").replace(/[\s\u200b-\u200d\u00a0]+/g,"").toLowerCase()}
function tyList(s){return String(s||"").split(/,\s*|\s*\/\s*/).map(function(x){return x.trim()}).filter(Boolean)}
function decode(txt){var t=(txt||"").trim();try{var b=atob(t),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);var d=new TextDecoder("utf-8").decode(a);if(d.indexOf("kavu_name")>-1||d.indexOf("image_url")>-1)return d}catch(e){}return txt}
function csv(f){return fetch(f+"?_="+Date.now()).then(function(r){if(!r.ok)throw new Error(f);return r.text()}).then(function(t){return Papa.parse(decode(t),{header:true,skipEmptyLines:true,transformHeader:function(h){return h.trim()}}).data})}
function safeUrl(u){return /^https:\/\//.test(u||"")?u:""}
function tyLink(n){return "theyyam.html?name="+encodeURIComponent(n)}
function kavuLink(id){return "kavukal.html?k="+encodeURIComponent(id)}
function loadPhotos(kind,key){return fetch(API+"?action=photos&kind="+kind+"&key="+encodeURIComponent(key)+"&_="+Date.now()).then(function(r){return r.json()}).catch(function(){return{photos:[],mapLink:""}})}
function showPhotos(el,list){el.innerHTML=list.length?list.map(function(p){var u=safeUrl(p.url);return u?'<figure><a href="'+esc(u)+'" target="_blank" rel="noopener"><img src="'+esc(u)+'" alt="" loading="lazy"></a>'+(p.credit?'<figcaption>ഫോട്ടോ: '+esc(p.credit)+'</figcaption>':'')+'</figure>':''}).join(""):'<p class="muted">ഫോട്ടോ ഇതുവരെ ചേർത്തിട്ടില്ല.</p>'}
/* ചിത്രം 1600px ആയി ചെറുതാക്കും (വേഗത്തിൽ അപ്‌ലോഡ്; ഫോണിലെ ലൊക്കേഷൻ വിവരം നീങ്ങും) */
function shrink(file){return new Promise(function(res,rej){var img=new Image(),url=URL.createObjectURL(file);img.onload=function(){var k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);var u=c.toDataURL("image/webp",0.85);if(u.indexOf("data:image/webp")!==0)u=c.toDataURL("image/jpeg",0.85);shrink.mime=u.slice(5,u.indexOf(";"));res(u.split(",")[1])};img.onerror=function(){rej(new Error("ഈ ചിത്രം തുറക്കാനായില്ല. JPG ഫോട്ടോ തിരഞ്ഞെടുക്കുക."))};img.src=url})}
var TY_API="https://script.google.com/macros/s/AKfycbzi0Mi0JfxAjkIukeV7GEnvqsJkO00o8LNXSDDK4a5ZEo_6ocjeLalMSo33fKHfduB3/exec";
function post(o){return fetch(o.action==="photoSubmit"&&o.kind==="theyyam"?TY_API:API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||"പിഴവ്");return j})}
function uploadForm(box,kind,extra){
  var withMap=kind==="kavu";
  box.innerHTML='<h3>'+(withMap?"കാവ് ഫോട്ടോ / ലൊക്കേഷൻ ചേർക്കാം":"തെയ്യം ഫോട്ടോ ചേർക്കാം")+'</h3><form><label>ഫോട്ടോ<input type="file" name="f" accept="image/*"></label>'+
  (withMap?'<label>Google Maps ലിങ്ക്<input type="url" name="map" placeholder="https://maps.app.goo.gl/..."></label><button type="button" class="alt">ഞാൻ ഇപ്പോൾ കാവിലാണ്: എന്റെ ലൊക്കേഷൻ ചേർക്കുക</button>':'')+
  '<label>നിങ്ങളുടെ പേര് (ഫോട്ടോയ്ക്കൊപ്പം കാണിക്കും, നിർബന്ധമില്ല)<input type="text" name="credit" maxlength="60"></label><label class="chk"><input type="checkbox" name="ok" required> ഇത് ഞാൻ എടുത്തതോ പ്രസിദ്ധീകരിക്കാൻ അനുമതിയുള്ളതോ ആയ വിവരമാണ്</label><button type="submit">സമർപ്പിക്കുക</button><p class="msg" role="status"></p></form>';
  var f=box.querySelector("form"),msg=box.querySelector(".msg"),geo=box.querySelector(".alt");
  if(geo)geo.onclick=function(){if(!navigator.geolocation){msg.textContent="ഈ ഫോണിൽ ലൊക്കേഷൻ ലഭ്യമല്ല.";return}msg.textContent="ലൊക്കേഷൻ എടുക്കുന്നു...";navigator.geolocation.getCurrentPosition(function(p){f.map.value="https://maps.google.com/?q="+p.coords.latitude.toFixed(6)+","+p.coords.longitude.toFixed(6);msg.textContent="ലൊക്കേഷൻ ചേർത്തു."},function(){msg.textContent="ലൊക്കേഷൻ ലഭിച്ചില്ല. Maps ലിങ്ക് പേസ്റ്റ് ചെയ്യുക."},{enableHighAccuracy:true,timeout:15000})};
  f.onsubmit=function(ev){ev.preventDefault();var file=f.f.files[0],map=withMap?f.map.value.trim():"";if(!file&&!map){msg.textContent=withMap?"ഫോട്ടോയോ ലൊക്കേഷനോ ചേർക്കുക.":"ഫോട്ടോ തിരഞ്ഞെടുക്കുക.";return}
    var btn=f.querySelector('[type=submit]');btn.disabled=true;msg.textContent="അയക്കുന്നു...";
    (file?shrink(file):Promise.resolve("")).then(function(b64){var o={action:"photoSubmit",kind:kind,base64Data:b64,mimeType:shrink.mime||"image/jpeg",mapLink:map,credit:f.credit.value};for(var k in extra)o[k]=extra[k];return post(o)}).then(function(j){f.reset();msg.textContent=j.message}).catch(function(e){msg.textContent=e.message}).then(function(){btn.disabled=false})};
}
