/* WhatsApp: the plain official channel link in the top frame, with no app hand-off. */
(function(){
"use strict";
var ID="0029VbETNaaFsn0igE6r0z24",WEB="https://whatsapp.com/channel/"+ID;
var CH=/whatsapp\.com\/channel\/|^whatsapp:\/\/channel\/|(^|\/)whatsapp\.html($|[?#])|^intent:\/\/(whatsapp\.com\/)?channel\//;
var SHARE=/^https:\/\/(wa\.me\/|api\.whatsapp\.com\/send)\/?\?(?:.*&)?text=([^&#]*)/;
var DESK=!!(window.matchMedia&&matchMedia("(hover:hover) and (pointer:fine)").matches);
function set(a,k,v){if(a.getAttribute(k)!==v)a.setAttribute(k,v)}
function fix(a){
  var h=a.getAttribute("href")||"",m;
  if(CH.test(h)){
    set(a,"href",WEB);set(a,"target",DESK?"_blank":"_top");set(a,"rel","noopener");
  }else if((m=h.match(SHARE))){
    set(a,"target","_top");set(a,"rel","noopener");
  }
}
function all(){[].forEach.call(document.querySelectorAll("a[href]"),fix)}
function onTap(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(a)fix(a)}
["pointerdown","click"].forEach(function(t){window.addEventListener(t,onTap,true)});
function start(){all();new MutationObserver(all).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["href"]});}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
