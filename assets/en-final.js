/* Last pass for English pages: labels, image text and share metadata that other scripts leave in Arabic. */
(function(){
var AR=/[\u0621-\u064A]/;
var TERMS={"المطبخ الفلسطيني":"Palestinian kitchen","المعجنات والمكرونة":"Pastries and pasta","شرق أوسطي":"Middle Eastern","سعودي":"Saudi","بيروفي":"Peruvian","استوائي":"Tropical","تركي":"Turkish","فيتنامي":"Vietnamese","وصفة وتكة":"Wasfa w Takka"};
function isEn(){return (document.documentElement.lang||"").indexOf("en")===0;}
function latin(s){return s&&!AR.test(s);}
function h1(){var h=document.querySelector("h1"),t=h?h.textContent.replace(/\s+/g," ").trim():"";return latin(t)?t:"";}
var saved=[];
function set(el,attr,val){if(!val||el.getAttribute(attr)===val)return;saved.push([el,attr,el.getAttribute(attr)]);el.setAttribute(attr,val);}
function run(){
  if(!isEn())return;
  var head=h1(),title=latin(document.title)?document.title:(head?head+" | Wasfa w Takka":"Wasfa w Takka");
  if(document.title!==title)document.title=title;
  var p=Array.prototype.slice.call(document.querySelectorAll("main p")).map(function(x){return x.textContent.replace(/\s+/g," ").trim();}).filter(function(t){return t.length>30&&latin(t);})[0];
  var desc=(p||(head?head+" — recipes with gram measurements from Wasfa w Takka.":"Recipes with gram measurements from Wasfa w Takka.")).slice(0,200);
  document.querySelectorAll("meta[content]").forEach(function(m){
    var k=m.getAttribute("property")||m.getAttribute("name")||"";
    if(!AR.test(m.content))return;
    if(/description/.test(k))set(m,"content",desc);
    else if(/site_name/.test(k))set(m,"content","Wasfa w Takka");
    else if(/title|image:alt/.test(k))set(m,"content",title);
  });
  document.querySelectorAll("img[alt]").forEach(function(img){
    if(!AR.test(img.alt))return;
    var box=img.closest("a,figure,article,.card"),n=box&&box.querySelector("h2,h3,h4,strong,b,figcaption");
    var t=n?n.textContent.trim():"";
    set(img,"alt",latin(t)?t:(head||"Recipe photo"));
  });
  document.querySelectorAll('[aria-label="الوضع الليلي"]').forEach(function(e){set(e,"aria-label","Dark mode");});
  document.querySelectorAll('[aria-label="اختيار الشيف اليوم"]').forEach(function(e){set(e,"aria-label","Chef's pick today");});
  document.querySelectorAll('[title="وصفة وتكة"]').forEach(function(e){set(e,"title","Wasfa w Takka");});
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
    var raw=n.nodeValue,t=raw.trim(),m=t.match(/^((?:Type|Cuisine): )?(.+)$/);
    if(m&&TERMS[m[2]]&&!n.parentNode.closest("script,style,.lang-ar,[data-ar-keep]")){saved.push([n,null,raw]);n.nodeValue=raw.replace(m[2],TERMS[m[2]]);}
    else if(t==="Wasfa"&&n.nextSibling){if(raw!=="Wasfa\u00a0")n.nodeValue="Wasfa\u00a0";}
  }
}
function restore(){saved.splice(0).reverse().forEach(function(s){if(s[1])s[0].setAttribute(s[1],s[2]);else s[0].nodeValue=s[2];});}
function sync(){isEn()?run():restore();}
[700,1800,3200].forEach(function(d){setTimeout(sync,d);});
window.addEventListener("wt:language-changed",function(){setTimeout(sync,200);setTimeout(sync,1200);});
window.addEventListener("wt:recipe-content-updated",function(){setTimeout(sync,100);});
})();

/* wt-keep-query: keep the typed search in the address, so coming back from a recipe shows the same results. */
(function(){
  function set(v){var u=new URL(location.href);if(v){u.searchParams.set('q',v);if(!/\/recipes\//.test(u.pathname))u.hash='search';}else u.searchParams.delete('q');history.replaceState(history.state,'',u);}
  document.addEventListener('input',function(e){if(e.target&&e.target.id==='q'&&(document.getElementById('res')||document.getElementById('hits')))set(e.target.value.trim());});
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#sclose'))set('');});
})();

/* 20270101: English names for video links (screen readers); Enter in home search jumps to the results */
(function(){
var N={"إنشيلاداس اللحم":"Beef Enchiladas","فتة الحمص":"Hummus Fatteh","الدجاج الكوري":"Korean Chicken","برجر كرسبي":"Crispy Burger","تشيز كيك الكراميل":"Caramel Cheesecake","إسكندر كباب":"Iskender Kebab","برجر دجاج مشوي":"Grilled Chicken Burger","تمبورا الجمبري":"Shrimp Tempura"};
function videos(){var en=document.documentElement.lang==="en";document.querySelectorAll('a[href*="youtube.com/shorts"]').forEach(function(a){var ar=a.dataset.wtName||a.getAttribute("title");if(!N[ar])return;a.dataset.wtName=ar;a.setAttribute("title",en?N[ar]:ar);a.setAttribute("aria-label",en?"Watch "+N[ar]+" on YouTube":"شاهد "+ar+" على يوتيوب")})}
videos();setTimeout(videos,1500);
new MutationObserver(videos).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key!=="Enter"||!t||t.id!=="q")return;e.preventDefault();t.blur();setTimeout(function(){var r=document.getElementById("res");if(r)window.scrollTo({top:r.getBoundingClientRect().top+window.scrollY-76,behavior:"smooth"})},250)},true);
})();
