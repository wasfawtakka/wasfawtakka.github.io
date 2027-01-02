/* Kitchen/section pages: thumbnails, search, filters, gradual loading */
(function(){
"use strict";
var list=document.querySelector("main.kmain .list");if(!list)return;
var rows=[].slice.call(list.querySelectorAll(".rrow"));if(!rows.length)return;
var STEP=24,limit=STEP,q="",vid=false,ings={},loading=false;
function en(){return document.documentElement.lang==="en"}
function L(a,e){return en()?e:a}
function norm(s){return String(s||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}
var items=rows.map(function(r){
 var a=r.querySelector(".rtitle"),m=a&&a.getAttribute("href").match(/([^\/]+)\.html/),s=m?m[1]:"";
 return {r:r,s:s,t:norm(a.textContent+" "+(a.getAttribute("data-en")||"")),v:!!r.querySelector("a.rbtn.watch[href]"),img:false};
});
var css=document.createElement("style");
css.textContent=".kf{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.kf input{flex:1 1 100%;min-width:0;height:46px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:inherit;font:inherit;font-size:16px;padding:0 14px}.kf button{min-height:40px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:inherit;font:inherit;font-size:13px;font-weight:800;padding:4px 14px;cursor:pointer}.kf button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}.kf output{flex:1 1 100%;font-size:12.5px;color:var(--mut)}html body .list .rrow.kt:not(#_){grid-template-columns:76px minmax(0,1fr)!important;column-gap:10px;row-gap:6px}html body .list .rrow.kt .kth{grid-row:1/3;width:76px;height:76px;object-fit:cover;border-radius:10px;align-self:start;background:var(--line)}html body .list .rrow.kt .rtitle{grid-column:2}html body .list .rrow.kt .ract:not(#_){grid-column:2;justify-self:start;display:flex;gap:6px}html body .list .rrow.kt .ract .rbtn{min-width:64px;height:36px}html body .list .rrow.kt .ract .rbtn.off{display:none}html body .list .rrow[hidden]{display:none!important}.kmore{display:block;width:100%;min-height:46px;margin:6px 0 12px;border:1.5px solid var(--acc);border-radius:14px;background:transparent;color:var(--acc);font:inherit;font-weight:800;cursor:pointer}.kmore[hidden]{display:none}.kf,.kmore{grid-column:1/-1}";
document.head.appendChild(css);
var box=document.createElement("div");box.className="kf";
var input=document.createElement("input");input.type="search";box.appendChild(input);
function chip(){var b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed","false");box.appendChild(b);return b}
var PG=(location.pathname.match(/kitchen-([a-z-]+)\.html/)||[])[1]||"";
var CH=[["دجاج","Chicken"],["لحم","Meat"],["أرز","Rice"]].filter(function(c){
 if(/^(desserts|drinks-cold|drinks-hot|pickles|sauces)$/.test(PG))return false;
 if(PG==="chicken"&&c[0]!=="أرز")return false;
 var w=norm(c[0]),e=c[1].toLowerCase();return items.filter(function(x){return x.t.indexOf(w)>-1||x.t.indexOf(e)>-1}).length>=3;
}).map(function(c){
 var b=chip();b.onclick=function(){var on=b.getAttribute("aria-pressed")!=="true";CH.forEach(function(x){x.b.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed",on);input.value="";search(on?c[0]:"")};
 return {b:b,c:c};
});
var vb=null;if(items.some(function(x){return x.v})&&!items.every(function(x){return x.v})){vb=chip();vb.onclick=function(){vid=!vid;vb.setAttribute("aria-pressed",vid);limit=STEP;draw()}}
var clr=chip();clr.removeAttribute("aria-pressed");clr.hidden=true;clr.style.cssText="border-color:var(--acc);color:var(--acc);width:100%";
clr.onclick=function(){input.value="";q="";vid=false;CH.forEach(function(x){x.b.setAttribute("aria-pressed","false")});if(vb)vb.setAttribute("aria-pressed","false");limit=STEP;draw()};
var out=document.createElement("output");box.appendChild(out);
list.insertBefore(box,list.firstChild);
var more=document.createElement("button");more.type="button";more.className="kmore";list.appendChild(more);
more.onclick=function(){limit+=STEP;draw()};
function thumb(x){
 if(x.img||!x.s)return;x.img=true;
 var i=document.createElement("img");i.className="kth";i.alt="";i.loading="lazy";i.decoding="async";i.width=76;i.height=76;
 i.onerror=function(){i.onerror=function(){i.style.visibility="hidden"};i.src="recipes/images/"+x.s+".jpg"};
 i.src="recipes/images/"+x.s+"-320.webp";x.r.insertBefore(i,x.r.firstChild);x.r.classList.add("kt");
}
function hit(x){
 if(vid&&!x.v)return false;if(!q)return true;
 return q.split(/\s+/).every(function(w){return x.t.indexOf(w)>-1||(ings[x.s]||"").indexOf(w)>-1||((window.WT_EN_ING||{})[x.s]||"").indexOf(w)>-1});
}
function draw(){
 var n=0;items.forEach(function(x){var ok=hit(x);if(ok)n++;var show=ok&&n<=limit;x.r.hidden=!show;if(show)thumb(x)});
 out.textContent=n?L("عدد الوصفات: "+n,n+(n===1?" recipe":" recipes")):L("مفيش وصفات مطابقة.","No matching recipes.");
 clr.hidden=!(q||vid);clr.textContent=L("✕ مسح الفلاتر","✕ Clear filters");
 more.hidden=n<=limit;more.textContent=L("اعرض المزيد ("+(n-limit)+")","Show more ("+(n-limit)+")");
}
/* ingredient text is fetched only when the visitor searches */
function search(term){
 q=norm((typeof term==="string"?term:input.value).trim());limit=STEP;draw();
 if(!q||loading)return;loading=true;
 var s=document.createElement("script");s.src="home-search-data.js?v=20270102g";
 s.onload=function(){(window.RECIPES||[]).forEach(function(r){ings[r[0]]=norm((r[4]||[]).join(" ")+" "+JSON.stringify(r[5]||""))});draw()};
 s.onerror=function(){loading=false};document.head.appendChild(s);
 var e=document.createElement("script");e.src="assets/en-ingredients.js?v=20270102c";
 e.onload=function(){draw()};document.head.appendChild(e);
}
input.oninput=function(){CH.forEach(function(x){x.b.setAttribute("aria-pressed","false")});search(input.value)};
function labels(){
 input.placeholder=L("ابحث بالاسم أو المكوّن","Search by name or ingredient");input.setAttribute("aria-label",input.placeholder);
 CH.forEach(function(x){x.b.textContent=L(x.c[0],x.c[1])});if(vb)vb.textContent=L("▶ بالفيديو","▶ With video");draw();
}
new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
labels();
})();
