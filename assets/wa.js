/* WhatsApp channel: official https link, top frame (in-app browsers block _blank/intent).
   Desktop-site mode on a phone hides the mobile user agent, so WhatsApp treats
   the https link as a desktop visit and never hands it to the app; on a touch
   phone with a desktop user agent, link straight to the app scheme instead.
   Normal mobile and true desktop keep the https link that already works. */
(function(){
"use strict";
var ID="0029VbETNaaFsn0igE6r0z24",WEB="https://whatsapp.com/channel/"+ID;
var ua=navigator.userAgent||"";
var android=/Android/i.test(ua);
var mobileUA=/Android|iPhone|iPad|iPod/i.test(ua);
var touch=(navigator.maxTouchPoints||0)>0||"ontouchstart" in window;
var phoneScreen=!!(window.screen&&screen.width&&screen.width<=900);
var desktopMode=touch&&phoneScreen&&!mobileUA;
/* The web address after S.browser_fallback_url is used only when no app can open the link. */
function app(path,web){return "intent://"+path+"#Intent;scheme=whatsapp;S.browser_fallback_url="+encodeURIComponent(web)+";end";}
function send(text){return app("send?text="+text.replace(/;/g,"%3B"),"https://api.whatsapp.com/send?text="+text);}
var APP=app("channel/"+ID,WEB);
var CH=/whatsapp\.com\/channel\/|^whatsapp:\/\/channel\/|(^|\/)whatsapp\.html($|[?#])|^intent:\/\/(whatsapp\.com\/)?channel\//;
var SHARE=/^https:\/\/(wa\.me\/|api\.whatsapp\.com\/send)\/?\?(?:.*&)?text=([^&#]*)/;
function set(a,k,v){if(a.getAttribute(k)!==v)a.setAttribute(k,v)}
function fix(a){
  var h=a.getAttribute("href")||"",m;
  if(CH.test(h)){
    /* Official https channel link in the top frame: in-app browsers block
       new windows and intent:// hand-offs, so never use either here.
       Desktop-site mode on a phone: app scheme, same top frame. */
    set(a,"href",desktopMode?"whatsapp://channel/"+ID:WEB);set(a,"target","_top");set(a,"rel","noopener");
  }else if((m=h.match(SHARE))){
    if(android){set(a,"href",send(m[2]));a.removeAttribute("target");}
    else{set(a,"target","_blank");set(a,"rel","noopener");}
  }
}
function all(){[].forEach.call(document.querySelectorAll("a[href]"),fix)}
function onTap(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(a)fix(a)}
["pointerdown","click"].forEach(function(t){window.addEventListener(t,onTap,true)});
var open=window.open;
window.open=function(u){
  var m=android&&String(u||"").match(SHARE);
  if(m){location.href=send(m[2]);return null;}
  return open.apply(window,arguments);
};
function start(){all();new MutationObserver(all).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["href"]});}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
