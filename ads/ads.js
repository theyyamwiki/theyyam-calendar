/* പരസ്യ ലിസ്റ്റ് ads/ads.csv-ൽ നിന്ന്. കോളം: section,name,image,phone,link,start,end,show,text */
/* Google Sheet ടാബ് CSV ആയി publish ചെയ്ത ലിങ്ക് ഇവിടെ ഇടുക. ഒഴിച്ചിട്ടാൽ ads/ads.csv വായിക്കും. */
var SHEET="https://docs.google.com/spreadsheets/d/e/2PACX-1vRbrrA9GGPMzsG8KE5jXvOlEQlW6e5aI7wcjtldAtNkfYN_GO6qnIhfyFlFoEt_-QxYtLcA1UjO05ZR/pub?gid=0&single=true&output=csv";
window.loadAds=function(){
var pv=new URLSearchParams(location.search).get("preview")||"";
function rows(t){var out=[],r=[],f="",q=false,i,c;t=t.replace(/^\uFEFF/,"");
for(i=0;i<t.length;i++){c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
else if(c=='"')q=true;else if(c==","){r.push(f);f=""}else if(c=="\n"){r.push(f);out.push(r);r=[];f=""}else if(c!="\r")f+=c}
if(f||r.length){r.push(f);out.push(r)}return out}
function date(s){var m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return new Date(+m[1],m[2]-1,+m[3]);
m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/);return m?new Date(+m[3],m[2]-1,+m[1]):null}
return fetch(SHEET?SHEET+"&_="+Date.now():"ads/ads.csv?_="+Date.now()).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
var now=new Date();now.setHours(0,0,0,0);var list=[];
rows(t).slice(1).forEach(function(c){c=c.map(function(x){return x.trim()});
var img=c[2]||"";if(!img)return;
var d=img.match(/drive\.google\.com\/(?:file\/d\/|.*[?&]id=)([\w-]+)/),key=d?d[1]:img;
var mine=!!pv&&key===pv,s=date(c[5]||""),e=date(c[6]||"");
var live=(c[7]||"").toLowerCase()=="yes"&&s&&e&&now>=s&&now<=e;
if(!live&&!mine)return;
var a={section:(c[0]||"").toLowerCase(),name:c[1],img:d?"https://drive.google.com/thumbnail?id="+d[1]+"&sz=w1600":/^https:\/\//.test(img)?img:"ads/"+img,nums:c[3]||"",link:c[4]||"",caption:c[8]||"",mine:mine};
if(mine)list.unshift(a);else list.push(a)});
return list})};
