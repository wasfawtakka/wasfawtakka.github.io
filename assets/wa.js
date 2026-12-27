/* WhatsApp: open the channel in the app on phones; recipe shares never replace the page. */
(function(){
"use strict";
var ID="0029VbETNaaFsn0igE6r0z24",WEB="https://whatsapp.com/channel/"+ID;
var ua=navigator.userAgent||"",android=/Android/i.test(ua),phone=android||/iPhone|iPad|iPod/i.test(ua);
var INTENT="intent://whatsapp.com/channel/"+ID+"#Intent;scheme=https;package=com.whatsapp;S.browser_fallback_url="+encodeURIComponent(WEB)+";end";
function fix(e){
  var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;
  if(!a)return;
  var h=a.getAttribute("href")||"";
  if(/whatsapp\.com\/channel\/|^whatsapp:\/\/channel\/|(^|\/)whatsapp\.html($|[?#])|^intent:\/\/whatsapp\.com\/channel\//.test(h)){
    a.setAttribute("href",android?INTENT:WEB);
    /* keep the site in this tab: the app (or its web fallback) opens from a new one */
    a.target="_blank";a.rel="noopener";
  }else if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)){
    a.target="_blank";a.rel="noopener";
  }
}
["pointerdown","click"].forEach(function(t){window.addEventListener(t,fix,true)});
})();
