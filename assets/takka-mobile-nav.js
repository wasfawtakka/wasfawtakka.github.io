/* Bilingual mobile navigation for Wasfa w Takka */
(function(){
  if(document.querySelector('.wt-mobile-dock'))return;
  var inRecipes=location.pathname.indexOf('/recipes/')!==-1;
  var isRecipeIndex=inRecipes&&(/\/recipes\/?$|\/recipes\/index\.html$/i).test(location.pathname);
  var root=window.__wtBase||(inRecipes?'../':(location.pathname.indexOf('/wasfa-takka-preview/')===0?'/wasfa-takka-preview/':'/'));
  var langQ=(function(){var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return '?lang='+q;return '';})();
  var searchTarget=isRecipeIndex?'#find':root+'home-new.html'+langQ+'#search';
  var dock=document.createElement('nav');
  dock.className='wt-mobile-dock';
  dock.style.setProperty('grid-template-columns','repeat(5,minmax(0,1fr))','important');
  dock.innerHTML=
    '<a href="'+root+'home-new.html'+langQ+'" data-nav="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span></span></a>'+
    '<a href="'+root+'recipes/'+langQ+'" data-nav="recipes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8"/></svg><span></span></a>'+
    '<a href="'+searchTarget+'" data-nav="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><span></span></a>'+
    '<a href="'+root+'home-new.html'+langQ+'#saved" data-nav="saved"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span></span></a>'+
    '<a href="'+root+'shopping.html'+langQ+'" data-nav="shopping"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14l1 17H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h8"/></svg><span></span></a>';
  document.body.appendChild(dock);
  function updateLanguage(){
    var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
    var labels=en?{home:'Home',recipes:'Recipes',search:'Search',saved:'Saved',shopping:'Shopping list'}:{home:'الرئيسية',recipes:'الوصفات',search:'بحث',saved:'المحفوظة',shopping:'مشترياتي'};
    dock.setAttribute('aria-label',en?'Quick navigation':'التنقل السريع');
    dock.querySelectorAll('[data-nav]').forEach(function(link){
      var key=link.getAttribute('data-nav');
      link.querySelector('span').textContent=labels[key];
      link.setAttribute('aria-label',labels[key]);
      var raw=link.getAttribute('href')||'';
      if(raw&&raw.charAt(0)!=='#'){
        try{var u=new URL(raw,location.href);if(u.origin!==location.origin)throw 0;if(en)u.searchParams.set('lang','en');else u.searchParams.delete('lang');link.setAttribute('href',u.pathname+u.search+u.hash);}catch(e){}
      }
    });
  }
  updateLanguage();
  if(window.MutationObserver){
    new MutationObserver(updateLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir','class']});
  }
  var links=dock.querySelectorAll('a');
  if(!inRecipes&&(location.pathname==='/'||location.pathname.endsWith('/')||location.pathname.endsWith('/index.html')))links[0].setAttribute('aria-current','page');
  else if(inRecipes&&(location.pathname.endsWith('/recipes/')||location.pathname.endsWith('/recipes/index.html')))links[1].setAttribute('aria-current','page');
  else if(/\/shopping\.html$/i.test(location.pathname))links[4].setAttribute('aria-current','page');
  links[2].addEventListener('click',function(e){
    if(searchTarget.charAt(0)==='#'){
      var box=document.getElementById('find')||document.getElementById('recipeSearch')||document.getElementById('searchInput')||document.getElementById('searchBox');
      if(box){e.preventDefault();box.scrollIntoView({behavior:'smooth',block:'center'});var input=box.matches('input')?box:box.querySelector('input');if(input)input.focus();}
    }
  });
})();

/* Sticky navbar, theme switcher (cream/espresso) & language slot — merged, dock above unchanged */
(function(){
  var html=document.documentElement;
  var inRecipes=location.pathname.indexOf('/recipes/')!==-1;
  var root=window.__wtBase||(inRecipes?'../':(location.pathname.indexOf('/wasfa-takka-preview/')===0?'/wasfa-takka-preview/':'/'));
  function savedTheme(){try{return localStorage.getItem('wt-theme')||'light';}catch(e){return 'light';}}
  function applyTheme(t){
    t=(t==='dark')?'dark':'light';
    if(html.getAttribute('data-theme')!==t)html.setAttribute('data-theme',t);
    try{localStorage.setItem('wt-theme',t);}catch(e){}
    var btn=document.getElementById('wtThemeBtn');
    if(btn){
      var en=(html.lang||'').toLowerCase().indexOf('en')===0;
      btn.querySelector('.wt-theme-icon').textContent=(t==='dark')?'☀️':'🌙';
      btn.querySelector('.wt-theme-label').textContent=(t==='dark')?(en?'Light':'النهاري'):(en?'Dark':'الليلي');
      btn.setAttribute('aria-label',en?'Switch color theme':'تبديل الوضع الليلي والنهاري');
      btn.setAttribute('aria-pressed',t==='dark'?'true':'false');
    }
  }
  applyTheme(savedTheme());
  if(document.body){
    document.body.classList.add(document.querySelector('header.hero')?'wt-home':'wt-subpage');
  }
  if(!document.getElementById('wtNavbar')&&document.body){
    var nav=document.createElement('nav');
    nav.className='wt-navbar';nav.id='wtNavbar';
    nav.innerHTML='<div class="wt-navbar-inner">'+
      '<a class="wt-nav-brand" href="'+root+'"><span>وصفة</span> <b>وتكة</b></a>'+
      '<div class="wt-nav-links">'+
      '<a href="'+root+'recipes/" data-nlink="recipes">كل الوصفات</a>'+
      '<a href="'+root+'saudi.html" data-nlink="saudi">المطبخ السعودي</a>'+
      '<a href="'+root+'grills.html" data-nlink="grills">المشويات</a>'+
      '<a href="'+root+'sauces.html" data-nlink="sauces">الصوصات</a>'+
      '<a href="'+root+'tools.html" data-nlink="tools">أدوات التكة</a></div>'+
      '<div class="wt-nav-actions">'+
      '<button type="button" class="wt-theme-btn" id="wtThemeBtn"><span class="wt-theme-icon" aria-hidden="true">🌙</span><span class="wt-theme-label">الليلي</span></button>'+
      '<div class="wt-nav-lang" id="wtNavLang"></div></div></div>';
    document.body.insertBefore(nav,document.body.firstChild);
    document.body.classList.add('wt-has-navbar');
    document.getElementById('wtThemeBtn').addEventListener('click',function(){
      applyTheme(html.getAttribute('data-theme')==='dark'?'light':'dark');
    });
    applyTheme(savedTheme());
    nav.querySelectorAll('.wt-nav-links a').forEach(function(a){
      var href=a.getAttribute('href').replace(/^\.\.\/|^\.\//,'');
      if(href&&location.pathname.indexOf('/'+href)!==-1)a.setAttribute('aria-current','page');
    });
  }
  function moveTranslate(){
    var slot=document.getElementById('wtNavLang');
    var wt=document.getElementById('wasfa-translate');
    if(slot&&wt&&wt.parentNode!==slot){slot.appendChild(wt);return true;}
    return !!(slot&&wt);
  }
  if(!moveTranslate()&&window.MutationObserver&&document.body){
    var obs=new MutationObserver(function(){if(moveTranslate())obs.disconnect();});
    obs.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){obs.disconnect();},8000);
  }
  function updateNavLang(){
    var en=(html.lang||'').toLowerCase().indexOf('en')===0;
    var nav=document.getElementById('wtNavbar');if(!nav)return;
    var brand=nav.querySelector('.wt-nav-brand');
    var wantBrand=en?'<span>Wasfa</span> <b>w Takka</b>':'<span>وصفة</span> <b>وتكة</b>';
    if(brand&&brand.innerHTML!==wantBrand)brand.innerHTML=wantBrand;
    var map=en?{recipes:'All Recipes',saudi:'Saudi',grills:'Grills',sauces:'Sauces',tools:'Tools'}
              :{recipes:'كل الوصفات',saudi:'المطبخ السعودي',grills:'المشويات',sauces:'الصوصات',tools:'أدوات التكة'};
    nav.querySelectorAll('[data-nlink]').forEach(function(a){
      if(a.textContent!==map[a.dataset.nlink])a.textContent=map[a.dataset.nlink];
    });
    nav.querySelectorAll('a[href]').forEach(function(a){
      try{var u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin)throw 0;if(en)u.searchParams.set('lang','en');else u.searchParams.delete('lang');a.setAttribute('href',u.pathname+u.search+u.hash);}catch(e){}
    });
    applyTheme(html.getAttribute('data-theme')||'light');
  }
  updateNavLang();
  if(window.MutationObserver){
    new MutationObserver(updateNavLang).observe(html,{attributes:true,attributeFilter:['lang','dir']});
  }
})();

/* Legacy recipe pages: navbar language button drives the page's own hidden #langToggle */
(function(){
  function pageEnglish(btn){
    var t=(btn.textContent||'').trim();
    if(/العربية|عربي/.test(t))return true;
    if(/english/i.test(t))return false;
    return document.body.classList.contains('en')||document.documentElement.classList.contains('en');
  }
  var syncing=false;
  function syncLegacyLanguage(){
    var btn=document.getElementById('langToggle');
    if(!btn||syncing)return;
    var wantEnglish=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0||document.body.classList.contains('wt-english');
    if(pageEnglish(btn)!==wantEnglish){syncing=true;try{btn.click();}finally{syncing=false;}}
  }
  window.addEventListener('wt:language-changed',function(){setTimeout(syncLegacyLanguage,0);});
  if(window.MutationObserver){
    new MutationObserver(function(){syncLegacyLanguage();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(syncLegacyLanguage,0);});
  else setTimeout(syncLegacyLanguage,0);
})();

/* وضع الطبخ: أسهم السابق/التالي حسب اتجاه اللغة (RTL عكس LTR)،
   ونص «اتخطى للمقادير» سليم في الصفحات القديمة. */
(function(){
  function fixCookArrows(){
    var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
    document.querySelectorAll('.cook-bar button').forEach(function(b){
      var t=b.textContent||'';
      if(/قبلها|Previous/.test(t)) b.textContent=en?'← Previous':'→ اللي قبلها';
      else if(/بعدها|Next/.test(t)) b.textContent=en?'Next →':'اللي بعدها ←';
      else if(/اخرج من وضع الطبخ|Exit cooking/.test(t)) b.textContent=en?'Exit':'خروج';
    });
    document.querySelectorAll('a,button').forEach(function(b){
      if(b.children.length===0&&/اتخطى لـالم/.test(b.textContent)) b.textContent=b.textContent.replace('اتخطى لـالم','اتخطى للم');
    });
  }
  fixCookArrows();
  if(window.MutationObserver){
    new MutationObserver(function(){fixCookArrows();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir','class']});
    if(document.body) new MutationObserver(function(){fixCookArrows();}).observe(document.body,{childList:true,subtree:false});
  }
  window.addEventListener('wt:language-changed',function(){setTimeout(fixCookArrows,60);});
})();


/* Mobile preview defect fix: whole ingredient row toggles its checkbox;
   search Enter / popular-search chips move to the results on phones. */
(function(){
  document.addEventListener('click',function(e){
    var li=e.target.closest&&e.target.closest('.ing-sec li');
    if(li&&!e.target.closest('input,a,button,label')){
      var cb=li.querySelector('.ing-check');
      if(cb){cb.checked=!cb.checked;cb.dispatchEvent(new Event('change',{bubbles:true}));}
      return;
    }
    if(window.innerWidth<=760&&e.target.closest&&e.target.closest('.search-chips button')){
      setTimeout(function(){var sec=document.getElementById('recipes');if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});},80);
    }
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&e.target&&e.target.id==='searchInput'&&window.innerWidth<=760){
      e.preventDefault();
      var sec=document.getElementById('recipes');
      if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
})();

/* English home headings that were missing from the dictionary. */
(function(){
  if(document.documentElement.lang!=='en'&&new URLSearchParams(location.search).get('lang')!=='en')return;
  var map={
    'ابحث عن أكلة أو مكوّن':'Search for a dish or ingredient',
    'اكتب اسم الأكلة أو مكوّن عندك، أو اختار مطبخاً أو حلويات أو دوّر بالتلاجة.':'Type a dish name or an ingredient you have, or choose a cuisine, desserts, or search by fridge.',
    'أحدث الفيديوهات':'Latest videos',
    'أحدث 4 فيديوهات أولاً، والبحث والفلاتر فوق بيدوّروا في كل الـ552 وصفة.':'The latest 4 videos first; search and filters above cover all 646 recipes.'
  };
  function fix(){
    document.querySelectorAll('#home-search h2,#home-search .sec-head p,#recipes h2,#recipes .sec-head p').forEach(function(el){
      el.childNodes.forEach(function(n){
        if(n.nodeType===3&&map[n.textContent.trim()])n.textContent=n.textContent.replace(n.textContent.trim(),map[n.textContent.trim()]);
      });
      if(map[el.textContent.trim()])el.textContent=map[el.textContent.trim()];
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
  setTimeout(fix,600);setTimeout(fix,1800);
})();
