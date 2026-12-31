/* recipe page layout: moves controls only, never recipe text or node order */
(function(){
var css='html body .wtu-row,html body main .wt-recipe-actions .jump-btn,html body main button.jump-btn,main>p.wtu-dup,section.wt-notify{display:none!important}'
+'.wtu-rbar>*:nth-child(n+3){display:none!important}.wtu-rbar{justify-content:center}.wtu-rbar>*{flex:1}'
+'.tidy-main{display:flex;gap:8px;margin:12px 0}.tidy-main>button{flex:1;min-height:52px;margin:0!important;border-radius:14px;font-weight:700}'
+'.tidy-main .cook-btn{flex:1.5;background:#b4441a!important;color:#fff!important;border-color:#b4441a!important}'
+'html body .tidy-main>.share-btn{background:#fff3d6!important;color:#7a4a00!important;border:1px solid #e8b84b!important}'
+'.wt-recipe-actions:empty,.recipe-actions-x:empty{display:none}'
+'.tidy-more{margin:14px 0;border:1px solid #f0dfc0;border-radius:16px;padding:12px}.tidy-more summary{font-weight:700;cursor:pointer}'
+'.tidy-more>:not(summary){margin-top:10px}.tidy-more>button,.tidy-more>a{display:block;width:100%;box-sizing:border-box;text-align:center}'
+'ul.ingredients{display:flex!important;flex-direction:column}ul.ingredients>li[data-grp]{position:relative;margin-top:44px!important}'
+'ul.ingredients>li[data-grp]::before{content:attr(data-grp);position:absolute;bottom:calc(100% + 6px);inset-inline:0;font-weight:800;color:#b4441a;font-size:17px;padding:6px 0;border-bottom:2px solid #f0dfc0;}'
+'html[lang^=en] ul.ingredients>li[data-grp]::before{content:attr(data-grp-en)}';
var G=[['الأرز والعدس','Rice and lentils',[0,1,2,27,28,31,32,33]],['المكرونة والحمص','Pasta and chickpeas',[3,4,29,30,34]],['البصل المقرمش','Crispy onions',[5,6,7]],['الصلصة','Tomato sauce',[8,9,10,11,12,13,14,15,16,17]],['الدقة','Daqqa',[18,19,20,21,22,23]],['زيت الشطة','Chilli oil',[24,25,26]]];
function run(){
  var s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
  var li=document.querySelectorAll("ul.ingredients>li"),n=0;
  if(li.length===35&&/\/koshari-egyptian(\.html)?$/.test(location.pathname))G.forEach(function(g){g[2].forEach(function(i,j){li[i].style.order=n++;if(!j){li[i].setAttribute("data-grp",g[0]);li[i].setAttribute("data-grp-en",g[1])}})});
  var q=function(x){return document.querySelector(x)},pic=q("main picture")||q("main>img")||q("main .meta")||q("main h1"),row=document.createElement("div"),more=document.createElement("details");
  row.className="tidy-main";[".cook-btn",".wt-fav-btn",".share-btn"].forEach(function(x){var e=q("main "+x);if(e)row.appendChild(e)});var tb=q("main .tools");if(tb)[].slice.call(tb.children).forEach(function(e){var t=e.textContent;if(/احفظ الوصفة|محفوظة|Saved?\b/i.test(t)&&!row.querySelector(".wt-fav-btn,.fav")){e.classList.add("fav");row.appendChild(e)}else if((e.tagName==="A"&&(e.getAttribute("href")||"")[0]==="#")||(/وضع الطبخ|Cook(ing)? mode/i.test(t)&&row.querySelector(".cook-btn")))e.style.display="none"});
  if(pic&&row.children.length)pic.after(row);
  more.className="tidy-more";more.innerHTML='<summary><span data-ar="أدوات إضافية" data-en="More tools">أدوات إضافية</span></summary>';
  if(document.documentElement.lang.indexOf("en")===0)more.querySelector("span").textContent="More tools";
  [".wt-menu-qr-link",".wt-print-preview-btn",".print-btn",".wt-clean-share"].forEach(function(x){var e=q("main "+x);if(e)more.appendChild(e)});
  var rel=q("main section.related"),remix=q("#remix"),trust=q(".wt-recipe-summary");
  if(more.children.length===1)more=null;
  [remix,more,trust].forEach(function(e){if(!e)return;if(rel)rel.before(e);else q("main").appendChild(e)});
}
window.addEventListener("load",function(){setTimeout(run,600)});
})();
