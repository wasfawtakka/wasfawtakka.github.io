/* recipe page layout: moves controls only, never recipe text or node order */
(function(){
var css='html body .wtu-row,html body main .wt-recipe-actions .jump-btn,html body main button.jump-btn,main>p.wtu-dup,section.wt-notify,main .wtu-off{display:none!important}'
+'html body .tidy-main>button:not(.cook-btn):not(.wtu-cook){background:#fff3d6!important;color:#7a4a00!important;border:1px solid #e8b84b!important}'
+'.tidy-fold{margin:14px 0;border:1px solid #f0dfc0;border-radius:16px;padding:14px}.tidy-fold>summary{font-weight:700;cursor:pointer}html body .tidy-fold>section{margin:10px 0 0!important}'
+'html.wtu-wait main{opacity:0}html body main.wtu-flex{display:flex!important;flex-direction:column}html body main.wtu-flex>*{order:0!important}html body main.wtu-flex>h1{order:-3!important}html body main.wtu-flex>.wtu-pic{order:-2!important;margin-top:10px!important}html body main.wtu-flex>.tidy-main{order:-1!important}html body main.wtu-flex>p.meta{display:block!important;margin:4px 0}html body main.wtu-flex>.wt-back{order:-4!important;align-self:flex-start}'
+'.wtu-rbar>*:nth-child(n+3){display:none!important}.wtu-rbar{justify-content:center}.wtu-rbar>*{flex:1}'
+'.tidy-main{display:flex;gap:8px;margin:12px 0}.tidy-main>button{flex:1;min-height:52px;margin:0!important;border-radius:14px;font-weight:700}'
+'.tidy-main .cook-btn,.tidy-main .wtu-cook{flex:1.5;background:#b4441a!important;color:#fff!important;border-color:#b4441a!important}'
+'html body .tidy-main>.share-btn{background:#fff3d6!important;color:#7a4a00!important;border:1px solid #e8b84b!important}'
+'.wt-recipe-actions:empty,.recipe-actions-x:empty{display:none}'
+'.tidy-more{margin:14px 0;border:1px solid #f0dfc0;border-radius:16px;padding:12px}.tidy-more summary{font-weight:700;cursor:pointer}'
+'.tidy-more>:not(summary){margin-top:10px}.tidy-more>button,.tidy-more>a{display:block;width:100%;box-sizing:border-box;text-align:center}'
+'ul.ingredients{display:flex!important;flex-direction:column}ul.ingredients>li[data-grp]{position:relative;margin-top:44px!important}'
+'ul.ingredients>li[data-grp]::before{content:attr(data-grp);position:absolute;bottom:calc(100% + 6px);inset-inline:0;font-weight:800;color:#b4441a;font-size:17px;padding:6px 0;border-bottom:2px solid #f0dfc0;}'
+'html[lang^=en] ul.ingredients>li[data-grp]::before{content:attr(data-grp-en)}';
var G=[['الأرز والعدس','Rice and lentils',[0,1,2,27,28,31,32,33]],['المكرونة والحمص','Pasta and chickpeas',[3,4,29,30,34]],['البصل المقرمش','Crispy onions',[5,6,7]],['الصلصة','Tomato sauce',[8,9,10,11,12,13,14,15,16,17]],['الدقة','Daqqa',[18,19,20,21,22,23]],['زيت الشطة','Chilli oil',[24,25,26]]];
var root=document.documentElement;
/* runs in <head>: styles apply before first paint, so the old layout never flashes */
root.classList.add("wtu-wait");
var s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
var row,more;
function q(x){return document.querySelector(x)}
function put(box,e){if(e&&e.parentNode!==box)box.appendChild(e)}
function apply(){
  var main=q("main");if(!main)return;
  var li=document.querySelectorAll("ul.ingredients>li"),n=0;
  if(li.length===35&&/\/koshari-egyptian(\.html)?$/.test(location.pathname))G.forEach(function(g){g[2].forEach(function(i,j){li[i].style.order=n++;if(!j){li[i].setAttribute("data-grp",g[0]);li[i].setAttribute("data-grp-en",g[1])}})});
  var h1=q("main>h1"),img=q("main>picture")||q("main>img");if(h1&&img){img.classList.add("wtu-pic");main.classList.add("wtu-flex")}
  if(!row){row=document.createElement("div");row.className="tidy-main";more=document.createElement("details");more.className="tidy-more";
    more.innerHTML="<summary>"+(root.lang.indexOf("en")===0?"More tools":"أدوات إضافية")+"</summary>"}
  /* older template builds its own .tools bar: its buttons are the visible ones */
  var tools=q("main .tools");
  if(tools)[].slice.call(tools.children).forEach(function(e){var t=e.textContent;
    if(/احفظ الوصفة|محفوظة|Saved?\b/i.test(t)){e.classList.add("fav");put(row,e)}
    else if(/وضع الطبخ|Cook(ing)? mode/i.test(t)){e.classList.add("wtu-cook");row.insertBefore(e,row.firstChild)}
    else if(e.tagName==="A"&&(e.getAttribute("href")||"")[0]==="#")e.classList.add("wtu-off")});
  var oc=q("main .cook-btn:not(.wtu-cook)");
  if(q(".wtu-cook")){if(oc)oc.classList.add("wtu-off")}else if(oc&&oc.parentNode!==row)row.insertBefore(oc,row.firstChild);
  [".wt-fav-btn",".share-btn"].forEach(function(x){var e=q("main "+x);if(e&&!(x===".wt-fav-btn"&&row.querySelector(".fav")))put(row,e)});
  var pic=q("main>picture")||q("main>img")||q("main>.meta")||h1||q("main>.actions")||q("main>.wt-back");
  if(pic&&row.children.length&&!row.parentNode)pic.after(row);
  if(q("main .btns a[href*=youtu]")){var w=q("main>p.wt-watch");if(w)w.classList.add("wtu-off")}
  [".wt-menu-qr-link",".wt-print-preview-btn",".print-btn",".wt-clean-share","#shopBox"].forEach(function(x){var e=q("main "+x);if(e&&!row.contains(e))put(more,e)});
  var ra=q("main>.recipe-actions");if(ra)put(more,ra);
  [].slice.call(document.querySelectorAll("main>.btns")).forEach(function(e,i){if(i)e.classList.add("wtu-off")});
  [].slice.call(document.querySelectorAll("main>p.proof")).forEach(function(e){e.classList.add("wtu-off")});
  var rel=q("main>section.related");
  [q("#remix"),more.children.length>1?more:null,q(".wt-recipe-summary")].forEach(function(e,i){if(!e||e.wtuDone)return;e.wtuDone=1;if(rel)rel.before(e);else main.appendChild(e)});
  var ins=q("main .wt-install-btn");if(ins&&!ins.wtuDone){ins.wtuDone=1;if(rel)rel.before(ins);else main.appendChild(ins)}
  fold(q("#remix"),"عدّل الوصفة (ريمكس التكة)","Adjust this recipe (Takka remix)");
  fold(q("main section.rating-box"),"قيّم الوصفة","Rate this recipe");
}
function fold(sec,ar,en){
  if(!sec||sec.parentNode.className==="tidy-fold")return;
  var d=document.createElement("details"),m=document.createElement("summary");d.className="tidy-fold";
  m.textContent=root.lang.indexOf("en")===0?en:ar;d.appendChild(m);sec.before(d);d.appendChild(sec);
}
function show(){root.classList.remove("wtu-wait")}
function start(){
  var t,runs=0,main=q("main");
  function go(){try{apply()}catch(e){show()}}
  go();setTimeout(function(){go();show()},120);
  if(main)new MutationObserver(function(){if(runs>40)return;clearTimeout(t);t=setTimeout(function(){runs++;go()},100)}).observe(main,{childList:true,subtree:true});
  window.addEventListener("load",function(){setTimeout(go,300)});
}
setTimeout(show,2500);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
