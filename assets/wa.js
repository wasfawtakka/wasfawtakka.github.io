/* WhatsApp: on Android hand links straight to the app (no web interstitial); never replace the page. */
(function(){
"use strict";
var ID="0029VbETNaaFsn0igE6r0z24",WEB="https://whatsapp.com/channel/"+ID;
var android=/Android/i.test(navigator.userAgent||"");
var APP="intent://channel/"+ID+"#Intent;scheme=whatsapp;end";
var CH=/whatsapp\.com\/channel\/|^whatsapp:\/\/channel\/|(^|\/)whatsapp\.html($|[?#])|^intent:\/\/(whatsapp\.com\/)?channel\//;
var SHARE=/^https:\/\/(wa\.me\/|api\.whatsapp\.com\/send)\/?\?(?:.*&)?text=([^&#]*)/;
function set(a,k,v){if(a.getAttribute(k)!==v)a.setAttribute(k,v)}
function fix(a){
  var h=a.getAttribute("href")||"",m;
  if(CH.test(h)){
    if(android){set(a,"href",APP);a.removeAttribute("target");}
    else{set(a,"href",WEB);set(a,"target","_blank");set(a,"rel","noopener");}
  }else if((m=h.match(SHARE))){
    if(android){set(a,"href","intent://send?text="+m[2]+"#Intent;scheme=whatsapp;end");a.removeAttribute("target");}
    else{set(a,"target","_blank");set(a,"rel","noopener");}
  }
}
function all(){[].forEach.call(document.querySelectorAll("a[href]"),fix)}
function onTap(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(a)fix(a)}
["pointerdown","click"].forEach(function(t){window.addEventListener(t,onTap,true)});
var open=window.open;
window.open=function(u){
  var m=android&&String(u||"").match(SHARE);
  if(m){location.href="intent://send?text="+m[2]+"#Intent;scheme=whatsapp;end";return null;}
  return open.apply(window,arguments);
};
function start(){all();new MutationObserver(all).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["href"]});}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
