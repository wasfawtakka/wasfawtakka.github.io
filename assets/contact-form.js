/* Contact form: sends through Web3Forms, so no email address appears on the site.
   ACCESS_KEY is the public Web3Forms key tied to the brand inbox. Keep it: an empty value turns sending off. */
(function(){
"use strict";
var ACCESS_KEY="28f02b95-df84-4e95-bec8-0f9275e0b64f";
var f=document.getElementById("cform");if(!f)return;
var btn=f.querySelector("button[type=submit]"),out=document.getElementById("cf-out"),loaded=Date.now();
function L(a,e){return document.documentElement.lang==="en"?e:a}
var last=null;function say(a,e){last=[a,e];out.textContent=L(a,e)}
function labels(){[].forEach.call(f.querySelectorAll("[data-ph-en]"),function(n){if(n.dataset.phAr===undefined)n.dataset.phAr=n.placeholder;n.placeholder=L(n.dataset.phAr,n.dataset.phEn)});if(last)out.textContent=L(last[0],last[1])}
labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
if(!ACCESS_KEY){btn.disabled=true;say("النموذج لسه بيتفعّل. راسلنا حالياً من المنصات تحت.","The form is not active yet. For now, message us on the platforms below.");}
f.addEventListener("submit",function(ev){
 ev.preventDefault();
 if(!ACCESS_KEY||btn.disabled)return;
 var msg=f.message.value.trim(),wait=0;
 if(f.botcheck.checked)return;
 if(msg.length<10)return say("اكتب رسالة من 10 حروف على الأقل.","Write at least 10 characters.");
 if((msg.match(/https?:\/\/|www\./gi)||[]).length>1)return say("ابعت الرسالة من غير روابط كتير.","Please remove the extra links.");
 if(Date.now()-loaded<3000)return say("استنى ثواني وحاول تاني.","Wait a few seconds and try again.");
 try{wait=Number(localStorage.getItem("wt-cf-last"))||0}catch(e){}
 if(Date.now()-wait<60000)return say("استنى دقيقة قبل رسالة تانية.","Wait a minute before sending another message.");
 var data={access_key:ACCESS_KEY,subject:"رسالة من موقع وصفة وتكة: "+f.kind.value,from_name:"Wasfa w Takka site",kind:f.kind.value,message:msg,botcheck:""};
 if(f.email.value.trim())data.email=f.email.value.trim();
 btn.disabled=true;say("جاري الإرسال…","Sending…");
 fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)})
 .then(function(r){return r.json()}).then(function(j){if(!j.success)throw 0;try{localStorage.setItem("wt-cf-last",String(Date.now()))}catch(e){}f.reset();say("اتبعتت رسالتك. شكراً!","Your message was sent. Thank you!")})
 .catch(function(){say("الرسالة ما اتبعتتش. حاول تاني بعد شوية.","The message was not sent. Please try again later.")})
 .then(function(){btn.disabled=false});
});
})();
