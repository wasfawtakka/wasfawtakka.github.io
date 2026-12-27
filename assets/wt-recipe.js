/* Adds classes and a visual order only. No text or quantity is changed. */
(function(){
"use strict";
var KIND=[["wtr-ing",/المقادير|المكونات|ingredients/i],["wtr-steps",/التسوية|الطريقة|الخطوات|التحضير|method|instructions|steps|cooking/i],["wtr-safe",/السلامة|الحساسية|safety|allerg/i],["wtr-tip",/تكة الشيف|التكة|نصيحة|tip|takka/i]];
function order(el){
  if(el.matches("nav"))return 0;
  if(el.matches(".recipe-en")&&el.getClientRects().length)return 1;
  if(el.matches("h1,.wtu-row"))return 1;
  if(el.matches("picture,figure,img"))return 2;
  if(el.matches("p")&&!el.querySelector("a.cta"))return el.compareDocumentPosition(el.parentNode.querySelector("section")||el)&4?3:9;
  if(el.matches(".meta,.wt-recipe-summary,.grid"))return 4;
  if(el.matches(".wt-recipe-actions,.recipe-actions-x,.actions"))return 5;
  if(el.matches(".scale-bar,.scale-actions"))return 6;
  if(el.matches(".ing-sec,.shop-add"))return 7;
  return 8;
}
function put(el,o){o=String(o);if(el.style.order!==o)el.style.order=o;}
function run(main){
  var art=main.querySelector(":scope>article");
  if(art&&!main.querySelector(":scope>h1")){
    put(art,1);[].forEach.call(main.children,function(el){if(el!==art)put(el,8);});
    [].forEach.call(art.children,function(el){put(el,order(el));});
  }else [].forEach.call(main.children,function(el){put(el,order(el));});
  [].forEach.call(main.querySelectorAll("section"),function(s){
    if(s.matches(".related,.sim,.wt-notify,.wtu-platforms")||s.closest(".related,.sim"))return;
    var h=s.querySelector("h2,h3");
    if(!s.classList.contains("wtr-sec"))s.classList.add("wtr-sec");
    if(s.matches(".ing-sec"))s.classList.add("wtr-ing");
    else if(h)KIND.some(function(k){if(k[1].test(h.textContent)){s.classList.add(k[0]);return true;}return false;});
    s.classList.toggle("wtr-empty",!s.textContent.trim()&&!s.querySelector("img,button,input,iframe,svg"));
    if(s.querySelector(":scope>ol"))s.classList.add("wtr-steps");
  });
}
function init(){
  var main=document.querySelector("main");if(!main)return;
  main.classList.add("wtr");run(main);
  new MutationObserver(function(){run(main);}).observe(main,{childList:true});
  [800,2000,3500].forEach(function(d){setTimeout(function(){run(main);},d);});
}
init();
})();
