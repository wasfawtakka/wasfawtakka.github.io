/* وصفه وتكه — ريمكس التكة + قراءة صوتية + منيو */
(function(){
"use strict";
var CATALOG=[{"slug": "saleeg-taifi", "title": "السليق الطائفي"}, {"slug": "jareesh-najdi", "title": "الجريش النجدي"}, {"slug": "moroccan-pastilla", "title": "البسطيلة المغربية"}, {"slug": "kibbeh-bil-laban", "title": "الكبة باللبن"}, {"slug": "chicken-biryani", "title": "برياني الدجاج"}, {"slug": "salted-caramel-cheesecake", "title": "تشيز كيك الكراميل المملح"}, {"slug": "lentil-soup", "title": "شوربة العدس الأصفر"}, {"slug": "beef-onion-tagine", "title": "طاجن لحمة بالبصل"}, {"slug": "talbina", "title": "التلبينة النبوية"}, {"slug": "buffalo-wings", "title": "أجنحة البافلو"}, {"slug": "asian-beef-noodles", "title": "نودلز اللحم الآسيوية"}, {"slug": "chicken-maqluba", "title": "المقلوبة الملكية"}, {"slug": "chicken-quesadilla", "title": "كاساديا الدجاج"}, {"slug": "smash-burger", "title": "سماش برجر البيت"}, {"slug": "grilled-chicken-burger", "title": "برجر الدجاج المشوي"}, {"slug": "kofta-skewer", "title": "كفتة لا تفك من السيخ"}, {"slug": "spinach-pasta", "title": "مكرونة بصوص السبانخ"}, {"slug": "crispy-chicken-burger", "title": "البرجر الكرسبي"}, {"slug": "philly-cheesesteak", "title": "فيلي تشيز ستيك"}];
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
function reset(){lis.forEach(function(li,i){li.innerHTML=originals[i];});steps.forEach(function(li){li.style.outline='';});}
function mark(li,text){li.innerHTML='<mark>'+esc(text)+'</mark>';}
var CHEAP=[[/زبدة/g,'سمن أو زيت نباتي (أرخص، والطعم أخف شوية)'],[/سمن بلدي/g,'سمن عادي أو زيت (أرخص)'],[/صنوبر/g,'لوز شرائح أو سوداني محمص (أرخص)'],[/بيكان/g,'جوز أو سوداني محمص (أرخص)'],[/كريمة خفق|كريمة طبخ|كريمة/g,'حليب مع ملعقة نشا (أرخص، والقوام أخف)'],[/جبن كريمي/g,'جبن مثلثات أو قشطة (أرخص، والقوام أنعم)'],[/زعفران/g,'كركم للون (أرخص، من غير ريحة الزعفران)']];
function remix(kind){
  reset();
  panel.querySelectorAll('[data-remix]').forEach(function(b){b.classList.toggle('on',b.dataset.remix===kind);});
  var changed=0;
  if(kind==='reset'){note.textContent='رجعنا للوصفة الأصلية زي ما هي.';return;}
  if(kind==='noegg'){
    lis.forEach(function(li,i){
      if(/بيض/.test(li.textContent)){mark(li,li.textContent.replace(/بيض[ةه]?/g,'بديل البيضة: ربع كوب زبادي أو نص موزة مهروسة'));changed++;}
    });
    note.textContent=changed?'بدّلنا البيض ببديل يربط العجينة، والتغيير متعلّم بالأصفر. البديل ده للمخبوزات والكيك، مش للأومليت.':'الوصفة دي أصلاً من غير بيض، كمّل زي ما انت.';
  }
  if(kind==='cheap'){
    lis.forEach(function(li){
      var t=li.textContent,nt=t;
      CHEAP.forEach(function(p){nt=nt.replace(p[0],p[1]);});
      if(nt!==t){mark(li,nt);changed++;}
    });
    note.textContent=changed?'دي بدائل أرخص متعلّمة بالأصفر، وكل بديل مكتوب جنبه تأثيره على الطعم والقوام.':'الوصفة دي أصلاً اقتصادية، مفيش فيها مكون غالي يتبدّل.';
  }
  if(kind==='airfryer'){
    steps.forEach(function(li){if(/فرن|قلي|اقلي|تحمير|حمّر/.test(li.textContent)){li.style.outline='2px solid #e8b84b';changed++;}});
    note.textContent=changed?'في القلاية الهوائية: قلّل الحرارة 15 درجة عن الفرن، والوقت اضربه في 0.8، وقلّب أو رجّ السلة في النص. الخطوات اللي تخص الفرن أو القلي متعلّمة بإطار أصفر، واحسب أرقامك من أداة التحويل في صفحة الأدوات.':'الوصفة دي مش محتاجة فرن ولا قلي، القلاية مش هتفرق فيها.';
  }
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

/* أكمل من حيث وقفت: آخر الوصفات المشاهدة على نفس الجهاز */
(function(){
  var KEY="wasfa-recent";
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}}
  if(/\/recipes\/[^\/]+\.html$/.test(location.pathname)){
    var h=document.querySelector("h1");
    var og=document.querySelector('meta[property="og:image"]');
    if(h){
      var item={url:location.pathname,title:h.textContent.trim(),img:og?og.getAttribute("content"):""};
      var list=read().filter(function(x){return x.url!==item.url});
      list.unshift(item); list=list.slice(0,8);
      try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}
    }
  }
  var box=document.getElementById("recent-recipes");
  if(box){
    var items=read().slice(0,4);
    if(items.length){
      box.hidden=false;
      var grid=box.querySelector(".recent-grid");
      items.forEach(function(x){
        var a=document.createElement("a");a.className="recent-card";a.href=x.url;
        var im=document.createElement("img");im.src=x.img;im.alt=x.title;im.loading="lazy";
        var sp=document.createElement("span");sp.textContent=x.title;
        a.appendChild(im);a.appendChild(sp);grid.appendChild(a);
      });
    }
  }
})();

/* تغيير كمية الوصفة: نصف / الأصلية / الضعف / 3 أضعاف */
(function(){
  if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
  var secs=document.querySelectorAll(".ing-sec ul, section ul");
  var items=[];
  document.querySelectorAll(".ing-sec li").forEach(function(li){items.push(li)});
  if(!items.length)return;
  items.forEach(function(li){li.dataset.orig=li.textContent});
  var bar=document.createElement("div");bar.className="scale-bar";
  bar.innerHTML='<span>كمية الوصفة:</span>';
  [[0.5,"النصف"],[1,"الأصلية"],[2,"الضعف"],[3,"3 أضعاف"]].forEach(function(p){
    var b=document.createElement("button");b.type="button";b.textContent=p[1];
    if(p[0]===1)b.className="on";
    b.onclick=function(){
      bar.querySelectorAll("button").forEach(function(x){x.classList.remove("on")});
      b.classList.add("on");scale(p[0]);
    };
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
  function scale(f){
    items.forEach(function(li){
      var t=li.dataset.orig;
      if(f===1){li.textContent=t;return;}
      t=t.replace(/^نصف\s/,fmt(0.5*f)+" ");
      t=t.replace(/^ربع\s/,fmt(0.25*f)+" ");
      t=t.replace(/\d+(?:\.\d+)?/g,function(m){return fmt(parseFloat(m)*f)});
      li.textContent=t;
    });
  }
})();
