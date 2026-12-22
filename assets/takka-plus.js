/* وصفة وتكة — ريمكس التكة + قراءة صوتية + منيو */
window.__wtPlusVersion="20261221y";
(function(){
"use strict";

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
        li.textContent=t.replace(/(?:بياض البيضة|بياض البيض|البيض|بيضاً|بيضًا)/g,'بديل البيض المحدد في المقادير');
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

/* أكمل من حيث وقفت: التحقق من الصفحات المحفوظة قبل عرضها */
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
      var m=path.match(/(?:^|\/)recipes\/images\/(.+)$/i)||path.match(/(?:^|\/)images\/(.+)$/i);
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
  function save(list){try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}}
  if(/\/recipes\/[^\/]+\.html$/.test(location.pathname)){
    var h=document.querySelector("h1");
    var og=document.querySelector('meta[property="og:image"]');
    if(h){
      var item={url:location.pathname,title:h.textContent.trim(),img:og?og.getAttribute("content"):""};
      var slug=slugOf(item.url);
      var list=read().filter(function(x){return slugOf(x.url)!==slug});
      list.unshift(item);save(clean(list).slice(0,8));
    }
  }
  var box=document.getElementById("recent-recipes");
  if(box){
    var grid=box.querySelector(".recent-grid");
    if(grid){
      var items=read().slice(0,8);
      Promise.all(items.map(function(item){
        var url=localRecipeUrl(item.url),expectedSlug=slugOf(url);
        return fetch(url,{cache:"no-store",redirect:"follow"}).then(function(response){
          if(!response.ok)return null;
          return response.text().then(function(html){
            var canonicalTag=html.match(/<link\b(?=[^>]*\brel=["']canonical["'])([^>]*)>/i);
            var canonicalHref=canonicalTag&&(canonicalTag[1].match(/\bhref=["']([^"']+)["']/i)||[])[1];
            var canonicalSlug=canonicalHref?slugOf(canonicalHref):"";
            var heading=/<h1[\s>]/i.test(html);
            var recipeSchema=/"@type"\s*:\s*"Recipe"/.test(html);
            if(!expectedSlug||canonicalSlug!==expectedSlug||!heading||!recipeSchema)return null;
            var imageTag=html.match(/<meta\b(?=[^>]*\bproperty=["']og:image["'])([^>]*)>/i);
            var pageImage=imageTag&&(imageTag[1].match(/\bcontent=["']([^"']+)["']/i)||[])[1];
            return {item:item,image:pageImage||item.img};
          });
        }).catch(function(){return null;});
      })).then(function(results){
        var validAll=results.filter(Boolean);
        var validItems=validAll.map(function(result){
          var item=result.item;
          if(result.image)item.img=result.image;
          return item;
        });
        save(validItems.slice(0,8));
        var valid=validAll.slice(0,4);
        grid.textContent="";
        valid.forEach(function(result){
          var x=result.item,href=localRecipeUrl(x.url);
          if(document.documentElement.lang==="en")href+=(href.indexOf("?")===-1?"?":"&")+"lang=en";
          var a=document.createElement("a");a.className="recent-card";a.href=href;
          var imageUrl=localImageUrl(result.image||x.img);
          if(imageUrl){
            var im=document.createElement("img");im.src=imageUrl;im.alt="";im.setAttribute("aria-hidden","true");im.loading="lazy";
            im.addEventListener("error",function(){im.remove();});
            a.appendChild(im);
          }
          var sp=document.createElement("span");sp.textContent=x.title;
          a.appendChild(sp);grid.appendChild(a);
        });
        box.hidden=valid.length===0;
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
    var t=String(source).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});
    var ranges=[];
    function protect(x){ranges.push(x);return "\u0001"+(ranges.length-1)+"\u0002";}
    function scaledWeight(n,u){
      if((u==="جرام"||u==="جم"||u==="غرام")&&Math.abs(n)>=1000)return fmt(n/1000)+" كيلو";
      if(u==="مل"&&Math.abs(n)>=1000)return fmt(n/1000)+" لتر";
      return fmt(n)+" "+u;
    }
    function scaledWeightRange(a,b,u){
      if((u==="جرام"||u==="جم"||u==="غرام")&&Math.abs(a)>=1000&&Math.abs(b)>=1000)
        return fmt(a/1000)+"–"+fmt(b/1000)+" كيلو";
      if(u==="مل"&&Math.abs(a)>=1000&&Math.abs(b)>=1000)
        return fmt(a/1000)+"–"+fmt(b/1000)+" لتر";
      return scaledWeight(a,u)+"–"+scaledWeight(b,u);
    }
    if(slug==="grilled-chicken-burger"){
      t=t.replace(/صدرا دجاج بنصف كيلو، يصنعان 8 شرائح/g,function(){return protect(fmt(0.5*f)+" كيلو من صدور الدجاج، تكفي "+fmt(8*f)+" شريحة");});
      t=t.replace(/رشة من كل من/g,function(){return protect(f===2?"رشتان من كل من":(f===3?"3 رشات من كل من":(f===0.5?"نصف رشة من كل من":"رشة من كل من")));});
      t=t.replace(/عصرة ليمون وعصرة برتقال/g,f===2?"عصرتان ليمون وعصرتان برتقال":(f===3?"3 عصرات ليمون و3 عصرات برتقال":(f===0.5?"نصف عصرة ليمون ونصف عصرة برتقال":"عصرة ليمون وعصرة برتقال")));
    }
    var units="(?:ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق\\s+(?:كبيرة|صغيرة)|كيلو(?:جرام)?|جرام|جم|ملليلتر|مل|لتر|ملاعق|ملعقة|أكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|صدور|صدر|حزم|حزمة|أعواد|عود|حبات|حبة|ثمرات|ثمرة|علب|علبة|أكياس|كيس|أرغفة|رغيف|أشخاص|شخص|رشة|ليمونات|ليمونة|مثلثات|مثلث|قرون|قرن|رؤوس|رأس|حفنات|حفنة|عصرات|عصرة|مكعبات|مكعب|ظروف|ظرف|كجم|غرام)";
    t=t.replace(/(فصان|ورقتا|ورقتان|بصلتان|ملعقتان|ملعقتين)\s+إلى\s+(\d+)\s*(فصوص|ورقات|بصلات|ملاعق)?/g,function(_,a,b,u){return protect(fmt(2*f)+" إلى "+fmt(parseFloat(b)*f)+(u?" "+u:""));});
    t=t.replace(/(\d+(?:[.,]\d+)?)\s*(?:إلى|–|-)\s*(\d+(?:[.,]\d+)?)\s*شرائح/g,function(_,a,b){return protect(fmt(parseFloat(a.replace(",","."))*f)+"–"+fmt(parseFloat(b.replace(",","."))*f)+" شريحة");});
    t=t.replace(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*(?:إلى|–|-)\\s*(\\d+(?:[.,]\\d+)?)\\s*("+units+")","g"),function(_,a,b,u){return protect(scaledWeightRange(parseFloat(a.replace(",","."))*f,parseFloat(b.replace(",","."))*f,u));});
    t=t.replace(new RegExp("(^|[\\s،])((?:\\d+)\\s*[/]\\s*(?:\\d+))\\s*("+units+")","g"),function(_,p,frac,u){var v=frac.split("/");return protect(p+fmt((parseFloat(v[0])/parseFloat(v[1]))*f)+" "+u);});
    t=t.replace(new RegExp("(^|[\\s،])(\\d+)\\s*([½¼¾])\\s*("+units+")","g"),function(_,p,whole,glyph,u){var v=parseFloat(whole)+(glyph==="½"?0.5:(glyph==="¼"?0.25:0.75));return protect(p+scaledWeight(v*f,u));});
    t=t.replace(new RegExp("(^|[\\s،])([½¼¾])\\s*("+units+")","g"),function(_,p,glyph,u){var v=glyph==="½"?0.5:(glyph==="¼"?0.25:0.75);return protect(p+scaledWeight(v*f,u));});
    t=t.replace(/(^|[\s،])ملعقتان\s+(كبيرتان|صغيرتان)(?=[\s،]|$)/g,function(_,p,kind){return p+"2 ملعقة "+(kind==="كبيرتان"?"كبيرة":"صغيرة");});
    t=t.replace(/(^|[\s،])حبتا(?=[\s،]|$)/g,function(_,p){return p+"2 حبة";});
    t=t.replace(/(^|[\s،])حبتان(?=[\s،]|$)/g,function(_,p){return p+"2 حبة";});
    t=t.replace(/(^|[\s،])قرنا(?=[\s،]|$)/g,function(_,p){return p+"2 قرن";});
    t=t.replace(/(^|[\s،])قرنان(?=[\s،]|$)/g,function(_,p){return p+"2 قرن";});
    t=t.replace(/(^|[\s،])مثلثا(?=[\s،]|$)/g,function(_,p){return p+"2 مثلث";});
    t=t.replace(/(^|[\s،])صدرا(?=[\s،]|$)/g,function(_,p){return p+"2 صدر";});
    t=t.replace(/رشة من كل من/g,function(){return protect(f===2?"رشتان من كل من":(f===3?"3 رشات من كل من":(f===0.5?"نصف رشة من كل من":"رشة من كل من")));});
    t=t.replace(/(^|[\s،])ورقتا(?=[\s،]|$)/g,function(_,p){return p+"2 ورقة";});
    t=t.replace(/(^|[\s،])ورقتان(?=[\s،]|$)/g,function(_,p){return p+"2 ورقة";});
    t=t.replace(/(^|[\s،])بصلتان(?=[\s،]|$)/g,function(_,p){return p+"2 بصلة";});
    t=t.replace(/(^|[\s،])ملعقتان(?=[\s،]|$)/g,function(_,p){return p+"2 ملعقة";});
    t=t.replace(/(^|[\s،])ملعقتين(?=[\s،]|$)/g,function(_,p){return p+"2 ملعقة";});
    t=t.replace(/(^|[\s،])فصان(?=[\s،]|$)/g,function(_,p){return p+"2 فص";});
    t=t.replace(/(^|[\s،])بصلة(?=[\s،]|$)/g,function(match,p,offset,whole){return /(?:نصف|ربع|ثلاثة أرباع)\s*$/.test(whole.slice(0,offset))?match:p+"1 بصلة";});
    t=t.replace(/(^|[\s،])كيلو(?=[\s،]|$)/g,function(match,p,offset,whole){return /(?:\d|نصف|ربع|ثلاثة أرباع)\s*$/.test(whole.slice(0,offset))?match:p+"1 كيلو";});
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
  function scaleServingsText(s){
    if(factor===1)return s;
    var t=String(s).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});
    t=t.replace(/((?:تكفي|يكفي)(?:\s+(?:حوالي|تقريباً|تقريبا|لعدد|عدد))?\s*)(\d+(?:[.,]\d+)?)(\s*(?:إلى|-|–|—)\s*)?(\d+(?:[.,]\d+)?)?/g,function(m,p,a,sep,b){var out=p+fmt(parseFloat(a.replace(",","."))*factor);if(sep&&b)out+=sep+fmt(parseFloat(b.replace(",","."))*factor);return out;});
    t=t.replace(/(نحو\s+)(\d+(?:[.,]\d+)?)(\s*(?:جرام|جم|مل|شرائح|شريحة))/g,function(m,p,a,u){return p+fmt(parseFloat(a.replace(",","."))*factor)+u;});
    t=t.replace(/(تصنع\s+)(\d+)(\s+شرائح)/g,function(m,p,a,u){return p+fmt(parseFloat(a)*factor)+u;});
    t=t.replace(/(\d+(?:[.,]\d+)?)(\s+كيلو)(?=\s|·|$)/g,function(m,a,u){return fmt(parseFloat(a.replace(",","."))*factor)+u;});
    t=t.replace(/(^|·\s*)كيلو(?=\s)/g,function(m,p){return p+fmt(factor)+" كيلو";});
    var fmtEn=function(n){if(Math.abs(n-Math.round(n))<0.01)return String(Math.round(n));var fr=[[0.25,"¼"],[0.5,"½"],[0.75,"¾"]];for(var i=0;i<fr.length;i++)if(Math.abs(n-fr[i][0])<0.01)return fr[i][1];return String(Math.round(n*100)/100);};
    t=t.replace(/(Serves\s+)(\d+(?:\.\d+)?)(\s*[–-]\s*)?(\d+(?:\.\d+)?)?/g,function(m,p,a,sep,b){var out=p+fmtEn(parseFloat(a)*factor);if(sep&&b)out+=sep+fmtEn(parseFloat(b)*factor);return out;});
    t=t.replace(/(Makes(?:\s+about)?\s+)([\d,]+(?:\.\d+)?)(\s*(?:g|ml|kg|slices?))/g,function(m,p,a,u){return p+fmtEn(parseFloat(a.replace(/,/g,""))*factor)+u;});
    t=t.replace(/(\d+(?:\.\d+)?)(\s+kg)(?=\s|·|$)/g,function(m,a,u){return fmtEn(parseFloat(a)*factor)+u;});
    t=t.replace(/(^|·\s*)½(\s+kg)/g,function(m,p,u){return p+fmtEn(0.5*factor)+u;});
    return t;
  }
  function applyScale(){
    if(yieldEl)yieldEl.textContent=scaleServingsText(yieldBase);var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),servingNodes=[];while(walker.nextNode())servingNodes.push(walker.currentNode);servingNodes.forEach(function(n){if(!/(تكفي|يكفي|Serves|Makes|نحو\s+\d+\s*(?:جرام|جم|مل)|تصنع\s+\d+|\d+\s*(?:كيلو|kg))/.test(n.nodeValue))return;var el=n.parentElement;if(!el||/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)||el===yieldEl||el.closest(".ing-sec li,main ol li,.sim,a,[class*=similar],[class*=related]"))return;if(n.__wtServingsBase==null)n.__wtServingsBase=n.nodeValue;n.nodeValue=scaleServingsText(n.__wtServingsBase);});
    items.forEach(function(li){paintIngredient(li,scaleText(li.dataset.wtScaleBase||li.textContent,factor,false));});
    steps.forEach(function(li,i){var timer=li.querySelector(".timer-btn");li.textContent=scaleText(stepBases[i],factor,true);if(timer)li.appendChild(timer);});
  }
  window.addEventListener("wt:language-changed",function(){applyScale();});
  window.addEventListener("wt:recipe-content-updated",function(){
    items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
    stepBases=steps.map(function(li){var c=li.cloneNode(true);var tb=c.querySelector(".timer-btn");if(tb)tb.remove();return c.textContent.trim();});
    applyScale();
  });
  applyScale();
})();
/* شارة مجربة + معلومات غذائية تقديرية + قائمة مشتريات */
(function(){
  if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
  var slug=location.pathname.split("/").pop().replace(".html","");
  var NUT={"asian-beef-noodles":[520,28,55,20],"bbq-garlic-sauce":[90,1,8,6],"beef-onion-tagine":[480,32,18,28],"buffalo-wings":[420,30,6,30],"cheese-sauce":[120,4,3,10],"chicken-biryani":[650,35,70,22],"chicken-maqluba":[680,34,72,26],"chicken-quesadilla":[540,30,38,28],"chicken-tandoori":[380,42,8,18],"coriander-mint-sauce":[80,1,4,7],"crispy-chicken-burger":[620,30,48,32],"garlic-sauce":[110,1,3,11],"grilled-chicken-burger":[480,36,34,20],"jareesh-najdi":[520,26,58,18],"kibbeh-bil-laban":[560,28,42,30],"kofta-skewer":[520,34,10,38],"lentil-soup":[280,13,42,6],"mango-sauce":[70,0,12,2],"moroccan-pastilla":[580,30,52,26],"philly-cheesesteak":[640,36,42,36],"rotisserie-chicken":[450,42,6,28],"saleeg-taifi":[600,34,62,22],"salted-caramel-cheesecake":[420,7,38,27],"shish-kebab":[540,36,8,40],"shish-tawook":[360,40,6,18],"smash-burger":[680,34,36,44],"spinach-pasta":[560,26,58,24],"sumac-sauce":[100,1,5,9],"talbina":[260,8,42,6]};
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
  var unit="(?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|slices?|pieces?|triangles?|كيلو\\s*جرام|كيلوجرام|كيلو|كجم|جرام|جم|ملليلتر|مل|لتر|ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق(?:\\s+(?:كبيرة|صغيرة))?|ملعقة|ملاعق|اكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|حبات|حبة|رشة|ليمونات|ليمونة|علب|علبة|اكياس|كيس|ارغفة|رغيف|اشخاص|شخص|حزم|حزمة|اعواد|عود|ثمرات|ثمرة)";
  s=s.replace(new RegExp("(^|\\s)"+amount+"\\s*"+unit+"(?=\\s|$)","g")," ");
  return s.replace(/^\s*من\s+/,"").replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
 }
 function excluded(s){return /ملح|اختياري|حسب الرغبة|\bsalt\b|optional|to taste/i.test(String(s||""));}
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
 var box=document.createElement("section");box.className="rating-box";box.lang=document.documentElement.lang||"ar";box.dir=document.documentElement.dir||"rtl";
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
 var isRecipeList=/\/recipes\/(?:index\.html)?$/i.test(location.pathname);
 if(isRecipeList){
   document.querySelectorAll('.group li').forEach(function(li){
     li.title='افتح الوصفة';
     var link=li.querySelector('a[href]');
     if(link)link.title='افتح الوصفة';
   });
   return;
 }
 var style=document.createElement('style');
 style.textContent='.ing-item{cursor:pointer}.ing-done{opacity:.45;text-decoration:line-through}.cook-btn{display:block;margin:14px auto;padding:12px 22px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;font-size:17px;cursor:pointer}.timer-btn{margin-inline-start:8px;padding:2px 10px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;cursor:pointer;font-size:14px}#cook-mode{position:fixed;inset:0;background:#0d0a05;color:#fff8e6;z-index:9999;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}#cook-mode.open{display:flex}#cook-step{font-size:30px;line-height:1.7;max-width:700px}#cook-count{color:#c9a227;margin-bottom:18px;font-size:18px}.cook-nav{display:flex;gap:14px;margin-top:28px}.cook-nav button{padding:14px 30px;font-size:19px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;cursor:pointer}';
 document.head.appendChild(style);
 document.querySelectorAll('.ing-sec ul li').forEach(function(li){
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
 var btn=document.createElement('button');btn.className='cook-btn';btn.type='button';
 var h=document.querySelector('h1');
 if(h&&h.parentNode)h.parentNode.insertBefore(btn,h.nextSibling);else document.body.appendChild(btn);
 var overlay=document.createElement('div');overlay.id='cook-mode';
 overlay.innerHTML='<div id="cook-count"></div><div id="cook-step"></div><div class="cook-nav"><button id="cook-prev">اللي قبلها</button><button id="cook-next">اللي بعدها</button><button id="cook-close">خروج</button></div>';
 document.body.appendChild(overlay);
 var i=0,wake=null,visibleSteps=steps;
 function cookEnglish(){return (document.documentElement.lang||'').toLowerCase().indexOf('en')===0||document.body.classList.contains('en')||document.body.classList.contains('wt-english');}
 function syncCookLabels(){
   var en=cookEnglish();
   btn.textContent=en?'Step-by-step cooking mode':'وضع الطبخ خطوة خطوة';
   btn.setAttribute('aria-label',btn.textContent);
   overlay.querySelector('#cook-prev').textContent=en?'Previous':'اللي قبلها';
   overlay.querySelector('#cook-next').textContent=en?'Next':'اللي بعدها';
   overlay.querySelector('#cook-close').textContent=en?'Exit':'خروج';
   if(overlay.classList.contains('open'))show();
 }
 function show(){
   if(!visibleSteps.length)return;
   overlay.querySelector('#cook-count').textContent=cookEnglish()?('Step '+(i+1)+' of '+visibleSteps.length):('خطوة '+(i+1)+' من '+visibleSteps.length);
   overlay.querySelector('#cook-step').textContent=visibleSteps[i].textContent.replace(/⏱.*$/,'').trim();
 }
 syncCookLabels();
 window.addEventListener('wt:language-changed',function(){setTimeout(syncCookLabels,0);});
 if(window.MutationObserver)new MutationObserver(function(){syncCookLabels();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
 btn.addEventListener('click',function(){
   visibleSteps=steps.filter(function(li){return li.offsetParent!==null;});
   if(!visibleSteps.length)visibleSteps=steps;
   i=0;syncCookLabels();show();overlay.classList.add('open');
   if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){wake=w;}).catch(function(){});
 });
 overlay.querySelector('#cook-next').addEventListener('click',function(){if(i<visibleSteps.length-1){i++;show();}});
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
   var isRecipeList=/\/recipes\/(?:index\.html)?$/i.test(location.pathname);
   var h=document.querySelector('h1');
   var jb=document.createElement('button');jb.className='jump-btn';jb.type='button';
   function jumpEnglish(){return (document.documentElement.lang||'').toLowerCase().indexOf('en')===0||document.body.classList.contains('en')||document.body.classList.contains('wt-english');}
   function syncJumpLabel(){
     var en=jumpEnglish();
     jb.textContent=isRecipeList?(en?'⬇️ Jump to the recipe list':'⬇️ انزل لقائمة الوصفات'):(en?'⬇️ Jump to ingredients':'⬇️ انزل للمقادير على طول');
     jb.setAttribute('aria-label',isRecipeList?(en?'Jump to the recipe list':'انزل لقائمة الوصفات'):(en?'Jump to ingredients':'انزل للمقادير'));
   }
   syncJumpLabel();
   window.addEventListener('wt:language-changed',function(){setTimeout(syncJumpLabel,0);});
   if(window.MutationObserver)new MutationObserver(function(){syncJumpLabel();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
   jb.addEventListener('click',function(){
     var visible=function(el){return el&&el.offsetParent!==null;};
     var t=null;
     if(isRecipeList){t=[].slice.call(document.querySelectorAll('.group')).filter(visible)[0];}
     else{
       t=[].slice.call(document.querySelectorAll('.ing-sec')).filter(visible)[0]||[].slice.call(document.querySelectorAll('h2,h3')).filter(function(x){return visible(x)&&(x.textContent.indexOf('المقادير')!==-1||x.textContent.indexOf('المكونات')!==-1||x.textContent.indexOf('Ingredients')!==-1);})[0];
     }
     if(t)t.scrollIntoView({behavior:'smooth'});
   });
   if(h&&h.parentNode)h.parentNode.insertBefore(jb,h.nextSibling);
   var cookBtn=document.querySelector('.cook-btn'),badge=document.querySelector('.tested-badge'),arArticle=document.querySelector('main article#ar');
   if(cookBtn&&!isRecipeList){
     var actions=document.createElement('div');actions.className='wt-recipe-actions';
     jb.parentNode.insertBefore(actions,jb);actions.appendChild(jb);actions.appendChild(cookBtn);
     if(arArticle&&arArticle.parentNode){
       if(badge)arArticle.parentNode.insertBefore(badge,arArticle);
       arArticle.parentNode.insertBefore(actions,arArticle);
     }
   }else if(arArticle&&arArticle.parentNode){
     if(badge)arArticle.parentNode.insertBefore(badge,arArticle);
     arArticle.parentNode.insertBefore(jb,arArticle);
   }
   return;
 }
 /* الصفحة الرئيسية: مفضلة + تلاجة */
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 if(!/(?:^|\/)index\.html$/i.test(location.pathname)&&!/\/$/.test(location.pathname))return;
 if(document.getElementById('fridge-chips'))return;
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
 if(!/(?:^|\/)index\.html$/i.test(location.pathname)&&!/\/$/.test(location.pathname))return;
 if(document.getElementById('fridge-request'))return;
 var main=document.querySelector('main')||document.body;
 var sec=document.createElement('section');
 sec.innerHTML='<h2>📩 عندك مكونات ومش عارف تعمل بيها إيه؟</h2><p>اكتب اللي عندك في التلاجة وابعت لنا، وهنرد عليك بوصفة من مطبخ وصفة وتكة، وأحلى طلب كل أسبوع ممكن يبقى فيديو.</p><textarea id="fridge-request" rows="3" style="width:100%;max-width:560px;padding:12px;border-radius:12px" placeholder="مثال: عندي دجاج وبطاطس وجبنة..."></textarea><br><button id="fridge-send" class="jump-btn">ابعت الطلب</button>';
 sec.style.cssText='max-width:1100px;margin:2rem auto;padding:0 1rem';var fol2=document.getElementById('follow');if(fol2)main.insertBefore(sec,fol2);else main.appendChild(sec);
 sec.querySelector('#fridge-send').addEventListener('click',function(){
   var txt=sec.querySelector('#fridge-request').value.trim();
   if(!txt){alert('اكتب المكونات اللي عندك الأول');return;}
   var msg='طلب وصفة من التلاجة\nعندي في التلاجة: '+txt; if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).catch(function(){}); window.open('contact.html','_blank','noopener');
 });
})();


/* وصفة اليوم */
(function(){
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 if(!/(?:^|\/)index\.html$/i.test(location.pathname)&&!/\/$/.test(location.pathname))return;
 if(document.querySelector('.wt-recipe-of-day'))return;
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
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){enhance();});
 else{enhance();}
 /* No document-wide observer needed: init() creates and marks the language wrapper; DOMContentLoaded handles any pre-existing wrapper. *//* Preview layout fixes: subscribe label, floating buttons, recipe of the day */(function(){var st=document.createElement('style');st.id='wt-preview-layout-fixes';st.textContent='.mobile-bar .mb-sub{box-sizing:border-box!important;min-width:0!important;flex:1.3 1 0!important;padding-inline:.65rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important;align-items:center!important;justify-content:center!important}.mobile-bar .mb-watch{box-sizing:border-box!important;min-width:0!important;flex:1.4 1 0!important;padding-inline:.65rem!important;white-space:normal!important;line-height:1.3!important;text-align:center!important}.wt-dock a,.wt-dock button{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;padding-inline:.55rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important}.wt-recipe-of-day{box-sizing:border-box!important;padding-inline:1.5rem!important}.wt-recipe-of-day>*{box-sizing:border-box!important;max-width:100%!important}@media(max-width:760px){.wt-recipe-of-day{padding-inline:1.5rem!important}.wt-install-btn{position:relative!important;z-index:1!important;max-width:calc(100vw - 7rem)!important;white-space:normal!important;line-height:1.35!important}}';document.head.appendChild(st);})();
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
  "وضع الطبخ":"Cooking mode","اخرج من وضع الطبخ":"Exit cooking mode","⬇️ انزل للمقادير على طول":"⬇️ Jump to ingredients","⬇️ انزل لقائمة الوصفات":"⬇️ Jump to recipe list","انزل للمقادير":"Jump to ingredients","انزل لقائمة الوصفات":"Jump to recipe list","افتح الوصفة":"Open recipe",
  "اتخطى لـالمقادير ↓":"Skip to ingredients ↓","اتخطى لـالمكونات ↓":"Skip to ingredients ↓",
  "→ الخطوة اللي قبلها":"→ Previous step","الخطوة اللي بعدها ←":"Next step ←",
  "شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube","اشترك في يوتيوب":"Subscribe on YouTube",
  "شاهد أحدث وصفة":"Watch the latest recipe","اشترك في يوتيوب":"Subscribe on YouTube",
  "المطبخ المصري":"Egyptian cuisine","المطبخ الشامي":"Levantine cuisine","المطبخ السعودي":"Saudi cuisine",
  "المطبخ الآسيوي":"Asian cuisine","المطبخ المكسيكي":"Mexican cuisine","مشويات":"Grilled dishes","أكلة تراثية":"Traditional dish",
  "→ كل الوصفات":"→ All recipes","كل الوصفات":"All recipes","كل الوصفات ←":"All recipes →","يوتيوب":"YouTube","تيك توك":"TikTok","إنستجرام":"Instagram","فيسبوك":"Facebook","تيليجرام":"Telegram",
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
  "30 جرام كريمة طبخ أو مثلثا جبنة نيستو":"30 g cooking cream or 2 Nesto cheese triangles",
  "200 جرام سبانخ مغسولة ومصفاة ومفرومة ناعماً جداً":"200 g spinach, washed, drained and finely chopped",
  "300 جرام مكرونة جافة":"300 g dried pasta","300 جرام قطع دجاج":"300 g chicken pieces",
  "14 جرام زيت ورشة زعتر وملح وفلفل أسود حسب الرغبة":"14 g oil, a pinch of thyme, salt and black pepper to taste",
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
 Object.assign(translations,{"نودلز اللحم الآسيوية بصوص المطاعم اللامع":"Asian Beef Noodles with Glossy Restaurant-Style Sauce","طريقة عمل نودلز اللحم الآسيوية بصوص المطاعم اللامع":"Asian Beef Noodles with Glossy Restaurant-Style Sauce","طريقة عمل نودلز اللحم الآسيوية في البيت بصوص لامع زي المطاعم، شرائح لحمة محمرة وخضار ملون.":"Homemade Asian beef noodles with a glossy, restaurant-style sauce, seared beef strips and colourful vegetables.","المطبخ الآسيوي · سريعة · تحضير نحو 15 دقيقة · طهي نحو 15 دقيقة":"Asian cuisine · Quick meal · Prep: about 15 min · Cook: about 15 min","250 جرام نودلز صينية":"250 g Chinese noodles","300 جرام لحم بقري شرائح رفيعة":"300 g beef, thinly sliced","150 جرام فلفل ألوان شرائح":"150 g mixed-colour bell peppers, sliced","80 جرام جزر شرائح رفيعة":"80 g carrots, thinly sliced","100 جرام بصل صغير مقطع":"100 g small onion, chopped","6 جرام ثوم مفروم":"6 g minced garlic","30 مل صويا صوص":"30 ml soy sauce","15 جرام صوص محار":"15 g oyster sauce","5 جرام عسل أو سكر":"5 g honey or sugar","2 جرام زنجبيل مبشور":"2 g grated ginger","14 جرام زيت سمسم أو زيت نباتي":"15 ml sesame or vegetable oil","سمسم وبصل أخضر للتزيين":"Sesame seeds and spring onion, to garnish","اسلق النودلز وصفّها.":"Cook the noodles according to the package instructions, then drain.","شوّح شرائح اللحمة على نار عالية حتى تتحمر وارفعها.":"Sear the beef strips over high heat until browned, then remove.","في نفس الطاسة شوّح الثوم والزنجبيل والبصل والفلفل والجزر.":"In the same pan, stir-fry the garlic, ginger, onion, peppers and carrots.","أضف الصويا وصوص المحار والعسل، ثم أعد اللحمة وأنزل النودلز وقلّب حتى تتغلف بالصوص اللامع.":"Add the soy sauce, oyster sauce and honey. Return the beef, add the noodles and toss until coated in the glossy sauce.","زيّن بالسمسم والبصل الأخضر وقدّمها ساخنة.":"Garnish with sesame seeds and spring onion. Serve hot.","تكة الشيف: السر في تشويح شرائح اللحمة على نار عالية عشان تتحمر من غير ما تنزّل ميتها.":"Chef's tip: Sear the beef over high heat so it browns without releasing its juices.","صوص ثوم باربكيو":"Smoky BBQ Garlic Sauce","طريقة عمل صوص ثوم باربكيو":"Smoky BBQ Garlic Sauce","طريقة عمل صوص ثوم باربكيو المدخن بالمقادير بالجرام: صوص حلو وحامض وصوص سموكي وكاتشب وعسل وثوم فريش، لمعة وطعم متوازن للمشويات والبرجر والدجاج.":"A smoky BBQ garlic sauce with sweet-and-sour sauce, smoky sauce, ketchup, honey and fresh garlic. Glossy and balanced for grilled foods, burgers and chicken.","مطعم عالمي · صوصات · نحو 482 جرام · تحضير نحو 5 دقيقة · طهي نحو 10 دقيقة":"International · Sauces · Makes about 482 g · Prep: about 5 min · Cook: about 10 min","صوص حلو وحامض":"Sweet-and-sour sauce","160 مل كاتشب":"160 ml ketchup","50 مل صوص سموكي":"50 ml smoky sauce","130 مل خردل أصفر":"130 ml yellow mustard","12 مل عسل":"12 ml honey","30 جرام فلفل أسود":"30 g black pepper","1 جرام صوص سريراتشا":"1 g sriracha sauce","15 مل خل أبيض":"15 ml white vinegar","25 مل زنجبيل بودرة":"25 ml ground ginger","10 جرام بصل فريش":"10 g fresh onion","8 جرام ثوم فريش":"8 g fresh garlic","15 جرام زبدة":"15 g butter","سيّح الزبدة في طاسة على نار هادية، وشوّح البصل الفريش حتى يدبل ويبقى شفافاً من غير ما يتحمر.":"Melt the butter in a pan over low heat. Sauté the fresh onion until softened and translucent, without browning.","ضيف الثوم الفريش وقلّب نص دقيقة حتى تطلع ريحته من غير ما يغمق.":"Add the fresh garlic and stir for 30 seconds, until fragrant but not browned.","ضيف الصوص الحلو والحامض والكاتشب والصوص السموكي وقلّب حتى يتجانسوا.":"Add the sweet-and-sour sauce, ketchup and smoky sauce. Stir until combined.","ضيف الخردل الأصفر والعسل وصوص السريراتشا والخل الأبيض وقلّب كويس.":"Add the yellow mustard, honey, sriracha and white vinegar. Mix well.","ضيف الفلفل الأسود والزنجبيل البودرة، وسيب الصوص يغلي على الهادي دقايق مع التقليب حتى يتقل شوية ويلمع.":"Add the black pepper and ground ginger. Simmer gently for a few minutes, stirring, until slightly thickened and glossy.","اضرب الصوص في الخلاط حتى يبقى ناعماً تماماً، وبعدين برّده قبل التقديم عشان الطعم يركب والقوام يظبط.":"Blend until completely smooth, then chill before serving so the flavours meld and the texture settles.","تكة الشيف: الثوم والبصل يتشوحوا على الهادي من غير تحمير عشان ما يمرروش، والغليان الهادي بيخلي الحلو والحامض والمدخن يركبوا على بعض، والصوص بيظبط أكتر بعد ما يبرد.":"Chef's tip: Gently sauté the onion and garlic without browning to avoid bitterness. A gentle simmer brings the sweet, sour and smoky flavours together; the sauce thickens further as it cools.","طريقة عمل طاجن لحمة بالبصل":"Egyptian Beef and Onion Casserole","نزلت 19 ديسمبر 2026":"Published December 19, 2026","طريقة عمل طاجن لحمة بالبصل على الطريقة المصرية، قطع لحم طرية بصوص غني في الفخار، بالمقادير والخطوات.":"An Egyptian-style beef and onion casserole with tender meat in a rich sauce, slow-cooked in a clay pot.","المطبخ المصري · طاجن · تحضير نحو 20 دقيقة · طهي نحو 1 ساعة و40 دقيقة":"Egyptian cuisine · Casserole · Prep: about 20 min · Cook: about 1 hr 40 min","يكفي 4–6 أشخاص.":"Serves 4–6 people.","1000 جرام لحم بلدي مكعبات (موزة أو سن)":"1,000 g local beef, cubed (shank or chuck)","1000 جرام بصل (أورمة صغير صحيح أو شرائح)":"1,000 g onions (small pearl onions, whole, or sliced)","28 جرام سمن بلدي":"28 g traditional ghee","480 مل مرق لحم ساخن أو ماء مغلي":"480 ml hot beef stock or boiling water","6–9 جرام ثوم مفروم":"6–9 g minced garlic","5 جرام سكر للكرملة":"5 g sugar, for caramelising","5 جرام سبع بهارات":"5 g seven-spice blend","2 جرام حبهان مطحون":"2 g ground cardamom","1 جرام جوزة الطيب":"1 g nutmeg","ورقتا لورا":"2 bay leaves","ملح وفلفل أسود":"Salt and black pepper","فلفل أخضر أو حار اختياري":"Green or hot pepper (optional)","شوّح اللحم في السمن البلدي الساخن لحد ما يحمر.":"Sear the beef in the hot ghee until browned.","ضيف الثوم وسبع البهارات والحبهان وجوزة الطيب وورق اللورا والفلفل الأسود، وقلّب 3 دقائق.":"Add the garlic, seven-spice blend, cardamom, nutmeg, bay leaves and black pepper. Stir for 3 minutes.","على جنب، كرمل البصل مع السمن والسكر لحد ما يبقى ذهبياً.":"Separately, caramelise the onions with ghee and sugar until golden.","حط اللحم والبصل في طاجن فخار، وضيف المرق الساخن أو الماء المغلي والملح، والفلفل الأخضر أو الحار لو هتستخدمه.":"Place the beef and onions in a clay casserole. Add the hot stock or boiling water, salt and green or hot pepper, if using.","غطي الطاجن بورق زبدة وورق ألومنيوم، ودخّله فرناً ساخناً على 200 درجة في الرف السفلي ساعة ونصف.":"Cover with parchment paper and foil. Bake on the lower rack in a preheated 200°C oven for 1½ hours.","اكشف الطاجن وحمّر الوجه 10 دقائق تحت الشواية.":"Uncover and brown the top under the grill for 10 minutes.","قدّمه مع أرز بالشعرية.":"Serve with vermicelli rice.","تكة الشيف: البصل يتكرمل قبل ما يدخل الطاجن، والوجه يتحمر في الآخر بعد كشف الغطاء.":"Chef's tip: Caramelise the onions before adding them to the casserole, then uncover and brown the top at the end.","طريقة عمل أجنحة البافلو الحارة المقرمشة":"Crispy Spicy Buffalo Wings","أجنحة البافلو الحارة":"Spicy Buffalo Wings","تنزل 21 ديسمبر 2026":"Coming December 21, 2026","طريقة عمل أجنحة البافلو الحارة المقرمشة بصوص أحمر لامع، زي المطاعم الأمريكية، بالمقادير والخطوات.":"Crispy American-style Buffalo wings coated in a glossy red hot sauce, with clear ingredients and steps.","المطبخ الأمريكي · حارة · تحضير نحو 15 دقيقة · طهي نحو 20 دقيقة":"American cuisine · Spicy · Prep: about 15 min · Cook: about 20 min","يكفي 4 أشخاص.":"Serves 4 people.","الأجنحة":"The wings","1000 جرام أجنحة دجاج مفصولة":"1,000 g separated chicken wings","ملح وفلفل أسود وبابريكا وثوم بودرة":"Salt, black pepper, paprika and garlic powder","نحو 60 جرام دقيق لطبقة خفيفة":"About 60 g flour, for a light coating","زيت للقلي (كمية كافية)":"Oil for deep-frying (as needed)","الصوص":"The sauce","120 جرام صوص حار كايين":"120 g cayenne hot sauce","56 جرام زبدة غير مملحة":"56 g unsalted butter","5 جرام خل أبيض":"5 g white vinegar","1 جرام ثوم بودرة":"1 g garlic powder","عيدان كرفس":"Celery sticks","صوص رانش":"Ranch dressing","تبّل الأجنحة بالملح والفلفل الأسود والبابريكا والثوم البودرة، وغلّفها بطبقة خفيفة من الدقيق.":"Season the wings with salt, black pepper, paprika and garlic powder, then coat lightly with flour.","اقلي الأجنحة في زيت ساخن على 190 درجة لحد ما تبقى ذهبية ومقرمشة.":"Fry the wings in hot oil at 190°C until golden and crisp.","على نار هادئة ذوّب الزبدة، واخلط معها الصوص الحار والخل الأبيض والثوم البودرة من غير ما يغلي.":"Melt the butter over low heat. Stir in the hot sauce, white vinegar and garlic powder without bringing it to a boil.","قلّب الأجنحة وهي ساخنة في الصوص لحد ما تتغطى وتلمع.":"Toss the hot wings in the sauce until evenly coated and glossy.","قدّمها على طول مع عيدان الكرفس وصوص الرانش.":"Serve immediately with celery sticks and ranch dressing.","تكة الشيف: الصوص ما يغليش عشان ما ينفصلش، والأجنحة تتقلب فيه وهي ساخنة.":"Chef's tip: Do not boil the sauce, or it may split. Toss the wings in it while they are hot.","طريقة عمل صوص الجبنة":"Cheddar Cheese Sauce","صوص الجبنة":"Cheese Sauce","طريقة عمل صوص الجبنة بالمقادير بالجرام: صوص جبنة شيدر ومايونيز، صوص ذهبي كريمي يمط للبرجر والبطاطس المقلية والسندويتشات.":"A creamy, golden cheddar and mayonnaise sauce for burgers, fries and sandwiches, with a stretchy texture.","نحو 250 جرام":"Makes about 250 g","صوص جبنة شيدر":"Cheddar cheese sauce","50 جرام مايونيز":"50 g mayonnaise","200 جرام":"200 g","حط المايونيز في بولة نضيفة، وضيف صوص جبنة الشيدر.":"Place the mayonnaise in a clean bowl and add the cheddar cheese sauce.","قلّب كويس حتى اللون يبقى ذهبي متساوي والقوام كريمي ناعم.":"Stir until evenly golden and creamy smooth.","غطّي الصوص وبرّده في التلاجة قبل ما يطلع على السفرة عشان الطعم يركب والقوام يمسك.":"Cover and refrigerate before serving so the flavours meld and the texture firms up.","تكة الشيف: قلّب صوص الشيدر مع المايونيز على البارد بالملعقة حتى يبقى اللون ذهبي متساوي، ولو عايزه أخف زوّد مايونيز سنة، وبرّده قبل ما يطلع عشان القوام يمسك ويمط مع البرجر والبطاطس.":"Chef's tip: Stir the cheddar sauce into the mayonnaise while cold until evenly golden. Add a little more mayonnaise for a looser texture, then chill so it sets while staying stretchy.","طريقة عمل كاساديا الدجاج المكسيكية بالجبنة المقرمشة":"Crispy Mexican Chicken and Cheese Quesadillas","كاساديا الدجاج المكسيكية بالجبنة":"Mexican Chicken and Cheese Quesadillas","تنزل 24 ديسمبر 2026":"Coming December 24, 2026","طريقة عمل كاساديا الدجاج المكسيكية بالجبنة مقرمشة والجبنة بتتمط زي المطاعم، السر في طبقتين جبنة والتحمير بالزبدة.":"Crispy Mexican chicken quesadillas with stretchy, restaurant-style cheese. The secret is two layers of cheese and butter-toasting.","المطبخ المكسيكي · سريعة · تحضير نحو 15 دقيقة · طهي نحو 15 دقيقة":"Mexican cuisine · Quick meal · Prep: about 15 min · Cook: about 15 min","2 تورتيلا دقيق (نحو 120 جرام إجمالاً)":"2 flour tortillas (about 120 g total)","300 جرام صدر دجاج شرائح رفيعة":"300 g chicken breast, thinly sliced","100 جرام بصل شرائح":"100 g sliced onion","150 جرام فلفل رومي أحمر وأخضر شرائح":"150 g red and green bell peppers, sliced","150 جرام جبنة موتزاريلا مبشورة":"150 g shredded mozzarella","5 جرام بابريكا + 4 جرام كمون + 4 جرام بودرة ثوم":"5 g paprika + 4 g cumin + 4 g garlic powder","14 جرام زيت زيتون + 14 جرام زبدة للتحمير":"15 ml olive oil + 14 g butter, for toasting","للتقديم: صلصة وساور كريم وكزبرة وليمون":"To serve: salsa, sour cream, coriander and lime","تبّل الدجاج وشوّحه حتى يستوي ويتحمر.":"Season the chicken and sauté until cooked through and browned.","أضف البصل والفلفل الألوان وقلّب حتى يذبلا.":"Add the onion and mixed peppers and cook until softened.","ضع جبنة ثم الحشوة ثم جبنة على نصف التورتيلا واقفلها.":"Place cheese, the filling and another layer of cheese on half of each tortilla, then fold closed.","حمّرها في الزبدة من الناحيتين حتى تقرمش والجبنة تسيح، ثم قطّعها مثلثات.":"Toast in butter on both sides until crisp and the cheese melts, then cut into triangles.","تكة الشيف: طبقتين جبنة، واحدة تحت الحشوة وواحدة فوقها، هي سر التمطيط والقرمشة.":"Chef's tip: Put one layer of cheese under the filling and another on top for the perfect melt and crisp finish.","طريقة عمل الدجاج التندوري":"Tandoori Chicken","طريقة عمل الدجاج التندوري بالمقادير بالجرام على كيلو دجاج: تتبيلة زبادي وعصير ليمون فريش ومعجون ثوم وزنجبيل وتندوري ماسالا وتيكا ماسالا، تتبل ليلة كاملة وتتشوي على الفحم أو في الفرن.":"Tandoori chicken for 1 kg of chicken, marinated overnight in yogurt, fresh lemon juice, garlic-ginger paste, tandoori masala and tikka masala. Grill over charcoal or roast in the oven.","مشويات · دجاج تندوري · كيلو دجاج · تتبيل ليلة كاملة · فحم أو فرن · تحضير وتتبيل نحو 12 ساعة و15 دقيقة · طهي نحو 35 دقيقة":"Grilled dishes · Tandoori chicken · 1 kg chicken · Overnight marinade · Charcoal or oven · Prep and marinating: about 12 hr 15 min · Cook: about 35 min","1000 جرام دجاج":"1,000 g chicken","زبادي 100 جرام":"100 g yogurt","عصير ليمون فريش 10 مل":"10 ml fresh lemon juice","معجون ثوم وزنجبيل 5 جرام":"5 g garlic-ginger paste","تندوري ماسالا 20 جرام":"20 g tandoori masala","جارام ماسالا 4 جرام":"4 g garam masala","فلفل أسود 2 جرام":"2 g black pepper","زيت 65 مل":"65 ml oil","تيكا ماسالا 10 جرام":"10 g tikka masala","لون طعام أحمر 1 جرام":"1 g red food colouring","اخلط الزبادي مع عصير الليمون الفريش ومعجون الثوم والزنجبيل والزيت في بولة كبيرة.":"In a large bowl, combine the yogurt, fresh lemon juice, garlic-ginger paste and oil.","ضيف تندوري ماسالا وتيكا ماسالا وجارام ماسالا والفلفل الأسود ولون الطعام الأحمر وقلّب التتبيلة كويس حتى تتجانس.":"Add the tandoori masala, tikka masala, garam masala, black pepper and red food colouring. Mix well.","غطّي الدجاج بالتتبيلة من كل ناحية ودلّكه بيها حتى تدخل في كل حتة.":"Coat the chicken all over with the marinade, rubbing it in well.","غطّي الدجاج وسيبه يتبل ليلة كاملة في التلاجة.":"Cover and refrigerate overnight to marinate.","اشوي الدجاج على الفحم أو في فرن مسخن حتى يتحمّر وينضج تماماً؛ يختلف الوقت حسب حجم القطع وطريقة الشوي، وتأكد بميزان حرارة أن أسمك جزء وصل إلى 74 درجة مئوية على الأقل.":"Grill over charcoal or roast in a preheated oven until browned and fully cooked. Cooking time varies with the size of the pieces and the method; use a thermometer to ensure the thickest part reaches at least 74°C.","ريّح الدجاج دقائق بعد الشوي وبعدين قدّمه سخن.":"Rest the chicken for a few minutes after cooking, then serve hot.","تكة الشيف: البهارات مالحة أصلاً فبلا ملح زيادة، والتتبيل ليلة كاملة هو السر عشان الطعم يدخل جوه اللحم. الزبادي والليمون الفريش بيطرّوا الدجاج، ولون الطعام الأحمر بيدّيه لون التندوري المعروف.":"Chef's tip: The spice blends are already salty, so no extra salt is needed. Marinating overnight lets the flavours penetrate. Yogurt and fresh lemon tenderise the chicken, while red colouring gives it the classic tandoori look.","طريقة عمل صوص مايونيز كزبرة ونعناع":"Coriander and Mint Mayonnaise Sauce","صوص مايونيز كزبرة ونعناع":"Coriander and Mint Mayonnaise Sauce","طريقة عمل صوص مايونيز كزبرة ونعناع بالمقادير بالجرام: مايونيز وكزبرة خضراء ونعناع أخضر وفلفل أخضر حار وليمون فريش، صوص أخضر كريمي منعش للمشويات والشاورما والسندويتشات.":"A fresh, creamy green sauce made with mayonnaise, coriander, mint, green chilli and fresh lemon. Great with grilled dishes, shawarma and sandwiches.","250 جرام مايونيز":"250 g mayonnaise","كزبرة خضراء 15 جرام":"15 g fresh coriander","نعناع أخضر 7 جرام":"7 g fresh mint","فلفل أخضر حار 5 جرام":"5 g green chilli","ملح 1 جرام":"1 g salt","ماء 50 مل":"50 ml water","حط الكزبرة الخضراء والنعناع الأخضر والفلفل الأخضر الحار والليمون الفريش والماء في الخلاط، واضرب حتى يبقى الخليط ناعماً ولونه أخضر واضح.":"Blend the fresh coriander, mint, green chilli, lemon juice and water until smooth and vividly green.","ضيف المايونيز والملح واضرب ضربات قصيرة حتى يتجانس الصوص من غير ما يسخن أو يفصل.":"Add the mayonnaise and salt. Pulse briefly until combined, without warming or splitting the sauce.","حط الصوص في علبة نضيفة وبرّده في التلاجة قبل التقديم عشان الطعم يركب والقوام يمسك.":"Transfer to a clean container and chill before serving so the flavours meld and the texture firms up.","تكة الشيف: الكزبرة والنعناع يكونوا فريش ومتصفيين كويس من ماء الغسيل عشان اللون يفضل أخضر والصوص ما يخفش، وضيف الماء بالتدريج واضرب المايونيز ضربات قصيرة عشان القوام يفضل كريمي وما يفصلش.":"Chef's tip: Use fresh coriander and mint, well drained after washing, to keep the sauce green and thick. Add the water gradually and pulse the mayonnaise briefly to keep it creamy and stable.","طريقة عمل البرجر الكرسبي":"Crispy Chicken Burger","طريقة عمل البرجر الكرسبي: دجاج مقرمش بغلاف ثابت ما يفكش بعد القلي، مع كولسلو بيتي.":"A crispy chicken burger with a sturdy coating that stays crisp after frying, served with homemade coleslaw.","أمريكي · وصفة مكتوبة بالمقادير · تصنع 8 شرائح · تحضير نحو 20 دقيقة · طهي نحو 15 دقيقة":"American cuisine · Written recipe · Makes 8 patties · Prep: about 20 min · Cook: about 15 min","صدرا دجاج يصنعان 8 شرائح":"2 chicken breasts, making 8 pieces","أي تتبيلة متاحة، دون زيت":"Any available seasoning or marinade, without oil","جبنة شيدر":"Cheddar cheese","خبز برجر محمّص بالزبدة":"Burger buns, toasted with butter","مخلل للتقديم":"Pickles, to serve","مقادير التغطية":"Coating","دقيق كافٍ وربع كميته نشا":"Enough flour, plus one-quarter of that amount in starch","رشة صغيرة بيكنج باودر":"A small pinch of baking powder","ملح حسب الرغبة وقليل كركم ورشة بابريكا مدخنة وبصل وثوم بودر لو متاح":"Salt to taste, a little turmeric, a pinch of smoked paprika, and onion and garlic powder if available","مقادير الكولسلو":"Coleslaw","100 جرام ملفوف أبيض مبشور":"100 g shredded white cabbage","20 جرام جزر مبشور":"20 g grated carrot","30 جرام مايونيز":"30 g mayonnaise","رشة ملح ورشة سكر":"A pinch of salt and a pinch of sugar","تبّل شرائح الدجاج بأي تتبيلة متاحة، دون زيت.":"Season the chicken pieces with any available marinade or seasoning, without oil.","قلّب مقادير التغطية جيداً، وغطِّ الدجاج بها.":"Mix the coating ingredients well and coat the chicken.","نزّل الدجاج في ماء بارد ثانية، وأعده للدقيق واضغط عليه، وسيبه 10 دقائق.":"Dip the chicken briefly in cold water, return it to the flour mixture, press the coating on firmly and rest for 10 minutes.","اقليه في زيت ساخن حتى يبقى ذهبي ومقرمش.":"Fry in hot oil until golden and crispy.","اخلط الكولسلو، ورتّب البرجر: خبز، دجاج، جبنة شيدر، كولسلو، مخلل، ثم اغلقه.":"Mix the coleslaw. Assemble each burger with the bun, chicken, cheddar, coleslaw and pickles, then close.","تكة الشيف التتبيلة من غير زيت هي السر: الزيت يفك الغلاف بعد القلي. والغطسة السريعة في الماء البارد وإعادة التغطية والضغط يعملوا القرمشة، والراحة 10 دقائق تثبّتها.":"Chef's tip: The marinade must be oil-free; oil can loosen the coating after frying. A quick dip in cold water followed by another flour coating and firm pressing creates the crunch. Resting for 10 minutes helps it set.","طريقة عمل برجر الدجاج المشوي الاقتصادي":"Budget Grilled Chicken Burger","طريقة عمل برجر الدجاج المشوي الاقتصادي: صدرا دجاج يعملوا 8 شرائح، بتتبيلة طحينة وزبادي وصوص خفيف.":"An economical grilled chicken burger: two chicken breasts make eight patties, with a tahini-yogurt marinade and a light sauce.","500 جرام صدور دجاج، مقسمة إلى 8 شرائح":"500 g chicken breast, divided into 8 pieces","خبز برجر وزبدة لتحميصه":"Burger buns and butter, for toasting","سلطة وشرائح مخلل للتقديم":"Salad and pickle slices, to serve","مقادير التتبيلة":"Marinade","16 جرام طحينة":"16 g tahini","45 جرام زبادي":"45 g yogurt","30 مل زيت":"30 ml oil","45 مل ماء مخلل":"45 ml pickle brine","رشة من كل من: الزعتر، والفلفل الأبيض، والثوم البودر، والبابريكا المدخنة":"A pinch each of thyme, white pepper, garlic powder and smoked paprika","15 مل عصير ليمون و30 مل عصير برتقال":"15 ml lemon juice and 30 ml orange juice","ملح حسب الرغبة":"Salt to taste","مقادير الصوص":"Sauce","115 جرام مايونيز":"115 g mayonnaise","15 جرام مستردة":"15 g mustard","15 مل عصير ليمون":"15 ml lemon juice","15 مل خل":"15 ml vinegar","تبّل شرائح الدجاج بالتتبيلة وسيبها 2–3 ساعات.":"Marinate the chicken pieces for 2–3 hours.","اخلط مقادير الصوص وسيبها على جنب.":"Mix the sauce ingredients and set aside.","سخّن المقلاة أولاً، وسوّي الدجاج من الجهتين، وذوّب جبنة شيدر عليه.":"Preheat the pan, cook the chicken on both sides, and melt cheddar over it.","حمّص الخبز بالزبدة، وقدّم البرجر مع الصوص والسلطة وشرائح المخلل.":"Toast the buns with butter and serve the burgers with the sauce, salad and pickle slices.","تكة الشيف: تسخين المقلاة قبل ما الدجاج ينزل يخليه ياخد لون بسرعة وما يلزقش، والتتبيلة بالطحينة والزبادي تخلي الصدر طري وما ينشفش.":"Chef's tip: Preheating the pan helps the chicken brown quickly without sticking. Tahini and yogurt keep the breast tender and juicy.","الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Onion Topping","طريقة عمل الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Onion Topping","طريقة عمل الجريش النجدي الأصلي بالدجاج والمسمنة، بقوام كريمي ناعم ونكهة فاخرة ترفع الرأس في العزائم.":"Traditional Najdi jareesh with chicken and a rich onion topping, cooked to a smooth, creamy consistency for special gatherings.","المطبخ السعودي · أكلة تراثية · تحضير نحو 40 دقيقة · طهي نحو 2 ساعة · تكفي 6 أشخاص":"Saudi cuisine · Traditional dish · Prep: about 40 min · Cook: about 2 hr · Serves 6","340 جرام جريش مجروش":"340 g cracked wheat (jareesh)","46 جرام أرز مصري":"46 g Egyptian rice","1200 جرام دجاج مقطع (وزن تقريبي)":"1,200 g chicken pieces (approximate weight)","150 جرام بصل مفروم":"150 g chopped onion","7 جرام كمون":"7 g cumin","ملح":"Salt","1000 مل لبن رائب":"1,000 ml buttermilk","170 جرام قشطة (عبوة صغيرة)":"170 g cream (one small carton)","300 جرام بصل مفروم ناعماً للمسمنة":"300 g finely chopped onion, for the onion topping","زبدة وسمن":"Butter and ghee","7 جرام لومي أسود مطحون":"7 g ground dried black lime","بهارات مسمنة وكمون":"Onion-topping spice blend and cumin","فلفل أحمر وشرائح ليمون للتقديم":"Red chilli and lemon slices, to serve","اغسل الجريش المجروش مع الأرز المصري وانقعهما نصف ساعة.":"Rinse the cracked wheat and Egyptian rice, then soak for 30 minutes.","شوّح 150 جرام بصل مفروم في الزبدة دون أن يتغير لونها، ثم أضف قطع الدجاج والكمون والملح واغمرها بالماء المغلي.":"Sauté 150 g chopped onion in butter without browning. Add the chicken, cumin and salt, then cover with boiling water.","بعد نضج الدجاج فتّته ناعماً وأعده للمرق، ثم أنزل بالجريش المنقوع واتركه يغلي حتى يتشرب المرق.":"Once the chicken is cooked, shred it finely and return it to the broth. Add the soaked jareesh and simmer until it absorbs the broth.","اسكب لتر اللبن الرائب وعلبة القشطة واتركه على نار هادئة جداً ساعة ونصف حتى يذوب الجريش تماماً.":"Pour in the buttermilk and add the cream. Cook over very low heat for 1½ hours, until the jareesh breaks down completely.","للمسمنة: حمّر البصل المفروم ناعماً في الزبدة والسمن حتى يأخذ لوناً بنياً غامقاً، ثم أضف اللومي الأسود المطحون وبهارات المسمنة والكمون وقلّب دقائق معدودة.":"For the onion topping: Fry the finely chopped onion in butter and ghee until deep brown. Add the ground black lime, topping spices and cumin, and cook for a few minutes.","اضرب الجريش بالمغرفة الخشبية 5 دقائق حتى يتجانس ويصبح ناعماً كالكريمة.":"Beat the jareesh with a wooden spoon for 5 minutes until smooth and creamy.","اسكبه في طبق التقديم وزيّن الوسط بالمسمنة والسمن البلدي وقرون الفلفل الأحمر وشرائح الليمون.":"Transfer to a serving dish and garnish the centre with the onion topping, traditional ghee, red chillies and lemon slices.","تكة الشيف: ضرب الجريش بالمغرفة الخشبية هو سر القوام الناعم المطاطي.":"Chef's tip: Beating the jareesh with a wooden spoon is the secret to its smooth, slightly stretchy texture.","كفتة لا تفك من السيخ بالمقادير المضبوطة: ليه الكفتة بتفك من السيخ وتقع على الفحم، وازاي تثبت.":"Kofta with carefully balanced ingredients: why kofta falls off the skewer and how to keep it firmly in place.","مشويات · وصفة مكتوبة بالمقادير · تحضير وتتبيل نحو 2 ساعة و30 دقيقة · طهي نحو 15 دقيقة":"Grilled dishes · Written recipe · Prep and marinating: about 2 hr 30 min · Cook: about 15 min","1000 جرام لحمة":"1,000 g ground beef","200 جرام دهون":"200 g fat","300 جرام بصل":"300 g onion","300 جرام فلفل أحمر بارد":"300 g sweet red pepper","15 جرام فلفل أحمر حار و15 جرام بقدونس مفروم ناعم (حسب الرغبة)":"15 g hot red pepper and 15 g finely chopped parsley (optional)","10 جرامات ملح":"10 g salt","10 جرامات بهارات كفتة":"10 g kofta spice blend","افرِم الخضروات وصفّيها من الماء كويس.":"Finely chop the vegetables and drain them very well.","اخلطها مع اللحم والدهون والتوابل وادعك الخليط جيداً جداً حتى يتجانس.":"Combine with the meat, fat and spices. Knead very thoroughly until evenly mixed.","سيب الكفتة في الثلاجة 2–3 ساعات.":"Refrigerate the kofta mixture for 2–3 hours.","سيّخها واشوِها على نار متوسطة.":"Shape onto skewers and grill over medium heat.","تكة الشيف الكفتة بتفك من السيخ لأربع أسباب: زيادة الدهن أو البصل، عدم الدعك الجيد مع التتبيلة، عدم تصفية التتبيلة من مائها، والنار الضعيفة. صفّي، وادعك، وريّحها في الثلاجة، واشوِ على نار متوسطة.":"Chef's tip: Kofta falls off the skewer for four main reasons: too much fat or onion, insufficient kneading, excess moisture in the vegetables, or a low grill temperature. Drain well, knead thoroughly, chill, and grill over medium heat.","صوص الثوم الكريمي زي المطاعم بالمقادير بالجرام: ثوم فريش ومايونيز ولبن وليمون، قوام ناعم وطعم ثابت كل مرة، للشاورما والمشويات.":"Creamy, restaurant-style garlic sauce made with fresh garlic, mayonnaise, yogurt and lemon. Smooth, reliable and perfect for shawarma and grilled dishes.","المطبخ الشامي · صوصات · نحو 730 جرام · تحضير نحو 10 دقيقة · بدون طهي":"Levantine cuisine · Sauces · Makes about 730 g · Prep: about 10 min · No cooking","ثوم فريش 50 جرام":"50 g fresh garlic","عصير ليمون 10 مل":"10 ml lemon juice","خل 20 مل":"20 ml vinegar","زبادي 50 جرام":"50 g yogurt","ملح 3 جرام":"3 g salt","زيت 110 مل":"110 ml oil","مايونيز 500 جرام":"500 g mayonnaise","حط الثوم الفريش مع الليمون والخل والملح في الخلاط أو الكبة واضربهم حتى يبقى الثوم ناعماً خالص.":"Blend the fresh garlic with the lemon juice, vinegar and salt until the garlic is very finely puréed.","ضيف الزبادي واضرب تاني حتى يتجانس الخليط.":"Add the yogurt and blend again until combined.","نزّل الزيت بالتدريج خيط رفيع والخلاط شغال، حتى يربط الصوص ويبقى قوامه كريمياً.":"With the blender running, slowly drizzle in the oil in a thin stream until the sauce emulsifies and becomes creamy.","ضيف المايونيز واخلط على سرعة هادية حتى يتجانس كله من غير ما يفصل.":"Add the mayonnaise and mix on low speed until smooth and combined, without splitting.","حط الصوص في علبة نضيفة وبرّده في التلاجة قبل التقديم حتى الطعم يثبت والقوام يمسك.":"Transfer to a clean container and refrigerate before serving so the flavours develop and the sauce firms up.","تكة الشيف: الزيت ينزل بالتدريج خيط رفيع والخلاط شغال عشان الصوص يربط وما يفصلش، والمايونيز يتقلب على الهادي في الآخر، والتبريد قبل التقديم بيظبط القوام والطعم.":"Chef's tip: Drizzle the oil in slowly with the blender running to emulsify the sauce. Fold in the mayonnaise gently at the end, then chill before serving.","طريقة عمل صوص المانجو الحلو والحار بالمقادير بالجرام: مانجو فريش وفلفل أحمر وخل تفاح وكاري، قوام لامع وطعم متوازن للمشويات والدجاج المقرمش.":"A sweet and spicy mango sauce made with fresh mango, red pepper, apple cider vinegar and curry. Glossy and balanced, ideal for grilled dishes and crispy chicken.","مطعم عالمي · صوصات · نحو 630 جرام · تحضير نحو 10 دقيقة · طهي نحو 10 دقيقة":"International · Sauces · Makes about 630 g · Prep: about 10 min · Cook: about 10 min","دقيق ذرة (نشا ذرة) 15 جرام":"15 g cornstarch","ماء 60 مل":"60 ml water","زيت زيتون 33 مل":"33 ml olive oil","بصل فريش 100 جرام":"100 g fresh onion","ثوم فريش 15 جرام":"15 g fresh garlic","فلفل أحمر فريش 50 جرام":"50 g fresh red pepper","مانجو فريش 200 جرام":"200 g fresh mango","كاري بودرة 2 جرام":"2 g curry powder","بابريكا مدخنة 2 جرام":"2 g smoked paprika","خل تفاح 45 مل":"45 ml apple cider vinegar","ملح 2 جرام":"2 g salt","سكر 10 جرام":"10 g sugar","مكعبات ثلج 100 جرام":"100 g ice cubes","فلفل حار بودرة 1 جرام":"1 g hot chilli powder","دوّب دقيق الذرة (نشا الذرة) في الماء على البارد وسيبه على جنب.":"Dissolve the cornstarch in the cold water and set aside.","سخّن زيت الزيتون في طاسة على نار هادية، وشوّح البصل الفريش حتى يدبل ويبقى شفافاً من غير ما يتحمر.":"Heat the olive oil in a pan over low heat. Sauté the fresh onion until soft and translucent, without browning.","ضيف الثوم الفريش والفلفل الأحمر الفريش وقلّب دقيقة حتى تطلع ريحتهم.":"Add the fresh garlic and red pepper and stir for one minute until fragrant.","ضيف المانجو الفريش والكاري البودرة والبابريكا المدخنة والفلفل الحار البودرة، وقلّب حتى المانجو تطرى.":"Add the fresh mango, curry powder, smoked paprika and chilli powder. Cook until the mango softens.","ضيف خل التفاح والسكر والملح، وسيب الخليط يغلي على الهادي دقايق حتى النكهات تتجانس.":"Add the apple cider vinegar, sugar and salt. Simmer gently for a few minutes to blend the flavours.","اضرب الخليط في الخلاط حتى يبقى ناعماً، ورجّعه على النار.":"Blend until smooth, then return the mixture to the pan.","نزّل خليط النشا بالتدريج مع التقليب المستمر حتى الصوص يتقل ويلمع.":"Gradually stir in the cornstarch slurry until the sauce thickens and turns glossy.","ارفع الصوص من على النار وضيف مكعبات الثلج وقلّب حتى تدوب، عشان اللون يفضل زاهياً والقوام يظبط، وبعدين برّده قبل التقديم.":"Remove from the heat and add the ice cubes. Stir until melted to preserve the bright colour and adjust the texture, then chill before serving.","تكة الشيف: النشا يتدوب في ماء بارد الأول وينزل بالتدريج مع التقليب عشان ما يكلكعش، ومكعبات الثلج في الآخر بتوقف التسوية وبتحافظ على لون المانجو الزاهي وطعمها الفريش.":"Chef's tip: Dissolve the starch in cold water first and add it gradually while stirring to prevent lumps. The ice at the end stops the cooking and helps preserve the mango's bright colour and fresh flavour.","طريقة عمل البسطيلة المغربية بالدجاج واللوز":"Moroccan Chicken and Almond Pastilla","طريقة عمل البسطيلة المغربية الملكية بالدجاج واللوز: قرمشة ذهبية من الخارج وحشوة غنية بالدغميرة واللوز المحمص تذوب في الفم.":"A royal Moroccan chicken and almond pastilla: crisp and golden outside, with a rich daghmira and toasted-almond filling.","المطبخ المغربي · فخامة المناسبات · تحضير نحو 40 دقيقة · طهي نحو 1 ساعة":"Moroccan cuisine · Celebration dish · Prep: about 40 min · Cook: about 1 hr","600 جرام بصل مفروم":"600 g chopped onion","زعفران وزنجبيل وكركم وقرفة":"Saffron, ginger, turmeric and cinnamon","28 جرام سمن و30 مل زيت":"28 g ghee and 30 ml oil","30 جرام كزبرة وبقدونس":"30 g coriander and parsley","250 جرام بيض دون القشر (نحو 5 بيضات)":"250 g eggs, without shells (about 5 eggs)","21 جرام عسل":"21 g honey","300 جرام لوز محمص ومجروش":"300 g toasted, crushed almonds","36 جرام سكر بودرة":"36 g icing sugar","8 جرام قرفة مطحونة":"8 g ground cinnamon","15 مل ماء زهر":"15 ml orange blossom water","250 جرام ورق بسطيلة و50 جرام زبدة مذابة للدهن":"250 g pastilla pastry sheets and 50 g melted butter, for brushing","اطبخ الدجاج مع البصل المفروم والسمن والزيت والزعفران والزنجبيل والكركم والقرفة والكزبرة والبقدونس حتى ينضج، ثم ارفعه وفتّته ناعماً.":"Cook the chicken with the chopped onion, ghee, oil, saffron, ginger, turmeric, cinnamon, coriander and parsley until tender. Remove and shred finely.","كثّف صوص البصل والزعفران على النار، ثم أضف البيض تدريجياً مع التقليب المستمر حتى يتماسك الخليط (الدغميرة) واتركه يبرد.":"Reduce the onion and saffron sauce over the heat. Gradually add the eggs, stirring continuously until the mixture sets (daghmira), then leave to cool.","اجرش اللوز المحمص واخلطه مع السكر البودرة والقرفة المطحونة وقطرة من ماء الزهر.":"Crush the toasted almonds and mix with the icing sugar, ground cinnamon and a little orange blossom water.","ادهن أوراق البسطيلة بالزبدة في صينية دائرية، ووزّع طبقة الدجاج ثم الدغميرة ثم اللوز، وغلّفها جيداً.":"Brush the pastilla sheets with butter in a round baking pan. Layer the chicken, daghmira and almond mixture, then wrap securely.","اخبزها في فرن على 180 درجة لمدة 30 دقيقة حتى تأخذ لوناً ذهبياً مقرمشاً.":"Bake at 180°C for 30 minutes, until golden and crisp.","زيّنها بالسكر البودرة وخطوط القرفة واللوز المحمص وقدّمها ساخنة.":"Decorate with icing sugar, cinnamon lines and toasted almonds. Serve hot.","تكة الشيف: ادهن كل ورقة بسطيلة بالزبدة عشان القرمشة الذهبية.":"Chef's tip: Brush every pastilla pastry sheet with butter for a beautifully golden, crisp finish.","طريقة عمل فيلي تشيز ستيك":"Philly Cheesesteak","طريقة عمل فيلي تشيز ستيك: شرائح ريب آي رفيعة كالورق مع بصل مكرمل وجبنة سايحة في خبز صامولي طري. تكفي 2–3.":"Paper-thin ribeye slices with caramelised onions and melted cheese in a soft long roll. Serves 2–3.","أمريكي · وصفة مكتوبة بالمقادير · تكفي 2–3 · تحضير نحو 45 دقيقة · طهي نحو 10 دقيقة":"American cuisine · Written recipe · Serves 2–3 · Prep: about 45 min · Cook: about 10 min","400 جرام ريب آي":"400 g ribeye steak","بصلة متوسطة وفلفل أخضر اختياري شرائح رفيعة":"1 medium onion and optional green pepper, thinly sliced","4–6 شرائح بروفولون أو شيدر أبيض":"4–6 slices provolone or white cheddar","ملح وفلفل أسود و2 جرام بودرة ثوم":"Salt, black pepper and 2 g garlic powder","30 مل زيت و14 جرام زبدة":"30 ml oil and 14 g butter","خبز صامولي طويل طري":"Soft long sandwich rolls","جمّد الريب آي جزئياً 30 دقيقة وقطّعه شرائح كالورق.":"Partially freeze the ribeye for 30 minutes, then slice it paper-thin.","شوّح الخضار ب14 جرام زيت والزبدة 6–8 دقائق حتى يتكرمل البصل ذهبياً وارفعه.":"Sauté the vegetables in 14 g oil and the butter for 6–8 minutes, until the onion is golden and caramelised. Remove.","افرد اللحم على نار عالية بباقي الزيت دقيقة دون تقليب، ثم تبّله وفتّته بملعقتين مسطحتين 2–3 دقائق.":"Spread the beef in the pan over high heat with the remaining oil. Leave undisturbed for one minute, then season and chop with two spatulas for 2–3 minutes.","أعد الخضار وشكّل الخليط صفوفاً بحجم الخبز، وحط الجبنة واطفئ النار (تغطية 30 ثانية اختيارياً).":"Return the vegetables and shape the mixture into portions the length of the rolls. Add the cheese and turn off the heat (cover for 30 seconds if desired).","حمّص الخبز من الداخل بالزبدة واقلبه مفتوحاً فوق اللحم والجبنة وارفعه داخله، وقدّمه ساخناً.":"Butter and toast the inside of the rolls. Place each roll open-side down over the meat and cheese, then lift with the filling inside. Serve hot.","تكة الشيف: التجميد الجزئي 30 دقيقة يخليك تقطّع اللحم شرائح كالورق، والشرائح الرفيعة تستوي في دقائق على نار عالية وتفضل طرية تحت الجبنة السايحة.":"Chef's tip: Partially freezing the steak for 30 minutes makes it easy to slice paper-thin. Thin slices cook in minutes over high heat and stay tender beneath the melted cheese.","طريقة عمل الدجاج الشواية":"Rotisserie-Style Roast Chicken","طريقة عمل الدجاج الشواية بالمقادير على 2 كيلو دجاج، بتتبيلة البرتقال والليمون والروزماري. يتبل ليلة كاملة ويُشوى على 180 درجة مئوية نحو ساعة و45 دقيقة، مع التأكد من وصول الحرارة الداخلية إلى 74 درجة مئوية.":"Rotisserie-style chicken for a 2 kg bird, marinated with orange, lemon and rosemary. Marinate overnight and roast at 180°C for about 1 hour 45 minutes, ensuring the internal temperature reaches 74°C.","مشويات · دجاج شواية · 2 كيلو دجاج · تتبيل ليلة كاملة · حرارة 180 · تحضير وتتبيل نحو 12 ساعة و15 دقيقة · طهي نحو 1 ساعة و45 دقيقة":"Grilled dishes · Rotisserie chicken · 2 kg chicken · Overnight marinade · 180°C · Prep and marinating: about 12 hr 15 min · Cook: about 1 hr 45 min","2000 جرام دجاج":"2,000 g chicken","عصير برتقال فريش 100 مل":"100 ml fresh orange juice","عصير ليمون فريش 20 مل":"20 ml fresh lemon juice","معجون طماطم 20 جرام":"20 g tomato paste","بهارات دجاج شواية 27 جرام":"27 g rotisserie chicken seasoning","زيت زيتون 7 مل":"7 ml olive oil","روزماري 2 جرام":"2 g rosemary","ماء 80 مل":"80 ml water","اخلط عصير البرتقال الفريش مع عصير الليمون الفريش ومعجون الطماطم وزيت الزيتون والماء في بولة كبيرة.":"In a large bowl, combine the fresh orange juice, lemon juice, tomato paste, olive oil and water.","ضيف بهارات الدجاج الشواية والروزماري وقلّب التتبيلة كويس.":"Add the rotisserie chicken seasoning and rosemary, then mix well.","ادهن الدجاج بالتتبيلة من بره وجوه حتى يتغطى من كل ناحية، وغطّيه وسيبه يتبل ليلة كاملة في التلاجة.":"Rub the marinade all over the chicken, inside and out. Cover and refrigerate overnight.","ركّب الدجاج في سيخ الفرن أو حطّه في صينية، المتاح عندك.":"Place the chicken on the oven rotisserie spit or in a roasting pan, whichever is available.","شوّي الدجاج في فرن مسخن مسبقاً على 180 درجة مئوية نحو ساعة و45 دقيقة، وقد يحتاج وقتاً أطول حسب الفرن. لا تعتمد على الوقت وحده؛ تأكد بميزان حرارة أن أسمك جزء من الصدر والفخذ وصل إلى 74 درجة مئوية على الأقل قبل التقديم.":"Roast in a preheated 180°C oven for about 1 hour 45 minutes; it may take longer depending on your oven. Do not rely on time alone: use a thermometer to ensure the thickest part of the breast and thigh reaches at least 74°C.","ريّح الدجاج دقائق بعد الشوي وبعدين قطّعه وطلّعه على السفرة.":"Rest the chicken for a few minutes after roasting, then carve and serve.","تكة الشيف: التتبيل ليلة كاملة هو السر، عصير البرتقال والليمون الفريش بيطرّوا الدجاج ويدّوله لون دهبي حلو، والروزماري بيدّي ريحة الشواية اللي تشد. وكل ما التتبيلة قعدت أكتر كل ما الطعم دخل جوه اللحم.":"Chef's tip: Overnight marinating is key. Fresh orange and lemon juices tenderise the chicken and help it brown beautifully, while rosemary adds an inviting roasted aroma. The longer the marinade rests, the deeper the flavour.","طريقة عمل السليق الطائفي بالدجاج المحمّر":"Taif-Style Rice with Roasted Chicken","طريقة عمل السليق الطائفي الأصلي: رز كريمي بالحليب فوقه دجاج محمّر، وتكته في الهيل والمستكة بس من غير بهارات زيادة، مع سلطة حارة.":"Authentic Taif-style saleeg: creamy milk rice topped with roasted chicken. The secret is using only cardamom and mastic, without extra spices, served with a spicy sauce.","المطبخ السعودي · أكلة تراثية · تكفي 6 أشخاص · تحضير نحو 15 دقيقة · طهي نحو 45 دقيقة":"Saudi cuisine · Traditional dish · Serves 6 · Prep: about 15 min · Cook: about 45 min","1400 جرام دجاجة كاملة":"1,400 g whole chicken","462 جرام أرز مصري":"462 g Egyptian rice","1440 مل مرق دجاج":"1,440 ml chicken stock","720 مل حليب كامل الدسم":"720 ml whole milk","150 جرام بصل":"150 g onion","2 جرام هيل صحيح":"2 g whole cardamom","0.3 جرام مستكة":"0.3 g mastic","ملح حسب الذوق":"Salt to taste","للدقوس: حبتا طماطم وفص ثوم وحفنة كزبرة وحفنة بقدونس وقرنا فلفل حار وعصرة ليمون ورشة ملح":"For the daqoos: 2 tomatoes, 1 garlic clove, a handful each of coriander and parsley, 2 hot peppers, a squeeze of lemon and a pinch of salt","اسلق الدجاجة في ماء مع ال150 جرام بصل والهيل والمستكة والملح حتى تنضج، وصفِّ المرق.":"Boil the chicken with the 150 g onion, cardamom, mastic and salt until cooked. Strain and reserve the stock.","اطبخ الأرز المصري في 1110 جرام من مرق الدجاج حتى يتشرب.":"Cook the Egyptian rice in 1,110 g chicken stock until absorbed.","أضف 720 جرام الحليب وقلّب على نار هادئة حتى يبقى القوام كريمياً ناعماً.":"Add 720 g milk and stir over low heat until creamy and smooth.","حمّر الدجاجة بالسمن البلدي حتى تاخد لوناً ذهبياً.":"Brown the chicken in traditional ghee until golden.","اخلط مقادير الدقوس، وقدّم السليق وفوقه الدجاج المحمّر و28 جرام السمن، وبجانبه الدقوس.":"Blend the daqoos ingredients. Serve the saleeg topped with the roasted chicken and 28 g ghee, with the daqoos on the side.","تكة الشيف: الأصل هيل ومستكة بس، من غير بهارات زيادة.":"Chef's tip: The traditional flavour comes from cardamom and mastic alone—no extra spices.","طريقة عمل تشيز كيك الكراميل المملح بالبيكان":"No-Bake Salted Caramel Pecan Cheesecake","طريقة عمل تشيز كيك الكراميل المملح بالبيكان ومن غير فرن، قوام كريمي وصوص كراميل يلمع، بالمقادير والخطوات.":"A no-bake salted caramel pecan cheesecake with a creamy filling and glossy caramel sauce, with clear ingredients and steps.","حلويات عالمية · من غير فرن · تحضير نحو 30 دقيقة · تبريد 6 ساعات · بدون طهي":"International dessert · No-bake · Prep: about 30 min · Chill: 6 hr · No cooking","قالب 22 سم.":"22 cm springform pan.","القاعدة":"Base","200 جرام بسكويت دايجستف مطحون":"200 g crushed digestive biscuits","80 جرام زبدة مذابة":"80 g melted butter","الحشوة":"Filling","500 جرام جبن كريمي كامل الدسم بحرارة الغرفة":"500 g full-fat cream cheese, at room temperature","120 جرام سكر بودرة":"120 g icing sugar","300 مل كريمة خفق باردة جداً":"300 ml very cold whipping cream","5 جرام فانيليا":"5 g vanilla","رشة ملح":"A pinch of salt","الكراميل المملح":"Salted caramel","200 جرام سكر":"200 g sugar","100 جرام زبدة":"100 g butter","120 مل كريمة":"120 ml cream","5 جرام ملح (أو 9 جرام ملح بحري)":"5 g salt (or 9 g sea salt)","فانيليا":"Vanilla","الوجه":"Topping","150 جرام بيكان محمص":"150 g toasted pecans","رشة ملح رقائق":"A pinch of flaky salt","اخلط البسكويت المطحون مع الزبدة المذابة، واضغطه في قاعدة القالب، وبرّده.":"Mix the crushed biscuits with the melted butter. Press into the base of the pan and chill.","اخفق الجبن الكريمي مع السكر البودرة والفانيليا ورشة الملح.":"Beat the cream cheese with the icing sugar, vanilla and a pinch of salt.","اخفق كريمة الخفق الباردة جداً، وقلّبها مع خليط الجبن.":"Whip the very cold cream, then gently fold it into the cream cheese mixture.","صب الحشوة فوق القاعدة، وبرّدها 6 ساعات على الأقل، ويفضل ليلة كاملة.":"Spread the filling over the base and chill for at least 6 hours, preferably overnight.","حضّر الكراميل المملح من السكر والزبدة والكريمة والملح والفانيليا، وسيبه يبقى دافئاً قليلاً.":"Make the salted caramel with the sugar, butter, cream, salt and vanilla. Let it cool until slightly warm.","صب نحو 150 جرام من الكراميل فوق السطح البارد، ووزّع البيكان المحمص ورشة ملح الرقائق.":"Pour about 150 g caramel over the chilled cheesecake. Scatter the toasted pecans and a pinch of flaky salt over the top.","تكة الشيف: الكريمة تكون باردة جداً، والتشيز كيك يتبرد 6 ساعات على الأقل ويفضل ليلة كاملة عشان القوام يمسك.":"Chef's tip: Keep the cream very cold, and chill the cheesecake for at least 6 hours—preferably overnight—so the filling sets properly.","طريقة عمل الشيش كباب":"Shish Kebab","طريقة عمل الشيش كباب بالمقادير بالجرام على كيلو لحم بقري: دهن ضأن وبهارات باربكيو وبابريكا مدخنة وماسالا باربكيو وتتبيلة كباب، يتبل ليلة كاملة ويتشوي على الفحم.":"Shish kebab for 1 kg of beef, with lamb fat, barbecue spices, smoked paprika and a pepper-onion-garlic kebab marinade. Marinate overnight and grill over charcoal.","مشويات · شيش كباب · كيلو لحم بقري · تتبيل ليلة كاملة · فحم · تحضير وتتبيل نحو 12 ساعة و15 دقيقة · طهي نحو 15 دقيقة":"Grilled dishes · Shish kebab · 1 kg beef · Overnight marinade · Charcoal · Prep and marinating: about 12 hr 15 min · Cook: about 15 min","1000 جرام لحم بقري":"1,000 g beef","دهن ضأن 200 جرام":"200 g lamb fat","ملح 10 جرام":"10 g salt","بهارات باربكيو 10 جرام":"10 g barbecue seasoning","بابريكا مدخنة 6 جرام":"6 g smoked paprika","ماسالا باربكيو 5 جرام":"5 g barbecue masala","فلفل أبيض 2 جرام":"2 g white pepper","فلفل أسود 1 جرام":"1 g black pepper","تتبيلة كباب 225 جرام (تفل بصل وفلفل أحمر حلو وفلفل أحمر حار وثوم، مفرومين ناعم ومتصفي منهم الماء)":"225 g kebab marinade pulp (finely minced onion, sweet red pepper, hot red pepper and garlic, drained of excess liquid)","جهّز تتبيلة الكباب: افرُم البصل والفلفل الأحمر الحلو والفلفل الأحمر الحار والثوم فرماً ناعماً، وصفّي منهم الماء، واستعمل التفل بس.":"Prepare the kebab marinade: finely mince the onion, sweet red pepper, hot red pepper and garlic. Drain off the liquid and use only the pulp.","اخلط اللحم البقري مع دهن الضأن وتتبيلة الكباب والملح وبهارات الباربكيو والبابريكا المدخنة وماسالا الباربكيو والفلفل الأبيض والفلفل الأسود حتى تتوزع التتبيلة كويس.":"Combine the beef with the lamb fat, kebab marinade, salt, barbecue seasoning, smoked paprika, barbecue masala, white pepper and black pepper until evenly mixed.","غطّي الخليط وسيبه يتبل ليلة كاملة في التلاجة.":"Cover and refrigerate overnight to marinate.","شكّل الكباب على الأسياخ ووزّعه بالتساوي عشان يستوي مع بعضه.":"Shape the kebab evenly around the skewers so it cooks uniformly.","اشوي الكباب على الفحم وقلّبه حتى يتحمّر من كل ناحية ويستوي.":"Grill over charcoal, turning until browned on all sides and cooked through.","ريّح الكباب دقائق بعد الشوي وبعدين قدّمه سخن.":"Rest for a few minutes after grilling, then serve hot.","تكة الشيف: دهن الضأن هو سر الطراوة واللمعة، والتتبيل ليلة كاملة بيخلي الطعم يدخل جوه اللحم. تتبيلة الكباب بالفلفل والبصل والثوم بتدي ريحة الشوي المعروفة، والفحم بيكمّل التحمير والطعم.":"Chef's tip: Lamb fat gives the kebab tenderness and a glossy finish. Overnight marinating lets the flavour penetrate, while the pepper, onion and garlic marinade and charcoal grilling create its classic aroma.","طريقة عمل الشيش طاووق":"Shish Tawook","طريقة عمل الشيش طاووق بالمقادير بالجرام على كيلو دجاج: تتبيلة زبادي وليمون ومعجون طماطم وبهارات شيش طاووق، أسياخ دجاج محمّرة وطرية زي المطاعم.":"Shish tawook for 1 kg of chicken, marinated in yogurt, lemon, tomato paste and shish tawook spices for tender, restaurant-style grilled skewers.","مطعم شامي · مشويات دجاج · 1 كيلو دجاج · تتبيلة ساعتين على الأقل · تحضير وتتبيل نحو 2 ساعة و15 دقيقة · طهي نحو 15 دقيقة":"Levantine cuisine · Grilled chicken · 1 kg chicken · Marinate for at least 2 hours · Prep and marinating: about 2 hr 15 min · Cook: about 15 min","عصير ليمون فريش 5 مل":"5 ml fresh lemon juice","معجون ثوم وزنجبيل 2.5 جرام":"2.5 g garlic-ginger paste","معجون طماطم 10 جرام":"10 g tomato paste","بهارات شيش طاووق 5 جرام":"5 g shish tawook seasoning","ملح 5 جرام":"5 g salt","فلفل أبيض 1 جرام":"1 g white pepper","أوريجانو 1 جرام":"1 g oregano","بابريكا مدخنة 1 جرام":"1 g smoked paprika","زيت 22 مل":"22 ml oil","اخلط الزبادي مع عصير الليمون ومعجون الثوم والزنجبيل ومعجون الطماطم والزيت في بولة كبيرة.":"In a large bowl, combine the yogurt, lemon juice, garlic-ginger paste, tomato paste and oil.","ضيف بهارات الشيش طاووق والملح والفلفل الأبيض والأوريجانو والبابريكا المدخنة وقلّب التتبيلة كويس.":"Add the shish tawook seasoning, salt, white pepper, oregano and smoked paprika. Mix well.","ضيف قطع الدجاج وقلّبها حتى تتغطى بالتتبيلة من كل ناحية، وغطّيها وسيبها في التلاجة ساعتين على الأقل ويفضل ليلة كاملة.":"Add the chicken and coat all over. Cover and refrigerate for at least 2 hours, preferably overnight.","سيّخ قطع الدجاج في أسياخ من غير ما تزحمها، عشان الحرارة توصل لكل قطعة وتتحمر صح.":"Thread the chicken onto skewers without crowding the pieces, so heat can reach each one and brown it properly.","اشوي الأسياخ على فحم أو جريل سخن مع التقليب حتى تتحمر من كل ناحية وتستوي وتبقى طرية من جوه.":"Grill over charcoal or on a hot grill, turning until browned on all sides and cooked through while remaining tender inside.","ريّح الشيش طاووق دقائق بعد الشوي وطلّعه على السفرة مع صوص الثوم والخبز.":"Rest for a few minutes after grilling, then serve with garlic sauce and bread.","تكة الشيف: الكيلو دجاج له 10 جرام ملح، وبهارات الشيش طاووق فيها ملح أصلاً، فاتقسمت 5 جرام بهارات و5 جرام ملح عشان الطعم يطلع مظبوط لا حادق ولا دلع. والزبادي والليمون بيطرّوا الدجاج، فكل ما التتبيلة قعدت أكتر كل ما الطراوة زادت.":"Chef's tip: Use 10 g salt per kilogram of chicken. Since the shish tawook seasoning already contains salt, the recipe splits it into 5 g seasoning and 5 g extra salt for balance. Yogurt and lemon tenderise the chicken; a longer marinade makes it more tender.","طريقة عمل سماش برجر البيت":"Homemade Smash Burger","طريقة عمل سماش برجر البيت: لحمة بدهون 20٪ تتسمش في مقلاة سخنة، وصوص بيتي يفرق في الطعم.":"Homemade smash burgers made with 20% fat beef, smashed on a hot pan and served with a flavourful homemade sauce.","أمريكي · وصفة مكتوبة بالمقادير · تحضير نحو 10 دقيقة · طهي نحو 10 دقيقة":"American cuisine · Written recipe · Prep: about 10 min · Cook: about 10 min","1000 جرام لحمة بدهون 20٪ مفرومة مرتين":"1,000 g beef with 20% fat, ground twice","شرائح جبن":"Cheese slices","خبز برجر وقليل زبدة لتحميصه":"Burger buns and a little butter, for toasting","40 جرام خس و100 جرام طماطم شرائح (اختياري)":"40 g lettuce and 100 g sliced tomato (optional)","75 جرام مايونيز":"75 g mayonnaise","30 جرام كاتشب":"30 g ketchup","30 جرام خيار مخلل مفروم":"30 g chopped pickles","رشة من كل من: البابريكا المدخنة، والثوم البودر، والبصل البودر":"A pinch each of smoked paprika, garlic powder and onion powder","اخلط مقادير الصوص كلها مع بعض وسيبها على جنب.":"Mix all the sauce ingredients together and set aside.","شكّل اللحمة كورات: 80 جراماً لقطعة واحدة، أو 40 جراماً لقطعتين دبل.":"Shape the beef into balls: 80 g for a single patty, or 40 g each for a double.","سمش الكورات في مقلاة مسخنة مسبقاً 3 دقائق، ثم اقلبها وحط فوقها شريحة جبن.":"Smash the balls onto a preheated pan and cook for 3 minutes. Flip and top each patty with a slice of cheese.","حمّص الخبز في المقلاة نفسها بقليل زبدة حتى يبقى ذهبي.":"Toast the buns in the same pan with a little butter until golden.","قدّم البرجر مع الصوص، والخس وشرائح الطماطم اختيارياً.":"Serve the burgers with the sauce, and lettuce and tomato slices if desired.","تكة الشيف: المقلاة المسخنة مسبقاً هي السر: السماش على سطح سخن جداً يعمل قشرة محمّرة بسرعة قبل ما اللحمة تنشف، ودهون 20٪ تخلي القطعة طرية من جوه.":"Chef's tip: A preheated pan is essential. Smashed onto a very hot surface, the beef quickly forms a browned crust before drying out; 20% fat keeps it juicy inside.","طريقة عمل صوص السماق بالمقادير بالجرام: مايونيز وسماق ولون أحمر، صوص كريمي وردي خفيف وحبات السماق ظاهرة فيه، للمشويات والشاورما والسندويتشات.":"A creamy, lightly pink sumac mayonnaise with visible sumac flecks, perfect for grilled dishes, shawarma and sandwiches.","مطعم عالمي · صوصات · نحو 252.5 جرام · تحضير وتتبيل نحو 5 دقيقة · بدون طهي":"International · Sauces · Makes about 252.5 g · Prep: about 5 min · No cooking","مايونيز 250 جرام":"250 g mayonnaise","سماق 2 جرام":"2 g sumac","لون أحمر 0.5 جرام":"0.5 g red food colouring","حط المايونيز في بولة نضيفة، وضيف السماق واللون الأحمر.":"Place the mayonnaise in a clean bowl and add the sumac and red food colouring.","قلّب كويس حتى اللون يبقى وردي خفيف ومتساوي، وحبات السماق تفضل باينة في الصوص.":"Stir until evenly pale pink, keeping the sumac flecks visible in the sauce.","تكة الشيف: قلّب السماق بالملعقة مش في الخلاط عشان حباته تفضل ظاهرة في الصوص، وضيف اللون الأحمر بالتدريج لحد ما توصل لوردي خفيف، وبرّد الصوص قبل ما يطلع عشان الطعم يركب والقوام يمسك.":"Chef's tip: Stir in the sumac by hand rather than blending, so its flecks remain visible. Add the red colouring gradually for a pale pink shade, then chill before serving.","طريقة عمل التلبينة النبوية بدقيق الشعير والحليب والعسل":"Prophetic Talbina with Barley, Milk and Honey","طريقة عمل التلبينة النبوية لشخصين بدقيق الشعير والحليب أو الماء والعسل، بمقادير واضحة وخطوات بسيطة في دقائق.":"A simple talbina for two, made with barley flour, milk or water, and honey, with clear quantities and easy steps.","أكلة تراثية · تكفي شخصين · تحضير نحو دقيقتين · طهي نحو 5 دقائق":"Traditional dish · Serves 2 · Prep: about 2 min · Cook: about 5 min","الأوقات تقريبية، والقوام ووقت التسوية يختلفان حسب نوع دقيق الشعير ودرجة النار.":"Times are approximate; texture and cooking time vary with the type of barley flour and heat level.","المكونات (تكفي شخصين)":"Ingredients (serves 2)","40 جرام دقيق شعير مطحون ناعماً":"40 g finely ground barley flour","350–500 مل حليب أو ماء حسب القوام":"350–500 ml milk or water, depending on the desired consistency","42 جرام عسل أو حسب الرغبة":"42 g honey, or to taste","اخلط دقيق الشعير مع الحليب أو الماء وهو بارد في حلة صغيرة، وقلّب حتى يذوب الدقيق من غير تكتلات.":"In a small saucepan, mix the barley flour with the cold milk or water, stirring until dissolved and lump-free.","ارفع الحلة على نار هادئة إلى متوسطة مع التقليب المستمر لمدة نحو 5 دقائق، حتى يثقل القوام ويصبح ناعماً.":"Cook over low to medium heat, stirring continuously for about 5 minutes, until thickened and smooth.","ارفع التلبينة من على النار، وأضف العسل حسب الرغبة، ثم قدّمها دافئة.":"Remove from the heat, add honey to taste and serve warm.","زوّد قليلاً من السائل إذا فضّلت قواماً أخف.":"Add a little more liquid if you prefer a thinner consistency.","ورد ذكر التلبينة في السنة النبوية؛ ففي صحيح البخاري وصحيح مسلم عن عائشة رضي الله عنها أنها كانت تقول إن التلبينة مُجِمَّةٌ لفؤاد المريض، تذهب ببعض الحزن.":"Talbina is mentioned in the Prophetic tradition. In Sahih al-Bukhari and Sahih Muslim, Aisha (may Allah be pleased with her) reported that talbina comforts the heart of the sick and relieves some grief.","تختلف كثافة التلبينة حسب كمية السائل؛ ابدأ بالحد الأقل وزوّده تدريجياً. والتحلية بالعسل حسب الرغبة.":"Talbina thickens according to the amount of liquid. Start with the lower amount and add more gradually. Sweeten with honey to taste."});
 Object.assign(translations,{"طريقة عمل كفتة لا تفك من السيخ":"Grilled Kofta That Stays on the Skewer","طريقة عمل كفتة لا تفك من السيخ بالمقادير المضبوطة: ليه الكفتة بتفك من السيخ وتقع على الفحم، وازاي تثبت.":"A reliable grilled kofta recipe with precise measurements, plus the key reasons kofta falls off the skewer and how to keep it firmly in place.","مشويات · وصفة مكتوبة بالمقادير · تحضير وتتبيل نحو 2 ساعة و30 دقيقة · طهي نحو 15 دقيقة":"Grilled dishes · Written recipe with measured ingredients · Prep and marinating: about 2 hr 30 min · Cook: about 15 min","1000 جرام لحمة":"1,000 g ground meat","200 جرام دهون":"200 g fat","300 جرام بصل":"300 g onion","300 جرام فلفل أحمر بارد":"300 g red bell pepper","15 جرام فلفل أحمر حار و15 جرام بقدونس مفروم ناعم (حسب الرغبة)":"15 g hot red pepper and 15 g finely chopped parsley (optional)","10 جرامات ملح":"10 g salt","10 جرامات بهارات كفتة":"10 g kofta spice blend","افرم الخضروات وصفّيها من الماء كويس.":"Finely chop the vegetables and drain them very well.","اخلطها مع اللحم والدهون والتوابل وادعك الخليط جيداً جداً حتى يتجانس.":"Combine the vegetables with the meat, fat and spices. Knead thoroughly until evenly mixed.","سيب الكفتة في الثلاجة 2–3 ساعات.":"Refrigerate the kofta mixture for 2–3 hours.","سيّخها واشوِها على نار متوسطة.":"Shape the mixture around skewers and grill over medium heat.","الكفتة بتفك من السيخ لأربع أسباب: زيادة الدهن أو البصل، عدم الدعك الجيد مع التتبيلة، عدم تصفية التتبيلة من مائها، والنار الضعيفة. صفّي، وادعك، وريّحها في الثلاجة، واشوِ على نار متوسطة.":"Kofta can fall off the skewer for four main reasons: too much fat or onion, insufficient kneading, excess moisture in the mixture, or a fire that is too low. Drain the vegetables, knead thoroughly, chill the mixture, and grill over medium heat.","طريقة عمل التلبينة النبوية بدقيق الشعير والحليب والعسل":"Prophetic Talbina with Barley Flour, Milk and Honey","أكلة تراثية · تكفي شخصين · تحضير نحو دقيقتين · طهي نحو 5 دقائق":"Traditional dish · Serves 2 · Prep: about 2 min · Cook: about 5 min","الأوقات تقريبية، والقوام ووقت التسوية يختلفان حسب نوع دقيق الشعير ودرجة النار.":"Times are approximate. Texture and cooking time vary with the type of barley flour and heat level.","تنزل 20 ديسمبر 2026":"Published December 20, 2026","طريقة عمل التلبينة النبوية لشخصين بدقيق الشعير والحليب أو الماء والعسل، بمقادير واضحة وخطوات بسيطة في دقائق.":"A simple two-serving Prophetic talbina made with finely ground barley flour, milk or water, and honey, ready in minutes.","المكونات (تكفي شخصين)":"Ingredients (serves 2)","40 جرام دقيق شعير مطحون ناعماً":"40 g finely ground barley flour","350–500 مل حليب أو ماء حسب القوام":"350–500 ml milk or water, depending on the desired consistency","42 جرام عسل أو حسب الرغبة":"42 g honey, or to taste","اخلط دقيق الشعير مع الحليب أو الماء وهو بارد في حلة صغيرة، وقلّب حتى يذوب الدقيق من غير تكتلات.":"In a small saucepan, whisk the barley flour into the cold milk or water until fully dissolved and lump-free.","ارفع الحلة على نار هادئة إلى متوسطة مع التقليب المستمر لمدة نحو 5 دقائق، حتى يثقل القوام ويصبح ناعماً.":"Place the pan over low to medium heat. Stir continuously for about 5 minutes, until the mixture thickens and becomes smooth.","ارفع التلبينة من على النار، وأضف العسل حسب الرغبة، ثم قدّمها دافئة. زوّد قليلاً من السائل إذا فضّلت قواماً أخف.":"Remove the talbina from the heat, stir in honey to taste, and serve warm. Add a little more liquid if you prefer a thinner consistency.","ورد ذكر التلبينة في السنة النبوية؛ ففي صحيح البخاري وصحيح مسلم عن عائشة رضي الله عنها أنها كانت تقول إن التلبينة مُجِمَّةٌ لفؤاد المريض، تذهب ببعض الحزن. تختلف كثافة التلبينة حسب كمية السائل؛ ابدأ بالحد الأقل وزوّده تدريجياً. والتحلية بالعسل حسب الرغبة.":"Talbina is mentioned in the Prophetic tradition. In Sahih al-Bukhari and Sahih Muslim, Aisha (may Allah be pleased with her) reported that talbina comforts the heart of the sick and relieves some grief. Its thickness depends on the amount of liquid, so start with the lower amount and add more gradually. Sweeten with honey to taste.","طريقة عمل أجنحة البافلو الحارة المقرمشة":"Crispy Spicy Buffalo Wings","المطبخ الأمريكي · حارة · تحضير نحو 15 دقيقة · طهي نحو 20 دقيقة":"American cuisine · Spicy · Prep: about 15 min · Cook: about 20 min","تنزل 21 ديسمبر 2026":"Published December 21, 2026","طريقة عمل أجنحة البافلو الحارة المقرمشة بصوص أحمر لامع، زي المطاعم الأمريكية، بالمقادير والخطوات.":"Crispy American-style Buffalo wings coated in a glossy red hot sauce, with clear ingredients and steps.","يكفي 4 أشخاص.":"Serves 4 people.","الأجنحة":"The wings","1000 جرام أجنحة دجاج مفصولة":"1,000 g separated chicken wings","ملح وفلفل أسود وبابريكا وثوم بودرة":"Salt, black pepper, paprika and garlic powder","نحو 60 جرام دقيق لطبقة خفيفة":"About 60 g flour, for a light coating","زيت للقلي (كمية كافية)":"Oil for deep-frying (as needed)","الصوص":"The sauce","120 جرام صوص حار كايين":"120 g cayenne hot sauce","56 جرام  زبدة غير مملحة":"56 g unsalted butter","5 جرام خل أبيض":"5 g white vinegar","1 جرام ثوم بودرة":"1 g garlic powder","للتقديم":"To serve","عيدان كرفس":"Celery sticks","صوص رانش":"Ranch dressing","تبّل الأجنحة بالملح والفلفل الأسود والبابريكا والثوم البودرة، وغلّفها بطبقة خفيفة من الدقيق.":"Season the wings with salt, black pepper, paprika and garlic powder, then coat lightly with flour.","اقلي الأجنحة في زيت ساخن على 190 درجة لحد ما تبقى ذهبية ومقرمشة.":"Fry the wings in hot oil at 190°C until golden and crisp.","على نار هادئة ذوّب الزبدة، واخلط معها الصوص الحار والخل الأبيض والثوم البودرة من غير ما يغلي.":"Melt the butter over low heat. Stir in the hot sauce, white vinegar and garlic powder without bringing it to a boil.","قلّب الأجنحة وهي ساخنة في الصوص لحد ما تتغطى وتلمع.":"Toss the hot wings in the sauce until evenly coated and glossy.","قدّمها على طول مع عيدان الكرفس وصوص الرانش.":"Serve immediately with celery sticks and ranch dressing.","تكة الشيف: الصوص ما يغليش عشان ما ينفصلش، والأجنحة تتقلب فيه وهي ساخنة.":"Chef's tip: Do not boil the sauce, or it may split. Toss the wings in it while they are hot.","طريقة عمل صوص ثوم باربكيو":"Smoky BBQ Garlic Sauce","مطبخ عالمي · صوصات · نحو 482 جرام · تحضير نحو 5 دقيقة · طهي نحو 10 دقيقة":"International cuisine · Sauces · Makes about 482 g · Prep: about 5 min · Cook: about 10 min","طريقة عمل صوص ثوم باربكيو المدخن بالمقادير بالجرام: صوص حلو وحامض وصوص سموكي وكاتشب وعسل وثوم فريش، لمعة وطعم متوازن للمشويات والبرجر والدجاج.":"A smoky BBQ garlic sauce made with sweet-and-sour sauce, smoky sauce, ketchup, honey and fresh garlic. Glossy and balanced for grilled foods, burgers and chicken.","صوص حلو وحامض 160 مل":"160 ml sweet-and-sour sauce","كاتشب 50 مل":"50 ml ketchup","صوص سموكي 130 مل":"130 ml smoky sauce","خردل أصفر 12 مل":"12 ml yellow mustard","عسل 30 جرام":"30 g honey","فلفل أسود 1 جرام":"1 g black pepper","صوص سريراتشا 15 مل":"15 ml sriracha sauce","خل أبيض 25 مل":"25 ml white vinegar","زنجبيل بودرة 1 جرام":"1 g ground ginger","بصل فريش 10 جرام":"10 g fresh onion","ثوم فريش 8 جرام":"8 g fresh garlic","زبدة 15 جرام":"15 g butter","سيّح الزبدة في طاسة على نار هادية، وشوّح البصل الفريش حتى يدبل ويبقى شفافاً من غير ما يتحمر.":"Melt the butter in a pan over low heat. Sauté the fresh onion until softened and translucent, without browning.","ضيف الثوم الفريش وقلّب نص دقيقة حتى تطلع ريحته من غير ما يغمق.":"Add the fresh garlic and stir for 30 seconds, until fragrant but not browned.","ضيف الصوص الحلو والحامض والكاتشب والصوص السموكي وقلّب حتى يتجانسوا.":"Add the sweet-and-sour sauce, ketchup and smoky sauce. Stir until combined.","ضيف الخردل الأصفر والعسل وصوص السريراتشا والخل الأبيض وقلّب كويس.":"Add the yellow mustard, honey, sriracha and white vinegar. Mix well.","ضيف الفلفل الأسود والزنجبيل البودرة، وسيب الصوص يغلي على الهادي دقايق مع التقليب حتى يتقل شوية ويلمع.":"Add the black pepper and ground ginger. Simmer gently for a few minutes, stirring, until slightly thickened and glossy.","اضرب الصوص في الخلاط حتى يبقى ناعماً تماماً، وبعدين برّده قبل التقديم عشان الطعم يركب والقوام يظبط.":"Blend until completely smooth, then chill before serving so the flavours meld and the texture settles.","تكة الشيف: الثوم والبصل يتشوحوا على الهادي من غير تحمير عشان ما يمرروش، والغليان الهادي بيخلي الحلو والحامض والمدخن يركبوا على بعض، والصوص بيظبط أكتر بعد ما يبرد.":"Chef's tip: Gently sauté the onion and garlic without browning to avoid bitterness. A gentle simmer brings the sweet, sour and smoky flavours together; the sauce thickens further as it cools.","طريقة عمل صوص الجبنة":"Cheddar Cheese Sauce","مطبخ عالمي · صوصات · نحو 250 جرام · تحضير وتتبيل نحو 5 دقيقة · بدون طهي":"International cuisine · Sauces · Makes about 250 g · Prep: about 5 min · No cooking","طريقة عمل صوص الجبنة بالمقادير بالجرام: صوص جبنة شيدر ومايونيز، صوص ذهبي كريمي يمط للبرجر والبطاطس المقلية والسندويتشات.":"A creamy, golden cheddar and mayonnaise sauce with a stretchy texture, perfect for burgers, fries and sandwiches.","صوص جبنة شيدر 50 جرام":"50 g cheddar cheese sauce","مايونيز 200 جرام":"200 g mayonnaise","حط المايونيز في بولة نضيفة، وضيف صوص جبنة الشيدر.":"Place the mayonnaise in a clean bowl and add the cheddar cheese sauce.","قلّب كويس حتى اللون يبقى ذهبي متساوي والقوام كريمي ناعم.":"Stir until evenly golden and creamy smooth.","غطّي الصوص وبرّده في التلاجة قبل ما يطلع على السفرة عشان الطعم يركب والقوام يمسك.":"Cover and refrigerate before serving so the flavours meld and the texture firms up.","تكة الشيف: قلّب صوص الشيدر مع المايونيز على البارد بالملعقة حتى يبقى اللون ذهبي متساوي، ولو عايزه أخف زوّد مايونيز سنة، وبرّده قبل ما يطلع عشان القوام يمسك ويمط مع البرجر والبطاطس.":"Chef's tip: Stir the cheddar sauce into the mayonnaise while cold until evenly golden. Add a little more mayonnaise for a looser texture, then chill so it sets while staying stretchy.","طريقة عمل صوص مايونيز كزبرة ونعناع":"Coriander and Mint Mayonnaise Sauce","مطبخ عالمي · صوصات · نحو 340 جرام · تحضير نحو 10 دقيقة · بدون طهي":"International cuisine · Sauces · Makes about 340 g · Prep: about 10 min · No cooking","طريقة عمل صوص مايونيز كزبرة ونعناع بالمقادير بالجرام: مايونيز وكزبرة خضراء ونعناع أخضر وفلفل أخضر حار وليمون فريش، صوص أخضر كريمي منعش للمشويات والشاورما والسندويتشات.":"A fresh, creamy green mayonnaise sauce with coriander, mint, green chilli and lemon. Great with grilled foods, shawarma and sandwiches.","مايونيز 250 جرام":"250 g mayonnaise","كزبرة خضراء 15 جرام":"15 g fresh coriander","نعناع أخضر 7 جرام":"7 g fresh mint","فلفل أخضر حار 5 جرام":"5 g green chilli","عصير ليمون فريش 10 مل":"10 ml fresh lemon juice","ملح 1 جرام":"1 g salt","ماء 50 مل":"50 ml water","حط الكزبرة الخضراء والنعناع الأخضر والفلفل الأخضر الحار والليمون الفريش والماء في الخلاط، واضرب حتى يبقى الخليط ناعماً ولونه أخضر واضح.":"Blend the fresh coriander, mint, green chilli, lemon juice and water until smooth and vividly green.","ضيف المايونيز والملح واضرب ضربات قصيرة حتى يتجانس الصوص من غير ما يسخن أو يفصل.":"Add the mayonnaise and salt. Pulse briefly until combined, without warming or splitting the sauce.","حط الصوص في علبة نضيفة وبرّده في التلاجة قبل التقديم عشان الطعم يركب والقوام يمسك.":"Transfer to a clean container and refrigerate before serving so the flavours meld and the texture firms up.","تكة الشيف: الكزبرة والنعناع يكونوا فريش ومتصفيين كويس من ماء الغسيل عشان اللون يفضل أخضر والصوص ما يخفش، وضيف الماء بالتدريج واضرب المايونيز ضربات قصيرة عشان القوام يفضل كريمي وما يفصلش.":"Chef's tip: Use fresh coriander and mint, well drained after washing, to keep the sauce green and thick. Add the water gradually and pulse the mayonnaise briefly so it stays creamy and does not split.","طريقة عمل صوص المانجو":"Sweet and Spicy Mango Sauce","مطبخ عالمي · صوصات · نحو 630 جرام · تحضير نحو 10 دقيقة · طهي نحو 10 دقيقة":"International cuisine · Sauces · Makes about 630 g · Prep: about 10 min · Cook: about 10 min","طريقة عمل صوص المانجو الحلو والحار بالمقادير بالجرام: مانجو فريش وفلفل أحمر وخل تفاح وكاري، قوام لامع وطعم متوازن للمشويات والدجاج المقرمش.":"A glossy sweet-and-spicy mango sauce with fresh mango, red pepper, apple cider vinegar and curry. A balanced match for grilled foods and crispy chicken.","دقيق ذرة (نشا ذرة) 15 جرام":"15 g cornstarch","ماء 60 مل":"60 ml water","زيت زيتون 33 مل":"33 ml olive oil","بصل فريش 100 جرام":"100 g fresh onion","ثوم فريش 15 جرام":"15 g fresh garlic","فلفل أحمر فريش 50 جرام":"50 g fresh red pepper","مانجو فريش 200 جرام":"200 g fresh mango","كاري بودرة 2 جرام":"2 g curry powder","بابريكا مدخنة 2 جرام":"2 g smoked paprika","خل تفاح 45 مل":"45 ml apple cider vinegar","ملح 2 جرام":"2 g salt","سكر 10 جرام":"10 g sugar","مكعبات ثلج 100 جرام":"100 g ice cubes","فلفل حار بودرة 1 جرام":"1 g chilli powder","دوّب دقيق الذرة (نشا الذرة) في الماء على البارد وسيبه على جنب.":"Dissolve the cornstarch in the cold water and set aside.","سخّن زيت الزيتون في طاسة على نار هادية، وشوّح البصل الفريش حتى يدبل ويبقى شفافاً من غير ما يتحمر.":"Heat the olive oil in a pan over low heat. Sauté the fresh onion until softened and translucent, without browning.","ضيف الثوم الفريش والفلفل الأحمر الفريش وقلّب دقيقة حتى تطلع ريحتهم.":"Add the fresh garlic and red pepper. Stir for 1 minute until fragrant.","ضيف المانجو الفريش والكاري البودرة والبابريكا المدخنة والفلفل الحار البودرة، وقلّب حتى المانجو تطرى.":"Add the fresh mango, curry powder, smoked paprika and chilli powder. Cook until the mango softens.","ضيف خل التفاح والسكر والملح، وسيب الخليط يغلي على الهادي دقايق حتى النكهات تتجانس.":"Add the apple cider vinegar, sugar and salt. Simmer gently for a few minutes until the flavours combine.","اضرب الخليط في الخلاط حتى يبقى ناعماً، ورجّعه على النار.":"Blend the mixture until smooth, then return it to the pan.","نزّل خليط النشا بالتدريج مع التقليب المستمر حتى الصوص يتقل ويلمع.":"Gradually stir in the cornstarch mixture, stirring continuously until the sauce thickens and turns glossy.","ارفع الصوص من على النار وضيف مكعبات الثلج وقلّب حتى تدوب، عشان اللون يفضل زاهياً والقوام يظبط، وبعدين برّده قبل التقديم.":"Remove the sauce from the heat. Add the ice cubes and stir until melted to help preserve the bright colour and set the texture. Chill before serving.","تكة الشيف: النشا يتدوب في ماء بارد الأول وينزل بالتدريج مع التقليب عشان ما يكلكعش، ومكعبات الثلج في الآخر بتوقف التسوية وبتحافظ على لون المانجو الزاهي وطعمها الفريش.":"Chef's tip: Dissolve the cornstarch in cold water first and add it gradually while stirring to prevent lumps. The ice at the end stops the cooking and helps preserve the mango's bright colour and fresh flavour.","طريقة عمل صوص السماق":"Sumac Mayonnaise Sauce","مطبخ عالمي · صوصات · نحو 252.5 جرام · تحضير وتتبيل نحو 5 دقيقة · بدون طهي":"International cuisine · Sauces · Makes about 252.5 g · Prep: about 5 min · No cooking","طريقة عمل صوص السماق بالمقادير بالجرام: مايونيز وسماق ولون أحمر، صوص كريمي وردي خفيف وحبات السماق ظاهرة فيه، للمشويات والشاورما والسندويتشات.":"A light pink, creamy sumac mayonnaise with visible sumac flecks, ideal for grilled foods, shawarma and sandwiches.","سماق 2 جرام":"2 g sumac","لون أحمر 0.5 جرام":"0.5 g red food colouring","حط المايونيز في بولة نضيفة، وضيف السماق واللون الأحمر.":"Place the mayonnaise in a clean bowl and add the sumac and red food colouring.","قلّب كويس حتى اللون يبقى وردي خفيف ومتساوي، وحبات السماق تفضل باينة في الصوص.":"Stir until evenly pale pink, keeping the sumac flecks visible throughout the sauce.","تكة الشيف: قلّب السماق بالملعقة مش في الخلاط عشان حباته تفضل ظاهرة في الصوص، وضيف اللون الأحمر بالتدريج لحد ما توصل لوردي خفيف، وبرّد الصوص قبل ما يطلع عشان الطعم يركب والقوام يمسك.":"Chef's tip: Stir in the sumac by hand rather than blending so its flecks remain visible. Add the red colouring gradually for a pale pink shade, then chill before serving.","طريقة عمل صوص الثوم الكريمي زي المطاعم بالمقادير بالجرام: ثوم فريش ومايونيز وزبادي وليمون، قوام ناعم وطعم ثابت كل مرة، للشاورما والمشويات.":"A creamy, restaurant-style garlic sauce made with fresh garlic, mayonnaise, yoghurt and lemon. It has a smooth texture and a consistent flavour, perfect with shawarma and grilled dishes.",
  "وصفات دجاج":"Chicken Recipes",
  "12 وصفة دجاج مكتوبة بالمقادير والخطوات من وصفة وتكة: أطباق سعودية وعربية، مشويات، دجاج مقرمش، برياني ومقلوبة ووصفات يومية.":"12 chicken recipes with clear ingredients and step-by-step instructions, from Saudi and Arabic dishes to grilled chicken, crispy chicken, biryani and maqluba.",
  "السليق الطائفي":"Taif-Style Saleeg",
  "البسطيلة المغربية":"Moroccan Pastilla",
  "الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Ghee",
  "برياني الدجاج":"Chicken Biryani",
  "أجنحة البافلو":"Buffalo Wings",
  "المقلوبة الملكية":"Royal Chicken Maqluba",
  "كاساديا الدجاج المكسيكية":"Mexican Chicken Quesadilla",
  "الدجاج المشوي بالزبادي والثوم والليمون":"Garlic-Lemon Yogurt Grilled Chicken",
  "دجاج بروست مقرمش منزلي":"Homemade Crispy Broast-Style Chicken",
  "برجر الدجاج المشوي الاقتصادي":"Budget Grilled Chicken Burger",
  "البرجر الكرسبي":"Crispy Chicken Burger",
  "مكرونة بصوص السبانخ بالدجاج":"Chicken Pasta with Spinach Sauce",
  "مطبخ سعودي · أكلة تراثية":"Saudi Cuisine · Traditional Dish",
  "مطبخ مغربي · حلو ومالح":"Moroccan Cuisine · Sweet and Savoury",
  "مطبخ هندي · أرز ودجاج":"Indian Cuisine · Rice and Chicken",
  "مطبخ أمريكي · حارة":"American Cuisine · Spicy",
  "مطبخ شامي · أرز ودجاج":"Levantine Cuisine · Rice and Chicken",
  "مطبخ مكسيكي · سريعة":"Mexican Cuisine · Quick",
  "مشويات · دجاج":"Grilled · Chicken",
  "دجاج مقرمش · قلي عميق":"Crispy Chicken · Deep-Fried",
  "وصفة مكتوبة · اقتصادي":"Written Recipe · Budget-Friendly",
  "وصفة مكتوبة · مقرمش":"Written Recipe · Crispy",
  "وصفة مكتوبة · صوص أخضر":"Written Recipe · Green Sauce",
  "جلد ذهبي ولحم طري بتتبيلة الزبادي والثوم والليمون، على الفحم أو في الفرن.":"Golden skin and tender meat with a yoghurt, garlic and lemon marinade, cooked over charcoal or in the oven.",
  "قطع دجاج بتتبيلة اللبن والثوم وطبقة دقيق ونشا ذهبية ومقرمشة.":"Chicken pieces marinated in buttermilk and garlic, coated in a golden, crispy flour-and-cornstarch crust.",
  "صدرا دجاج يعملوا 8 شرائح، بتتبيلة طحينة وزبادي وصوص خفيف.":"Two chicken breasts make eight patties, seasoned with tahini, yoghurt and a light sauce.",
  "غلاف مقرمش ما يفكش بعد القلي، وكولسلو بيتي، وترتيب طبقات مضبوط.":"A crispy coating that stays on after frying, homemade coleslaw and well-balanced layers.",
  "صوص سبانخ كريمي أخضر زاهي مع قطع الدجاج، والمكرونة تتقلب فيه.":"A vivid green, creamy spinach sauce with chicken pieces, tossed through pasta.",
  "الوصفة مكتوبة":"Full Recipe",
  "▶ شاهد الفيديو":"▶ Watch Video",
  "▶ شاهد على إنستجرام":"▶ Watch on Instagram",
  "الفيديو قريباً":"Video Coming Soon",
  "تنزل 21 ديسمبر 2026":"Coming December 21, 2026",
  "تنزل 23 ديسمبر 2026":"Coming December 23, 2026",
  "تنزل 24 ديسمبر 2026":"Coming December 24, 2026",
  "وصفة جديدة كل يوم، اشترك عشان توصلك":"A new recipe every day — subscribe to get it",
  "تابع وصفة وتكة على كل المنصات":"Follow Wasfa w Takka on all platforms",
  "شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube",
  "شاهد أحدث وصفة: الكبة باللبن":"Watch the latest recipe: Kibbeh bil Laban",
  "اشترك في يوتيوب":"Subscribe on YouTube",
  "صلوا على النبي ﷺ":"Peace and blessings be upon the Prophet ﷺ",
  "للتواصل مع البراند، تابعنا عبر منصات «وصفة وتكة» الرسمية في الروابط اللي فوق، وانضم لقناة تيليجرام.":"To contact the brand, follow Wasfa w Takka on the official platforms linked above and join our Telegram channel.",
  "من نحن":"About Us",
  "تواصل معنا":"Contact Us",
  "سياسة الخصوصية":"Privacy Policy",
  "شوربات شتوية":"Winter Soups",
  "عشاء سريع":"Quick Dinner",
  "وصفات اقتصادية":"Budget Recipes",
  "← كل الوصفات":"← All Recipes",
  "المشويات":"Grill Recipes",
  "5 وصفات مشويات بالمقادير بالجرام: شيش طاووق، والدجاج الشواية، والدجاج المشوي بالزبادي، والتندوري، والشيش كباب، مع تتبيلات واضحة وخطوات للشوي في البيت.":"Five grilled recipes with ingredients in grams: shish tawook, rotisserie chicken, yoghurt-marinated grilled chicken, tandoori and shish kebab, with clear marinades and home-grilling steps.",
  "فيديو جديد كل يوم · وصفات مكتوبة بالمقادير · تابعنا على 9 منصات":"A new video every day · Recipes with measured ingredients · Follow us on 9 platforms",
  "الشيش طاووق":"Shish Tawook",
  "الدجاج الشواية":"Rotisserie-Style Chicken",
  "الدجاج التندوري":"Chicken Tandoori",
  "الشيش كباب":"Shish Kebab",
  "أسياخ دجاج متبلة بالزبادي والليمون وبهارات الشيش طاووق بالمقادير بالجرام على كيلو دجاج.":"Chicken skewers marinated in yoghurt, lemon and shish tawook spices, with gram measurements for 1 kg of chicken.",
  "دجاج شواية متبل ليلة كاملة بعصير البرتقال والليمون الفريش وبهارات الشواية بالمقادير بالجرام على 2 كيلو دجاج.":"Rotisserie-style chicken marinated overnight with fresh orange and lemon juice and grill spices, measured for 2 kg of chicken.",
  "دجاج تندوري متبل ليلة كاملة بالزبادي وتندوري ماسالا وتيكا ماسالا بالمقادير بالجرام على كيلو دجاج.":"Chicken marinated overnight in yoghurt, tandoori masala and tikka masala, measured for 1 kg of chicken.",
  "شيش كباب متبل ليلة كاملة بدهن الضأن وبهارات الباربكيو وتتبيلة الكباب بالمقادير بالجرام على كيلو لحم بقري.":"Shish kebab marinated overnight with lamb fat, barbecue spices and kebab seasoning, measured for 1 kg of beef.",
  "دجاج متبل بالزبادي والثوم والليمون والبهارات، مع خيار الفحم أو الفرن.":"Chicken marinated in yoghurt, garlic, lemon and spices, with charcoal or oven cooking options.",
  "مطبخ شامي · مشويات دجاج":"Levantine Cuisine · Grilled Chicken",
  "مشويات · دجاج شواية":"Grilled · Rotisserie Chicken",
  "مشويات · دجاج تندوري":"Grilled · Tandoori Chicken",
  "مشويات · شيش كباب":"Grilled · Shish Kebab",
  "▶ شاهد أحدث وصفة: الكبة باللبن":"▶ Watch the latest recipe: Kibbeh bil Laban",
  "قناة تيليجرام":"Telegram Channel",
  "قناة واتساب":"WhatsApp Channel",
  "يوتيوب":"YouTube",
  "تيك توك":"TikTok",
  "إنستجرام":"Instagram",
  "فيسبوك":"Facebook"

 ,
  "وصفات دجاج | وصفة وتكة":"Chicken Recipes | Wasfa w Takka",
  "المشويات | وصفة وتكة":"Grill Recipes | Wasfa w Takka",
  "12 وصفة دجاج مكتوبة بالمقادير والخطوات من وصفة وتكة: أطباق سعودية وعربية، مشويات، دجاج مقرمش، برياني ومقلوبة ووصفات يومية.":"12 chicken recipes with clear ingredients and step-by-step instructions, from Saudi and Arabic dishes to grilled chicken, crispy chicken, biryani, maqluba and everyday meals.",
  "5 وصفات مشويات بالمقادير بالجرام: شيش طاووق، والدجاج الشواية، والدجاج المشوي بالزبادي، والتندوري، والشيش كباب، مع تتبيلات واضحة وخطوات للشوي في البيت.":"Five grilled recipes with ingredients in grams: shish tawook, rotisserie chicken, yoghurt-marinated grilled chicken, tandoori and shish kebab, with clear marinades and home-grilling steps.",
  "السليق الطائفي":"Taif-Style Saleeg",
  "البسطيلة المغربية":"Moroccan Pastilla",
  "الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Ghee",
  "أجنحة البافلو":"Buffalo Wings",
  "المقلوبة الملكية":"Royal Chicken Maqluba",
  "كاساديا الدجاج المكسيكية":"Mexican Chicken Quesadilla",
  "الدجاج المشوي بالزبادي والثوم والليمون":"Garlic-Lemon Yogurt Grilled Chicken",
  "دجاج بروست مقرمش منزلي":"Homemade Crispy Broast-Style Chicken",
  "برجر الدجاج المشوي الاقتصادي":"Budget Grilled Chicken Burger",
  "البرجر الكرسبي":"Crispy Chicken Burger",
  "مكرونة بصوص السبانخ بالدجاج":"Chicken Pasta with Spinach Sauce",
  "مطبخ سعودي · أكلة تراثية":"Saudi Cuisine · Traditional Dish",
  "مطبخ مغربي · حلو ومالح":"Moroccan Cuisine · Sweet and Savoury",
  "مطبخ هندي · أرز ودجاج":"Indian Cuisine · Rice and Chicken",
  "مطبخ أمريكي · حارة":"American Cuisine · Spicy",
  "مطبخ شامي · أرز ودجاج":"Levantine Cuisine · Rice and Chicken",
  "مطبخ مكسيكي · سريعة":"Mexican Cuisine · Quick",
  "مشويات · دجاج":"Grilled · Chicken",
  "دجاج مقرمش · قلي عميق":"Crispy Chicken · Deep-Fried",
  "وصفة مكتوبة · اقتصادي":"Written Recipe · Budget-Friendly",
  "وصفة مكتوبة · مقرمش":"Written Recipe · Crispy",
  "وصفة مكتوبة · صوص أخضر":"Written Recipe · Green Sauce",
  "جلد ذهبي ولحم طري بتتبيلة الزبادي والثوم والليمون، على الفحم أو في الفرن.":"Golden skin and tender meat with a yoghurt, garlic and lemon marinade, cooked over charcoal or in the oven.",
  "قطع دجاج بتتبيلة اللبن والثوم وطبقة دقيق ونشا ذهبية ومقرمشة.":"Chicken pieces marinated in buttermilk and garlic, coated in a golden, crispy flour-and-cornstarch crust.",
  "صدرا دجاج يعملوا 8 شرائح، بتتبيلة طحينة وزبادي وصوص خفيف.":"Two chicken breasts make eight patties, seasoned with tahini, yoghurt and a light sauce.",
  "غلاف مقرمش ما يفكش بعد القلي، وكولسلو بيتي، وترتيب طبقات مضبوط.":"A crispy coating that stays on after frying, homemade coleslaw and well-balanced layers.",
  "صوص سبانخ كريمي أخضر زاهي مع قطع الدجاج، والمكرونة تتقلب فيه.":"A vivid green, creamy spinach sauce with chicken pieces, tossed through pasta.",
  "الوصفة مكتوبة":"Full Recipe",
  "▶ شاهد الفيديو":"▶ Watch Video",
  "▶ شاهد على إنستجرام":"▶ Watch on Instagram",
  "الفيديو قريباً":"Video Coming Soon",
  "تنزل 21 ديسمبر 2026":"Coming December 21, 2026",
  "تنزل 23 ديسمبر 2026":"Coming December 23, 2026",
  "تنزل 24 ديسمبر 2026":"Coming December 24, 2026",
  "وصفة جديدة كل يوم، اشترك عشان توصلك":"A new recipe every day — subscribe to get it",
  "تابع وصفة وتكة على كل المنصات":"Follow Wasfa w Takka on all platforms",
  "شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube",
  "شاهد أحدث وصفة: الكبة باللبن":"Watch the latest recipe: Kibbeh bil Laban",
  "اشترك في يوتيوب":"Subscribe on YouTube",
  "صلوا على النبي ﷺ":"Peace and blessings be upon the Prophet ﷺ",
  "للتواصل مع البراند، تابعنا عبر منصات «وصفة وتكة» الرسمية في الروابط اللي فوق، وانضم لقناة تيليجرام.":"To contact the brand, follow Wasfa w Takka on the official platforms linked above and join our Telegram channel.",
  "من نحن":"About Us",
  "تواصل معنا":"Contact Us",
  "سياسة الخصوصية":"Privacy Policy",
  "شوربات شتوية":"Winter Soups",
  "عشاء سريع":"Quick Dinner",
  "وصفات اقتصادية":"Budget Recipes",
  "← كل الوصفات":"← All Recipes",
  "المشويات":"Grill Recipes",
  "الشيش طاووق":"Shish Tawook",
  "الدجاج الشواية":"Rotisserie-Style Chicken",
  "الدجاج التندوري":"Chicken Tandoori",
  "الشيش كباب":"Shish Kebab",
  "أسياخ دجاج متبلة بالزبادي والليمون وبهارات الشيش طاووق بالمقادير بالجرام على كيلو دجاج.":"Chicken skewers marinated in yoghurt, lemon and shish tawook spices, with gram measurements for 1 kg of chicken.",
  "دجاج شواية متبل ليلة كاملة بعصير البرتقال والليمون الفريش وبهارات الشواية بالمقادير بالجرام على 2 كيلو دجاج.":"Rotisserie-style chicken marinated overnight with fresh orange and lemon juice and grill spices, measured for 2 kg of chicken.",
  "دجاج تندوري متبل ليلة كاملة بالزبادي وتندوري ماسالا وتيكا ماسالا بالمقادير بالجرام على كيلو دجاج.":"Chicken marinated overnight in yoghurt, tandoori masala and tikka masala, measured for 1 kg of chicken.",
  "شيش كباب متبل ليلة كاملة بدهن الضأن وبهارات الباربكيو وتتبيلة الكباب بالمقادير بالجرام على كيلو لحم بقري.":"Shish kebab marinated overnight with lamb fat, barbecue spices and kebab seasoning, measured for 1 kg of beef.",
  "دجاج متبل بالزبادي والثوم والليمون والبهارات، مع خيار الفحم أو الفرن.":"Chicken marinated in yoghurt, garlic, lemon and spices, with charcoal or oven cooking options.",
  "مطبخ شامي · مشويات دجاج":"Levantine Cuisine · Grilled Chicken",
  "مشويات · دجاج شواية":"Grilled · Rotisserie Chicken",
  "مشويات · دجاج تندوري":"Grilled · Tandoori Chicken",
  "مشويات · شيش كباب":"Grilled · Shish Kebab",
  "▶ شاهد أحدث وصفة: الكبة باللبن":"▶ Watch the latest recipe: Kibbeh bil Laban",
  "قناة تيليجرام":"Telegram Channel",
  "قناة واتساب":"WhatsApp Channel",
  "يوتيوب":"YouTube",
  "تيك توك":"TikTok",
  "إنستجرام":"Instagram",
  "فيسبوك":"Facebook",
  "السليق الطائفي":"Taif-style Saleeg",
  "البسطيلة المغربية":"Moroccan Pastilla",
  "الجريش النجدي بالدجاج والمسمنة":"Najdi Jareesh with Chicken and Ghee",
  "برياني الدجاج":"Chicken Biryani",
  "كاساديا الدجاج المكسيكية":"Mexican Chicken Quesadilla",
  "أجنحة البافلو":"Buffalo Wings",
  "طريقة عمل الدجاج المشوي":"How to Make Grilled Chicken",
  "طريقة عمل دجاج بروست مقرمش":"How to Make Crispy Broast-Style Chicken",
  "السليق الطائفي":"Taif-Style Saleeg",
  "البسطيلة المغربية":"Moroccan Pastilla",
  "جريش نجدي بالدجاج والمسمنة، قوامه كريمي ووشه مسمنة بالبصل والسمن.":"Creamy Najdi jareesh with shredded chicken, topped with ghee and onions.",
  "برياني الدجاج":"Chicken Biryani",
  "أجنحة البافلو":"Buffalo Wings",
  "المقلوبة الملكية":"Royal Chicken Maqluba",
  "كاساديا الدجاج المكسيكية":"Mexican Chicken Quesadilla",
  "دجاجة مشوية كاملة بجلد ذهبي محمّر":"Whole grilled chicken with golden-browned skin",
  "دجاج بروست مقرمش ذهبي مع بطاطس":"Golden crispy broast-style chicken with fries",
  "أسياخ شيش طاووق دجاج ذهبية فاتحة محمّرة مع صوص ثوم وبقدونس":"Golden grilled chicken shish tawook skewers with garlic sauce and parsley",
  "دجاجة شواية كاملة بجلد دهبي محمّر ولامع مع شرائح برتقال وليمون وروزماري":"Whole rotisserie chicken with glossy golden skin, orange and lemon slices, and rosemary",
  "قطع دجاج تندوري حمراء محمّرة ولامعة تُرفع بملقط من الشواية مع لهب خفيف وخبز نان وبصل وليمون":"Glossy red tandoori chicken pieces lifted from the grill, served with naan, onion and lemon",
  "أسياخ كباب لحم مفروم محمّرة ولامعة على الفحم مع دخان خفيف وجمر متوهج":"Glossy grilled minced-beef kebab skewers over glowing charcoal",
  "دجاج مشوي بالزبادي والثوم والليمون":"Yoghurt, garlic and lemon grilled chicken"

 });
 var supported={"index.html":true,"kibbeh-bil-laban.html":true,"spinach-pasta.html":true,"lentil-soup.html":true,"chicken-biryani.html":true,"chicken-maqluba.html":true,"asian-beef-noodles.html":true,"bbq-garlic-sauce.html":true,"beef-onion-tagine.html":true,"buffalo-wings.html":true,"cheese-sauce.html":true,"chicken-quesadilla.html":true,"chicken-tandoori.html":true,"coriander-mint-sauce.html":true,"crispy-chicken-burger.html":true,"garlic-sauce.html":true,"grilled-chicken-burger.html":true,"jareesh-najdi.html":true,"kofta-skewer.html":true,"mango-sauce.html":true,"moroccan-pastilla.html":true,"philly-cheesesteak.html":true,"rotisserie-chicken.html":true,"saleeg-taifi.html":true,"salted-caramel-cheesecake.html":true,"shish-kebab.html":true,"shish-tawook.html":true,"smash-burger.html":true,"sumac-sauce.html":true,"talbina.html":true,"qursan-najdi.html":true,"haneeth-aseeri.html":true,"matazeez-najdi.html":true,"potato-negresco.html":true,"crispy-chicken-broast.html":true,"grilled-chicken-garlic-lemon.html":true,"chicken.html":true,"grills.html":true,"tools.html":true};
 var originals=new WeakMap(),attrOriginals=new WeakMap(),english=false;
 function pageSupported(){
  var p=location.pathname.toLowerCase();
  try{p=decodeURIComponent(p);}catch(e){}
  p=p.replace(/\/+$/,"");
  var file=p.split("/").pop()||"";
  if(file===""||file==="index.html"||file==="recipes")return true;
  if(supported[file])return true;
  // Content-based fallback: never depend on base path / slug alone.
  return !!(document.querySelector(".ing-sec,#recipes,.group li a[href$='.html']"));
 }
 function scaleEnglishIngredient(source,factor){
  if(factor===1)return source;
  function fmt(n){if(Math.abs(n-Math.round(n))<0.001){var r=String(Math.round(n));return r.replace(/\B(?=(\d{3})+(?!\d))/g,",");}var fr=[[0.25,"¼"],[0.5,"½"],[0.75,"¾"]];for(var i=0;i<fr.length;i++)if(Math.abs(n-fr[i][0])<0.001)return fr[i][1];return String(Math.round(n*100)/100);}
  function num(v){return v==="½"?0.5:(v==="¼"?0.25:(v==="¾"?0.75:parseFloat(String(v).replace(/,/g,""))));}
  var t=String(source);
  t=t.replace(/(\d[\d,]*(?:\.\d+)?|[½¼¾])\s*[–-]\s*(\d[\d,]*(?:\.\d+)?|[½¼¾])(\s*(?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|slices?|pieces?|servings?|triangles?))(?=$|[^\w])/gi,function(all,a,b,unit){return fmt(num(a)*factor)+"–"+fmt(num(b)*factor)+unit;});
  t=t.replace(/(\d[\d,]*(?:\.\d+)?)\s+(Nesto cheese triangles)/g,function(all,a,unit){return fmt(num(a)*factor)+" "+unit;});
  return t.replace(/(^|[^\w.])((?:\d[\d,]*(?:\.\d+)?|½|¼|¾))(\s*(?:(?:small|medium|large|fresh|dried|ripe)\s+)?)((?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|egg|slices?|pieces?|onions?|onion|lemons?|lemon|servings?|triangles?|pinches?|bunches?|heads?|stalks?|tomatoes?|carrots?|potatoes?))(?=$|[^\w])/gi,function(all,prefix,n,space,unit){return prefix+fmt(num(n)*factor)+space+unit;});
 }
 /* Garlic sauce title translation: keep this inside the translation dictionary scope. */
  Object.assign(translations,{"طريقة عمل دجاج شواية مثل المطاعم":"Restaurant-Style Rotisserie Chicken","سر دجاج شواية مثل المطاعم هنا في تتبيلة دجاج الشواية نفسها: عصير برتقال وليمون فريش مع بهارات الشواية والروزماري، وتتبيل ليلة كاملة عشان الطعم يدخل جوه اللحم والجلد يطلع دهبي محمّر.":"The secret to restaurant-style rotisserie chicken here is the marinade itself: fresh orange and lemon juice with rotisserie spices and rosemary, marinated overnight so the flavour goes deep into the meat and the skin turns golden and crisp.","مقادير دجاج الشواية":"Rotisserie Chicken Ingredients","تتبيلة دجاج الشواية وطريقة التحضير":"Rotisserie Chicken Marinade and Method","دجاج شواية كامل بجلد دهبي محمّر ولامع مع شرائح برتقال وليمون وروزماري":"Whole rotisserie chicken with glossy golden roasted skin, orange and lemon slices and rosemary"});
  Object.assign(translations,{"طريقة عمل الشيش كباب المشوي مثل المطاعم":"Restaurant-Style Grilled Shish Kebab","سر الشيش كباب مثل المطاعم في تتبيلة الشيش كباب نفسها: تفل البصل والفلفل والثوم مع دهن الضأن والبهارات المدخنة، وتتبيل ليلة كاملة قبل الشوي على الفحم عشان الكباب يطلع طري وعصيري ومحمّر من كل ناحية.":"The secret to restaurant-style shish kebab is the marinade itself: drained onion, pepper and garlic pulp with lamb fat and smoked spices, marinated overnight before charcoal grilling so the kebab stays tender, juicy and browned on every side.","مقادير الشيش كباب":"Shish Kebab Ingredients","تتبيلة الشيش كباب وطريقة الشوي على الفحم":"Shish Kebab Marinade and Charcoal Grilling","شيش كباب مشوي على الفحم بأسياخ محمّرة ولامعة مع دخان خفيف وجمر متوهج":"Charcoal-grilled shish kebab skewers, browned and glossy, with light smoke and glowing embers","طريقة عمل الدجاج التندوري بالفرن مثل المطاعم":"Restaurant-Style Oven Chicken Tandoori","سر دجاج تندوري مثل المطاعم في تتبيلة دجاج تندوري بالزبادي والليمون الفريش والبهارات الهندية، وتتبيل ليلة كاملة قبل الشوي بالفرن أو على الفحم عشان الدجاج الهندي المشوي يطلع طري من جوه ومحمّر ولامع من بره.":"The secret to restaurant-style chicken tandoori is the yoghurt, fresh lemon and Indian spice marinade, left overnight before oven or charcoal grilling so the chicken stays tender inside and turns browned and glossy outside.","مقادير الدجاج التندوري":"Chicken Tandoori Ingredients","تتبيلة دجاج تندوري وطريقة الشوي":"Chicken Tandoori Marinade and Grilling","دجاج تندوري أحمر محمّر ولامع يُرفع بملقط من الشواية مع خبز نان وبصل وليمون":"Red, browned and glossy chicken tandoori lifted with tongs from the grill, with naan, onion and lemon","طريقة عمل سماش برجر في البيت":"Homemade Smash Burger","سر سماش برجر في البيت في طريقة تسوية السماش برجر: كورة لحم بدهون 20٪ تتضغط مرة واحدة في مقلاة ساخنة جداً فتعمل قشرة محمّرة بسرعة وتفضل عصارتها جواها، وصوص السماش برجر البيتي بيكمّل الطعم مع الخبز المحمّص.":"The secret to a homemade smash burger is the cooking method: a beef ball with 20% fat pressed once in a very hot pan forms a browned crust quickly while keeping its juices inside, and the homemade smash burger sauce completes the flavour with the toasted bun.","مقادير السماش برجر":"Smash Burger Ingredients","مقادير صوص السماش برجر":"Smash Burger Sauce Ingredients","طريقة تسوية السماش برجر":"How to Cook a Smash Burger","سماش برجر في البيت بقطعة لحم محمّرة وجبن ذائب وصوص برجر في خبز محمّص":"Homemade smash burger with a browned beef patty, melted cheese and burger sauce in a toasted bun"});
  Object.assign(translations,{"وصفات سعودية وعربية وعالمية مكتوبة بالمقادير بالجرام: سليق وجريش وحنيذ ومطازيز، ومشويات ودجاج وصوصات وحلويات، وكل وصفة فيها تكة صغيرة تفرق في الطعم.":"Saudi, Arabic and international recipes written with gram measurements: saleeg, jareesh, haneeth and matazeez, plus grills, chicken, sauces and desserts — each with a small trick that makes the difference.","التلبينة النبوية بالحليب والعسل من وصفات وصفة وتكة السعودية":"Prophetic talbina with milk and honey from Wasfa w Takka Saudi recipes","كل الوصفات المكتوبة بالمقادير":"All Written Recipes with Measurements","35 وصفة سعودية وعربية وعالمية مكتوبة بالمقادير بالجرام والخطوات: مشويات ودجاج ولحوم وأرز وصوصات وحلويات. اختار من التصنيفات أو استخدم البحث للوصول السريع.":"35 Saudi, Arabic and international recipes written with gram measurements and steps: grills, chicken, meats, rice, sauces and desserts. Browse by category or use search for quick access.","اللحوم والمشاوي والبرجر":"Meats, Grills and Burgers","أكلات مصرية":"Egyptian Dishes","الحلويات":"Desserts","دجاج شواية محمّر من وصفات وصفة وتكة المكتوبة بالمقادير":"Roasted rotisserie chicken from Wasfa w Takka written recipes"});
  Object.assign(translations,{"قرصان نجدي باللحم والخضار في مرق الطماطم يتصاعد منه البخار":"Najdi qursan with lamb and vegetables in tomato broth, steaming hot","حنيذ عسيري باللحم والأرز يتصاعد منه البخار":"Aseeri haneeth with lamb and rice, steaming hot"});
  Object.assign(translations,{"لحم بقري":"beef","طريقة عمل صوص الثوم":"Creamy Garlic Sauce","صوص الثوم":"Creamy Garlic Sauce"});
  Object.assign(translations,{"الصفحة مش موجودة": "Page Not Found", "الفرق بين السليق والجريش": "Saleeg vs Jareesh: The Difference", "ليه الدجاج المشوي طلع ناشف؟": "Why Did the Grilled Chicken Turn Out Dry?", "ليه الكفتة فكّت من السيخ؟": "Why Did the Kofta Fall Off the Skewer?", "عيادة التكة — ليه الوصفة باظت؟": "Takka Clinic — Why Did the Recipe Fail?", "معجم لهجات المكونات — المعدنوس والبندورة والماطيشة": "Ingredient Dialect Glossary", "منيو وصفة وتكة — شاركه برابط واحد": "Wasfa w Takka Menu — Share with One Link", "تكة اليوم — تحدي طبخ يومي": "Takka of the Day — Daily Cooking Challenge", "طريقة عمل الدجاج التندوري بالفرن": "Oven Chicken Tandoori", "دجاج بروست مقرمش منزلي بتتبيلة اللبن والبهارات": "Crispy Homemade Broast Chicken", "طريقة عمل الدجاج المشوي بالزبادي والثوم والليمون": "Yogurt Garlic Lemon Grilled Chicken", "الحنيذ العسيري باللحم في الفرن": "Aseeri Haneeth with Lamb in the Oven", "مطازيز نجدية باللحم والخضار": "Najdi Matazeez with Lamb and Vegetables", "طريقة عمل مكرونة بصوص السبانخ الكريمي بالدجاج": "Creamy Spinach Pasta with Chicken", "وصفات حلويات عربية مكتوبة بالمقادير": "Arabic Dessert Recipes with Measurements", "وصفات صوصات منزلية بالمقادير بالجرام": "Homemade Sauce Recipes in Grams", "وصفات مشويات على الفحم وفي الفرن": "Grill Recipes over Charcoal and in the Oven", "أكلات مصرية شعبية بالمقادير": "Popular Egyptian Dishes with Measurements", "أكلات سعودية شعبية بالمقادير": "Popular Saudi Dishes with Measurements", "وصفات دجاج مكتوبة بالمقادير": "Written Chicken Recipes with Measurements", "أفكار عشاء سريع بالمقادير": "Quick Dinner Ideas with Measurements", "شوربات شتوية دافية بالمقادير": "Warm Winter Soups with Measurements", "وصفات اقتصادية موفرة بالمقادير": "Budget-Friendly Recipes with Measurements", "طريقة عمل شوربة العدس الأصفر الكريمية": "Creamy Yellow Lentil Soup", "طريقة عمل المقلوبة بالدجاج والباذنجان": "Chicken and Eggplant Maqluba", "طريقة عمل التلبينة النبوية بالشعير والعسل": "Prophetic Talbina with Barley and Honey"});
  Object.assign(translations,{
  "وصفة وتكة":"Wasfa w Takka","وصفة وتكة | Wasfa w Takka":"Wasfa w Takka | Arabic & International Recipes",
  "كل الوصفات المكتوبة بالمقادير | وصفة وتكة":"All Written Recipes with Ingredients | Wasfa w Takka",
  "اختار تعديل وهنظبط لك المقادير والخطوات.":"Choose an adjustment and we will update the ingredients and steps for you.",
  "مكون مش فاهمه؟ شوف معجم اللهجات":"Not sure about an ingredient? See the dialect glossary",
  "دوس لما تحط المكوّن":"Tap when you have added this ingredient","أزرار وضع الطبخ":"Cooking mode controls",
  "واتساب":"WhatsApp","صوصات":"Sauces","الصوصات":"Sauces","أمريكي":"American","عالمي":"International","مطبخ عالمي":"International cuisine",
  "المطبخ المغربي":"Moroccan cuisine","المطبخ الهندي":"Indian cuisine","المطبخ الأمريكي":"American cuisine","المطبخ التركي":"Turkish cuisine","المطبخ المكسيكي":"Mexican cuisine","المطبخ الآسيوي":"Asian cuisine",
  "مطبخ سعودي":"Saudi cuisine","مطبخ مغربي":"Moroccan cuisine","مطبخ شامي":"Levantine cuisine","مطبخ مصري":"Egyptian cuisine","مطبخ هندي":"Indian cuisine","مطبخ أمريكي":"American cuisine","مطبخ آسيوي":"Asian cuisine","مطبخ مكسيكي":"Mexican cuisine","مطبخ تركي":"Turkish cuisine",
  "دجاج مقرمش":"Crispy chicken","دجاج حار":"Spicy chicken","وصفات دجاج":"Chicken recipes","حلويات عالمية":"International desserts",
  "مشبعة":"Filling","طاجن":"Tagine","شوربة اقتصادية":"Budget-friendly soup","حلو ومالح":"Sweet and savoury","من غير فرن":"No-bake","حارة":"Spicy","سريعة":"Quick","مقلي":"Fried","لحم":"Beef","دجاج":"Chicken",
  "دجاج شواية":"Rotisserie chicken","دجاج تندوري":"Chicken tandoori","شيش كباب":"Shish kebab","مشويات دجاج":"Grilled chicken","وصفة مكتوبة بالمقادير":"Written recipe with measured ingredients","إيطالي":"Italian",
  "1 كيلو دجاج":"1 kg chicken","تتبيلة ساعتين على الأقل":"Marinate for at least 2 hours",
  "البرجر الكرسبي":"Crispy Chicken Burger","سماش برجر البيت":"Homemade Smash Burger","الكبة باللبن الشامية بالصنوبر والنعناع":"Syrian Kibbeh in Yogurt Sauce with Pine Nuts and Mint",
  "برجر الدجاج المشوي الاقتصادي":"Budget Grilled Chicken Burger","الشيش طاووق":"Shish Tawook","فيلي تشيز ستيك":"Philly Cheesesteak","أجنحة البافلو":"Buffalo Wings",
  "صوص السماق":"Sumac Sauce","الدجاج الشواية":"Rotisserie Chicken","صوص المانجو":"Mango Sauce","البسطيلة المغربية":"Moroccan Pastilla","البسطيلة المغربية بالدجاج واللوز":"Moroccan Chicken Pastilla with Almonds",
  "الدجاج التندوري":"Chicken Tandoori","تشيز كيك الكراميل المملح بالبيكان":"Salted Caramel Cheesecake with Pecans","نسخ المكونات":"Copy ingredients",
  "وصفات تراثية بخطوات واضحة، وفيديو جديد كل يوم.":"Heritage recipes with clear steps, plus a new video every day.",
  "شوربة العدس الأصفر":"Creamy Yellow Lentil Soup","الدجاج المشوي":"Rotisserie Chicken","نودلز اللحم الآسيوية":"Asian Beef Noodles","المقلوبة الملكية":"Royal Chicken Maqluba",
  "كاساديا الدجاج المكسيكية":"Mexican Chicken Quesadillas","الشيش كباب":"Shish Kebab","دجاج البروست المقرمش":"Crispy Broast Chicken","إسكندر كباب التركي":"Turkish Iskender Kebab",
  "برجر الدجاج المشوي":"Grilled Chicken Burger","برجر الدجاج الكرسبي":"Crispy Chicken Burger","مقلوبة الدجاج":"Chicken Maqluba","كاساديا الدجاج":"Chicken Quesadillas",
  "أجنحة الدجاج بافلو":"Buffalo Chicken Wings","شيش طاووق":"Shish Tawook","دجاج مشوي على طريقة الشواية":"Rotisserie Chicken","كباب شيش":"Shish Kebab",
  "السليق الطائفي":"Taif Saleeg","الجريش النجدي":"Najdi Jareesh","كبة باللبن":"Kibbeh bil Laban","شوربة العدس":"Lentil Soup","مكرونة بصوص السبانخ":"Spinach Sauce Pasta",
  "التلبينة":"Talbina","تشيز كيك الكراميل المملح":"Salted Caramel Cheesecake","صوص باربكيو بالثوم":"BBQ Garlic Sauce","صوص الكزبرة والنعناع":"Coriander and Mint Sauce","صوص الجبن":"Cheese Sauce",
  "طاجن اللحم بالبصل":"Beef and Onion Tagine","بطاطس النجريسكو باللحمة والبشاميل":"Potato Negresco with Meat and Bechamel","القرصان النجدي باللحم والخضار": "Najdi Qursan with Vegetables and Meat","المطازيز النجدية باللحم والخضار": "Najdi Matazeez with Meat and Vegetables","الحنيذ العسيري باللحم": "Asiri Haneeth Lamb","بطاطس النجريسكو باللحمة والبشاميل | وصفة وتكة":"Potato Negresco with Meat and Bechamel | Wasfa w Takka",
  "التتبيلة من غير زيت هي السر: الزيت يفك الغلاف بعد القلي. والغطسة السريعة في الماء البارد وإعادة التغطية والضغط يعملوا القرمشة، والراحة 10 دقائق تثبّتها.":"The oil-free marinade is the secret: oil can loosen the coating after frying. A quick dip in cold water, a second coating and pressing create the crunch, and resting for 10 minutes sets it.",
  "تسخين المقلاة قبل ما الدجاج ينزل يخليه ياخد لون بسرعة وما يلزقش، والتتبيلة بالطحينة والزبادي تخلي الصدر طري وما ينشفش.":"Preheating the pan helps the chicken brown quickly without sticking, while the tahini and yogurt marinade keeps the breast tender and moist.",
  "التجميد الجزئي 30 دقيقة يخليك تقطّع اللحم شرائح كالورق، والشرائح الرفيعة تستوي في دقائق على نار عالية وتفضل طرية تحت الجبنة السايحة.":"Partially freezing the beef for 30 minutes lets you slice it paper-thin. The thin slices cook in minutes over high heat and stay tender under the melted cheese.",
  "المقلاة المسخنة مسبقاً هي السر: السماش على سطح سخن جداً يعمل قشرة محمّرة بسرعة قبل ما اللحمة تنشف، ودهون 20٪ تخلي القطعة طرية من جوه.":"A preheated pan is the secret: smashing on a very hot surface creates a browned crust quickly before the beef dries out, and 20% fat keeps the patty juicy inside.",
  "طريقة عمل 300 جرام مكرونة جافة بصوص السبانخ الكريمي الأخضر مع قطع الدجاج، ولون السبانخ يفضل أخضر ما يسودّش.":"Pasta in a creamy green spinach sauce with chicken pieces, keeping the spinach bright green.",
  "رجعنا للوصفة الأصلية زي ما هي.":"The original recipe has been restored.",
  "اتبدّل البيض ببديل مرتبط بوظيفة البيض في الوصفة، والمقادير والخطوات اتحدثت. راجع القوام أثناء الإضافة.":"The egg has been replaced with a substitute suited to its role in the recipe, and the ingredients and steps have been updated. Check the texture as you add it.",
  "الوصفة دي لا يظهر فيها بيض ضمن المقادير أو الخطوات.":"This recipe does not include egg in its ingredients or steps.",
  "دي بدائل أرخص متعلّمة بالأصفر، وكل بديل مكتوب جنبه تأثيره على الطعم والقوام.":"These budget-friendly substitutions are highlighted in yellow, with the effect on flavour and texture noted beside each one.",
  "الوصفة دي أصلاً اقتصادية، مفيش فيها مكون غالي يتبدّل.":"This recipe is already budget-friendly; there is no expensive ingredient to replace.",
  "تكة القلاية: استخدم طبقة خفيفة زيت عند الحاجة، وافحص النضج مبكراً وقلّب الطعام. لا تستخدم نفس وقت أو حرارة الفرن تلقائياً.":"Air-fryer tip: use a light coating of oil if needed, check for doneness early and turn the food. Do not automatically use the same time or temperature as an oven.",
  "أضفنا ملاحظة للقلاية عند الخطوات المناسبة. راقب النضج مبكراً؛ الوقت والحرارة يتغيران حسب الطعام وحجم القطع والجهاز.":"We added an air-fryer note to the relevant steps. Check for doneness early; time and temperature vary with the food, piece size and appliance.",
  "الوصفة دي مش محتاجة فرن ولا قلي، القلاية مش هتفرق فيها.":"This recipe needs neither an oven nor frying, so an air fryer will not make a difference.",
  "المتصفح ده مش بيدعم القراءة الصوتية، جرّب متصفح تاني.":"This browser does not support text-to-speech. Try another browser.",
  "مفيش خطوات مكتوبة تتقري في الصفحة دي.":"There are no written steps to read on this page.",
  "بنقرأ الخطوات بالعربي، وجودة الصوت بتختلف حسب جهازك.":"Reading the steps in Arabic. Voice quality varies by device.",
  "اتضافت للمنيو. افتح صفحة المنيو وشاركه برابط واحد على واتساب.":"Added to the menu. Open the menu page and share it with one WhatsApp link.",
  "لا توجد مقادير قابلة للإضافة":"No ingredients available to add","🔔 خلص الوقت!":"🔔 Time is up!",
  "تخطَّ إلى الوصفات":"Skip to recipes","الطعم الحلو له سر…":"Great flavour has a secret…","والتكه عندنا":"and the secret touch is ours",
  "وصفات سريعة وأكلات عربية وعالمية من مطابخ العالم، وكل وصفة فيها تكة صغيرة تفرق في الطعم وتخلي أكلك زي المطاعم.":"Quick recipes and Arabic and international dishes from kitchens around the world. Every recipe has one small touch that makes it taste restaurant-made.",
  "شاهد أحدث الوصفات":"Watch the latest recipes","تابعنا":"Follow us",
  "فيديو جديد كل يوم على يوتيوب وتيك توك وإنستجرام وفيسبوك، وانضم لقناتي تيليجرام وواتساب، وتابعنا كمان على":"A new video every day on YouTube, TikTok, Instagram and Facebook. Join our Telegram and WhatsApp channels, and follow us on",
  "و":"and","وصفة جديدة كل يوم":"A new recipe every day","فيديو قصير يوصلّك الوصفة كاملة في أقل من دقيقة":"A short video that gives you the full recipe in under a minute",
  "أسرار وتكات الشيف":"Chef secrets and tips","الغلطة الشائعة وتصليحها، واللمسة اللي تفرق":"The common mistake, how to fix it, and the touch that matters",
  "أكلات عربية وعالمية":"Arabic and international dishes","تراثي وسريع واقتصادي من كل مطابخ العالم":"Traditional, quick and budget-friendly dishes from every kitchen",
  "أكلات عالمية":"International dishes","وصفات سريعة":"Quick recipes","أكلات تراثية":"Heritage dishes","تكة في كل وصفة":"A secret touch in every recipe",
  "أكلات شتوية":"Winter dishes","صوصات المطاعم":"Restaurant sauces","مشويات على أصولها":"Grilled dishes done right","حلويات سهلة":"Easy desserts","شوربات تدفي":"Warming soups","أسرار الشيف":"Chef secrets",
  "🌟 وصفة اليوم":"🌟 Recipe of the day","— جربها النهاردة وقولنا رأيك في التعليقات.":"— try it today and tell us what you think in the comments.",
  "اختار اللي يناسبك":"Choose what suits you","محتاج إيه النهارده؟":"What do you need today?","كل اللي بتدور عليه في خطوة واحدة.":"Everything you are looking for, in one step.",
  "تصفح مكتبة وصفة وتكة":"Browse the Wasfa w Takka library","وصفات بالمقادير":"Recipes with ingredients","مقادير وخطوات بالتفصيل":"Detailed ingredients and steps",
  "جهّز طلباتك قبل الطبخ":"Prepare your shopping before cooking","المنيو الأسبوعي":"Weekly menu","رتّب أكلك على مدار الأسبوع":"Plan your meals for the week",
  "أكمل من حيث وقفت ⏪":"Continue where you left off ⏪","آخر وصفات شفتها على جهازك، ارجع لها على طول.":"The last recipes you viewed on this device, ready to reopen.",
  "من مطبخنا لبيتك":"From our kitchen to your home","أحدث الوصفات والقادمة":"Latest and upcoming recipes",
  "المنشور الأحدث أولاً، وبعده القادم الأقرب في معاده بتوقيت السعودية. دوّر على أكلة بالاسم أو بالمكون، أو صفّي حسب المطبخ، ودوس على أي بطاقة عشان تشاهد الفيديو مباشرة، واللي عليه شارة «قريباً» جاي في معاده.":"The newest published recipe first, then the next one at its Saudi Arabia time. Search by dish name or ingredient, filter by cuisine, and tap any card to watch the video. Cards marked “Coming soon” will be available at their scheduled time.",
  "الكل":"All","سعودي":"Saudi","مغربي":"Moroccan","شامي":"Levantine","مصري":"Egyptian","هندي":"Indian","عالمي":"International","حلويات":"Desserts",
  "بنعرض":"Showing","26 وصفة بطاقة فيديو":"26 video cards","من المنشور والمجدول واللي جاي قريباً، و":"from published, scheduled and upcoming recipes, plus","6 وصفات بطاقات مكتوبة مختارة":"6 selected written cards","تحت، والفهرس الكامل 33 وصفة":"below, and the full index has 33 recipes",
  "لقينا":"Found","مطابقة لبحثك":"matching your search","في التصنيف ده":"in this category",
  "ما لقيناش وصفات مطابقة — جرّب كلمة تانية أو امسح البحث.":"No matching recipes found — try another word or clear the search.",
  "بساطة وبركة في طبق دافي ومشبع، على الطريقة النبوية.":"Simple, wholesome and filling, served warm in the traditional Prophetic style.",
  "شاهد الفيديو":"Watch video","الوصفة مكتوبة":"Written recipe","وصفة مكتوبة":"Written recipe","شاهد على إنستجرام":"Watch on Instagram",
  "طعم زمان في طاجن فخار: لحمة طرية وبصل متكرمل وصوص غني.":"Old-fashioned flavour in a clay tagine: tender beef, caramelised onions and a rich sauce.",
  "شوربة كريمية بالخضار تدفّي في الشتا، وطعمها غني من أول معلقة.":"A creamy vegetable soup to warm you in winter, rich from the first spoonful.",
  "كبة برغل محشية لحم متبل، مطبوخة في صوص لبن كريمي بالثوم والنعناع.":"Bulgur kibbeh filled with spiced meat, cooked in a creamy yogurt sauce with garlic and mint.",
  "طبقات رز بسمتي متعطرة بالزعفران والبهارات، وكل حبة رز لوحدها.":"Fragrant layers of basmati rice with saffron and spices, with beautifully separate grains.",
  "حلو ومالح في لقمة واحدة: دجاج ولوز وقرفة جوه ورق مقرمش ذهبي.":"Sweet and savoury in one bite: chicken, almonds and cinnamon in crisp golden pastry.",
  "رز كريمي بالحليب والدجاج المحمّر، وتكته في الهيل والمستكة بس… من غير بهارات زيادة.":"Creamy milk rice with roasted chicken; its secret is cardamom and mastic only, with no extra spices.",
  "قمح مجروش مطبوخ على مهله مع الدجاج المفتت واللبن الرائب والقشطة، ووشه مسمنة بالبصل والسمن.":"Crushed wheat slowly cooked with shredded chicken, buttermilk and cream, topped with onion and ghee.",
  "تشيز كيك بالبيكان ومن غير فرن، قوام كريمي وصوص كراميل يلمع.":"A no-bake pecan cheesecake with a creamy texture and glossy caramel sauce.",
  "جلد ذهبي مقرمش ولحم طري من جوه، من غير ما ينشف منك في الفرن.":"Golden crisp skin and tender meat inside, without drying out in the oven.",
  "أجنحة أمريكية حارة بصوص يلمع، للي بيحبوا الحرارة والطعم القوي.":"Spicy American wings in a glossy sauce, for lovers of heat and bold flavour.",
  "نودلز بصوص زي المطاعم وشرائح لحم وخضار ملونة في طبق واحد.":"Restaurant-style noodles with beef strips and colourful vegetables in one dish.",
  "مقلوبة بالدجاج والباذنجان تنقلب قدامك بشكل يشهي وطعم أغنى.":"Chicken and eggplant maqluba turned out in front of you, with an even richer flavour.",
  "كاساديا بالجبنة السايحة وحشوة دجاج متبلة، مقرمشة من بره وطرية من جوه.":"Quesadillas with melted cheese and spiced chicken filling, crisp outside and tender inside.",
  "صوص ثوم كريمي زي المطاعم بالمقادير بالجرام، للشاورما والمشويات وكل ساندويتش.":"Restaurant-style creamy garlic sauce with gram measurements, for shawarma, grilled foods and every sandwich.",
  "صوص مانجو حلو وحار بالمقادير بالجرام، لامع ومتوازن للمشويات والدجاج المقرمش.":"Sweet and spicy mango sauce with gram measurements, glossy and balanced for grilled foods and crispy chicken.",
  "صوص ثوم باربكيو مدخن بالمقادير بالجرام، حلو وحامض ولامع للمشويات والبرجر.":"Smoky BBQ garlic sauce with gram measurements, sweet, tangy and glossy for grilled foods and burgers.",
  "صوص أخضر كريمي منعش بالمقادير بالجرام، للمشويات والشاورما والسندويتشات.":"A refreshing creamy green sauce with gram measurements, for grilled foods, shawarma and sandwiches.",
  "صوص كريمي وردي خفيف بالمقادير بالجرام، وحبات السماق ظاهرة فيه، للمشويات والشاورما.":"A light pink creamy sauce with gram measurements and visible sumac, for grilled foods and shawarma.",
  "صوص جبنة شيدر ذهبي كريمي بالمقادير بالجرام، يمط مع البرجر والبطاطس المقلية.":"Golden creamy cheddar sauce with gram measurements, stretchy with burgers and fries.",
  "أسياخ دجاج متبلة بالزبادي والليمون وبهارات الشيش طاووق بالمقادير بالجرام على كيلو دجاج.":"Chicken skewers marinated in yogurt, lemon and shish tawook spices, with gram measurements for 1 kg chicken.",
  "دجاج شواية متبل ليلة كاملة بعصير البرتقال والليمون الفريش وبهارات الشواية بالمقادير بالجرام على 2 كيلو دجاج.":"Rotisserie chicken marinated overnight in fresh orange and lemon juice and rotisserie spices, with gram measurements for 2 kg chicken.",
  "دجاج تندوري متبل ليلة كاملة بالزبادي وتندوري ماسالا وتيكا ماسالا بالمقادير بالجرام على كيلو دجاج.":"Chicken tandoori marinated overnight in yogurt, tandoori masala and tikka masala, with gram measurements for 1 kg chicken.",
  "شيش كباب متبل ليلة كاملة بدهن الضأن وبهارات الباربكيو وتتبيلة الكباب بالمقادير بالجرام على كيلو لحم بقري.":"Shish kebab marinated overnight with lamb fat, barbecue spices and kebab marinade, with gram measurements for 1 kg beef.",
  "بروست مقرمش زي المطاعم: قشرة ذهبية تقرمش ولحم طري من جوه.":"Restaurant-style crispy broast: a golden crunchy crust and tender meat inside.",
  "قريباً على يوتيوب":"Coming soon on YouTube","شرائح لحم بصوص الطماطم والزبدة السايحة فوق العيش، على الطريقة التركية.":"Beef slices in tomato sauce with melted butter over bread, Turkish style.",
  "ما لقيناش الوصفة دي":"We could not find that recipe","جرّب كلمة تانية أو امسح البحث وشوف كل الوصفات، وكل يوم فيه وصفة جديدة بتنزل على حساباتنا.":"Try another word or clear the search to see all recipes. A new recipe is posted on our accounts every day.",
  "اعرض كل الوصفات":"Show all recipes",
  "صور البطاقات من أغلفة الفيديوهات. «شاهد الفيديو» يحوّلك ليوتيوب، و«شاهد على إنستجرام» يحوّلك لإنستجرام، وبطاقات «قريباً» تشتغل روابطها يوم نزولها بتوقيت السعودية، وتقدر تشترك في القناة من أي بطاقة.":"Card images come from the video covers. “Watch video” takes you to YouTube and “Watch on Instagram” takes you to Instagram. “Coming soon” card links work on their release day, Saudi Arabia time, and you can subscribe from any card.",
  "محفوظة عندك على الجهاز ده":"Saved on this device","وصفاتك المحفوظة":"Your saved recipes",
  "لسه ما حفظتش وصفات. افتح أي وصفة مكتوبة ودوس «حفظ»، وهتلاقيها هنا على طول.":"You have not saved any recipes yet. Open a written recipe and tap “Save” to find it here.",
  "تصفّح حسب المطبخ":"Browse by cuisine","أكلات سعودية":"Saudi dishes","سليق وجريش وتلبينة":"Saleeg, jareesh and talbina",
  "أكلات مصرية":"Egyptian dishes","شوربة عدس وطاجن لحمة بالبصل":"Lentil soup and beef onion tagine","12 وصفة من مطابخ العالم":"12 recipes from kitchens around the world",
  "تشيز كيك الكراميل المملح وقريباً المزيد":"Salted caramel cheesecake, with more coming soon","6 صوصات بالمقادير بالجرام":"6 sauces with gram measurements","المشويات":"Grilled dishes","4 وصفات بالمقادير بالجرام":"4 recipes with gram measurements",
  "المقادير والطريقة خطوة بخطوة":"Ingredients and method, step by step","وصفات مكتوبة بالمقادير":"Written recipes with ingredients",
  "طريقة عمل وصفات وصفة وتكة مكتوبة بالمقادير الدقيقة والخطوات. لدينا 33 وصفة مكتوبة فريدة؛ وقد تظهر بعض الوصفات أيضًا ضمن بطاقات الفيديو. دوس على أي وصفة لفتح مقاديرها وطريقتها كاملة.":"Wasfa w Takka recipes written with precise ingredients and steps. We have 33 unique written recipes; some also appear among the video cards. Tap any recipe to open its full ingredients and method.",
  "لحمة بدهون 20% تتسمش في مقلاة سخنة، وصوص بيتي يفرق في الطعم.":"20% fat beef smashed in a hot pan, with a homemade sauce that makes the flavour.",
  "كيلو لحمة بدهون 20% مفرومة مرتين، مع ملح وفلفل أسود":"1 kg beef with 20% fat, ground twice, with salt and black pepper",
  "خس وطماطم شرائح (اختياري)":"Lettuce and tomato slices (optional)","الطريقة":"Method","افتح صفحة الوصفة كاملة ←":"Open the full recipe page →",
  "صدرا دجاج يعملوا 8 شرائح، بتتبيلة طحينة وزبادي وصوص خفيف.":"Two chicken breasts make 8 slices, with a tahini and yogurt marinade and a light sauce.",
  "صدرا دجاج بنصف كيلو، يصنعان 8 شرائح":"Two chicken breasts, 500 g total, making 8 slices","28 جرام زيت":"28 g oil","45 جرام ماء مخلل":"45 g pickle juice",
  "عصرة ليمون وعصرة برتقال":"A squeeze of lemon and a squeeze of orange","60 جرام مستردة":"60 g mustard","عصير ليمونة":"Juice of 1 lemon","60 جرام خل":"60 g vinegar",
  "اخلط مقادير التتبيلة وتبّل بيها شرائح الدجاج، وسيبها 2–3 ساعات.":"Mix the marinade ingredients, coat the chicken slices and leave for 2–3 hours.",
  "اخلط مقادير الصوص مع بعض وسيبها على جنب.":"Mix the sauce ingredients together and set aside.",
  "سخّن المقلاة أولاً، وسوّي الدجاج من الجهتين، وذوّب جبنة الشيدر عليه.":"Heat the pan first, cook the chicken on both sides and melt the cheddar over it.",
  "المقادير المضبوطة والدعك والتصفية الصح، عشان الكفتة تمسك على السيخ.":"Precise ingredients, proper kneading and draining, so the kofta stays on the skewer.",
  "كيلو لحمة و200 جرام دهون":"1 kg beef and 200 g fat","بصلتان متوسطتان":"2 medium onions","فلفلان أحمران باردان":"2 sweet red peppers",
  "فلفل أحمر حار وبقدونس مفروم ناعم حسب الرغبة":"Hot red pepper and finely chopped parsley, to taste","10 جرامات ملح و10 جرامات بهارات كفتة":"10 g salt and 10 g kofta spices",
  "اخلطها مع اللحم والدهون والتوابل وادعك الخليط جيداً جداً.":"Mix with the beef, fat and spices and knead the mixture very well.",
  "سيب الكفتة بالثلاجة 2–3 ساعات.":"Rest the kofta in the fridge for 2–3 hours.",
  "تكة الشيف — ليه الكفتة بتفك من السيخ؟":"Chef's tip — why does kofta fall off the skewer?",
  "أسباب فكّها: زيادة الدهن أو البصل، عدم الدعك الجيد، عدم تصفية التتبيلة من مائها، والنار الضعيفة.":"It falls off because of too much fat or onion, insufficient kneading, undrained marinade, or weak heat.",
  "طريقة عمل مكرونة بصوص السبانخ":"Spinach Sauce Pasta","صوص سبانخ كريمي أخضر زاهي مع قطع الدجاج، والمكرونة تتقلب فيه.":"A bright green creamy spinach sauce with chicken pieces, tossed with the pasta.",
  "مكرونة وقطع دجاج":"Pasta and chicken pieces","14 جرام دقيق و14 جرام زبدة":"14 g flour and 14 g butter","نصف كيلو حليب":"500 g milk",
  "30 جرام كريمة طبخ، أو مثلثا جبنة نيستو إن لم تتوفر الكريمة":"30 g cooking cream, or 2 Nesto cheese triangles if cream is unavailable",
  "حزمة سبانخ مغسولة ومصفاة ومفرومة ناعماً جداً":"1 bunch spinach, washed, drained and very finely chopped",
  "ملح وفلفل أسود حسب الرغبة":"Salt and black pepper to taste","14 جرام زيت ورشة زعتر ورشة ملح لتشويح الدجاج":"14 g oil, a pinch of thyme and a pinch of salt for sautéing the chicken",
  "حط الدقيق والزبدة على نار هادئة دقيقتين، ثم ضيف الحليب مع التقليب.":"Cook the flour and butter over low heat for 2 minutes, then add the milk while stirring.",
  "ضيف الكريمة أو جبنة النيستو، وقلّب حتى يثقل الصوص.":"Add the cream or Nesto cheese and stir until the sauce thickens.",
  "ضيف السبانخ 5 دقائق فقط لحفظ لونها، ثم افرم الخليط بالخلاط اليدوي وتبّله بالملح والفلفل الأسود حسب الرغبة.":"Add the spinach for only 5 minutes to keep its colour, then blend with a hand blender and season with salt and black pepper to taste.",
  "اسلق المكرونة وصفّيها.":"Cook the pasta and drain it.",
  "شوّح قطع الدجاج في 14 جرام زيت مع رشة زعتر ورشة ملح خمس دقائق، ثم ضيف كمية مناسبة من الصوص.":"Sauté the chicken pieces in 14 g oil with a pinch of thyme and salt for 5 minutes, then add enough sauce.",
  "بعد دقيقتين ضيف المكرونة وقلّبها في الصوص وقدّمها.":"After 2 minutes, add the pasta, toss it in the sauce and serve.",
  "غلاف مقرمش ما يفكش بعد القلي، وكولسلو بيتي، وترتيب طبقات مضبوط.":"A crisp coating that does not fall off after frying, homemade coleslaw and perfectly ordered layers.",
  "صدرا دجاج يصنعان 8 شرائح، تُتبّل بأي تتبيلة متاحة دون زيت حتى لا يفك الغلاف بعد القلي":"Two chicken breasts making 8 slices, marinated in any available marinade without oil so the coating does not loosen after frying",
  "جبنة شيدر ومخلل وصوص":"Cheddar cheese, pickles and sauce","ملح حسب الرغبة وقليل كركم ورشة بابريكا مدخنة":"Salt to taste, a little turmeric and a pinch of smoked paprika",
  "بصل وثوم بودر لو متاح":"Onion and garlic powder, if available",
  "اخلط مقادير التغطية، وغطّي بيها شرائح الدجاج المتبلة.":"Mix the coating ingredients and coat the marinated chicken slices.",
  "نزّل الشرائح في ماء بارد ثانية، وأعدها للدقيق واضغط عليها، وسيبها 10 دقائق قبل القلي في زيت ساخن.":"Dip the slices in cold water for a second, return them to the flour and press, then rest for 10 minutes before frying in hot oil.",
  "اخلط مقادير الكولسلو مع بعض.":"Mix the coleslaw ingredients together.",
  "حمّص الخبز بالزبدة، ورتّب البرجر: خبز، صوص، دجاج، جبنة شيدر، كولسلو، مخلل، ثم اغلقه.":"Toast the bun with butter and assemble the burger: bun, sauce, chicken, cheddar, coleslaw and pickles, then close it.",
  "ريب آي شرائح كالورق مع بصل متكرمل وجبنة سايحة، وتكفي 2–3.":"Paper-thin ribeye slices with caramelised onions and melted cheese. Serves 2–3.",
  "400 جرام ريب آي مجمّد جزئياً 30 دقيقة ومقطّع شرائح كالورق":"400 g ribeye, partially frozen for 30 minutes and sliced paper-thin",
  "بصلة متوسطة وفلفل أخضر اختياري، شرائح رفيعة":"1 medium onion and optional green pepper, thinly sliced","28 جرام زيت و14 جرام زبدة":"28 g oil and 14 g butter",
  "شوّح الخضار ب14 جرام زيت والزبدة 6–8 دقائق حتى يتكرمل البصل ذهبياً، ثم ارفعه.":"Sauté the vegetables in 14 g oil and the butter for 6–8 minutes until the onion caramelises golden, then remove.",
  "افرد اللحم على نار عالية بباقي الزيت دقيقة دون تقليب، ثم تبّله وفتّته 2–3 دقائق.":"Spread the beef over high heat in the remaining oil for 1 minute without stirring, then season and break it up for 2–3 minutes.",
  "أعد الخضار، وشكّل اللحم صفوفاً بحجم الخبز، وحط الجبنة واطفئ النار.":"Return the vegetables, shape the beef into bun-sized rows, add the cheese and turn off the heat.",
  "حمّص الخبز من الداخل بالزبدة، واقلبه مفتوحاً فوق اللحم والجبنة، وقدّمه ساخناً. تكفي 2–3.":"Toast the inside of the bun with butter, place it open over the beef and cheese, and serve hot. Serves 2–3.",
  "أسرار صغيرة، فرق كبير":"Small secrets, big difference","تكة الشيف":"Chef's tip","ثلاث تكات بسيطة لو عملتها، أكلك هيتغيّر من أول مرة.":"Three simple touches that will change your cooking from the first try.",
  "سخّن الطاسة قبل التحمير":"Heat the pan before browning","الطاسة السخنة كويس بتدي لون دهبي وقشرة مقرمشة، وبتحبس العصارة جوه بدل ما الأكل ينزّل ميته ويسلق نفسه.":"A properly hot pan gives a golden colour and crisp crust, and seals in the juices instead of letting the food release water and boil itself.",
  "تبّل الدجاج قبل الطبخ بوقت كافٍ":"Marinate chicken well before cooking","التتبيلة محتاجة وقت عشان توصل لقلب الدجاج مش سطحه بس، وكل ما أخدت وقتها كان الطعم أعمق واللحم أطرى.":"A marinade needs time to reach the centre of the chicken, not just the surface. The longer it rests, the deeper the flavour and the more tender the meat.",
  "سيب اللحمة ترتاح بعد التسوية":"Let meat rest after cooking","ما تقطّعش اللحمة على طول وهي سخنة؛ سيبها ترتاح شوية عشان العصارة تتوزع جواها وتفضل طرية ومليانة طعم.":"Do not slice meat immediately while it is hot. Let it rest so the juices redistribute and it stays tender and full of flavour.",
  "جديد عندنا":"New here","العب واتعلم واطبخ":"Play, learn and cook","تحدي يومي، وعيادة لأخطاء المطبخ، وأدوات تحويل، ومعجم لهجات، ومنيو يتشير برابط واحد.":"A daily challenge, a clinic for kitchen mistakes, conversion tools, a dialect glossary and a menu you can share with one link.",
  "تكة اليوم":"Takka of the day","تحدي طبخ واحد كل يوم":"One cooking challenge every day","عيادة التكة":"Takka clinic","ليه الوصفة باظت؟":"Why did the recipe go wrong?",
  "أدوات التكة":"Takka tools","حاسبة البدائل":"Substitute calculator","المكون الناقص":"Missing ingredient","الكمية":"Quantity","من الفرن للقلاية الهوائية":"Oven to air fryer","حرارة الفرن بالدرجة (°م)":"Oven temperature (°C)","حرارة الفرن بالدرجة":"Oven temperature","الوقت بالدقيقة":"Time in minutes","أكواب لجرام":"Cups to grams","المكون":"Ingredient","أكواب":"Cups",
  "حاسبة بدائل مقاسة، وتحويل فرن لقلاية هوائية، وأكواب لجرام.":"Measured ingredient substitutes, oven-to-air-fryer conversion, and cups-to-grams.",
  "مفيش تحويل ثابت يناسب كل الأكلات والقلايات. النتيجة الحسابية مجرد نقطة بداية تقريبية؛ ابدأ بفحص الأكل بدري، وراقب اللون والنضج، وقلّب أو رجّ السلة عند الحاجة. استخدم ميزان حرارة للطعام عند الحاجة للتأكد من وصوله لدرجة الأمان المناسبة.":"There is no single conversion that works for every food and air fryer. This estimate is only a starting point. Check food early, monitor browning and doneness, and turn or shake the basket when needed. Use a food thermometer when appropriate to verify a safe internal temperature.",
  "اشترك في يوتيوب":"Subscribe on YouTube",
  "شوف الوصفات":"Browse recipes",
  "تابع وصفة وتكة على كل المنصات":"Follow Wasfa w Takka on all platforms",
  "وصفات مكتوبة بالمقادير وخطوات واضحة، وفيديو جديد كل يوم.":"Written recipes with measured ingredients and clear steps, plus a new video every day.",
  "صلوا على النبي ﷺ":"Peace and blessings be upon the Prophet ﷺ",
  "© 2026 وصفة وتكة — جميع الحقوق محفوظة.":"© 2026 Wasfa w Takka — All rights reserved.",
  "حاسبة بدائل مكونات مقاسة على كميتك، وتحويل حرارة ووقت الفرن للقلاية الهوائية، وتحويل الأكواب لجرام من وصفة وتكة.":"Measured ingredient-substitute calculator, oven-to-air-fryer temperature and time conversion, and cups-to-grams conversion from Wasfa w Takka.",
  "أدوات سريعة قبل ما تبدأ تطبخ":"Quick tools before you start cooking",
  "شوف الوصفات المكتوبة":"Browse written recipes",
  "أدوات التكة — بدائل وقلاية هوائية وأكواب لجرام | وصفة وتكة":"Takka Tools — Substitutes, Air Fryer and Cups to Grams | Wasfa w Takka",
  "بدائل وقلاية وأكواب لجرام":"Substitutes, air fryer and cup-to-gram conversions","معجم اللهجات":"Dialect glossary","المعدنوس هو إيه؟":"What is maadanous?",
  "المنيو":"Menu","شاركه برابط واحد":"Share it with one link",
  "🧊 عندك إيه في التلاجة؟":"🧊 What is in your fridge?","اختار المكونات اللي عندك وهنرشح لك وصفات من عندنا.":"Choose the ingredients you have and we will suggest recipes.",
  "لحمة":"Beef","جبنة":"Cheese","عدس":"Lentils","رز":"Rice","زبادي":"Yogurt","ثوم":"Garlic","سبانخ":"Spinach","مانجو":"Mango","سماق":"Sumac","شعير":"Barley","جريش":"Jareesh",
  "📩 عندك مكونات ومش عارف تعمل بيها إيه؟":"📩 Have ingredients but not sure what to make?",
  "اكتب اللي عندك في التلاجة وابعت لنا، وهنرد عليك بوصفة من مطبخ وصفة وتكة، وأحلى طلب كل أسبوع ممكن يبقى فيديو.":"Write what is in your fridge and send it to us. We will reply with a recipe from the Wasfa w Takka kitchen, and the best request each week may become a video.",
  "ابعت الطلب":"Send request","تابع وصفة وتكة":"Follow Wasfa w Takka",
  "نفس الوصفات والتكات على كل المنصات، اختار اللي بتفتحه كل يوم واشترك عشان يوصلك كل جديد.":"The same recipes and tips on every platform. Choose the one you open every day and subscribe for every new post.",
  "تابعنا على":"Follow us on","انضم للقناة":"Join the channel","أحدث الوصفات":"Latest recipes","فهرس الوصفات المكتوبة (33 وصفة فريدة)":"Written recipe index (33 unique recipes)",
  "واشتركوا وفعّلوا الإشعارات عشان يوصلكم كل جديد من وصفة وتكة":"Subscribe and turn on notifications to get every new recipe from Wasfa w Takka",
  "للتواصل مع البراند، تابعنا وراسلنا عبر منصات «وصفة وتكة» الرسمية في الروابط اللي فوق.":"To contact the brand, follow and message us through the official Wasfa w Takka platforms in the links above.",
  "— جميع الحقوق محفوظة.":"— All rights reserved.","ابدأ التصفح":"Start browsing","ابحث عن وصفة بالاسم":"Search for a recipe by name",
  "ابحث بالاسم أو بالمكون… سليق، دجاج، جبنة، برجر":"Search by name or ingredient… saleeg, chicken, cheese, burger","مسح البحث":"Clear search","تصفية حسب المطبخ":"Filter by cuisine",
  "مجموعات الوصفات":"Recipe groups","مثال: عندي دجاج وبطاطس وجبنة...":"Example: I have chicken, potatoes and cheese...","روابط سريعة":"Quick links",
  "اتنسخت المقادير ✓":"Ingredients copied ✓","ما قدرناش ننسخ تلقائياً، حدّد المقادير وانسخها يدوياً":"We could not copy automatically. Select the ingredients and copy them manually.",
  "اعمل منيو":"Make a menu","أدوات المطبخ":"Kitchen tools","كل وصفات وصفة وتكة":"All Wasfa w Takka recipes",
  "اختار وصفتك من القائمة، وهتلاقي المقادير والخطوات بالتفصيل في صفحة الوصفة. استخدم مربع البحث للوصول السريع.":"Choose your recipe from the list; you will find the detailed ingredients and steps on its recipe page. Use the search box for quick access.",
  "اللحوم والبرجر":"Meats and burgers","الدجاج":"Chicken","أطباق عربية ووصفات متنوعة":"Arabic dishes and assorted recipes",
  "مفيش وصفة مطابقة للبحث. جرّب كلمة تانية.":"No recipe matches your search. Try another word.",
  "وصفات مكتوبة بالمقادير وخطوات واضحة.":"Written recipes with ingredients and clear steps.","العودة إلى وصفة وتكة":"Back to Wasfa w Takka",
  "© 2026 وصفة وتكة — جميع الحقوق محفوظة.":"© 2026 Wasfa w Takka — All rights reserved.","التنقل الرئيسي":"Main navigation",
  "مثلاً: برجر، دجاج، صوص...":"For example: burger, chicken, sauce...",
  "نودلز لحم آسيوية بشرائح لحم وخضار ملونة":"Asian beef noodles with beef strips and colourful vegetables",
  "صوص ثوم باربكيو الكريمي اللامع في طبق":"Creamy glossy BBQ garlic sauce in a bowl",
  "طاجن لحمة بالبصل في فخار، قطع لحم طرية بصوص غني":"Beef and onion tagine in clay, tender beef pieces in a rich sauce",
  "أجنحة بافلو حارة لامعة مع صوص وكرفس":"Glossy spicy buffalo wings with sauce and celery",
  "صوص الجبنة الشيدر الذهبي الكريمي في طبق":"Golden creamy cheddar cheese sauce in a bowl",
  "مقلوبة ملكية بالدجاج والباذنجان بعد قلبها":"Royal chicken and eggplant maqluba after turning it out",
  "كاساديا دجاج مكسيكية بجبنة سايحة وحشوة متبلة":"Mexican chicken quesadillas with melted cheese and spiced filling",
  "قطع دجاج تندوري حمراء محمّرة ولامعة تُرفع بملقط من الشواية مع لهب خفيف وخبز نان وبصل وليمون":"Red roasted glossy chicken tandoori pieces lifted with tongs from the grill, with a small flame, naan bread, onion and lemon",
  "صوص مايونيز كزبرة ونعناع الأخضر الكريمي في طبق":"Creamy green coriander and mint mayonnaise sauce in a bowl",
  "قطعة دجاج كرسبي ذهبية مقرمشة":"A golden crispy chicken piece","صوص الثوم الأبيض الكريمي في طبق":"Creamy white garlic sauce in a bowl",
  "برجر دجاج مشوي بالخس والطماطم والمخلل":"Grilled chicken burger with lettuce, tomato and pickles",
  "الجريش النجدي":"Najdi jareesh","الكبة باللبن":"Kibbeh in yogurt sauce","كفتة على السيخ فوق الفحم":"Kofta on a skewer over charcoal",
  "شوربة عدس أصفر كريمية بالخضار تُرفع بالملعقة":"Creamy yellow lentil soup with vegetables, lifted with a spoon",
  "صوص المانجو الذهبي اللامع في طبق":"Glossy golden mango sauce in a bowl","البسطيلة المغربية":"Moroccan pastilla",
  "فيلي تشيز ستيك بجبنة سايحة":"Philly cheesesteak with melted cheese",
  "دجاجة شواية كاملة بجلد دهبي محمّر ولامع مع شرائح برتقال وليمون وروزماري":"A whole rotisserie chicken with glossy golden roasted skin, orange and lemon slices and rosemary",
  "السليق الطائفي":"Taif saleeg","تشيز كيك الكراميل المملح":"Salted caramel cheesecake",
  "أسياخ كباب لحم مفروم محمّرة ولامعة على الفحم مع دخان خفيف وجمر متوهج":"Roasted glossy minced-meat kebab skewers over charcoal with light smoke and glowing embers",
  "أسياخ شيش طاووق دجاج ذهبية فاتحة محمّرة مع صوص ثوم وبقدونس":"Light golden roasted chicken shish tawook skewers with garlic sauce and parsley",
  "سماش برجر البيت بجبنة سايحة":"Homemade smash burger with melted cheese",
  "300 جرام مكرونة جافة بصوص السبانخ الكريمي":"Pasta in creamy spinach sauce",
  "صوص السماق الوردي الخفيف وحبات السماق ظاهرة فيه في طبق":"Light pink sumac sauce with visible sumac in a bowl",
  "طبق تلبينة نبوية دافية بجانبه تمر":"A warm bowl of traditional talbina with dates beside it",
  "كبة ذهبية محشية باللحم تُقدَّم مع اللبن":"Golden meat-filled kibbeh served with yogurt sauce",
  "برياني دجاج بالرز البسمتي والزعفران والبصل المحمّر":"Chicken biryani with basmati rice, saffron and fried onions",
  "بسطيلة مغربية ذهبية مقطوعة يظهر حشو الدجاج واللوز، مرشوشة بالسكر البودرة والقرفة":"Golden Moroccan pastilla cut open showing chicken and almond filling, dusted with powdered sugar and cinnamon",
  "سليق طائفي: رز كريمي بالحليب فوقه دجاج محمّر":"Taif saleeg: creamy milk rice topped with roasted chicken",
  "جريش نجدي بالدجاج والمسمنة، قوامه كريمي ووشه مسمنة بالبصل والسمن":"Najdi jareesh with chicken and onion topping, creamy with onion and ghee on top",
  "تشيز كيك بالكراميل المملح والبيكان":"Cheesecake with salted caramel and pecans",
  "دجاجة مشوية كاملة بجلد ذهبي محمّر":"A whole roasted chicken with golden roasted skin",
  "دجاج بروست مقرمش ذهبي مع بطاطس":"Golden crispy broast chicken with potatoes",
  "إسكندر كباب تركي بصوص الطماطم والزبدة":"Turkish Iskender kebab with tomato sauce and butter"
  });


  Object.assign(translations,{
  "250 جرام بيض دون القشر (نحو ملعقتان كبيرتان نشا مذابتان في ربع كوب ماء بارد (بديل البيض لتكثيف الدغميرة))":"250 g egg substitute: 2 tbsp starch dissolved in ¼ cup cold water (to thicken the daghmira)",
  "20 جرام ملعقة كبيرة نشا إضافية مذابة في ملعقتين ماء بارد (بديل بياض البيض لربط اللبن) تقريباً":"About 20 g egg-white substitute: 1 tbsp extra starch dissolved in 2 tbsp cold water (to bind the yogurt sauce)"
  });
 var originalTitle=document.title;
 var monthNames={"يناير":"January","فبراير":"February","مارس":"March","أبريل":"April","مايو":"May","يونيو":"June","يوليو":"July","أغسطس":"August","سبتمبر":"September","أكتوبر":"October","نوفمبر":"November","ديسمبر":"December"};
 function translateDatePart(part){
  var m=part.match(/^(\d{1,2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)(?:\s+(\d{4}))?$/);
  if(m)return monthNames[m[2]]+" "+m[1]+(m[3]?", "+m[3]:"");
  m=part.match(/^(نزلت|تنزل|قريباً|قريبا)\s*(?:·\s*)?(\d{1,2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)(?:\s+(\d{4}))?$/);
  if(m)return (m[1]==="نزلت"?"Published ":(m[1]==="تنزل"?"Coming ":"Coming soon · "))+monthNames[m[3]]+" "+m[2]+(m[4]?", "+m[4]:"");
  if(part==="قريباً"||part==="قريبا")return "Coming soon";
  if(part==="نزلت · شاهدها دلوقتي")return "Published · Watch it now";
  return null;
 }
 function translateDurationPart(part){
  var m=part.match(/^(تحضير وتتبيل|تحضير|طهي)\s+نحو\s+(.+)$/);if(!m)return null;
  var label=m[1]==="طهي"?"Cook":(m[1]==="تحضير"?"Prep":"Prep & marinating"),rest=m[2],out=null;
  var mm=rest.match(/^(\d+)\s+ساعة\s+و(\d+)\s+دقيقة$/);if(mm)out=mm[1]+" hr "+mm[2]+" min";
  else if(mm=rest.match(/^(\d+)\s+ساعات?\s+و(\d+)\s+دقيقة$/))out=mm[1]+" hr "+mm[2]+" min";
  else if(mm=rest.match(/^(\d+)\s+ساعة$/))out=mm[1]+" hr";
  else if(mm=rest.match(/^(\d+)\s+دقيقة$/))out=mm[1]+" min";
  return out?label+": about "+out:null;
 }
 function translatePhrase(key){
  if(!key)return null;
  if(translations[key])return translations[key];
  var airTip="تكة القلاية: استخدم طبقة خفيفة زيت عند الحاجة، وافحص النضج مبكراً وقلّب الطعام. لا تستخدم نفس وقت أو حرارة الفرن تلقائياً.";
  if(key.length>airTip.length&&key.slice(-airTip.length)===airTip){var pre=translatePhrase(key.slice(0,-airTip.length).trim());if(pre)return pre+" Air-fryer tip: use a light coating of oil if needed, check for doneness early and turn the food. Do not automatically use the same time or temperature as an oven.";}
  var d=translateDatePart(key);if(d)return d;
  var dur=translateDurationPart(key);if(dur)return dur;
  var m;
  if(m=key.match(/^(?:تكفي|يكفي)\s+([\d٠-٩]+(?:\s*[–-]\s*[\d٠-٩]+)?)(?:\s+أشخاص?)?$/))return "Serves "+m[1].replace(/\s+/g,"")+" people";
  if(m=key.match(/^تصنع\s+(\d+)\s+شرائح$/))return "Makes "+m[1]+" slices";
  if(m=key.match(/^(\d+(?:[.,]\d+)?)\s+كيلو\s+(.+)$/)){var kr=translatePhrase(m[2]);if(kr)return m[1]+" kg "+kr;}
  if(m=key.match(/^(نصف|ربع|ثلاثة أرباع)\s+كيلو\s+(.+)$/)){var kr2=translatePhrase(m[2]);if(kr2)return (m[1]==="نصف"?"½":(m[1]==="ربع"?"¼":"¾"))+" kg "+kr2;}
  var halfKilo=[["ثلاثة أرباع كيلو",0.75],["نصف كيلو",0.5],["ربع كيلو",0.25]];
  for(var hk=0;hk<halfKilo.length;hk++){
   if(key.indexOf(halfKilo[hk][0])!==-1){
    var restoredKey=key.split(halfKilo[hk][0]).join("1 كيلو");
    var baseTr=translations[restoredKey]||translatePhrase(restoredKey);
    if(baseTr)return scaleEnglishIngredient(baseTr,halfKilo[hk][1]);
   }
  }
  if(m=key.match(/^قالب\s+(\d+)\s+سم$/))return m[1]+" cm pan";
  if(m=key.match(/^نحو\s+(\d+)\s+جرام$/))return "About "+m[1]+" g";
  if(m=key.match(/^(\d+)\s+دقيقة$/))return m[1]+" min";
  if(m=key.match(/^(\d+)\s+(?:وصفة|وصفات)(?:\s+فريدة)?$/))return m[1]+" recipes";
  if(m=key.match(/^عندي\s+(.+)$/)){var ing=translatePhrase(m[1]);if(ing)return "I have: "+ing;}
  if(m=key.match(/^شاهد فيديو\s+(.+)$/)){var t=translatePhrase(m[1]);if(t)return "Watch the "+t+" video";}
  if(m=key.match(/^شاهد\s+(.+)\s+على إنستجرام$/)){var t2=translatePhrase(m[1]);if(t2)return "Watch "+t2+" on Instagram";}
  if(m=key.match(/^افتح وصفة\s+(.+)\s+مكتوبة$/)){var t3=translatePhrase(m[1]);if(t3)return "Open the written "+t3+" recipe";}
  if(m=key.match(/^نسخ مقادير\s+(.+)$/)){var t4=translatePhrase(m[1]);if(t4)return "Copy ingredients for "+t4;}
  if(m=key.match(/^مشاركة\s+(.+)\s+على واتساب$/)){var t5=translatePhrase(m[1]);if(t5)return "Share "+t5+" on WhatsApp";}
  if(m=key.match(/^طباعة\s+(.+)\s+فقط$/)){var t6=translatePhrase(m[1]);if(t6)return "Print "+t6+" only";}
  if(m=key.match(/^تابعنا على\s+(.+)$/)){var t7=translatePhrase(m[1]);if(t7)return "Follow us on "+t7;}
  if(m=key.match(/^شاهد أحدث وصفة:\s*(.+)$/)){var t8=translatePhrase(m[1]);if(t8)return "Watch the latest recipe: "+t8;}
  if(m=key.match(/^اتنسخت مقادير «(.+)»، الصقها في أي مكان يعجبك$/)){var t10=translatePhrase(m[1]);if(t10)return "Ingredients for "+t10+" copied. Paste them wherever you like.";}
  if(m=key.match(/^(.+?)\s+—\s+أحدث وصفة من وصفة وتكة$/)){var t9=translatePhrase(m[1]);if(t9)return t9+" — the latest recipe from Wasfa w Takka";}
  if(m=key.match(/^(.+?)\s*\|\s*وصفة وتكة$/)){var left=translatePhrase(m[1])||translatePhrase(m[1].replace(/^طريقة عمل\s+/,""));if(left)return left+" | Wasfa w Takka";}

  if(/[\u0600-\u06FF]/.test(key)&&/\d/.test(key)){
   var skeleton=function(x){return String(x).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/\d+(?:[.,]\d+)?/g,"#").replace(/(كيلو(?:جرام)?|لتر|جرام|غرام|جم|ملليلتر|مل)/g,"U");};
   var sk=skeleton(key);
   if(!translatePhrase._skeletons){translatePhrase._skeletons={};Object.keys(translations).forEach(function(k){var s2=skeleton(k);if(s2.indexOf("#")!==-1&&!translatePhrase._skeletons[s2])translatePhrase._skeletons[s2]=k;});}
   var origKey=translatePhrase._skeletons[sk];
   if(origKey&&origKey!==key){
    var numsWithUnits=function(x){var out=[],re=/(\d+(?:[.,]\d+)?)\s*(كيلو(?:جرام)?|لتر|جرام|غرام|جم|ملليلتر|مل)?/g,m;var y=x.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});while(m=re.exec(y)){var v=parseFloat(m[1].replace(",","."));if(m[2]==="كيلو"||m[2]==="كيلوجرام"||m[2]==="لتر")v*=1000;out.push(String(v));}return out;};
    var origNums=numsWithUnits(origKey);
    var newNums=numsWithUnits(key);
    var ratio=null;
    for(var ni=0;ni<Math.min(origNums.length,newNums.length);ni++){var ov=parseFloat(origNums[ni].replace(",",".")),nv=parseFloat(newNums[ni].replace(",","."));if(ov&&Math.abs(nv/ov-1)>0.001){ratio=nv/ov;break;}}
    if(ratio)return scaleEnglishIngredient(translations[origKey],ratio);
    return translations[origKey];
   }
  }
  var remixFragments=[
   ["ملعقتان كبيرتان نشا مذابتان في ربع كوب ماء بارد (بديل البيض لتكثيف الدغميرة)","2 tbsp starch dissolved in ¼ cup cold water (egg substitute to thicken the daghmira)","البيض"],
   ["ملعقة كبيرة نشا إضافية مذابة في ملعقتين ماء بارد (بديل بياض البيض لربط اللبن)","1 tbsp extra starch dissolved in 2 tbsp cold water (egg-white substitute to bind the yogurt sauce)","بياض البيضة"],
   ["بديل البيض المحدد في المقادير","the egg substitute listed in the ingredients","بياض البيضة"],
   ["بديل البيض المحدد في المقادير","the egg substitute listed in the ingredients","البيض"],
   ["بديل بيض مناسب للوصفة؛ راجع القوام قبل الإضافة","a suitable egg substitute for this recipe; check the texture before adding","بيض"],
   ["سمن أو زيت نباتي (أرخص، والطعم أخف شوية)","ghee or vegetable oil (cheaper, slightly lighter flavour)","زبدة"],
   ["سمن عادي أو زيت (أرخص)","regular ghee or oil (cheaper)","سمن بلدي"],
   ["لوز شرائح أو سوداني محمص (أرخص)","flaked almonds or roasted peanuts (cheaper)","صنوبر"],
   ["جوز أو سوداني محمص (أرخص)","walnuts or roasted peanuts (cheaper)","بيكان"],
   ["حليب مع ملعقة نشا (أرخص، والقوام أخف)","milk with a spoonful of starch (cheaper, lighter texture)","كريمة"],
   ["جبن مثلثات أو قشطة (أرخص، والقوام أنعم)","cheese triangles or cream (cheaper, smoother texture)","جبن كريمي"],
   ["كركم للون (أرخص، من غير ريحة الزعفران)","turmeric for colour (cheaper, without saffron aroma)","زعفران"]
  ];
  for(var fi=0;fi<remixFragments.length;fi++){
   var frag=remixFragments[fi];
   if(key.indexOf(frag[0])!==-1){
    var restored=key.split(frag[0]).join(frag[2]);
    var base=translations[restored]||translatePhrase(restored);
    if(!base&&restored.indexOf("كريمة")!==-1){var alt=restored.replace("كريمة","كريمة طبخ");base=translations[alt]||translatePhrase(alt);}
    if(!base){var factors=[2,0.5,3,1/3];for(var fj=0;fj<factors.length&&!base;fj++){var f=factors[fj];var variant=restored.replace(/\d+(?:\.\d+)?/g,function(num){var v=parseFloat(num)/f;return String(Math.round(v*100)/100);});var vb=translations[variant];if(vb)base=scaleEnglishIngredient(vb,f);}}
    if(base){
     var enWord={"البيض":"the egg","بياض البيضة":"the egg white","بيض":"egg","زبدة":"butter","سمن بلدي":"baladi ghee","صنوبر":"pine nuts","بيكان":"pecans","كريمة":"cream","جبن كريمي":"cream cheese","زعفران":"saffron"}[frag[2]];
     if(frag[2]==="كريمة"&&base.toLowerCase().indexOf("cooking cream")!==-1)enWord="cooking cream";
     if(enWord&&base.toLowerCase().indexOf(enWord)!==-1){
      var idx=base.toLowerCase().indexOf(enWord);
      return base.slice(0,idx)+frag[1]+base.slice(idx+enWord.length);
     }
     return base+" ("+frag[1]+")";
    }
    var replaced=key.split(frag[0]).join(frag[1]);
    if(!/[\u0600-\u06FF]/.test(replaced))return replaced;
   }
  }
  if(key.indexOf("·")!==-1){
   var parts=key.split(/\s*·\s*/),done=[],ok=true,changed=false;
   for(var i=0;i<parts.length;i++){var part=parts[i].trim();if(!part)continue;var tr=translatePhrase(part);if(!tr){ok=false;break;}done.push(tr);if(tr!==part)changed=true;}
   if(ok&&changed)return done.join(" · ");
  }
  return null;
 }
 function localizeRatingWidget(){
  var w=document.getElementById("tiklocker-rating-widget");if(!w)return;
  var map=english?{"كيف تقيّمنا؟":"How would you rate us?","شكراً لملاحظاتك!":"Thank you for your feedback!","المتوسط:":"Average:","تقييمات)":"votes)","مدعوم من":"Powered by"}:{"How would you rate us?":"كيف تقيّمنا؟","Thank you for your feedback!":"شكراً لملاحظاتك!","Average:":"المتوسط:","votes)":"تقييمات)","Powered by":"مدعوم من"};
  var walker=document.createTreeWalker(w,NodeFilter.SHOW_TEXT),nodes=[],n;
  while(n=walker.nextNode())nodes.push(n);
  nodes.forEach(function(node){var out=node.nodeValue;Object.keys(map).forEach(function(k){out=out.split(k).join(map[k]);});
   if(!english){out=out.replace(/\bAverage\s*:/g,"المتوسط:").replace(/\bvotes\b/g,"تقييمات").replace(/Powered by/g,"مدعوم من").replace(/How would you rate us\?/g,"كيف تقيّمنا؟").replace(/Thank you for your feedback!/g,"شكراً لملاحظاتك!");}
   else{out=out.replace(/المتوسط\s*:/g,"Average:").replace(/تقييمات/g,"votes").replace(/مدعوم من/g,"Powered by").replace(/كيف تقيّمنا؟/g,"How would you rate us?").replace(/شكراً لملاحظاتك!/g,"Thank you for your feedback!");}
   if(node.nodeValue!==out)node.nodeValue=out;});
 }
  function translateTextNode(node,toEnglish){
  if(!node||!node.nodeValue)return;var raw=node.nodeValue,key,translated,state=originals.get(node);
  if(!raw.trim())return;
  if(!state){state={source:raw,last:raw};originals.set(node,state);}
  else if(raw!==state.last){
   var skel=function(x){return String(x).replace(/[\d½¼¾]+(?:[.,]\d+)?/g,"#");};
   if(toEnglish&&!/[\u0600-\u06FF]/.test(raw)&&!/[\u0600-\u06FF]/.test(state.last)&&skel(raw)===skel(state.last)){state.last=raw;return;}
   if(/[\u0600-\u06FF]/.test(raw)||!/[\u0600-\u06FF]/.test(state.source))state.source=raw;
  }
  var source=state.source;key=source.trim();
  var leading=source.match(/^\s*/)[0],trailing=source.match(/\s*$/)[0];
  translated=translatePhrase(key);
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
  var attrs=["alt","aria-label","title","placeholder","content"],nodes=[];
  if(root.nodeType===1)nodes.push(root);
  if(root.querySelectorAll)nodes=nodes.concat(Array.prototype.slice.call(root.querySelectorAll("[alt],[aria-label],[title],[placeholder]")));
  nodes.forEach(function(el){if(el.id==="wtThemeBtn")return;if(el.closest&&el.closest("#wasfa-translate"))return;attrs.forEach(function(a){if(!el.hasAttribute(a))return;
   if(a==="aria-label"&&el.classList&&el.classList.contains("ing-check")){
    var li=el.closest("li");var liText=li?li.textContent.trim():"";
    if(liText){var want=toEnglish?("I have: "+liText):("عندي "+liText);if(el.getAttribute(a)!==want)el.setAttribute(a,want);return;}
   }var v=el.getAttribute(a);if(!attrOriginals.has(el))attrOriginals.set(el,{});var store=attrOriginals.get(el);if(!(a in store)||(/[\u0600-\u06FF]/.test(v)&&v!==store[a]))store[a]=v;var original=store[a];var tr=translatePhrase(original);var next=toEnglish&&tr?tr:original;if(el.getAttribute(a)!==next)el.setAttribute(a,next);});});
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
  try{var q=new URLSearchParams(location.search).get("lang");if(q==="en"||q==="ar")return q;}catch(e){}
  try{var saved=localStorage.getItem("wt-language");if(saved==="en"||saved==="ar")return saved;}catch(e){}
  try{var sessionSaved=sessionStorage.getItem("wt-language");if(sessionSaved==="en"||sessionSaved==="ar")return sessionSaved;}catch(e){}
  return "ar";
 }
 function reflectLanguageInUrl(language){
  try{
   var u=new URL(location.href);
   if(u.searchParams.get("lang")!==language){u.searchParams.set("lang",language);history.replaceState(history.state,"",u.toString());}
  }catch(e){}
 }
 function syncLanguageButton(toEnglish){
  var btn=document.querySelector("#wasfa-translate .wt-globe");if(!btn)return;
  var label=toEnglish?"Switch to Arabic":"Switch to English";
  btn.textContent=toEnglish?"🌐 العربية":"🌐 English";
  btn.setAttribute("aria-label",label);btn.setAttribute("title",label);
 }
 function syncBrandAccessibility(toEnglish){
  document.querySelectorAll("a.brand,.hero h1,footer .brand,.brandline,.foot-brand").forEach(function(el){
   if(!el.dataset.wtBrandWrapped){
    if((el.getAttribute("aria-label")||"").indexOf("الصفحة الرئيسية")>-1)el.dataset.wtBrandHome="1";
    var visual=document.createElement("span");visual.className="wt-brand-visual";visual.setAttribute("aria-hidden","true");
    var needsGap=Array.prototype.slice.call(el.childNodes).filter(function(n){return n.nodeType===1||(n.nodeType===3&&n.textContent.trim());}).length>1;
    if(needsGap)visual.style.gap=".38em";
    Array.prototype.slice.call(el.childNodes).forEach(function(n,i,nodes){
     if(i>0&&n.nodeType===1&&nodes[i-1].nodeType===1)el.insertBefore(document.createTextNode(" "),n);
    });
    while(el.firstChild)visual.appendChild(el.firstChild);
    el.appendChild(visual);el.dataset.wtBrandWrapped="1";
   }
   if(!/^(A|H1)$/.test(el.tagName)&&!el.getAttribute("role"))el.setAttribute("role","img");
   var label=toEnglish?"Wasfa w Takka":"وصفة وتكة";
   if(el.dataset.wtBrandHome)label+=toEnglish?" — home":" — الصفحة الرئيسية";
   el.setAttribute("aria-label",label);
  });
 }
 function syncCopyright(toEnglish){
  var year;
  try{year=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Riyadh",year:"numeric"}).format(new Date());}
  catch(e){year=String(new Date().getFullYear());}
  var line=toEnglish?("© "+year+" Wasfa w Takka — All rights reserved."):("© "+year+" وصفة وتكة — جميع الحقوق محفوظة.");
  document.querySelectorAll("footer p").forEach(function(p){
   if(/^©/.test(p.textContent.trim())&&p.textContent!==line)p.textContent=line;
  });
 }
 function setLanguage(toEnglish,userInitiated){
  var nextLanguage=!!toEnglish;
  english=nextLanguage;document.documentElement.lang=english?"en":"ar";document.documentElement.dir=english?"ltr":"rtl";
  document.body.classList.toggle("wt-english",english);translateTree(document.body,english);translateAttributes(document.head,english);syncBrandAccessibility(english);syncCopyright(english);
   if(location.pathname.toLowerCase().endsWith("/garlic-sauce.html")){var recipeHeading=document.querySelector("main h1");if(recipeHeading&&recipeHeading.firstChild&&recipeHeading.firstChild.nodeType===3){var headingNode=recipeHeading.firstChild,headingArabic="طريقة عمل صوص الثوم",headingEnglish="Creamy Garlic Sauce",headingOutput=english?headingEnglish:headingArabic;var headingState=originals.get(headingNode)||{source:headingArabic,last:headingNode.nodeValue};headingState.source=headingArabic;headingState.last=headingOutput;originals.set(headingNode,headingState);headingNode.nodeValue=headingOutput;}}
  var ratingBox=document.querySelector(".rating-box"),ratingWidget=document.getElementById("tiklocker-rating-widget");
  [ratingBox,ratingWidget].forEach(function(el){if(el){el.setAttribute("lang",english?"en":"ar");el.setAttribute("dir",english?"ltr":"rtl");}});
  syncLanguageButton(english);
  var status=document.querySelector("#wasfa-translate .wt-status");
  if(status)status.textContent=english?"English is active on this page. Choose Arabic to switch back.":"اختَر English لعرض الصفحة بالإنجليزية.";
  var heading=document.querySelector("#wasfa-translate .wt-heading");
  if(heading)heading.textContent=english?"Site language":"لغة الموقع / Site language";
  var hint=document.querySelector("#wasfa-translate .wt-hint");
  if(hint)hint.textContent=english?"English is translated inside the site, without leaving the page.":"الترجمة الإنجليزية داخل الموقع، بدون مغادرة الصفحة.";
  document.title=english?(translatePhrase(originalTitle)||originalTitle):originalTitle;
  localizeRatingWidget();
  saveLanguagePreference(english?"en":"ar");reflectLanguageInUrl(english?"en":"ar");
  {
   document.querySelectorAll("a[href$='.html'],a[href*='.html?'],a[href*='.html#'],a[href$='/'],a[href*='/?']").forEach(function(a){
    var raw=a.getAttribute("href")||""; if(/^(?:https?:|mailto:|tel:|whatsapp:|#)/i.test(raw))return;
    if(!a.dataset.wtLanguageBase)a.dataset.wtLanguageBase=a.getAttribute("href");
    try{
     var link=new URL(a.dataset.wtLanguageBase,location.href);
     if(english)link.searchParams.set("lang","en");else link.searchParams.delete("lang");
     a.setAttribute("href",link.pathname.replace(location.pathname.replace(/[^/]*$/,""),"")+link.search+link.hash);
    }catch(e){}
   });
  }
  var wa=document.getElementById("waShare");if(wa){var h1=document.querySelector("h1");var shareTitle=h1?h1.textContent.trim():document.title;wa.href="https://wa.me/?text="+encodeURIComponent(shareTitle+" — "+(english?"Wasfa w Takka":"وصفة وتكة")+"\n"+location.href);}
   if(window.DISQUS&&typeof window.DISQUS.reset==="function"){
    var disqusSlug=location.pathname.split("/").pop().replace(/\.html?$/i,"");
    window.DISQUS.reset({reload:true,config:function(){
     this.page.url=location.origin+location.pathname;
     this.page.identifier="recipe-"+disqusSlug;
     this.language=english?"en":"ar";
    }});
   }
  if(userInitiated)window.dispatchEvent(new CustomEvent("wt:language-changed",{detail:{language:english?"en":"ar"}}));
 }
 function init(){
  var old=document.getElementById("wasfa-translate");if(!old){old=document.createElement("div");old.id="wasfa-translate";var host=document.querySelector("header")||document.body;host.insertBefore(old,host.firstChild);}var supportedPage=pageSupported(),initialEnglish=supportedPage&&getLanguagePreference()==="en";old.dataset.previewEnhanced="1";
  old.innerHTML='<button type="button" class="wt-globe" aria-label="'+(initialEnglish?"Switch to Arabic":"Switch to English")+'" title="'+(initialEnglish?"Switch to Arabic":"Switch to English")+'" aria-expanded="false" aria-controls="wasfa-language-panel">'+(initialEnglish?"🌐 العربية":"🌐 English")+'</button><section class="wt-panel" id="wasfa-language-panel" hidden><p class="wt-heading">'+(initialEnglish?"Site language":"لغة الموقع / Site language")+'</p><p class="wt-hint">'+(initialEnglish?"English is translated inside the site, without leaving the page.":"الترجمة الإنجليزية داخل الموقع، بدون مغادرة الصفحة.")+'</p><div class="wt-languages"><button type="button" class="wt-language wt-en" '+(supportedPage?'':'disabled')+'>English</button><button type="button" class="wt-language wt-ar">العربية</button></div><p class="wt-status" aria-live="polite">'+(initialEnglish?"English is active on this page. Choose Arabic to switch back.":(supportedPage?'اختَر English لعرض الصفحة بالإنجليزية.':'الترجمة الإنجليزية غير متاحة في الصفحة دي.'))+'</p></section>';
  var style=document.createElement("style");
  style.textContent='#wasfa-translate{position:relative;display:block;width:auto;max-width:100%;margin:10px;box-sizing:border-box;z-index:50;direction:rtl;box-sizing:border-box}#wasfa-translate .wt-globe{min-height:42px;border:1px solid #c9a227;border-radius:999px;background:#171008;color:#f5e6b8;padding:8px 14px;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-panel{position:static;width:min(420px,100%);margin-top:8px;padding:14px;border:1px solid #c9a227;border-radius:14px;background:#1a1408;color:#f5e6b8;box-sizing:border-box;z-index:10030;box-shadow:0 12px 32px #0005}#wasfa-translate .wt-heading{font-weight:800;margin:0 0 8px}#wasfa-translate .wt-hint,#wasfa-translate .wt-status{font-size:13px;line-height:1.7;margin:8px 0;overflow-wrap:anywhere}#wasfa-translate .wt-languages{display:flex;gap:8px}#wasfa-translate .wt-language{flex:1;min-height:40px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-language:disabled{opacity:.45;cursor:not-allowed}html[lang="en"] body,html[lang="en"] main,html[lang="en"] header,html[lang="en"] footer{direction:ltr!important;text-align:left!important}html[lang="en"] .rating-box{direction:ltr!important;text-align:left!important}html[lang="ar"] .rating-box{direction:rtl!important;text-align:right!important}html[lang="en"] .meta,html[lang="en"] .tip,html[lang="en"] .ing-sec,html[lang="en"] main section{direction:ltr!important;text-align:left!important}html[lang="en"] .btns,html[lang="en"] .recipe-actions,html[lang="en"] .plat-nav{direction:ltr!important}html[lang="en"] #wasfa-translate{direction:ltr!important}html[lang="en"] #wasfa-translate .wt-panel{text-align:left}html[lang="en"] ul,html[lang="en"] ol{padding-inline-start:1.5rem!important;padding-inline-end:0!important}@media(max-width:760px){#wasfa-translate{position:relative;top:auto;left:auto;width:auto;margin:10px;z-index:50}}#wasfa-translate .wt-globe{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:44px;padding:9px 17px;border:1px solid rgba(255,211,92,.85);background:linear-gradient(145deg,#2b1c0b,#171008);color:#ffe7a6;box-shadow:0 5px 18px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.08);font-size:.94rem;letter-spacing:.01em;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}#wasfa-translate .wt-globe:hover{transform:translateY(-1px);border-color:#ffe08a;box-shadow:0 8px 22px rgba(0,0,0,.3),0 0 0 3px rgba(232,184,75,.12)}#wasfa-translate .wt-globe:active{transform:scale(.98)}#wasfa-translate .wt-globe:focus-visible,#wasfa-translate .wt-language:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}#wasfa-translate .wt-panel{border-color:rgba(255,211,92,.72);border-radius:18px;background:linear-gradient(155deg,#2a1b0b,#171008);box-shadow:0 16px 38px rgba(0,0,0,.38);backdrop-filter:blur(12px)}#wasfa-translate .wt-heading{font-size:1rem;color:#ffe08a}#wasfa-translate .wt-language{min-height:44px;border-radius:12px;background:#211609;border-color:rgba(232,184,75,.5);transition:background .18s ease,border-color .18s ease,transform .18s ease}#wasfa-translate .wt-language:hover:not(:disabled){border-color:#ffd35c;transform:translateY(-1px)}html[lang="en"] #wasfa-translate .wt-en,html[lang="ar"] #wasfa-translate .wt-ar{background:linear-gradient(135deg,#f3c75d,#d99a27);border-color:#ffe08a;color:#241605;box-shadow:0 3px 10px rgba(232,184,75,.2)}@media(prefers-reduced-motion:reduce){#wasfa-translate .wt-globe,#wasfa-translate .wt-language{transition:none}#wasfa-translate .wt-globe:hover,#wasfa-translate .wt-language:hover{transform:none}}.wt-brand-visual{display:inline-flex;align-items:baseline;gap:.38em}';
  document.head.appendChild(style);
  var panel=old.querySelector(".wt-panel"),toggle=old.querySelector(".wt-globe");
  toggle.addEventListener("click",function(){if(!supportedPage&&!english)return;panel.hidden=true;toggle.setAttribute("aria-expanded","false");setLanguage(!english,true);syncLanguageButton(english);});
  old.querySelector(".wt-en").addEventListener("click",function(){if(!supportedPage)return;panel.hidden=true;toggle.setAttribute("aria-expanded","false");setLanguage(true,true);syncLanguageButton(true);});
  old.querySelector(".wt-ar").addEventListener("click",function(){panel.hidden=true;toggle.setAttribute("aria-expanded","false");setLanguage(false,true);syncLanguageButton(false);});
  document.addEventListener("click",function(e){if(!old.contains(e.target)){panel.hidden=true;toggle.setAttribute("aria-expanded","false");}});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!panel.hidden){panel.hidden=true;toggle.setAttribute("aria-expanded","false");toggle.focus();}});
  syncBrandAccessibility(initialEnglish);syncCopyright(initialEnglish);syncLanguageButton(initialEnglish);
  if(initialEnglish)setLanguage(true);
  new MutationObserver(function(records){
   records=records.slice().sort(function(a,b){return (a.type==="attributes"?1:0)-(b.type==="attributes"?1:0);});
   records.forEach(function(rec){
    if(rec.type==="attributes"){
     if(english&&rec.target.nodeType===1)translateAttributes(rec.target,true);
     return;
    }
    if(rec.type==="characterData"){if(english)translateTextNode(rec.target,true);return;}
    rec.addedNodes.forEach(function(n){
     if(n.nodeType===1&&(n.id==="tiklocker-rating-widget"||n.querySelector&&n.querySelector("#tiklocker-rating-widget")))localizeRatingWidget();
     if(english&&(n.nodeType===1||n.nodeType===3))translateTree(n,true);
    });
   });
   localizeRatingWidget();
  }).observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["alt","aria-label","title","placeholder"]});
  window.addEventListener("pageshow",function(ev){
   if(!ev.persisted)return;
   var pref=getLanguagePreference();
   if(supportedPage&&(pref==="en")!==english)setLanguage(pref==="en",true);
   else if(supportedPage)setLanguage(english,true);
  });
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
/*wt-fix: scoped incremental localization to avoid rescanning the full page on every DOM mutation */
(function(){
var M={
"▶ شاهد أحدث وصفة":"▶ Watch the latest recipe",
"شاهد أحدث وصفة":"Watch the latest recipe",
"✉ اشترك في القناة":"✉ Subscribe to the channel",
"اشترك في القناة":"Subscribe to the channel",
"اشترك الآن":"Subscribe now","شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube","شاهد أحدث وصفة: الكبة باللبن":"Watch the latest recipe: Kibbeh bil Laban","الكبة باللبن":"Kibbeh bil Laban",
"صلوا على النبي ﷺ واشتركوا ليصلكم جديد الوصفات":"Subscribe to get every new recipe"
};
function ensurePhoneFix(){
if(!document.getElementById("wt-phone-fix")){
var s=document.createElement("style");s.id="wt-phone-fix";
s.textContent="#wasfa-translate{position:relative!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;inset-inline-start:auto!important;width:auto!important;max-width:calc(100vw - 20px)!important;margin:10px!important;z-index:50!important;pointer-events:auto!important;touch-action:manipulation}#wasfa-translate button{pointer-events:auto!important;touch-action:manipulation;position:relative;z-index:51!important}#wasfa-translate .wt-panel{pointer-events:auto!important;touch-action:manipulation;position:static!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;inset-inline-start:auto!important;width:min(420px,100%)!important;max-width:100%!important;margin-top:8px!important;box-sizing:border-box!important;z-index:51!important}";
document.head.appendChild(s);
}
}
function isEnglish(){return document.documentElement.lang==="en"||document.body.classList.contains("wt-english");}
function translateText(node){
if(!node||node.nodeType!==3)return;
var value=node.nodeValue,trimmed=value.trim();
if(M[trimmed])node.nodeValue=value.replace(trimmed,M[trimmed]);
}
function translateLabels(root){
if(!root||root.nodeType!==1)return;
if(root.hasAttribute("aria-label")){
var own=root.getAttribute("aria-label");if(M[own])root.setAttribute("aria-label",M[own]);
}
root.querySelectorAll("[aria-label]").forEach(function(el){
var value=el.getAttribute("aria-label");if(M[value])el.setAttribute("aria-label",M[value]);
});
}
function translateAdded(root){
if(!isEnglish()||!root)return;
if(root.nodeType===3){translateText(root);return;}
if(root.nodeType!==1)return;
var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node;
while(node=walker.nextNode())translateText(node);
translateLabels(root);
}
function fixInitial(){
ensurePhoneFix();
if(isEnglish())translateAdded(document.body);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fixInitial,{once:true});
else fixInitial();
new MutationObserver(function(records){
var fullRefresh=false;
records.forEach(function(record){
if(record.type==="attributes"){
if(record.target===document.documentElement||record.target===document.body)fullRefresh=true;
return;
}
if(record.type==="characterData"){
if(isEnglish())translateText(record.target);
return;
}
record.addedNodes.forEach(function(node){translateAdded(node);});
});
if(fullRefresh)fixInitial();
}).observe(document.documentElement,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["lang","class"]});
})();