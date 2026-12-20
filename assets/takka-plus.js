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
  function applyScale(){
    if(yieldEl&&/يكفي/.test(yieldBase))yieldEl.textContent=scaleText(yieldBase,factor,false);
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

/* توحيد تحديث قائمة المشتريات بين الزرين ومنع بقاء الكمية القديمة */
(function(){
  if(location.pathname.indexOf("/recipes/")===-1)return;
  var slug=location.pathname.split("/").pop().replace(/\.html$/i,"").toLowerCase();
  var h=document.querySelector("h1"),recipeName=h?h.textContent.trim():"";
  if(!recipeName)return;
  var toolsBox=document.querySelector(".tools");
  var topBtn=toolsBox?Array.prototype.slice.call(toolsBox.querySelectorAll("button")).find(function(b){return /ضيف لقائمة التسوق/.test(b.textContent);}):null;
  var bottomBtn=document.querySelector(".shop-add");
  if(!topBtn)return;
  var lastSyncOk=false;
  function ascii(s){return String(s||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});}
  function cleanText(s){return ascii(s).toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
  function titleKey(s){return cleanText(s).replace(/^طريقة عمل\s*/,"").replace(/^وصفة\s*/,"");}
  function ingredientKey(value){
    var s=cleanText(value);
    var amount="(?:نصف|ربع|ثلاثة\\s+ارباع|\\d+(?:[.,]\\d+)?(?:\\s*(?:الى|–|-)\\s*\\d+(?:[.,]\\d+)?)?)";
    var unit="(?:كيلو\\s*جرام|كيلوجرام|كيلو|كجم|جرام|جم|ملليلتر|مل|لتر|ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق(?:\\s+(?:كبيرة|صغيرة))?|ملعقة|ملاعق|اكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|حبات|حبة|رشة|ليمونات|ليمونة|علب|علبة|اكياس|كيس|ارغفة|رغيف|اشخاص|شخص|حزم|حزمة|اعواد|عود|ثمرات|ثمرة)";
    s=s.replace(new RegExp("(^|\\s)"+amount+"\\s*"+unit+"(?=\\s|$)","g")," ");
    return s.replace(/(^|\s)بصلات?(?=\s|$)/g,"$1بصلة").replace(/(^|\s)ورقات?(?=\s|$)/g,"$1ورقة").replace(/(^|\s)فصوص(?=\s|$)/g,"$1فص").replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
  }
  function excluded(s){return /ملح|اختياري|حسب الرغبة/.test(String(s||""));}
  function collect(){
    var out=[],seen={};
    document.querySelectorAll(".ing-sec li").forEach(function(li){
      var item=li.textContent.trim(),key=ingredientKey(item);
      if(!item||!key||excluded(item)||seen[key])return;
      seen[key]=1;out.push(item);
    });
    return out;
  }
  function sameRecipe(entry){
    return entry&&(entry.recipeKey===slug||titleKey(entry.recipe||"")===titleKey(recipeName));
  }
  function syncCanonical(items){
    var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")}catch(e){}
    if(!Array.isArray(list))list=[];
    list=list.filter(function(x){return x&&typeof x==="object"&&!excluded(x.item);});
    items.forEach(function(item){
      var key=ingredientKey(item);
      var existing=list.find(function(entry){return sameRecipe(entry)&&ingredientKey(entry.item||"")===key;});
      if(existing){
        if(existing.item!==item){existing.item=item;existing.done=false;}
        existing.recipe=recipeName;existing.recipeKey=slug;
      }else{list.push({recipe:recipeName,recipeKey:slug,item:item,done:false});}
    });
    var seen={};
    list=list.filter(function(entry){
      var r=sameRecipe(entry)?slug:(entry.recipeKey||titleKey(entry.recipe||""));
      var k=ingredientKey(entry.item||"");
      if(!k)return false;
      var id=r+"::"+k;if(seen[id])return false;seen[id]=1;return true;
    });
    try{
      localStorage.setItem("wasfa-shopping",JSON.stringify(list));
      var check=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");
      return Array.isArray(check)&&items.every(function(item){return check.some(function(entry){return sameRecipe(entry)&&ingredientKey(entry.item||"")===ingredientKey(item);});});
    }catch(e){return false;}
  }
  function prepareRecipeCounter(items){
    var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}
    if(!Array.isArray(groups))groups=[];
    groups=groups.filter(function(g){return g&&typeof g==="object"&&Array.isArray(g.items);});
    var group=groups.find(function(g){return titleKey(g.title||"")===titleKey(recipeName);});
    if(!group){group={title:recipeName,items:[]};groups.push(group);}
    group.title=recipeName;group.items=items.slice();
    try{
      localStorage.setItem("wt-shop",JSON.stringify(groups));
      var check=JSON.parse(localStorage.getItem("wt-shop")||"[]");
      return Array.isArray(check)&&check.some(function(g){return titleKey(g.title||"")===titleKey(recipeName)&&g.items.length===items.length&&items.every(function(item){return g.items.indexOf(item)!==-1;});});
    }catch(e){return false;}
  }
  function refreshRecipeShopUI(items){
    var box=document.getElementById("shopBox");if(!box)return;
    var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}
    if(!Array.isArray(groups))groups=[];
    var count=groups.reduce(function(n,g){return n+(Array.isArray(g.items)?g.items.length:0);},0);
    var summary=box.querySelector("summary");
    if(summary)summary.textContent="قائمة التسوق ("+count+" صنف) — اضغط للعرض أو الإخفاء";
    var heading=[].slice.call(box.querySelectorAll("h3")).find(function(el){
      var title=el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent.trim():el.textContent.replace("احذف المجموعة","").trim();
      return titleKey(title)===titleKey(recipeName);
    });
    if(heading){var list=heading.nextElementSibling;if(list&&list.tagName==="UL"){
      list.textContent="";items.forEach(function(item){var li=document.createElement("li");li.textContent=item;list.appendChild(li);});
    }}
  }
  topBtn.addEventListener("click",function(e){
    var items=collect();lastSyncOk=syncCanonical(items);
    if(!lastSyncOk){e.stopImmediatePropagation();topBtn.textContent="تعذر حفظ القائمة — حاول مرة تانية";}
  },true);
  topBtn.addEventListener("click",function(){
    var items=collect();lastSyncOk=prepareRecipeCounter(items)&&lastSyncOk;refreshRecipeShopUI(items);
    if(!lastSyncOk)topBtn.textContent="تعذر حفظ القائمة — حاول مرة تانية";
  });
  if(bottomBtn)bottomBtn.onclick=function(){
    topBtn.click();
    bottomBtn.textContent=lastSyncOk?"✓ اتحدثت قائمة مشترياتي بالمقادير الحالية":"تعذر تحديث القائمة — حاول مرة تانية";
  };
  var shopBox=document.getElementById("shopBox");
  if(shopBox)shopBox.addEventListener("click",function(e){
    var del=e.target&&e.target.closest?e.target.closest("[data-del]"):null;
    var clear=e.target&&e.target.closest?e.target.closest("button"):null;
    if(del){
      var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(err){}
      var group=groups[parseInt(del.getAttribute("data-del"),10)];
      if(group){
        var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")}catch(err){}
        list=(Array.isArray(list)?list:[]).filter(function(entry){return titleKey(entry.recipe||"")!==titleKey(group.title||"");});
        try{localStorage.setItem("wasfa-shopping",JSON.stringify(list));}catch(err){}
        if(bottomBtn)bottomBtn.textContent="🛒 ضيف المقادير لقائمة مشترياتي";
      }
    }else if(clear&&/فضّي القائمة/.test(clear.textContent)){
      try{localStorage.setItem("wasfa-shopping",JSON.stringify([]));}catch(err){}
      if(bottomBtn)bottomBtn.textContent="🛒 ضيف المقادير لقائمة مشترياتي";
    }
  },true);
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

/* قائمة اللغات: تستخدم واجهة Google Translate الرسمية بدل أداة الموقع القديمة غير المدعومة */
(function(){
 var id="wasfa-translate";
 if(document.getElementById(id))return;

 var style=document.createElement("style");
 style.textContent=
  "#"+id+"{position:fixed;top:64px;left:10px;z-index:9998;font-family:inherit;color:#f5e6b8;direction:rtl}"+
  "#"+id+" .wt-globe{display:flex;align-items:center;gap:7px;border:1px solid #c9a227;border-radius:999px;background:rgba(20,16,8,.96);color:#f5e6b8;padding:9px 13px;font:inherit;font-size:15px;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.18)}"+
  "#"+id+" .wt-globe:focus-visible,#"+id+" .wt-language:focus-visible,#"+id+" .wt-copy:focus-visible{outline:3px solid #e8b84b;outline-offset:3px}"+
  "#"+id+" .wt-panel{position:absolute;top:calc(100% + 8px);left:0;width:min(260px,calc(100vw - 32px));max-height:min(70vh,480px);overflow:auto;padding:12px;border:1px solid #c9a227;border-radius:16px;background:#1a1408;color:#f5e6b8;box-shadow:0 8px 28px rgba(0,0,0,.28)}"+
  "#"+id+" .wt-heading{margin:0 0 8px;font-weight:800;font-size:15px}"+
  "#"+id+" .wt-hint{margin:0 0 10px;font-size:12px;line-height:1.7;color:#ead9ad}"+
  "#"+id+" .wt-languages{display:grid;grid-template-columns:1fr 1fr;gap:6px}"+
  "#"+id+" .wt-language,#"+id+" .wt-copy{border:1px solid rgba(201,162,39,.65);border-radius:10px;background:transparent;color:#f5e6b8;padding:9px 7px;font:inherit;font-size:13px;text-align:center;cursor:pointer}"+
  "#"+id+" .wt-language:hover,#"+id+" .wt-copy:hover{background:#30240d}"+
  "#"+id+" .wt-copy{width:100%;margin-top:9px;background:#30240d}"+
  "#"+id+" .wt-status{min-height:2.8em;margin:8px 0 0;font-size:12px;line-height:1.6;color:#f5d97e}"+
  "#"+id+" [hidden]{display:none!important}"+
  "@media(max-width:480px){#"+id+"{top:64px;left:8px}#"+id+" .wt-globe{padding:8px 11px}}"+

 document.head.appendChild(style);

 var langs=[
  ["English","en"],["Français","fr"],["Deutsch","de"],["Español","es"],
  ["Italiano","it"],["Türkçe","tr"],["اردو","ur"],["हिन्दी","hi"],
  ["Bahasa Indonesia","id"],["Bahasa Melayu","ms"],["Filipino","fil"],
  ["中文","zh-CN"],["Русский","ru"]
 ];
 var wrap=document.createElement("div");
 wrap.id=id;
 wrap.innerHTML=
  '<button type="button" class="wt-globe" aria-expanded="false" aria-controls="wasfa-language-panel" aria-label="اختيار لغة الترجمة"><span aria-hidden="true">🌐</span><span>اللغة</span></button>'+
  '<section class="wt-panel" id="wasfa-language-panel" hidden>'+
   '<p class="wt-heading">ترجمة وصفة وتكة</p>'+
   '<p class="wt-hint">اختار اللغة لعرض نسخة مترجمة من الصفحة في المتصفح. للعودة للعربية استخدم زر الرجوع.</p>'+
   '<div class="wt-languages" aria-label="اللغات المتاحة"></div>'+
   '<p class="wt-status" aria-live="polite">الترجمة بتتم على Google Translate، وقد لا تتوفر في كل المناطق.</p>'+
  '</section>';
 document.body.appendChild(wrap);

 var toggle=wrap.querySelector(".wt-globe");
 var panel=wrap.querySelector(".wt-panel");
 var list=wrap.querySelector(".wt-languages");
 var status=wrap.querySelector(".wt-status");
 var copyButton=wrap.querySelector(".wt-copy");

 function setOpen(open){
  panel.hidden=!open;
  toggle.setAttribute("aria-expanded",open?"true":"false");
 }
 function openTranslate(code){
  var host=window.location.hostname.replace(/\./g,"-")+".translate.goog";
  var translated=new URL("https://"+host+window.location.pathname);
  var params=new URLSearchParams(window.location.search);
  params.set("_x_tr_sl","ar");
  params.set("_x_tr_tl",code);
  params.set("_x_tr_hl",code);
  params.set("_x_tr_pto","wapp");
  translated.search=params.toString();
  translated.hash=window.location.hash;
  window.location.assign(translated.toString());
 }
 langs.forEach(function(item){
  var b=document.createElement("button");
  b.type="button";b.className="wt-language";b.textContent=item[0];
  b.addEventListener("click",function(){openTranslate(item[1]);});
  list.appendChild(b);
 });
 toggle.addEventListener("click",function(){setOpen(panel.hidden);});
 document.addEventListener("click",function(e){if(!wrap.contains(e.target))setOpen(false);});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!panel.hidden){setOpen(false);toggle.focus();}});
})();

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


/* Language panel: anchored in the page header, explicit close, and Arabic return */
(function(){
 function enhance(){
  var wrap=document.getElementById('wasfa-translate');if(!wrap||wrap.dataset.previewEnhanced)return;
  wrap.dataset.previewEnhanced='1';
  var header=document.querySelector('header');
  if(header){header.style.position='relative';header.appendChild(wrap);}
  var panel=wrap.querySelector('.wt-panel'),toggle=wrap.querySelector('.wt-globe');
  if(!panel||!toggle)return;
  var actions=document.createElement('div');actions.className='wt-panel-actions';
  var close=document.createElement('button');close.type='button';close.className='wt-close';close.textContent='إغلاق ×';
  close.addEventListener('click',function(){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();});
  var arabic=document.createElement('button');arabic.type='button';arabic.className='wt-arabic';arabic.textContent='العربية';
  arabic.addEventListener('click',function(){
   var path=location.pathname,base=path.indexOf('/wasfa-takka-preview/')===0?'/wasfa-takka-preview/':'/';
   var target='https://wasfawtakka.github.io'+path+location.search.replace(/([?&])_x_tr_(sl|tl|hl|pto)=[^&]*/g,'$1').replace(/[?&]$/,'')+location.hash;
   if(path.indexOf('.translate.goog')>=0)target='https://wasfawtakka.github.io'+base;
   location.assign(target);
  });
  actions.appendChild(arabic);actions.appendChild(close);panel.insertBefore(actions,panel.firstChild);
  var st=document.createElement('style');
  st.textContent='#wasfa-translate{position:absolute!important;top:10px!important;left:10px!important;right:auto!important;z-index:10001!important}#wasfa-translate .wt-panel{position:absolute!important;top:calc(100% + 8px)!important;left:0!important;right:auto!important;width:min(300px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;max-height:min(72vh,520px)!important;overflow:auto!important;box-sizing:border-box!important}#wasfa-translate .wt-panel-actions{display:flex;gap:8px;margin-bottom:10px}#wasfa-translate .wt-close,#wasfa-translate .wt-arabic{flex:1;min-height:38px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-close{background:#4a2810}';
  document.head.appendChild(st);
 }
 function removeCookpad(){
  document.querySelectorAll('a[href*="cookpad.com" i]').forEach(function(a){a.remove();});
  document.querySelectorAll('nav').forEach(function(nav){
   if(/cookpad/i.test(nav.textContent))nav.querySelectorAll('a').forEach(function(a){if(/cookpad/i.test(a.textContent)||/cookpad\.com/i.test(a.href))a.remove();});
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){enhance();removeCookpad();});
 else{enhance();removeCookpad();}
 new MutationObserver(function(){enhance();removeCookpad();}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* Emergency mobile recipe width guard */
(function(){
 var css='@media(max-width:760px){body:has(main .ing-sec) main{display:flex;flex-direction:column;width:100%!important;max-width:860px!important;min-width:0!important;margin-inline:auto!important;padding-inline:16px!important;box-sizing:border-box!important;overflow-x:clip!important}body:has(main .ing-sec) main>*{box-sizing:border-box!important;min-width:0!important;max-width:100%!important}body:has(main .ing-sec) main>.hero,body:has(main .ing-sec) main>.ing-sec,body:has(main .ing-sec) main>section,body:has(main .ing-sec) main>.btns,body:has(main .ing-sec) main>.recipe-actions{width:100%!important;min-width:0!important;max-width:100%!important}body:has(main .ing-sec) main .ing-sec *,body:has(main .ing-sec) main section *{min-width:0;max-width:100%;overflow-wrap:anywhere}body:has(main .ing-sec) main img{height:auto;max-width:100%;object-fit:cover}}';
 var style=document.createElement('style');style.id='wt-recipe-width-hotfix';style.textContent=css;
 (document.head||document.documentElement).appendChild(style);
})();
