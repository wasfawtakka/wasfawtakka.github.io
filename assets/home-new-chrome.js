/* Preview-only chrome shared by home-new and its footer pages. */
(function(){
"use strict";
var ICON={
 moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>'};
var st=document.createElement("style");
st.textContent=".wt-theme-icon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;display:block}";
document.head.appendChild(st);
var trial=false,saved="ar";
try{trial=sessionStorage.getItem("wt-trial")==="1";saved=localStorage.getItem("wt-language")||"ar";}catch(e){}
var url=new URL(location.href),q=url.searchParams.get("lang");
if(!q&&saved==="en"){url.searchParams.set("lang","en");location.replace(url.href);return;}
if(q){try{localStorage.setItem("wt-language",q);}catch(e){}}
function set(el,v){if(el&&el.textContent!==v)el.textContent=v;}
function paint(){
  var en=document.documentElement.lang==="en",dark=document.documentElement.getAttribute("data-theme")==="dark";
  var ic=document.querySelector(".wt-theme-icon"),name=dark?"sun":"moon";
  if(ic&&(ic.getAttribute("data-i")!==name||!ic.querySelector("svg"))){ic.innerHTML=ICON[name];ic.setAttribute("data-i",name);}
  [].forEach.call(document.querySelectorAll("button"),function(b){
    if(b.childElementCount===0&&b.textContent.indexOf("\uD83C\uDF10")>=0)b.textContent=b.textContent.replace("\uD83C\uDF10","").trim();
  });
  [].forEach.call(document.querySelectorAll("[data-trial-en]"),function(el){
    if(!el.hasAttribute("data-trial-ar"))el.setAttribute("data-trial-ar",el.textContent);
    set(el,el.getAttribute(en?"data-trial-en":"data-trial-ar"));
  });
  var t=document.body.getAttribute("data-trial-title");
  if(en&&t&&document.title!==t)document.title=t;
  [].forEach.call(document.querySelectorAll('a[href^="whatsapp://channel/"],a[href="whatsapp.html"]'),function(a){a.href="https://www.whatsapp.com/channel/0029VbETNaaFsn0igE6r0z24";a.target="_blank";a.rel="noopener";});
  if(trial){
    var home=document.querySelector('.wt-mobile-dock [data-nav="home"]'),s=document.querySelector('.wt-mobile-dock [data-nav="search"]');
    [[home,""],[s,"#search"]].forEach(function(p){
      if(!p[0])return;var want=new URL("home-new.html"+(en?"?lang=en":"")+p[1],location.href).href;
      if(p[0].href!==want)p[0].href=want;
    });
  }
}
paint();setInterval(paint,300);
})();
