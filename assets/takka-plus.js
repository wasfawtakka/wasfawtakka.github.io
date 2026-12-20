/* وصفة وتكة — ريمكس التكة + قراءة صوتية + منيو */
(function(){
"use strict";
var CATALOG=[{"slug": "saleeg-taifi", "title": "السليق الطائفي"}, {"slug": "jareesh-najdi", "title": "الجريش النجدي"}, {"slug": "moroccan-pastilla", "title": "البسطيلة المغربية"}, {"slug": "kibbeh-bil-laban", "title": "الكبة باللبن"}, {"slug": "chicken-biryani", "title": "برياني الدجاج"}, {"slug": "salted-caramel-cheesecake", "title": "تشيز كيك الكراميل المملح"}, {"slug": "lentil-soup", "title": "شوربة العدس الأصفر"}, {"slug": "beef-onion-tagine", "title": "طاجن لحمة بالبصل"}, {"slug": "talbina", "title": "التلبينة النبوية"}, {"slug": "buffalo-wings", "title": "أجنحة البافلو"}, {"slug": "asian-beef-noodles", "title": "نودلز اللحم الآسيوية"}, {"slug": "chicken-maqluba", "title": "المقلوبة الملكية"}, {"slug": "chicken-quesadilla", "title": "كاساديا الدجاج"}, {"slug": "smash-burger", "title": "سماش برجر البيت"}, {"slug": "grilled-chicken-burger", "title": "برجر الدجاج المشوي"}, {"slug": "kofta-skewer", "title": "كفتة لا تفك من السيخ"}, {"slug": "spinach-pasta", "title": "مكرونة بصوص السبانخ"}, {"slug": "crispy-chicken-burger", "title": "البرجر الكرسبي"}, {"slug": "philly-cheesesteak", "title": "فيلي تشيز ستيك"}, {"slug":"chicken-tandoori","title":"دجاج تندوري"},{"slug":"garlic-sauce","title":"صوص الثوم"},{"slug":"mango-sauce","title":"صوص المانجو"},{"slug":"bbq-garlic-sauce","title":"صوص باربكيو بالثوم"},{"slug":"coriander-mint-sauce","title":"صوص الكزبرة والنعناع"},{"slug":"sumac-sauce","title":"صوص السماق"},{"slug":"cheese-sauce","title":"صوص الجبنة"},{"slug":"shish-tawook","title":"شيش طاووق"},{"slug":"rotisserie-chicken","title":"دجاج مشوي"},{"slug":"shish-kebab","title":"شيش كباب"}];
function esc(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var path=location.pathname;
if(path.indexOf('/recipes/')===-1)return;
var slug=path.split('/').pop().replace('.html','');
var ingSec=document.querySelector('.ing-sec')||document.getElementById('ingredients');
if(!ingSec)return;
var lis=Array.prototype.slice.call(ingSec.querySelectorAll('li'));
var originals=lis.map(function(li){return li.innerHTML;});
var steps=[];
document.querySelectorAll('section ol li').forEach(function(li){steps.push(li);});
var panel=document.createElement('section');
panel.className='takka-plus';panel.id='remix';
panel.innerHTML='<h2>ريمكس التكة</h2><p>عدّل الوصفة على ظروفك، والتغيير هيتعلّم بالأصفر. الأصل دايماً موجود بزر الرجوع.</p>'
+'<div class="tp-btns">'
+'<button type="button" data-remix="noegg">من غير بيض</button>'
+'<button type="button" data-remix="cheap">أرخص</button>'
+'<button type="button" data-remix="airfryer">في القلاية الهوائية</button>'
+'<button type="button" data-remix="reset">ارجع للأصل</button></div>'
+'<p class="tp-note" id="tpNote" aria-live="polite">اختار تعديل وهنظبط لك المقادير والخطوات.</p>'
+'<div class="tp-btns"><button type="button" id="tpSpeak">اسمع الخطوات بصوت عربي</button>'
+'<button type="button" id="tpStop" hidden>وقف الصوت</button>'
+'<button type="button" id="tpMenu">ضيف الوصفة دي للمنيو</button>'
+'<a href="../glossary.html" style="align-self:center;font-weight:800">مكون مش فاهمه؟ شوف معجم اللهجات</a></div>';
ingSec.parentNode.insertBefore(panel,ingSec.nextSibling);
var note=panel.querySelector('#tpNote');
var stepOriginals=steps.map(function(li){return li.innerHTML;});
function reset(){lis.forEach(function(li,i){var cb=li.querySelector('.ing-check');li.innerHTML=originals[i];if(cb)li.insertBefore(cb,li.firstChild);});steps.forEach(function(li,i){li.innerHTML=stepOriginals[i];li.style.outline='';});}
function mark(li,text){var cb=li.querySelector('.ing-check');li.innerHTML='<mark>'+esc(text)+'</mark>';if(cb)li.insertBefore(cb,li.firstChild);}
function syncRecipeState(){lis.forEach(function(li){li.dataset.orig=li.textContent.trim();});window.dispatchEvent(new CustomEvent('wt:recipe-content-updated'));}
var CHEAP=[[/زبدة/g,'سمن أو زيت نباتي (أرخص، والطعم أخف شوية)'],[/سمن بلدي/g,'سمن عادي أو زيت (أرخص)'],[/صنوبر/g,'لوز شرائح أو سوداني محمص (أرخص)'],[/بيكان/g,'جوز أو سوداني محمص (أرخص)'],[/كريمة خفق|كريمة طبخ|كريمة/g,'حليب مع ملعقة نشا (أرخص، والقوام أخف)'],[/جبن كريمي/g,'جبن مثلثات أو قشطة (أرخص، والقوام أنعم)'],[/زعفران/g,'كركم للون (أرخص، من غير ريحة الزعفران)']];
function remix(kind){
  reset();
  panel.querySelectorAll('[data-remix]').forEach(function(b){b.classList.toggle('on',b.dataset.remix===kind);});
  var changed=0;
  if(kind==='reset'){syncRecipeState();note.textContent='رجعنا للوصفة الأصلية زي ما هي.';return;}
  if(kind==='noegg'){
    var eggSwap=slug==='kibbeh-bil-laban'
      ?'ملعقة كبيرة نشا إضافية مذابة في ملعقتين ماء بارد (بديل بياض البيض لربط اللبن)'
      :(slug==='moroccan-pastilla'
        ?'ملعقتان كبيرتان نشا مذابتان في ربع كوب ماء بارد (بديل البيض لتكثيف الدغميرة)'
        :'بديل بيض مناسب للوصفة؛ راجع القوام قبل الإضافة');
    lis.forEach(function(li){
      var t=li.textContent;
      if(/بيض/.test(t)){mark(li,t.replace(/(?:بياض بيضة|بيضة|بيضتان|بيضتين|\d+\s*بيضات?)/g,eggSwap));changed++;}
    });
    steps.forEach(function(li){
      var t=li.textContent;
      if(/بيض/.test(t)){
        li.textContent=t.replace(/(?:بياض البيض|البيض|بيضاً|بيضًا)/g,'بديل البيض المحدد في المقادير');
        changed++;
      }
    });
    note.textContent=changed?'اتبدّل البيض ببديل مرتبط بوظيفة البيض في الوصفة، والمقادير والخطوات اتحدثت. راجع القوام أثناء الإضافة.':'الوصفة دي لا يظهر فيها بيض ضمن المقادير أو الخطوات.';
  }
  if(kind==='cheap'){
    lis.forEach(function(li){
      var t=li.textContent,nt=t;
      CHEAP.forEach(function(p){nt=nt.replace(p[0],p[1]);});
      if(nt!==t){mark(li,nt);changed++;}
    });
    steps.forEach(function(li){var t=li.textContent,nt=t;CHEAP.forEach(function(p){nt=nt.replace(p[0],p[1]);});if(nt!==t){li.textContent=nt;changed++;}});
    note.textContent=changed?'دي بدائل أرخص متعلّمة بالأصفر، وكل بديل مكتوب جنبه تأثيره على الطعم والقوام.':'الوصفة دي أصلاً اقتصادية، مفيش فيها مكون غالي يتبدّل.';
  }
  if(kind==='airfryer'){
    steps.forEach(function(li){
      if(/فرن|قلي|اقلي|تحمير|حمّر/.test(li.textContent)){
        var tip=document.createElement('small');
        tip.className='tp-step-note';
        tip.textContent='تكة القلاية: استخدم طبقة خفيفة زيت عند الحاجة، وافحص النضج مبكراً وقلّب الطعام. لا تستخدم نفس وقت أو حرارة الفرن تلقائياً.';
        li.appendChild(tip);
        li.style.outline='2px solid #e8b84b';
        changed++;
      }
    });
    note.textContent=changed?'أضفنا ملاحظة للقلاية عند الخطوات المناسبة. راقب النضج مبكراً؛ الوقت والحرارة يتغيران حسب الطعام وحجم القطع والجهاز.':'الوصفة دي مش محتاجة فرن ولا قلي، القلاية مش هتفرق فيها.';
  }
  syncRecipeState();
  if(typeof gtag==='function')gtag('event','remix_takka',{kind:kind,recipe:slug});
}
panel.querySelectorAll('[data-remix]').forEach(function(b){b.addEventListener('click',function(){remix(b.dataset.remix);});});
/* قراءة صوتية عربية */
var speakBtn=panel.querySelector('#tpSpeak'),stopBtn=panel.querySelector('#tpStop');
speakBtn.addEventListener('click',function(){
  if(!('speechSynthesis' in window)){note.textContent='المتصفح ده مش بيدعم القراءة الصوتية، جرّب متصفح تاني.';return;}
  speechSynthesis.cancel();
  var texts=steps.map(function(li){return li.textContent.trim();}).filter(Boolean);
  if(!texts.length){note.textContent='مفيش خطوات مكتوبة تتقري في الصفحة دي.';return;}
  texts.forEach(function(t,i){
    var u=new SpeechSynthesisUtterance('الخطوة '+(i+1)+'. '+t);
    u.lang='ar-SA';u.rate=0.95;
    var v=speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.indexOf('ar')===0;})[0];
    if(v)u.voice=v;
    if(i===texts.length-1)u.onend=function(){stopBtn.hidden=true;speakBtn.hidden=false;};
    speechSynthesis.speak(u);
  });
  speakBtn.hidden=true;stopBtn.hidden=false;
  note.textContent='بنقرأ الخطوات بالعربي، وجودة الصوت بتختلف حسب جهازك.';
  if(typeof gtag==='function')gtag('event','tts_steps',{recipe:slug});
});
stopBtn.addEventListener('click',function(){speechSynthesis.cancel();stopBtn.hidden=true;speakBtn.hidden=false;});
/* منيو */
var menuBtn=panel.querySelector('#tpMenu');
function getMenu(){try{return JSON.parse(localStorage.getItem('wt-menu')||'[]');}catch(e){return[];}}
function paintMenu(){menuBtn.textContent=getMenu().indexOf(slug)>-1?'في المنيو بتاعك ✓ — افتح المنيو':'ضيف الوصفة دي للمنيو';}
paintMenu();
menuBtn.addEventListener('click',function(){
  var m=getMenu();
  if(m.indexOf(slug)>-1){location.href='../menu.html?menu='+m.join(',');return;}
  m.push(slug);localStorage.setItem('wt-menu',JSON.stringify(m));paintMenu();
  note.textContent='اتضافت للمنيو. افتح صفحة المنيو وشاركه برابط واحد على واتساب.';
});
})();



/* رابط قناة واتساب: صفحة وسيطة على الموقع لأن متصفحات التطبيقات تمنع الخروج المباشر لواتساب */
(function(){
  function fixWhatsApp(){
    document.querySelectorAll('a[href*="whatsapp.com/channel/"]').forEach(function(a){
      a.href='whatsapp://channel/0029VbETNaaFsn0igE6r0z24';
      a.removeAttribute('target');
    });
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',fixWhatsApp);}else{fixWhatsApp();}
})();

/* أكمل من حيث وقفت: إزالة التكرار وحصر الروابط داخل نسخة الموقع الحالية */
(function(){
  var KEY="wasfa-recent";
  function basePath(){
    var p=location.pathname,at=p.indexOf("/recipes/");
    if(at>=0)return p.slice(0,at+1);
    if(p.charAt(p.length-1)==="/")return p;
    return p.slice(0,p.lastIndexOf("/")+1);
  }
  function slugOf(value){
    var path=String(value||"").split("?")[0].split("#")[0];
    try{path=new URL(path,location.href).pathname;}catch(e){}
    var parts=path.split("/"),idx=parts.lastIndexOf("recipes");
    if(idx<0||idx!==parts.length-2)return "";
    var file=parts[parts.length-1];
    if(file.slice(-5).toLowerCase()!==".html")return "";
    var slug=file.slice(0,-5);
    try{return decodeURIComponent(slug).toLowerCase();}catch(e){return slug.toLowerCase();}
  }
  function localRecipeUrl(value){
    var slug=slugOf(value);
    return slug?basePath()+"recipes/"+slug+".html":String(value||"");
  }
  function localImageUrl(value){
    if(!value)return "";
    try{
      var path=new URL(value,location.href).pathname;
      var m=path.match(/(?:^|\/)recipes\/images\/(.+)$/i);
      if(m)return basePath()+"recipes/images/"+m[1];
    }catch(e){}
    return value;
  }
  function clean(raw){
    var seen=Object.create(null),out=[];
    (Array.isArray(raw)?raw:[]).forEach(function(x){
      if(!x||typeof x!=="object"||!x.url)return;
      var slug=slugOf(x.url);if(!slug||seen[slug])return;
      seen[slug]=1;out.push(x);
    });
    return out;
  }
  function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){return[]}}
  if(/\/recipes\/[^\/]+\.html$/.test(location.pathname)){
    var h=document.querySelector("h1");
    var og=document.querySelector('meta[property="og:image"]');
    if(h){
      var item={url:location.pathname,title:h.textContent.trim(),img:og?og.getAttribute("content"):""};
      var slug=slugOf(item.url);
      var list=read().filter(function(x){return slugOf(x.url)!==slug});
      list.unshift(item);list=clean(list).slice(0,8);
      try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}
    }
  }
  var box=document.getElementById("recent-recipes");
  if(box){
    var items=read().slice(0,4);
    if(items.length){
      box.hidden=false;
      var grid=box.querySelector(".recent-grid");
      grid.textContent="";
      items.forEach(function(x){
        var a=document.createElement("a");a.className="recent-card";a.href=localRecipeUrl(x.url);
        var im=document.createElement("img");im.src=localImageUrl(x.img);im.alt=x.title;im.loading="lazy";
        var sp=document.createElement("span");sp.textContent=x.title;
        a.appendChild(im);a.appendChild(sp);grid.appendChild(a);
      });
    }
  }
})();

/* تغيير كمية الوصفة: حساب المقادير بوحدات القياس والعدد */
(function(){
  if(location.pathname.indexOf("/recipes/")===-1)return;
  var slug=location.pathname.split("/").pop().replace(".html","");
  var items=[].slice.call(document.querySelectorAll(".ing-sec li"));
  var steps=[].slice.call(document.querySelectorAll("main ol li"));
  if(!items.length)return;
  var factor=1;
  window.__wtScaleFactor=1;
  items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
  var stepBases=steps.map(function(li){return li.textContent.trim();});
  var bar=document.createElement("div");bar.className="scale-bar";
  bar.setAttribute("aria-label","تغيير كمية المقادير");
  bar.innerHTML='<span>كمية الوصفة:</span>';
  [[0.5,"النصف"],[1,"الأصلية"],[2,"الضعف"],[3,"3 أضعاف"]].forEach(function(p){
    var b=document.createElement("button");b.type="button";b.textContent=p[1];
    b.setAttribute("aria-pressed",p[0]===1?"true":"false");
    if(p[0]===1)b.className="on";
    b.addEventListener("click",function(){
      factor=p[0];window.__wtScaleFactor=factor;
      bar.querySelectorAll("button").forEach(function(x){
        x.classList.remove("on");x.setAttribute("aria-pressed","false");
      });
      b.classList.add("on");b.setAttribute("aria-pressed","true");
      applyScale();
    });
    bar.appendChild(b);
  });
  var first=document.querySelector(".ing-sec");
  first.parentNode.insertBefore(bar,first);
  function fmt(n){
    if(Math.abs(n-Math.round(n))<0.01)return String(Math.round(n));
    var fr=[[0.25,"ربع"],[0.5,"نصف"],[0.75,"ثلاثة أرباع"]];
    for(var i=0;i<fr.length;i++)if(Math.abs(n-fr[i][0])<0.01)return fr[i][1];
    return String(Math.round(n*100)/100);
  }
  function scaleText(source,f,stepMode){
    if(f===1)return source;
    var t=String(source).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});
    var ranges=[];
    function protect(x){ranges.push(x);return "\u0001"+(ranges.length-1)+"\u0002";}
    function scaledWeight(n,u){
      if((u==="جرام"||u==="جم")&&Math.abs(n)>=1000)return fmt(n/1000)+" كيلو";
      return fmt(n)+" "+u;
    }
    function scaledWeightRange(a,b,u){
      if((u==="جرام"||u==="جم")&&Math.abs(a)>=1000&&Math.abs(b)>=1000)
        return fmt(a/1000)+"–"+fmt(b/1000)+" كيلو";
      return scaledWeight(a,u)+"–"+scaledWeight(b,u);
    }
    if(slug==="grilled-chicken-burger"){
      t=t.replace(/صدرا دجاج بنصف كيلو، يصنعان 8 شرائح/g,function(){return protect(fmt(0.5*f)+" كيلو من صدور الدجاج، تكفي "+fmt(8*f)+" شريحة");});
      t=t.replace(/رشة من كل من/g,f===2?"رشتان من كل من":(f===3?"3 رشات من كل من":(f===0.5?"نصف رشة من كل من":"رشة من كل من")));
      t=t.replace(/عصرة ليمون وعصرة برتقال/g,f===2?"عصرتان ليمون وعصرتان برتقال":(f===3?"3 عصرات ليمون و3 عصرات برتقال":(f===0.5?"نصف عصرة ليمون ونصف عصرة برتقال":"عصرة ليمون وعصرة برتقال")));
    }
    var units="(?:ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق\\s+(?:كبيرة|صغيرة)|كيلو(?:جرام)?|جرام|جم|ملليلتر|مل|لتر|ملاعق|ملعقة|أكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|صدور|صدر|حزم|حزمة|أعواد|عود|حبات|حبة|ثمرات|ثمرة|علب|علبة|أكياس|كيس|أرغفة|رغيف|أشخاص|شخص|رشة|ليمونات|ليمونة)";
    t=t.replace(/(فصان|ورقتا|ورقتان|بصلتان|ملعقتان|ملعقتين)\s+إلى\s+(\d+)\s*(فصوص|ورقات|بصلات|ملاعق)?/g,function(_,a,b,u){return protect(fmt(2*f)+" إلى "+fmt(parseFloat(b)*f)+(u?" "+u:""));});
    t=t.replace(/(\d+(?:[.,]\d+)?)\s*(?:إلى|–|-)\s*(\d+(?:[.,]\d+)?)\s*شرائح/g,function(_,a,b){return protect(fmt(parseFloat(a.replace(",","."))*f)+"–"+fmt(parseFloat(b.replace(",","."))*f)+" شريحة");});
    t=t.replace(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*(?:إلى|–|-)\\s*(\\d+(?:[.,]\\d+)?)\\s*("+units+")","g"),function(_,a,b,u){return protect(scaledWeightRange(parseFloat(a.replace(",","."))*f,parseFloat(b.replace(",","."))*f,u));});
    t=t.replace(new RegExp("(^|[\\s،])((?:\\d+)\\s*[/]\\s*(?:\\d+))\\s*("+units+")","g"),function(_,p,frac,u){var v=frac.split("/");return protect(p+fmt((parseFloat(v[0])/parseFloat(v[1]))*f)+" "+u);});
    t=t.replace(/(^|[\s،])ورقتا(?=[\s،]|$)/g,function(_,p){return p+"2 ورقة";});
    t=t.replace(/(^|[\s،])ورقتان(?=[\s،]|$)/g,function(_,p){return p+"2 ورقة";});
    t=t.replace(/(^|[\s،])بصلتان(?=[\s،]|$)/g,function(_,p){return p+"2 بصلة";});
    t=t.replace(/(^|[\s،])ملعقتان(?=[\s،]|$)/g,function(_,p){return p+"2 ملعقة";});
    t=t.replace(/(^|[\s،])ملعقتين(?=[\s،]|$)/g,function(_,p){return p+"2 ملعقة";});
    t=t.replace(/(^|[\s،])فصان(?=[\s،]|$)/g,function(_,p){return p+"2 فص";});
    t=t.replace(/(^|[\s،])بصلة(?=[\s،]|$)/g,function(_,p){return p+"1 بصلة";});
    t=t.replace(/(^|[\s،])كيلو(?=[\s،]|$)/g,function(match,p,offset,whole){return /\d\s*$/.test(whole.slice(0,offset))?match:p+"1 كيلو";});
    var re=new RegExp("(نصف|ربع|ثلاثة أرباع|\\d+(?:[.,]\\d+)?)\\s*("+units+")","g");
    t=t.replace(re,function(all,num,u){
      var n=num==="نصف"?0.5:(num==="ربع"?0.25:(num==="ثلاثة أرباع"?0.75:parseFloat(num.replace(",","."))));
      return scaledWeight(n*f,u);
    });
    return t.replace(/\u0001(\d+)\u0002/g,function(_,i){return ranges[parseInt(i,10)];});
  }
  function paintIngredient(li,text){
    var check=li.querySelector(".ing-check");
    if(check){
      var label=li.querySelector(".wt-ingredient-label");
      if(!label){
        label=document.createElement("span");
        label.className="wt-ingredient-label";
        Array.prototype.slice.call(li.childNodes).forEach(function(node){
          if(node!==check)label.appendChild(node);
        });
        li.appendChild(label);
      }
      label.textContent=text;
      check.setAttribute("aria-label","عندي "+text);
    }else{
      li.textContent=text;
    }
  }
  var yieldEl=document.querySelector(".ing-sec p");
  var yieldBase=yieldEl?yieldEl.textContent.trim():"";
  function scaleServingsText(s){if(factor===1)return s;var t=String(s).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});return t.replace(/((?:تكفي|يكفي)(?:\s+(?:حوالي|تقريباً|تقريبا|لعدد|عدد))?\s*)(\d+(?:[.,]\d+)?)(\s*(?:إلى|-|–|—)\s*)?(\d+(?:[.,]\d+)?)?/g,function(m,p,a,sep,b){var out=p+fmt(parseFloat(a.replace(",","."))*factor);if(sep&&b)out+=sep+fmt(parseFloat(b.replace(",","."))*factor);return out;});}function applyScale(){
    if(yieldEl)yieldEl.textContent=scaleServingsText(yieldBase);var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),servingNodes=[];while(walker.nextNode())servingNodes.push(walker.currentNode);servingNodes.forEach(function(n){if(!/(تكفي|يكفي)/.test(n.nodeValue))return;var el=n.parentElement;if(!el||/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)||el===yieldEl||el.closest(".ing-sec li,main ol li,.sim,a,[class*=similar],[class*=related]"))return;if(n.__wtServingsBase==null)n.__wtServingsBase=n.nodeValue;n.nodeValue=scaleServingsText(n.__wtServingsBase);});
    items.forEach(function(li){paintIngredient(li,scaleText(li.dataset.wtScaleBase||li.textContent,factor,false));});
    steps.forEach(function(li,i){li.textContent=scaleText(stepBases[i],factor,true);});
  }
  window.addEventListener("wt:recipe-content-updated",function(){
    items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
    stepBases=steps.map(function(li){return li.textContent.trim();});
    applyScale();
  });
  applyScale();
})();
/* شارة مجربة + معلومات غذائية تقديرية + قائمة مشتريات */
(function(){
  if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
  var slug=location.pathname.split("/").pop().replace(".html","");
  var NUT={"asian-beef-noodles":[520,28,55,20],"bbq-garlic-sauce":[90,1,8,6],"beef-onion-tagine":[480,32,18,28],"buffalo-wings":[420,30,6,30],"chicken-biryani":[650,35,70,22],"chicken-maqluba":[680,34,72,26],"chicken-quesadilla":[540,30,38,28],"chicken-tandoori":[380,42,8,18],"coriander-mint-sauce":[80,1,4,7],"crispy-chicken-burger":[620,30,48,32],"garlic-sauce":[110,1,3,11],"grilled-chicken-burger":[480,36,34,20],"jareesh-najdi":[520,26,58,18],"kibbeh-bil-laban":[560,28,42,30],"kofta-skewer":[520,34,10,38],"lentil-soup":[280,13,42,6],"mango-sauce":[70,0,12,2],"moroccan-pastilla":[580,30,52,26],"philly-cheesesteak":[640,36,42,36],"rotisserie-chicken":[450,42,6,28],"saleeg-taifi":[600,34,62,22],"salted-caramel-cheesecake":[420,7,38,27],"shish-kebab":[540,36,8,40],"shish-tawook":[360,40,6,18],"smash-burger":[680,34,36,44],"spinach-pasta":[560,26,58,24],"sumac-sauce":[100,1,5,9],"talbina":[260,8,42,6]};
  var h=document.querySelector("h1");
  if(h){
    var badge=document.createElement("p");badge.className="tested-badge";
    badge.textContent="وصفة من أرشيف وصفة وتكة";
    h.parentNode.insertBefore(badge,h.nextSibling);
  }
  var comments=document.querySelector(".comments-section");
  if(NUT[slug]&&comments){
    var n=NUT[slug],sec=document.createElement("section");sec.className="nutrition-box";
    sec.innerHTML="<h2>المعلومات الغذائية التقديرية</h2><p>للحصة الواحدة تقريباً: <strong>"+n[0]+" سعرة</strong> · بروتين "+n[1]+" جم · كربوهيدرات "+n[2]+" جم · دهون "+n[3]+" جم</p><p class=\"nut-note\">قيم تقديرية للاسترشاد، وتختلف حسب المكونات وحجم الحصة.</p>";
    comments.parentNode.insertBefore(sec,comments);
  }
  var first=document.querySelector(".ing-sec");
  if(first&&h){
    var btn=document.createElement("button");btn.type="button";btn.className="shop-add";
    btn.textContent="🛒 ضيف المقادير لقائمة مشترياتي";
    btn.onclick=function(){
      var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")}catch(e){}
      list=list.filter(function(entry){var item=String(entry&&entry.item||"");return entry&&typeof entry==="object"&&item.indexOf("ملح")===-1&&item.indexOf("اختياري")===-1&&item.indexOf("حسب الرغبة")===-1;});
      var recipeName=h.textContent.trim(),added=0,updated=0,skipped=0;
      function keyOf(value){
        return value.toLowerCase()
          .replace(/^(?:نصف|ربع|ثلاثة أرباع|\d+(?:\.\d+)?)(?:\s*(?:كيلو(?:جرام)?|جرام|جم|مل|لتر|ملعقة(?:\s+(?:كبيرة|صغيرة))?|ملاعق|كوب|أكواب))?\s*/,"")
          .replace(/(^|\s)بصلات?(?=\s|$)/g,"$1بصلة")
          .replace(/(^|\s)ورقات?(?=\s|$)/g,"$1ورقة")
          .replace(/(^|\s)فصوص(?=\s|$)/g,"$1فص")
          .replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
      }
      document.querySelectorAll(".ing-sec li").forEach(function(li){
        var item=li.textContent.trim();
        var cb=li.querySelector(".ing-check");if(!item||(cb&&cb.checked)||li.classList.contains("done")||/(?:^|[\s،])ملح(?=$|[\s،,:؛])|اختياري|حسب الرغبة/.test(item)){skipped++;return;}
        var key=keyOf(item);
        var existing=list.find(function(entry){return entry.recipe===recipeName&&keyOf(entry.item||"")===key;});
        if(existing){
          if(existing.item!==item){existing.item=item;updated++;}
        }else{list.push({recipe:recipeName,item:item,done:false});added++;}
      });
      try{localStorage.setItem("wasfa-shopping",JSON.stringify(list))}catch(e){}
      btn.textContent=(added||updated)?"✓ اتحدثت قائمة المشتريات بالمقادير الحالية":"✓ مقادير الوصفة دي موجودة بالفعل في القائمة";
      if(skipped)btn.title="تم استبعاد الملح والمكونات الاختيارية";
    };
    first.parentNode.insertBefore(btn,first);
  }
})();

/* One shared add-all handler for both recipe shopping buttons */
(function(){
 if(location.pathname.indexOf("/recipes/")===-1)return;
 var slug=location.pathname.split("/").pop().replace(/\.html$/i,"").toLowerCase();
 var h=document.querySelector("h1"),recipeName=h?h.textContent.trim():"";if(!recipeName)return;
 var toolsBox=document.querySelector(".tools");
 var oldTop=toolsBox?Array.prototype.slice.call(toolsBox.querySelectorAll("button")).find(function(b){return /ضيف لقائمة التسوق/.test(b.textContent);}):null;
 var bottomBtn=document.querySelector(".shop-add");if(!oldTop&&!bottomBtn)return;
 function ascii(s){return String(s||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});}
 function clean(s){return ascii(s).toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
 function titleKey(s){return clean(s).replace(/^طريقة عمل\s*/,"").replace(/^وصفة\s*/,"");}
 function ingredientKey(value){
  var s=clean(value),amount="(?:نصف|ربع|ثلاثة\\s+ارباع|\\d+(?:[.,]\\d+)?(?:\\s*(?:الى|–|-)\\s*\\d+(?:[.,]\\d+)?)?)";
  var unit="(?:كيلو\\s*جرام|كيلوجرام|كيلو|كجم|جرام|جم|ملليلتر|مل|لتر|ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق(?:\\s+(?:كبيرة|صغيرة))?|ملعقة|ملاعق|اكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|حبات|حبة|رشة|ليمونات|ليمونة|علب|علبة|اكياس|كيس|ارغفة|رغيف|اشخاص|شخص|حزم|حزمة|اعواد|عود|ثمرات|ثمرة)";
  s=s.replace(new RegExp("(^|\\s)"+amount+"\\s*"+unit+"(?=\\s|$)","g")," ");
  return s.replace(/^\s*من\s+/,"").replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
 }
 function excluded(s){return /ملح|اختياري|حسب الرغبة/.test(String(s||""));}
 function collect(){var out=[],seen={};document.querySelectorAll(".ing-sec li").forEach(function(li){var item=li.textContent.trim(),key=ingredientKey(item);if(!item||!key||excluded(item)||seen[key])return;seen[key]=1;out.push(item);});return out;}
 function sameRecipe(entry){return entry&&(entry.recipeKey===slug||titleKey(entry.recipe||"")===titleKey(recipeName));}
 function saveCanonical(items){
  var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")}catch(e){}if(!Array.isArray(list))list=[];
  list=list.filter(function(x){return x&&typeof x==="object"&&!excluded(x.item);});
  items.forEach(function(item){var key=ingredientKey(item),existing=list.find(function(entry){return sameRecipe(entry)&&ingredientKey(entry.item||"")===key;});if(existing){existing.item=item;existing.done=false;existing.recipe=recipeName;existing.recipeKey=slug;}else list.push({recipe:recipeName,recipeKey:slug,item:item,done:false});});
  var seen={};list=list.filter(function(entry){var r=sameRecipe(entry)?slug:(entry.recipeKey||titleKey(entry.recipe||"")),k=ingredientKey(entry.item||"");if(!k)return false;var id=r+"::"+k;if(seen[id])return false;seen[id]=1;return true;});
  try{localStorage.setItem("wasfa-shopping",JSON.stringify(list));var check=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");return Array.isArray(check)&&items.every(function(item){return check.some(function(entry){return sameRecipe(entry)&&ingredientKey(entry.item||"")===ingredientKey(item);});});}catch(e){return false;}
 }
 function saveGrouped(items){
  var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}if(!Array.isArray(groups))groups=[];
  groups=groups.filter(function(g){return g&&typeof g==="object"&&Array.isArray(g.items);});
  var group=groups.find(function(g){return titleKey(g.title||"")===titleKey(recipeName);});if(!group){group={title:recipeName,items:[]};groups.push(group);}
  group.title=recipeName;group.items=items.slice();
  try{localStorage.setItem("wt-shop",JSON.stringify(groups));var check=JSON.parse(localStorage.getItem("wt-shop")||"[]");return Array.isArray(check)&&check.some(function(g){return titleKey(g.title||"")===titleKey(recipeName)&&g.items.length===items.length&&items.every(function(item){return g.items.indexOf(item)!==-1;});});}catch(e){return false;}
 }
 function refreshBox(items){
  var box=document.getElementById("shopBox");if(!box)return;
  var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}if(!Array.isArray(groups))groups=[];
  var count=groups.reduce(function(n,g){return n+(Array.isArray(g.items)?g.items.length:0);},0);
  var summary=box.querySelector("summary");
  if(summary)summary.textContent="قائمة التسوق ("+count+" صنف) — اضغط للعرض أو الإخفاء";
  var group=groups.find(function(g){return g&&titleKey(g.title||"")===titleKey(recipeName);});
  var heading=Array.prototype.slice.call(box.querySelectorAll("h3")).find(function(el){
    var t=el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent.trim():el.textContent.replace("احذف المجموعة","").trim();
    return titleKey(t)===titleKey(recipeName);
  });
  if(!group){
    if(heading){var oldList=heading.nextElementSibling;heading.remove();if(oldList&&oldList.tagName==="UL")oldList.remove();}
    if(!box.querySelector("h3")&&!box.querySelector("p")){
      var empty=document.createElement("p");empty.textContent="القائمة فاضية دلوقتي. اضغط «ضيف لقائمة التسوق» لإضافة المقادير هنا.";box.appendChild(empty);
    }
    return;
  }
  var empty=box.querySelector("p");if(empty)empty.remove();
  if(!heading){heading=document.createElement("h3");heading.textContent=group.title;box.appendChild(heading);}
  else {var titleNode=heading.firstChild;if(titleNode&&titleNode.nodeType===3)titleNode.textContent=group.title;}
  var ul=heading.nextElementSibling;
  if(!ul||ul.tagName!=="UL"){ul=document.createElement("ul");heading.after(ul);}
  ul.textContent="";
  group.items.forEach(function(item){var li=document.createElement("li");li.textContent=item;ul.appendChild(li);});
 }
 function addAll(e){
  if(e){e.preventDefault();e.stopPropagation();}
  var items=collect();if(!items.length){if(oldTop)oldTop.textContent="لا توجد مقادير قابلة للإضافة";if(bottomBtn)bottomBtn.textContent="لا توجد مقادير قابلة للإضافة";return;}
  var ok=saveCanonical(items)&&saveGrouped(items);window.dispatchEvent(new CustomEvent("wt:shopping-updated"));refreshBox(items);
  var msg=ok?"✓ اتضافت كل المقادير لقائمة مشترياتي":"تعذر حفظ القائمة؛ حاول مرة أخرى";
  if(oldTop)oldTop.textContent=msg;if(bottomBtn)bottomBtn.textContent=msg;
  if(typeof gtag==="function")gtag("event","shopping_list_add",{page_path:location.pathname,items_count:items.length});
 }
 if(oldTop){var cleanTop=oldTop.cloneNode(true);oldTop.parentNode.replaceChild(cleanTop,oldTop);oldTop=cleanTop;oldTop.addEventListener("click",addAll);}
 if(bottomBtn){bottomBtn.onclick=null;bottomBtn.addEventListener("click",addAll);}
})();
 
/* Tiklocker star ratings (20 recipes; 9 pending email verification) */
(function(){
 var keys={
"asian-beef-noodles":"44f1d1bd-834a-4b05-b4f8-4a3572b10ea3",
"bbq-garlic-sauce":"4cd91031-2666-4db8-b916-440df1bba2f0",
"beef-onion-tagine":"68380837-7d4a-4b34-bc4c-3ea5c9837481",
"buffalo-wings":"221b9a44-7ea4-42f6-b435-a078cafe1d06",
"cheese-sauce":"e1b690e0-437c-4a72-ae50-4ff899895935",
"chicken-biryani":"7a9836fb-2818-4b03-96f6-d54f3d1835b2",
"chicken-maqluba":"aee66a31-0dcf-4195-977b-dbbf46317111",
"chicken-quesadilla":"ed63401d-725d-4c78-994e-975758dc2cf6",
"chicken-tandoori":"4cbcc7e2-daa3-4d7e-a859-5c67e23031d6",
"coriander-mint-sauce":"a3294059-bada-4eb7-98f0-4363fa2c0f50",
"crispy-chicken-burger":"f5b8f711-0b58-4cf0-9c5c-4cd300b4415e",
"garlic-sauce":"5d3f116f-868b-4771-82af-5d76c0a143ac",
"grilled-chicken-burger":"7d485d47-e5a9-42e1-bf4f-fcf537d773a7",
"jareesh-najdi":"009b83e3-f5b2-4fb1-a68c-28acb2d2bc4c",
"kibbeh-bil-laban":"a3a1b6c6-939d-4cdd-8480-4f0fc25749f1",
"kofta-skewer":"85c65440-e6bf-429c-b53c-47d165622bb4",
"lentil-soup":"69c38d1b-c9a5-4b8c-b8b1-52532e118fd0",
"mango-sauce":"772b3173-a39d-42a0-9454-cb3f80c970e0",
"moroccan-pastilla":"b30c1c89-482f-4dc1-9a1c-95bb12559fb6",
"philly-cheesesteak":"095d65ae-bad4-4399-9ec4-c6a5b23fc34c",
"rotisserie-chicken":"3009b302-46a9-4ab1-89f6-5dd13f0eef92",
"saleeg-taifi":"cb34e6de-80d7-4edd-aa28-263378e22ffb",
"salted-caramel-cheesecake":"a4a73724-73f2-44f4-8be1-b3008cc57a6a",
"shish-kebab":"37c5fcfe-0844-40ed-88e3-02d934d51c09",
"shish-tawook":"011b879b-1a49-4374-a0b8-af99251a7b15",
"smash-burger":"e0497b39-ef35-402b-9d4a-0fe72db8b769",
"spinach-pasta":"12660488-702e-41c0-a22f-1e2faf4302c5",
"sumac-sauce":"adbae434-34a6-4faf-acda-4e0895ee11fd",
"talbina":"25abb9dc-1f81-4a50-ae5f-8c6b76cfaff9"};
 var slug=(location.pathname.split("/").pop()||"").replace(".html","");
 if(!keys[slug])return;
 var comments=document.getElementById("disqus_thread"); if(comments){var sec=comments.closest("section"); comments=sec||comments;}
 var box=document.createElement("section");box.className="rating-box";
 box.innerHTML="<h2>قيّم الوصفة ⭐</h2><p>جربتها؟ اديها نجوم وقولنا رأيك في التعليقات تحت.</p><div id=\"tiklocker-rating-widget\"></div>";
 if(comments&&comments.parentNode)comments.parentNode.insertBefore(box,comments);else document.body.appendChild(box);
 var sc=document.createElement("script");
 sc.src="https://tiklocker.com/embed/rating-widget.js";
 sc.setAttribute("data-widget-key",keys[slug]);
 document.body.appendChild(sc);
 var tries=0;var iv=setInterval(function(){tries++;
   var w=document.getElementById("tiklocker-rating-widget");
   if(w&&w.children.length&&w.parentNode!==box){box.appendChild(w);clearInterval(iv);}
   if(tries>40)clearInterval(iv);
 },500);
})();

/* Legacy external Google Translate redirect removed; in-site translator is initialized below. */

 
/* تحديثات المطبخ: تشيك مقادير + وضع طبخ + مؤقتات */
(function(){
 if(location.pathname.indexOf('/recipes/')===-1)return;
 var style=document.createElement('style');
 style.textContent='.ing-item{cursor:pointer}.ing-done{opacity:.45;text-decoration:line-through}.cook-btn{display:block;margin:14px auto;padding:12px 22px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;font-size:17px;cursor:pointer}.timer-btn{margin-inline-start:8px;padding:2px 10px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;cursor:pointer;font-size:14px}#cook-mode{position:fixed;inset:0;background:#0d0a05;color:#fff8e6;z-index:9999;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}#cook-mode.open{display:flex}#cook-step{font-size:30px;line-height:1.7;max-width:700px}#cook-count{color:#c9a227;margin-bottom:18px;font-size:18px}.cook-nav{display:flex;gap:14px;margin-top:28px}.cook-nav button{padding:14px 30px;font-size:19px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;cursor:pointer}';
 document.head.appendChild(style);
 document.querySelectorAll('ul li').forEach(function(li){
   li.classList.add('ing-item');
   li.title='دوس لما تحط المكوّن';
   li.addEventListener('click',function(){li.classList.toggle('ing-done');});
 });
 var steps=[].slice.call(document.querySelectorAll('ol li'));
 steps.forEach(function(li){
   var m=li.textContent.match(/(\d+)\s*(دقيقة|دقائق|دقيقه)/);
   if(!m)return;
   var mins=parseInt(m[1],10); if(!mins||mins>240)return;
   var b=document.createElement('button');b.className='timer-btn';b.textContent='⏱ مؤقت '+mins+' دقيقة';
   b.addEventListener('click',function(){
     var end=Date.now()+mins*60000;b.disabled=true;
     var iv=setInterval(function(){
       var left=Math.max(0,end-Date.now());
       var s=Math.ceil(left/1000);
       b.textContent='⏱ '+Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);
       if(left<=0){clearInterval(iv);b.textContent='🔔 خلص الوقت!';b.disabled=false;
         try{var ctx=new (window.AudioContext||window.webkitAudioContext)();var o=ctx.createOscillator();o.frequency.value=880;o.connect(ctx.destination);o.start();setTimeout(function(){o.stop();},1200);}catch(e){}
         if(navigator.vibrate)navigator.vibrate([300,150,300]);}
     },500);
   });
   li.appendChild(b);
 });
 if(!steps.length)return;
 var btn=document.createElement('button');btn.className='cook-btn';btn.textContent='وضع الطبخ خطوة خطوة';
 var h=document.querySelector('h1');
 if(h&&h.parentNode)h.parentNode.insertBefore(btn,h.nextSibling);else document.body.appendChild(btn);
 var overlay=document.createElement('div');overlay.id='cook-mode';
 overlay.innerHTML='<div id="cook-count"></div><div id="cook-step"></div><div class="cook-nav"><button id="cook-prev">اللي قبلها</button><button id="cook-next">اللي بعدها</button><button id="cook-close">خروج</button></div>';
 document.body.appendChild(overlay);
 var i=0,wake=null;
 function show(){
   overlay.querySelector('#cook-count').textContent='خطوة '+(i+1)+' من '+steps.length;
   overlay.querySelector('#cook-step').textContent=steps[i].textContent.replace(/⏱.*$/,'').trim();
 }
 btn.addEventListener('click',function(){
   i=0;show();overlay.classList.add('open');
   if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){wake=w;}).catch(function(){});
 });
 overlay.querySelector('#cook-next').addEventListener('click',function(){if(i<steps.length-1){i++;show();}});
 overlay.querySelector('#cook-prev').addEventListener('click',function(){if(i>0){i--;show();}});
 overlay.querySelector('#cook-close').addEventListener('click',function(){
   overlay.classList.remove('open');if(wake){wake.release();wake=null;}
 });
})();

/* المفضلة + عندي إيه في التلاجة + انزل للوصفة */
(function(){
 var style=document.createElement('style');
 style.textContent='.fav-btn{display:block;margin:10px auto;padding:10px 20px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;font-size:16px;cursor:pointer}.jump-btn{display:block;margin:10px auto;padding:10px 20px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;font-size:16px;cursor:pointer}.fridge-chip{margin:4px;padding:8px 14px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:inherit;cursor:pointer}.fridge-chip.on{background:#c9a227;color:#1a1408}';
 document.head.appendChild(style);
 if(location.pathname.indexOf('/recipes/')!==-1){
   var h=document.querySelector('h1');
   var jb=document.createElement('button');jb.className='jump-btn';jb.textContent='⬇️ انزل للمقادير على طول';
   jb.addEventListener('click',function(){
     var t=[].slice.call(document.querySelectorAll('h2')).filter(function(x){return x.textContent.indexOf('المقادير')!==-1||x.textContent.indexOf('المكونات')!==-1;})[0];
     if(t)t.scrollIntoView({behavior:'smooth'});
   });
   if(h&&h.parentNode)h.parentNode.insertBefore(jb,h.nextSibling);
   return;
 }
 /* الصفحة الرئيسية: مفضلة + تلاجة */
 var main=document.querySelector('main')||document.body;
 var MAP={'دجاج':['chicken-biryani','chicken-maqluba','buffalo-wings','crispy-chicken-burger','grilled-chicken-burger','chicken-quesadilla','chicken-tandoori','rotisserie-chicken','shish-tawook','saleeg-taifi'],'لحمة':['beef-onion-tagine','kofta-skewer','shish-kebab','smash-burger','philly-cheesesteak','asian-beef-noodles','kibbeh-bil-laban'],'جبنة':['cheese-sauce','chicken-quesadilla','philly-cheesesteak','smash-burger','spinach-pasta','salted-caramel-cheesecake'],'عدس':['lentil-soup'],'رز':['chicken-biryani','chicken-maqluba','saleeg-taifi'],'زبادي':['kibbeh-bil-laban','chicken-tandoori','garlic-sauce'],'ثوم':['garlic-sauce','bbq-garlic-sauce'],'سبانخ':['spinach-pasta'],'مانجو':['mango-sauce'],'سماق':['sumac-sauce'],'شعير':['talbina'],'جريش':['jareesh-najdi']};
 var NAMES={'chicken-biryani':'برياني الدجاج','chicken-maqluba':'المقلوبة الملكية','buffalo-wings':'أجنحة البافلو','crispy-chicken-burger':'البرجر الكرسبي','grilled-chicken-burger':'برجر الدجاج المشوي','chicken-quesadilla':'كاساديا الدجاج','chicken-tandoori':'دجاج تندوري','rotisserie-chicken':'الدجاج المشوي','shish-tawook':'شيش طاووق','saleeg-taifi':'السليق الطائفي','beef-onion-tagine':'طاجن لحمة بالبصل','kofta-skewer':'كفتة لا تفك من السيخ','shish-kebab':'شيش كباب','smash-burger':'سماش برجر البيت','philly-cheesesteak':'فيلي تشيز ستيك','asian-beef-noodles':'نودلز اللحم الآسيوية','kibbeh-bil-laban':'الكبة باللبن','cheese-sauce':'صوص الجبنة','spinach-pasta':'مكرونة بصوص السبانخ','salted-caramel-cheesecake':'تشيز كيك الكراميل المملح','lentil-soup':'شوربة العدس الأصفر','garlic-sauce':'صوص الثوم','bbq-garlic-sauce':'صوص الباربكيو بالثوم','mango-sauce':'صوص المانجو','sumac-sauce':'صوص السماق','talbina':'التلبينة النبوية','jareesh-najdi':'الجريش النجدي'};
 var fridge=document.createElement('section');
 fridge.innerHTML='<h2>🧊 عندك إيه في التلاجة؟</h2><p>اختار المكونات اللي عندك وهنرشح لك وصفات من عندنا.</p><div id="fridge-chips"></div><div id="fridge-results"></div>';
 fridge.style.cssText='max-width:1100px;margin:2rem auto;padding:0 1rem';var fol=document.getElementById('follow');if(fol)main.insertBefore(fridge,fol);else main.appendChild(fridge);
 var chosen={};
 Object.keys(MAP).forEach(function(ing){
   var c=document.createElement('button');c.className='fridge-chip';c.textContent=ing;
   c.addEventListener('click',function(){
     chosen[ing]=!chosen[ing];c.classList.toggle('on',chosen[ing]);
     var score={};
     Object.keys(chosen).filter(function(k){return chosen[k];}).forEach(function(k){
       MAP[k].forEach(function(s){score[s]=(score[s]||0)+1;});
     });
     var out=Object.keys(score).sort(function(a,b){return score[b]-score[a];}).slice(0,6);
     fridge.querySelector('#fridge-results').innerHTML=out.length?out.map(function(s){return '<p><a href="recipes/'+s+'.html">'+(NAMES[s]||s)+'</a></p>';}).join(''):'';
   });
   fridge.querySelector('#fridge-chips').appendChild(c);
 });
})();


/* اطلب وصفة من اللي في تلاجتك */
(function(){
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 var main=document.querySelector('main')||document.body;
 var sec=document.createElement('section');
 sec.innerHTML='<h2>📩 عندك مكونات ومش عارف تعمل بيها إيه؟</h2><p>اكتب اللي عندك في التلاجة وابعت لنا، وهنرد عليك بوصفة من مطبخ وصفة وتكة، وأحلى طلب كل أسبوع ممكن يبقى فيديو.</p><textarea id="fridge-request" rows="3" style="width:100%;max-width:560px;padding:12px;border-radius:12px" placeholder="مثال: عندي دجاج وبطاطس وجبنة..."></textarea><br><button id="fridge-send" class="jump-btn">ابعت الطلب</button>';
 sec.style.cssText='max-width:1100px;margin:2rem auto;padding:0 1rem';var fol2=document.getElementById('follow');if(fol2)main.insertBefore(sec,fol2);else main.appendChild(sec);
 sec.querySelector('#fridge-send').addEventListener('click',function(){
   var txt=sec.querySelector('#fridge-request').value.trim();
   if(!txt){alert('اكتب المكونات اللي عندك الأول');return;}
   location.href='mailto:mbese321@gmail.com?subject='+encodeURIComponent('طلب وصفة من التلاجة')+'&body='+encodeURIComponent('عندي في التلاجة: '+txt);
 });
})();


/* وصفة اليوم */
(function(){
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 var RECIPES=[['lentil-soup','شوربة العدس الأصفر'],['beef-onion-tagine','طاجن لحمة بالبصل'],['chicken-biryani','برياني الدجاج'],['saleeg-taifi','السليق الطائفي'],['jareesh-najdi','الجريش النجدي'],['kibbeh-bil-laban','الكبة باللبن'],['buffalo-wings','أجنحة البافلو'],['kofta-skewer','كفتة لا تفك من السيخ'],['chicken-maqluba','المقلوبة الملكية'],['salted-caramel-cheesecake','تشيز كيك الكراميل المملح']];
 var r=RECIPES[Math.floor(Date.now()/86400000)%RECIPES.length];
 var main=document.querySelector('main')||document.body,sec=document.createElement('section');sec.className='wt-recipe-of-day';
 var heading=document.createElement('h2');heading.textContent='🌟 وصفة اليوم';
 var paragraph=document.createElement('p'),link=document.createElement('a');link.href='recipes/'+r[0]+'.html';link.textContent=r[1];
 paragraph.appendChild(link);paragraph.appendChild(document.createTextNode(' — جربها النهاردة وقولنا رأيك في التعليقات.'));
 sec.appendChild(heading);sec.appendChild(paragraph);main.insertBefore(sec,main.firstChild);
})();
/* تثبيت التطبيق */
(function(){
 var link=document.createElement('link');link.rel='manifest';link.href=(location.pathname.indexOf('/recipes/')!==-1?'../':'')+'manifest.json';document.head.appendChild(link);
 var deferred=null;
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;
   if(document.querySelector('.wt-install-btn'))return;
   var b=document.createElement('button');b.type='button';b.textContent='📱 ثبّت تطبيق وصفة وتكة';b.className='jump-btn wt-install-btn';
   b.style.cssText='display:inline-flex;align-items:center;justify-content:center;max-width:100%;white-space:normal;line-height:1.5;margin:10px 0;padding:10px 16px;border-radius:999px;background:linear-gradient(135deg,#f0a500,#c96a04);color:#241605;border:0;font:inherit;font-weight:800;cursor:pointer';
   b.addEventListener('click',function(){if(deferred)deferred.prompt();});
   var host=document.querySelector('.hero-cta');
   if(host){host.appendChild(b);}
   else{var h=document.querySelector('h1');if(h&&h.parentNode)h.parentNode.insertBefore(b,h.nextSibling);else document.body.insertBefore(b,document.body.firstChild);}
 });
})();

/* marquee fix */
(function(){var t=document.getElementById('marqueeTrack');if(t){var words=['مطبخ سعودي','مطبخ مغربي','مطبخ شامي','مطبخ مصري','مطبخ هندي','أكلات عالمية','وصفات سريعة','أكلات تراثية','تكة في كل وصفة','وصفات اقتصادية','أكلات شتوية','صوصات المطاعم','مشويات على أصولها','حلويات سهلة','شوربات تدفي','أسرار الشيف'];var half=words.map(function(w){return '<span>'+w+' <i>✦</i></span>';}).join('');t.innerHTML=half+half;var st=document.createElement('style');st.textContent='@keyframes marqueeRtl{from{transform:translateX(0)}to{transform:translateX(-50%)}}';document.head.appendChild(st);t.style.direction='ltr';t.style.margin='0';t.style.position='relative';t.style.left='0';if(t.parentElement)t.parentElement.style.direction='ltr';t.style.width='max-content';t.style.flexWrap='nowrap';t.style.animation='marqueeRtl 45s linear infinite';}})();


/* Preview mobile interaction fixes */
(function(){
 function syncCook(){var o=document.getElementById('cook-mode');document.body.classList.toggle('wt-cooking-open',!!(o&&o.classList.contains('open')));}
 var mo=new MutationObserver(syncCook);
 function watch(){var o=document.getElementById('cook-mode');if(o)mo.observe(o,{attributes:true,attributeFilter:['class']});syncCook();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
 function dedupeRecent(){var g=document.querySelector('#recent-recipes .recent-grid');if(!g)return;var seen=Object.create(null);Array.prototype.slice.call(g.children).forEach(function(c){var a=c.querySelector('a[href]');if(!a)return;var m=a.getAttribute('href').match(/(?:^|\/)recipes\/([^/?#]+)\.html/i);if(!m)return;var slug=m[1].toLowerCase();if(seen[slug])c.remove();else seen[slug]=true;});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dedupeRecent);else dedupeRecent();
 var recent=document.querySelector('#recent-recipes .recent-grid');if(recent)new MutationObserver(dedupeRecent).observe(recent,{childList:true});
})();


/* Language panel enhancements without external translation or header overlap */
(function(){
 function enhance(){
  var wrap=document.getElementById("wasfa-translate");if(!wrap||wrap.dataset.previewEnhanced)return;
  wrap.dataset.previewEnhanced="1";
  var panel=wrap.querySelector(".wt-panel"),toggle=wrap.querySelector(".wt-globe");if(!panel||!toggle)return;
  var actions=document.createElement("div");actions.className="wt-panel-actions";
  var close=document.createElement("button");close.type="button";close.className="wt-close";close.textContent="إغلاق ×";
  close.addEventListener("click",function(){panel.hidden=true;toggle.setAttribute("aria-expanded","false");toggle.focus();});
  var arabic=document.createElement("button");arabic.type="button";arabic.className="wt-arabic";arabic.textContent="العربية";
  arabic.addEventListener("click",function(){
   var clean=location.pathname+location.search.replace(/([?&])_x_tr_(sl|tl|hl|pto)=[^&]*/g,"$1").replace(/[?&]$/,"")+location.hash;
   location.assign(location.origin+clean);
  });
  actions.appendChild(arabic);actions.appendChild(close);panel.insertBefore(actions,panel.firstChild);
  var st=document.createElement("style");
  st.textContent="#wasfa-translate .wt-panel-actions{display:flex;gap:8px;margin-bottom:10px}#wasfa-translate .wt-close,#wasfa-translate .wt-arabic{flex:1;min-height:38px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-close{background:#4a2810}";
  document.head.appendChild(st);
 }
 function removeCookpad(){
  document.querySelectorAll('a[href*="cookpad.com" i]').forEach(function(a){a.remove();});
  document.querySelectorAll("nav").forEach(function(nav){if(/cookpad/i.test(nav.textContent))nav.querySelectorAll("a").forEach(function(a){if(/cookpad/i.test(a.textContent)||/cookpad\.com/i.test(a.href))a.remove();});});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){enhance();removeCookpad();});
 else{enhance();removeCookpad();}
 new MutationObserver(function(){enhance();removeCookpad();}).observe(document.documentElement,{childList:true,subtree:true});/* Preview layout fixes: subscribe label, floating buttons, recipe of the day */(function(){var st=document.createElement('style');st.id='wt-preview-layout-fixes';st.textContent='.mobile-bar .mb-sub{box-sizing:border-box!important;min-width:0!important;flex:1.3 1 0!important;padding-inline:.65rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important;align-items:center!important;justify-content:center!important}.mobile-bar .mb-watch{box-sizing:border-box!important;min-width:0!important;flex:1.4 1 0!important;padding-inline:.65rem!important;white-space:normal!important;line-height:1.3!important;text-align:center!important}.wt-dock a,.wt-dock button{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;padding-inline:.55rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important}.wt-recipe-of-day{box-sizing:border-box!important;padding-inline:1.5rem!important}.wt-recipe-of-day>*{box-sizing:border-box!important;max-width:100%!important}@media(max-width:760px){.wt-recipe-of-day{padding-inline:1.5rem!important}body{padding-top:4.75rem!important}#wasfa-translate{top:.65rem!important;inset-inline-start:.65rem!important;z-index:60!important}.wt-install-btn{position:relative!important;z-index:1!important;max-width:calc(100vw - 7rem)!important;white-space:normal!important;line-height:1.35!important}}';document.head.appendChild(st);})();
})();



/* Wasfa w Takka: built-in Arabic/English translation (preview phase 1) */
(function(){
 "use strict";
 var translations={
  "فيديو جديد كل يوم · وصفات مكتوبة بـالمقادير · تابعنا على 9 منصات":"A new video every day · Written recipes with exact quantities · Follow us on 9 platforms",
  "فيديو جديد كل يوم · وصفات مكتوبة بالمقادير · تابعنا على 9 منصات":"A new video every day · Written recipes with exact quantities · Follow us on 9 platforms",
  "فيديو جديد كل يوم · وصفات تراثية بخطوات واضحة · تابعنا على 9 منصات":"A new video every day · Heritage recipes with clear steps · Follow us on 9 platforms",
  "📱 ثبّت تطبيق وصفة وتكة":"📱 Download the Wasfa w Takka App","المعلومات الغذائية التقديرية":"Estimated nutrition information","للحصة الواحدة تقريباً:":"Per serving, approximately:","سعرة":"calories","بروتين":"Protein","كربوهيدرات":"Carbohydrates","دهون":"Fat","قيم تقديرية للاسترشاد، وتختلف حسب المكونات وحجم الحصة.":"These are estimates for guidance and vary with ingredients and serving size.","وصفة من أرشيف وصفة وتكة":"From the Wasfa w Takka recipe archive","قيّم الوصفة ⭐":"Rate this recipe ⭐","جربتها؟ اديها نجوم وقولنا رأيك في التعليقات تحت.":"Tried it? Give it a star rating and share your thoughts in the comments below.","تعليقاتكم وأسئلتكم 💬":"Your comments and questions 💬","جربتوها قبل كده ولا أول مرة؟ اكتبوا رأيكم أو سؤالكم عن الوصفة هنا.":"Have you tried it before? Share your thoughts or ask a question about this recipe.","صلوا على النبي ﷺ":"Peace and blessings be upon the Prophet ﷺ","تواصل وتابعنا:":"Contact and follow us:","قناة تيليجرام":"Telegram channel","قناة واتساب":"WhatsApp channel","كل الحقوق محفوظة":"All rights reserved","من نحن":"About us","تواصل معنا":"Contact us","سياسة الخصوصية":"Privacy policy","شوربات شتوية":"Winter soups","عشاء سريع":"Quick dinners","وصفات اقتصادية":"Budget recipes","الرئيسية":"Home","الوصفات":"Recipes","بحث":"Search","مشترياتي":"My shopping list","التنقل السريع":"Quick navigation","ابحث عن وصفة":"Search for a recipe","قائمة مشترياتي":"My shopping list","وصفات مكتوبة بالمقادير وخطوات واضحة، وفيديو جديد كل يوم.":"Written recipes with clear ingredients and steps, plus a new video every day.","© 2026 وصفة وتكة — كل الحقوق محفوظة":"© 2026 Wasfa w Takka — All rights reserved","وصفة":"Wasfa","وتكة":"w Takka","تواصل وتابعنا:":"Contact and follow us:","المقادير":"Ingredients","طريقة التحضير":"Instructions","ليه تنجح؟ التكه":"Chef's tip","وصفات مشابهة":"You may also like",
  "▶ شاهد الفيديو":"▶ Watch video","اشترك في القناة":"Subscribe to the channel","كل الوصفات المكتوبة":"All written recipes",
  "وصفة جديدة كل يوم، اشترك عشان توصلك":"Subscribe for a new recipe every day","نسخ المقادير":"Copy ingredients",
  "مشاركة واتساب":"Share on WhatsApp","طباعة الوصفة":"Print recipe","تابع وصفة وتكة على كل المنصات":"Follow Wasfa w Takka on all platforms",
  "احفظ الوصفة ♡":"Save recipe ♡","محفوظة في مفضلتي ♥":"Saved to favorites ♥",
  "وضع الطبخ":"Cooking mode","اخرج من وضع الطبخ":"Exit cooking mode","⬇️ انزل للمقادير على طول":"⬇️ Jump to ingredients",
  "اتخطى لـالمقادير ↓":"Skip to ingredients ↓","اتخطى لـالمكونات ↓":"Skip to ingredients ↓",
  "→ الخطوة اللي قبلها":"→ Previous step","الخطوة اللي بعدها ←":"Next step ←",
  "شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube","اشترك في يوتيوب":"Subscribe on YouTube",
  "شاهد أحدث وصفة":"Watch the latest recipe","اشترك في يوتيوب":"Subscribe on YouTube",
  "المطبخ المصري":"Egyptian cuisine","المطبخ الشامي":"Levantine cuisine","المطبخ السعودي":"Saudi cuisine",
  "المطبخ الآسيوي":"Asian cuisine","المطبخ المكسيكي":"Mexican cuisine","مشويات":"Grilled dishes","أكلة تراثية":"Traditional dish",
  "→ كل الوصفات":"→ All recipes","كل الوصفات":"All recipes","يوتيوب":"YouTube","تيك توك":"TikTok","إنستجرام":"Instagram","فيسبوك":"Facebook","تيليجرام":"Telegram",
  "احذف المجموعة":"Remove group","انسخ القائمة":"Copy shopping list","اتنسخت ✓":"Copied ✓","ابعتها واتساب":"Send via WhatsApp","فضّي القائمة":"Clear list",
  "ضيف لقائمة التسوق":"Add to shopping list","أضف لقائمة التسوق":"Add to shopping list","ضيف المقادير لقائمة التسوق":"Add ingredients to shopping list","🛒 ضيف المقادير لقائمة مشترياتي":"🛒 Add ingredients to my shopping list","✓ اتضافت كل المقادير لقائمة مشترياتي":"✓ All ingredients added to my shopping list","✓ اتحدثت قائمة المشتريات بالمقادير الحالية":"✓ Shopping list updated with current ingredients","✓ مقادير الوصفة دي موجودة بالفعل في القائمة":"✓ This recipe is already in your list","تعذر حفظ القائمة؛ حاول مرة أخرى":"Could not save the list; please try again","اتضافت للقائمة ✓":"Added to list ✓","قائمة التسوق":"Shopping list","صنف":"item","أصناف":"items",
  "النصف":"Half","الأصلية":"Original","الضعف":"Double","3 أضعاف":"Triple","كمية الوصفة:":"Recipe quantity:","تغيير كمية المقادير":"Adjust ingredient quantities",
  "ريمكس التكة":"Chef Remix","عدّل الوصفة على ظروفك، والتغيير هيتعلّم بالأصفر. الأصل دايماً موجود بزر الرجوع.":"Adapt the recipe to your needs. Changes are highlighted in yellow, and you can always restore the original recipe.",
  "من غير بيض":"Egg-free","أرخص":"Budget-friendly","في القلاية الهوائية":"Air fryer","ارجع للأصل":"Restore original","اسمع الخطوات بصوت عربي":"Listen to the steps in Arabic","وقف الصوت":"Stop audio","ضيف الوصفة دي للمنيو":"Add this recipe to the menu","في المنيو بتاعك ✓ — افتح المنيو":"In your menu ✓ — Open menu",
  "وضع الطبخ خطوة خطوة":"Step-by-step cooking mode","اللي قبلها":"Previous","اللي بعدها":"Next","خروج":"Close","مؤقت":"Timer","خلص الوقت!":"Time is up!",
  "القائمة فاضية دلوقتي. اضغط «ضيف لقائمة التسوق» وهنحفظ":"Your list is empty. Tap “Add to shopping list” and we’ll save",
  "قائمة تسوق — وصفة وتكة":"Shopping list — Wasfa w Takka",
  "تابع وصفة وتكة على كل المنصات":"Follow Wasfa w Takka on all platforms",
  "شاهد أحدث وصفة":"Watch the latest recipe","اشترك في يوتيوب":"Subscribe on YouTube",
  "طريقة عمل الكبة باللبن الشامية بالصنوبر والنعناع":"Syrian Kibbeh in Yogurt Sauce with Pine Nuts and Mint",
  "طريقة عمل الكبة باللبن الشامية الأصلية: كبة مقرمشة من الخارج غرقانة في صوص لبن مطبوخ كريمي، مع تقلية الثوم والنعناع والصنوبر المحمص.":"Traditional Syrian kibbeh in a creamy cooked yogurt sauce, topped with garlic, mint and toasted pine nuts. The kibbeh is crisp on the outside and tender inside.",
  "187 جرام برغل ناعم منقوع":"187 g fine bulgur, soaked","200 جرام لحم هبرة":"200 g lean beef","نصف بصلة متوسطة":"½ medium onion",
  "بهارات وكمون":"Mixed spices and cumin","لحم مفروم معصج مع بصل وصنوبر للحشوة":"Cooked minced beef with onion and pine nuts, for the filling",
  "670 جرام لبن زبادي":"670 g plain yogurt","20 جرام بياض بيضة تقريباً":"About 20 g egg white",
  "11 جرام نشا مذاب في 20 مل ماء بارد":"11 g starch dissolved in 20 ml cold water","ملح":"Salt",
  "ثوم مهروس ونعناع ناشف وسمن للتقلية":"Crushed garlic, dried mint and ghee for the tempering",
  "زيت غزير لقلي الكبة":"Oil for deep-frying the kibbeh","صنوبر محمص للتقديم":"Toasted pine nuts, to serve",
  "اطحن البرغل الناعم المنقوع مع اللحم الهبرة والبصل والكمون والبهارات حتى تتكون عجينة ناعمة، وجهّز حشوة اللحم المعصج بالبصل والصنوبر.":"Process the soaked fine bulgur with the lean beef, onion, cumin and spices until a smooth dough forms. Prepare the cooked minced-meat filling with onion and pine nuts.",
  "شكّل أقراص الكبة واحشها باللحم والصنوبر، ثم اقلها في زيت غزير ساخن حتى تأخذ لوناً ذهبياً مقرمشاً وارفعها جانباً.":"Shape the kibbeh into shells and fill them with the meat and pine nuts. Deep-fry in hot oil until crisp and golden, then set aside.",
  "اخفق اللبن الزبادي على البارد مع بياض البيضة والنشا والملح، ثم ارفعه على النار مع التقليب المستمر حتى يغلي ويثقل قوامه دون أن يفرط.":"Whisk the yogurt while cold with the egg white, starch and salt. Heat, stirring continuously, until it comes to a boil and thickens without curdling.",
  "أنزل بأقراص الكبة في صوص اللبن الساخن 5 دقائق.":"Add the kibbeh to the hot yogurt sauce and simmer for 5 minutes.",
  "قلِّ الثوم المهروس مع النعناع الناشف في السمن.":"Sauté the crushed garlic and dried mint in ghee.",
  "اسكب الكبة باللبن في طبق التقديم وزيّن الوجه بتقلية الثوم والنعناع والصنوبر المحمص.":"Transfer the kibbeh and yogurt sauce to a serving dish. Top with the garlic-mint ghee and toasted pine nuts.",
  "تكة الشيف: اخفق اللبن على البارد وقلّب باستمرار عشان ما يفرطش.":"Chef's tip: Start whisking the yogurt while it is cold, then stir continuously as it heats to prevent curdling.",
  "طريقة عمل 300 جرام مكرونة جافة بصوص السبانخ":"Spinach Pasta with Chicken in a Creamy Spinach Sauce",
  "8 جرام دقيق":"8 g all-purpose flour","14 جرام زبدة":"14 g butter","500 مل حليب":"500 ml milk",
  "30 مل كريمة طبخ أو 3 مثلثات جبنة نيستو (نحو 45 جراماً)":"30 ml cooking cream or 3 Nesto cheese triangles (about 45 g)",
  "200 جرام سبانخ مغسولة ومصفاة ومفرومة ناعماً جداً":"200 g spinach, washed, drained and finely chopped",
  "300 جرام مكرونة جافة":"300 g dried pasta","300 جرام قطع دجاج":"300 g chicken pieces",
  "15 مل زيت ورشة زعتر وملح وفلفل أسود حسب الرغبة":"15 ml oil, a pinch of thyme, salt and black pepper to taste",
  "اطهِ الدقيق والزبدة على نار هادئة دقيقتين، ثم أضف الحليب مع التقليب.":"Cook the flour and butter over low heat for 2 minutes, then gradually add the milk while stirring.",
  "أضف الكريمة أو الجبنة وقلّب حتى يثقل الصوص.":"Add the cooking cream or cheese and stir until the sauce thickens.",
  "أضف السبانخ المفرومة 5 دقائق فقط، ثم افرم الخليط بالخلاط اليدوي وتبّله بالملح والفلفل.":"Add the chopped spinach and cook for just 5 minutes. Blend with a hand blender, then season with salt and pepper.",
  "اسلق ال300 جرام مكرونة جافة وصفّيها.":"Cook the 300 g dried pasta according to the package instructions, then drain.",
  "شوّح قطع الدجاج في 14 جرام زيت مع رشة زعتر ورشة ملح خمس دقائق، ثم أضف كمية مناسبة من الصوص، وبعد دقيقتين ال300 جرام مكرونة جافة.":"Sauté the chicken in 14 g oil with a pinch of thyme and salt for 5 minutes. Add enough sauce to coat, then stir in the cooked pasta after 2 minutes.",
  "السبانخ 5 دقائق بس: أكتر من كده لونها يسودّ ويضيع الأخضر الحلو. خمس دقائق تحفظ اللون والطعم.":"Cook the spinach for only 5 minutes. Any longer and it may lose its vibrant green colour and fresh flavour.",
  "طريقة عمل شوربة العدس الأصفر الكريمية بالخضار والخبز المحمص":"Creamy Yellow Lentil Soup with Vegetables and Toasted Pita",
  "طريقة عمل شوربة العدس الأصفر الكريمية بالخضار والخبز المحمص، قوام مخملي ناعم سرّه قوام المطاعم، شوربة شتوية تدفّي واقتصادية.":"A comforting, budget-friendly winter soup with yellow lentils, vegetables and toasted pita. Its secret is a smooth, velvety, restaurant-style texture.",
  "المطبخ المصري · شوربة اقتصادية · تحضير نحو 10 دقيقة · طهي نحو 30 دقيقة":"Egyptian cuisine · Budget-friendly soup · Prep: about 10 min · Cook: about 30 min",
  "الأوقات تقديرية وقد تختلف حسب حجم المكونات ودرجة الحرارة.":"Times are estimates and may vary depending on ingredient size and temperature.",
  "380 جرام عدس أصفر مغسول":"380 g yellow lentils, rinsed","150 جرام بصل":"150 g onion","160 جرام جزر":"160 g carrots",
  "180 جرام بطاطس":"180 g potatoes","120 جرام طماطم":"120 g tomatoes","9 جرام ثوم":"9 g garlic",
  "30 مل زيت زيتون و14 جرام زبدة":"30 ml olive oil and 14 g butter","7 جرام كمون":"7 g ground cumin",
  "4 جرام كركم":"4 g turmeric","ملح وفلفل أسود":"Salt and black pepper",
  "1440 مل مرق أو ماء مغلي":"1440 ml hot stock or boiling water",
  "مكعبات خبز عربي بزيت الزيتون والكمون والبابريكا للتحميص":"Pita bread cubes tossed with olive oil, cumin and paprika, for toasting",
  "15 جرام كزبرة خضراء و30 مل عصير ليمون للتقديم":"15 g fresh coriander and 30 ml lemon juice, to serve",
  "شوّح البصل والثوم والجزر والبطاطس والطماطم المقطعة في زيت الزيتون والزبدة دقائق حتى تظهر نكهتها.":"Sauté the onion, garlic, carrots, potatoes and chopped tomatoes in the olive oil and butter for a few minutes until fragrant.",
  "أضف 380 جرام العدس الأصفر المغسول مع الكمون والكركم والملح والفلفل الأسود، واغمرها بالمرق الساخن واتركها تغلي 25 دقيقة حتى تنضج تماماً.":"Add the rinsed yellow lentils, cumin, turmeric, salt and black pepper. Pour in the hot stock and simmer for 25 minutes, until the lentils and vegetables are completely tender.",
  "اطحن الشوربة جيداً بالخلاط اليدوي حتى تصبح ناعمة ومخملية بدون أي تكتلات.":"Blend the soup thoroughly with a hand blender until completely smooth and velvety.",
  "حمّص مكعبات الخبز العربي المدهونة بزيت الزيتون والكمون والبابريكا حتى تأخذ قرمشة ذهبية.":"Toast the pita cubes with olive oil, cumin and paprika until crisp and golden.",
  "اسكب الشوربة الساخنة في الأطباق وزيّنها بالخبز المحمص والكزبرة وعصرة الليمون الطازجة.":"Ladle the hot soup into bowls and garnish with the toasted pita, fresh coriander and a squeeze of fresh lemon juice.",
  "تكة الشيف: تشويح الخضار قبل إضافة العدس هو سر النكهة الغنية من أول معلقة.":"Chef's tip: Sautéing the vegetables before adding the lentils builds a deeper flavour from the very first spoonful.",
  "نزلت 18 ديسمبر 2026":"Published December 18, 2026",
  "طريقة عمل المقلوبة الملكية بالدجاج والباذنجان والمكسرات":"Royal Chicken Maqluba with Eggplant and Nuts",
  "طريقة عمل المقلوبة بالدجاج والباذنجان متماسكة قالب واحد ما يقعش، السر في ترتيب الطبقات والراحة قبل القلب.":"A beautifully set chicken and eggplant maqluba that holds its shape when turned out. The secret is careful layering and resting before flipping.",
  "المطبخ الشامي · أرز ودجاج · تحضير نحو 30 دقيقة · طهي نحو 1 ساعة · تكفي 4 أشخاص":"Levantine cuisine · Rice and chicken · Prep: about 30 min · Cook: about 1 hr · Serves 4",
  "المطبخ الشامي · أرز ودجاج":"Levantine cuisine · Rice and chicken",
  "أرز ودجاج":"Rice and chicken",
  "670 جرام دجاج مقطع":"670 g chicken pieces",
  "335 جرام باذنجان شرائح":"335 g eggplant, sliced",
  "200 جرام بطاطس شرائح":"200 g potatoes, sliced",
  "370 جرام أرز بسمتي منقوع":"370 g basmati rice, soaked",
  "100 جرام بصل + 100 جرام شرائح طماطم":"100 g onion + 100 g sliced tomatoes",
  "قرفة وهيل وورق غار وقرنفل":"Cinnamon, cardamom, bay leaves and cloves",
  "بهارات مقلوبة وكركم وملح وبهارات مشكلة":"Maqluba spice mix, turmeric, salt and mixed spices",
  "640 مل مرق دجاج ساخن":"640 ml hot chicken stock",
  "20 جرام سمن لتحمير الدجاج":"20 g ghee, for browning the chicken",
  "لوز وصنوبر محمص وكزبرة ورمان للتزيين":"Toasted almonds and pine nuts, coriander and pomegranate, for garnish",
  "اقلي شرائح الباذنجان والبطاطس في زيت ساخن حتى تأخذ لوناً ذهبياً وصفّها على ورق المطبخ.":"Fry the eggplant and potato slices in hot oil until golden. Drain on paper towels.",
  "حمّر قطع الدجاج في السمن حتى تأخذ لوناً ذهبياً، ثم اسلقها مع البصل والقرفة والهيل وورق الغار والملح حتى تنضج واحتفظ بالمرق الساخن.":"Brown the chicken pieces in the ghee. Simmer with the onion, cinnamon, cardamom, bay leaves and salt until cooked through. Reserve the hot stock.",
  "جهّز الأرز صراحة: صفِّ 370 جرام الأرز البسمتي المنقوع من ماء النقع، وقلّبه مع بهارات المقلوبة والقرفة والكركم والملح حتى يتوزع التتبيل على كل حبة.":"Prepare the rice: drain the soaked basmati rice and toss it with the maqluba spices, cinnamon, turmeric and salt until every grain is coated.",
  "في قدر غير لاصق رصّ شرائح الطماطم في القاع، ثم الدجاج المحمر، وغلّف الجوانب بشرائح الباذنجان والبطاطس، ثم ضع الأرز المتبّل فوقها وسوِّ سطحه.":"In a non-stick pot, arrange the tomato slices on the bottom, followed by the browned chicken. Line the sides with eggplant and potato, then add the seasoned rice and level the top.",
  "اسكب مرق الدجاج الساخن بهدوء فوق الأرز، وغطِّ القدر على نار هادئة 20 دقيقة، ثم اتركه يرتاح 10 دقائق قبل القلب.":"Gently pour the hot chicken stock over the rice. Cover and cook over low heat for 20 minutes, then rest for 10 minutes before flipping.",
  "اقلب القدر على طبق التقديم وارفعه بهدوء، وزيّنها باللوز والصنوبر المحمص والكزبرة والرمان.":"Invert the pot onto a serving platter and carefully lift it away. Garnish with toasted almonds, pine nuts, coriander and pomegranate.",
  "تكة الشيف: الراحة 10 دقائق قبل القلب هي سر القالب المتماسك اللي يرفع الراس.":"Chef's tip: Resting the maqluba for 10 minutes before flipping is the secret to a neat, firm shape that holds together.",
  "تنزل 23 ديسمبر 2026":"Coming December 23, 2026",
  "المقلوبة الملكية بالدجاج والباذنجان":"Royal Chicken and Eggplant Maqluba","كفتة لا تفك من السيخ":"Kofta That Stays on the Skewer",
  "الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Onion Topping",
  "نودلز اللحم الآسيوية بصوص المطاعم اللامع":"Asian Beef Noodles with Glossy Restaurant-Style Sauce",
  "شوربة العدس الأصفر الكريمية":"Creamy Yellow Lentil Soup","كاساديا الدجاج المكسيكية بالجبنة":"Cheesy Mexican Chicken Quesadillas",
  "طاجن لحمة بالبصل":"Beef and Onion Tagine","التلبينة النبوية":"Traditional Talbina",
  "طريقة عمل برياني الدجاج":"Chicken Biryani",
  "برياني الدجاج":"Chicken Biryani",
  "الدجاج والتتبيلة":"Chicken and marinade",
  "المطبخ السعودي · تكفي 6 أشخاص · 60 دقيقة":"Saudi cuisine · Serves 6 · 60 min",
  "طريقة عمل برياني الدجاج: طبقات رز بسمتي متعطرة بالزعفران والبهارات، وكل حبة رز لوحدها، بالمقادير والخطوات.":"Fragrant layers of basmati rice, saffron and spices with tender chicken, with beautifully separate grains. Includes ingredients and step-by-step instructions.",
  "المطبخ الهندي · أرز ودجاج · تحضير نحو 2 ساعة و30 دقيقة · طهي نحو 46 دقيقة":"Indian cuisine · Rice and chicken · Prep: about 2 hr 30 min · Cook: about 46 min",
  "الأرز والطبقات":"Rice and layers",
  "1000 جرام دجاج بالعظم مقطع":"1,000 g bone-in chicken, cut into pieces",
  "250 جرام زبادي كامل الدسم":"250 g full-fat yogurt",
  "30 جرام معجون زنجبيل وثوم":"30 g ginger-garlic paste",
  "5 جرام شطة كشميري":"5 g Kashmiri chili powder",
  "2 جرام كركم":"2 g turmeric",
  "5 جرام جارام ماسالا":"5 g garam masala",
  "30 مل عصير ليمون":"30 ml lemon juice",
  "500 جرام بصل شرائح رفيعة":"500 g onions, thinly sliced",
  "30 جرام نعناع وكزبرة خضراء":"30 g fresh mint and coriander",
  "زيت لتحمير البصل":"Oil, for frying the onions",
  "500 جرام أرز بسمتي":"500 g basmati rice",
  "هيل وقرفة وقرنفل وورق غار لسلق الأرز":"Cardamom, cinnamon, cloves and bay leaves, for cooking the rice",
  "56 جرام سمن":"56 g ghee",
  "رشة زعفران":"A pinch of saffron",
  "60 مل حليب دافئ لنقع الزعفران":"60 ml warm milk, for soaking the saffron",
  "تبّل الدجاج بالزبادي ومعجون الزنجبيل والثوم والشطة الكشميري والكركم والجارام ماسالا والملح وعصير الليمون، وسيبه يتتبل ساعتين على الأقل.":"Marinate the chicken with the yogurt, ginger-garlic paste, Kashmiri chili, turmeric, garam masala, salt and lemon juice. Leave for at least 2 hours.",
  "حمّر شرائح البصل في الزيت لحد ما تبقى ذهبية.":"Fry the sliced onions in oil until golden.",
  "انقع الأرز البسمتي 30 دقيقة، واسلقه في ماء كثير مملح مع الهيل والقرفة والقرنفل وورق الغار لحد 70٪ نضج، ثم صفّيه.":"Soak the basmati rice for 30 minutes. Boil it in plenty of salted water with the cardamom, cinnamon, cloves and bay leaves until 70% cooked, then drain.",
  "انقع الزعفران في الحليب الدافئ.":"Soak the saffron in the warm milk.",
  "في الحلة حط طبقة الدجاج، وفوقها نصف الأرز والبصل المحمر والنعناع والكزبرة، ثم باقي الأرز والسمن وحليب الزعفران.":"Layer the chicken in the pot, then add half the rice, the fried onions, mint and coriander. Top with the remaining rice, ghee and saffron milk.",
  "اقفل الغطاء كويس، وخليها على نار متوسطة 6 دقائق عشان البخار يتكون، وبعدها على نار هادئة جداً فوق صاج 30 دقيقة؛ كده تستوي على البخار والحلة مقفولة.":"Cover tightly. Cook over medium heat for 6 minutes to build steam, then place the pot on a heat diffuser and cook over very low heat for 30 minutes, keeping it covered so the biryani steams.",
  "سيبها ترتاح وهي مقفولة 10 دقائق، وبعدين قلّب من الجوانب من غير خلط.":"Let it rest, covered, for 10 minutes. Then gently lift and turn the rice from the sides without mixing the layers.",
  "تكة الشيف: الأرز يتسلق 70٪ بس، والبرياني يفضل طبقات وما يتخلطش؛ التقليب يكون من الجوانب بعد الراحة.":"Chef's tip: Cook the rice only 70% before layering. Keep the biryani in distinct layers; after resting, gently lift from the sides instead of mixing.",
  "المقلوبة الملكية بالدجاج والباذنجان":"Royal Chicken and Eggplant Maqluba",
  "السليق الطائفي بالدجاج المحمّر":"Taif-style rice with roasted chicken",
  "الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Onion Topping",
  "▶ شاهد الفيديو على إنستجرام":"▶ Watch the video on Instagram"
 };
 var supported={"kibbeh-bil-laban.html":true,"spinach-pasta.html":true,"lentil-soup.html":true,"chicken-biryani.html":true,"chicken-maqluba.html":true};
 var originals=new WeakMap(),attrOriginals=new WeakMap(),english=false;
 function pageSupported(){var p=location.pathname.toLowerCase();return Object.keys(supported).some(function(k){return p.endsWith(k);});}
 function scaleEnglishIngredient(source,factor){
  if(factor===1)return source;
  function fmt(n){if(Math.abs(n-Math.round(n))<0.001)return String(Math.round(n));var fr=[[0.25,"¼"],[0.5,"½"],[0.75,"¾"]];for(var i=0;i<fr.length;i++)if(Math.abs(n-fr[i][0])<0.001)return fr[i][1];return String(Math.round(n*100)/100);}
  return String(source).replace(/(^|[^\w.])((?:\d+(?:\.\d+)?|½|¼|¾))(\s*(?:(?:small|medium|large|fresh|dried|ripe)\s+)?)((?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|egg|slices?|pieces?|onions?|onion|lemons?|lemon|servings?|triangles?|pinches?|bunches?|heads?|stalks?|tomatoes?|carrots?|potatoes?))(?=$|[^\w])/gi,function(all,prefix,num,space,unit){var n=num==="½"?0.5:(num==="¼"?0.25:(num==="¾"?0.75:parseFloat(num)));return prefix+fmt(n*factor)+space+unit;});
 }
 function translateTextNode(node,toEnglish){
  if(!node||!node.nodeValue)return;var raw=node.nodeValue,key,translated,state=originals.get(node);
  if(!raw.trim())return;
  if(!state){state={source:raw,last:raw};originals.set(node,state);}
  else if(raw!==state.last){state.source=raw;}
  var source=state.source;key=source.trim();
  var leading=source.match(/^\s*/)[0],trailing=source.match(/\s*$/)[0];
  translated=translations[key];
  var ingredientLi=node.parentElement&&node.parentElement.closest(".ing-sec li");
  if(toEnglish&&ingredientLi){
   var ingredientBase=(ingredientLi.dataset.wtScaleBase||"").trim();
   if(translations[ingredientBase])translated=scaleEnglishIngredient(translations[ingredientBase],Number(window.__wtScaleFactor)||1);
  }
  if(toEnglish&&!translated&&node.parentElement&&node.parentElement.classList.contains("meta")&&key.indexOf("·")!==-1){
   var metaParts=key.split(/\s*·\s*/).map(function(part){
    if(translations[part])return translations[part];
    var prep=part.match(/^تحضير\s+نحو\s+(\d+)\s+دقيقة$/);
    var cook=part.match(/^طهي\s+نحو\s+(\d+)\s+دقيقة$/);
    var serves=part.match(/^تكفي\s+(\d+)\s+أشخاص?$/);
    if(prep)return "Prep: about "+prep[1]+" min";
    if(cook)return "Cook: about "+cook[1]+" min";
    if(serves)return "Serves "+serves[1]+" people";
    return part;
   });
   var metaEnglish=metaParts.join(" · ");
   if(metaEnglish!==key)translated=metaEnglish;
  }
  if(toEnglish&&!translated&&/تكفي\s+[\d٠-٩]+\s+أشخاص?/.test(key)){
   translated=key.replace(/تكفي\s+([\d٠-٩]+)\s+أشخاص?/g,"Serves $1 people");
  }
  if(toEnglish&&!translated){
   var calories=key.match(/^(\d+)\s*سعرة$/);
   var macros=key.match(/^·\s*بروتين\s+(\d+)\s*جم\s*·\s*كربوهيدرات\s+(\d+)\s*جم\s*·\s*دهون\s+(\d+)\s*جم$/);
   if(calories)translated=calories[1]+" calories";
   else if(macros)translated="· Protein "+macros[1]+" g · Carbohydrates "+macros[2]+" g · Fat "+macros[3]+" g";
  }
  if(toEnglish&&!translated){
   var summary=key.match(/^قائمة التسوق \((\d+) صنف\) — اضغط للعرض أو الإخفاء$/);
   var timer=key.match(/^⏱ مؤقت (\d+) دقيقة$/);
   var step=key.match(/^خطوة (\d+) من (\d+)$/);
   var skip=key.match(/^اتخطى لـ(?:المقادير|المكونات) ↓$/);
   var latest=key.match(/^شاهد أحدث وصفة:\s*(.*)$/);
   if(summary)translated="Shopping list ("+summary[1]+" items) — tap to show or hide";
   else if(timer)translated="⏱ "+timer[1]+"-minute timer";
   else if(step)translated="Step "+step[1]+" of "+step[2];
   else if(skip)translated="Skip to ingredients ↓";
   else if(latest)translated="Watch the latest recipe"+(latest[1]?": "+(translations[latest[1]]||latest[1]):"");
   else if(key.indexOf("القائمة فاضية دلوقتي. اضغط")===0)translated="Your list is empty. Tap “Add to shopping list” and the ingredients will be saved here under this recipe name.";
  }
  var output=toEnglish&&translated?leading+translated+trailing:source;
  state.last=output;
  if(node.nodeValue!==output)node.nodeValue=output;
 }
 function translateAttributes(root,toEnglish){
  var attrs=["alt","aria-label","title","placeholder"],nodes=[];
  if(root.nodeType===1)nodes.push(root);
  if(root.querySelectorAll)nodes=nodes.concat(Array.prototype.slice.call(root.querySelectorAll("[alt],[aria-label],[title],[placeholder]")));
  nodes.forEach(function(el){attrs.forEach(function(a){if(!el.hasAttribute(a))return;var v=el.getAttribute(a);if(!attrOriginals.has(el))attrOriginals.set(el,{});var store=attrOriginals.get(el);if(!(a in store))store[a]=v;var original=store[a];el.setAttribute(a,toEnglish&&translations[original]?translations[original]:original);});});
 }
 function translateTree(root,toEnglish){
  if(root.nodeType===3){translateTextNode(root,toEnglish);return;}
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode()){var n=walker.currentNode,p=n.parentElement;if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|OPTION)$/i.test(p.tagName)||p.closest("[translate='no'],#wasfa-translate"))continue;nodes.push(n);}
  nodes.forEach(function(n){translateTextNode(n,toEnglish);});translateAttributes(root,toEnglish);
 }
 function saveLanguagePreference(language){
  try{localStorage.setItem("wt-language",language);}catch(e){}
  try{sessionStorage.setItem("wt-language",language);}catch(e){}
 }
 function getLanguagePreference(){
  try{var saved=localStorage.getItem("wt-language");if(saved==="en"||saved==="ar")return saved;}catch(e){}
  try{var sessionSaved=sessionStorage.getItem("wt-language");if(sessionSaved==="en"||sessionSaved==="ar")return sessionSaved;}catch(e){}
  return "ar";
 }
 function setLanguage(toEnglish,userInitiated){
  var nextLanguage=!!toEnglish;
  english=nextLanguage;document.documentElement.lang=english?"en":"ar";document.documentElement.dir=english?"ltr":"rtl";
  document.body.classList.toggle("wt-english",english);translateTree(document.body,english);
  var btn=document.querySelector("#wasfa-translate .wt-globe");
  if(btn){btn.textContent=english?"🌐 العربية":"🌐 English";btn.setAttribute("aria-label",english?"Switch to Arabic":"Switch to English");}
  var status=document.querySelector("#wasfa-translate .wt-status");
  if(status)status.textContent=english?"English is active on this page. Choose Arabic to switch back.":"English is available here as an in-site translation. Your recipe quantities and shopping tools remain unchanged.";
  saveLanguagePreference(english?"en":"ar");
   if(window.DISQUS&&typeof window.DISQUS.reset==="function"){
    var disqusSlug=location.pathname.split("/").pop().replace(/\.html?$/i,"");
    window.DISQUS.reset({reload:true,config:function(){
     this.page.url=location.origin+location.pathname;
     this.page.identifier="recipe-"+disqusSlug;
     this.language=english?"en":"ar";
    }});
   }
 }
 function init(){
  var old=document.getElementById("wasfa-translate");if(!old){old=document.createElement("div");old.id="wasfa-translate";(document.querySelector("header")||document.body).appendChild(old);}var supportedPage=pageSupported();old.dataset.previewEnhanced="1";
  old.innerHTML='<button type="button" class="wt-globe" aria-label="Switch to English">🌐 English</button><section class="wt-panel" id="wasfa-language-panel" hidden><p class="wt-heading">لغة الموقع / Site language</p><p class="wt-hint">الترجمة الإنجليزية داخل الموقع، بدون مغادرة الصفحة. الترجمة متاحة حاليًا لثلاث وصفات ضمن المرحلة الأولى، وسيتم توسيعها تدريجيًا.</p><div class="wt-languages"><button type="button" class="wt-language wt-en" '+(supportedPage?'':'disabled')+'>English</button><button type="button" class="wt-language wt-ar">العربية</button></div><p class="wt-status" aria-live="polite">'+(supportedPage?'اختَر English لعرض الوصفة بالإنجليزية.':'الترجمة الإنجليزية لهذه الوصفة قيد الإعداد؛ ستظل الصفحة بالعربية.')+'</p></section>';
  var style=document.createElement("style");
  style.textContent='#wasfa-translate{position:relative;display:block;width:100%;max-width:100%;margin:10px 0;z-index:50;direction:rtl;box-sizing:border-box}#wasfa-translate .wt-globe{min-height:42px;border:1px solid #c9a227;border-radius:999px;background:#171008;color:#f5e6b8;padding:8px 14px;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-panel{position:absolute;top:calc(100% + 8px);inset-inline-start:0;width:min(320px,calc(100vw - 24px));padding:14px;border:1px solid #c9a227;border-radius:14px;background:#1a1408;color:#f5e6b8;box-sizing:border-box;z-index:10030;box-shadow:0 12px 32px #0005}#wasfa-translate .wt-heading{font-weight:800;margin:0 0 8px}#wasfa-translate .wt-hint,#wasfa-translate .wt-status{font-size:13px;line-height:1.7;margin:8px 0;overflow-wrap:anywhere}#wasfa-translate .wt-languages{display:flex;gap:8px}#wasfa-translate .wt-language{flex:1;min-height:40px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-language:disabled{opacity:.45;cursor:not-allowed}html[lang="en"] body,html[lang="en"] main,html[lang="en"] header,html[lang="en"] footer{direction:ltr!important;text-align:left!important}html[lang="en"] .meta,html[lang="en"] .tip,html[lang="en"] .ing-sec,html[lang="en"] main section{direction:ltr!important;text-align:left!important}html[lang="en"] .btns,html[lang="en"] .recipe-actions,html[lang="en"] .plat-nav{direction:ltr!important}html[lang="en"] #wasfa-translate{direction:ltr!important}html[lang="en"] #wasfa-translate .wt-panel{text-align:left;inset-inline-start:0}html[lang="en"] ul,html[lang="en"] ol{padding-inline-start:1.5rem!important;padding-inline-end:0!important}@media(max-width:760px){#wasfa-translate{position:fixed;top:.65rem;left:.65rem;width:auto;margin:0;z-index:10020}}#wasfa-translate .wt-globe{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:44px;padding:9px 17px;border:1px solid rgba(255,211,92,.85);background:linear-gradient(145deg,#2b1c0b,#171008);color:#ffe7a6;box-shadow:0 5px 18px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.08);font-size:.94rem;letter-spacing:.01em;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}#wasfa-translate .wt-globe:hover{transform:translateY(-1px);border-color:#ffe08a;box-shadow:0 8px 22px rgba(0,0,0,.3),0 0 0 3px rgba(232,184,75,.12)}#wasfa-translate .wt-globe:active{transform:scale(.98)}#wasfa-translate .wt-globe:focus-visible,#wasfa-translate .wt-language:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}#wasfa-translate .wt-panel{border-color:rgba(255,211,92,.72);border-radius:18px;background:linear-gradient(155deg,#2a1b0b,#171008);box-shadow:0 16px 38px rgba(0,0,0,.38);backdrop-filter:blur(12px)}#wasfa-translate .wt-heading{font-size:1rem;color:#ffe08a}#wasfa-translate .wt-language{min-height:44px;border-radius:12px;background:#211609;border-color:rgba(232,184,75,.5);transition:background .18s ease,border-color .18s ease,transform .18s ease}#wasfa-translate .wt-language:hover:not(:disabled){border-color:#ffd35c;transform:translateY(-1px)}html[lang="en"] #wasfa-translate .wt-en,html[lang="ar"] #wasfa-translate .wt-ar{background:linear-gradient(135deg,#f3c75d,#d99a27);border-color:#ffe08a;color:#241605;box-shadow:0 3px 10px rgba(232,184,75,.2)}@media(prefers-reduced-motion:reduce){#wasfa-translate .wt-globe,#wasfa-translate .wt-language{transition:none}#wasfa-translate .wt-globe:hover,#wasfa-translate .wt-language:hover{transform:none}}';
  document.head.appendChild(style);
  var panel=old.querySelector(".wt-panel"),toggle=old.querySelector(".wt-globe");
  toggle.addEventListener("click",function(){panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",panel.hidden?"false":"true");});
  old.querySelector(".wt-en").addEventListener("click",function(){if(!supportedPage)return;panel.hidden=true;setLanguage(true,true);});
  old.querySelector(".wt-ar").addEventListener("click",function(){panel.hidden=true;setLanguage(false,true);});
  document.addEventListener("click",function(e){if(!old.contains(e.target))panel.hidden=true;});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!panel.hidden){panel.hidden=true;toggle.focus();}});
  if(getLanguagePreference()==="en"&&supportedPage)setLanguage(true);
  new MutationObserver(function(records){if(!english)return;records.forEach(function(rec){if(rec.type==="characterData"){translateTextNode(rec.target,true);return;}rec.addedNodes.forEach(function(n){if(n.nodeType===1||n.nodeType===3)translateTree(n,true);});});}).observe(document.body,{childList:true,characterData:true,subtree:true});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
/*wt-fix*/
(function(){
var M={
"▶ شاهد أحدث وصفة":"▶ Watch the latest recipe",
"شاهد أحدث وصفة":"Watch the latest recipe",
"✉ اشترك في القناة":"✉ Subscribe to the channel",
"اشترك في القناة":"Subscribe to the channel",
"اشترك الآن":"Subscribe now","شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube","شاهد أحدث وصفة: الكبة باللبن":"Watch the latest recipe: Kibbeh bil Laban","الكبة باللبن":"Kibbeh bil Laban",
"صلوا على النبي ﷺ واشتركوا ليصلكم جديد الوصفات":"Subscribe to get every new recipe"
};
function fix(){
if(!document.getElementById("wt-phone-fix")){var s=document.createElement("style");s.id="wt-phone-fix";s.textContent="#wasfa-translate{position:fixed!important;top:.65rem!important;left:.65rem!important;right:auto!important;inset-inline-start:auto!important;width:auto!important;margin:0!important;z-index:10050!important;pointer-events:auto!important;touch-action:manipulation}#wasfa-translate button{pointer-events:auto!important;touch-action:manipulation;position:relative;z-index:10051!important}#wasfa-translate .wt-panel{pointer-events:auto!important;touch-action:manipulation;left:0!important;right:auto!important;inset-inline-start:0!important;z-index:10051!important}";document.head.appendChild(s);}
if(document.documentElement.lang!=="en"&&!document.body.classList.contains("wt-english"))return;
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){var t=n.nodeValue.trim();if(M[t])n.nodeValue=n.nodeValue.replace(t,M[t]);}
document.querySelectorAll("[aria-label]").forEach(function(el){var a=el.getAttribute("aria-label");if(M[a])el.setAttribute("aria-label",M[a]);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["lang","class"]});
})();
