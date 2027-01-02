/* Arabic is the preview default: only an explicit ?lang=en opens English.
   A saved English preference from an earlier test must not turn the base
   Arabic address English or stack bilingual recipe sections. */
(function(){try{var q=new URLSearchParams(location.search).get('lang');if(q!=='en'){document.documentElement.lang='ar';document.documentElement.dir='rtl';document.documentElement.classList.remove('wt-en-loading','wt-en-pending');if(document.body)document.body.classList.remove('en','wt-english');}}catch(e){}})();
/* وصفة وتكة — ريمكس التكة + قراءة صوتية + منيو */
window.__wtPlusVersion="20261223ah";

/* fix-dec24: shared shopping-merge helper, legacy ing-sec tagging, and
   shopBox delete sync. Runs first so every module below sees the same
   ingredient section and the same merge rules. */
(function(){
"use strict";
function asciiDigits(s){
  return String(s||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
    .replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});
}
var UNITS=[
  ["كيلو\\s*جرام|كيلوجرام|كيلو|كجم|kg","g",1000,"كيلو"],
  ["جرامات|جراماً|جرام|غرامات|غراماً|غرام|جم|غ|grams?|g","g",1,"جرام"],
  ["لترات|لتر|liters?|litres?|l","ml",1000,"لتر"],
  ["ملليلترات|ملليلتر|مل|ml","ml",1,"مل"],
  ["ملعقة\\s+كبيرة|ملاعق\\s+كبيرة|tablespoons?|tbsp","tbsp",1,"ملعقة كبيرة"],
  ["ملعقة\\s+صغيرة|ملاعق\\s+صغيرة|teaspoons?|tsp","tsp",1,"ملعقة صغيرة"],
  ["ملعقة|ملاعق","spoon",1,"ملعقة"],
  ["أكواب|كوب|cups?","cup",1,"كوب"],
  ["حبات|حبة","haba",1,"حبة"],
  ["فصوص|فص|cloves?","clove",1,"فص"],
  ["بيضات|بيضة|eggs?","egg",1,"بيضة"],
  ["شرائح|شريحة|slices?","slice",1,"شريحة"],
  ["قطع|قطعة|pieces?","piece",1,"قطعة"],
  ["بصلات|بصلة","onion",1,"بصلة"],
  ["ورقات|ورقة","leaf",1,"ورقة"],
  ["ليمونات|ليمونة","lemon",1,"ليمونة"],
  ["علب|علبة|cans?","can",1,"علبة"],
  ["أكياس|كيس|bags?","bag",1,"كيس"],
  ["أرغفة|رغيف","loaf",1,"رغيف"],
  ["حزم|حزمة","bunch",1,"حزمة"],
  ["أعواد|عود","stick",1,"عود"],
  ["ثمرات|ثمرة","fruit",1,"ثمرة"],
  ["قرون|قرن","pod",1,"قرن"],
  ["رؤوس|رأس","head",1,"رأس"],
  ["مثلثات|مثلث|triangles?","triangle",1,"مثلث"],
  ["صدور|صدر","breast",1,"صدر"],
  ["رشات|رشة","pinch",1,"رشة"],
  ["عصرات|عصرة","squeeze",1,"عصرة"],
  ["مكعبات|مكعب","cube",1,"مكعب"],
  ["ظروف|ظرف","packet",1,"ظرف"],
  ["حفنات|حفنة","handful",1,"حفنة"],
  ["ساندويتشات|ساندويتش","sandwich",1,"ساندويتش"],
  ["حصص|حصة|servings?","serving",1,"حصة"]
];
var unitAlt=UNITS.map(function(u){return "(?:"+u[0]+")";}).join("|");
var NUM="\\d+(?:[.,]\\d+)?";
var AMOUNT="(?:("+NUM+")\\s*(?:إلى|–|—|-)\\s*("+NUM+")|("+NUM+")\\s*\\/\\s*("+NUM+")|("+NUM+")\\s*([½¼¾])|([½¼¾])|(ثلاثة\\s+أرباع|نصف|ربع|ثلث)|("+NUM+"))";
var amountRe=new RegExp(AMOUNT+"\\s*("+unitAlt+")(?=$|[\\s،,:؛).»\\]])","gi");
function unitInfo(raw){
  var u=String(raw||"").toLowerCase().replace(/\s+/g," ");
  for(var i=0;i<UNITS.length;i++){
    if(new RegExp("^(?:"+UNITS[i][0]+")$","i").test(u))
      return {key:UNITS[i][1],factor:UNITS[i][2],display:UNITS[i][3]};
  }
  return null;
}
function glyphVal(g){return g==="½"?0.5:(g==="¼"?0.25:0.75);}
function wordVal(w){
  w=String(w||"").replace(/\s+/g," ");
  return w==="نصف"?0.5:(w==="ربع"?0.25:(w==="ثلث"?1/3:0.75));
}
function parseAmounts(text){
  var t=asciiDigits(text),out=[],m;
  /* fix-dec24b: compound amounts like «100+100 جرام» are one total (200),
     not just the second 100. Parse them as a single amount spanning the
     whole compound so index/raw stay true to the original text. */
  var compoundSpans=[];
  var compoundRe=/(\d+(?:[.,]\d+)?)\s*\+\s*(\d+(?:[.,]\d+)?)\s*(كيلو\s*جرام|كيلوجرام|كيلو|كجم|جراماً|جرام|غرام|جم|ملليلتر|مل|لتر|kg|g|ml|l)(?=$|[\s،,:؛).»\]])/gi;
  var cm;
  while((cm=compoundRe.exec(t))!==null){
    var cinfo=unitInfo(cm[3]);if(!cinfo)continue;
    var cq=parseFloat(cm[1].replace(",","."))+parseFloat(cm[2].replace(",","."));
    compoundSpans.push([cm.index,cm.index+cm[0].length]);
    out.push({index:cm.index,length:cm[0].length,raw:cm[0],qty:cq,qtyMax:cq,
      unitKey:cinfo.key,factor:cinfo.factor,display:cinfo.display,
      baseQty:cq*cinfo.factor,baseQtyMax:cq*cinfo.factor});
  }
  amountRe.lastIndex=0;
  while((m=amountRe.exec(t))!==null){
    if(compoundSpans.some(function(sp){return m.index>=sp[0]&&m.index<sp[1];}))continue;
    var info=unitInfo(m[10]);
    if(!info)continue;
    var qty,qtyMax;
    if(m[1]!==undefined){qty=parseFloat(m[1].replace(",","."));qtyMax=parseFloat(m[2].replace(",","."));}
    else if(m[3]!==undefined){qty=qtyMax=parseFloat(m[3])/parseFloat(m[4]);}
    else if(m[5]!==undefined){qty=qtyMax=parseFloat(m[5].replace(",","."))+glyphVal(m[6]);}
    else if(m[7]!==undefined){qty=qtyMax=glyphVal(m[7]);}
    else if(m[8]!==undefined){qty=qtyMax=wordVal(m[8]);}
    else{qty=qtyMax=parseFloat(String(m[9]).replace(",","."));}
    if(!isFinite(qty)||!isFinite(qtyMax))continue;
    out.push({index:m.index,length:m[0].length,raw:m[0],qty:qty,qtyMax:qtyMax,
      unitKey:info.key,factor:info.factor,display:info.display,
      baseQty:qty*info.factor,baseQtyMax:qtyMax*info.factor});
    if(m[0].length===0)amountRe.lastIndex++;
  }
  out.sort(function(a,b){return a.index-b.index;});
  return out;
}
function fmtQty(n){
  var v=Math.round(n*100)/100;
  return String(v);
}
function amountText(total,totalMax,unitKey,firstDisplay){
  var display=firstDisplay,div=1;
  if(unitKey==="g"&&total>=1000){display="كيلو";div=1000;}
  else if(unitKey==="ml"&&total>=1000){display="لتر";div=1000;}
  if(Math.abs(totalMax-total)>0.001)
    return fmtQty(total/div)+"–"+fmtQty(totalMax/div)+" "+display;
  return fmtQty(total/div)+" "+display;
}
function keyFor(item,keyFn){
  var parses=parseAmounts(item);
  if(parses.length===1)return keyFn(item)+"|"+parses[0].unitKey;
  if(parses.length>1)return "raw|"+String(item).replace(/\s+/g," ").trim().toLowerCase();
  return keyFn(item)+"|noqty";
}
/* Same ingredient + same unit (after كيلو/لتر conversion) is summed, never
   dropped; different units or unparseable lines are kept as their own row. */
function mergeItems(items,keyFn){
  var order=[],byKey={};
  (items||[]).forEach(function(item){
    item=String(item||"").replace(/\s+/g," ").trim();
    if(!item)return;
    var key=keyFor(item,keyFn),parses=parseAmounts(item);
    if(!byKey[key]){
      byKey[key]={first:item,parse:parses.length===1?parses[0]:null,count:0,total:0,totalMax:0};
      order.push(byKey[key]);
    }
    var g=byKey[key];g.count++;
    if(g.parse&&parses.length===1){g.total+=parses[0].baseQty;g.totalMax+=parses[0].baseQtyMax;
      /* cx: sane cap — a summed total past 50kg/50L (or 1000 count units)
         is legacy doubling corruption, not a recipe; keep the largest
         single amount instead of compounding it on every load. */
      var cap=(g.parse.unitKey==="g"||g.parse.unitKey==="ml")?50000:1000;
      if(g.totalMax>cap){g.total=Math.max(g.parse.baseQty,parses[0].baseQty);g.totalMax=Math.max(g.parse.baseQtyMax,parses[0].baseQtyMax);g.parse=parses[0].baseQtyMax>=g.parse.baseQtyMax?parses[0]:g.parse;g.first=item;}}
  });
  return order.map(function(g){
    if(g.count===1||!g.parse)return g.first;
    var p=g.parse;
    return g.first.slice(0,p.index)+
      amountText(g.total,g.totalMax,p.unitKey,p.display)+
      g.first.slice(p.index+p.length);
  });
}
window.__wtShopMerge={parseAmounts:parseAmounts,mergeItems:mergeItems,keyFor:keyFor};

/* Legacy recipes without .ing-sec (broast and friends): tag the first
   Arabic ingredients section so scale/shopping/checklist modules find it.
   The duplicated English section is never tagged. */
try{
  if(/\/recipes\/[^\/]+\.html$/i.test(location.pathname)&&
     !document.querySelector(".ing-sec")){
    var secs=Array.prototype.slice.call(document.querySelectorAll("main section"));
    for(var i=0;i<secs.length;i++){
      var sec=secs[i],h=sec.querySelector("h2,h3");
      if(!h||!sec.querySelector("li"))continue;
      if(sec.classList.contains("lang-en")||sec.classList.contains("matazeez-en"))continue;
      if(sec.closest('[lang="en"],article#en'))continue;
      if(!/المقادير|المكونات/.test(h.textContent))continue;
      sec.classList.add("ing-sec");
      sec.setAttribute("data-wt-ing-sec","legacy");
      break;
    }
  }
}catch(e){}

/* Old shopBox delete/clear only touched wt-shop, so normalize() resurrected
   the group from wasfa-shopping. Intercept the click (capture, before the
   page handler), then prune the flat store to match what was deleted. */
function cleanTitle(s){
  return asciiDigits(s).toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,"")
    .replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
    .replace(/^طريقة عمل\s*/,"").replace(/[،,:؛()«»"'\/\\|—–-]+/g," ")
    .replace(/\s+/g," ").trim();
}
document.addEventListener("click",function(ev){
  var t=ev.target;
  if(!t||!t.closest)return;
  var box=t.closest("#shopBox");
  if(!box)return;
  var delBtn=t.closest("[data-del]");
  var btn=t.closest("button");
  var isClear=!delBtn&&btn&&/فضّي|فضي|تفريغ|امسح القائمة|Clear/.test(btn.textContent||"");
  if(!delBtn&&!isClear)return;
  var groups=[];
  try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
  if(!Array.isArray(groups))groups=[];
  var deleted=null;
  if(delBtn){
    var idx=parseInt(delBtn.getAttribute("data-del"),10);
    if(groups[idx])deleted=groups[idx];
    else{
      var h3=delBtn.closest("h3");
      deleted={title:h3?h3.textContent.replace(/احذف المجموعة|Delete group/g,"").trim():"",items:[]};
    }
  }
  setTimeout(function(){
    try{
      var now=[];
      try{now=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
      if(!Array.isArray(now))now=[];
      if(isClear){
        if(now.length)return; /* page handler did not clear; do not prune */
        localStorage.setItem("wasfa-shopping","[]");
      }else if(deleted){
        var stillThere=now.some(function(g){
          return g&&cleanTitle(g.title||"")===cleanTitle(deleted.title||"")&&
            JSON.stringify(g.items||[])===JSON.stringify(deleted.items||[]);
        });
        if(stillThere)return;
        var flat=[];
        try{flat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");}catch(e){}
        if(!Array.isArray(flat))flat=[];
        var titleKey=cleanTitle(deleted.title||"");
        var matched=flat.some(function(x){return x&&cleanTitle(x.recipe||"")===titleKey;});
        var itemSet={};
        (deleted.items||[]).forEach(function(it){itemSet[String(it).replace(/\s+/g," ").trim()]=1;});
        flat=flat.filter(function(x){
          if(!x)return false;
          if(matched)return cleanTitle(x.recipe||"")!==titleKey;
          return !itemSet[String(x.item||"").replace(/\s+/g," ").trim()];
        });
        localStorage.setItem("wasfa-shopping",JSON.stringify(flat));
      }
      window.dispatchEvent(new CustomEvent("wt:shopping-updated"));
    }catch(e){}
  },0);
},true);
})();
(function(){
"use strict";

function esc(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var path=location.pathname;
if(path.indexOf('/recipes/')===-1)return;
var slug=path.split('/').pop().replace('.html','');
var ingSec=document.querySelector('.ing-sec')||document.getElementById('ingredients')||Array.prototype.slice.call(document.querySelectorAll('section')).filter(function(s){var h=s.querySelector('h2');return h&&/المقادير|المكونات/.test(h.textContent)&&s.querySelector('li');})[0];
if(!ingSec)return;
var lis=Array.prototype.slice.call(ingSec.querySelectorAll('li'));
var originals=lis.map(function(li){return li.innerHTML;});
var steps=[];
document.querySelectorAll('section ol li').forEach(function(li){if(!li.closest('.recipe-en'))steps.push(li);});
var panel=document.createElement('section');
panel.className='takka-plus';panel.id='remix';
panel.innerHTML='<h2>ريمكس التكة</h2><p>عدّل الوصفة على ظروفك، والتغيير هيتعلّم بالأصفر. الأصل دايماً موجود بزر الرجوع.</p>'
+'<div class="tp-btns">'
+'<button type="button" data-remix="noegg">من غير بيض</button>'
+'<button type="button" data-remix="cheap">أرخص</button>'
+'<button type="button" data-remix="airfryer">في القلاية الهوائية</button>'
+'<button type="button" data-remix="reset">ارجع للأصل</button></div>'
+'<p class="tp-note" id="tpNote" aria-live="polite">اختار تعديل وهنظبط لك المقادير والخطوات.</p>'
+'<div class="tp-btns tp-listen-btns"><button type="button" id="tpSpeak">اسمع الخطوات</button>'
+'<button type="button" id="tpPrev" hidden>السابق</button>'
+'<button type="button" id="tpNext" hidden>التالي</button>'
+'<button type="button" id="tpPause" hidden>إيقاف مؤقت</button>'
+'<button type="button" id="tpStop" hidden>إيقاف</button>'
+'<button type="button" id="tpMenu" class="tp-listen-extra">ضيف الوصفة دي للمنيو</button>'
+'<a class="tp-listen-extra" href="../glossary.html" style="align-self:center;font-weight:800">مكون مش فاهمه؟ شوف معجم اللهجات</a></div>';
ingSec.parentNode.insertBefore(panel,ingSec.nextSibling);panel.appendChild(panel.querySelector('#tpNote'));
/* شريط استماع مستقل تماماً خارج حاوية الريمكس */
var listenBar=document.createElement('section');listenBar.id='tpListenBar';listenBar.className='tp-listen-bar';listenBar.hidden=true;
listenBar.setAttribute('aria-label','التحكم في الاستماع');
listenBar.innerHTML='<p id="tpListenStatus" aria-live="polite"></p><div class="tp-listen-controls"></div>';
panel.parentNode.insertBefore(listenBar,panel.nextSibling);
var listenStatus=listenBar.querySelector('#tpListenStatus'),listenControls=listenBar.querySelector('.tp-listen-controls');
['tpPrev','tpNext','tpPause','tpStop'].forEach(function(id){listenControls.appendChild(panel.querySelector('#'+id));});
var listenClose=document.createElement('button');listenClose.type='button';listenClose.id='tpListenClose';listenClose.textContent='إغلاق';listenClose.hidden=true;listenControls.appendChild(listenClose);
listenClose.addEventListener('click',function(){listenBar.hidden=true;listenClose.hidden=true;});
var note=panel.querySelector('#tpNote');
var stepOriginals=steps.map(function(li){return li.innerHTML;});
function enNow2(){return (document.documentElement.lang||'').toLowerCase().indexOf('en')===0;}
function reset(){var en=enNow2(),arOrig=/[\u0600-\u06FF]/.test(originals.join(' '));if(en===arOrig){originals=lis.map(function(li){return li.innerHTML;});stepOriginals=steps.map(function(li){return li.innerHTML;});}lis.forEach(function(li,i){var cb=li.querySelector('.ing-check');li.innerHTML=originals[i];li.classList.remove('wt-swapped');});steps.forEach(function(li,i){li.innerHTML=stepOriginals[i];li.style.outline='';});}
function mark(li,text){var cb=li.querySelector('.ing-check');li.classList.add('wt-swapped');li.innerHTML='<mark>'+esc(text)+'</mark>';if(cb)li.insertBefore(cb,li.firstChild);}
function syncRecipeState(){lis.forEach(function(li){li.dataset.orig=li.textContent.trim();});window.dispatchEvent(new CustomEvent('wt:recipe-content-updated'));}
var CHEAP_EN=[[/\bbutter\b/gi,'vegetable ghee (same amount, lighter flavour)'],[/pine nuts/gi,'flaked almonds or roasted peanuts (cheaper)'],[/pecans?/gi,'walnuts or roasted peanuts (cheaper)'],[/whipping cream|cooking cream|\bcream\b/gi,'milk with 8 g starch (cheaper, lighter texture)'],[/cream cheese/gi,'processed cheese triangles or cream (cheaper, softer texture)'],[/saffron/gi,'turmeric for colour (cheaper, without saffron aroma)']];
var CHEAP=[[/زبدة/g,'سمن نباتي (بدل الزبدة بنفس الكمية، والطعم أخف)'],[/سمن بلدي/g,'سمن نباتي (بدل البلدي بنفس الكمية)'],[/صنوبر/g,'لوز شرائح أو سوداني محمص (أرخص)'],[/بيكان/g,'جوز أو سوداني محمص (أرخص)'],[/كريمة خفق|كريمة طبخ|كريمة/g,'حليب مع 8 جرام نشا (أرخص، والقوام أخف)'],[/جبن كريمي/g,'جبن مثلثات أو قشطة (أرخص، والقوام أنعم)'],[/زعفران/g,'كركم للون (أرخص، من غير ريحة الزعفران)']];
var EGG=/(^|[^\u0621-\u064A])((?:و|ب)?(?:ال)?(?:بيضتان|بيضتين|بيضات|بيضة|بيض))(?![\u0621-\u064A])|\beggs?\b/i;
var EGGPHRASE=/(^|[^\u0621-\u064A])((?:صفار |بياض )?(?:ال)?(?:بيضتان|بيضتين|بيضات|بيضة|بيض)(?: واحدة| كبيرة| كبير| مخفوق)?)(?![\u0621-\u064A])(\s*\d+\s*(?:جم|جرام))?/;
(function(){
  var title=(document.querySelector('h1')||{}).textContent||'';
  function any(list,re){return list.some(function(n){return re.test(n.textContent);});}
  var can={noegg:any(lis,EGG)&&!EGG.test(title),
    cheap:CHEAP.concat(CHEAP_EN).some(function(p){var r=new RegExp(p[0].source,p[0].flags.replace('g',''));return any(lis,r);}),
    airfryer:any(steps,/(^|[^\u0621-\u064A])(?:في الفرن|بالفرن|الفرن|اقلي|اقلِ|قلي)|\boven\b|deep.?fry/i)&&!/لقيمات|زلابية|عوامة|لقمة القاضي/.test(title)};
  Object.keys(can).forEach(function(k){var b=panel.querySelector('[data-remix="'+k+'"]');if(b)b.hidden=!can[k];});
  if(!can.noegg&&!can.cheap&&!can.airfryer){panel.querySelector('.tp-btns').hidden=true;panel.querySelector('h2').hidden=true;panel.querySelector('p').hidden=true;note.hidden=true;}
})();
function remix(kind){
  reset();
  panel.querySelectorAll('[data-remix]').forEach(function(b){b.classList.toggle('on',b.dataset.remix===kind);});
  var changed=0;
  if(kind==='reset'){syncRecipeState();note.textContent=enNow2()?'Back to the original recipe as it was.':'رجعنا للوصفة الأصلية زي ما هي.';return;}
  if(kind==='noegg'){
    var eggSwap=enNow2()?(slug==='kibbeh-bil-laban'?'8 g extra starch dissolved in 30 g cold water (egg-white substitute to bind the yogurt)':(slug==='moroccan-pastilla'?'16 g starch dissolved in 60 g cold water (egg substitute to thicken the daghmira)':'a suitable egg substitute for this recipe; check the texture before adding')):slug==='kibbeh-bil-laban'
      ?'8 جرام نشا إضافية مذابة في 30 جرام ماء بارد (بديل بياض البيض لربط اللبن)'
      :(slug==='moroccan-pastilla'
        ?'16 جرام نشا مذابة في 60 جرام ماء بارد (بديل البيض لتكثيف الدغميرة)'
        :'بديل بيض مناسب للوصفة؛ راجع القوام قبل الإضافة');
    lis.forEach(function(li){
      var t=li.textContent;
      if(!EGG.test(t))return;
      var g=(t.match(/(\d+)\s*(?:جم|جرام|g\b)/)||[])[1],n=(t.match(/(\d+)\s*(?:بيض|eggs?)/i)||[])[1];
      g=g||String((n?+n:(/بيضتان|بيضتين/.test(t)?2:1))*50);
      if(enNow2())mark(li,slug==='kibbeh-bil-laban'||slug==='moroccan-pastilla'?eggSwap:t.replace(/(?:\d+\s*g\s*)?(?:\d+\s*)?(?:large\s+)?(?:egg whites?|eggs?)/i,g+' g plain yogurt (egg substitute)'));
      else mark(li,slug==='kibbeh-bil-laban'||slug==='moroccan-pastilla'?eggSwap:t.replace(EGGPHRASE,function(m,pre){return pre+'زبادي '+g+' جم (بديل البيض)';}));
      changed++;
    });
    steps.forEach(function(li){
      var t=li.textContent;
      if(EGG.test(t)){
        var special=slug==='kibbeh-bil-laban'||slug==='moroccan-pastilla';
        li.textContent=t.replace(/(^|[^\u0621-\u064A])(و|ب)?(?:(?:بياض|صفار) )?(?:ال)?(?:بيضتان|بيضتين|بيضات|بيضة|بيض)(?![\u0621-\u064A])/g,function(m,pre,pf){return pre+(pf||'')+(special?'بديل البيض':'الزبادي (بديل البيض)');}).replace(/(?:the )?(?:egg whites?|\beggs?\b)/gi,special?'the egg substitute':'the yogurt (egg substitute)');
        changed++;
      }
    });
    note.textContent=enNow2()?(changed?'Eggs were swapped for a substitute matched to their role; ingredients and steps are updated. Check the texture as you add it.':'No egg appears in the ingredients or steps of this recipe.'):(changed?'اتبدّل البيض ببديل مرتبط بوظيفة البيض في الوصفة، والمقادير والخطوات اتحدثت. راجع القوام أثناء الإضافة.':'الوصفة دي لا يظهر فيها بيض ضمن المقادير أو الخطوات.');
  }
  if(kind==='cheap'){
    lis.forEach(function(li){
      var t=li.textContent,nt=t;
      (enNow2()?CHEAP_EN:CHEAP).forEach(function(p){nt=nt.replace(p[0],p[1]);});
      if(nt!==t){mark(li,nt);changed++;}
    });
    steps.forEach(function(li){var t=li.textContent,nt=t;(enNow2()?CHEAP_EN:CHEAP).forEach(function(p){nt=nt.replace(p[0],p[1]);});if(nt!==t){li.textContent=nt;changed++;}});
    note.textContent=enNow2()?(changed?'Cheaper swaps are highlighted in yellow, each with its effect on flavour and texture.':'This recipe is already economical; no costly ingredient to swap.'):(changed?'دي بدائل أرخص متعلّمة بالأصفر، وكل بديل مكتوب جنبه تأثيره على الطعم والقوام.':'الوصفة دي أصلاً اقتصادية، مفيش فيها مكون غالي يتبدّل.');
  }
  if(kind==='airfryer'){
    steps.forEach(function(li){
      if(/فرن|قلي|اقلي|تحمير|حمّر|\boven\b|\bfry|frying|browning/i.test(li.textContent)){
        var tip=document.createElement('small');
        tip.className='tp-step-note';
        var st=li.textContent,deg=(st.match(/(\d{3})\s*(?:درجة|°|degrees)/)||[])[1],min=(st.match(/(\d+)\s*(?:دقيقة|دقائق|minutes?)/)||[])[1];
        var baked=/فرن|\boven\b/i.test(st);
        var temp=deg?Math.max(150,+deg-20):(baked?170:185);
        var when=min?Math.max(3,Math.round(+min*0.7)):0;
        tip.textContent=enNow2()?('Air fryer: '+temp+'°C'+(when?', first check after '+when+' minutes':'')+', in a single layer'+(baked?'.':' with 10 g oil brushed on.')):('القلاية: '+temp+' درجة'+(when?'، وأول فحص بعد '+when+' دقيقة':'')+'، طبقة واحدة'+(baked?'.':' مع دهن 10 جم زيت.'));
        li.appendChild(tip);
        li.style.outline='2px solid #e8b84b';
        changed++;
      }
    });
    note.textContent=enNow2()?(changed?'Air-fryer notes were added to the relevant steps. Check doneness early; time and temperature vary with the food, piece size and appliance.':'This recipe needs no oven or frying, so an air fryer will not help here.'):(changed?'أضفنا ملاحظة للقلاية عند الخطوات المناسبة. راقب النضج مبكراً؛ الوقت والحرارة يتغيران حسب الطعام وحجم القطع والجهاز.':'الوصفة دي مش محتاجة فرن ولا قلي، القلاية مش هتفرق فيها.');
  }
  syncRecipeState();
  if(typeof gtag==='function')gtag('event','remix_takka',{kind:kind,recipe:slug});
}
panel.querySelectorAll('[data-remix]').forEach(function(b){b.addEventListener('click',function(){remix(b.dataset.remix);});});
function captureTranslatedOriginals(){var en=enNow2(),arOrig=/[\u0600-\u06FF]/.test(originals.join(' '));if(en===arOrig&&!panel.querySelector('[data-remix].on')){originals=lis.map(function(li){return li.innerHTML;});stepOriginals=steps.map(function(li){return li.innerHTML;});}}
setTimeout(captureTranslatedOriginals,1200);setTimeout(captureTranslatedOriginals,2800);
window.addEventListener('wt:language-changed',function(){setTimeout(captureTranslatedOriginals,900);});
/* قراءة صوتية عربية */
var speakBtn=panel.querySelector('#tpSpeak'),stopBtn=listenBar.querySelector('#tpStop'),nextBtn=listenBar.querySelector('#tpNext'),prevBtn=listenBar.querySelector('#tpPrev'),pauseBtn=listenBar.querySelector('#tpPause');
(function(){
  function enNow(){return (document.documentElement.lang||'').toLowerCase().indexOf('en')===0;}
  function setDisabled(off){
    speakBtn.disabled=off;speakBtn.setAttribute('aria-disabled',off?'true':'false');
    if(off)note.textContent=enNow()?'Listening is not available in this browser — no matching voice was found. Try another browser.':'الاستماع مش متاح في المتصفح ده — مفيش صوت مناسب. جرّب متصفح تاني.';
  }
  function checkVoices(){
    if(!window.speechSynthesis||typeof speechSynthesis.getVoices!=='function'){setDisabled(false);return;}
    var vs=speechSynthesis.getVoices();
    if(!vs.length)return false;
    var want=enNow()?'en':'ar';
    setDisabled(false);
    return true;
  }
  if(!checkVoices()){
    var waited=0;
    if(window.speechSynthesis&&typeof speechSynthesis.getVoices==='function'){
      speechSynthesis.onvoiceschanged=function(){checkVoices();};
      var iv=setInterval(function(){waited+=500;if(checkVoices()||waited>=3000){clearInterval(iv);}},500);
    }
  }
  window.addEventListener('wt:language-changed',function(){setTimeout(checkVoices,50);});
})();
var visualTimer=null,visualIdx=-1,visualShow=null,visualTotal=0,visualPaused=false,visualEn=false;
function paintVisualControls(){
  prevBtn.textContent=visualEn?'Previous':'السابق';
  nextBtn.textContent=visualEn?'Next':'التالي';
  pauseBtn.textContent=visualPaused?(visualEn?'Resume':'استئناف'):(visualEn?'Pause':'إيقاف مؤقت');
  stopBtn.textContent=visualEn?'Stop':'إيقاف';
  prevBtn.disabled=visualIdx<=0;prevBtn.setAttribute('aria-disabled',prevBtn.disabled?'true':'false');
  nextBtn.disabled=visualIdx+1>=visualTotal;nextBtn.setAttribute('aria-disabled',nextBtn.disabled?'true':'false');
  pauseBtn.setAttribute('aria-pressed',visualPaused?'true':'false');
}
function hideVisualControls(){[prevBtn,nextBtn,pauseBtn].forEach(function(b){if(b)b.hidden=true;});}
function setListeningActive(mode){listenBar.hidden=false;listenClose.hidden=true;panel.classList.add('tp-listening');panel.classList.toggle('tp-visual-active',mode==='visual');panel.classList.toggle('tp-audio-active',mode==='audio');document.body.classList.add('tp-listening-open');}
function clearListeningActive(){panel.classList.remove('tp-listening','tp-visual-active','tp-audio-active');document.body.classList.remove('tp-listening-open');}
function stopVisual(){if(visualTimer){clearTimeout(visualTimer);visualTimer=null;}steps.forEach(function(li){li.style.outline='';li.style.background='';});visualIdx=-1;visualShow=null;visualPaused=false;hideVisualControls();prevBtn.disabled=false;nextBtn.disabled=false;pauseBtn.setAttribute('aria-pressed','false');}
function visualFallback(en,reason){
  note.textContent=en?'Choose a remix or listen to the steps.':'اختار تعديل وهنظبط لك المقادير والخطوات.';
  stopVisual();visualEn=!!en;
  var visibleSteps=steps.filter(function(li){var st=window.getComputedStyle(li);return st.display!=='none'&&st.visibility!=='hidden'&&li.offsetParent!==null;});
  if(!visibleSteps.length){note.textContent=en?'No written steps to read on this page.':'مفيش خطوات مكتوبة تتقري في الصفحة دي.';return;}
  speakBtn.hidden=true;stopBtn.hidden=false;prevBtn.hidden=false;nextBtn.hidden=false;pauseBtn.hidden=false;visualTotal=visibleSteps.length;visualPaused=false;setListeningActive('visual');
  function schedule(k){
    if(visualTimer){clearTimeout(visualTimer);visualTimer=null;}
    if(visualPaused)return;
    var words=visibleSteps[k].textContent.trim().split(/\s+/).length;
    visualTimer=setTimeout(function(){
      if(k+1<visibleSteps.length)show(k+1);
      else{stopVisual();clearListeningActive();stopBtn.hidden=true;speakBtn.hidden=false;listenStatus.textContent=en?'Listening finished.':'تم إنهاء الاستماع.';listenClose.textContent=en?'Close':'إغلاق';listenClose.hidden=false;}
    },Math.max(3500,Math.min(12000,words*450)));
  }
  function show(k){
    visualIdx=Math.max(0,Math.min(k,visibleSteps.length-1));
    visibleSteps.forEach(function(li,x){li.style.outline=x===visualIdx?'3px solid #c9a227':'';li.style.background=x===visualIdx?'rgba(240,200,80,.22)':'';});
    visibleSteps[visualIdx].scrollIntoView({behavior:'smooth',block:'center'});
    paintVisualControls();
    listenStatus.textContent=(en?'Audio is not available in this browser, so here is a visual step-by-step alternative. Step ':'الصوت مش متاح في المتصفح ده، فده بديل بصري خطوة بخطوة. الخطوة ')+(visualIdx+1)+(en?' of ':' من ')+visibleSteps.length+(en?'. Use Previous, Next, Pause/Resume, or Stop.':'. استخدم السابق أو التالي أو إيقاف مؤقت/استئناف أو إيقاف.');
    schedule(visualIdx);
  }
  visualShow=show;
  show(0);
}
prevBtn.addEventListener('click',function(){if(visualShow&&visualIdx>0)visualShow(visualIdx-1);});
nextBtn.addEventListener('click',function(){if(visualShow&&visualIdx+1<visualTotal)visualShow(visualIdx+1);});
pauseBtn.addEventListener('click',function(){if(!visualShow)return;visualPaused=!visualPaused;paintVisualControls();if(visualPaused){if(visualTimer){clearTimeout(visualTimer);visualTimer=null;}}else visualShow(visualIdx);});
speakBtn.addEventListener('click',function(){
  var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
  var visibleSteps=steps.filter(function(li){var st=window.getComputedStyle(li);return st.display!=='none'&&st.visibility!=='hidden'&&li.offsetParent!==null;});
  var texts=visibleSteps.map(function(li){var c=li.cloneNode(true);c.querySelectorAll('.timer-btn,button').forEach(function(b){b.remove();});return c.textContent.replace(/\s+/g,' ').trim();}).filter(Boolean).filter(function(x,idx,a){return idx===0||x!==a[idx-1];});
  if(!texts.length){note.textContent=en?'No written steps to read on this page.':'مفيش خطوات مكتوبة تتقري في الصفحة دي.';return;}
  if(!window.speechSynthesis||typeof speechSynthesis.getVoices!=='function'||typeof SpeechSynthesisUtterance==='undefined'){visualFallback(en);return;}
  speechSynthesis.cancel();
  function attempt(){
    var voices=speechSynthesis.getVoices()||[];
    var want=en?'en':'ar';
    var voice=voices.filter(function(x){return x.lang&&x.lang.toLowerCase().indexOf(want)===0;})[0];
    if(!voices.length||!voice){visualFallback(en);return;}
    var started=false,failed=false;
    texts.forEach(function(tx,idx){
      var u=new SpeechSynthesisUtterance((en?'Step ':'الخطوة ')+(idx+1)+'. '+tx);
      u.lang=en?'en-US':'ar-SA';u.rate=0.95;u.voice=voice;
      u.onstart=function(){started=true;};
      u.onerror=function(){if(!failed){failed=true;speechSynthesis.cancel();visualFallback(en);}};
      if(idx===texts.length-1)u.onend=function(){if(!failed){clearListeningActive();stopBtn.hidden=true;speakBtn.hidden=false;listenBar.hidden=false;listenStatus.textContent=en?'Listening finished.':'تم إنهاء الاستماع.';listenClose.textContent=en?'Close':'إغلاق';listenClose.hidden=false;}};
      speechSynthesis.speak(u);
    });
    speakBtn.hidden=true;stopBtn.hidden=false;hideVisualControls();setListeningActive('audio');stopBtn.textContent=en?'Stop':'إيقاف';
    listenStatus.textContent=en?'Reading the steps aloud; voice quality depends on your device.':'بنقرأ الخطوات، وجودة الصوت بتختلف حسب جهازك.';
    setTimeout(function(){
      if(!started&&!failed&&!speechSynthesis.speaking){failed=true;speechSynthesis.cancel();visualFallback(en);}
    },1800);
    if(typeof gtag==='function')gtag('event','tts_steps',{recipe:slug});
  }
  if(!speechSynthesis.getVoices().length&&!speakBtn.dataset.voicesWaited){
    speakBtn.dataset.voicesWaited='1';
    note.textContent=en?'Loading the voice…':'بنجهز الصوت…';
    var tries=0,iv=setInterval(function(){tries++;if(speechSynthesis.getVoices().length||tries>=8){clearInterval(iv);attempt();}},250);
    return;
  }
  attempt();
});
stopBtn.addEventListener('click',function(){var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;if(window.speechSynthesis&&speechSynthesis.cancel)speechSynthesis.cancel();stopVisual();clearListeningActive();stopBtn.hidden=true;speakBtn.hidden=false;listenBar.hidden=false;listenStatus.textContent=en?'Listening stopped.':'تم إيقاف الاستماع.';listenClose.textContent=en?'Close':'إغلاق';listenClose.hidden=false;});
/* منيو */
var menuBtn=panel.querySelector('#tpMenu');
function getMenu(){try{return JSON.parse(localStorage.getItem('wt-menu')||'[]');}catch(e){return[];}}
function paintMenu(){var en=document.documentElement.lang==='en';menuBtn.textContent=getMenu().indexOf(slug)>-1?(en?'In your menu ✓ — open menu':'في المنيو بتاعك ✓ — افتح المنيو'):(en?'Add this recipe to the menu':'ضيف الوصفة دي للمنيو');}
window.addEventListener('wt:language-changed',function(){setTimeout(paintMenu,0);});
paintMenu();
menuBtn.addEventListener('click',function(){
  var m=getMenu();
  if(m.indexOf(slug)>-1){location.href='../menu.html?menu='+m.join(',')+'&lang='+(document.documentElement.lang==='en'?'en':'ar');return;}
  m.push(slug);localStorage.setItem('wt-menu',JSON.stringify(m));paintMenu();
  note.textContent=document.documentElement.lang==='en'?'Added to your menu. Open the menu page and share it with one WhatsApp link.':'اتضافت للمنيو. افتح صفحة المنيو وشاركه برابط واحد على واتساب.';
});
})();



/* رابط قناة واتساب: صفحة وسيطة على الموقع لأن متصفحات التطبيقات تمنع الخروج المباشر لواتساب */
(function(){
  function fixWhatsApp(){
    document.querySelectorAll('a[href*="whatsapp.com/channel/"]').forEach(function(a){
      a.href='https://whatsapp.com/channel/0029VbETNaaFsn0igE6r0z24';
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
      var item={url:location.pathname,title:h.textContent.trim().replace(/^(طريقة عمل|How to make)\s+/,""),img:og?og.getAttribute("content"):""};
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
          if(document.documentElement.lang==="en"){try{var uu=new URL(href,location.href);if(uu.origin!==location.origin)throw 0;uu.searchParams.set("lang","en");href=uu.pathname+uu.search+uu.hash;}catch(e){}}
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
  var steps=[].slice.call(document.querySelectorAll("main ol li")).filter(function(li){return !li.closest(".recipe-en");});
  /* fix-dec24: sandwich/new recipes put preparation in section paragraphs,
     not ol li, so their step quantities never scaled. Add paragraphs from
     preparation sections only (never tip/allergy/storage/related/sim). */
  (function(){
    var ing=document.querySelector(".ing-sec");
    document.querySelectorAll("main section").forEach(function(sec){
      if(sec===ing||sec.classList.contains("ing-sec")||sec.classList.contains("related")||
         sec.classList.contains("sim")||sec.classList.contains("tip")||sec.classList.contains("takka-plus"))return;
      if(sec.closest('[lang="en"],article#en,.matazeez-en,.recipe-en'))return;
      var h=sec.querySelector("h2,h3");
      var title=h?h.textContent.trim():"";
      if(!/تتبيل|تسوية|تركيب|تحضير|طريقة|تقديم|تجهيز|حشو|عجن|تشكيل|خبز|قلي|سلق|شوي|طهي/.test(title))return;
      if(/مدة|حساسية|حفظ|سلامة|نسب|علامة/.test(title))return;
      sec.querySelectorAll(":scope > p").forEach(function(par){
        if(!par.textContent.trim())return;
        par.classList.add("wt-step-p");
        if(steps.indexOf(par)===-1)steps.push(par);
      });
    });
  })();
  if(!items.length)return;
  var factor=1;
  window.__wtScaleFactor=1;
  items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
  var stepBases=steps.map(function(li){return li.textContent.trim();});
  var bar=document.createElement("div");bar.className="scale-bar";
  bar.setAttribute("aria-label","تغيير كمية المقادير");
  bar.innerHTML='<span>كمية الوصفة:</span>';
  [[0.5,"النصف ×0.5"],[1,"الأصلية ×1"],[2,"الضعف ×2"],[3,"3 أضعاف ×3"]].forEach(function(p){
    var b=document.createElement("button");b.type="button";b.textContent=p[1];b.dataset.factor=p[0];b.setAttribute("aria-label","كمية الوصفة "+p[1]);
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
  /* phase2: current ratio badge + one add-all button delegating to the
     existing deduped shopping handler (no second save path). */
  var scaleActions=document.createElement("div");scaleActions.className="scale-actions";
  var ratioBadge=document.createElement("span");ratioBadge.className="scale-ratio";
  ratioBadge.setAttribute("aria-live","polite");
  var addAllBtn=document.createElement("button");addAllBtn.type="button";addAllBtn.className="scale-add-all";
  function paintScaleActions(){
    var en=document.documentElement.lang==="en";
    var label=factor===0.5?"×0.5":factor===1?"×1":factor===2?"×2":"×3";
    ratioBadge.textContent=en?("Current ratio: "+label):("النسبة الحالية: "+label);
    addAllBtn.textContent=en?("Add all to shopping ("+label+")"):("إضافة الكل للمشتريات ("+label+")");
  }
  addAllBtn.addEventListener("click",function(){
    var target=document.querySelector(".shop-add")||document.querySelector(".wt-shop-main")||Array.prototype.slice.call(document.querySelectorAll(".tools button")).find(function(b){return /مشتريات|تسوق|shopping/i.test(b.textContent);});
    if(target&&target!==addAllBtn)target.click();
  });
  scaleActions.appendChild(ratioBadge);scaleActions.appendChild(addAllBtn);
  bar.parentNode.insertBefore(scaleActions,bar.nextSibling);
  paintScaleActions();
  window.addEventListener("wt:language-changed",function(){setTimeout(paintScaleActions,0);});
  /* fix-dec24b: scaling multiplies quantities and servings only. Pan size,
     layer thickness, temperature and cooking time do not multiply, so say
     so instead of leaving «20 servings, 30 cm pan» looking like a promise. */
  var scaleNote=document.createElement("p");
  scaleNote.className="scale-note";scaleNote.hidden=true;
  scaleNote.setAttribute("aria-live","polite");
  bar.parentNode.insertBefore(scaleNote,bar.nextSibling);
  function paintScaleNote(){
    if(factor===1){scaleNote.hidden=true;scaleNote.textContent="";return;}
    scaleNote.hidden=false;
    var enNote=document.documentElement.lang==="en";
    scaleNote.textContent=enNote
      ?(factor>1
        ?"Only quantities and servings are scaled: pan size, layer thickness, temperature and cooking time do not multiply. Use a larger pan or split the mixture between two pans at the same thickness, and start checking doneness at the original recipe time."
        :"Only quantities and servings are halved: pan size, layer thickness and temperature stay the same. Use a smaller pan so the thickness matches the original, and start checking doneness a little earlier.")
      :(factor>1
        ?"المقادير والحصص اتضاعفت بس: أبعاد الصينية وسمك الطبقة ودرجة الحرارة ووقت التسوية ما بيتضاعفوش. استخدم صينية أكبر أو قسّم الخليط على صينيتين بنفس السمك، وراقب التسوية من نفس وقت الوصفة الأصلية."
        :"المقادير والحصص بقت النصف بس: أبعاد الصينية وسمك الطبقة ودرجة الحرارة ما بتتغيرش. استخدم صينية أصغر عشان السمك يفضل زي الأصل، وراقب التسوية بدري شوية عن وقت الوصفة الأصلية.");
  }
  function fmt(n){
    if(Math.abs(n-Math.round(n))<0.01)return String(Math.round(n));
        return String(Math.round(n*100)/100);
  }
  function scaleText(source,f,stepMode){
    if(f===1)return source;
    var t=String(source).replace(/(\d),(?=\d{3}(?!\d))/g,"$1").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});
    var ranges=[];
    function protect(x){ranges.push(x);return "\u0001"+(ranges.length-1)+"\u0002";}
    /* cv: time/temperature/pan dimensions never scale, in ingredients or steps */
    t=t.replace(/\d+(?:[.,]\d+)?\s*(?:إلى|–|-)\s*\d+(?:[.,]\d+)?\s*(?:مليمترات?|مليمتراً|سنتيمترات?|سنتيمتراً|سم|دقائق|دقيقة|ساعات|ساعة|درجة(?:\s+مئوية)?)/g,function(x){return protect(x);});
    t=t.replace(/\d+(?:[.,]\d+)?\s*(?:مليمترات?|مليمتراً|سنتيمترات?|سنتيمتراً|سم|دقائق|دقيقة|ساعات|ساعة|درجة(?:\s+مئوية)?)/g,function(x){return protect(x);});
    function scaledWeight(n,u){u=u.replace(/(اً|ًا)$/,"");if(/رامات$/.test(u)&&(n>10||n<3))u=u.slice(0,-2);return fmt(n)+" "+u;}
    function scaledWeightRange(a,b,u){return scaledWeight(a,u)+"–"+scaledWeight(b,u);}
    if(slug==="grilled-chicken-burger"){
      t=t.replace(/صدرا دجاج بنصف كيلو، يصنعان 8 شرائح/g,function(){return protect(fmt(0.5*f)+" كيلو من صدور الدجاج، تكفي "+fmt(8*f)+" شريحة");});
      t=t.replace(/رشة من كل من/g,function(){return protect(f===2?"رشتان من كل من":(f===3?"3 رشات من كل من":(f===0.5?"نصف رشة من كل من":"رشة من كل من")));});
      t=t.replace(/عصرة ليمون وعصرة برتقال/g,f===2?"عصرتان ليمون وعصرتان برتقال":(f===3?"3 عصرات ليمون و3 عصرات برتقال":(f===0.5?"نصف عصرة ليمون ونصف عصرة برتقال":"عصرة ليمون وعصرة برتقال")));
    }
    var units="(?:ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق\\s+(?:كبيرة|صغيرة)|كيلوجراماً|كيلو(?:جرام)?|جراماً|غراماً|جرامًا|غرامًا|جرامات|غرامات|جرام|غ|جم|ملليلتراً|ملليلتر|مل|لتراً|لتر|ملاعق|ملعقة|أكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|صدور|صدر|حزم|حزمة|أعواد|عود|حبات|حبة|ثمرات|ثمرة|علب|علبة|أكياس|كيس|أرغفة|رغيف|أشخاص|شخص|رشة|ليمونات|ليمونة|مثلثات|مثلث|قرون|قرن|رؤوس|رأس|حفنات|حفنة|عصرات|عصرة|مكعبات|مكعب|ظروف|ظرف|كجم|غرام)";
    t=t.replace(/(فصان|ورقتا|ورقتان|بصلتان|ملعقتان|ملعقتين)\s+إلى\s+(\d+)\s*(فصوص|ورقات|بصلات|ملاعق)?/g,function(_,a,b,u){return protect(fmt(2*f)+" إلى "+fmt(parseFloat(b)*f)+(u?" "+u:""));});
    t=t.replace(/(\d+(?:[.,]\d+)?)\s*(?:إلى|–|-)\s*(\d+(?:[.,]\d+)?)\s*شرائح/g,function(_,a,b){return protect(fmt(parseFloat(a.replace(",","."))*f)+"–"+fmt(parseFloat(b.replace(",","."))*f)+" شريحة");});
    t=t.replace(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*(?:إلى|–|-)\\s*(\\d+(?:[.,]\\d+)?)\\s*("+units+")(?![\\u0621-\\u065F\\u066E-\\u06D3])","g"),function(_,a,b,u){return protect(scaledWeightRange(parseFloat(a.replace(",","."))*f,parseFloat(b.replace(",","."))*f,u));});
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
    var re=new RegExp("(نصف|ربع|ثلاثة أرباع|\\d+(?:[.,]\\d+)?)\\s*("+units+")(?![\\u0621-\\u065F\\u066E-\\u06D3])","g");
    t=t.replace(re,function(all,num,u){
      var n=num==="نصف"?0.5:(num==="ربع"?0.25:(num==="ثلاثة أرباع"?0.75:parseFloat(num.replace(",","."))));
      return scaledWeight(n*f,u);
    });
    /* en-full-dec25: English quantities scale too; time/temperature/size never do. */
    t=t.replace(/\d+(?:\.\d+)?\s*(?:–|-|to)\s*\d+(?:\.\d+)?\s*(?:minutes?|mins?|hours?|hrs?|seconds?|secs?|°C|cm|mm)\b/gi,function(x){return protect(x);});
    t=t.replace(/\d+(?:\.\d+)?\s*(?:minutes?|mins?|hours?|hrs?|seconds?|secs?|°C|cm|mm)\b/gi,function(x){return protect(x);});
    var enFmt=function(n){if(Math.abs(n-Math.round(n))<0.01)return String(Math.round(n));return String(Math.round(n*100)/100);};
    var enWeight=function(n,u){
            return enFmt(n)+" "+u;
    };
    var enUnits="(?:kg|g|ml|L|tbsp|tsp|tablespoons?|teaspoons?|cups?|cloves?|slices?|pieces?|eggs?|cans?|bags?|bunches|sticks?|pinches|loaves|heads?|pods?|cubes?|packets?|handfuls?)";
    t=t.replace(new RegExp("(\\d+(?:\\.\\d+)?)(\\s*(?:–|-)\\s*|\\s+to\\s+)(\\d+(?:\\.\\d+)?)\\s*("+enUnits+")\\b","gi"),function(_,a,sep,b,u){
      var va=parseFloat(a)*f,vb=parseFloat(b)*f;
            if(/to/.test(sep))return protect(enFmt(va)+sep+enWeight(vb,u));
            return protect(enWeight(va,u)+"–"+enWeight(vb,u));
    });
    t=t.replace(new RegExp("(^|[\\s,:(])(\\d+)\\s*([½¼¾])\\s*("+enUnits+")\\b","gi"),function(_,p,whole,glyph,u){
      var v=parseFloat(whole)+(glyph==="½"?0.5:(glyph==="¼"?0.25:0.75));
      return protect(p+enWeight(v*f,u));
    });
    t=t.replace(new RegExp("(^|[\\s,:(])([½¼¾])\\s*("+enUnits+")\\b","gi"),function(_,p,glyph,u){
      var v=glyph==="½"?0.5:(glyph==="¼"?0.25:0.75);
      return protect(p+enWeight(v*f,u));
    });
    t=t.replace(new RegExp("(\\d+(?:\\.\\d+)?)\\s*("+enUnits+")\\b","gi"),function(_,num,u){
      return protect(enWeight(parseFloat(num)*f,u));
    });
    return t.replace(/\u0001(\d+)\u0002/g,function(_,i){return ranges[parseInt(i,10)];});
  }
  function paintIngredient(li,text){
    /* fix-dec24: never flatten span.amount; update the amount node (and the
       name node) in place so the two-span layout survives opening/scaling. */
    function paintStructured(container){
      var amount=container.querySelector(".amount");
      if(!amount||!window.__wtShopMerge)return false;
      var parses=window.__wtShopMerge.parseAmounts(text);
      if(!parses.length)return false;
      var siblings=Array.prototype.slice.call(container.childNodes).filter(function(n){
        return n.nodeType===1||n.textContent.trim();
      });
      var amountIsLast=siblings[siblings.length-1]===amount;
      var chosen=amountIsLast?parses[parses.length-1]:parses[0];
      amount.textContent=chosen.raw;
      var rest=(text.slice(0,chosen.index)+" "+text.slice(chosen.index+chosen.length))
        .replace(/\s+/g," ").trim();
      var nameNode=null;
      Array.prototype.slice.call(container.childNodes).forEach(function(n){
        if(n!==amount&&n.nodeType===1&&!n.classList.contains("ing-check"))nameNode=nameNode||n;
      });
      if(nameNode){
        /* keep the original colon style of the name span */
        var hadColon=/[:：]\s*$/.test(nameNode.textContent);
        nameNode.textContent=rest+(amountIsLast&&hadColon&&!/[:：]\s*$/.test(rest)?":":"");
      }
      return true;
    }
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
      if(!paintStructured(label))label.textContent=text;
      check.setAttribute("aria-label",(document.documentElement.lang==="en"?"I have ":"عندي ")+text);
    }else{
      if(!paintStructured(li))li.textContent=text;
    }
  }
  var yieldEl=document.querySelector(".ing-sec p");
  var yieldBase=yieldEl?yieldEl.textContent.trim():"";
  function scaleServingsText(s){
    if(factor===1)return s;
    var t=String(s).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});
    var protectedParts=[];
    function protectPart(x){protectedParts.push(x);return "\u0001"+(protectedParts.length-1)+"\u0002";}
    /* fix-dec24: yield lines like «الكمية: 4 ساندويتش» / «نحو 12 حصة» /
       «الكمية: حصتان». Only the number tied to a serving unit scales;
       pan sizes (23 × 33 سم), temperatures and minutes never do. */
    t=t.replace(/(الكمية\s*:\s*(?:نحو\s+|حوالي\s+|تقريباً\s+)?)(\d+(?:[.,]\d+)?)(\s*(?:ساندويتشات|ساندويتش|حصص|حصة|أشخاص|شخصاً|شخص|أطباق(?:\s+فردية)?|طبق|قطع(?:\s+مطبق)?|قطعة|جراماً|جرام|جم|مل))/g,
      function(m,p,a,u){var v=parseFloat(a.replace(",","."))*factor;var unit=u.trim();
        if(unit==="حصص"||unit==="حصة")unit=v===1?"حصة":(v===2?"حصتان":(v>=3&&v<=10?"حصص":"حصة"));
        if(unit==="أشخاص"||unit==="شخصاً"||unit==="شخص")unit=v===1?"شخص":(v===2?"شخصين":(v>=3&&v<=10?"أشخاص":"شخصاً"));
        return protectPart(p+fmt(v)+" "+unit);});
    t=t.replace(/((?:نحو|حوالي|تقريباً|تقريبا)\s+)(\d+(?:[.,]\d+)?)(\s*(?:حصص|حصة|ساندويتشات|ساندويتش|قطعة|قطع))/g,
      function(m,p,a,u){return protectPart(p+fmt(parseFloat(a.replace(",","."))*factor)+u);});
    t=t.replace(/(الكمية\s*:\s*)(حصتان|حصة\s+واحدة|ساندويتشان)/g,function(m,p,w){
      var base=/حص/.test(w)?(w==="حصتان"?2:1):2;
      var v=base*factor,unit=/حص/.test(w)?"حصة":"ساندويتش";
      return protectPart(p+fmt(v)+" "+(unit==="حصة"&&v!==1?"حصص":unit));
    });
    t=t.replace(/((?:تكفي|يكفي)(?:\s+(?:حوالي|تقريباً|تقريبا|لعدد|عدد))?\s*:?\s*)(\d+(?:[.,]\d+)?)(\s*(?:إلى|-|–|—)\s*)?(\d+(?:[.,]\d+)?)?(\s*(?:حصص|حصة|أشخاص|شخصاً|شخص))?/g,function(m,p,a,sep,b,unit){var va=parseFloat(a.replace(",","."))*factor;var out=p+fmt(va);var vb=null;if(sep&&b){vb=parseFloat(b.replace(",","."))*factor;out+=sep+fmt(vb);}if(unit){var v=vb==null?va:vb,u=unit.trim();if(u==="حصص"||u==="حصة")u=v===1?"حصة":(v===2?"حصتان":(v>=3&&v<=10?"حصص":"حصة"));else u=v===1?"شخص":(v===2?"شخصين":(v>=3&&v<=10?"أشخاص":"شخصاً"));out+=" "+u;}return out;});
    t=t.replace(/(نحو\s+)(\d+(?:[.,]\d+)?)(\s*(?:جرام|جم|مل|شرائح|شريحة))/g,function(m,p,a,u){return p+fmt(parseFloat(a.replace(",","."))*factor)+u;});
    t=t.replace(/(تصنع\s+)(\d+)(\s+شرائح)/g,function(m,p,a,u){return p+fmt(parseFloat(a)*factor)+u;});
    t=t.replace(/(\d+(?:[.,]\d+)?)(\s+كيلو)(?=\s|·|$)/g,function(m,a,u){return fmt(parseFloat(a.replace(",","."))*factor)+u;});
    t=t.replace(/(^|·\s*)كيلو(?=\s)/g,function(m,p){return p+fmt(factor)+" كيلو";});
    var fmtEn=function(n){if(Math.abs(n-Math.round(n))<0.01)return String(Math.round(n));return String(Math.round(n*100)/100);};
    t=t.replace(/(Serves\s+)(\d+(?:\.\d+)?)(\s*[–-]\s*)?(\d+(?:\.\d+)?)?/g,function(m,p,a,sep,b){var out=p+fmtEn(parseFloat(a)*factor);if(sep&&b)out+=sep+fmtEn(parseFloat(b)*factor);return out;});
    t=t.replace(/((?:Yield|Servings|Makes|Quantity)\s*:\s*(?:about\s+)?)(\d+(?:\.\d+)?)(\s*[–-]\s*)?(\d+(?:\.\d+)?)?/g,function(m,p,a,sep,b){var out=p+fmtEn(parseFloat(a)*factor);if(sep&&b)out+=sep+fmtEn(parseFloat(b)*factor);return out;});
    t=t.replace(/(\d+(?:\.\d+)?)(\s+(?:servings|people))\b/g,function(m,a,u){return fmtEn(parseFloat(a)*factor)+u;});
    t=t.replace(/(Makes(?:\s+about)?\s+)([\d,]+(?:\.\d+)?)(\s*(?:g|ml|kg|slices?))/g,function(m,p,a,u){return p+fmtEn(parseFloat(a.replace(/,/g,""))*factor)+u;});
    t=t.replace(/(\d+(?:\.\d+)?)(\s+kg)(?=\s|·|$)/g,function(m,a,u){return fmtEn(parseFloat(a)*factor)+u;});
    t=t.replace(/(^|·\s*)½(\s+kg)/g,function(m,p,u){return p+fmtEn(0.5*factor)+u;});
    t=t.replace(/((?:تكفي|يكفي)\s+)(\d+(?:[.,]\d+)?)\s+أشخاص/g,function(m,p,n){var v=parseFloat(n.replace(",","."));return p+n+" "+(v>=11?"شخصاً":(v===2?"شخصين":"أشخاص"));});
    t=t.replace(/\u0001(\d+)\u0002/g,function(m,i){return protectedParts[parseInt(i,10)];});
    return t;
  }
  var lastFactor=1;
  function applyScale(){
    if(lastFactor===1){
      var enNow=document.documentElement.lang==="en";
      var baseText=items.map(function(li){return li.dataset.wtScaleBase||"";}).join(" ");
      var baseArabic=/[\u0600-\u06FF]/.test(baseText);
      if(enNow===baseArabic){
        if(yieldEl)yieldBase=yieldEl.textContent.trim();
        items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
        stepBases=steps.map(function(li){var c=li.cloneNode(true);c.querySelectorAll(".timer-btn").forEach(function(tb){tb.remove();});return c.textContent.trim();});
      }
    }
    paintScaleNote();paintScaleActions();
    if(yieldEl)yieldEl.textContent=scaleServingsText(yieldBase);var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),servingNodes=[];while(walker.nextNode())servingNodes.push(walker.currentNode);servingNodes.forEach(function(n){if(!/(تكفي|يكفي|Serves|Servings\s*:|Yield\s*:|Makes|الكمية\s*:|الحصص\s*:|الناتج\s*:|نحو\s+\d+\s*(?:جراماً|جرامات|جرام|جم|مل|حصة|حصص|ساندويتش|قطعة|قطع)|تصنع\s+\d+|\d+\s*(?:كيلو|kg))/.test(n.nodeValue))return;var el=n.parentElement;if(!el||/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)||el===yieldEl||el.closest(".ing-sec li,main ol li,.wt-step-p,.sim,a,[class*=similar],[class*=related],[lang=\"en\"],.lang-en,article#en,.matazeez-en,.nutrition-box,.wt-yshow")||/بروتين|سعرات|protein|calories/i.test(n.nodeValue))return;if(n.__wtServingsBase==null)n.__wtServingsBase=n.nodeValue;var sv=scaleServingsText(n.__wtServingsBase);if(n.nodeValue!==sv)n.nodeValue=sv;});
    items.forEach(function(li){paintIngredient(li,scaleText(li.dataset.wtScaleBase||li.textContent,factor,false));});
    steps.forEach(function(li,i){var timers=Array.prototype.slice.call(li.querySelectorAll(".timer-btn"));li.textContent=scaleText(stepBases[i],factor,true);timers.forEach(function(timer){li.appendChild(timer);});});
    lastFactor=factor;
  }
  window.addEventListener("wt:language-changed",function(){if(factor===1){if(yieldEl)yieldBase=yieldEl.textContent.trim();items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});stepBases=steps.map(function(li){var c=li.cloneNode(true);c.querySelectorAll(".timer-btn").forEach(function(tb){tb.remove();});return c.textContent.trim();});}applyScale();});
  window.addEventListener("wt:recipe-content-updated",function(){
    if(yieldEl)yieldBase=yieldEl.textContent.trim();
    items.forEach(function(li){li.dataset.wtScaleBase=li.textContent.trim();});
    stepBases=steps.map(function(li){var c=li.cloneNode(true);c.querySelectorAll(".timer-btn").forEach(function(tb){tb.remove();});return c.textContent.trim();});
    applyScale();
  });
  applyScale();
})();
/* شارة مجربة + معلومات غذائية تقديرية + قائمة مشتريات */
(function(){
  if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
  var slug=location.pathname.split("/").pop().replace(".html","");
  var NUT={"asian-beef-noodles":[520,28,55,20],"bbq-garlic-sauce":[90,1,8,6],"beef-onion-tagine":[480,32,18,28],"buffalo-wings":[420,30,6,30],"cheese-sauce":[120,4,3,10],"chicken-biryani":[650,35,70,22],"chicken-maqluba":[680,34,72,26],"chicken-quesadilla":[540,30,38,28],"chicken-tandoori":[380,42,8,18],"coriander-mint-sauce":[80,1,4,7],"crispy-chicken-burger":[620,30,48,32],"garlic-sauce":[110,1,3,11],"grilled-chicken-burger":[480,36,34,20],"jareesh-najdi":[520,26,58,18],"kibbeh-bil-laban":[560,28,42,30],"lentil-soup":[280,13,42,6],"mango-sauce":[70,0,12,2],"moroccan-pastilla":[580,30,52,26],"philly-cheesesteak":[640,36,42,36],"rotisserie-chicken":[450,42,6,28],"saleeg-taifi":[600,34,62,22],"salted-caramel-cheesecake":[420,7,38,27],"shish-kebab":[540,36,8,40],"shish-tawook":[360,40,6,18],"smash-burger":[680,34,36,44],"spinach-pasta":[560,26,58,24],"sumac-sauce":[100,1,5,9],"talbina":[260,8,42,6]};
  var h=document.querySelector("h1");
  if(h){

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
      list=list.filter(function(entry){var item=String(entry&&entry.item||"");return entry&&typeof entry==="object"&&!(/اختياري|حسب الرغبة/.test(item)&&!/\d/.test(item));});
      var recipeName=h.textContent.trim(),added=0,updated=0,skipped=0;
      function keyOf(value){
        return value.toLowerCase()
          .replace(/^(?:نصف|ربع|ثلاثة أرباع|\d+(?:\.\d+)?)(?:\s*(?:كيلو(?:جرام)?|جرام|جم|مل|لتر|ملعقة(?:\s+(?:كبيرة|صغيرة))?|ملاعق|كوب|أكواب))?\s*/,"")
          .replace(/(^|\s)بصلات?(?=\s|$)/g,"$1بصلة")
          .replace(/(^|\s)ورقات?(?=\s|$)/g,"$1ورقة")
          .replace(/(^|\s)فصوص(?=\s|$)/g,"$1فص")
          .replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
      }
      var rawItems=[];
      document.querySelectorAll(".ing-sec li").forEach(function(li){
        var item=li.textContent.replace(/\s+/g," ").trim();
        var cb=li.querySelector(".ing-check");if(!item||(cb&&cb.checked)||li.classList.contains("done")||(/اختياري|حسب الرغبة/.test(item)&&!/\d/.test(item))){skipped++;return;}
        rawItems.push(item);
      });
      /* fix-dec24: same ingredient+unit across layers is summed, not dropped */
      function nameKeyOf(value){
        var v=String(value||""),parses=window.__wtShopMerge?window.__wtShopMerge.parseAmounts(v):[];
        if(parses.length===1)v=v.slice(0,parses[0].index)+" "+v.slice(parses[0].index+parses[0].length);
        return keyOf(v.replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim());
      }
      var mergedItems=window.__wtShopMerge?window.__wtShopMerge.mergeItems(rawItems,nameKeyOf):rawItems;
      var incomingKeys={};
      mergedItems.forEach(function(item){incomingKeys[nameKeyOf(item)]=1;});
      var beforeCount=list.length;
      list=list.filter(function(entry){
        return !(entry.recipe===recipeName&&incomingKeys[nameKeyOf(entry.item||"")]);
      });
      updated=beforeCount-list.length;
      mergedItems.forEach(function(item){list.push({recipe:recipeName,item:item,done:false});added++;});
      try{localStorage.setItem("wasfa-shopping",JSON.stringify(list))}catch(e){}
      btn.textContent=(added||updated)?"✓ اتحدثت قائمة المشتريات بالمقادير الحالية":"✓ مقادير الوصفة دي موجودة بالفعل في القائمة";
      if(skipped)btn.title="تم استبعاد المكونات الاختيارية فقط";
    };
    first.parentNode.insertBefore(btn,first);
  }
})();

/* One shared add-all handler for both recipe shopping buttons */
(function(){
 if(location.pathname.indexOf("/recipes/")===-1)return;
 var slug=location.pathname.split("/").pop().replace(/\.html$/i,"").toLowerCase();
 var h=document.querySelector("h1"),recipeName=h?h.textContent.trim().replace(/^(طريقة عمل|How to make)\s+/,""):"";if(!recipeName)return;
 var toolsBox=document.querySelector(".tools");
 var oldTop=toolsBox?Array.prototype.slice.call(toolsBox.querySelectorAll("button")).find(function(b){return /ضيف لقائمة التسوق/.test(b.textContent);}):null;
 var bottomBtn=document.querySelector(".shop-add");if(!oldTop&&!bottomBtn)return;
 function ascii(s){return String(s||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});}
 function clean(s){return ascii(s).toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
 function titleKey(s){return clean(s).replace(/^طريقة عمل\s*/,"").replace(/^وصفة\s*/,"");}
 function reverseDictText(value){
  var dict=window.WT_TRANSLATIONS||{},target=clean(value);
  for(var ar in dict){if(clean(dict[ar])===target)return ar;}
  return value;
 }
 function canonicalTitle(value){
  var v=String(value||"").trim();
  if(slug==="saleeg-taifi"&&/saleeg|سليق/i.test(v))return "السليق الطائفي بالدجاج المحمّر";
  return reverseDictText(v).replace(/^طريقة عمل\s*/,"").trim();
 }
 recipeName=canonicalTitle(recipeName);
 function ingredientKey(value){
  value=reverseDictText(String(value||"").trim());
  var s=clean(value),amount="(?:نصف|ربع|ثلاثة\\s+ارباع|\\d+(?:[.,]\\d+)?(?:\\s*(?:الى|–|-)\\s*\\d+(?:[.,]\\d+)?)?)";
  var unit="(?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|slices?|pieces?|triangles?|كيلو\\s*جرام|كيلوجرام|كيلو|كجم|جرام|جم|ملليلتر|مل|لتر|ملعقة\\s+(?:كبيرة|صغيرة|طعام|شاي)|ملاعق(?:\\s+(?:كبيرة|صغيرة))?|ملعقة|ملاعق|اكواب|كوب|فصوص|فص|ورقات|ورقة|بصلات|بصلة|بيضات|بيضة|شرائح|شريحة|قطع|قطعة|حبات|حبة|رشة|ليمونات|ليمونة|علب|علبة|اكياس|كيس|ارغفة|رغيف|اشخاص|شخص|حزم|حزمة|اعواد|عود|ثمرات|ثمرة)";
  s=s.replace(new RegExp("(^|\\s)"+amount+"\\s*"+unit+"(?=\\s|$)","g")," ");
  var ENAR={bulgur:"برغل",fine:"ناعم",soaked:"منقوع",flour:"دقيق",barley:"شعير",beef:"لحم",lean:"هبرة",minced:"مفروم",cooked:"معصج",onion:"بصل",pine:"صنوبر",nuts:"صنوبر",salt:"ملح",garlic:"ثوم",oil:"زيت",lemon:"ليمون",juice:"عصير",yogurt:"زبادي",spinach:"سبانخ",pasta:"مكرونة",sauce:"صوص",cooking:"طبخ",cream:"كريمة",cheese:"جبنة",triangles:"مثلثات",honey:"عسل",milk:"حليب",water:"ماء",sugar:"سكر",butter:"زبدة",egg:"بيض",eggs:"بيض",white:"بياض",chicken:"دجاج",rice:"ارز",tomato:"طماطم",potato:"بطاطس",potatoes:"بطاطس",lettuce:"خس",cucumber:"خيار",pickles:"مخلل",mustard:"مستردة",ketchup:"كاتشب",mayonnaise:"مايونيز",ghee:"سمن",mint:"نعناع",dried:"ناشف",crushed:"مهروس",toasted:"محمص",filling:"حشوة",for:"ل",the:"",and:"و",or:"او",about:"تقريبا",fresh:"طازج",ground:"مطحون",chopped:"مقطع",sliced:"شرائح",slices:"شرائح",medium:"متوسطة",half:"نصف"};
  s=s.replace(/ة/g,"ه").split(/\s+/).map(function(w){return ENAR[w]!==undefined?ENAR[w]:w;}).filter(Boolean).join(" ");
  return s.replace(/^\s*من\s+/,"").replace(/[،,:؛]/g," ").replace(/\s+/g," ").trim();
 }
 function excluded(s){s=String(s||"");return /اختياري|حسب الرغبة|optional|to taste/i.test(s)&&!/\d/.test(s);}
 function collect(){
  var raw=[];
  var secs=Array.prototype.slice.call(document.querySelectorAll(".ing-sec,section")).filter(function(s){var h=s.querySelector("h2");return !s.closest(".recipe-en")&&(s.classList.contains("ing-sec")||(h&&/المقادير|المكونات|Ingredients/.test(h.textContent)&&s.querySelector("li")));});
  /* fix-dec24: when an .ing-sec exists (incl. tagged legacy Arabic section),
     never also collect the duplicated English ingredients section. */
  var ingSecs=secs.filter(function(s){return s.classList.contains("ing-sec");});
  if(ingSecs.length)secs=ingSecs;
  var vis=secs.filter(function(s){var cs=window.getComputedStyle(s);return cs.display!=="none"&&cs.visibility!=="hidden";});
  (vis.length?vis:secs.slice(0,1)).forEach(function(s){
    s.querySelectorAll("li").forEach(function(li){
      var item=li.textContent.replace(/\s+/g," ").trim().replace(/\s*\(اختياري\)\s*$/,"");
      if(!item||!ingredientKey(item)||excluded(item))return;
      raw.push(item);
    });
  });
  /* fix-dec24: duplicates across layers are summed by ingredient+unit,
     so the «كل المقادير (N)» counter counts merged rows actually saved. */
  return window.__wtShopMerge?window.__wtShopMerge.mergeItems(raw,ingredientKey):raw;
 }
 function sameRecipe(entry){return entry&&(entry.recipeKey===slug||titleKey(canonicalTitle(entry.recipe||""))===titleKey(recipeName));}
 function saveCanonical(items){
  var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")}catch(e){}if(!Array.isArray(list))list=[];
  list=list.filter(function(x){return x&&typeof x==="object"&&!excluded(x.item);});
  /* «Add all» carries the whole recipe at the current scale, so it replaces
     every saved row of this recipe. Matching by ingredient name failed once
     the shopping page had stored the rows in Arabic and the page was English. */
  list=list.filter(function(entry){return !sameRecipe(entry);});
  items.forEach(function(item){list.push({recipe:recipeName,recipeKey:slug,item:item,done:false});});
  var seen={};list=list.filter(function(entry){
    var r=sameRecipe(entry)?slug:(entry.recipeKey||titleKey(entry.recipe||""));
    var k=window.__wtShopMerge?window.__wtShopMerge.keyFor(entry.item||"",ingredientKey):ingredientKey(entry.item||"");
    if(!ingredientKey(entry.item||""))return false;
    var id=r+"::"+k;if(seen[id])return false;seen[id]=1;return true;
  });
  try{localStorage.setItem("wasfa-shopping",JSON.stringify(list));var check=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");return Array.isArray(check)&&items.every(function(item){var mk=window.__wtShopMerge?window.__wtShopMerge.keyFor(item,ingredientKey):ingredientKey(item);return check.some(function(entry){return sameRecipe(entry)&&(window.__wtShopMerge?window.__wtShopMerge.keyFor(entry.item||"",ingredientKey):ingredientKey(entry.item||""))===mk;});});}catch(e){return false;}
 }
 function saveGrouped(items){
  var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}if(!Array.isArray(groups))groups=[];
  groups=groups.filter(function(g){return g&&typeof g==="object"&&Array.isArray(g.items);});
  var matching=groups.filter(function(g){return titleKey(canonicalTitle(g.title||""))===titleKey(recipeName);});
  var group=matching[0];if(!group){group={title:recipeName,items:[]};groups.push(group);}
  groups=groups.filter(function(g){return g===group||matching.indexOf(g)===-1;});
  group.title=recipeName;group.items=items.slice();
  try{localStorage.setItem("wt-shop",JSON.stringify(groups));var check=JSON.parse(localStorage.getItem("wt-shop")||"[]");return Array.isArray(check)&&check.some(function(g){return titleKey(g.title||"")===titleKey(recipeName)&&g.items.length===items.length&&items.every(function(item){return g.items.indexOf(item)!==-1;});});}catch(e){return false;}
 }
 function refreshBox(items){
  var box=document.getElementById("shopBox");if(!box)return;
  var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]")}catch(e){}if(!Array.isArray(groups))groups=[];
  var count=groups.reduce(function(n,g){return n+(Array.isArray(g.items)?g.items.length:0);},0);
  var summary=box.querySelector("summary");
  if(summary)summary.textContent=document.documentElement.lang==="en"?"Shopping list ("+count+" items) — tap to show or hide":"قائمة التسوق ("+count+" صنف) — اضغط للعرض أو الإخفاء";
  var group=groups.find(function(g){return g&&titleKey(canonicalTitle(g.title||""))===titleKey(recipeName);});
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
 function paintState(){
  var items=collect(),en=document.documentElement.lang==="en";
  var list=[];try{list=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");}catch(e){}
  var groups=[];try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
  var group=Array.isArray(groups)?groups.find(function(g){return g&&titleKey(canonicalTitle(g.title||""))===titleKey(recipeName);}):null;
  function mergeKeyOf(v){return window.__wtShopMerge?window.__wtShopMerge.keyFor(v,ingredientKey):ingredientKey(v);}
  var present=items.filter(function(item){var k=mergeKeyOf(item);return list.some(function(e){return sameRecipe(e)&&mergeKeyOf(e.item||"")===k;})&&group&&group.items.some(function(x){return mergeKeyOf(x)===k;});}).length;
  var partial=items.filter(function(item){var k=mergeKeyOf(item);return list.some(function(e){return sameRecipe(e)&&mergeKeyOf(e.item||"")===k;})||(group&&group.items.some(function(x){return mergeKeyOf(x)===k;}));}).length;
  var msg;
  if(items.length&&present===items.length)msg=en?"✓ All ingredients are in my shopping list ("+items.length+")":"✓ كل المقادير موجودة في قائمة مشترياتي ("+items.length+")";
  else if(partial)msg=en?"Complete the missing ingredients ("+partial+" of "+items.length+")":"أكمل المقادير الناقصة لقائمة التسوق ("+partial+" من "+items.length+")";
  else msg=en?"Add ingredients to shopping list":"ضيف المقادير لقائمة التسوق";
  if(oldTop)oldTop.textContent=msg;if(bottomBtn)bottomBtn.textContent=msg;
 }
 function addAll(e){
  if(e){e.preventDefault();e.stopPropagation();}
  var items=collect(),en=document.documentElement.lang==="en";if(!items.length){var none=en?"No ingredients to add":"لا توجد مقادير قابلة للإضافة";if(oldTop)oldTop.textContent=none;if(bottomBtn)bottomBtn.textContent=none;return;}
  var beforeFlat=[],beforeGroups=[];try{beforeFlat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");}catch(e){}try{beforeGroups=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
  if(!Array.isArray(beforeFlat))beforeFlat=[];if(!Array.isArray(beforeGroups))beforeGroups=[];
  var beforeGroup=beforeGroups.find(function(g){return g&&titleKey(canonicalTitle(g.title||""))===titleKey(recipeName);});
  var already=items.filter(function(item){var k=window.__wtShopMerge?window.__wtShopMerge.keyFor(item,ingredientKey):ingredientKey(item);return beforeFlat.some(function(entry){return sameRecipe(entry)&&(window.__wtShopMerge?window.__wtShopMerge.keyFor(entry.item||"",ingredientKey):ingredientKey(entry.item||""))===k;})||(beforeGroup&&Array.isArray(beforeGroup.items)&&beforeGroup.items.some(function(x){return (window.__wtShopMerge?window.__wtShopMerge.keyFor(x,ingredientKey):ingredientKey(x))===k;}));}).length;
  var added=Math.max(0,items.length-already);
  var mine=function(){try{return (JSON.parse(localStorage.getItem("wasfa-shopping")||"[]")||[]).filter(sameRecipe).length;}catch(e){return 0;}};var had=mine();var oldRows=beforeFlat.filter(sameRecipe).map(function(x){return x.item;});var changed=had>0&&items.some(function(x){return oldRows.indexOf(x)===-1;});
  var ok=saveCanonical(items)&&saveGrouped(items);var listed=mine();added=Math.max(0,listed-had);already=had;window.dispatchEvent(new CustomEvent("wt:shopping-updated"));refreshBox(items);
  var total=0;try{var afterFlat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");if(Array.isArray(afterFlat))total=afterFlat.length;}catch(e){}
  document.querySelectorAll('a[data-nav="shopping"]').forEach(function(a){
   var b=a.querySelector(".wt-shop-count");
   if(total&&!b){b=document.createElement("span");b.className="wt-shop-count";a.appendChild(b);}
   if(b){b.textContent=String(total);b.setAttribute("aria-hidden","true");}
   a.setAttribute("aria-label",en?("Shopping list, "+total+(total===1?" item":" items")):("مشترياتي، "+total+" صنف"));
  });
  var toast=document.getElementById("wtShopToast");
  if(!toast){toast=document.createElement("p");toast.id="wtShopToast";toast.className="wt-toast";toast.setAttribute("aria-live","polite");document.body.appendChild(toast);}
  if(!ok)toast.textContent=en?"Could not save the list; please try again":"تعذر حفظ القائمة؛ حاول مرة أخرى";
  else if(added)toast.textContent=en?("Added "+added+" new ingredient"+(added===1?"":"s")+" ✓"+(already?(" ("+already+" already in your list)"):"")):("اتضاف "+added+" مكوّن جديد ✓"+(already?(" ("+already+" موجود أصلاً في القائمة)"):""));
  else if(changed)toast.textContent=en?"Quantities updated ✓":"اتحدثت الكميات ✓";
  else toast.textContent=en?"No new ingredients — everything is already in your list ✓":"مفيش مقادير جديدة — كلها موجودة أصلاً في القائمة ✓";
  clearTimeout(window.__wtShopToastTimer);window.__wtShopToastTimer=setTimeout(function(){toast.textContent="";},4000);
  var msg=ok?(en?"✓ This recipe now has "+listed+" item"+(listed===1?"":"s")+" in my shopping list":"✓ في قائمة مشترياتي الآن "+listed+" بند من هذه الوصفة"):(en?"Could not save the list; please try again":"تعذر حفظ القائمة؛ حاول مرة أخرى");
  if(oldTop)oldTop.textContent=msg;if(bottomBtn)bottomBtn.textContent=msg;
  /* other scripts merge duplicate rows shortly after saving: report the settled count */
  if(ok)setTimeout(function(){var now=mine(),n=Math.max(0,now-had),m=en?"✓ This recipe now has "+now+" item"+(now===1?"":"s")+" in my shopping list":"✓ في قائمة مشترياتي الآن "+now+" بند من هذه الوصفة";if(oldTop)oldTop.textContent=m;if(bottomBtn)bottomBtn.textContent=m;if(n)toast.textContent=en?"Added "+n+" new ingredient"+(n===1?"":"s")+" ✓":"اتضاف "+n+" مكوّن جديد ✓";},1500);
  if(typeof gtag==="function")gtag("event","shopping_list_add",{page_path:location.pathname,items_count:items.length});
 }
 if(oldTop&&bottomBtn){bottomBtn.remove();bottomBtn=null;}
 if(oldTop){var cleanTop=oldTop.cloneNode(true);oldTop.parentNode.replaceChild(cleanTop,oldTop);oldTop=cleanTop;oldTop.classList.add("wt-shop-main");oldTop.addEventListener("click",addAll);}
 if(bottomBtn){bottomBtn.onclick=null;bottomBtn.addEventListener("click",addAll);}
 paintState();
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
 var box=document.createElement("section");box.className="rating-box";box.lang=document.documentElement.lang||"ar";box.dir=document.documentElement.dir||"rtl";
 var _en=document.documentElement.lang==="en";box.innerHTML=_en?"<h2>Rate this recipe ⭐</h2><p>Tried it? Give it a star rating.</p><p class=\"rating-loading\" aria-live=\"polite\">Loading ratings…</p><p class=\"rating-stars\" aria-hidden=\"true\">☆☆☆☆☆</p><div id=\"tiklocker-rating-widget\"></div>":"<h2>قيّم الوصفة ⭐</h2><p>جربتها؟ اديها نجوم.</p><p class=\"rating-loading\" aria-live=\"polite\">جاري تحميل التقييم…</p><p class=\"rating-stars\" aria-hidden=\"true\">☆☆☆☆☆</p><div id=\"tiklocker-rating-widget\"></div>";
 var host=document.querySelector("main")||document.body;host.appendChild(box);
 var sc=document.createElement("script");
 sc.src="https://tiklocker.com/embed/rating-widget.js";
 sc.setAttribute("data-widget-key",keys[slug]);
 document.body.appendChild(sc);
 function cleanStrayRating(){
   var w=document.getElementById("tiklocker-rating-widget");
   if(w&&w.parentNode!==box)box.appendChild(w);
   var footer=document.querySelector('footer');
   document.querySelectorAll('body > button,body > a,body > div,body > span,body > ul,body > ol').forEach(function(el){
     if(el===box||el.contains(box)||el.id==='cook-mode'||el.classList.contains('wt-dock'))return;
     var t=(el.textContent||'').replace(/\s+/g,' ').trim();
     var numericOnly=/^(?:[1-5]\s*){2,5}$/.test(t)||/^[1-5]$/.test(t);
     var afterFooter=footer&&!!(footer.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING);
     if(numericOnly&&(afterFooter||el.parentNode===document.body))el.remove();
   });
 }
 var tries=0;var iv=setInterval(function(){tries++;cleanStrayRating();
   var w=document.getElementById("tiklocker-rating-widget");
   if(w&&w.children.length){var rl=box.querySelector('.rating-loading');if(rl)rl.remove();if(w.querySelector('button,svg,[role="button"]')){var rs=box.querySelector('.rating-stars');if(rs)rs.remove();}}
   if(tries>120){clearInterval(iv);cleanStrayRating();var rl2=box.querySelector('.rating-loading');if(rl2)rl2.textContent=document.documentElement.lang==='en'?'Ratings are unavailable right now.':'التقييم مش متاح دلوقتي.';}
 },500);
})();

/* Legacy external Google Translate redirect removed; in-site translator is initialized below. */

 
/* تحديثات المطبخ: تشيك مقادير + وضع طبخ + مؤقتات */
(function(){
 if(location.pathname.indexOf('/recipes/')===-1)return;
 var isRecipeList=/\/recipes\/(?:(?:index|kitchens|section)\.html)?$/i.test(location.pathname);
 if(isRecipeList){
   document.querySelectorAll('.group li').forEach(function(li){
     li.title='افتح الوصفة';
     var link=li.querySelector('a[href]');
     if(link)link.title='افتح الوصفة';
   });
   return;
 }
 var style=document.createElement('style');
 style.textContent='.ing-item{cursor:pointer}.cook-tabs{display:flex;gap:10px;margin:0 0 14px;flex-wrap:wrap;justify-content:center}.cook-tabs button,.cook-font button{min-height:48px;padding:10px 18px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;font-size:17px;cursor:pointer}.cook-tabs button.on{background:#c9a227;color:#1a1408;font-weight:800}.cook-font{display:flex;gap:8px;align-items:center;justify-content:center;margin:0 0 14px}#cook-ings{display:none;max-width:700px;max-height:55vh;overflow:auto;text-align:start;font-size:22px;line-height:1.9;margin:0;padding-inline-start:1.4rem}#cook-mode.show-ings #cook-ings{display:block}#cook-mode.show-ings #cook-step,#cook-mode.show-ings .cook-nav{display:none}.ing-done{opacity:.45;text-decoration:line-through}.cook-btn{display:block;margin:14px auto;padding:12px 22px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;font-size:17px;cursor:pointer}.timer-btn{scroll-margin-bottom:7rem;min-height:44px;margin-inline-start:8px;padding:8px 14px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;cursor:pointer;font-size:14px}#cook-mode{position:fixed;inset:0;box-sizing:border-box;background:#0d0a05;color:#fff8e6;z-index:10080;display:none;flex-direction:column;align-items:center;justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(18px + env(safe-area-inset-top,0px)) 20px calc(6.5rem + env(safe-area-inset-bottom,0px))!important;text-align:center}#cook-mode.open{display:flex}#cook-step{font-size:30px;line-height:1.7;max-width:700px}#cook-count{color:#c9a227;margin-bottom:18px;font-size:18px}.cook-nav{display:flex;gap:14px;margin-top:28px}.cook-nav button{padding:14px 30px;font-size:19px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;cursor:pointer}.cook-nav button:disabled{opacity:.35;cursor:default}#cook-step{margin:auto 0;width:100%}#cook-timer{margin:18px auto 0;min-height:52px;padding:12px 26px;border-radius:999px;border:1px solid #c9a227;background:#c9a227;color:#1a1408;font-size:19px;font-weight:800;cursor:pointer}#cook-timer[hidden]{display:none}#cook-mode.show-ings #cook-timer{display:none}.cook-tabs,.cook-font{flex:0 0 auto}.cook-tabs{position:sticky;top:0;z-index:2;background:#0d0a05;padding-top:6px;width:100%}.cook-nav{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:2;background:#0d0a05;padding:8px 0;width:100%;justify-content:center}';
 document.head.appendChild(style);
 document.querySelectorAll('.ing-sec ul li').forEach(function(li){
   li.classList.add('ing-item');
   li.title='دوس لما تحط المكوّن';
   li.addEventListener('click',function(){li.classList.toggle('ing-done');});
 });
 /* "ساعة و45 دقيقة" / "1 hour and 45 minutes" are one duration (105), not 45 */
 var HM=/(\d+\s*(?:ساعات|ساعة|hours?)|ساعتين|ساعتان|ساعة|ساعه|\b(?:an|one) hour)\s*(?:و\s*|and\s+)?(\d+\s*(?:دقيقة|دقائق|دقيقه|minutes?|mins?)|نصف(?!\s*ساعة)|ربع(?!\s*ساعة)|a half)/gi;
 function joinHM(s){return s.replace(HM,function(all,h,m){
   var hh=/ساعتين|ساعتان/.test(h)?2:(parseInt(h,10)||1),mm=/نصف|half/i.test(m)?30:/ربع/.test(m)?15:parseInt(m,10),n=hh*60+mm,ar=/[\u0600-\u06FF]/.test(all);
   return n+(ar?' دقيقة':' minutes');});}
 var steps=[].slice.call(document.querySelectorAll('ol li')).filter(function(li){return !li.closest('.recipe-en');});
 steps.forEach(function(li){
   var matches=joinHM(li.textContent).replace(/(?:كل|every)\s*\d+\s*(?:دقيقة|دقائق|دقيقه|minutes?|mins?)/gi,'').match(/(\d+)\s*(?:دقيقة|دقائق|دقيقه)/g)||[];
   var seenMins={};
   matches.forEach(function(mm){
   var mins=parseInt(mm,10); if(!mins||mins>240||seenMins[mins])return; seenMins[mins]=1;
   var b=document.createElement('button');b.type='button';b.className='timer-btn';b.dataset.mins=mins;b.textContent='⏱ مؤقت '+mins+' دقيقة';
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
 });
 if(!steps.length)return;
 var btn=document.createElement('button');btn.className='cook-btn';btn.type='button';
 var h=document.querySelector('h1');
 window.__wtCookBtn=btn;
 var overlay=document.createElement('div');overlay.id='cook-mode';
 overlay.innerHTML='<div class="cook-tabs" role="tablist"><button type="button" id="cook-tab-ings" role="tab" aria-selected="false">المقادير</button><button type="button" id="cook-tab-steps" role="tab" aria-selected="true" class="on">الخطوات</button></div><div class="cook-font"><button type="button" id="cook-font-minus" aria-label="تصغير الخط">A−</button><button type="button" id="cook-font-plus" aria-label="تكبير الخط">A+</button></div><div id="cook-count"></div><ul id="cook-ings"></ul><div id="cook-step"></div><button type="button" id="cook-timer" hidden></button><div class="cook-nav"><button id="cook-prev">اللي قبلها</button><button id="cook-next">اللي بعدها</button><button id="cook-close">خروج</button></div>';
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
   overlay.querySelector('#cook-tab-ings').textContent=en?'Ingredients':'المقادير';
   overlay.querySelector('#cook-tab-steps').textContent=en?'Steps':'الخطوات';
   overlay.querySelector('#cook-font-minus').setAttribute('aria-label',en?'Smaller text':'تصغير الخط');
   overlay.querySelector('#cook-font-plus').setAttribute('aria-label',en?'Bigger text':'تكبير الخط');
   document.querySelectorAll('.timer-btn[data-mins]').forEach(function(b){if(!b.disabled&&b.textContent.indexOf('🔔')===-1)b.textContent=en?('⏱ '+b.dataset.mins+'-minute timer'):('⏱ مؤقت '+b.dataset.mins+' دقيقة');});
   if(overlay.classList.contains('open')&&!overlay.classList.contains('show-ings'))show();else paintCookTimer();
 }
 var cookTimerIv=null,cookTimerEnd=0,cookTimerMins=0;
 function cookStepMins(){
   var t=joinHM(visibleSteps[i].textContent.replace(/⏱.*$/,'')).replace(/(?:كل|every)\s*\d+\s*(?:دقيقة|دقائق|دقيقه|minutes?|mins?)/gi,''),m=t.match(/(\d+)\s*(?:دقيقة|دقائق|دقيقه|minutes?|mins?)/i),h=t.match(/(\d+)\s*(?:ساعة|ساعات|hours?)/i);
   var n=m?parseInt(m[1],10):(h?parseInt(h[1],10)*60:(/ساعتين|ساعتان/.test(t)?120:0));return (n>0&&n<=720)?n:0;
 }
 var cookTimerLeft=0;
 function paintCookTimer(){
   var tb=overlay.querySelector('#cook-timer'),cb=overlay.querySelector('#cook-cancel'),en=cookEnglish();
   if(!cb){cb=document.createElement('button');cb.type='button';cb.id='cook-cancel';tb.parentNode.insertBefore(cb,tb.nextSibling);
     cb.style.cssText=tb.style.cssText+';min-height:44px;padding:8px 18px;border-radius:12px;margin:8px auto';
     cb.addEventListener('click',function(){stopCookTimer();});}
   cb.textContent=en?'Cancel timer':'إلغاء المؤقت';cb.hidden=!(cookTimerIv||cookTimerLeft);
   if(!cookTimerMins){tb.hidden=true;cb.hidden=true;return;}
   tb.hidden=false;
   var sec=Math.ceil((cookTimerIv?Math.max(0,cookTimerEnd-Date.now()):cookTimerLeft)/1000),clock=Math.floor(sec/60)+':'+('0'+(sec%60)).slice(-2);
   if(cookTimerIv)tb.textContent='⏸ '+clock+(en?' — pause':' — إيقاف مؤقت');
   else if(cookTimerLeft)tb.textContent='▶ '+clock+(en?' — resume':' — استئناف');
   else tb.textContent=en?('⏱ Start '+cookTimerMins+'-minute timer'):('⏱ ابدأ مؤقت '+cookTimerMins+' دقيقة');
 }
 function stopCookTimer(){if(cookTimerIv){clearInterval(cookTimerIv);cookTimerIv=null;}cookTimerLeft=0;paintCookTimer();}
 function show(){
   if(!visibleSteps.length)return;
   overlay.querySelector('#cook-count').textContent=cookEnglish()?('Step '+(i+1)+' of '+visibleSteps.length):('خطوة '+(i+1)+' من '+visibleSteps.length);
   overlay.querySelector('#cook-step').textContent=visibleSteps[i].textContent.replace(/⏱.*$/,'').trim();
   overlay.querySelector('#cook-prev').disabled=(i<=0);
   overlay.querySelector('#cook-next').disabled=(i>=visibleSteps.length-1);
   var mins=cookStepMins();
   if(mins!==cookTimerMins){stopCookTimer();cookTimerMins=mins;}
   paintCookTimer();
 }
 var cookFont=30;
 function paintCookFont(){
   overlay.querySelector('#cook-step').style.fontSize=cookFont+'px';
   overlay.querySelector('#cook-ings').style.fontSize=Math.max(18,cookFont-8)+'px';
 }
 function showIngs(){
   var ul=overlay.querySelector('#cook-ings');ul.innerHTML='';
   document.querySelectorAll('.ing-sec li').forEach(function(li){
     var item=document.createElement('li');
     item.textContent=li.textContent.replace(/\s+/g,' ').trim();
     if(li.classList.contains('ing-done'))item.style.cssText='opacity:.45;text-decoration:line-through';
     ul.appendChild(item);
   });
   overlay.classList.add('show-ings');
   overlay.querySelector('#cook-tab-ings').classList.add('on');
   overlay.querySelector('#cook-tab-ings').setAttribute('aria-selected','true');
   overlay.querySelector('#cook-tab-steps').classList.remove('on');
   overlay.querySelector('#cook-tab-steps').setAttribute('aria-selected','false');
   overlay.querySelector('#cook-count').textContent=cookEnglish()?'Ingredients':'المقادير';
 }
 function showSteps(){
   overlay.classList.remove('show-ings');
   overlay.querySelector('#cook-tab-steps').classList.add('on');
   overlay.querySelector('#cook-tab-steps').setAttribute('aria-selected','true');
   overlay.querySelector('#cook-tab-ings').classList.remove('on');
   overlay.querySelector('#cook-tab-ings').setAttribute('aria-selected','false');
   show();
 }
 overlay.querySelector('#cook-tab-ings').addEventListener('click',showIngs);
 overlay.querySelector('#cook-tab-steps').addEventListener('click',showSteps);
 overlay.querySelector('#cook-font-plus').addEventListener('click',function(){cookFont=Math.min(44,cookFont+4);paintCookFont();});
 overlay.querySelector('#cook-font-minus').addEventListener('click',function(){cookFont=Math.max(22,cookFont-4);paintCookFont();});
 paintCookFont();
 syncCookLabels();
 window.addEventListener('wt:language-changed',function(){setTimeout(syncCookLabels,0);});
 if(window.MutationObserver)new MutationObserver(function(){syncCookLabels();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
 btn.addEventListener('click',function(){
   visibleSteps=steps.filter(function(li){return li.offsetParent!==null;});
   if(!visibleSteps.length)visibleSteps=steps;
   i=0;syncCookLabels();showSteps();overlay.classList.add('open');overlay.querySelector('#cook-close').focus();
   if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){wake=w;}).catch(function(){});
 });
 overlay.querySelector('#cook-next').addEventListener('click',function(){if(i<visibleSteps.length-1){i++;show();}});
 overlay.querySelector('#cook-prev').addEventListener('click',function(){if(i>0){i--;show();}});
 overlay.querySelector('#cook-timer').addEventListener('click',function(){
   if(cookTimerIv){clearInterval(cookTimerIv);cookTimerIv=null;cookTimerLeft=Math.max(0,cookTimerEnd-Date.now());paintCookTimer();return;}
   if(!cookTimerMins)return;
   cookTimerEnd=Date.now()+(cookTimerLeft||cookTimerMins*60000);cookTimerLeft=0;
   cookTimerIv=setInterval(function(){
     if(Date.now()>=cookTimerEnd){
       stopCookTimer();
       overlay.querySelector('#cook-timer').textContent=cookEnglish()?'🔔 Time is up!':'🔔 خلص الوقت!';
       try{var ctx=new (window.AudioContext||window.webkitAudioContext)();var o=ctx.createOscillator();o.frequency.value=880;o.connect(ctx.destination);o.start();setTimeout(function(){o.stop();},1200);}catch(e){}
       if(navigator.vibrate)navigator.vibrate([300,150,300]);
     }else paintCookTimer();
   },500);
   paintCookTimer();
 });
 function closeCook(){
   overlay.classList.remove('open');stopCookTimer();if(wake){wake.release();wake=null;}
   if(btn.focus)btn.focus();
 }
 overlay.querySelector('#cook-close').addEventListener('click',closeCook);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('open'))closeCook();});
})();

/* المفضلة + عندي إيه في التلاجة + انزل للوصفة */
(function(){
 var style=document.createElement('style');
 style.textContent='.fav-btn{display:block;margin:10px auto;padding:10px 20px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:#f5d97e;font-size:16px;cursor:pointer}.jump-btn{display:block;margin:10px auto;padding:10px 20px;border-radius:999px;border:1px solid #c9a227;background:#1a1408;color:#f5d97e;font-size:16px;cursor:pointer}#fridge-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px;max-width:760px;margin:0 auto}.fridge-chip{margin:0;padding:8px 10px;min-height:48px;width:100%;border-radius:999px;border:1px solid #c9a227;background:transparent;color:inherit;cursor:pointer;font:inherit}.fridge-chip.on{background:#c9a227;color:#1a1408}#fridge-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;max-width:760px;margin:16px auto 0}.fridge-result{display:flex;align-items:center;justify-content:center;min-height:56px;padding:10px 14px;border:1px solid #c9a227;border-radius:14px;text-align:center}';
 document.head.appendChild(style);
 if(location.pathname.indexOf('/recipes/')!==-1){
   var isRecipeList=/\/recipes\/(?:(?:index|kitchens|section)\.html)?$/i.test(location.pathname);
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
   var cookBtn=window.__wtCookBtn||document.querySelector('.cook-btn'),badge=window.__wtBadge||document.querySelector('.tested-badge'),arArticle=document.querySelector('main article#ar');
   var hasOwnJump=[].slice.call(document.querySelectorAll('button,a')).some(function(x){return /اتخطى.*المقادير|انخطى.*المقادير|Skip to ingredients/i.test(x.textContent||'');});
   if(cookBtn&&!isRecipeList){
     var actions=document.createElement('div');actions.className='wt-recipe-actions';
     if(!hasOwnJump)actions.appendChild(jb);actions.appendChild(cookBtn);
     var anchor=(arArticle&&arArticle.parentNode)?arArticle:(h?h.nextSibling:null);
     var parent=(arArticle&&arArticle.parentNode)?arArticle.parentNode:(h?h.parentNode:null);
     if(parent){parent.insertBefore(actions,anchor);if(badge)parent.insertBefore(badge,actions.nextSibling);}
   }else{
     if(h&&h.parentNode&&!hasOwnJump)h.parentNode.insertBefore(jb,h.nextSibling);
     if(badge&&h&&h.parentNode)h.parentNode.insertBefore(badge,(jb.parentNode?jb:h).nextSibling);
   }
   if(!isRecipeList&&!document.querySelector('.print-btn,#printBtn')&&![].slice.call(document.querySelectorAll('button')).some(function(b){return /طباعة الوصفة|اطبع الوصفة|Print recipe/i.test(b.textContent||'');})){
     var ps=document.createElement('div');ps.className='wt-print-share';
     var pb=document.createElement('button');pb.type='button';pb.className='wt-print-btn';
     var sb=document.createElement('button');sb.type='button';sb.className='wt-share-btn';
     function syncPs(){var en=jumpEnglish();pb.textContent=en?'Print recipe':'طباعة الوصفة';sb.textContent=en?'Share recipe':'مشاركة الوصفة';pb.setAttribute('aria-label',pb.textContent);sb.setAttribute('aria-label',sb.textContent);}
     syncPs();window.addEventListener('wt:language-changed',function(){setTimeout(syncPs,0);});
     pb.addEventListener('click',function(){window.print();});
     sb.addEventListener('click',function(){var data={title:document.title,url:location.href};if(navigator.share){navigator.share(data).catch(function(){});}else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){sb.textContent=jumpEnglish()?'Link copied':'اتنسخ الرابط';setTimeout(syncPs,2000);});}});
     ps.appendChild(pb);ps.appendChild(sb);
     var anchorEl=document.querySelector('.wt-recipe-actions')||jb;
     if(anchorEl&&anchorEl.parentNode)anchorEl.parentNode.insertBefore(ps,anchorEl.nextSibling);
     else if(h&&h.parentNode)h.parentNode.insertBefore(ps,h.nextSibling);
   }
   return;
 }
 /* الصفحة الرئيسية: مفضلة + تلاجة */
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 if(!/(?:^|\/)index\.html$/i.test(location.pathname)&&!/\/$/.test(location.pathname))return;
 if(document.getElementById('fridge-chips')||document.getElementById('fridgeSearch'))return; /* groups-dec24: no duplicate fridge */
 var main=document.querySelector('main')||document.body;
 var MAP={'دجاج':['chicken-biryani','chicken-maqluba','buffalo-wings','crispy-chicken-burger','grilled-chicken-burger','chicken-quesadilla','chicken-tandoori','rotisserie-chicken','shish-tawook','saleeg-taifi'],'لحمة':['beef-onion-tagine','shish-kebab','smash-burger','philly-cheesesteak','asian-beef-noodles','kibbeh-bil-laban'],'جبنة':['cheese-sauce','chicken-quesadilla','philly-cheesesteak','smash-burger','spinach-pasta','salted-caramel-cheesecake'],'عدس':['lentil-soup'],'رز':['chicken-biryani','chicken-maqluba','saleeg-taifi'],'زبادي':['kibbeh-bil-laban','chicken-tandoori','garlic-sauce'],'ثوم':['garlic-sauce','bbq-garlic-sauce','kibbeh-bil-laban','lentil-soup','asian-beef-noodles','grilled-chicken-garlic-lemon','smash-burger','grilled-chicken-burger','crispy-chicken-burger','philly-cheesesteak'],'سبانخ':['spinach-pasta'],'مانجو':['mango-sauce'],'سماق':['sumac-sauce'],'شعير':['talbina'],'جريش':['jareesh-najdi']};
 var NAMES={'chicken-biryani':'برياني الدجاج','chicken-maqluba':'المقلوبة الملكية','buffalo-wings':'أجنحة البافلو','crispy-chicken-burger':'البرجر الكرسبي','grilled-chicken-burger':'برجر الدجاج المشوي','chicken-quesadilla':'كاساديا الدجاج','chicken-tandoori':'دجاج تندوري','rotisserie-chicken':'الدجاج المشوي','shish-tawook':'شيش طاووق','saleeg-taifi':'السليق الطائفي','beef-onion-tagine':'طاجن لحمة بالبصل','shish-kebab':'شيش كباب','smash-burger':'سماش برجر البيت','philly-cheesesteak':'فيلي تشيز ستيك','asian-beef-noodles':'نودلز اللحم الآسيوية','kibbeh-bil-laban':'الكبة باللبن','cheese-sauce':'صوص الجبنة','spinach-pasta':'مكرونة بصوص السبانخ','salted-caramel-cheesecake':'تشيز كيك الكراميل المملح','lentil-soup':'شوربة العدس الأصفر','garlic-sauce':'صوص الثوم','bbq-garlic-sauce':'صوص الباربكيو بالثوم','mango-sauce':'صوص المانجو','sumac-sauce':'صوص السماق','talbina':'التلبينة النبوية','jareesh-najdi':'الجريش النجدي','lentil-soup':'شوربة العدس الأصفر','asian-beef-noodles':'نودلز اللحم الآسيوية','grilled-chicken-garlic-lemon':'الدجاج المشوي بالثوم والليمون'};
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
     var need=Object.keys(chosen).filter(function(k){return chosen[k];}).length;var out=Object.keys(score).filter(function(s){return score[s]===need;}).sort().slice(0,10);
     fridge.querySelector('#fridge-results').innerHTML=out.length?out.map(function(s){return '<a class="fridge-result" href="recipes/'+s+'.html">'+(NAMES[s]||s)+'</a>';}).join(''):'';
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
 var fen=document.documentElement.lang==='en';sec.innerHTML=fen?'<h2>📩 Have ingredients and not sure what to make?</h2><p>Write what is in your fridge and send it to us; we will reply with a Wasfa w Takka recipe, and the best request each week may become a video.</p><textarea id="fridge-request" rows="3" style="width:100%;max-width:560px;padding:12px;border-radius:12px" placeholder="Example: I have chicken, potatoes and cheese..."></textarea><br><button id="fridge-send" class="jump-btn">Send request</button>':'<h2>📩 عندك مكونات ومش عارف تعمل بيها إيه؟</h2><p>اكتب اللي عندك في التلاجة وابعت لنا، وهنرد عليك بوصفة من مطبخ وصفة وتكة، وأحلى طلب كل أسبوع ممكن يبقى فيديو.</p><textarea id="fridge-request" rows="3" style="width:100%;max-width:560px;padding:12px;border-radius:12px" placeholder="مثال: عندي دجاج وبطاطس وجبنة..."></textarea><br><button id="fridge-send" class="jump-btn">ابعت الطلب</button>';
 sec.style.cssText='max-width:1100px;margin:2rem auto;padding:0 1rem';var fol2=document.getElementById('follow');if(fol2)main.insertBefore(sec,fol2);else main.appendChild(sec);
 sec.querySelector('#fridge-send').addEventListener('click',function(){
   var txt=sec.querySelector('#fridge-request').value.trim();
   if(!txt){alert(document.documentElement.lang==='en'?'Write your ingredients first':'اكتب المكونات اللي عندك الأول');return;}
   var msg='طلب وصفة من التلاجة\nعندي في التلاجة: '+txt; if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).catch(function(){}); window.open('contact.html'+(document.documentElement.lang==='en'?'?lang=en':''),'_blank','noopener');
 });
})();


/* وصفة اليوم */
(function(){
 if(location.pathname.indexOf('/recipes/')!==-1)return;
 if(!/(?:^|\/)index\.html$/i.test(location.pathname)&&!/\/$/.test(location.pathname))return;
 if(document.querySelector('.wt-recipe-of-day'))return;
 var RECIPES=[['lentil-soup','شوربة العدس الأصفر'],['beef-onion-tagine','طاجن لحمة بالبصل'],['chicken-biryani','برياني الدجاج'],['saleeg-taifi','السليق الطائفي'],['jareesh-najdi','الجريش النجدي'],['kibbeh-bil-laban','الكبة باللبن'],['buffalo-wings','أجنحة البافلو'],['chicken-maqluba','المقلوبة الملكية'],['salted-caramel-cheesecake','تشيز كيك الكراميل المملح']];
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
   var b=document.createElement('button');b.type='button';b.textContent=document.documentElement.lang==='en'?'📱 Install the Wasfa w Takka app':'📱 ثبّت تطبيق وصفة وتكة';b.className='jump-btn wt-install-btn';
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
   var nativeArabic=wrap.querySelector(".wt-ar");
   if(nativeArabic)nativeArabic.click();
   else{panel.hidden=true;toggle.setAttribute("aria-expanded","false");}
  });
  actions.appendChild(arabic);actions.appendChild(close);panel.insertBefore(actions,panel.firstChild);
  var st=document.createElement("style");
  st.textContent="#wasfa-translate .wt-panel-actions{display:flex;gap:8px;margin-bottom:10px}#wasfa-translate .wt-close,#wasfa-translate .wt-arabic{flex:1;min-height:38px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-close{background:#4a2810}";
  document.head.appendChild(st);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){enhance();});
 else{enhance();}
 /* No document-wide observer needed: init() creates and marks the language wrapper; DOMContentLoaded handles any pre-existing wrapper. *//* Preview layout fixes: subscribe label, floating buttons, recipe of the day */(function(){var st=document.createElement('style');st.id='wt-preview-layout-fixes';st.textContent='.mobile-bar .mb-sub{box-sizing:border-box!important;min-width:0!important;flex:1.3 1 0!important;padding-inline:.65rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important;align-items:center!important;justify-content:center!important}.mobile-bar .mb-watch{box-sizing:border-box!important;min-width:0!important;flex:1.4 1 0!important;padding-inline:.65rem!important;white-space:normal!important;line-height:1.3!important;text-align:center!important}.wt-dock a,.wt-dock button{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;padding-inline:.55rem!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.3!important;text-align:center!important}.wt-recipe-of-day{box-sizing:border-box!important;padding-inline:1.5rem!important}html[lang=en] th,html[lang=en] td{text-align:left!important}html[lang=en] input[type=number]{direction:ltr!important;font-variant-numeric:lining-nums!important}@media(max-width:760px){.mobile-bar{bottom:calc(4.7rem + env(safe-area-inset-bottom,0px))!important}body{padding-bottom:calc(9.5rem + env(safe-area-inset-bottom,0px))!important}}.wt-recipe-of-day>*{box-sizing:border-box!important;max-width:100%!important}@media(max-width:760px){.wt-recipe-of-day{padding-inline:1.5rem!important}.wt-install-btn{position:relative!important;z-index:1!important;max-width:calc(100vw - 7rem)!important;white-space:normal!important;line-height:1.35!important}}';document.head.appendChild(st);})();
})();



/* Wasfa w Takka: built-in Arabic/English translation (preview phase 1) */
(function(){
 "use strict";
 var translations=(window.WT_TRANSLATIONS&&Object.keys(window.WT_TRANSLATIONS).length)?window.WT_TRANSLATIONS:{};
 var WT_OVERRIDES={"كمية الوصفة":"Recipe quantity","كمية الوصفة:":"Recipe quantity:","النصف ×0.5":"Half ×0.5","الأصلية ×1":"Original ×1","الضعف ×2":"Double ×2","3 أضعاف ×3":"Triple ×3","أضعاف":"times","كل المقادير بالجرام فقط":"All ingredients in grams only","بالجرام فقط":"in grams only","القسم:":"Category:","السلامة والحفظ والحساسية":"Safety, storage & allergies","حساسية:":"Allergies:","نتائج إضافية من كل الوصفات (1304)":"More results from all recipes (1304)","شاهد الفيديو":"Watch the video","نزلت · شاهدها دلوقتي":"Out now · Watch it","تصفّح حسب المطبخ":"Browse by cuisine","وصفاتك المحفوظة":"Your saved recipes","المطبخ السعودي":"Saudi kitchen","المطبخ المصري":"Egyptian kitchen","المشروبات الباردة":"Cold drinks","المشروبات الساخنة":"Hot drinks","المعجنات الرئيسية":"Main pastries & pasta","المطابخ العالمية":"World kitchens","كل الوصفات المكتوبة":"All written recipes","الوصفات المكتوبة بالمقادير":"Written recipes with quantities","ابحث واطبخ":"Search & cook","الفهرس":"Index","→ الفهرس":"\u2190 Index","اختار المطبخ، وكل مطبخ فيه وصفاته الرئيسية بس.":"Pick a kitchen; each one holds only its own main dishes.","عندك إيه في التلاجة؟":"What\u2019s in your fridge?","مسح":"Clear","مكونات التلاجة":"Fridge ingredients","يمني":"Yemeni","إسباني":"Spanish","مكسيكي":"Mexican","سوداني":"Sudanese","بحريات":"Seafood dishes","البحريات":"Seafood dishes","حسب الوقت المسجل في بيانات الوصفة.":"Based on the time recorded in the recipe data.","وصفة اليوم":"Recipe of the day","أكمل من حيث وقفت":"Continue where you left off","أحدث الفيديوهات":"Latest videos","مداخل سريعة":"Quick links","تصفية حسب المطبخ":"Filter by cuisine","تصفية حسب النوع":"Filter by type","تصفية حسب الوقت":"Filter by time","ملح":"Salt","طريقة عمل صوص الثوم":"Creamy Garlic Sauce","تنبيه التقدير:":"Estimate note:","السعرات والبروتين تقديريان تقريبياً لكل حصة، محسوبان من متوسطات قيم المكونات النيئة الشائعة، ويتغيران حسب العلامة التجارية ونسبة الدهن الفعلية وكمية الزيت الممتصة وحجم الحصة. ليست هذه الوصفة نصيحة طبية ولا تحمل أي ادعاء علاجي، ومن لديه حالة صحية أو حساسية يراجع مختصاً وملصقات المنتجات.":"Calories and protein are rough per-serving estimates, calculated from average values for common raw ingredients; they vary with brand, actual fat percentage, absorbed oil and serving size. This recipe is not medical advice and makes no treatment claim; anyone with a health condition or allergy should check with a specialist and read product labels.","مسار التنقل":"Breadcrumb","طبق مطازيز نجدية باللحم والخضار يتصاعد منه البخار":"Najdi matazeez with meat and vegetables, steam rising","صينية بطاطس باللحمة والبصل المقلي والبشاميل والموزاريلا":"Baked potatoes with meat, fried onion, bechamel and mozzarella","أطباق عربية":"Arab dishes","أرز وأطباق رئيسية":"Rice and main dishes","أمريكي · تكفي 2–3":"American · Serves 2–3","أمريكي · تصنع 8 أقراص برجر":"American · Makes 8 patties","عالمي · تصنع 8 أقراص برجر":"International · Makes 8 patties","المطبخ السعودي · أرز ودجاج":"Saudi cuisine · Rice and chicken","المطبخ الهندي · تكفي 6 أشخاص":"Indian cuisine · Serves 6","المطبخ الأمريكي · تكفي 4 أشخاص":"American cuisine · Serves 4","المطبخ المصري · تكفي 4–6 أشخاص":"Egyptian cuisine · Serves 4–6","حلويات عالمية · قالب 22 سم":"International desserts · 22 cm pan","التحكم في الاستماع":"Listening controls","كمية الوصفة النصف ×0.5":"Recipe quantity: half ×0.5","كمية الوصفة الأصلية ×1":"Recipe quantity: original ×1","كمية الوصفة الضعف ×2":"Recipe quantity: double ×2","كمية الوصفة 3 أضعاف ×3":"Recipe quantity: triple ×3"};
 function applyOverrides(){if(window.WT_TRANSLATIONS)Object.assign(window.WT_TRANSLATIONS,WT_OVERRIDES);translations=window.WT_TRANSLATIONS||translations;}
 applyOverrides();
 var dictState=Object.keys(translations).length?"ready":"idle",dictWaiters=[],dictAttempts=0,DICT_MAX_ATTEMPTS=3,languageObserver=null;
 function hasReadyDict(){return !!(window.WT_TRANSLATIONS&&typeof window.WT_TRANSLATIONS==="object"&&Object.keys(window.WT_TRANSLATIONS).length);}
 function finishDictLoad(ok){
  if(ok&&hasReadyDict()){applyOverrides();translations=window.WT_TRANSLATIONS;if(typeof translatePhrase==="function")translatePhrase._skeletons=null;dictState="ready";}
  else dictState="idle";
  var w=dictWaiters;dictWaiters=[];w.forEach(function(f){try{f(dictState==="ready");}catch(e){}});
 }
 function dictAttemptFailed(){dictState="idle";if(dictAttempts<DICT_MAX_ATTEMPTS)ensureDictionary(function(){});else finishDictLoad(false);}
 function ensureDictionary(cb,manual){
  if(hasReadyDict()){applyOverrides();translations=window.WT_TRANSLATIONS;if(typeof translatePhrase==="function")translatePhrase._skeletons=null;dictState="ready";cb(true);return;}
  if(manual&&dictState!=="loading")dictAttempts=0;
  if(dictAttempts>=DICT_MAX_ATTEMPTS){cb(false);return;}
  dictWaiters.push(cb);
  if(dictState==="loading")return;
  dictState="loading";
  var early=document.querySelector('script[src*="takka-dict.js?v=20270102a"]');
  if(early&&!early.dataset.wtDictDone&&!early.dataset.wtDictError){
   dictAttempts++;
   var settledEarly=false;
   var earlyTimer=setTimeout(function(){
    if(settledEarly)return;settledEarly=true;
    if(hasReadyDict()){finishDictLoad(true);return;}
    early.dataset.wtDictError="1";if(early.parentNode)early.parentNode.removeChild(early);
    dictAttemptFailed();
   },3500);
   early.addEventListener("load",function(){if(settledEarly)return;settledEarly=true;clearTimeout(earlyTimer);early.dataset.wtDictDone="1";if(hasReadyDict())finishDictLoad(true);else{early.dataset.wtDictError="1";if(early.parentNode)early.parentNode.removeChild(early);dictAttemptFailed();}},{once:true});
   early.addEventListener("error",function(){if(settledEarly)return;settledEarly=true;clearTimeout(earlyTimer);early.dataset.wtDictError="1";if(early.parentNode)early.parentNode.removeChild(early);dictAttemptFailed();},{once:true});
   return;
  }
  var me=document.querySelector('script[src*="takka-plus.js"]');
  var src=me?me.getAttribute("src").replace(/takka-plus\.js.*$/,"takka-dict.js?v=20270102a"):"assets/takka-dict.js?v=20270102a";
  dictAttempts++;
  var s=document.createElement("script");s.src=src;s.async=true;
  var settled=false,timer=setTimeout(function(){if(settled)return;settled=true;if(hasReadyDict()){finishDictLoad(true);return;}if(s.parentNode)s.parentNode.removeChild(s);dictAttemptFailed();},6000);
  s.onload=function(){if(settled)return;settled=true;clearTimeout(timer);s.dataset.wtDictDone="1";if(hasReadyDict())finishDictLoad(true);else{s.dataset.wtDictError="1";if(s.parentNode)s.parentNode.removeChild(s);dictAttemptFailed();}};
  s.onerror=function(){if(settled)return;settled=true;clearTimeout(timer);s.dataset.wtDictError="1";if(s.parentNode)s.parentNode.removeChild(s);dictAttemptFailed();};
  document.head.appendChild(s);
 }
 var supported={"index.html":true,"kibbeh-bil-laban.html":true,"spinach-pasta.html":true,"lentil-soup.html":true,"chicken-biryani.html":true,"chicken-maqluba.html":true,"asian-beef-noodles.html":true,"bbq-garlic-sauce.html":true,"beef-onion-tagine.html":true,"buffalo-wings.html":true,"cheese-sauce.html":true,"chicken-quesadilla.html":true,"chicken-tandoori.html":true,"coriander-mint-sauce.html":true,"crispy-chicken-burger.html":true,"garlic-sauce.html":true,"grilled-chicken-burger.html":true,"jareesh-najdi.html":true,"mango-sauce.html":true,"moroccan-pastilla.html":true,"philly-cheesesteak.html":true,"rotisserie-chicken.html":true,"saleeg-taifi.html":true,"salted-caramel-cheesecake.html":true,"shish-kebab.html":true,"shish-tawook.html":true,"smash-burger.html":true,"sumac-sauce.html":true,"talbina.html":true,"qursan-najdi.html":true,"haneeth-aseeri.html":true,"matazeez-najdi.html":true,"potato-negresco.html":true,"crispy-chicken-broast.html":true,"grilled-chicken-garlic-lemon.html":true,"chicken.html":true,"grills.html":true,"tools.html":true,"about.html":true,"budget-recipes.html":true,"clinic.html":true,"clinic-saleeg-vs-jareesh.html":true,"clinic-why-chicken-dry.html":true,"clinic-why-kofta-falls.html":true,"contact.html":true,"desserts.html":true,"egyptian.html":true,"glossary.html":true,"menu.html":true,"privacy.html":true,"quick-dinner.html":true,"sauces.html":true,"saudi.html":true,"shopping.html":true,"takka-today.html":true,"weekly-menu.html":true,"whatsapp.html":true,"winter-soups.html":true};
 var originals=new WeakMap(),attrOriginals=new WeakMap(),english=false,desiredEnglish=null;
 function pageSupported(){
  var p=location.pathname.toLowerCase();
  try{p=decodeURIComponent(p);}catch(e){}
  p=p.replace(/\/+$/,"");
  var file=p.split("/").pop()||"";
  /* 404 is translated like every other page (placeholder + footer included) */
  if(file===""||file==="index.html"||file==="recipes")return true;
  if(supported[file])return true;
  // Content-based fallback: never depend on base path / slug alone.
  return true;
 }
 function scaleEnglishIngredient(source,factor){
  if(factor===1)return source;
  function fmt(n){if(Math.abs(n-Math.round(n))<0.001){var r=String(Math.round(n));return r.replace(/\B(?=(\d{3})+(?!\d))/g,",");}return String(Math.round(n*100)/100);}
  function num(v){return v==="½"?0.5:(v==="¼"?0.25:(v==="¾"?0.75:parseFloat(String(v).replace(/,/g,""))));}
  var t=String(source);
  t=t.replace(/(\d[\d,]*(?:\.\d+)?|[½¼¾])\s*[–-]\s*(\d[\d,]*(?:\.\d+)?|[½¼¾])(\s*(?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|slices?|pieces?|servings?|triangles?))(?=$|[^\w])/gi,function(all,a,b,unit){return fmt(num(a)*factor)+"–"+fmt(num(b)*factor)+unit;});
  t=t.replace(/(\d[\d,]*(?:\.\d+)?)\s+(Nesto cheese triangles)/g,function(all,a,unit){return fmt(num(a)*factor)+" "+unit;});
  return t.replace(/(^|[^\w.])((?:\d[\d,]*(?:\.\d+)?|½|¼|¾))(\s*(?:(?:small|medium|large|fresh|dried|ripe)\s+)?)((?:g|kg|ml|l|tbsp|tsp|cups?|cloves?|eggs?|egg|slices?|pieces?|onions?|onion|lemons?|lemon|servings?|triangles?|pinches?|bunches?|heads?|stalks?|tomatoes?|carrots?|potatoes?))(?=$|[^\w])/gi,function(all,prefix,n,space,unit){return prefix+fmt(num(n)*factor)+space+unit;});
 }
 /* Garlic sauce title translation: keep this inside the translation dictionary scope. */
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
 var wtFixLabels={
  "▶ شاهد أحدث وصفة":"▶ Watch the latest recipe",
  "شاهد أحدث وصفة":"Watch the latest recipe",
  "✉ اشترك في القناة":"✉ Subscribe to the channel",
  "اشترك في القناة":"Subscribe to the channel","تابعنا على إنستجرام":"Follow us on Instagram","تابعنا على المنصات":"Follow us on the platforms",
  "اشترك الآن":"Subscribe now",
  "شاهد أحدث وصفة واشترك في يوتيوب":"Watch the latest recipe and subscribe on YouTube",
  "شاهد أحدث وصفة: الكبة باللبن":"Watch the latest recipe: Kibbeh bil Laban",
  "الكبة باللبن":"Kibbeh Bil Laban",
  "صلوا على النبي ﷺ واشتركوا ليصلكم جديد الوصفات":"Subscribe to get every new recipe",
  "اعمل منيو":"Make a menu","أدوات المطبخ":"Kitchen tools","كل الوصفات":"All recipes",
  "الرئيسية":"Home","الوصفات":"Recipes","بحث":"Search","مشترياتي":"My shopping",
  "طريقة التحضير":"Method","المقادير":"Ingredients","المكونات":"Ingredients",
  "بدون طهي":"No cooking","المطبخ الشامي":"Levantine kitchen","المطبخ المصري":"Egyptian kitchen",
  "المطبخ السعودي":"Saudi kitchen","المطابخ العالمية":"World kitchens","الصوصات":"Sauces",
  "نحو 730 جرام":"About 730 g","تحضير نحو 10 دقيقة":"Prep: about 10 min"
 };
 function translatePhrase(key){
  if(!key)return null;
  if(translations[key])return translations[key];
  if(wtFixLabels[key])return wtFixLabels[key];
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
  if(m=key.match(/^(\d+)\s+(?:وصفة|وصفات)(?:\s+فريدة)?$/))return m[1]+(m[1]==="1"?" recipe":" recipes");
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
   var skeleton=function(x){return String(x).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/\d+(?:[.,]\d+)?/g,"#").replace(/(^|[^\u0600-\u06FF])(كيلو(?:جرام)?|لتر|جرام|غرام|جم|ملليلتر|مل)(?=$|[^\u0600-\u06FF])/g,"$1U");};
   var sk=skeleton(key);
   if(!translatePhrase._skeletons&&Object.keys(translations).length){translatePhrase._skeletons={};Object.keys(translations).forEach(function(k){var s2=skeleton(k);if(s2.indexOf("#")!==-1&&!translatePhrase._skeletons[s2])translatePhrase._skeletons[s2]=k;});}
   var origKey=translatePhrase._skeletons?translatePhrase._skeletons[sk]:null;
   if(origKey&&origKey!==key){
    var numsWithUnits=function(x){var out=[],re=/(\d+(?:[.,]\d+)?)\s*(كيلو(?:جرام)?|لتر|جرام|غرام|جم|ملليلتر|مل)?(?![\u0600-\u06FF])/g,m;var y=x.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});while(m=re.exec(y)){var v=parseFloat(m[1].replace(",","."));if(m[2]==="كيلو"||m[2]==="كيلوجرام"||m[2]==="لتر")v*=1000;out.push(String(v));}return out;};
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
 function ratingStars(w){
  var els=Array.prototype.slice.call(w.querySelectorAll('button,[role="button"]'));
  if(els.length<5){
   var seen=[],svgs=w.querySelectorAll('svg');
   svgs.forEach(function(sv){var host=sv.closest('button,[role="button"],a,span,div')||sv;if(seen.indexOf(host)===-1)seen.push(host);});
   if(seen.length>=5)els=seen;
  }
  return els.slice(0,5);
 }
 function paintRatingChoice(w){
  var choice=window.__wtRatingChoice||0;if(!choice)return;
  ratingStars(w).forEach(function(el,i){
   el.style.opacity=i<choice?'1':'.32';
   el.style.filter=i<choice?'':'grayscale(1)';
   el.setAttribute('aria-pressed',i<choice?'true':'false');
  });
 }
 function localizeRatingWidget(){
  var w=document.getElementById("tiklocker-rating-widget");if(!w)return;
  ratingStars(w).forEach(function(el,i){
   var n=i+1;
   var lbl=english?(n===1?'Rate 1 star':'Rate '+n+' stars'):(n===1?'قيّم بنجمة واحدة':n===2?'قيّم بنجمتين':'قيّم بـ'+n+' نجوم');
   if(el.getAttribute('aria-label')!==lbl)el.setAttribute('aria-label',lbl);
   if(el.getAttribute('title')!==lbl)el.setAttribute('title',lbl);
   if(el.tagName==='BUTTON'){if(el.type!=='button')el.type='button';}
   else{if(el.getAttribute('role')!=='button')el.setAttribute('role','button');if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');}
   var pressed=(window.__wtRatingChoice&&n<=window.__wtRatingChoice)?'true':'false';
   if(el.getAttribute('aria-pressed')!==pressed)el.setAttribute('aria-pressed',pressed);
   if(!el.dataset.wtRateKeyBound){el.dataset.wtRateKeyBound='1';el.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '||ev.key==='Spacebar'){ev.preventDefault();el.click();}});}
   if(!el.dataset.wtRateBound){el.dataset.wtRateBound='1';el.addEventListener('click',function(){
     window.__wtRatingChoice=n;
     var box=document.querySelector('.rating-box');
     if(box){var note=box.querySelector('.rating-confirm');
       if(!note){note=document.createElement('p');note.className='rating-confirm';note.setAttribute('aria-live','polite');box.appendChild(note);}
       note.textContent=english?('Your rating was recorded ✓ ('+(n===1?'1 star':n+' stars')+'). Thank you!'):('تم تسجيل تقييمك ✓ ('+(n===1?'نجمة واحدة':n===2?'نجمتان':n+' نجوم')+'). شكراً لك!');
     }
     setTimeout(function(){paintRatingChoice(w);},60);
     setTimeout(function(){paintRatingChoice(w);},600);
   });}
  });
  paintRatingChoice(w);
  var map=english?{"كيف تقيّمنا؟":"How would you rate us?","شكراً لملاحظاتك!":"Thank you for your feedback!","المتوسط:":"Average:","تقييمات)":"votes)","مدعوم من":"Powered by"}:{"How would you rate us?":"كيف تقيّمنا؟","Thank you for your feedback!":"شكراً لملاحظاتك!","Average:":"المتوسط:","votes)":"تقييمات)","Powered by":"مدعوم من"};
  var rl0=document.querySelector(".rating-box .rating-loading");if(rl0&&w.children.length)rl0.remove();
  var walker=document.createTreeWalker(w,NodeFilter.SHOW_TEXT),nodes=[],n;
  while(n=walker.nextNode())nodes.push(n);
  nodes.forEach(function(node){var out=node.nodeValue;Object.keys(map).forEach(function(k){out=out.split(k).join(map[k]);});
   if(!english){out=out.replace(/\bAverage\s*:/g,"المتوسط:").replace(/\bvotes\b/g,"تقييمات").replace(/Powered by/g,"مدعوم من").replace(/How would you rate us\?/g,"كيف تقيّمنا؟").replace(/Thank you for your feedback!/g,"شكراً لملاحظاتك!");}
   else{out=out.replace(/المتوسط\s*:/g,"Average:").replace(/تقييمات/g,"votes").replace(/مدعوم من/g,"Powered by").replace(/كيف تقيّمنا؟/g,"How would you rate us?").replace(/شكراً لملاحظاتك!/g,"Thank you for your feedback!");}
   out=out.replace(/^\s*\.\.\.\s*$/g,english?'No ratings yet — be the first to rate':'لسه مفيش تقييمات — كن أول من يقيّم').replace(/(المتوسط|Average)?\s*:?\s*0\.0\s*(\(\s*0\s*(تقييمات|votes)\))?/g,english?"No ratings yet — be the first to rate":"لسه مفيش تقييمات — كن أول من يقيّم");
   out=out.replace(/\b1\s*votes\b/g,'1 vote').replace(/\b1vote\b/g,'1 vote').replace(/\(\s*1\s*vote\s*\)/g,'(1 vote)')
          .replace(/1\s*تقييمات/g,'تقييم واحد').replace(/\(\s*تقييم واحد\s*\)/g,'(تقييم واحد)');
   if(node.nodeValue!==out)node.nodeValue=out;});
  var ratingText=w.textContent||"";
  if(/No ratings yet|No reviews yet|لسه مفيش تقييمات|لا تقييمات بعد/.test(ratingText)){
   nodes.forEach(function(node){
    var cleaned=node.nodeValue
     .replace(/\(\s*0\s*(?:votes|تقييمات)\s*\)/g,"")
     .replace(/^\s*0\s*(?:votes|تقييمات)\s*$/g,"")
     .replace(/^\s*(?:Average:|المتوسط:)\s*$/g,"")
     .replace(/^\s*\(?\s*0\s*$/g,"")
     .replace(/^\s*\(\s*$/g,"")
     .replace(/^\s*(?:votes?|تقييمات)\)?\s*$/g,"")
     .replace(/(?:Average:|المتوسط:)\s*(?=No ratings yet|No reviews yet|لسه مفيش تقييمات|لا تقييمات بعد)/g,"")
     .replace(/\s{2,}/g," ");
    if(node.nodeValue!==cleaned)node.nodeValue=cleaned;
   });
  }
  // count and unit may be separate text nodes: "(1" + "votes)"
  for(var vi=0;vi<nodes.length;vi++){
   var prevText=vi>0?nodes[vi-1].nodeValue:'';
   if(english&&/^\s*votes?\b/.test(nodes[vi].nodeValue)&&/(^|[^\d])1\s*$/.test(prevText)){var pv=prevText.replace(/1\s*$/,'1 ');if(nodes[vi-1].nodeValue!==pv)nodes[vi-1].nodeValue=pv;var vv=nodes[vi].nodeValue.replace(/^\s*votes?\b/,'vote');if(nodes[vi].nodeValue!==vv)nodes[vi].nodeValue=vv;}
   if(!english&&/^\s*تقييمات\b/.test(nodes[vi].nodeValue)&&/(^|[^\d])1\s*$/.test(prevText)){var pv2=prevText.replace(/1\s*$/,'');if(nodes[vi-1].nodeValue!==pv2)nodes[vi-1].nodeValue=pv2;var vv2=nodes[vi].nodeValue.replace(/^\s*تقييمات\b/,'تقييم واحد');if(nodes[vi].nodeValue!==vv2)nodes[vi].nodeValue=vv2;}
  }
 }
  function translateTextNode(node,toEnglish){
  if(!node||!node.nodeValue)return;
  if(node.parentElement&&node.parentElement.closest&&node.parentElement.closest("#tiklocker-rating-widget"))return;var raw=node.nodeValue,key,translated,state=originals.get(node);
  if(!raw.trim())return;
  if(!state){state={source:raw,last:raw};originals.set(node,state);}
  else if(raw!==state.last){
   var skel=function(x){return String(x).replace(/[\d½¼¾]+(?:[.,]\d+)?/g,"#");};
   if(toEnglish&&!/[\u0600-\u06FF]/.test(raw)&&!/[\u0600-\u06FF]/.test(state.last)&&skel(raw)===skel(state.last)){state.last=raw;return;}
   if(toEnglish&&!/[\u0600-\u06FF]/.test(raw)&&/[\u0600-\u06FF]/.test(state.source)){var own=translatePhrase(state.source.trim());if(!own||/[\u0600-\u06FF]/.test(own)){state.last=raw;return;}}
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
  if(root.querySelectorAll)nodes=nodes.concat(Array.prototype.slice.call(root.querySelectorAll("[alt],[aria-label],[title],[placeholder],meta[content]")));
  nodes.forEach(function(el){if(el.id==="wtThemeBtn")return;if(el.closest&&el.closest("#wasfa-translate"))return;attrs.forEach(function(a){if(!el.hasAttribute(a))return;
   if(a==="aria-label"&&el.dataset&&el.dataset.nav==="shopping")return;
   if(a==="aria-label"&&el.classList&&el.classList.contains("ing-check")){
    var li=el.closest("li");var liText=li?li.textContent.trim():"";
    if(liText){var want=toEnglish?("I have: "+liText):("عندي "+liText);if(el.getAttribute(a)!==want)el.setAttribute(a,want);return;}
   }var v=el.getAttribute(a);if(!attrOriginals.has(el))attrOriginals.set(el,{});var store=attrOriginals.get(el);if(!(a in store)||(/[\u0600-\u06FF]/.test(v)&&v!==store[a]))store[a]=v;var original=store[a];var tr=translatePhrase(original);var next=toEnglish&&tr?tr:(toEnglish&&!/[\u0600-\u06FF]/.test(v)?v:original);if(el.getAttribute(a)!==next)el.setAttribute(a,next);});});
 }
 function translateTree(root,toEnglish){
  if(root.nodeType===3){translateTextNode(root,toEnglish);return;}
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode()){var n=walker.currentNode,p=n.parentElement;if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT)$/i.test(p.tagName)||p.closest("[translate='no'],#wasfa-translate"))continue;nodes.push(n);}
  nodes.forEach(function(n){translateTextNode(n,toEnglish);});translateAttributes(root,toEnglish);
 }
 var languageJob=0;
 function translateTreeChunked(root,toEnglish,job,done){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode()){var n=walker.currentNode,par=n.parentElement;if(!par||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT)$/i.test(par.tagName)||par.closest("[translate='no'],#wasfa-translate"))continue;nodes.push(n);}
  var i=0;
  (function slice(){
   if(job!==languageJob)return;
   var end=Math.min(nodes.length,i+25);
   for(;i<end;i++)translateTextNode(nodes[i],toEnglish);
   if(i<nodes.length){setTimeout(slice,0);return;}
   translateAttributes(root,toEnglish);
   done();
  })();
 }
 function saveLanguagePreference(language){
  try{localStorage.setItem("wt-language",language);}catch(e){}
  try{sessionStorage.setItem("wt-language",language);}catch(e){}
 }
 function getLanguagePreference(){
  try{var q=new URLSearchParams(location.search).get("lang");if(q==="en"||q==="ar")return q;}catch(e){}
  return "ar";
 }
 function reflectLanguageInUrl(language){
  try{
   var u=new URL(location.href);
   var current=u.searchParams.get("lang");
   if(language==="en"&&current!=="en"){u.searchParams.set("lang","en");history.replaceState(history.state,"",u.toString());}
   else if(language==="ar"&&current!==null){u.searchParams.delete("lang");history.replaceState(history.state,"",u.toString());}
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
  desiredEnglish=!!toEnglish;
  if(toEnglish&&!hasReadyDict()){
   var globeBtn=document.querySelector("#wasfa-translate .wt-globe");if(globeBtn){globeBtn.setAttribute("aria-busy","true");globeBtn.dataset.wtPrevLabel=globeBtn.textContent;globeBtn.textContent="🌐 …";}
   ensureDictionary(function(ok){
    if(globeBtn){globeBtn.removeAttribute("aria-busy");if(globeBtn.dataset.wtPrevLabel)globeBtn.textContent=globeBtn.dataset.wtPrevLabel;}
    if(desiredEnglish!==true)return;
    if(ok){setLanguage(true,userInitiated);return;}
    desiredEnglish=false;english=false;
    var st=document.querySelector("#wasfa-translate .wt-status");
    if(st)st.textContent="تعذر تحميل الترجمة الإنجليزية. حاول مرة أخرى.";
    document.documentElement.lang="ar";document.documentElement.dir="rtl";syncLanguageButton(false);
   },userInitiated);
   return;
  }
  var nextLanguage=!!toEnglish;
  english=nextLanguage;desiredEnglish=null;document.documentElement.classList.remove("wt-en-pending");
  saveLanguagePreference(english?"en":"ar");reflectLanguageInUrl(english?"en":"ar");
  if(languageObserver)languageObserver.disconnect();
  var job=++languageJob;
  var finish=function(){
   if(job!==languageJob)return;
   syncBrandAccessibility(english);syncCopyright(english);if(!english||!/\/recipes\/[^/]+\.html$/.test(location.pathname)||/\/recipes\/(?:index|kitchens|section)\.html$/i.test(location.pathname)||document.documentElement.classList.contains("wt-en-full"))document.documentElement.classList.remove("wt-en-loading");
   if(location.pathname.toLowerCase().endsWith("/garlic-sauce.html")){var recipeHeading=document.querySelector("main h1");if(recipeHeading&&recipeHeading.firstChild&&recipeHeading.firstChild.nodeType===3){var headingNode=recipeHeading.firstChild,headingArabic="طريقة عمل صوص الثوم",headingEnglish="Creamy Garlic Sauce",headingOutput=english?headingEnglish:headingArabic;var headingState=originals.get(headingNode)||{source:headingArabic,last:headingNode.nodeValue};headingState.source=headingArabic;headingState.last=headingOutput;originals.set(headingNode,headingState);headingNode.nodeValue=headingOutput;}}
   var ratingBox=document.querySelector(".rating-box"),ratingWidget=document.getElementById("tiklocker-rating-widget");
   [ratingBox,ratingWidget].forEach(function(el){if(el){el.setAttribute("lang",english?"en":"ar");el.setAttribute("dir",english?"ltr":"rtl");}});
   document.title=english?(translatePhrase(originalTitle)||originalTitle):originalTitle;
   localizeRatingWidget();
   setTimeout(function(){
    if(job!==languageJob)return;
    document.querySelectorAll("a[href$='.html'],a[href*='.html?'],a[href*='.html#'],a[href$='/'],a[href*='/?']").forEach(function(a){
     var raw=a.getAttribute("href")||"";if(/^(?:https?:|mailto:|tel:|whatsapp:|#)/i.test(raw))return;
     if(!a.dataset.wtLanguageBase)a.dataset.wtLanguageBase=a.getAttribute("href");
     try{var link=new URL(a.dataset.wtLanguageBase,location.href);if(link.origin!==location.origin)throw 0;if(english)link.searchParams.set("lang","en");else link.searchParams.delete("lang");var dir=location.pathname.replace(/[^/]*$/,""),rel=link.pathname.indexOf(dir)===0?link.pathname.slice(dir.length):link.pathname;if(!rel)rel='./';a.setAttribute("href",rel+link.search+link.hash);}catch(e){}
    });
    var wa=document.getElementById("waShare");if(wa){var h1=document.querySelector("h1");var shareTitle=h1?h1.textContent.trim():document.title;wa.href="https://wa.me/?text="+encodeURIComponent(shareTitle+" — "+(english?"Wasfa w Takka":"وصفة وتكة")+"\n"+location.href);}
    if(languageObserver){languageObserver.takeRecords();languageObserver.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["alt","aria-label","title","placeholder"]});}
    if(userInitiated)window.dispatchEvent(new CustomEvent("wt:language-changed",{detail:{language:english?"en":"ar"}}));
   },0);
  };
  var apply=function(){
   if(job!==languageJob)return;
   document.documentElement.lang=english?"en":"ar";document.documentElement.dir=english?"ltr":"rtl";
   document.body.classList.toggle("wt-english",english);
   syncLanguageButton(english);
   var status=document.querySelector("#wasfa-translate .wt-status");
   if(status)status.textContent=english?"English is active on this page. Choose Arabic to switch back.":"اختَر English لعرض الصفحة بالإنجليزية.";
   var heading=document.querySelector("#wasfa-translate .wt-heading");
   if(heading)heading.textContent=english?"Site language":"لغة الموقع / Site language";
   var hint=document.querySelector("#wasfa-translate .wt-hint");
   if(hint)hint.textContent=english?"English is translated inside the site, without leaving the page.":"الترجمة الإنجليزية داخل الموقع، بدون مغادرة الصفحة.";
   if(userInitiated){translateTreeChunked(document.body,english,job,function(){translateAttributes(document.head,english);setTimeout(finish,0);});}
   else{translateTree(document.body,english);translateAttributes(document.head,english);finish();}
  };
  if(userInitiated&&window.requestAnimationFrame)requestAnimationFrame(function(){setTimeout(apply,0);});
  else apply();
 }
 function navigateLanguage(toEnglish){
  saveLanguagePreference(toEnglish?"en":"ar");
  try{var u=new URL(location.href);u.searchParams.set("lang",toEnglish?"en":"ar");location.replace(u.toString());}
  catch(e){location.replace(location.pathname+"?lang="+(toEnglish?"en":"ar"));}
 }
 function init(){
  var old=document.getElementById("wasfa-translate");if(!old){old=document.createElement("div");old.id="wasfa-translate";var slot=document.getElementById("wtNavLang");if(slot){slot.appendChild(old);}else{var host=document.querySelector("header")||document.body;host.insertBefore(old,host.firstChild);}}var supportedPage=pageSupported(),initialEnglish=supportedPage&&getLanguagePreference()==="en";old.dataset.previewEnhanced="1";
  old.innerHTML='<button type="button" class="wt-globe" aria-label="'+(initialEnglish?"Switch to Arabic":"Switch to English")+'" title="'+(initialEnglish?"Switch to Arabic":"Switch to English")+'" aria-expanded="false" aria-controls="wasfa-language-panel">'+(initialEnglish?"🌐 العربية":"🌐 English")+'</button><section class="wt-panel" id="wasfa-language-panel" hidden><p class="wt-heading">'+(initialEnglish?"Site language":"لغة الموقع / Site language")+'</p><p class="wt-hint">'+(initialEnglish?"English is translated inside the site, without leaving the page.":"الترجمة الإنجليزية داخل الموقع، بدون مغادرة الصفحة.")+'</p><div class="wt-languages"><button type="button" class="wt-language wt-en" '+(supportedPage?'':'disabled')+'>English</button><button type="button" class="wt-language wt-ar">العربية</button></div><p class="wt-status" aria-live="polite">'+(initialEnglish?"English is active on this page. Choose Arabic to switch back.":(supportedPage?'اختَر English لعرض الصفحة بالإنجليزية.':'الترجمة الإنجليزية غير متاحة في الصفحة دي.'))+'</p></section>';
  var style=document.createElement("style");
  style.textContent='#wasfa-translate{position:relative;display:block;width:auto;max-width:100%;margin:10px;box-sizing:border-box;z-index:50;direction:rtl;box-sizing:border-box}#wasfa-translate .wt-globe{min-height:42px;border:1px solid #c9a227;border-radius:999px;background:#171008;color:#f5e6b8;padding:8px 14px;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-panel{position:static;width:min(420px,100%);margin-top:8px;padding:14px;border:1px solid #c9a227;border-radius:14px;background:#1a1408;color:#f5e6b8;box-sizing:border-box;z-index:10030;box-shadow:0 12px 32px #0005}#wasfa-translate .wt-heading{font-weight:800;margin:0 0 8px}#wasfa-translate .wt-hint,#wasfa-translate .wt-status{font-size:13px;line-height:1.7;margin:8px 0;overflow-wrap:anywhere}#wasfa-translate .wt-languages{display:flex;gap:8px}#wasfa-translate .wt-language{flex:1;min-height:40px;border:1px solid #c9a227;border-radius:9px;background:#2b1c0b;color:#fff0cf;font:inherit;font-weight:800;cursor:pointer}#wasfa-translate .wt-language:disabled{opacity:.45;cursor:not-allowed}html[lang="en"] body,html[lang="en"] main,html[lang="en"] header,html[lang="en"] footer{direction:ltr!important;text-align:left!important}html[lang="en"] .rating-box{direction:ltr!important;text-align:left!important}html[lang="ar"] .rating-box{direction:rtl!important;text-align:right!important}html[lang="en"] .meta,html[lang="en"] .tip,html[lang="en"] .ing-sec,html[lang="en"] main section{direction:ltr!important;text-align:left!important}html[lang="en"] .btns,html[lang="en"] .recipe-actions,html[lang="en"] .plat-nav{direction:ltr!important}html[lang="en"] #wasfa-translate{direction:ltr!important}html[lang="en"] #wasfa-translate .wt-panel{text-align:left}html[lang="en"] ul,html[lang="en"] ol{padding-inline-start:1.5rem!important;padding-inline-end:0!important}@media(max-width:760px){#wasfa-translate{position:relative;top:auto;left:auto;width:auto;margin:10px;z-index:50}}#wasfa-translate .wt-globe{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:44px;padding:9px 17px;border:1px solid rgba(255,211,92,.85);background:linear-gradient(145deg,#2b1c0b,#171008);color:#ffe7a6;box-shadow:0 5px 18px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.08);font-size:.94rem;letter-spacing:.01em;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}#wasfa-translate .wt-globe:hover{transform:translateY(-1px);border-color:#ffe08a;box-shadow:0 8px 22px rgba(0,0,0,.3),0 0 0 3px rgba(232,184,75,.12)}#wasfa-translate .wt-globe:active{transform:scale(.98)}#wasfa-translate .wt-globe:focus-visible,#wasfa-translate .wt-language:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}#wasfa-translate .wt-panel{border-color:rgba(255,211,92,.72);border-radius:18px;background:linear-gradient(155deg,#2a1b0b,#171008);box-shadow:0 16px 38px rgba(0,0,0,.38);backdrop-filter:blur(12px)}#wasfa-translate .wt-heading{font-size:1rem;color:#ffe08a}#wasfa-translate .wt-language{min-height:44px;border-radius:12px;background:#211609;border-color:rgba(232,184,75,.5);transition:background .18s ease,border-color .18s ease,transform .18s ease}#wasfa-translate .wt-language:hover:not(:disabled){border-color:#ffd35c;transform:translateY(-1px)}html[lang="en"] #wasfa-translate .wt-en,html[lang="ar"] #wasfa-translate .wt-ar{background:linear-gradient(135deg,#f3c75d,#d99a27);border-color:#ffe08a;color:#241605;box-shadow:0 3px 10px rgba(232,184,75,.2)}@media(prefers-reduced-motion:reduce){#wasfa-translate .wt-globe,#wasfa-translate .wt-language{transition:none}#wasfa-translate .wt-globe:hover,#wasfa-translate .wt-language:hover{transform:none}}.wt-brand-visual{display:inline-flex;align-items:baseline;gap:.38em}';
  document.head.appendChild(style);
  var panel=old.querySelector(".wt-panel"),toggle=old.querySelector(".wt-globe");
  if(!supportedPage){document.documentElement.lang="ar";document.documentElement.dir="rtl";document.documentElement.classList.remove("wt-en-pending");document.body.classList.remove("wt-english");toggle.disabled=true;toggle.setAttribute("aria-disabled","true");toggle.title="الترجمة الإنجليزية غير متاحة في الصفحة دي";reflectLanguageInUrl("ar");}
  toggle.addEventListener("pointerenter",function(){ensureDictionary(function(){});});toggle.addEventListener("focus",function(){ensureDictionary(function(){});});toggle.addEventListener("touchstart",function(){ensureDictionary(function(){});},{passive:true});if(supportedPage&&!initialEnglish){var preloadDict=function(){ensureDictionary(function(){});};if(window.requestIdleCallback)requestIdleCallback(preloadDict,{timeout:4000});else setTimeout(preloadDict,2500);}toggle.addEventListener("click",function(){if(!supportedPage&&!english)return;panel.hidden=true;toggle.setAttribute("aria-expanded","false");navigateLanguage(!english);});
  old.querySelector(".wt-en").addEventListener("click",function(){if(!supportedPage)return;panel.hidden=true;toggle.setAttribute("aria-expanded","false");if(!english)navigateLanguage(true);});
  old.querySelector(".wt-ar").addEventListener("click",function(){panel.hidden=true;toggle.setAttribute("aria-expanded","false");if(english)navigateLanguage(false);});
  document.addEventListener("click",function(e){
   var internal=e.target&&e.target.closest?e.target.closest("#langToggle"):null;
   if(internal&&e.isTrusted){e.preventDefault();e.stopPropagation();navigateLanguage(!english);return;}
   if(!old.contains(e.target)){panel.hidden=true;toggle.setAttribute("aria-expanded","false");}});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!panel.hidden){panel.hidden=true;toggle.setAttribute("aria-expanded","false");toggle.focus();}});
  if(!initialEnglish)document.documentElement.classList.remove("wt-en-pending");syncBrandAccessibility(initialEnglish);syncCopyright(initialEnglish);syncLanguageButton(initialEnglish);
  if(initialEnglish)setLanguage(true);
  languageObserver=new MutationObserver(function(records){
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
   if(supportedPage&&(pref==="en")!==english)navigateLanguage(pref==="en");
   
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
"اشترك في القناة":"Subscribe to the channel","تابعنا على إنستجرام":"Follow us on Instagram","تابعنا على المنصات":"Follow us on the platforms",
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
records.forEach(function(record){
if(record.type==="attributes"||record.type==="characterData")return;
record.addedNodes.forEach(function(node){translateAdded(node);});
});
}).observe(document.documentElement,{childList:true,subtree:true});
})();
/* Full audit fixes: shopping state, platform footer, glossary/tools/shopping layout */
(function(){
 var st=document.createElement('style');st.id='wt-full-audit-fixes';
 st.textContent='#gSearch{width:100%!important;box-sizing:border-box}input[type=number]{direction:ltr!important;font-variant-numeric:lining-nums tabular-nums!important}body:has(>.wt-navbar) header .top{display:none!important}#shopList h3{overflow-wrap:anywhere;line-height:1.5}#shopList label{padding:.45rem 0;line-height:1.7}body{padding-bottom:calc(9.5rem + env(safe-area-inset-bottom,0px))}html:not([data-theme=dark]) .wt-quick-heading h2{color:#2a1708!important}html:not([data-theme=dark]) .wt-quick-heading p,html:not([data-theme=dark]) .wt-quick-copy small{color:#7c5c40!important}html:not([data-theme=dark]) .wt-quick-kicker{color:#984f00!important}html:not([data-theme=dark]) .wt-quick-card{color:#2a1708!important;background:#fffdf8!important}html:not([data-theme=dark]) .wt-quick-copy strong{color:#2a1708!important}html:not([data-theme=dark]) .wt-quick-icon,html:not([data-theme=dark]) .wt-quick-arrow{color:#984f00!important}';
 document.head.appendChild(st);
 function cleanFooterSeparators(f){
  f.querySelectorAll('p,nav,div').forEach(function(el){
   var changed=false;
   Array.prototype.slice.call(el.childNodes).forEach(function(n){
    if(n.nodeType===3&&/^\s*[·•|]+\s*$/.test(n.textContent)&&n.previousSibling&&n.nextSibling){n.remove();changed=true;}
   });
   if(changed&&el.querySelectorAll('a').length>1)el.classList.add('wt-footer-links-clean');
  });
 }
 function platforms(){
  var f=document.querySelector('footer');if(!f)return;cleanFooterSeparators(f);
  document.querySelectorAll('.plat-nav').forEach(function(nav){if(!f.contains(nav))f.insertBefore(nav,f.firstChild);});
  /* بقايا فوتر: روابط منصات مكررة (5) داخل الفوتر بعد شبكة المنصات التسع فوقه؛ تتشال ويبقى الفوتر للروابط الداخلية بس */
  function cleanFooterDupes(){
   if(!document.querySelector('.plat-nav'))return;
   f.querySelectorAll('a[href]').forEach(function(a){
    if(!/youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|threads\.(com|net)|t\.me|whatsapp|x\.com|pinterest/.test(a.href))return;
    var prev=a.previousSibling;if(prev&&prev.nodeType===3&&/^[\s·•|]+$/.test(prev.textContent))prev.remove();
    var next=a.nextSibling;if(next&&next.nodeType===3&&/^[\s·•|]+$/.test(next.textContent))next.remove();
    a.remove();
   });
   f.querySelectorAll('.foot-contact').forEach(function(el){if(!el.querySelector('a')&&!/[^\s·•|]/.test(el.textContent.replace(/تواصل وتابعنا:?|Contact and follow us:?|Follow us:?|تابعنا:?/g,'')))el.remove();});
   f.querySelectorAll('p,div,span').forEach(function(el){
    if(el.children.length===0&&/^\s*(تواصل وتابعنا:?|Contact and follow us:?|Follow us:?|تابعنا:?)\s*$/.test(el.textContent))el.remove();
    else if(el.childNodes.length&&/^\s*(تواصل وتابعنا:?|Contact and follow us:?|Follow us:?)\s*$/.test(el.childNodes[0].textContent||''))el.childNodes[0].remove();
   });
  }
  if(document.querySelector('.wt-platforms-injected')){cleanFooterDupes();cleanFooterSeparators(f);return;}
  var links=[].slice.call(document.querySelectorAll('a[href]')).filter(function(a){return /youtube\.com|tiktok\.com|instagram\.com|facebook\.com|threads\.com|t\.me|whatsapp|x\.com|pinterest/.test(a.href);});
  var hosts={};links.forEach(function(a){try{hosts[new URL(a.href).hostname]=1;}catch(e){}});
  if(Object.keys(hosts).length>=5){cleanFooterDupes();cleanFooterSeparators(f);return;}
  var nav=document.createElement('nav');nav.className='plat-nav wt-platforms-injected';
  nav.setAttribute('aria-label','تابع وصفة وتكة على كل المنصات');
  nav.innerHTML='<a href="https://www.youtube.com/@WasfaWTakka" target="_top" rel="noopener">يوتيوب</a><a href="https://www.tiktok.com/@wasfawtakka" target="_top" rel="noopener">تيك توك</a><a href="https://www.instagram.com/wasfawtakka" target="_top" rel="noopener">إنستجرام</a><a href="https://www.facebook.com/WasfaWTakka" target="_top" rel="noopener">فيسبوك</a><a href="https://www.threads.com/@wasfawtakka" target="_top" rel="noopener"><bdi>Threads</bdi></a><a href="https://t.me/wasfawtakka" target="_top" rel="noopener">قناة تيليجرام</a><a href="https://whatsapp.com/channel/0029VbETNaaFsn0igE6r0z24" rel="noopener">قناة واتساب</a><a href="https://x.com/wasfawtakka" target="_top" rel="noopener"><bdi>X</bdi></a><a href="https://www.pinterest.com/wasfawtakka/" target="_top" rel="noopener"><bdi>Pinterest</bdi></a>';
  f.insertBefore(nav,f.firstChild);cleanFooterDupes();cleanFooterSeparators(f);
 }
 function imageFallback(){document.querySelectorAll('picture img').forEach(function(img){img.addEventListener('error',function(){var pic=img.closest('picture');if(pic)pic.querySelectorAll('source').forEach(function(x){x.remove();});if(img.dataset.fallback!==img.src){img.dataset.fallback=img.src;img.src=img.src.replace(/\.webp(\?.*)?$/,'.jpg$1');}});if(img.complete&&img.naturalWidth===0)img.dispatchEvent(new Event('error'));});}
 function run(){platforms();imageFallback();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* Persist "I have it" ingredient checks across reloads (all recipe pages) */
(function(){
 if(location.pathname.indexOf("/recipes/")===-1)return;
 var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/i,"").toLowerCase();
 if(!slug||slug==="index"||slug==="kitchens"||slug==="section")return;
 var lis=Array.prototype.slice.call(document.querySelectorAll(".ing-sec li"));
 if(!lis.length)return;
 function load(){try{var o=JSON.parse(localStorage.getItem("wt-ing-have")||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
 function save(o){try{localStorage.setItem("wt-ing-have",JSON.stringify(o));}catch(e){}}
 var EN2AR={quinoa:"كينوا",dry:"جافة",washed:"مغسولة",chopped:"مفرومة",sliced:"مقطعة شرائح",diced:"مقطعة مكعبات",grated:"مبشورة",crushed:"مهروسة",peeled:"مقشرة",zucchini:"كوسة",courgette:"كوسة",broccoli:"بروكلي",cauliflower:"قرنبيط",eggplant:"باذنجان",aubergine:"باذنجان",mushroom:"فطر",mushrooms:"فطر",avocado:"أفوكادو",mango:"مانجو",strawberry:"فراولة",strawberries:"فراولة",banana:"موز",apple:"تفاح",orange:"برتقال",peach:"خوخ",pear:"كمثرى",grapes:"عنب",watermelon:"بطيخ",melon:"شمام",cabbage:"كرنب",peas:"بازلاء",beans:"فاصوليا",couscous:"كسكس",oats:"شوفان",semolina:"سميد",starch:"نشا",yeast:"خميرة",salt:"ملح",garlic:"ثوم",oil:"زيت",lemon:"ليمون",juice:"عصير",vinegar:"خل",yogurt:"زبادي",mayonnaise:"مايونيز",fresh:"فريش",onion:"بصل",tomato:"طماطم",chicken:"دجاج",cheese:"جبنة",butter:"زبدة",sugar:"سكر",flour:"دقيق",milk:"حليب",egg:"بيض",eggs:"بيض",water:"ماء",pepper:"فلفل",black:"أسود"};
 function ingKey(s){s=String(s||"").toLowerCase().replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});
  s=s.replace(/\b(g|kg|ml|l|tbsp|tsp)\b/g," ").replace(/\d+(?:[.,]\d+)?/g," ");
  s=s.split(/\s+/).map(function(w){return EN2AR[w]||w;}).join(" ");
  return s.replace(/(^|\s)(جرام|كيلو|ملليلتر|مل|لتر|ملعقة|كوب)(?=\s|$)/g," ").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
 var state=load(),mine=Array.isArray(state[slug])?state[slug]:[];
 lis.forEach(function(li,i){
  var cb=li.querySelector(".ing-check");
  if(!cb){cb=document.createElement("input");cb.type="checkbox";cb.className="ing-check";cb.setAttribute("aria-label","عندي "+li.textContent.trim());li.prepend(cb);}
  var key=ingKey(li.textContent);
  if(mine.indexOf(key)>-1||mine.indexOf(i)>-1){cb.checked=true;li.classList.add("done");}
  cb.addEventListener("change",function(){
   li.classList.toggle("done",cb.checked);
   var o=load(),arr=Array.isArray(o[slug])?o[slug].filter(function(x){return typeof x==="string";}):[],at=arr.indexOf(key);
   if(cb.checked&&at===-1)arr.push(key);
   if(!cb.checked&&at>-1)arr.splice(at,1);
   o[slug]=arr;save(o);
  });
 });
})();

/* Retranslate old English shopping groups when the UI is Arabic */
(function(){
 if(document.documentElement.lang==="en")return;
 function hasLatinNoArabic(s){return /[A-Za-z]{3,}/.test(String(s||""))&&!/[\u0600-\u06FF]/.test(String(s||""));}
 function stored(){var out=[];["wasfa-shopping","wt-shop"].forEach(function(k){try{out.push(JSON.parse(localStorage.getItem(k)||"[]"));}catch(e){out.push([]);}});return out;}
 function needs(){return stored().some(function(list){return Array.isArray(list)&&list.some(function(x){
   if(!x||typeof x!=="object")return false;
   if(hasLatinNoArabic(x.recipe)||hasLatinNoArabic(x.title)||hasLatinNoArabic(x.item))return true;
   return Array.isArray(x.items)&&x.items.some(hasLatinNoArabic);
 });});}
 if(!needs())return;
 var base="assets/";
 var scripts=document.querySelectorAll('script[src*="takka-plus.js"]');
 if(scripts.length){var src=scripts[scripts.length-1].getAttribute("src")||"";base=src.replace(/takka-plus\.js.*$/,"");}
 function migrate(){
  var dict=window.WT_TRANSLATIONS||{},rev={};
  Object.keys(dict).forEach(function(ar){var en=String(dict[ar]||"").trim();if(en&&!rev[en.toLowerCase()])rev[en.toLowerCase()]=ar;});
  var words={quinoa:"كينوا",dry:"جافة",washed:"مغسولة",chopped:"مفرومة",sliced:"مقطعة شرائح",diced:"مقطعة مكعبات",grated:"مبشورة",crushed:"مهروسة",peeled:"مقشرة",zucchini:"كوسة",courgette:"كوسة",oregano:"أوريجانو",broccoli:"بروكلي",cauliflower:"قرنبيط",eggplant:"باذنجان",aubergine:"باذنجان",mushroom:"فطر",mushrooms:"فطر",avocado:"أفوكادو",mango:"مانجو",strawberry:"فراولة",strawberries:"فراولة",banana:"موز",apple:"تفاح",orange:"برتقال",peach:"خوخ",pear:"كمثرى",grapes:"عنب",watermelon:"بطيخ",melon:"شمام",cucumber:"خيار",lettuce:"خس",cabbage:"كرنب",peas:"بازلاء",beans:"فاصوليا",lentils:"عدس",chickpeas:"حمص",bulgur:"برغل",couscous:"كسكس",oats:"شوفان",semolina:"سميد",starch:"نشا",yeast:"خميرة",salt:"ملح",garlic:"ثوم",oil:"زيت",lemon:"ليمون",parsley:"بقدونس",coriander:"كزبرة",tomato:"طماطم",onion:"بصل",chicken:"دجاج",meat:"لحم",cheese:"جبنة",butter:"زبدة",sugar:"سكر",flour:"دقيق",milk:"حليب",eggs:"بيض",egg:"بيضة",yogurt:"زبادي",plain:"سادة",spinach:"سبانخ",pasta:"مكرونة",sauce:"صوص",water:"ماء",black:"أسود",pepper:"فلفل",cumin:"كمون",paprika:"بابريكا",powder:"بودر",fresh:"فريش",pieces:"قطع",cloves:"فصوص",clove:"فص",mayonnaise:"مايونيز",vinegar:"خل",juice:"عصير",rice:"أرز",potato:"بطاطس",potatoes:"بطاطس",bread:"خبز",oil:"زيت",olive:"زيتون",cream:"كريمة",honey:"عسل",dates:"تمر",nuts:"مكسرات",almonds:"لوز",walnuts:"جوز",raisins:"زبيب",cinnamon:"قرفة",ginger:"زنجبيل",turmeric:"كركم",cardamom:"هيل",saffron:"زعفران",cumin:"كمون",coriander:"كزبرة",parsley:"بقدونس",mint:"نعناع",dill:"شبت",celery:"كرفس",carrot:"جزر",carrots:"جزر",pepper:"فلفل",bell:"رومي",hot:"حار",sweet:"حلو",sour:"حامض",dried:"مجفف",ground:"مطحون",minced:"مفروم",sliced:"شرائح",chopped:"مفروم",whole:"كامل",boneless:"مخلي",skinless:"بدون جلد",breast:"صدر",thigh:"فخذ",wings:"أجنحة",lamb:"لحم غنم",beef:"لحم بقري",fish:"سمك",shrimp:"جمبري",tuna:"تونة",salmon:"سلمون",cheddar:"شيدر",mozzarella:"موزاريلا",parmesan:"بارميزان",feta:"فيتا",labneh:"لبنة",tahini:"طحينة",molasses:"دبس",pomegranate:"رمان",sumac:"سماق",zaatar:"زعتر",thyme:"زعتر",rosemary:"روزماري",basil:"ريحان",oregano:"أوريجانو",bay:"غار",leaves:"ورق",leaf:"ورقة",stock:"مرق",broth:"مرق",sauce:"صوص",paste:"معجون",puree:"مهروس",canned:"معلب",frozen:"مجمد",cooked:"مطبوخ",raw:"ني",warm:"دافئ",cold:"بارد",room:"حرارة الغرفة",temperature:"",optional:"اختياري",taste:"الرغبة",to:"حسب",and:"و",with:"مع",for:"لـ",of:"من",the:"",a:"",an:""};
  function tr(s){
   s=String(s||"").trim();if(!hasLatinNoArabic(s))return s;
   if(rev[s.toLowerCase()])return rev[s.toLowerCase()];
   var m=s.match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|l|tbsp|tsp)\s+(.+)$/i);
   if(m){var unit={g:"جرام",kg:"كيلو",ml:"مل",l:"لتر",tbsp:"ملعقة كبيرة",tsp:"ملعقة صغيرة"}[m[2].toLowerCase()];
     var rest=rev[m[3].toLowerCase()]||m[3].split(/\s+/).map(function(w){return words[w.toLowerCase()]||w;}).join(" ");
     return m[1]+" "+unit+" "+rest;}
   return s.split(/\s+/).map(function(w){return words[w.toLowerCase()]||w;}).join(" ");
  }
  var changed=false;
  try{var flat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");
   if(Array.isArray(flat)){flat.forEach(function(x){if(!x)return;["recipe","item"].forEach(function(f){var v=tr(x[f]);if(v!==x[f]){x[f]=v;changed=true;}});});
    if(changed)localStorage.setItem("wasfa-shopping",JSON.stringify(flat));}}catch(e){}
  try{var groups=JSON.parse(localStorage.getItem("wt-shop")||"[]");
   if(Array.isArray(groups)){var gc=false;groups.forEach(function(g){if(!g)return;var t=tr(g.title);if(t!==g.title){g.title=t;gc=true;}
     if(Array.isArray(g.items))g.items=g.items.map(function(it){var v=tr(it);if(v!==it)gc=true;return v;});});
    if(gc){localStorage.setItem("wt-shop",JSON.stringify(groups));changed=true;}}}catch(e){}
  if(changed){
   window.dispatchEvent(new CustomEvent("wt:shopping-updated"));
   if(/\/shopping\.html$/.test(location.pathname)&&!sessionStorage.getItem("wt-shop-retranslated")){
     try{sessionStorage.setItem("wt-shop-retranslated","1");}catch(e){}
     location.reload();
   }
  }
 }
 if(window.WT_TRANSLATIONS)migrate();
 else{var s=document.createElement("script");s.src=base+"takka-dict.js?v=20270102a";s.onload=migrate;document.head.appendChild(s);}
})();

/* Device-final: dedupe/sync shopping stores, count badge, English leftovers */
(function(){
 function ascii(s){return String(s||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});}
 function clean(s){return ascii(s).toLowerCase().replace(/[ً-ٰٟـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
 var EN2AR={salt:"ملح",garlic:"ثوم",oil:"زيت",lemon:"ليمون",juice:"عصير",vinegar:"خل",yogurt:"زبادي",plain:"سادة",mayonnaise:"مايونيز",fresh:"فريش",onion:"بصل",tomato:"طماطم",chicken:"دجاج",cheese:"جبنة",butter:"زبدة",sugar:"سكر",flour:"دقيق",milk:"حليب",egg:"بيض",eggs:"بيض",water:"ماء",pepper:"فلفل",black:"أسود",spinach:"سبانخ",pasta:"مكرونة",sauce:"صوص",rice:"أرز",meat:"لحم",parsley:"بقدونس",coriander:"كزبرة",mint:"نعناع",potato:"بطاطس",bread:"خبز",cream:"كريمة",honey:"عسل",cinnamon:"قرفة",ginger:"زنجبيل",cumin:"كمون",paprika:"بابريكا",powder:"بودر",cooking:"طبخ",triangles:"مثلثات",triangle:"مثلث",nesto:"نيستو",or:"أو",about:"حوالي",white:"أبيض",kofta:"كفتة",bulgur:"برغل",pine:"صنوبر",nuts:"مكسرات",pistachio:"فستق",ghee:"سمن",olive:"زيتون",vegetable:"نباتي",soy:"صويا",mustard:"مستردة",ketchup:"كاتشب",pickles:"مخلل",cheddar:"شيدر",mozzarella:"موزاريلا",parmesan:"بارميزان",feta:"فيتا",labneh:"لبنة",tahini:"طحينة",molasses:"دبس",pomegranate:"رمان",sumac:"سماق",zaatar:"زعتر",thyme:"زعتر",basil:"ريحان",dill:"شبت",bay:"غار",leaves:"ورق",stock:"مرق",paste:"معجون",zest:"قشر",pinch:"رشة",can:"علبة",bag:"كيس",bunch:"حزمة",stick:"عود",large:"كبير",small:"صغير",medium:"متوسط",dried:"مجفف",frozen:"مجمد",canned:"معلب",crushed:"مهروس",grated:"مبشور",thin:"رفيعة",slices:"شرائح",minced:"مفروم",ground:"مطحون",wings:"أجنحة",breast:"صدر",breasts:"صدور",thighs:"أفخاذ",whole:"كاملة",fish:"سمك",shrimp:"جمبري",tuna:"تونة",lettuce:"خس",cucumber:"خيار",carrots:"جزر",celery:"كرفس",lentils:"عدس",chickpeas:"حمص",barley:"شعير",wheat:"قمح",dates:"تمر",almonds:"لوز",walnuts:"جوز",raisins:"زبيب",cardamom:"هيل",saffron:"زعفران",turmeric:"كركم",ginger:"زنجبيل",cloves:"فصوص",clove:"فص",pieces:"قطع",piece:"قطعة",fresh:"فريش",boneless:"مخلي",skinless:"بدون جلد",lamb:"لحم غنم",beef:"لحم بقري",salmon:"سلمون",rosemary:"روزماري",oregano:"أوريجانو",broth:"مرق",puree:"مهروس",cooked:"مطبوخ",raw:"ني",warm:"دافئ",cold:"بارد",with:"مع",and:"و",for:"لـ"};
 function canon(s){var x=clean(s).replace(/[—–\-،,:؛()«»"'\/\\|]+/g," ");x=x.replace(/\d+(?:[.,]\d+)?/g," ").replace(/\b(g|kg|ml|l|tbsp|tsp)\b/g," ").replace(/(^|\s)(جرام|كيلو|كيلوجرام|مل|لتر|ملعقة|ملاعق|كوب|أكواب|حبة|حبات|فص|فصوص|رشة|علبة|كيس|حزمة|عود|قطعة|قطع|شريحة|شرائح)(?=\s|$)/g," ");
  x=x.split(/\s+/).map(function(w){return EN2AR[w]||w;}).filter(Boolean).sort().join(" ");
  return x.replace(/\s+/g," ").trim();}
 var TITLE_ALIAS={"garlic sauce":"صوص الثوم","spinach sauce pasta":"مكرونة بصوص السبانخ","spinach pasta":"مكرونة بصوص السبانخ","kibbeh in yogurt sauce":"الكبة باللبن","kibbeh bil laban":"الكبة باللبن","kibbeh in laban":"الكبة باللبن","الكبة باللبن الشامية بالصنوبر والنعناع":"الكبة باللبن","الكبة باللبن الشامية":"الكبة باللبن","levantine kibbeh in yogurt sauce with pine nuts and mint":"الكبة باللبن","homemade smash burger":"سماش برجر البيت","smash burger":"سماش برجر البيت","سماش برجر في البيت":"سماش برجر البيت","prophetic talbina":"التلبينة النبوية","talbina":"التلبينة النبوية","التلبينة النبوية بدقيق الشعير والحليب والعسل":"التلبينة النبوية","chicken biryani":"برياني الدجاج","برياني الدجاج":"برياني الدجاج","taif style rice with roasted chicken":"السليق الطائفي بالدجاج المحمّر","taif style rice with browned chicken saleeg":"السليق الطائفي بالدجاج المحمّر","taifi saleeg":"السليق الطائفي بالدجاج المحمّر","السليق الطائفي":"السليق الطائفي بالدجاج المحمّر"};
 function displayTitle(s){var t=String(s||"وصفة").trim().replace(/^طريقة عمل\s*/,"").replace(/^\d+(?:[.,]\d+)?\s*(?:جرام|كيلو(?:جرام)?|مل|لتر|g|kg|ml|l)\s+/i,"").trim();
   return TITLE_ALIAS[clean(t)]||TITLE_ALIAS[clean(s)]||t;}
 function titleCanon(s){return canon(displayTitle(s));}
 function arabicItem(s){if(document.documentElement.lang==="en")return String(s||"").trim();
   /* fix-dec24b: phrase-level first, so «whole chicken» does not become
      «كاملة دجاج» and hyphenated words do not survive half-translated. */
   var t=String(s||"").trim()
     .replace(/\bwhole chicken\b/gi,"دجاجة كاملة")
     .replace(/\bshort[- ]grain rice\b/gi,"أرز قصير الحبة")
     .replace(/\blong[- ]grain rice\b/gi,"أرز طويل الحبة")
     .replace(/\bcardamom pods\b/gi,"حبات هيل")
     .replace(/\bmilk powder\b/gi,"حليب بودرة")
     .replace(/\bchicken stock\b/gi,"مرق دجاج")
     .replace(/\bhot water\b/gi,"ماء ساخن")
     .replace(/\bfresh cream\b/gi,"قشطة طازجة")
     .replace(/\bcooking cream\b/gi,"كريمة طبخ")
     .replace(/\bolive oil\b/gi,"زيت زيتون")
     .replace(/\bblack pepper\b/gi,"فلفل أسود")
     .replace(/\bwhite pepper\b/gi,"فلفل أبيض")
     .replace(/\bmastic\b/gi,"مستكة").replace(/\bcardamom\b/gi,"هيل")
     .replace(/\bghee\b/gi,"سمن");
   return t.split(/\s+/).map(function(w){var m=w.match(/^([A-Za-z]+)(.*)$/);if(m&&EN2AR[m[1].toLowerCase()])return EN2AR[m[1].toLowerCase()]+m[2];return w;}).join(" ");}

 function normalize(){
  var flat=[],groups=[];
  try{flat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");}catch(e){}
  try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
  if(!Array.isArray(flat))flat=[];if(!Array.isArray(groups))groups=[];
  /* fix-dec24: duplicates are summed, never dropped by a quantity-less key.
     Each store is merged on its own first (split layer rows add up), then
     the two stores are reconciled per ingredient+unit keeping the larger
     total, so an identical summed copy in both stores is not double-counted
     and a legacy split row in one store is not lost. */
  var M=window.__wtShopMerge;
  function keep(item){
   item=arabicItem(item);
   if(!item||(/اختياري|حسب الرغبة|optional|to taste/i.test(item)&&!/\d/.test(item)))return "";
   return item;
  }
  function mergeKeyOf(v){return M?M.keyFor(v,canon):canon(v);}
  var titleToKey={};
  flat.forEach(function(x){if(x&&typeof x==="object"&&x.recipeKey)titleToKey[titleCanon(x.recipe)]=x.recipeKey;});
  var recipes={},recipeOrder=[];
  function recipeFor(title,recipeKey){
   var display=displayTitle(title);
   var key=recipeKey||titleToKey[titleCanon(display)]||titleCanon(display);
   if(!recipes[key]){
     recipes[key]={title:display,recipeKey:recipeKey||titleToKey[titleCanon(display)]||"",flatItems:[],groupItems:[]};
     recipeOrder.push(recipes[key]);
   }
   if(recipeKey&&!recipes[key].recipeKey)recipes[key].recipeKey=recipeKey;
   return recipes[key];
  }
  flat.forEach(function(x){
   if(!x||typeof x!=="object")return;
   var item=keep(x.item);if(!item)return;
   recipeFor(x.recipe,x.recipeKey).flatItems.push({item:item,done:!!x.done});
  });
  groups.forEach(function(g){
   if(!g||!Array.isArray(g.items))return;
   var rec=recipeFor(g.title,"");
   g.items.forEach(function(it){var item=keep(it);if(item)rec.groupItems.push(item);});
  });
  var out=[];
  recipeOrder.forEach(function(rec){
   var doneByKey={};
   rec.flatItems.forEach(function(x){if(x.done)doneByKey[mergeKeyOf(x.item)]=true;});
   var mergedFlat=M?M.mergeItems(rec.flatItems.map(function(x){return x.item;}),canon)
                    :rec.flatItems.map(function(x){return x.item;});
   var mergedGroup=M?M.mergeItems(rec.groupItems,canon):rec.groupItems.slice();
   var rows=mergedFlat.map(function(item){return {item:item,done:!!doneByKey[mergeKeyOf(item)]};});
   mergedGroup.forEach(function(item){
     var k=mergeKeyOf(item),found=null;
     rows.forEach(function(r){if(!found&&mergeKeyOf(r.item)===k)found=r;});
     if(!found){rows.push({item:item,done:false});return;}
     if(M){
       var a=M.parseAmounts(found.item),b=M.parseAmounts(item);
       if(a.length===1&&b.length===1&&a[0].unitKey===b[0].unitKey&&
          b[0].baseQty>a[0].baseQty+0.001)found.item=item;
     }
   });
   rows.forEach(function(r){
     out.push({recipe:rec.title,recipeKey:rec.recipeKey,item:r.item,done:!!r.done});
   });
  });
  var byTitle={},order=[];
  out.forEach(function(x){var k=x.recipe;if(!byTitle[k]){byTitle[k]={title:k,items:[]};order.push(byTitle[k]);}byTitle[k].items.push(x.item);});
  var before=JSON.stringify(flat)+"|"+JSON.stringify(groups);
  var after=JSON.stringify(out)+"|"+JSON.stringify(order);
  if(before!==after){try{localStorage.setItem("wasfa-shopping",JSON.stringify(out));localStorage.setItem("wt-shop",JSON.stringify(order));}catch(e){}}
  return {count:out.length,changed:before!==after};
 }
 function badge(count){
  document.querySelectorAll('a[data-nav="shopping"]').forEach(function(a){
   var b=a.querySelector(".wt-shop-count");
   if(!count){if(b)b.remove();return;}
   if(!b){b=document.createElement("span");b.className="wt-shop-count";b.style.cssText="display:inline-grid;place-items:center;min-width:1.25rem;height:1.25rem;padding:0 .3rem;border-radius:999px;background:#e8b84b;color:#241605;font-size:.72rem;font-weight:900;line-height:1;position:absolute;top:.15rem;inset-inline-end:.35rem";a.appendChild(b);}
   b.textContent=String(count);b.setAttribute("aria-hidden","true");a.setAttribute("aria-label",document.documentElement.lang==="en"?("Shopping list, "+count+(count===1?" item":" items")):("مشترياتي، "+count+" صنف"));
  });
  var box=document.getElementById("shopBox");
  if(box){var s=box.querySelector("summary");if(s)s.textContent=document.documentElement.lang==="en"?"Shopping list ("+count+" items) — tap to show or hide":"قائمة التسوق ("+count+" صنف) — اضغط للعرض أو الإخفاء";}
 }
 function run(){
  var r=normalize();
  if(/\/shopping\.html$/.test(location.pathname)&&typeof window.render==="function"){try{window.render();}catch(e){}}
  badge(r.count);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
 window.addEventListener("wt:shopping-updated",function(){setTimeout(run,50);});
})();

/* Preserve chosen language on internal navigation (no mixed UI on return) */
(function(){
 var lang=new URLSearchParams(location.search).get("lang")||(document.documentElement.lang==="en"?"en":"");
 if(lang!=="en"&&lang!=="ar")return;
 function fix(){document.querySelectorAll('a[href]').forEach(function(a){
   var href=a.getAttribute("href");if(!href||a.hasAttribute("download")||/^(https?:|mailto:|tel:|whatsapp:|data:|blob:|#)/i.test(href))return;
   try{var u=new URL(href,location.href);if(u.origin!==location.origin)throw 0;if(u.searchParams.get("lang")===lang)return;u.searchParams.set("lang",lang);a.setAttribute("href",u.pathname+u.search+u.hash);}catch(e){}
 });}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();
 setTimeout(fix,800);setTimeout(fix,2000);
})();


/* عيوب جهاز: محفوظة/مفضلات + مشابهة بصور عمودين */
(function(){
 function run(){
  var m=location.pathname.match(/\/recipes\/([a-z0-9-]+)\.html$/i);
  if(!m||m[1]==='index'||m[1]==='kitchens'||m[1]==='section'||m[1]==='kofta-skewer')return;
  var slug=m[1];
  /* مشابهة: صورة لكل رابط من صورة الوصفة نفسها، بلا تكرار عند إعادة التشغيل */
  document.querySelectorAll('.sim a[href*=".html"],.related a[href*=".html"]').forEach(function(a){
    if(a.querySelector('img.sim-img'))return;
    var sm=(a.getAttribute('href')||'').match(/([a-z0-9-]+)\.html(?:[?#].*)?$/i);if(!sm)return;
    var img=document.createElement('img');img.className='sim-img';img.loading='lazy';img.decoding='async';
    img.alt='';img.setAttribute('aria-hidden','true');
    img.src='images/'+sm[1]+'-320.webp';
    img.onerror=function(){img.onerror=null;img.src='images/'+sm[1]+'.jpg';};
    a.insertBefore(img,a.firstChild);a.classList.add('sim-card');
  });
  /* مفضلة للوصفات التي لا تحمل زر حفظ أصلاً؛ الموجود لا يُلمس */
  var hasFav=Array.prototype.slice.call(document.querySelectorAll('button')).some(function(b){return /احفظ الوصفة|محفوظة في مفضلتي|Save recipe|Saved to favorites/i.test(b.textContent||'');});
  if(hasFav)return;
  var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
  function favs(){try{var v=JSON.parse(localStorage.getItem('wt-favs')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
  function isSaved(){return favs().some(function(p){return String(p).replace(/\/+$/,'').endsWith('/recipes/'+slug+'.html')||String(p)==='recipes/'+slug+'.html';});}
  var btn=document.createElement('button');btn.type='button';btn.className='fav-btn wt-fav-btn';
  function paint(){var on=isSaved();btn.textContent=on?(en?'Saved to favorites ♥':'محفوظة في مفضلتي ♥'):(en?'Save recipe ♡':'احفظ الوصفة ♡');btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on?'true':'false');}
  paint();
  btn.addEventListener('click',function(){
    var list=favs().filter(function(p){return !(String(p).replace(/\/+$/,'').endsWith('/recipes/'+slug+'.html')||String(p)==='recipes/'+slug+'.html');});
    if(!isSaved())list.push(location.pathname);
    try{localStorage.setItem('wt-favs',JSON.stringify(list));}catch(e){}
    paint();
    if(typeof gtag==='function')gtag('event','save_recipe',{page_path:location.pathname});
  });
  var host=document.querySelector('.tools,.recipe-actions,.recipe-actions-x,.actions,.wt-recipe-actions,.wt-print-share,.btns');
  if(host)host.appendChild(btn);
  else{var h=document.querySelector('h1');if(h&&h.parentNode)h.parentNode.insertBefore(btn,h.nextSibling);}
  window.addEventListener('wt:language-changed',function(){en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;setTimeout(paint,0);});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();


/* طباعة: تغذية راجعة لو متصفح التطبيق ما فتحش المعاينة */
(function(){
 if(location.pathname.indexOf('/recipes/')===-1)return;
 function run(){
  document.querySelectorAll('button').forEach(function(b){
   if(b.dataset.wtPrintFeedback)return;
   if(!/طباعة الوصفة|اطبع الوصفة|Print recipe/i.test(b.textContent||''))return;
   b.dataset.wtPrintFeedback='1';
   b.addEventListener('click',function(){
    var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
    var old=document.getElementById('wt-print-note');if(old)old.remove();
    var n=document.createElement('p');n.id='wt-print-note';n.setAttribute('role','status');
    n.style.cssText='display:block;width:calc(100% - 24px);max-width:720px;box-sizing:border-box;margin:10px auto;padding:12px 18px;border:1.5px solid #c9a227;border-radius:14px;text-align:center;font-weight:700;line-height:1.8;white-space:normal;overflow-wrap:break-word;word-break:normal;overflow:visible;height:auto;min-height:0;grid-column:1/-1';
    n.textContent=en?'Opening print preview… If nothing appears in this in-app browser, open this page in Chrome and tap Print recipe again.':'بنفتح معاينة الطباعة… لو ما ظهرتش في متصفح التطبيق، افتح الصفحة في كروم ودوس طباعة الوصفة تاني.';
    var host=b.closest('.tools,.recipe-actions,.recipe-actions-x,.actions,.wt-recipe-actions,.wt-print-share,.btns,.tp-btns');
    if(host&&host.parentNode)host.parentNode.insertBefore(n,host.nextSibling);
    else if(b.parentNode)b.parentNode.insertBefore(n,b.nextSibling);
    setTimeout(function(){if(n.parentNode)n.remove();},9000);
   });
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
 setTimeout(run,900);
})();

(function(){function done(){if(document.documentElement.lang==="en"&&(window.WT_TRANSLATIONS||document.documentElement.classList.contains("wt-en-full")))document.documentElement.classList.remove("wt-en-loading");}window.addEventListener("wt:language-changed",function(){setTimeout(done,50)});setTimeout(function(){document.documentElement.classList.remove("wt-en-loading");},3000);})();


/* Notifications: stable enable/state control (never appears once then vanishes) */
(function(){
 if(document.querySelector('.wt-notify-btn'))return;
 function isEn(){return (document.documentElement.lang||'').indexOf('en')===0;}
 var wrap=document.createElement('section');wrap.className='wt-notify';
 wrap.style.cssText='max-width:860px;margin:1.2rem auto;padding:0 1rem;text-align:center';
 var btn=document.createElement('button');btn.type='button';btn.className='jump-btn wt-notify-btn';
 btn.style.cssText='min-height:48px;padding:10px 22px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:inherit;font:inherit;font-weight:800;cursor:pointer';
 var status=document.createElement('p');status.className='wt-notify-status';status.setAttribute('aria-live','polite');
 status.style.cssText='margin:.5rem 0 0;opacity:.85';
 wrap.appendChild(btn);wrap.appendChild(status);
 function paint(){
  var en=isEn();
  var supported=('Notification' in window);
  var perm=supported?Notification.permission:'unsupported';
  btn.disabled=!supported||perm==='denied';btn.setAttribute('aria-disabled',btn.disabled?'true':'false');
  btn.setAttribute('aria-pressed',perm==='granted'?'true':'false');
  if(!supported){btn.textContent=en?'Notifications are not supported in this browser':'التنبيهات مش مدعومة في المتصفح ده';status.textContent=en?'Open the site in Chrome or Safari to enable notifications.':'افتح الموقع في كروم أو سفاري عشان تفعّل التنبيهات.';}
  else if(perm==='granted'){btn.textContent=en?'Notifications enabled ✓':'التنبيهات مفعّلة ✓';status.textContent=en?'You will get a heads-up when new recipes land.':'هيوصلك تنبيه لما تنزل وصفات جديدة.';}
  else if(perm==='denied'){btn.textContent=en?'Notifications are blocked in this browser':'التنبيهات محظورة من المتصفح';status.textContent=en?'Allow notifications for this site from your browser settings to turn them on.':'اسمح بالتنبيهات للموقع ده من إعدادات المتصفح عشان تشتغل.';}
  else{btn.textContent=en?'Enable notifications':'فعّل التنبيهات';status.textContent=en?'Get a heads-up when new recipes land.':'هيوصلك تنبيه لما تنزل وصفات جديدة.';}
 }
 btn.addEventListener('click',function(){
  if(!('Notification' in window))return;
  if(Notification.permission==='granted'){paint();return;}
  try{
   var r=Notification.requestPermission(function(){paint();});
   if(r&&r.then)r.then(paint).catch(paint);
  }catch(e){paint();}
 });
 function mount(){
  if(document.querySelector('.wt-notify-btn'))return;
  var footer=document.querySelector('footer');
  if(footer&&footer.parentNode)footer.parentNode.insertBefore(wrap,footer);
  else document.body.appendChild(wrap);
  paint();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 window.addEventListener('wt:language-changed',function(){setTimeout(paint,0);});
})();

/* Toast: copy ingredients confirmation */
(function(){
 var timer=null;
 window.addEventListener('wt:ingredients-copied',function(){
  var en=document.documentElement.lang==='en';
  var t=document.getElementById('wtCopyToast');
  if(!t){t=document.createElement('p');t.id='wtCopyToast';t.className='wt-toast';t.setAttribute('aria-live','polite');document.body.appendChild(t);}
  t.textContent=en?'Ingredients copied ✓':'اتنسخت المقادير ✓';
  t.hidden=false;
  clearTimeout(timer);timer=setTimeout(function(){t.textContent='';t.hidden=true;},3000);
 });
})();

/* ===== Comprehensive preview update 2026-12-24 (cc): recipe summary bar + takka box + similar last ===== */
(function(){
  try{
    if(!/\/recipes\/[^/]+\.html$/.test(location.pathname)||/\/recipes\/(?:index|kitchens|section)\.html$/i.test(location.pathname))return;
    if(document.querySelector('.wt-recipe-summary'))return;
    var recipe=null;
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function(sc){
      try{var d=JSON.parse(sc.textContent);var objs=d&&d['@graph']?d['@graph']:[d];
        objs.forEach(function(o){if(o&&o['@type']==='Recipe')recipe=o;});}catch(e){}
    });
    var en=(document.documentElement.lang||'').indexOf('en')===0;
    function fmtTime(iso){var m=/^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(iso||'');if(!m)return '';
      var h=+(m[1]||0),min=+(m[2]||0);if(!h&&!min)return '';
      if(en)return (h?h+' h ':'')+(min?min+' min':'');
      return (h?(h===1?'ساعة':h===2?'ساعتين':(h<=10?h+' ساعات':h+' ساعة'))+' ':'')+(min?min+' دقيقة':'');}
    var heads=[].slice.call(document.querySelectorAll('main h2')).filter(function(h){return !h.closest('.recipe-en');});
    function findHead(re){return heads.find(function(h){return re.test(h.textContent||'');});}
    var ingHead=findHead(/المقادير|المكونات|Ingredients/);
    if(recipe&&ingHead){
      var items=[];
      var total=fmtTime(recipe.totalTime);
      if(total)items.push((en?'Total time: ':'الوقت الإجمالي: ')+total);
      var prep=fmtTime(recipe.prepTime),cook=fmtTime(recipe.cookTime);
      if(prep)items.push((en?'Prep: ':'تحضير: ')+prep);
      if(cook)items.push((en?'Cook: ':'تسوية: ')+cook);
      if(recipe.recipeYield&&!/جرام|جم|\d\s*g\b/.test(String(recipe.recipeYield)))items.push((en?'Yield: ':'الكمية: ')+[].concat(recipe.recipeYield).join('، ').replace(/حصتان/g,en?'2 servings':'حصتان').replace(/شخصين/g,en?'2 people':'شخصين').replace(/حصص|حصة/g,en?'servings':'حصص').replace(/أشخاص|شخص/g,en?'people':'أشخاص'));
      var catMap={"المطبخ الإسباني": "Spanish kitchen", "المطبخ المكسيكي": "Mexican kitchen", "الدايت": "Diet", "أرز ودجاج": "Rice and chicken", "أطباق الفرن": "Oven dishes", "المطبخ السعودي": "Saudi kitchen", "المطبخ المصري": "Egyptian kitchen", "أكلة تراثية": "Traditional dish", "البحريات": "Seafood Recipes", "الدايت": "Diet Recipes", "الساندويتشات": "Sandwiches", "السلطات": "Salads", "الشوربات": "Soups", "الصوصات": "Sauces", "المخللات": "Pickles", "المشروبات": "Drinks", "المطبخ الأردني": "Jordanian Recipes", "المطبخ الأفغاني": "Afghan Recipes", "المطبخ الإيراني": "Iranian Recipes", "المطبخ الباكستاني": "Pakistani Recipes", "المطبخ التركي": "Turkish Recipes", "المطبخ التونسي": "Tunisian Recipes", "المطبخ الجزائري": "Algerian Recipes", "المطبخ السوداني": "Sudanese Recipes", "المطبخ الشامي": "Levantine Recipes", "المطبخ العراقي": "Iraqi Recipes", "المطبخ الليبي": "Libyan Recipes", "المطبخ المغربي": "Moroccan Recipes", "المطبخ الهندي": "Indian Recipes", "المطبخ اليمني": "Yemeni Recipes", "المعجنات الرئيسية": "Main Pastries and Bakes", "حارة": "Spicy", "حلويات": "Desserts", "ساندويتشات": "Sandwiches", "سريعة": "Quick", "سلطات": "Salads", "سلطة": "Salad", "شوربات": "Soups", "شوربة": "Soup", "شوربة اقتصادية": "Budget-friendly soup", "صوصات": "Sauces", "طاجن": "Tagine", "طبق رئيسي": "Main dish", "فخامة المناسبات": "Celebration dishes", "قسم الدايت": "Diet section", "مخللات": "Pickles", "مشبعة": "Filling", "مشروبات": "Drinks", "مشويات": "Grilled dishes", "معجنات": "Pastries", "من غير فرن": "No-bake", "أمريكي": "American", "إسبانيا، بالعجينة التقليدية بلا بيض وبلا زبدة كثيرة، لا بعجينة الشو الفرنسية.": "Spain, with the traditional dough — no egg and little butter, not French choux pastry.", "إيطالي": "Italian", "إيطاليا، بالأجار أجار بدل الجيلاتين.": "Italy, with agar-agar instead of gelatin.", "إيطاليا، بلا بيض نيء.": "Italy, with no raw egg.", "إيطالية": "Italian", "السعودية (الحجاز)": "Saudi Arabia (Hijaz)", "الشام": "The Levant", "العراق": "Iraq", "المطبخ الآسيوي": "Asian cuisine", "المطبخ الأمريكي": "American cuisine", "المطبخ التركي والشامي.": "Turkish and Levantine kitchen", "المطبخ السعودي": "Saudi cuisine", "المطبخ المصري": "Egyptian cuisine", "المطبخ المكسيكي": "Mexican cuisine", "المغرب": "Morocco", "الولايات المتحدة.": "United States", "تايلاندي": "Thai", "تركي وشامي": "Turkish and Levantine", "حلوى عالمية بروح عربية، مناسبة للذوق السعودي والخليجي.": "An international dessert with an Arab spirit, suited to Saudi and Gulf tastes.", "حلويات عالمية": "International desserts", "سعودي وخليجي": "Saudi and Gulf", "سعودية حجازية": "Saudi Hijazi", "شامي": "Levantine", "شامية": "Levantine", "صينية": "baking pan", "عالمي": "International", "عالمية": "International", "عربي": "Arab", "فرنسا.": "France", "فرنسي": "French", "فرنسية": "French", "فلسطين والأردن": "Palestine and Jordan", "لبنان": "Lebanon", "لبنان وبلاد الشام.": "Lebanon and the Levant", "لبناني": "Lebanese", "مصر": "Egypt", "مصر وبلاد الشام.": "Egypt and the Levant", "مصر.": "Egypt", "مصري": "Egyptian", "مصري وسوداني": "Egyptian and Sudanese", "مصري وشامي": "Egyptian and Levantine", "مصرية": "Egyptian", "مطبخ شامي": "Levantine kitchen", "مطبخ عالمي": "International cuisine", "مغربي": "Moroccan", "مكسيكي": "Mexican", "هندي": "Indian", "يابانية": "Japanese", "يوناني": "Greek"};
      Object.assign(catMap,{"المقبلات والأطباق الجانبية": "Appetizers & side dishes", "الحلويات": "Desserts", "الدجاج": "Chicken", "المشروبات الباردة": "Cold drinks", "المشروبات الساخنة": "Hot drinks", "المشويات": "Grill Recipes", "المطبخ الفلسطيني": "Palestinian kitchen", "المعجنات والمكرونة": "Main Pastries and Bakes", "المكرونة والمخبوزات": "Pasta and baked goods"});
      var cuiMap={'Palestinian':'فلسطيني','Levantine':'شامي','Egyptian':'مصري','Saudi':'سعودي','Moroccan':'مغربي','Iraqi':'عراقي','Turkish':'تركي','Yemeni':'يمني','Sudanese':'سوداني','Pakistani':'باكستاني','Indian':'هندي','Afghan':'أفغاني','Iranian':'إيراني','Algerian':'جزائري','Tunisian':'تونسي','Libyan':'ليبي','Jordanian':'أردني'};
      if(recipe.recipeCategory)items.push((en?'Type: ':'النوع: ')+(en?((window.WT_TRANSLATIONS&&window.WT_TRANSLATIONS[recipe.recipeCategory])||catMap[recipe.recipeCategory]||recipe.recipeCategory):recipe.recipeCategory));
      if(recipe.recipeCuisine)items.push((en?'Cuisine: ':'المطبخ: ')+(en?((window.WT_TRANSLATIONS&&window.WT_TRANSLATIONS[recipe.recipeCuisine])||catMap[recipe.recipeCuisine]||recipe.recipeCuisine):(cuiMap[recipe.recipeCuisine]||recipe.recipeCuisine)));
      if(items.length){
        var bar=document.createElement('div');bar.className='wt-recipe-summary';
        bar.setAttribute('aria-label',en?'Recipe summary':'ملخص الوصفة');
        items.forEach(function(t){var sp=document.createElement('span');sp.textContent=t;bar.appendChild(sp);});
        var anchor=ingHead.closest('section')||ingHead;
        anchor.parentNode.insertBefore(bar,anchor);
      }
    }
    var takkaHead=findHead(/(^|[?؟] *)التكة|تكة الشيف|نصيحة الشيف|ليه تنجح|Chef/);
    if(takkaHead&&!takkaHead.closest('.wt-takka-box')){
      var parent=takkaHead.closest('section');
      if(parent){parent.classList.add('wt-takka-box');}
      else{
        var box=document.createElement('div');box.className='wt-takka-box';
        takkaHead.parentNode.insertBefore(box,takkaHead);
        var node=takkaHead;
        while(node&&!(node!==takkaHead&&node.tagName==='H2')){var next=node.nextSibling;box.appendChild(node);node=next;}
      }
    }
    var simHead=findHead(/وصفات مشابهة|وصفات قريبة|قريبة|Similar/);
    if(simHead&&takkaHead){
      var simBox=simHead.closest('section')||simHead.parentNode;
      var takkaBox=takkaHead.closest('.wt-takka-box')||takkaHead.parentNode;
      if(simBox&&takkaBox&&simBox!==takkaBox&&(simBox.compareDocumentPosition(takkaBox)&Node.DOCUMENT_POSITION_FOLLOWING)){
        takkaBox.parentNode.insertBefore(simBox,takkaBox.nextSibling);
      }
    }
  }catch(e){}
})();


/* Home order: search first, recipe-of-day after it */
(function(){try{var hs=document.getElementById('home-search'),rod=document.querySelector('.wt-recipe-of-day');
 if(hs&&rod&&!rod.classList.contains('wt-editorial-pick')&&rod.parentNode===hs.parentNode)hs.parentNode.insertBefore(rod,hs.nextSibling);}catch(e){}})();

/* ===== groups-dec24: search-first, shopping unify, recipe top, home shorten,
   index images+pagination, deeper remix ===== */
(function(){
"use strict";
var en=function(){return (document.documentElement.lang||"").indexOf("en")===0;};
/* 1) Home: results directly under search, exploration hidden while searching */
(function(){
  var hs=document.getElementById("home-search"),rec=document.getElementById("recipes"),input=document.getElementById("searchInput");
  if(!hs||!rec||!input)return;
  if(rec.previousElementSibling!==hs)hs.parentNode.insertBefore(rec,hs.nextSibling);
  var title=document.getElementById("recipes-title");
  function update(){
    var q=input.value.trim();
    var filtered=[].some.call(document.querySelectorAll(".filters button[aria-pressed='true']"),function(b){return b.dataset.filter&&b.dataset.filter!=="all";});
    var on=!!q||filtered;
    document.body.classList.toggle("wt-searching",on);
    if(title)title.innerHTML=(on?(en()?"Search results":"نتائج البحث"):(en()?"Latest videos":"أحدث الفيديوهات"))+'<span class="dot">.</span>';
  }
  input.addEventListener("input",update);
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".filters button,.search-chips button,#clearSearch"))setTimeout(update,60);});
  update();
})();
/* 5) Home shorten: collapse kitchen groups after 8 with a show-all button */
(function(){
  var grid=document.querySelector(".groups-grid");if(!grid)return;
  var cards=[].slice.call(grid.children);if(cards.length<=8)return;
  cards.slice(8).forEach(function(c){c.hidden=true;});
  var btn=document.createElement("button");btn.type="button";btn.className="wt-show-more";
  btn.textContent=en()?"Show all cuisines ("+cards.length+")":"عرض كل المطابخ ("+cards.length+")";
  btn.addEventListener("click",function(){cards.forEach(function(c){c.hidden=false;});btn.remove();});
  grid.parentNode.insertBefore(btn,grid.nextSibling);
})();
/* 2) Shopping: unify saved language + merge duplicates on load */
(function(){
  var PHRASES=[[/\bkataifi dough\b/gi,"فرك كنافة"],[/\bwhole chicken\b/gi,"دجاجة كاملة"],[/\bshort-grain rice\b/gi,"أرز قصير الحبة"],[/\blong-grain rice\b/gi,"أرز طويل الحبة"],[/\bcardamom pods\b/gi,"حبات هيل"],[/\bmilk powder\b/gi,"حليب بودرة"],[/\bfresh cream\b/gi,"قشطة طازجة"],[/\bchicken stock\b/gi,"مرق دجاج"],[/\bcooking cream\b/gi,"كريمة طبخ"],[/\bcheese triangles\b/gi,"جبنة مثلثات"],[/\bfine bulgur\b/gi,"برغل ناعم"],[/\bpieces?\b/gi,"قطعة"],[/\bcups?\b/gi,"كوب"],[/\bmastic\b/gi,"مستكة"],[/\bcardamom\b/gi,"هيل"],[/\bghee\b/gi,"سمن"],[/(\d+(?:\.\d+)?)\s*g\b/g,"$1 جرام"],[/(\d+(?:\.\d+)?)\s*ml\b/g,"$1 مل"],[/\s*\([؀-ۿ][^)]*\)/g,""]];
  function normItem(t){t=String(t||"").replace(/\s+/g," ").trim();if(!en())PHRASES.forEach(function(p){t=t.replace(p[0],p[1]);});return t;}
  try{
    var flat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");if(!Array.isArray(flat)||!flat.length)return;
    var byRecipe={},order=[];
    flat.forEach(function(x){if(!x)return;var r=String(x.recipe||"");if(!byRecipe[r]){byRecipe[r]=[];order.push(r);}byRecipe[r].push({item:normItem(x.item),done:!!x.done,recipeKey:x.recipeKey||""});});
    var out=[];
    order.forEach(function(r){
      var rows=byRecipe[r],items=rows.map(function(x){return x.item;});
      var merged=(window.__wtShopMerge&&window.__wtShopMerge.mergeItems)?window.__wtShopMerge.mergeItems(items,function(t){return t.replace(/[\d.,½¼¾+\-–—/]+/g," ").replace(/\s+/g," ").trim().toLowerCase();}):items;
      var seen={};
      merged.forEach(function(item){var k=item.toLowerCase();if(seen[k])return;seen[k]=1;
        var src=rows.filter(function(x){return x.item===item;});
        out.push({recipe:r,recipeKey:rows[0].recipeKey,item:item,done:src.length?src.every(function(x){return x.done;}):false});});
    });
    if(JSON.stringify(out)!==JSON.stringify(flat)){
      localStorage.setItem("wasfa-shopping",JSON.stringify(out));
      var groups=order.map(function(r){return{title:r,items:out.filter(function(x){return x.recipe===r;}).map(function(x){return x.item;})};});
      localStorage.setItem("wt-shop",JSON.stringify(groups));
      window.dispatchEvent(new CustomEvent("wt:shopping-updated"));
      if(/\/shopping\.html$/.test(location.pathname)&&!sessionStorage.getItem("wt-shop-unified")){sessionStorage.setItem("wt-shop-unified","1");location.reload();}
    }
  }catch(e){}
})();
/* 3) Recipe: one jump button only */
(function(){
  var jumps=document.querySelectorAll(".jump-btn");
  jumps.forEach(function(b,i){if(i>0)b.remove();});
})();
/* 6) Recipes index: pagination (46/page), search shows all matches (no images in index) */
(function(){
  if(!/\/recipes\/(index\.html)?$/.test(location.pathname))return;
  var items=[].slice.call(document.querySelectorAll("main .group li"));
  if(items.length<60)return;
  var PAGE=46,page=1,search=document.getElementById("recipeSearch");
  var nav=document.createElement("nav");nav.className="wt-pager";nav.setAttribute("aria-label",en()?"Recipe pages":"صفحات الوصفات");
  var main=document.querySelector("main");main.appendChild(nav);
  var intro=main.querySelector(".intro"),coll=document.getElementById("collections");
  var collSec=coll?coll.closest("section"):null;
  var compact=document.createElement("div");compact.className="wt-index-compact";compact.hidden=true;
  var h1=main.querySelector("h1");if(h1&&h1.nextSibling)main.insertBefore(compact,h1.nextSibling);else main.insertBefore(compact,main.firstChild);
  function syncHeader(pages){
    var deep=!search.value.trim()&&page>1;
    if(intro)intro.hidden=deep;
    if(collSec)collSec.hidden=deep;
    compact.hidden=!deep;
    if(deep){
      compact.innerHTML="";
      var s=document.createElement("span");s.textContent=(en()?"Page ":"صفحة ")+page+(en()?" of ":" من ")+pages;compact.appendChild(s);
      var home=document.createElement("a");home.href="../index.html";home.textContent=en()?"Home":"الرئيسية";compact.appendChild(home);
      var first=document.createElement("button");first.type="button";first.textContent=en()?"Index start":"أول الفهرس";
      first.addEventListener("click",function(){page=1;render();window.scrollTo({top:0,behavior:"smooth"});});compact.appendChild(first);
    }
  }
  function render(){
    var q=search?search.value.trim():"";
    var visible=items.filter(function(li){return !q||li.textContent.indexOf(q)>-1;});
    var pages=Math.max(1,Math.ceil(visible.length/PAGE));if(page>pages)page=pages;
    syncHeader(pages);
    items.forEach(function(li){li.hidden=true;});
    var slice=q?visible:visible.slice((page-1)*PAGE,page*PAGE);
    slice.forEach(function(li){li.hidden=false;});
    document.querySelectorAll("main .group").forEach(function(g){
      var lis=[].slice.call(g.querySelectorAll("li"));
      var any=lis.some(function(li){return !li.hidden;});
      if(lis.length)g.hidden=!any;
      var h=g.querySelector("h2");
      if(h&&lis.length)h.hidden=!!q?false:lis[0].hidden;
    });
    nav.innerHTML="";
    if(q||pages<2){nav.hidden=true;return;}
    nav.hidden=false;
    function btn(label,p,disabled,current){var b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=!!disabled;
      if(current)b.setAttribute("aria-current","page");b.className=current?"on":"";
      b.addEventListener("click",function(){page=p;render();window.scrollTo({top:0,behavior:"smooth"});});nav.appendChild(b);}
    var info=document.createElement("span");info.className="wt-pager-info";info.setAttribute("aria-live","polite");info.textContent=(en()?"Page ":"صفحة ")+page+(en()?" of ":" من ")+pages;nav.appendChild(info);
    btn(en()?"Previous":"السابق",page-1,page<=1);
    var nums=[];[1,page-1,page,page+1,pages].forEach(function(n){if(n>=1&&n<=pages&&nums.indexOf(n)<0)nums.push(n);});nums.sort(function(a,b){return a-b;});
    var last=0;nums.forEach(function(n){if(last&&n-last>1){var d=document.createElement("span");d.className="wt-pager-dots";d.textContent="…";d.setAttribute("aria-hidden","true");nav.appendChild(d);}btn(String(n),n,false,n===page);last=n;});
    btn(en()?"Next":"التالي",page+1,page>=pages);
  }
  if(search)search.addEventListener("input",function(){page=1;setTimeout(render,30);});
  render();
})();
/* 7) Deeper remix: extra conditional modes with effect notes */
(function(){
  var panel=document.getElementById("remix");if(!panel)return;
  var ingSec=document.querySelector(".ing-sec");if(!ingSec)return;
  var lis=[].slice.call(ingSec.querySelectorAll("li"));
  var text=lis.map(function(li){return li.textContent;}).join(" ");
  var AL="(?![\\u0621-\\u064A])",BL="(^|[^\\u0621-\\u064A])";
  function isEn(t){return !/[\u0600-\u06FF]/.test(t);}
  function amt(t){var m=t.match(/(\d+(?:\.\d+)?)\s*(?:جم|جرام|g\b)/);return m?+m[1]:0;}
  function half(t,re,arName,enName){return t.replace(re,function(m,pre,n){var g=Math.round(+n/2);return pre+(isEn(m)?g+" g "+enName:g+" جم "+arName);});}
  var BUTTER=new RegExp(BL+"(\\d+)\\s*(?:جم|جرام)\\s+(?:ال)?(?:زبدة|سمن)(?: بلدي| طبيعي| حيواني| مذابة| مذاب)*"+AL,"g");
  var CREAM=new RegExp(BL+"(?:ال)?(?:كريمة خفق|كريمة طبخ|كريمة طهي|كريمة|قشطة)"+AL,"g");
  var NUT=new RegExp(BL+"(?:و)?(?:ال)?(?:صنوبر|لوز|فستق حلبي|فستق|بندق|كاجو|فول سوداني|سوداني|بيكان|مكسرات|جوز(?!ة| الهند| هند))(?: شرائح| محمص| مجروش| مفروم| مشكلة| مقشر)*"+AL,"g");
  var NUT1=new RegExp(NUT.source);
  var HEAT=new RegExp(BL+"(?:ال)?(?:شطة|فلفل حار|هريسة حارة|هريسة)"+AL,"g");
  var MEAT=new RegExp(BL+"(?:و)?(?:ال)?(?:لحم|لحمة|دجاج|دجاجة|فراخ|سمك|جمبري|روبيان|كبدة|سجق|ضأن)"+AL);
  var BROTH=/(مرق|مرقة|شوربة)\s+(?:ال)?(?:دجاج|لحم|لحمة|سمك|فراخ)/g;
  var EN_MEAT=/\b(beef|lamb|chicken|fish|shrimps?|prawns?|liver|sausages?|meat|veal|mutton)\b/i;
  var EN_BROTH=/\b(?:chicken|beef|lamb|fish|meat)\s+(stock|broth)/gi;
  function plant(t){
    var g=amt(t);
    var minced=/مفروم|minced|ground/i.test(t),poultry=/دجاج|فراخ|chicken/i.test(t),liver=/كبدة|liver/i.test(t);
    var name=isEn(t)?(minced?"cooked brown lentils":poultry?"cauliflower florets":liver?"sliced mushrooms":"oyster mushrooms"):(minced?"عدس بني مسلوق":poultry?"زهرات قرنبيط":liver?"فطر شرائح":"فطر محاري");
    if(!g)return null;
    return isEn(t)?(g+" g "+name+" (instead of the meat)"):(g+" جم "+name+" (بدل اللحم أو الدجاج)");
  }
  var MODES=[
    {kind:"light",label:en()?"Lighter":"أخف دهون",apply:function(t){
      if(isEn(t))return half(t,/(^|\W)(\d+)\s*g\s+(?:unsalted |melted )?(?:butter|ghee)\b/gi,"","olive oil (half the butter or ghee)").replace(/\b(?:whipping |cooking |heavy )?cream\b(?! cheese| of)/gi,"low-fat Greek yogurt (same weight)");
      return half(t,BUTTER,"زيت زيتون (نصف كمية الزبدة أو السمن)","").replace(CREAM,"$1زبادي يوناني قليل الدسم (بنفس الوزن)");},
     note:"نصف وزن الزبدة أو السمن زيت زيتون، والكريمة زبادي يوناني بنفس الوزن؛ أضف الزبادي بعيداً عن الغليان.",noteEn:"Butter or ghee became half the weight in olive oil; cream became the same weight of Greek yogurt. Add it off the boil."},
    {kind:"nonuts",label:en()?"Without nuts":"من غير مكسرات",apply:function(t){
      var g=amt(t);
      if(isEn(t))return /\b(almonds?|walnuts?|pistachios?|pine nuts|hazelnuts?|cashews?|peanuts?|pecans?|nuts)\b/i.test(t)?(g?g+" g toasted pumpkin seeds (instead of nuts)":"Toasted pumpkin seeds, 30 g (instead of nuts)"):t;
      return NUT1.test(t)?((g||30)+" جم بذور قرع محمصة (بدل المكسرات)"):t;},
     note:"المكسرات اتبدلت ببذور قرع محمصة بنفس الوزن.",noteEn:"Nuts were replaced with the same weight of toasted pumpkin seeds."},
    {kind:"noheat",label:en()?"No heat":"من غير حار",apply:function(t){
      return isEn(t)?t.replace(/\b(?:hot chill?i|chill?i(?: flakes| powder)?|hot pepper|harissa)\b/gi,"sweet paprika"):t.replace(HEAT,"$1بابريكا حلوة");},
     note:"الحار اتبدل ببابريكا حلوة بنفس الكمية.",noteEn:"Heat was replaced with the same amount of sweet paprika."},
    {kind:"veg",label:en()?"Vegetarian":"نباتي",apply:function(t){
      var broth=isEn(t)?t.replace(EN_BROTH,"vegetable $1"):t.replace(BROTH,"$1 خضار");
      if(broth!==t)return broth;
      if(!(isEn(t)?EN_MEAT:MEAT).test(t))return t;
      return plant(t)||t;},
     note:"البديل النباتي بنفس الوزن مكان اللحم أو الدجاج في الخطوات، ومرق الخضار بدل المرق؛ وقت التسوية أقصر فافحص مبكراً.",noteEn:"Use the plant swap at the same weight wherever the steps mention the meat, with vegetable stock; it cooks faster, so check early."}
  ];
  var btns=panel.querySelector(".tp-btns");if(!btns)return;
  var isMaftoul=/\/maftoul-chicken\.html$/.test(location.pathname);
  var VEG_ING=[[/دجاج كامل|whole chicken/i,"قرنبيط زهرات كبيرة: 900 جرام، وجزر قطع كبيرة: 600 جرام","Large cauliflower florets: 900 g, and large carrot pieces: 600 g"],
    [/ماء لسلق|water (?:for|to) (?:boil|poach|cook)/i,"ماء للطبخ: 2500 جرام","Cooking water: 2500 g"]];
  var VEG_STEPS=[
    ["يُسلق الحمص في ماء وفير 45 دقيقة حتى يقترب من النضج، ثم يُصفى.","Boil the chickpeas in plenty of water for 45 minutes until nearly tender, then drain."],
    ["يوضع ماء الطبخ في قدر مع ورق الغار والحبهان والقرفة وباقي الملح، ويُترك يغلي على نار هادئة 15 دقيقة.","Put the cooking water in a pot with the bay leaf, cardamom, cinnamon and remaining salt and simmer for 15 minutes."],
    ["يُضاف الحمص والبصل إلى القدر ويُطهى 25 دقيقة حتى يلين البصل ويبقى متماسكاً.","Add the chickpeas and onion and cook for 25 minutes until the onion is soft but holds its shape."],
    ["يوضع المفتول في مصفاة فوق القدر المغلي، ويُغطى بقطعة قماش نظيفة ثم الغطاء، ويُطهى على البخار 20 دقيقة مع تقليبه ورشه بنصف الماء الساخن في المنتصف.","Steam the maftoul in a colander over the simmering pot, covered with a clean cloth and a lid, for 20 minutes, turning it and sprinkling half the hot water halfway."],
    ["يُنقل المفتول إلى صينية واسعة، ويُفرك بالسمن و30 جرام من زيت الزيتون والكمون والبهار والكركم والفلفل الأسود وباقي الماء الساخن حتى تتفكك الحبيبات.","Spread the maftoul in a wide tray and rub in the ghee, 30 g olive oil, cumin, spice mix, turmeric, black pepper and remaining hot water until the grains separate."],
    ["يُعاد إلى المصفاة فوق القدر 15 دقيقة أخرى حتى ينضج تماماً ويبقى مفلفلاً.","Return it to the colander over the pot for another 15 minutes until fully cooked and fluffy."],
    ["يُقلب القرنبيط والجزر مع 60 جرام من زيت الزيتون ويُحمّر في فرن ساخن على 220 درجة مئوية 25 دقيقة حتى يلين ويتحمر.","Toss the cauliflower and carrot with 60 g olive oil and roast at 220°C for 25 minutes until tender and browned."],
    ["يُسكب المفتول في طبق واسع، ويُوزع فوقه الحمص والبصل والقرنبيط والجزر، ويُسقى بجزء من سائل الطبخ، ويُقدم الباقي بجانبه.","Turn the maftoul onto a wide platter, top with the chickpeas, onion, cauliflower and carrot, moisten with some cooking liquid and serve the rest alongside."]];
  var STEP_SWAP={
    light:function(t){return isEn(t)?t.replace(/\b(?:butter|ghee)\b/gi,"olive oil").replace(/\b(?:whipping |cooking |heavy )?cream\b(?! cheese| of)/gi,"Greek yogurt"):t.replace(/(^|[^\u0621-\u064A])(و|ب)?(ال)?(?:زبدة|سمن)(?![\u0621-\u064A])/g,"$1$2$3زيت").replace(CREAM,"$1زبادي يوناني");},
    nonuts:function(t){t=t.replace(/تُرش بالفستق الحلبي المجروش/g,"تُرش ببذور قرع محمصة أو تُترك من غير تزيين").replace(/crushed pistachios?/gi,"toasted pumpkin seeds");return isEn(t)?t.replace(/\b(?:pine nuts|almonds?|walnuts?|pistachios?|hazelnuts?|cashews?|peanuts?|pecans?|nuts)\b/gi,"toasted pumpkin seeds"):t.replace(NUT,"$1بذور القرع المحمصة");},
    noheat:function(t){return isEn(t)?t.replace(/\b(?:hot chill?i|chill?i(?: flakes| powder)?|hot pepper|harissa)\b/gi,"sweet paprika"):t.replace(HEAT,"$1بابريكا حلوة");}};
  var stepLis=[].slice.call(document.querySelectorAll("section ol > li")),stepOrig=stepLis.map(function(li){return li.innerHTML;});
  var sw=document.createElement("style");sw.textContent=".ing-sec li.wt-swapped{background:rgba(232,184,75,.28);border-radius:8px}";document.head.appendChild(sw);
  var originals=lis.map(function(li){return li.innerHTML;});
  var note=panel.querySelector("#tpNote");
  MODES.forEach(function(mode){
    if(mode.kind==="veg"){if(!isMaftoul||stepLis.length!==VEG_STEPS.length)return;mode.note="اتشال الدجاج، ومكانه قرنبيط وجزر محمرين، والخطوات اتحدثت.";mode.noteEn="Chicken was replaced with roasted cauliflower and carrot, and the steps were updated.";mode.apply=function(t){for(var i=0;i<VEG_ING.length;i++)if(VEG_ING[i][0].test(t))return isEn(t)?VEG_ING[i][2]:VEG_ING[i][1];return t;};}
    if(!lis.some(function(li){return mode.apply(li.textContent)!==li.textContent;}))return;
    var b=document.createElement("button");b.type="button";b.dataset.remix=mode.kind;b.textContent=mode.label;
    b.addEventListener("click",function(){
      if(en()===/[\u0600-\u06FF]/.test(originals.join(" ")))originals=lis.map(function(li){return li.innerHTML;});
      lis.forEach(function(li,i){var cb=li.querySelector(".ing-check");li.innerHTML=originals[i];li.classList.remove('wt-swapped');});
      var changed=0;
      stepLis.forEach(function(li,i){li.innerHTML=stepOrig[i];var t=li.textContent,nt=t;
        if(mode.kind==="veg")nt=VEG_STEPS[i][isEn(t)?1:0];else if(STEP_SWAP[mode.kind])nt=STEP_SWAP[mode.kind](t);
        if(nt!==t)li.textContent=nt;});
      lis.forEach(function(li){var t=li.textContent,nt=mode.apply(t);
        if(nt!==t){li.classList.add("wt-swapped");var cb=li.querySelector(".ing-check");li.innerHTML="<mark></mark>";li.querySelector("mark").textContent=nt;if(cb)li.insertBefore(cb,li.firstChild);changed++;}});
      panel.querySelectorAll("[data-remix]").forEach(function(x){x.classList.toggle("on",x===b);});
      if(note)note.textContent=(en()&&mode.noteEn?mode.noteEn:mode.note)+" ("+changed+")";
      lis.forEach(function(li){li.dataset.orig=li.textContent.trim();});
      window.dispatchEvent(new CustomEvent("wt:recipe-content-updated"));
    });
    btns.insertBefore(b,btns.querySelector('[data-remix="reset"]'));
  });
  function captureDeepOriginals(){if(en()===/[\u0600-\u06FF]/.test(originals.join(" "))&&!panel.querySelector('[data-remix].on')){originals=lis.map(function(li){return li.innerHTML;});stepOrig=stepLis.map(function(li){return li.innerHTML;});}}
  setTimeout(captureDeepOriginals,1200);setTimeout(captureDeepOriginals,2800);
  window.addEventListener('wt:language-changed',function(){setTimeout(function(){captureDeepOriginals();MODES.forEach(function(mode){var b=btns.querySelector('[data-remix="'+mode.kind+'"]');if(b)b.textContent=en()?({light:'Lighter',nonuts:'Without nuts',noheat:'No heat',veg:'Vegetarian'}[mode.kind]):({light:'أخف دهون',nonuts:'من غير مكسرات',noheat:'من غير حار',veg:'نباتي'}[mode.kind]);});},900);});
  /* hide base modes that do not apply */
  var noegg=btns.querySelector('[data-remix="noegg"]');if(noegg&&!/بيض/.test(text))noegg.hidden=true;
})();
})();

/* shop-menu-tools-header-dec24 (cj): strict shopping unify.
   Exact re-adds never double; same ingredient+unit keeps the largest
   quantity instead of summing a scaled re-add; English unit/word
   leftovers and dangling "or" are cleaned in Arabic UI. */
(function(){
"use strict";
var busy=false;
var WORDS={quinoa:"كينوا",dry:"جافة",washed:"مغسولة",chopped:"مفرومة",sliced:"مقطعة شرائح",diced:"مقطعة مكعبات",grated:"مبشورة",crushed:"مهروسة",peeled:"مقشرة",zucchini:"كوسة",courgette:"كوسة",oregano:"أوريجانو",broccoli:"بروكلي",cauliflower:"قرنبيط",eggplant:"باذنجان",aubergine:"باذنجان",mushroom:"فطر",mushrooms:"فطر",avocado:"أفوكادو",mango:"مانجو",strawberry:"فراولة",strawberries:"فراولة",banana:"موز",apple:"تفاح",orange:"برتقال",peach:"خوخ",pear:"كمثرى",grapes:"عنب",watermelon:"بطيخ",melon:"شمام",cucumber:"خيار",lettuce:"خس",cabbage:"كرنب",peas:"بازلاء",beans:"فاصوليا",lentils:"عدس",chickpeas:"حمص",bulgur:"برغل",couscous:"كسكس",oats:"شوفان",semolina:"سميد",starch:"نشا",yeast:"خميرة",kataifi:"فرك كنافة",dough:"عجينة",whole:"كاملة",chicken:"دجاج",rice:"أرز",milk:"حليب",water:"ماء",oil:"زيت",olive:"زيتون",salt:"ملح",sugar:"سكر",flour:"دقيق",butter:"زبدة",ghee:"سمن",cheese:"جبنة",cream:"كريمة",garlic:"ثوم",onion:"بصل",tomato:"طماطم",lemon:"ليمون",juice:"عصير",vinegar:"خل",yogurt:"زبادي",egg:"بيضة",eggs:"بيض",parsley:"بقدونس",coriander:"كزبرة",mint:"نعناع",pepper:"فلفل",black:"أسود",white:"أبيض",cardamom:"هيل",mastic:"مستكة",cinnamon:"قرفة",cumin:"كمون",paprika:"بابريكا",turmeric:"كركم",ginger:"زنجبيل",saffron:"زعفران",honey:"عسل",dates:"تمر",almonds:"لوز",walnuts:"جوز",pistachio:"فستق",tahini:"طحينة",molasses:"دبس",pomegranate:"رمان",sumac:"سماق",stock:"مرق",broth:"مرق",sauce:"صوص",paste:"معجون",fresh:"فريش",dried:"مجفف",ground:"مطحون",minced:"مفروم",cooked:"مطبوخ",optional:"اختياري",about:"حوالي",or:"أو",and:"و",with:"مع",for:"لـ",to:"حسب",taste:"الرغبة",pieces:"قطعة",piece:"قطعة",cups:"كوب",cup:"كوب",cloves:"فص",clove:"فص",slices:"شريحة",slice:"شريحة",cans:"علبة",can:"علبة",bunch:"حزمة",pinch:"رشة"};
function en(){return (document.documentElement.lang||"").indexOf("en")===0;}
function norm(t){
  t=String(t||"").replace(/\s+/g," ").trim();
  if(en())return t;
  t=t.replace(/\bkataifi dough\b/gi,"فرك كنافة")
     .replace(/\bwhole chicken\b/gi,"دجاجة كاملة")
     .replace(/\bshort[- ]grain rice\b/gi,"أرز قصير الحبة")
     .replace(/\blong[- ]grain rice\b/gi,"أرز طويل الحبة")
     .replace(/\bcardamom pods\b/gi,"حبات هيل")
     .replace(/\bmilk powder\b/gi,"حليب بودرة")
     .replace(/\bolive oil\b/gi,"زيت زيتون")
     .replace(/\bblack pepper\b/gi,"فلفل أسود")
     .replace(/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|tbsp|tsp)\b/gi,function(m,a,b,u){
       return a+"–"+b+" "+({kg:"كيلو",g:"جرام",ml:"مل",l:"لتر",tbsp:"ملعقة كبيرة",tsp:"ملعقة صغيرة"}[u.toLowerCase()]);})
     .replace(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|tbsp|tsp)\b/gi,function(m,a,u){
       return a+" "+({kg:"كيلو",g:"جرام",ml:"مل",l:"لتر",tbsp:"ملعقة كبيرة",tsp:"ملعقة صغيرة"}[u.toLowerCase()]);})
     .replace(/\s*\([؀-ۿ][^)]*\)/g,"");
  t=t.split(/\s+/).map(function(w){
    var m=w.match(/^([A-Za-z]+)(.*)$/);
    if(m&&WORDS[m[1].toLowerCase()])return WORDS[m[1].toLowerCase()]+m[2];
    return w;
  }).join(" ");
  t=t.replace(/\s+(أو|or)\s*$/i,"").replace(/\s+/g," ").trim();
  return t;
}
function canon(t){
  return norm(t).toLowerCase()
    .replace(/[ً-ٰٟـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
    .replace(/\d+(?:[.,]\d+)?/g," ")
    .replace(/(^|\s)(جرام|كيلو|كيلوجرام|مل|لتر|ملعقه|ملاعق|كبيره|صغيره|كوب|اكواب|حبه|حبات|فص|فصوص|رشه|علبه|كيس|حزمه|عود|قطعه|قطع|شريحه|شرائح)(?=\s|$)/g," ")
    .replace(/[—–\-،,:؛()«»"'\/\\|]+/g," ")
    .split(/\s+/).filter(Boolean).sort().join(" ");
}
function dedupeRows(rows){
  var M=window.__wtShopMerge,order=[],byKey={};
  rows.forEach(function(r){
    var item=norm(r.item);if(!item)return;
    var parses=M?M.parseAmounts(item):[];
    var key=canon(item)+"|"+(parses.length===1?parses[0].unitKey:"raw");
    var qty=parses.length===1?parses[0].baseQtyMax:0;
    if(!byKey[key]){byKey[key]={item:item,done:!!r.done,qty:qty};order.push(byKey[key]);return;}
    var g=byKey[key];
    if(qty>g.qty+0.001){g.item=item;g.qty=qty;}
    g.done=g.done&&!!r.done;
  });
  return order;
}
function run(){
  if(busy)return;busy=true;
  try{
    var flat=[],groups=[];
    try{flat=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");}catch(e){}
    try{groups=JSON.parse(localStorage.getItem("wt-shop")||"[]");}catch(e){}
    if(!Array.isArray(flat))flat=[];if(!Array.isArray(groups))groups=[];
    var recipes={},order=[];
    function rec(title,key){
      var t=norm(title)||"وصفة",k=key||canon(t);
      if(!recipes[k]){recipes[k]={title:t,recipeKey:key||"",rows:[]};order.push(recipes[k]);}
      if(key&&!recipes[k].recipeKey)recipes[k].recipeKey=key;
      return recipes[k];
    }
    flat.forEach(function(x){if(x&&typeof x==="object")rec(x.recipe,x.recipeKey).rows.push({item:x.item,done:!!x.done});});
    groups.forEach(function(g){
      if(!g||!Array.isArray(g.items))return;
      var r=rec(g.title,"");
      g.items.forEach(function(it){r.rows.push({item:it,done:false});});
    });
    var out=[],outGroups=[];
    order.forEach(function(r){
      var rows=dedupeRows(r.rows);
      if(!rows.length)return;
      rows.forEach(function(x){out.push({recipe:r.title,recipeKey:r.recipeKey,item:x.item,done:x.done});});
      outGroups.push({title:r.title,items:rows.map(function(x){return x.item;})});
    });
    var before=JSON.stringify(flat)+"|"+JSON.stringify(groups);
    var after=JSON.stringify(out)+"|"+JSON.stringify(outGroups);
    if(before!==after){
      localStorage.setItem("wasfa-shopping",JSON.stringify(out));
      localStorage.setItem("wt-shop",JSON.stringify(outGroups));
      if(/\/shopping\.html$/.test(location.pathname)&&typeof window.render==="function"){try{window.render();}catch(e){}}
    }
  }catch(e){}
  busy=false;
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
window.addEventListener("wt:shopping-updated",function(){setTimeout(run,80);});
})();

/* phase1-dec24 (ck): footer link dedupe guard, keep first occurrence */
(function(){try{var seen={};document.querySelectorAll("footer a[href]").forEach(function(a){
 var t=(a.textContent||"").replace(/\s+/g," ").trim();
 if(["من نحن","تواصل معنا","سياسة الخصوصية","About","Contact","Privacy"].indexOf(t)<0)return;
 var k=a.getAttribute("href")+"|"+t;if(seen[k])a.remove();else seen[k]=1;});}catch(e){}})();

/* ===== Phase 3 preview: trust card, fixed EN glossary, clean share ===== */
(function(){"use strict";
var en=function(){return (document.documentElement.lang||"").indexOf("en")===0;};
var GLOSSARY={"جرام":"g","مل":"ml","كيلو":"kg","دقيقة":"minutes","ساعة":"hour","حصص":"servings","حصة":"serving","زمن التحضير":"Prep time","زمن الطهي":"Cook time","عدد الحصص":"Servings","تكة الشيف":"Chef's takka","منهجية المراجعة":"Review methodology","من نحن":"About us","تواصل معنا":"Contact us","سياسة الخصوصية":"Privacy policy","شوربات":"Soups","سلطات":"Salads","ساندويتشات":"Sandwiches","حلويات":"Desserts","مشروبات باردة":"Cold drinks","مشروبات ساخنة":"Hot drinks","مخللات":"Pickles","صوصات":"Sauces","دايت":"Diet","معجنات رئيسية":"Main pastries & pasta","مقلاة":"pan","صينية":"baking pan","فرن":"oven","قلاية هوائية":"air fryer","خلاط":"blender","سكين":"knife","لوح تقطيع":"cutting board","مصفاة":"strainer","قدر":"pot","ملعقة":"spoon","كوب":"cup","اعمل منيو":"Make a menu","أدوات المطبخ":"Kitchen tools","كل الوصفات":"All recipes","الرئيسية":"Home","مشترياتي":"My shopping","طريقة التحضير":"Method","المقادير":"Ingredients","بدون طهي":"No cooking","المطبخ الشامي":"Levantine kitchen"};
window.WT_FIXED_GLOSSARY=GLOSSARY;
function mergeDict(){if(window.WT_TRANSLATIONS)Object.assign(window.WT_TRANSLATIONS,GLOSSARY);}
mergeDict();var tries=0,iv=setInterval(function(){mergeDict();if(++tries>20)clearInterval(iv);},250);
function cleanUrl(){var c=document.querySelector('link[rel="canonical"]');var u=c&&c.href?c.href:location.origin+location.pathname;try{var x=new URL(u);x.search="";x.hash="";return x.href;}catch(e){return u;}}
function phase3(){
 if(!en())document.documentElement.classList.remove("wt-en-loading");
 var bar=document.querySelector(".wt-recipe-summary");
 if(bar&&!bar.dataset.phase3){bar.dataset.phase3="1";bar.classList.add("wt-trust-card");
  bar.querySelectorAll("span").forEach(function(sp){sp.textContent=sp.textContent.replace(/^تحضير:/,"زمن التحضير:").replace(/^تسوية:/,"زمن الطهي:").replace(/^الكمية:(?!.*(?:جرام|جم))/,"عدد الحصص:").replace(/^Prep:/,"Prep time:").replace(/^Cook:/,"Cook time:").replace(/^Yield:(?!.*(?:gram|\d\s*g\b))/,"Servings:");});
  var note=document.createElement("p");note.className="wt-trust-note";
  note.innerHTML=en()?'Reviewed before publishing. <a href="../methodology.html?lang=en">How we review recipes</a>':'تُراجَع قبل نشرها. <a href="../methodology.html">منهجية المراجعة</a>';
  bar.appendChild(note);
  var share=document.createElement("button");share.type="button";share.className="wt-clean-share";share.textContent=en()?"Copy clean recipe link":"انسخ رابط الوصفة النظيف";
  share.addEventListener("click",function(){var u=cleanUrl();function done(){share.textContent=en()?"Link copied":"اتنسخ الرابط";}if(navigator.share){navigator.share({title:document.title,url:u}).then(done).catch(function(){});}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(done);}});
  bar.appendChild(share);}
 document.querySelectorAll(".wt-takka-box h2").forEach(function(h){if(h.closest(".takka-plus"))return;if(/نصيحة الشيف|التكة|Chef/.test(h.textContent))h.textContent=en()?"Chef's takka":"تكة الشيف";});
 /* en-site-fix-dec25: word-level glossary replacement removed; it corrupted exact sentences (e.g. winter soups, remix note). Exact dictionary translation only. */
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",phase3);else phase3();
setTimeout(phase3,600);
})();

/* browse-dec25 (cs): 3-level browsing; no seafood/arabic category; no images in lists/sections */
(function(){"use strict";
var MAP={saudi:"saudi",egyptian:"egyptian",levantine:"levantine",moroccan:"moroccan",iraqi:"iraqi",turkish:"turkish",yemeni:"yemeni",sudanese:"sudanese",pakistani:"pakistani",indian:"indian",afghan:"afghan",iranian:"iranian",algerian:"algerian",tunisian:"tunisian",libyan:"libyan",jordanian:"jordanian",sandwiches:"sandwiches",soups:"soups",salads:"salads",pickles:"pickles",diet:"diet",sauces:"sauces",desserts:"desserts",pastries:"pastries",chicken:"chicken",drinks:"drinks-cold"};
function inRecipes(){return location.pathname.indexOf("/recipes/")!==-1;}
function prefix(){return inRecipes()?"":"recipes/";}
function langParam(){try{var q=new URLSearchParams(location.search).get("lang");if(q==="en"||q==="ar")return q;}catch(e){}return (document.documentElement.lang||"").indexOf("en")===0?"en":"";}
function target(name){
  var l=langParam(),q=l?("?lang="+l):"",up=inRecipes()?"../":"";
  if(name==="seafood")return up+"recipes/index.html"+q;
  if(MAP[name])return up+"kitchen-"+MAP[name]+".html"+q;
  return null;
}
/* old section page landed directly: go to new level-3 page (no images there) */
var m=location.pathname.match(/\/([a-z]+)\.html$/);
if(m&&!inRecipes()&&(MAP[m[1]]||m[1]==="seafood")){
  var t=target(m[1]);
  if(t){location.replace(t+location.hash);return;}
}
/* rewrite category links sitewide */
document.querySelectorAll('a[href]').forEach(function(a){
  var href=a.getAttribute("href")||"";
  var mm=href.match(/(?:^|\/)([a-z]+)\.html(?:[?#].*)?$/);
  if(!mm)return;
  var tt=target(mm[1]);
  if(tt){var hm=href.match(/#.*$/);a.setAttribute("href",tt+(hm?hm[0]:""));}
});
})();

/* lang-fix-dec25 (ct): bidi units, one shopping button, takka input hint */
(function(){"use strict";
var st=document.createElement("style");st.id="wt-lang-fix-ct";
st.textContent=".ing-sec li,.meta{unicode-bidi:plaintext}.ing-sec .amount{unicode-bidi:isolate;white-space:nowrap}html[lang=ar] .ing-sec .amount{direction:rtl}html[lang=en] .ing-sec .amount{direction:ltr}";
document.head.appendChild(st);
function en(){return (document.documentElement.lang||"").indexOf("en")===0;}
function run(){
 /* one visible shopping button: keep the ratio-aware scale button */
 if(document.querySelector(".scale-add-all")){
   document.querySelectorAll(".shop-add").forEach(function(b){b.hidden=true;b.setAttribute("aria-hidden","true");b.tabIndex=-1;});
   document.querySelectorAll(".tools button").forEach(function(b){if(/ضيف لقائمة التسوق|ضيف المقادير لقائمة|shopping/i.test(b.textContent))b.hidden=true;});
 }
 /* clear hint inside Chef's takka / remix input */
 var hint=en()?"Write your note or question about this takka…":"اكتب ملحوظتك أو سؤالك عن التكة هنا…";
 document.querySelectorAll(".wt-takka-box input,.wt-takka-box textarea,#remix input,#remix textarea,.takka-plus input,.takka-plus textarea").forEach(function(inp){
   if(inp.type==="checkbox"||inp.type==="hidden")return;
   if(!inp.getAttribute("placeholder")||/تكة|takka/i.test(inp.getAttribute("placeholder"))){inp.setAttribute("placeholder",hint);}
   if(!inp.getAttribute("aria-label"))inp.setAttribute("aria-label",hint);
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,700);setTimeout(run,1800);
window.addEventListener("wt:language-changed",function(){setTimeout(run,60);});
})();

/* four-fix-dec25 (cv): EN UI leftovers, nut-free remix completeness,
   servings sync (top meta + summary table follow schema base x factor) */
(function(){"use strict";
function en(){return (document.documentElement.lang||"").indexOf("en")===0;}
var PHRASES=[
["وصفات مكتوبة بالمقادير وخطوات واضحة، وتابع أحدث وصفاتنا.","Written recipes with measured ingredients and clear steps, plus our latest recipes."],
["وصفات مكتوبة بالمقادير وخطوات واضحة.","Written recipes with ingredients and clear steps."],
["ابحث واطبخ","Search & cook"],["ابحث عن أكلة أو مكوّن","Search for a dish or ingredient"],
["تصفّح المطابخ والأقسام","Browse kitchens & sections"],["أحدث الفيديوهات","Latest videos"],
["وصفاتك المحفوظة","Your saved recipes"],["وصفات مكتوبة بالمقادير","Written recipes with quantities"],
["كمية الوصفة:","Recipe quantity:"],["كمية الوصفة","Recipe quantity"],
["النصف ×0.5","Half ×0.5"],["الأصلية ×1","Original ×1"],["الضعف ×2","Double ×2"],["3 أضعاف ×3","Triple ×3"],
["كل المقادير بالجرام فقط","All ingredients in grams only"],["المقادير بالجرام فقط","Ingredients in grams only"],
["القسم:","Category:"],["السلامة والحفظ والحساسية","Safety, storage & allergies"],["حساسية:","Allergies:"],
["شاهد الفيديو","Watch the video"],["اشترك في القناة","Subscribe to the channel"],
["شاهدها دلوقتي","Watch it now"],["نزلت","Out now"],["قريباً","Coming soon"],
["ريمكس التكة","Takka remix"],["من غير مكسرات","Without nuts"],["من غير بيض","Without eggs"],
["في القلاية الهوائية","In the air fryer"],["ارجع للأصل","Back to original"],["أرخص","Cheaper"],
["أخف دهون","Lighter"],["من غير حار","No heat"],["نباتي","Vegetarian"],
["اسمع الخطوات","Listen to the steps"],["ضيف الوصفة دي للمنيو","Add this recipe to the menu"],
["مكون مش فاهمه؟ شوف معجم اللهجات","Not sure about an ingredient? See the dialect glossary"],
["اختار تعديل وهنظبط لك المقادير والخطوات.","Choose an adjustment and we will update the ingredients and steps for you."],
,["المشروبات الباردة","Cold drinks"],["المشروبات الساخنة","Hot drinks"],
["المعجنات الرئيسية","Main pastries & pasta"],["المطابخ العالمية","World kitchens"],
["المطبخ السعودي","Saudi kitchen"],["المطبخ المصري","Egyptian kitchen"],
["سليق وجريش وتلبينة","Saleeg, jareesh and talbina"],["شوربة عدس وطاجن لحمة بالبصل","Lentil soup and beef onion tagine"],
["11 وصفة من مطابخ العالم","11 recipes from kitchens around the world"],
["20 وصفة حلو بالمقادير بالجرام","20 desserts with gram quantities"],
["20 وصفة بالمقادير بالجرام","20 recipes with gram quantities"],
["8 وصفات بالمقادير بالجرام","8 recipes with gram quantities"],
["شاورما وفلافل وطعمية وحواوشي","Shawarma, falafel, taameya and hawawshi"],
["فريكة وحب حجازية ومينستروني","Freekeh, Hijazi habb and minestrone"],
["تمر هندي وكركديه وقهوة عربية","Tamarind, hibiscus and Arabic coffee"],
["تبولة وبلدي وسيزر ونيسواز","Tabbouleh, baladi, Caesar and Niçoise"],
["خيار ولفت وطرشي عراقي","Cucumber, turnip and Iraqi torshi"],
["وصفات خفيفة بسعرات تقديرية","Lighter recipes with estimated calories"],
["كبة وشيش برك ومجدرة وفريكة","Kibbeh, shish barak, mujadara and freekeh"],
["طواجين وكسكس تفاية ومروزية","Tagines, tfaya couscous and mrouzia"],
["تشريب وقيمة وكبة وباجة","Tashreeb, qeema, kibbeh and pacha"],
["عيش باللحم وبيتزا ولازانيا","Meat bread, pizza and lasagna"],
["أضنة وعلي نازك ومانتي وبيدا","Adana, ali nazik, manti and pide"],
["مندي وفحسة وسلته وزربيان","Mandi, fahsa, saltah and zurbian"],
["ويكة وتقلية وقراصة وأقاشي","Weika, tagaliya, gurasa and agashe"],
["كراهي ونهاري وحليم وبرياني سندي","Karahi, nihari, haleem and Sindhi biryani"],
["روغان جوش ودال مخني وبانير ودوسا","Rogan josh, dal makhani, paneer and dosa"],
["قابلي بلاو ومنتو وآشاك وبولاني","Qabili palaw, mantu, aushak and bolani"],
["قورمه سبزي وفسنجان وكوبيده وتهتشين","Ghormeh sabzi, fesenjan, koobideh and tahchin"],
["كسكس وشخشوخة ورشتة وشطيطحة","Couscous, chakhchoukha, rechta and chtitha"],
["كسكس بالسمك وملوخية وعجة وكفتاجي","Fish couscous, molokhia, ojja and kafteji"],
["بازين ومبكبكة وعصبان ورشتة برمة","Bazeen, mbakbaka, osban and reshta borma"],
["زرب وقدرة ورشوف ومجللة","Zarb, qidra, rashoof and mujallala"],
["كل الوصفات تصفح مكتبة وصفة وتكة","All recipes — browse the Wasfa w Takka library"],
["وصفات بالمقادير مقادير وخطوات بالتفصيل","Recipes with quantities — detailed ingredients and steps"],
["قائمة مشترياتي جهّز طلباتك قبل الطبخ","My shopping list — prepare before cooking"],
["المنيو الأسبوعي رتّب أكلك على مدار الأسبوع","Weekly menu — plan your week"],
["عيادة التكة ليه الوصفة باظت؟","Takka clinic — why did the recipe fail?"],
["أدوات التكة بدائل وقلاية وأكواب لجرام","Takka tools — swaps, air fryer and cup-to-gram"],
["معجم اللهجات المعدنوس هو إيه؟","Dialect glossary — what is maadnous?"],
["المنيو شاركه برابط واحد","Menu — share it with one link"],
["تابعنا على تيك توك","Follow us on TikTok"],["تابعنا على إنستجرام","Follow us on Instagram"],
["تابعنا على فيسبوك","Follow us on Facebook"],["تابعنا على Threads","Follow us on Threads"],
["انضم للقناة","Join the channel"],["تابعنا على X","Follow us on X"],["تابعنا على Pinterest","Follow us on Pinterest"],
["شاهد على إنستجرام","Watch on Instagram"],["نتائج إضافية من كل الوصفات (1304)","More results from all recipes (1304)"],
["وصفة ·", "recipes ·"],["صور البطاقات من أغلفة الفيديوهات. «شاهد الفيديو» يحوّلك ليوتيوب، و«شاهد على إنستجرام» يحوّلك لإنستجرام، وتقدر تشترك في القناة من أي بطاقة.", "Card images are video covers. “Watch the video” opens YouTube, “Watch on Instagram” opens Instagram, and you can subscribe from any card."],["روابط منصاتنا (يوتيوب وتيك توك وإنستجرام وفيسبوك وThreads وتيليجرام وواتساب وX وPinterest): لما تدوس عليها بتخرج لموقع المنصة، وخصوصيتك هناك بتخضع لسياسة المنصة نفسها.", "Our platform links (YouTube, TikTok, Instagram, Facebook, Threads, Telegram, WhatsApp, X and Pinterest) take you to that platform, where its own privacy policy applies."],["تقييم النجوم من خدمة", "Star ratings are provided by"],["، وبتشتغل بسياسة الخصوصية الخاصة بيها.", ", under its own privacy policy."],["وصفة واحدة","1 recipe"],["إسباني","Spanish"],["مكسيكي","Mexican"],["المطبخ الإسباني","Spanish kitchen"],["المطبخ المكسيكي","Mexican kitchen"],["4 وصفات · باييا وروبيان ولوبستر وفيليه سمك","4 recipes · Paella, shrimp, lobster and fish fillet"],["وصفة واحدة · تاكو سمك باجا المقرمش","1 recipe · Crispy Baja fish tacos"],["13 وصفة · تمر هندي وكركديه وليمون بالنعناع","13 recipes · Tamarind, hibiscus and lemon with mint"],["8 وصفات · قهوة عربية وشاي وسحلب","8 recipes · Arabic coffee, tea and sahlab"],["20 وصفة حلو بالمقادير بالجرام","20 dessert recipes with gram quantities"],["8 وصفات بالمقادير بالجرام","8 recipes with gram quantities"],["بطاقة المطبخ تعرض أطباقه الرئيسية، وفلتر المطبخ فوق يبحث في كل الأقسام؛ عشان كده عدد الفلتر ممكن يكون أكبر.","A kitchen card shows its main dishes, while the kitchen filter above searches every section, so the filter count can be higher."],["المعلومات الغذائية التقديرية","Estimated nutrition"],["للحصة الواحدة تقريباً:","Per serving, approximately:"],["بروتين تقديري لكل حصة: نحو","Estimated protein per serving: about"],["سعرات تقديرية لكل حصة: نحو","Estimated calories per serving: about"],["قيم تقديرية للاسترشاد، وتختلف حسب المكونات وحجم الحصة.","Estimated values for guidance; they vary by ingredients and serving size."],["كربوهيدرات","carbs"],["بروتين","protein"],["دهون","fat"],["سعرة","calories"],["جراماً","g"],["جرامات","g"],["جم","g"]
];
/* replace a phrase only when it is not part of a longer Arabic word */
function wholeWord(t,p){
 var re=new RegExp("(^|[^\\u0621-\\u065F])"+p[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\u0621-\\u065F])","g");
 return t.replace(re,function(_,a){return a+p[1];});
}
function paintEnglishUI(){
 if(!en())return;
 var scope=document.querySelectorAll("h1,h2,h3,button,a,label,legend,summary,nav,header,footer,.meta,p.note,.wt-recipe-summary,.scale-bar,#remix,[class*=eyebrow],.section-head,.hero-cta,.nutrition-box,.group-card");
 scope.forEach(function(el){
  var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){
   var t=n.nodeValue;
   if(!/[\u0600-\u06FF]/.test(t))return;
   PHRASES.slice().sort(function(a,b){return b[0].length-a[0].length;}).forEach(function(p){if(t.indexOf(p[0])!==-1)t=wholeWord(t,p);});
   if(t!==n.nodeValue)n.nodeValue=t;
  });
  ["aria-label","placeholder","title"].forEach(function(attr){
   var v=el.getAttribute&&el.getAttribute(attr);
   if(v&&/[\u0600-\u06FF]/.test(v)){PHRASES.forEach(function(p){if(v.indexOf(p[0])!==-1)v=wholeWord(v,p);});el.setAttribute(attr,v);}
  });
 });
}
/* nut-free remix: also clean steps + allergy note, Arabic and English */
var nutOriginals=null;
function nutTargets(){
 var steps=[].slice.call(document.querySelectorAll("main ol li"));
 var notes=[].slice.call(document.querySelectorAll("main section p,main p")).filter(function(p){
  return /حساسية|allerg/i.test(p.textContent)&&/فستق|مكسرات|pistachio|nuts/i.test(p.textContent);
 });
 return {steps:steps,notes:notes};
}
function applyNutFree(){
 var t=nutTargets();
 if(!nutOriginals)nutOriginals={steps:t.steps.map(function(li){return li.innerHTML;}),
  notes:t.notes.map(function(p){return p.innerHTML;})};
 var arSwap="بذور قرع محمصة أو احذفها (من غير مكسرات، وقرمشة أخف)";
 document.querySelectorAll(".ing-sec li").forEach(function(li){
  var tx=li.textContent;
  if(/pistachio|almonds?|walnuts?|cashews?|hazelnuts?|pine nuts?|peanuts?|pecans?/i.test(tx)){
   var cb=li.querySelector(".ing-check");
   li.innerHTML="<mark>"+tx.replace(/pistachio|almonds?|walnuts?|cashews?|hazelnuts?|pine nuts?|peanuts?|pecans?/gi,
    "toasted pumpkin seeds or omit (nut-free)")+"</mark>";
   if(cb)li.insertBefore(cb,li.firstChild);
  }
  if(li.textContent.indexOf(arSwap+" حلبي")!==-1){
   li.querySelectorAll("mark").forEach(function(m){m.textContent=m.textContent.replace(arSwap+" حلبي مجروش",arSwap).replace(arSwap+" حلبي",arSwap);});
  }
 });
 t.steps.forEach(function(li){
  /* the garnish sentence is held aside so the general nut swap can't rewrite its "من غير مكسرات" */
  var tx=li.textContent,nt=tx
   .replace(/تُرش (?:بالفستق الحلبي المجروش|ب?بذور القرع المحمصة(?: الحلبي)?(?: المجروش)?)/g,"\u0003")
   .replace(/(^|[^\u0621-\u064A])(و|ب)?(?:ال)?(?:فستق حلبي|فستق|لوز شرائح|لوز|جوز(?!ة| الطيب| الهند)|صنوبر|بندق|كاجو|فول سوداني|بيكان|مكسرات)(?![\u0621-\u064A])/g,"$1$2بذور قرع محمصة")
   .replace(/pistachios?|almonds?|walnuts?|cashews?|hazelnuts?|pine nuts?|peanuts?|pecans?/gi,"toasted pumpkin seeds")
   .replace(/\u0003/g,"تُرش ببذور قرع محمصة أو تُترك من غير تزيين");
  if(nt!==tx)li.textContent=nt;
 });
 /* hand-written English blocks keep their own ingredient list: swap there too */
 var NUTS=/\b(?:pistachios?|almonds?|walnuts?|cashews?|hazelnuts?|pine nuts?|peanuts?|pecans?|nuts)\b/i;
 document.querySelectorAll(".lang-en li,.matazeez-en li,.recipe-en li,article#en li").forEach(function(li){
  if(li.closest("ol")||!NUTS.test(li.textContent))return;
  var w=document.createTreeWalker(li,NodeFilter.SHOW_TEXT),n,first=true;
  while((n=w.nextNode())){
   if(n.parentNode.closest("button"))continue;
   if(n.__nutOrig===undefined)n.__nutOrig=n.wtBase!==undefined?n.wtBase:n.nodeValue;
   var base=n.__nutOrig,g=base.match(/^\s*(\d+(?:\.\d+)?)\s*g\b/);
   var swapped=first?((g?g[1]:"30")+" g toasted pumpkin seeds (instead of nuts)"):"";
   first=false;n.wtBase=swapped;
   var f=window.__wtScaleFactor||1,pressed=document.querySelector('.wtu-scale [aria-pressed="true"]');
   if(pressed)f=parseFloat(pressed.textContent.slice(1));
   n.nodeValue=swapped.replace(/^\d+(?:\.\d+)?/,function(v){return String(Math.round(v*f*100)/100);});
  }
 });
 t.notes.forEach(function(p){
  if(/Nut-free version|نسخة من غير مكسرات/.test(p.textContent))return;
  var tx=p.textContent,nt=tx
   .replace(/،?\s*وفستق حلبي/g,"").replace(/،?\s*وفستق/g,"").replace(/،?\s*ومكسرات/g,"")
   .replace(/,?\s*(and\s+)?pistachio/gi,"").replace(/,?\s*(and\s+)?nuts/gi,"");
  if(nt!==tx)p.textContent=nt.replace(/\.\s*$/,"")+(en()?
   ". Nut-free version: nuts removed — always check ingredient labels.":
   " (نسخة من غير مكسرات: شيلنا المكسرات، وراجع ملصق المكونات دايماً).");
 });
 var note=document.getElementById("tpNote");
 if(note&&en())note.textContent="Nuts removed from the ingredients, steps and allergy note, with a crunchy swap or safe omission.";
}
function restoreNutOriginals(){
 document.querySelectorAll(".lang-en li,.matazeez-en li,.recipe-en li,article#en li").forEach(function(li){
  var w=document.createTreeWalker(li,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
   if(n.__nutOrig===undefined)continue;
   var f=window.__wtScaleFactor||1,pressed=document.querySelector('.wtu-scale [aria-pressed="true"]');
   if(pressed)f=parseFloat(pressed.textContent.slice(1));
   n.wtBase=n.__nutOrig;delete n.__nutOrig;
   n.nodeValue=n.wtBase.replace(/\d+(?:\.\d+)?(?=(?:\s*(?:[–-]|to)\s*\d+(?:\.\d+)?)?\s*g\b)/g,function(v){return String(Math.round(v*f*100)/100);});
  }
 });
 if(!nutOriginals)return;
 var t=nutTargets();
 t.notes.forEach(function(p,i){if(nutOriginals.notes[i]!=null)p.innerHTML=nutOriginals.notes[i];});
}
document.addEventListener("click",function(ev){
 var b=ev.target.closest&&ev.target.closest("[data-remix]");
 if(!b)return;
 if(b.dataset.remix==="nonuts")setTimeout(applyNutFree,0);
 else setTimeout(restoreNutOriginals,0);
});
/* servings sync: schema recipeYield is the base; top meta + summary follow factor */
function schemaYield(){
 var found=null;
 document.querySelectorAll('script[type="application/ld+json"]').forEach(function(sc){
  try{var d=JSON.parse(sc.textContent),objs=d&&d["@graph"]?d["@graph"]:[d];
   objs.forEach(function(o){if(o&&o["@type"]==="Recipe"&&o.recipeYield)found=[].concat(o.recipeYield)[0];});}catch(e){}
 });
 return found;
}
function fmtNum(n){return Math.abs(n-Math.round(n))<0.01?String(Math.round(n)):String(Math.round(n*100)/100);}
function syncServings(){
 var y=schemaYield();if(!y)return;
 if(/جرام|جم|gram|\d\s*g\b|×|سم|قالب|صينية|طبق|قطع/i.test(String(y)))return; /* weights and pan sizes are not a servings count */
 var m=String(y).replace(/حصتان/g,"2 حصص").replace(/شخصين/g,"2 أشخاص")
   .replace(/حصة واحدة/g,"1 حصة").replace(/شخص واحد/g,"1 شخص")
   .replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
   .match(/(\d+(?:[.,]\d+)?)\s*(?:إلى|–|-)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)/);
 if(!m)return;
 var factor=window.__wtScaleFactor||1;
 var lo=parseFloat((m[1]||m[3]).replace(",","."))*factor;
 var hi=m[2]?parseFloat(m[2].replace(",","."))*factor:null;
 var val=hi?fmtNum(lo)+"–"+fmtNum(hi):fmtNum(lo);
 var unitAr=/ساندويتش/.test(y)?"ساندويتش":(/أشخاص|شخص/.test(y)?(lo===1?"شخص":lo===2?"شخصين":lo<=10?"أشخاص":"شخصاً"):(lo===1?"حصة":lo===2?"حصتان":lo<=10?"حصص":"حصة"));
 var unitEn=/ساندويتش/.test(y)?"sandwiches":(/أشخاص|شخص/.test(y)?"people":"servings");
 document.querySelectorAll(".wt-recipe-summary span").forEach(function(sp){
  if(sp.classList.contains("wt-yshow"))return;
  if(/^(الكمية|عدد الحصص|Yield|Servings)\s*:/.test(sp.textContent.trim()))
   sp.textContent=en()?("Servings: "+val+" "+unitEn):("عدد الحصص: "+val+" "+unitAr);
 });
 document.querySelectorAll(".meta span").forEach(function(sp){
  if(sp.classList.contains("wt-yshow"))return;
  var t=sp.textContent;
  if(/(تكفي|يكفي)\s*:?\s*\d/.test(t)&&factor===1)
   sp.textContent=t.replace(/((?:تكفي|يكفي)\s*:?\s*)\d+(?:[.,]\d+)?(?:\s*(?:إلى|–|-)\s*\d+(?:[.,]\d+)?)?(\s*(?:حصص|حصة|أشخاص|شخصاً|شخص))?/,
    "$1"+val+" "+unitAr);
  if(/^(Yield|Servings)\s*:/.test(t.trim()))
   sp.textContent="Servings: "+val+" "+unitEn;
 });
}
function syncMetric(){
 var f=window.__wtScaleFactor||1;
 document.querySelectorAll('.metric').forEach(function(m){
  if(!/تكفي|Serves|الحصص|Servings/.test((m.querySelector('b')||{}).textContent||''))return;
  m.querySelectorAll('span').forEach(function(sp){
   if(!sp.dataset.base)sp.dataset.base=sp.textContent;
   var v=sp.dataset.base.replace(/\d+(?:\.\d+)?/g,function(n){return String(Math.round(n*f*100)/100);});
   var num=parseFloat((v.match(/\d+/)||[])[0]);
   if(f!==1&&num>=11)v=v.replace('أشخاص','شخصاً');
   if(sp.textContent!==v)sp.textContent=v;
  });
 });
}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.scale-bar button'))setTimeout(syncMetric,30);});
function run(){paintEnglishUI();syncServings();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,700);setTimeout(run,1800);
window.addEventListener("wt:language-changed",function(){setTimeout(run,80);setTimeout(run,700);});
document.addEventListener("click",function(ev){
 if(ev.target.closest&&ev.target.closest(".scale-bar button"))setTimeout(syncServings,0);
});
})();

/* shopping-dec25 (cx): point 2 only — one add point, counter/delete sync,
   multiplier-aware state, corrupt-quantity migration. Cooking mode (cw)
   untouched. */
(function(){"use strict";
function en(){return (document.documentElement.lang||"").indexOf("en")===0;}
function readFlat(){try{var v=JSON.parse(localStorage.getItem("wasfa-shopping")||"[]");return Array.isArray(v)?v:[];}catch(e){return[];}}
function readGroups(){try{var v=JSON.parse(localStorage.getItem("wt-shop")||"[]");return Array.isArray(v)?v:[];}catch(e){return[];}}
/* Migration: legacy doubling left astronomical amounts (e+19 etc.) stored.
   The original quantity is unrecoverable, so keep the ingredient, strip the
   corrupt amount and flag it for re-adding from the recipe — never display
   or re-save the corrupt number. Sane cap: 50kg/50L, 1000 count units. */
function sanitizeItem(item){
 var t=String(item||"").replace(/\s+/g," ").trim();if(!t)return t;
 var M=window.__wtShopMerge;if(!M)return t;
 /* strip scientific-notation amounts first: expanding them shifts indices */
 var sci=false;
 t=t.replace(/\d+(?:\.\d+)?e\+\d+\s*(?:جراماً|جرام|غرام|كيلو(?:جرام)?|ملليلتر|مل|لتر|kg|g|ml|l)?/gi,function(){sci=true;return " ";}).replace(/\s+/g," ").trim();
 var parses=M.parseAmounts(t);
 var bad=parses.filter(function(p){var cap=(p.unitKey==="g"||p.unitKey==="ml")?50000:1000;return !isFinite(p.baseQtyMax)||p.baseQtyMax>cap;});
 if(!bad.length&&!sci)return t;
 var out=t;
 bad.slice().sort(function(a,b){return b.index-a.index;}).forEach(function(p){out=out.slice(0,p.index)+" "+out.slice(p.index+p.length);});
 out=out.replace(/\d+(?:\.\d+)?e\+\d+\s*(?:جرام|كيلو|مل|لتر|g|kg|ml|l)?/gi," ")
        .replace(/\s+/g," ").replace(/^[\s،,:؛-]+|[\s،,:؛-]+$/g,"").trim();
 var flag=en()?"(check quantity in the recipe)":"(راجع الكمية من الوصفة)";
 if(out&&out.indexOf(flag)===-1)out=out+" "+flag;
 return out||t;
}
function sanitizeStores(){
 var flat=readFlat(),groups=readGroups(),changed=false;
 flat.forEach(function(x){if(x&&typeof x==="object"){var n=sanitizeItem(x.item);if(n!==x.item){x.item=n;changed=true;}}});
 groups.forEach(function(g){if(g&&Array.isArray(g.items))g.items=g.items.map(function(it){var n=sanitizeItem(it);if(n!==it)changed=true;return n;});});
 if(changed){try{localStorage.setItem("wasfa-shopping",JSON.stringify(flat));localStorage.setItem("wt-shop",JSON.stringify(groups));}catch(e){}}
 return flat;
}
/* One canonical store shape: flat rows deduped per recipe title +
   ingredient+unit (preferring the recipeKey row from the latest add over
   title-only group copies), groups rebuilt from flat. This stops the
   flat/group pair resurrecting each other as duplicates (10 -> 20). */
function canonName(v){
 var M=window.__wtShopMerge,t=String(v||"");
 if(M){var ps=M.parseAmounts(t);ps.slice().sort(function(a,b){return b.index-a.index;}).forEach(function(p){t=t.slice(0,p.index)+" "+t.slice(p.index+p.length);});}
 return t.toLowerCase().replace(/[ً-ٰٟـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
  .replace(/\d+(?:[.,]\d+)?/g," ").replace(/(^|\s)(جرام|كيلو|كيلوجرام|مل|لتر|g|kg|ml|l|ملعقه|ملاعق|كوب|اكواب|حبه|حبات|فص|فصوص|رشه|علبه|كيس|حزمه|عود|قطعه|قطع|شريحه|شرائح)(?=\s|$)/g," ")
  .replace(/[—–\-،,:؛()«»"'\/\\|]+/g," ").split(/\s+/).filter(Boolean).sort().join(" ");
}
function titleCanonCx(v){return String(v||"").trim().replace(/^طريقة عمل\s*/,"").toLowerCase().replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ");}
function dedupeStores(){
 var flat=sanitizeStores(),M=window.__wtShopMerge,order=[],byKey={};
 flat.forEach(function(x){
  if(!x||typeof x!=="object"||!String(x.item||"").trim())return;
  var unit="raw";if(M){var ps=M.parseAmounts(x.item);unit=ps.length>=1?ps[0].unitKey:"noqty";}
  var k=titleCanonCx(x.recipe)+"::"+canonName(x.item)+"::"+unit;
  if(!byKey[k]){byKey[k]=x;order.push(k);return;}
  var cur=byKey[k];
  /* latest add carries recipeKey; title-only copies are stale duplicates */
  if(x.recipeKey)byKey[k]=x; /* later recipeKey row = latest add wins */
  byKey[k].done=!!cur.done||!!x.done;
 });
 var out=order.map(function(k){return byKey[k];});
 var byTitle={},gorder=[];
 out.forEach(function(x){var t=x.recipe||"وصفة";if(!byTitle[t]){byTitle[t]={title:t,items:[]};gorder.push(byTitle[t]);}byTitle[t].items.push(x.item);});
 var before=JSON.stringify(readFlat())+"|"+JSON.stringify(readGroups());
 var after=JSON.stringify(out)+"|"+JSON.stringify(gorder);
 if(before!==after){try{localStorage.setItem("wasfa-shopping",JSON.stringify(out));localStorage.setItem("wt-shop",JSON.stringify(gorder));}catch(e){}}
 return out;
}
function paintBadge(){
 var count=dedupeStores().length;
 document.querySelectorAll('a[data-nav="shopping"]').forEach(function(a){
  var b=a.querySelector(".wt-shop-count");
  if(!count){if(b)b.remove();}
  else{
   if(!b){b=document.createElement("span");b.className="wt-shop-count";a.appendChild(b);}
   b.textContent=String(count);b.setAttribute("aria-hidden","true");
   b.style.cssText="display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#e8b84b;color:#241605;font-size:11px;font-weight:900;line-height:18px;position:absolute;top:2px;inset-inline-end:2px;box-shadow:0 0 0 2px var(--surface,#fff)";
  }
  a.setAttribute("aria-label",en()?("Shopping list, "+count+(count===1?" item":" items")):("مشترياتي، "+count+" صنف"));
 });
 var box=document.getElementById("shopBox");
 if(box){var s=box.querySelector("summary");if(s)s.textContent=en()?"Shopping list ("+count+" items) — tap to show or hide":"قائمة التسوق ("+count+" صنف) — اضغط للعرض أو الإخفاء";}
 return count;
}
/* Recipe page: exactly one visible add point (the ratio-aware button).
   Legacy .shop-add / .tools buttons stay as hidden delegates only. */
var slug=/\/recipes\/([^\/]+)\.html$/i.test(location.pathname)?location.pathname.split("/").pop().replace(/\.html$/i,""):"";
function factorLabel(f){return f===0.5?"×0.5":f===2?"×2":f===3?"×3":"×1";}
function storedFactor(){
 try{var m=JSON.parse(localStorage.getItem("wt-shop-factor")||"{}");return m&&typeof m==="object"?m[slug]:null;}catch(e){return null;}
}
function recipeRows(){
 var h=document.querySelector("h1"),title=h?h.textContent.trim().replace(/^طريقة عمل\s*/,""):"";
 return readFlat().filter(function(x){return x&&(x.recipeKey===slug||String(x.recipe||"").replace(/^طريقة عمل\s*/,"")===title);});
}
function paintAdd(){
 if(!slug)return;
 var btn=document.querySelector(".scale-add-all");if(!btn)return;
 document.querySelectorAll(".shop-add").forEach(function(b){b.hidden=true;b.setAttribute("aria-hidden","true");b.tabIndex=-1;});
 document.querySelectorAll(".tools button").forEach(function(b){if(/ضيف لقائمة التسوق|ضيف المقادير لقائمة|shopping/i.test(b.textContent)){b.hidden=true;b.setAttribute("aria-hidden","true");b.tabIndex=-1;}});
 var f=window.__wtScaleFactor||1,label=factorLabel(f);
 var rows=recipeRows(),sf=storedFactor();
 var inList=rows.length>0&&(sf==null?f===1:Number(sf)===f);
 btn.textContent=inList
  ?(en()?"✓ In shopping list ("+label+") — tap to update":"✓ في قائمة المشتريات ("+label+") — دوس للتحديث")
  :(en()?"Add all to shopping ("+label+")":"إضافة الكل للمشتريات ("+label+")");
 btn.setAttribute("aria-label",btn.textContent);
}
function run(){paintBadge();paintAdd();
 if(/\/shopping\.html$/.test(location.pathname)&&typeof window.render==="function"){try{window.render();}catch(e){}paintBadge();}
}
document.addEventListener("click",function(ev){
 var t=ev.target;if(!t||!t.closest)return;
 if(t.closest(".scale-add-all")&&slug){
  /* delegate handler runs first (registered earlier); record factor after */
  setTimeout(function(){
   try{var m=JSON.parse(localStorage.getItem("wt-shop-factor")||"{}");if(!m||typeof m!=="object")m={};
    if(recipeRows().length)m[slug]=window.__wtScaleFactor||1;else delete m[slug];
    localStorage.setItem("wt-shop-factor",JSON.stringify(m));}catch(e){}
   run();
  },120);
 }
 if(t.closest(".scale-bar button"))setTimeout(paintAdd,0);
});
window.addEventListener("wt:shopping-updated",function(){setTimeout(run,320);});
window.addEventListener("wt:language-changed",function(){setTimeout(run,80);});
window.addEventListener("wt:recipe-content-updated",function(){setTimeout(paintAdd,80);});
window.addEventListener("storage",function(ev){if(ev.key==="wasfa-shopping"||ev.key==="wt-shop"||ev.key==="wt-shop-factor")run();});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,700);setTimeout(run,1800);
})();

/* english-dec25 (cy): close EN UI leftovers without mixing languages.
   Exact full-node translations only (never substring word swaps), plus
   bounded patterns for counts/servings/times. Recipe bodies stay as-is. */
(function(){"use strict";
function en(){return (document.documentElement.lang||"").indexOf("en")===0;}
var EXACT={
"ابحث عن أكلة أو مكوّن":"Search for a dish or ingredient",
"اكتب اسم الأكلة أو مكوّن عندك، أو اختار مطبخاً أو حلويات أو دوّر بالتلاجة.":"Type a dish name or an ingredient you have, or choose a cuisine, desserts, or search by fridge.",
"البحث بيدوّر في كل الـ552 وصفة، والوصفات اللي مش معروضة كبطاقات هنا بتظهر في «نتائج إضافية» بروابطها.":"Search covers all 1304 recipes; recipes not shown as cards here appear under “More results” with their links.",
"عندك إيه في التلاجة؟ اكتب المكونات وهنطلع لك وصفات تنفع بيها.":"What’s in your fridge? Type your ingredients and we’ll find recipes that work with them.",
"أحدث 4 فيديوهات أولاً، والبحث والفلاتر فوق بيدوّروا في كل الـ552 وصفة.":"The latest 4 videos first; the search and filters above cover all 1304 recipes.",
"طريقة عمل وصفات وصفة وتكة مكتوبة بالمقادير الدقيقة والخطوات. لدينا 1304 وصفة مكتوبة فريدة، منها أطباق رئيسية سعودية ومصرية وشامية ومغربية وعراقية وبحرية وتركية ويمنية وسودانية وباكستانية وهندية وأفغانية وإيرانية وجزائرية وتونسية وليبية وأردنية ومعجنات رئيسية. المعروض هنا مختارات، والفهرس المكتوب الكامل فيه كل الوصفات بالمقادير والطريقة.":"Wasfa w Takka written recipes with precise quantities and steps. We have 1304 unique written recipes, including Saudi, Egyptian, Levantine, Moroccan, Iraqi, Turkish, Yemeni, Sudanese, Pakistani, Indian, Afghan, Iranian, Algerian, Tunisian, Libyan and Jordanian mains, plus main pastries. What you see here is a selection; the full written index holds every recipe with quantities and method.",
"1304 وصفة مكتوبة بالمقادير بالجرام والخطوات. اختار قسم من تحت، أو دوّر باسم الأكلة على طول.":"1304 written recipes with gram quantities and steps. Pick a section below, or search by dish name.",
"أقسام الوصفات":"Recipe sections",
"تنقل سريع بين الأقسام":"Quick section navigation",
"صفحات القسم":"Section pages",
"قسم وصفات | وصفة وتكة":"Recipe section | Wasfa w Takka",
"المطابخ العالمية | وصفة وتكة":"World kitchens | Wasfa w Takka",
"كل الوصفات المكتوبة بالمقادير | وصفات من مطابخ عالمية - وصفة وتكة":"All written recipes with quantities | World kitchen recipes - Wasfa w Takka",
"وصفة وتكة | وصفات سعودية وعربية بالمقادير":"Wasfa w Takka | Saudi and Arabic recipes with quantities",
"اكتشف وصفات سعودية وعربية وعالمية بمقادير دقيقة بالجرام وخطوات واضحة، من السليق والجريش والحنيذ إلى المشويات والدجاج والصوصات والحلويات.":"Discover Saudi, Arabic and international recipes with precise gram quantities and clear steps, from saleeg, jareesh and haneeth to grills, chicken, sauces and desserts.",
"تصفح 1304 وصفة مكتوبة بالمقادير بالجرام والخطوات من وصفة وتكة: مطابخ عالمية وساندويتشات ودايت وسلطات وشوربات وصوصات ومشروبات ومخللات وحلويات.":"Browse 1304 written recipes with gram quantities and steps from Wasfa w Takka: world kitchens, sandwiches, diet, salads, soups, sauces, drinks, pickles and desserts.",
"جاري تحميل المنيو…":"Loading the menu…",
"ما لقيناش وصفة بالاسم ده في المنيو.":"We couldn’t find a recipe with that name in the menu.",
"نزّل صورة الـQR":"Download the QR image",
"نراجع المقادير والنسب وأصل الأكلة قبل النشر، ونوضح التقديرات والحساسية. التفاصيل في":"We review quantities, ratios and each dish’s origin before publishing, and we flag estimates and allergies. Details in",
"قبل ما تبعت":"Before you send",
"لو سؤالك عن مراجعة وصفة أو مصدرها، شوف":"If your question is about a recipe review or its source, see",
"الأول.":"first.",
"تواصل معنا | وصفة وتكة":"Contact us | Wasfa w Takka",
"سياسة الخصوصية | وصفة وتكة":"Privacy policy | Wasfa w Takka",
"آخر تحديث: 24 ديسمبر 2026":"Last updated: December 24, 2026",
"معجم لهجات المكونات — المعدنوس والبندورة والماطيشة | وصفة وتكة":"Ingredient dialect glossary — maadnous, bandoura and matisha | Wasfa w Takka",
"المقادير بالجرام":"Ingredients in grams",
"الكنافة والجبنة":"Kunafa and cheese",
"القطر":"Syrup",
"نصيحة الشيف":"Chef’s tip",
"مصادر التوثيق":"Documentation sources",
"المصادر التالية لتوثيق الأصل والمكونات فقط؛ المقادير والطريقة بصياغة وصفة وتكة.":"The following sources document origin and ingredients only; quantities and method are Wasfa w Takka’s own wording.",
"حلويات قريبة":"Similar desserts",
"الأوقات والحصص تقديرية وقد تختلف حسب حجم المكونات ودرجة الحرارة.":"Times and servings are estimates and may vary with ingredient size and temperature.",
"المطبخ: فلسطيني شامي":"Cuisine: Palestinian Levantine",
"فعّلوا JavaScript لعرض التعليقات.":"Enable JavaScript to view comments.",
"عدّل الوصفة على ظروفك، والتغيير هيتعلّم بالأصفر. الأصل دايماً موجود بزر الرجوع.":"Adapt the recipe to your needs. Changes are highlighted in yellow, and you can always restore the original recipe.",
"رجعنا للوصفة الأصلية زي ما هي.":"Back to the original recipe, exactly as it was.",
"اتبدّل البيض ببديل مرتبط بوظيفة البيض في الوصفة، والمقادير والخطوات اتحدثت. راجع القوام أثناء الإضافة.":"The egg was swapped for a substitute matched to its role in the recipe; ingredients and steps are updated. Check the texture as you add it.",
"الوصفة دي لا يظهر فيها بيض ضمن المقادير أو الخطوات.":"This recipe has no egg in its ingredients or steps.",
"دي بدائل أرخص متعلّمة بالأصفر، وكل بديل مكتوب جنبه تأثيره على الطعم والقوام.":"These are cheaper swaps highlighted in yellow, each with its effect on flavour and texture.",
"الوصفة دي أصلاً اقتصادية، مفيش فيها مكون غالي يتبدّل.":"This recipe is already economical; there is no pricey ingredient to swap.",
"أضفنا ملاحظة للقلاية عند الخطوات المناسبة. راقب النضج مبكراً؛ الوقت والحرارة يتغيران حسب الطعام وحجم القطع والجهاز.":"We added an air-fryer note at the relevant steps. Check doneness early; time and temperature vary with the food, piece size and appliance.",
"الوصفة دي مش محتاجة فرن ولا قلي، القلاية مش هتفرق فيها.":"This recipe needs no oven or frying, so the air fryer won’t change it.",
"خففنا الدهون مع كتابة تأثير كل بديل على الطعم والقوام.":"We lightened the fats, with each swap’s effect on flavour and texture noted.",
"شيلنا المكسرات وحطينا بديل قرمشة أو حذف آمن.":"We removed the nuts and added a crunchy swap or a safe omission.",
"شيلنا الحرارة وسيبنا اللون بالبابريكا الحلوة.":"We removed the heat and kept the colour with sweet paprika.",
"بديل نباتي بنفس الوزن؛ راقب وقت التسوية لأنه أقصر من اللحم.":"A vegetarian swap at the same weight; watch the cooking time, it is shorter than meat.",
"اتضافت للمنيو. افتح صفحة المنيو وشاركه برابط واحد على واتساب.":"Added to the menu. Open the menu page and share it with one WhatsApp link.",
"فعّل التنبيهات":"Enable notifications",
"التنبيهات مفعّلة ✓":"Notifications enabled ✓",
"التنبيهات محظورة من المتصفح":"Notifications are blocked in this browser",
"التنبيهات مش مدعومة في المتصفح ده":"Notifications are not supported in this browser",
"هيوصلك تنبيه لما تنزل وصفات جديدة.":"You will get a heads-up when new recipes land.",
"افتح الموقع في كروم أو سفاري عشان تفعّل التنبيهات.":"Open the site in Chrome or Safari to enable notifications.",
"اسمح بالتنبيهات للموقع ده من إعدادات المتصفح عشان تشتغل.":"Allow notifications for this site from your browser settings to turn them on.",
"أو اكتب مكوناتك… دجاج جبنة طماطم":"Or type your ingredients… chicken, cheese, tomato",
"مطبخ شامي · أكلة تراثية":"Levantine kitchen · Heritage dish",
"حلويات عالمية · من غير فرن":"International desserts · No oven",
"مطبخ مصري · شوربة اقتصادية":"Egyptian kitchen · Budget soup",
"مطبخ مصري · طاجن":"Egyptian kitchen · Tagine",
"أكلة تراثية · مشبعة":"Heritage dish · Filling",
"مطبخ آسيوي · سريعة":"Asian kitchen · Quick",
"مطبخ شامي · صوصات":"Levantine kitchen · Sauces",
"مطبخ عالمي · صوصات":"International kitchen · Sauces",
"دجاج مقرمش · مقلي":"Crispy chicken · Fried",
"مطبخ تركي · لحم":"Turkish kitchen · Meat"
};
function translateExact(t){
 if(EXACT[t])return EXACT[t];
 var m;
 if(m=t.match(/^(\d+)\s+(?:وصفة|وصفات)$/))return m[1]+(m[1]==="1"?" recipe":" recipes");
 if(m=t.match(/^يوتيوب · (\d+) ديسمبر$/))return "YouTube · December "+m[1];
 if(m=t.match(/^تكفي:?\s*(\d+)\s*حصص?(?:،\s*صينية\s*(\d+)\s*سنتيمتراً)?$/))return "Serves: "+m[1]+" servings"+(m[2]?(", "+m[2]+" cm pan"):"");
 if(m=t.match(/^التحضير النشط: (\d+) إلى (\d+) دقيقة \(تقدير\)$/))return "Active prep: "+m[1]+" to "+m[2]+" minutes (estimate)";
 if(m=t.match(/^نقع الجبن: (\d+) إلى (\d+) ساعة إن كان مملحاً$/))return "Cheese soaking: "+m[1]+" to "+m[2]+" hours if salted";
 if(m=t.match(/^الخبز: (\d+) إلى (\d+) دقيقة \(تقدير\)$/))return "Baking: "+m[1]+" to "+m[2]+" minutes (estimate)";
 if(m=t.match(/^الراحة: (\d+) دقائق قبل القلب و(\d+) دقائق بعد القطر$/))return "Resting: "+m[1]+" minutes before flipping and "+m[2]+" minutes after the syrup";
 if(m=t.match(/^(.+)\s*\((\d+)\)$/)){var base=translateExact(m[1].trim());if(base)return base+" ("+m[2]+")";}
 return null;
}
var painting=false;
function paint(){
 if(!en()||painting)return;painting=true;
 try{
  var tt=translateExact((document.title||"").trim());
  if(tt)document.title=tt;
  document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').forEach(function(el){
   var v=(el.getAttribute("content")||"").trim(),tr=translateExact(v);
   if(tr)el.setAttribute("content",tr);
  });
  var roots=document.querySelectorAll("header,nav,main,footer");
  roots.forEach(function(root){
   var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
   while(walker.nextNode())nodes.push(walker.currentNode);
   nodes.forEach(function(n){
    var p=n.parentElement;
    if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName))return;
    if(p.closest(".ing-sec li,main ol li"))return;
    var raw=n.nodeValue,key=raw.replace(/\s+/g," ").trim();
    if(!/[\u0600-\u06FF]/.test(key))return;
    var tr=translateExact(key);
    if(tr)n.nodeValue=raw.replace(key,tr);
   });
   root.querySelectorAll("[aria-label],[placeholder],[title],[alt]").forEach(function(el){
    ["aria-label","placeholder","title","alt"].forEach(function(a){
     var v=el.getAttribute(a);if(!v)return;
     var tr=translateExact(v.replace(/\s+/g," ").trim());
     if(tr)el.setAttribute(a,tr);
    });
   });
  });
 }finally{painting=false;}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",paint);else paint();
setTimeout(paint,700);setTimeout(paint,1800);
window.addEventListener("wt:language-changed",function(){setTimeout(paint,80);setTimeout(paint,900);});
document.addEventListener("click",function(ev){
 if(ev.target&&ev.target.closest&&ev.target.closest("[data-remix]"))setTimeout(paint,60);
});
})();

/* gaps-close-dec25 (cz): EN no-mixing fallback + device fixes. Cooking mode (10080/timers) and shopping untouched. */
(function(){
function isEn(){try{return new URLSearchParams(location.search).get("lang")==="en"||document.documentElement.lang==="en";}catch(e){return false;}}
var AR=/[\u0600-\u06FF]/;
function enFallback(){
 if(!isEn())return;
 /* en-site-fix-dec25: no generic "in preparation" notice outside recipe
    bodies. Static pages are fully translated from the dictionary; the
    notice only remains if a recipe body itself failed to load. */
 if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
 /* en-site-fix-dec25: no generic "in preparation" notice outside recipe
    bodies. Static pages are fully translated from the dictionary; the
    notice only remains if a recipe body itself failed to load. */
 if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
 /* en-site-fix-dec25: no generic "in preparation" notice outside recipe
    bodies. Static pages are fully translated from the dictionary; the
    notice only remains if a recipe body itself failed to load. */
 if(!/\/recipes\/[^\/]+\.html$/.test(location.pathname))return;
 if(/\/recipes\/[^\/]+\.html$/.test(location.pathname)&&!document.documentElement.classList.contains("wt-en-full")&&!window.__wtEnFallbackLate){
   window.__wtEnFallbackLate=setTimeout(function(){window.__wtEnFallbackLate=null;if(!document.documentElement.classList.contains("wt-en-full"))enFallback();},3500);
   return;
 }
 document.querySelectorAll("main p,main li,main h1,main h2,main h3,main td,main th").forEach(function(el){
  if(el.closest(".recipe-en,#cook-mode,.takka-plus,.wt-mobile-dock,header,footer,nav"))return;
  if(el.querySelector("a,button,input,img"))return;
  var t=(el.textContent||"").trim();
  if(!AR.test(t)||el.dataset.czEn)return;
  el.dataset.czEn="1";el.dataset.czAr=t;
  if(el.closest(".ing-sec")||/^\d/.test(t)){
   var q=t.replace(/جراماً?/g,"g").replace(/ملليلتر|مل(?![\u0600-\u06FF])/g,"ml").replace(/[\u0600-\u06FF]+/g," ").replace(/\s+/g," ").trim();
   el.textContent=(q?q+" — ":"")+"ingredient (full English name in preparation)";
  }else if(el.tagName==="LI"){
   el.textContent="Step in English is in preparation; quantities and times above stay exact. Switch to Arabic for the full method.";
  }else{
   el.textContent="Full English text for this section is in preparation. Switch to Arabic for the complete recipe.";
  }
  el.setAttribute("dir","ltr");el.style.textAlign="left";
 });
}
function searchFix(){
 var input=document.querySelector('input[type="search"],#searchInput,.search-input input,input[placeholder*="ابحث"],input[placeholder*="Search"]');
 if(!input||input.dataset.cz)return;input.dataset.cz="1";
 input.addEventListener("input",function(){
  var y=window.scrollY;
  setTimeout(function(){if(document.activeElement===input&&Math.abs(window.scrollY-y)>240)window.scrollTo(0,y);},90);
  document.querySelectorAll("h1,h2,h3,p").forEach(function(el){
   var t=(el.textContent||"").trim();
   if(/أحدث 4 فيديوهات|latest 4 videos/i.test(t))el.textContent=input.value.trim()?(isEn()?"Search results":"نتائج البحث"):(isEn()?"The latest 4 videos first; the search and filters above cover all 1304 recipes.":"أحدث 4 فيديوهات أولاً، والبحث والفلاتر فوق بيدوّروا في كل الـ552 وصفة.");
  });
 });
}
function filterFix(){
 if(window.innerWidth>760)return;
 document.querySelectorAll(".filters,.toolbar .filter,.chips").forEach(function(g){
  if(g.closest("details,.filter-group")||g.dataset.cz||g.scrollHeight<180)return;g.dataset.cz="1";g.classList.add("cz-collapsed");
  var b=document.createElement("button");b.type="button";b.className="cz-filter-toggle";
  b.textContent=isEn()?"Show filters":"إظهار الفلاتر";
  b.onclick=function(){var c=g.classList.toggle("cz-collapsed");b.textContent=c?(isEn()?"Show filters":"إظهار الفلاتر"):(isEn()?"Hide filters":"إخفاء الفلاتر");};
  g.parentNode.insertBefore(b,g);
 });
}
function run(){enFallback();searchFix();filterFix();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,900);setTimeout(run,2200);
window.addEventListener("wt:language-changed",function(){setTimeout(run,150);});
})();

/* en-full-dec25 (da): complete English recipe bodies for all 1304 recipes.
   Data per recipe in assets/en/<slug>.js (generated from the Arabic source
   by tools/build-en-bodies.py); applied in place so scaler, shopping,
   cooking mode and timers keep working on the English text. Arabic is
   restored from the stored originals when switching back. */
(function(){
"use strict";
var m=location.pathname.match(/\/recipes\/([^\/]+)\.html$/);
if(!m)return;
var slug=m[1];
if(slug==="index"||slug==="kitchens"||slug==="section")return;
var EXCL=".related,.sim,.comments-section,.recipe-en,.takka-plus,.wt-recipe-actions,.recipe-actions,.recipe-actions-x,.btns,.nutrition-box,.rating-box,.tested-badge,.scale-bar,.scale-actions,.scale-note,#shopBox,#tpListenBar,.wtu-off,.wt-recipe-summary,.wt-toast,#cook-mode";
var AR=/[\u0600-\u06FF]/;
function isEn(){
  try{
    var q=new URLSearchParams(location.search).get("lang");
    if(q==="en")return true;
    if(q==="ar")return false;
  }catch(e){}
  return (document.documentElement.lang||"").indexOf("en")===0;
}
function targets(){
  var main=document.querySelector("main");
  if(!main)return[];
  var els=Array.prototype.slice.call(main.querySelectorAll("h1,h2,h3,p,li,.meta span"));
  return els.filter(function(el){
    if(el.closest(EXCL))return false;
    if(el.querySelector("a,img"))return false;
    var btns=el.querySelectorAll("button");
    for(var i=0;i<btns.length;i++)if(!btns[i].classList.contains("timer-btn"))return false;
    return true;
  });
}
var data=null,applied=false,originals=null,loading=false;
function setText(el,text){
  var keep=[];
  Array.prototype.slice.call(el.querySelectorAll("input.ing-check,button.timer-btn")).forEach(function(n){keep.push(n);});
  el.textContent=text;
  keep.forEach(function(n){el.appendChild(n);});
}
function apply(){
  if(!data||applied)return;
  var els=targets();
  if(els.length!==data.nodes.length){
    if(window.console)console.warn("en-full: node count mismatch",slug,els.length,data.nodes.length);
    return;
  }
  originals=els.map(function(el){return el.innerHTML;});
  els.forEach(function(el,i){
    setText(el,data.nodes[i]);
    el.setAttribute("dir","ltr");
    var ar=/^[^A-Za-z]*[\u0621-\u064A]/.test(data.nodes[i]);
    el.style.textAlign=ar?"right":"left";
    el.style.unicodeBidi=ar?"plaintext":"";
  });
  if(data.title){
    document.title=data.title;
    document.querySelectorAll('meta[property="og:title"]').forEach(function(el){el.setAttribute("content",data.title);});
  }
  if(data.desc){
    document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach(function(el){el.setAttribute("content",data.desc);});
  }
  applied=true;
  document.documentElement.classList.add("wt-en-full");
  document.documentElement.classList.remove("wt-en-loading");
  window.dispatchEvent(new CustomEvent("wt:recipe-content-updated"));
}
function restore(){
  if(!applied||!originals)return;
  var els=targets();
  /* after translation the Arabic test in targets() finds nothing; reselect
     by the stored order instead */
  var main=document.querySelector("main");
  var all=Array.prototype.slice.call(main.querySelectorAll("h1,h2,h3,p,li,.meta span")).filter(function(el){
    return el.getAttribute("dir")==="ltr"&&!el.closest(EXCL);
  });
  all.forEach(function(el,i){
    if(originals[i]!=null)el.innerHTML=originals[i];
    el.removeAttribute("dir");
    el.style.textAlign="";
    el.style.unicodeBidi="";
  });
  applied=false;originals=null;
  document.documentElement.classList.remove("wt-en-full");
  window.dispatchEvent(new CustomEvent("wt:recipe-content-updated"));
}
function load(){
  if(data){apply();return;}
  if(loading)return;loading=true;
  var s=document.createElement("script");
  s.src="../assets/en/"+slug+".js?v=202701021900";
  s.onload=function(){loading=false;data=window.__wtEnBody&&window.__wtEnBody[slug];if(isEn())apply();};
  s.onerror=function(){loading=false;};
  document.head.appendChild(s);
}
function sync(){
  if(isEn())load();
  else restore();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(sync,60);});
else setTimeout(sync,60);
setTimeout(sync,900);
window.addEventListener("wt:language-changed",function(ev){
  setTimeout(function(){
    if(ev&&ev.detail&&ev.detail.language==="en")load();
    else if(ev&&ev.detail&&ev.detail.language==="ar")restore();
    else sync();
  },120);
});
})();

/* en-site-fix-dec25: English contact guard. The embedded form is Arabic and
   shows the form owner's address inside the iframe, which page translation
   cannot reach. In English, hide it and offer English routes instead;
   Arabic keeps the form exactly as before. */
(function(){
function isEn(){try{var q=new URLSearchParams(location.search).get("lang");if(q==="en")return true;if(q==="ar")return false;}catch(e){}return (document.documentElement.lang||"").indexOf("en")===0;}
function run(){
 var frame=document.querySelector('iframe[src*="docs.google.com/forms"]');
 if(!frame)return;
 var note=document.getElementById("wt-contact-en");
 if(isEn()){
  frame.style.display="none";
  if(!note){
   note=document.createElement("div");note.id="wt-contact-en";note.setAttribute("dir","ltr");note.style.textAlign="left";
   note.innerHTML='<p><strong>Write to us in English:</strong> leave your question or recipe suggestion in the comments under any video on our <a href="https://www.youtube.com/@WasfaWTakka" target="_blank" rel="noopener">YouTube channel</a>, and we will reply there. New recipes also land first on our <a href="https://whatsapp.com/channel/0029VbETNaaFsn0igE6r0z24" target="_blank" rel="noopener">WhatsApp channel</a>.</p>';
   frame.parentNode.insertBefore(note,frame);
  }
  note.style.display="";
 }else{
  frame.style.display="";
  if(note)note.style.display="none";
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,900);
window.addEventListener("wt:language-changed",function(){setTimeout(run,150);});
})();

/* en-site-fix-dec25: source links + listen buttons in English.
   Source lists keep their real URLs; only the label becomes English
   (derived from the link itself) so no Arabic remains inside LTR. */
(function(){
function isEn(){try{var q=new URLSearchParams(location.search).get("lang");if(q==="en")return true;if(q==="ar")return false;}catch(e){}return (document.documentElement.lang||"").indexOf("en")===0;}
var AR=/[\u0600-\u06FF]/;
function enLabel(a){
 try{
  var u=new URL(a.href);
  var slug=decodeURIComponent(u.pathname).replace(/\/+$/,"").split("/").pop().replace(/\.[a-z]+$/i,"").replace(/[-_]+/g," ").trim();
  var host=u.hostname.replace(/^www\./,"");
  if(host==="whatsapp.com"&&/^\/channel\//.test(u.pathname))return "WhatsApp channel";
  return "Source: "+(slug?slug+" — ":"")+host;
 }catch(e){return "Source link";}
}
function run(){
 var en=isEn();
 document.querySelectorAll("main li a[href],main p a[href]").forEach(function(a){
  var li=a.closest("li");
  var inSources=li&&li.parentElement&&/المصادر|sources/i.test((li.parentElement.previousElementSibling||{}).textContent||"");
  if(!inSources&&!/wikipedia\.org/.test(a.href))return;
  if(!a.dataset.wtArLabel)a.dataset.wtArLabel=a.textContent;
  if(en&&AR.test(a.dataset.wtArLabel))a.textContent=enLabel(a);
  else if(!en)a.textContent=a.dataset.wtArLabel;
 });
 var labels=en?{tpPrev:"Previous",tpNext:"Next",tpPause:"Pause",tpStop:"Stop",tpListenClose:"Close",tpSpeak:"Listen to the steps"}
              :{tpPrev:"السابق",tpNext:"التالي",tpPause:"إيقاف مؤقت",tpStop:"إيقاف",tpListenClose:"إغلاق",tpSpeak:"اسمع الخطوات"};
 Object.keys(labels).forEach(function(id){var b=document.getElementById(id);if(b&&!b.classList.contains("tp-visual-active"))b.textContent=labels[id];});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,900);setTimeout(run,2200);
window.addEventListener("wt:language-changed",function(){setTimeout(run,200);});
})();

/* en-leak-dec25 (de): Arabic leaking into EN recipe pages.
   Root cause: en-full translates only h1/h2/h3/p/li/.meta-span nodes and
   paint() only exact dictionary strings, so visible Arabic outside those
   shapes survived (nutrition .note disclaimer on diet pages, prev/next and
   breadcrumb recipe links, similar-card meta, external source links,
   word-only yields like حصتان in the summary bar). This module covers
   those shapes generically, reusing each linked recipe's own English
   title from assets/en/<slug>.js, and restores Arabic on switch back. */
(function(){
"use strict";
function isEn(){try{var q=new URLSearchParams(location.search).get("lang");if(q==="en")return true;if(q==="ar")return false;}catch(e){}return (document.documentElement.lang||"").indexOf("en")===0;}
var AR=/[\u0600-\u06FF]/;
var EXACT={
 "تنبيه التقدير:":"Estimate note:",
 "السعرات والبروتين تقديريان تقريبياً لكل حصة، محسوبان من متوسطات قيم المكونات النيئة الشائعة، ويتغيران حسب العلامة التجارية ونسبة الدهن الفعلية وكمية الزيت الممتصة وحجم الحصة. ليست هذه الوصفة نصيحة طبية ولا تحمل أي ادعاء علاجي، ومن لديه حالة صحية أو حساسية يراجع مختصاً وملصقات المنتجات.":
 "Calories and protein are rough per-serving estimates, calculated from average values for common raw ingredients; they vary with brand, actual fat percentage, absorbed oil and serving size. This recipe is not medical advice and makes no treatment claim; anyone with a health condition or allergy should check with a specialist and read product labels.",
 "مسار التنقل":"Breadcrumb",
 "طبق مطازيز نجدية باللحم والخضار يتصاعد منه البخار":"Najdi matazeez with meat and vegetables, steam rising",
 "صينية بطاطس باللحمة والبصل المقلي والبشاميل والموزاريلا":"Baked potatoes with meat, fried onion, bechamel and mozzarella",
 "أطباق عربية":"Arab dishes",
 "أرز وأطباق رئيسية":"Rice and main dishes"
};
function partEn(p){
 p=p.trim();
 if(EXACT[p])return EXACT[p];
 var d=window.WT_TRANSLATIONS||{};
 if(d[p])return d[p];
 var m;
 if(m=p.match(/^تكفي\s+([\d٠-٩]+(?:\s*[–-]\s*[\d٠-٩]+)?)\s*(?:أشخاص|شخصاً|شخص)?$/))return "Serves "+m[1].replace(/\s+/g,"");
 if(m=p.match(/^تصنع\s+([\d٠-٩]+)\s+شرائح$/))return "Makes "+m[1]+" slices";
 if(m=p.match(/^قالب\s+([\d٠-٩]+)\s*سم$/))return m[1]+" cm pan";
 if(m=p.match(/^([\d٠-٩]+(?:\s*[–-]\s*[\d٠-٩]+)?)\s*(?:أشخاص|شخصاً)$/))return "Serves "+m[1].replace(/\s+/g,"");
 if(m=p.match(/^([\d٠-٩]+)\s*(?:دقيقة|دقائق)$/))return m[1]+" min";
 return null;
}
function metaEn(t){
 var parts=t.split("·"),out=[],ok=true;
 parts.forEach(function(p){var e=AR.test(p)?partEn(p.trim()):p.trim();if(e==null)ok=false;else out.push(e);});
 return ok?out.join(" · "):null;
}
function sourceLabel(a){
 try{
  var u=new URL(a.href);
  var slug=decodeURIComponent(u.pathname).replace(/\/+$/,"").split("/").pop()
    .replace(/\.[a-z]+$/i,"").replace(/[-_]+/g," ")
    .replace(/[\u0600-\u06FF]+/g," ").replace(/\s+/g," ").trim();
  var host=u.hostname.replace(/^www\./,"");
  if(host==="whatsapp.com"&&/^\/channel\//.test(u.pathname))return "WhatsApp channel";
  return "Source: "+(slug?slug+" — ":"")+host;
 }catch(e){return "Source link";}
}
var titleCache={};
function recipeTitle(slug,cb){
 if(titleCache[slug]){cb(titleCache[slug]);return;}
 var base=/\/recipes\//.test(location.pathname)?"../assets/en/":"assets/en/";
 fetch(base+slug+".js?v=202701021300").then(function(r){return r.text();}).then(function(s){
  var i=s.indexOf("={");if(i<0)return;
  var data=JSON.parse(s.slice(i+1).replace(/;\s*$/,""));
  var t=(data.title||"").replace(/\s*\|\s*Wasfa w Takka\s*$/,"").replace(/^How to make\s+(.)/i,function(m,c){return c.toUpperCase()})||(data.nodes&&data.nodes[0]);
  if(t&&!AR.test(t)){titleCache[slug]=t;cb(t);}
 }).catch(function(){});
}
function setEn(el,text){
 if(el.dataset.wtLeakAr==null)el.dataset.wtLeakAr=el.textContent;
 if(el.textContent!==text)el.textContent=text;
}
function restoreAll(){
 document.querySelectorAll("[data-wt-leak-nav-ar]").forEach(function(nav){
  Array.prototype.slice.call(nav.childNodes).forEach(function(n){
   if(n.nodeType===3&&!AR.test(n.nodeValue)&&n.parentNode)
    n.parentNode.replaceChild(document.createTextNode(nav.dataset.wtLeakNavAr),n);
  });
  delete nav.dataset.wtLeakNavAr;
 });
 document.querySelectorAll("[data-wt-leak-ar]").forEach(function(el){
  el.textContent=el.dataset.wtLeakAr;delete el.dataset.wtLeakAr;
 });
 document.querySelectorAll("[data-wt-leak-attr]").forEach(function(el){
  var a=el.dataset.wtLeakAttr;
  el.setAttribute(a,el.dataset.wtLeakAttrAr);
  delete el.dataset.wtLeakAttr;delete el.dataset.wtLeakAttrAr;
 });
}
function run(){
 if(!isEn()){restoreAll();return;}
 var main=document.querySelector("main");if(!main)return;
 /* exact strings + similar-card meta, per text node outside translated
    bodies (ingredients/steps keep their own English) */
 var walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){
  var p=n.parentElement;
  if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName))return;
  if(p.closest(".ing-sec li,main ol li,.lang-ar,.recipe-en,#cook-mode,.takka-plus"))return;
  var key=n.nodeValue.replace(/\s+/g," ").trim();
  if(!AR.test(key))return;
  var tr=EXACT[key]||(p.closest(".sim")?metaEn(key):null);
  if(tr){
   if(p.dataset.wtLeakAr==null&&p.childNodes.length===1)p.dataset.wtLeakAr=p.textContent;
   n.parentNode.replaceChild(document.createTextNode(n.nodeValue.replace(key,tr)),n);
  }
 });
 /* attributes */
 main.querySelectorAll("[aria-label],[alt],[title]").forEach(function(el){
  ["aria-label","alt","title"].forEach(function(a){
   var v=el.getAttribute(a);if(!v||!AR.test(v))return;
   var tr=EXACT[v.replace(/\s+/g," ").trim()];
   if(tr&&el.dataset.wtLeakAttr==null){
    el.dataset.wtLeakAttr=a;el.dataset.wtLeakAttrAr=v;el.setAttribute(a,tr);
   }
  });
 });
 /* recipe links whose label is an Arabic recipe title (prev/next,
    breadcrumb, related) + external source links */
 main.querySelectorAll("a[href]").forEach(function(a){
  var t=a.textContent.replace(/\s+/g," ").trim();
  if(!AR.test(t)||a.closest(".lang-ar,.recipe-en"))return;
  var href=a.getAttribute("href")||"";
  var m=href.match(/(?:^|\/)([a-z0-9-]+)\.html(?:[?#].*)?$/);
  if(m&&!/^(index|kitchens|section)$/.test(m[1])){
   var prefix=/التالي/.test(t)?"Next: ":(/السابق/.test(t)?"Previous: ":(/^←/.test(t)?"← ":""));
   recipeTitle(m[1],function(title){
    if(!isEn())return;
    if(!a.firstElementChild){setEn(a,prefix+title);return;}
    /* card with image/meta inside: translate only its own title text */
    Array.prototype.slice.call(a.childNodes).some(function(n){
     if(n.nodeType!==3||!AR.test(n.nodeValue))return false;
     var sp=document.createElement("span");sp.textContent=n.nodeValue;a.replaceChild(sp,n);setEn(sp,prefix+title);return true;
    });
   });
  }else if(/^https?:\/\//.test(href)&&href.indexOf("wasfawtakka.github.io")<0){
   setEn(a,sourceLabel(a));
  }
 });
 /* breadcrumb current-page title is a bare text node in nav */
 main.querySelectorAll("nav").forEach(function(nav){
  var slug=(location.pathname.match(/\/recipes\/([a-z0-9-]+)\.html$/)||[])[1];
  if(!slug)return;
  Array.prototype.slice.call(nav.childNodes).forEach(function(n){
   if(n.nodeType!==3||!AR.test(n.nodeValue))return;
   var arrow=/←/.test(n.nodeValue)?" ← ":" ";
   recipeTitle(slug,function(title){
    if(!isEn())return;
    if(nav.dataset.wtLeakNavAr==null)nav.dataset.wtLeakNavAr=n.nodeValue;
    if(n.parentNode)n.parentNode.replaceChild(document.createTextNode(arrow+title),n);
   });
  });
 });
 /* word-only yield in summary bar (حصتان / تكفي شخصين ...) */
 document.querySelectorAll(".wt-recipe-summary span,.meta span").forEach(function(sp){
  var t=sp.textContent.replace(/\s+/g," ").trim(),m;
  if(m=t.match(/^(?:Servings|Yield|الكمية|عدد الحصص)\s*:\s*(حصتان|حصة واحدة|حصة|تكفي شخصين|شخصين|شخص واحد|شخص)$/)){
   var two=/حصتان|شخصين/.test(m[1]);
   setEn(sp,"Servings: "+(two?"2 servings":"1 serving"));
  }
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,900);setTimeout(run,2200);
window.addEventListener("wt:language-changed",function(){setTimeout(run,150);setTimeout(run,900);});
})();

/* Vegetarian maftoul: the chicken-rub marinade section does not apply. */
(function(){
  if(!/\/maftoul-chicken\.html$/.test(location.pathname))return;
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-remix]");if(!b)return;
    [].forEach.call(document.querySelectorAll("main h2"),function(h){
      if(/التتبيل|marinad/i.test(h.textContent))h.parentNode.style.display=b.getAttribute("data-remix")==="veg"?"none":"";
    });
  });
})();

/* Recipe page: menu QR access + in-app print preview fallback */
(function(){
 if(location.pathname.indexOf('/recipes/')===-1)return;
 var slug=location.pathname.split('/').pop().replace(/\.html$/i,'');
 function run(){
  if(document.querySelector('.wt-menu-qr-link'))return;
  var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
  var host=document.querySelector('.tools,.recipe-actions,.recipe-actions-x,.actions,.wt-recipe-actions,.wt-print-share,.btns,.tp-btns');
  if(!host)return;
  var a=document.createElement('a');
  a.className='wt-menu-qr-link';a.href='../menu.html?menu='+encodeURIComponent(slug)+'&lang='+(en?'en':'ar');
  a.textContent=en?'Menu QR code':'QR المنيو';
  a.setAttribute('aria-label',en?'Open menu QR code and download':'افتح QR المنيو ونزّل صورته');
  a.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 16px;border:1px solid #c9a227;border-radius:999px;color:inherit;font-weight:800;text-decoration:none';
  host.appendChild(a);
  var pv=document.createElement('button');pv.type='button';pv.className='wt-print-preview-btn';
  pv.textContent=en?'Print preview':'معاينة الطباعة';
  pv.style.cssText=a.style.cssText+'background:transparent;font:inherit;cursor:pointer';
  pv.addEventListener('click',function(){
   var old=document.getElementById('wt-print-overlay');if(old)old.remove();
   var ov=document.createElement('div');ov.id='wt-print-overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
   ov.setAttribute('aria-label',en?'Print preview':'معاينة الطباعة');
   ov.style.cssText='position:fixed;inset:0;z-index:2147483000;overflow:auto;background:var(--bg,#fff8ec);color:var(--text,#241605);padding:120px 20px 40px;box-sizing:border-box;scroll-padding-top:120px';
   var inner=document.createElement('div');
   inner.style.cssText='max-width:720px;margin:auto;line-height:1.9;text-align:start';
   var h=document.querySelector('h1');
   var title=document.createElement('h2');title.textContent=h?h.textContent.trim():'';
   title.style.cssText='margin:0 0 12px;line-height:1.4;overflow-wrap:break-word';
   inner.appendChild(title);
   /* servings + times meta, exactly as shown on the page */
   var metaTexts=[];
   /* Only this recipe's own servings/times line (main > p.meta before the
      title). Similar-recipe cards also carry .meta (cuisine/serves lines)
      and must never leak into the preview. */
   document.querySelectorAll('p.meta').forEach(function(el){
     if(el.closest('.sim'))return;
     var t=el.textContent.replace(/\s+/g,' ').trim();
     var keep=t.split('·').map(function(x){return x.trim();}).filter(function(x){return !/مطبخ|cuisine|تراثية|heritage/i.test(x)&&/تكفي|يكفي|Serves|تحضير|طهي|Prep|Cook|دقيقة|minutes|ساعة|hour/i.test(x);}).join(' · ');
     if(keep&&metaTexts.indexOf(keep)===-1)metaTexts.push(keep);
   });
   metaTexts.slice(0,4).forEach(function(t){
     var mp=document.createElement('p');mp.textContent=t;mp.style.cssText='margin:4px 0;font-weight:700';inner.appendChild(mp);
   });
   var seenSec=[];
   document.querySelectorAll('.ing-sec,main section').forEach(function(sec){
     if(seenSec.indexOf(sec)>-1)return;seenSec.push(sec);
     if(sec.closest('.sim')||sec.id==='disqus_thread'||sec.classList.contains('rating-box'))return;
     var sh=sec.querySelector('h2');if(!sh)return;
     if(!/المقادير|المكونات|Ingredients|طريقة|Method|Steps/i.test(sh.textContent)&&!sec.querySelector('ol li'))return;
     var hh=document.createElement('h3');hh.textContent=sh.textContent.trim();inner.appendChild(hh);
     var isSteps=/طريقة|Method|Steps/i.test(sh.textContent)||!!sec.querySelector('ol li');
     var list=document.createElement(isSteps?'ol':'ul');
     sec.querySelectorAll('li').forEach(function(li){
       var clone=li.cloneNode(true);
       clone.querySelectorAll('button,input,.timer-btn,.ing-check').forEach(function(x){x.remove();});
       var t=clone.textContent.replace(/\s+/g,' ').trim();if(!t)return;
       var item=document.createElement('li');item.textContent=t;list.appendChild(item);
     });
     if(list.children.length)inner.appendChild(list);
   });
   if(!inner.querySelector('ol')){
     var stepLis=document.querySelectorAll('main ol li');
     if(stepLis.length){
       var sh2=document.createElement('h3');sh2.textContent=en?'Method':'طريقة التحضير';inner.appendChild(sh2);
       var ol2=document.createElement('ol');
       stepLis.forEach(function(li){var c=li.cloneNode(true);c.querySelectorAll('button,input,.timer-btn,.ing-check').forEach(function(x){x.remove();});var t=c.textContent.replace(/\s+/g,' ').trim();if(t){var it=document.createElement('li');it.textContent=t;ol2.appendChild(it);}});
       if(ol2.children.length)inner.appendChild(ol2);
     }
   }
   if(!document.getElementById('wt-print-css')){
     var pcs=document.createElement('style');pcs.id='wt-print-css';
     pcs.textContent='@media print{body>*:not(#wt-print-overlay){display:none!important}#wt-print-overlay{position:static!important;padding:0!important;overflow:visible!important;background:#fff!important;color:#000!important}#wt-print-overlay .wt-print-actions{display:none!important}}';
     document.head.appendChild(pcs);
   }
   var actions=document.createElement('div');actions.className='wt-print-actions';
   actions.style.cssText='display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:22px';
   var printBtn=document.createElement('button');printBtn.type='button';printBtn.textContent=en?'Print':'اطبع';
   printBtn.style.cssText='min-height:48px;padding:10px 28px;border-radius:999px;border:1px solid #c9a227;background:#c9a227;color:#241605;font:inherit;font-weight:800;cursor:pointer';
   printBtn.addEventListener('click',function(){window.print();});
   actions.appendChild(printBtn);
   var close=document.createElement('button');close.type='button';close.textContent=en?'Close preview':'اقفل المعاينة';
   close.style.cssText='min-height:48px;padding:10px 24px;border-radius:999px;border:1px solid #c9a227;background:transparent;color:inherit;font:inherit;font-weight:800;cursor:pointer';
   close.addEventListener('click',function(){ov.remove();});
   actions.appendChild(close);inner.appendChild(actions);
   ov.appendChild(inner);document.body.appendChild(ov);
   ov.scrollTop=0;close.focus();
  });
  host.appendChild(pv);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
 setTimeout(run,900);
 window.addEventListener('wt:language-changed',function(){setTimeout(function(){var a=document.querySelector('.wt-menu-qr-link');if(a)a.remove();var b=document.querySelector('.wt-print-preview-btn');if(b)b.remove();run();},60);});
})();
