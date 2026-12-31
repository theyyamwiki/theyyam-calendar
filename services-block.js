/* ഹോം പേജ്: കാവരികെക്ക് താഴെ. index.html-ൽ: <script src="srv/data.js"></script><script src="services-block.js"></script> */
(function(){var k=document.getElementById("kvBlock");if(!k||!window.SRV)return;
var s=document.createElement("style");s.textContent="#srvBox{margin:10px 0;padding:8px;border:2px solid #8b0000;border-radius:14px;background:#fff6e0}#srvBox h3{margin:2px 0 8px;text-align:center;color:#8b0000}#srvBox div{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#srvBox a{text-decoration:none;text-align:center;color:#3a1500;font-weight:700;font-size:.72rem;overflow-wrap:anywhere}#srvBox img{width:100%;aspect-ratio:1;border-radius:10px;display:block;margin-bottom:2px}";
document.head.appendChild(s);var b=document.createElement("section");b.id="srvBox";k.after(b);
function draw(){var i=srvLang();b.innerHTML="<h3>"+["മറ്റു സേവനങ്ങൾ","Other Services"][i]+"</h3><div>"+SRV.map(function(x){return'<a href="services.html?c='+x[0]+'"><img loading="lazy" alt="" src="srv/'+x[0]+'.jpg">'+x[1+i]+"</a>"}).join("")+"</div>"}
document.addEventListener("click",function(e){if(/^langBtn/.test(e.target.id))setTimeout(draw,50)});draw()})();
