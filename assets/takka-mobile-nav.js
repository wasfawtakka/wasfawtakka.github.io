/* تنقل سفلي سريع للموبايل — وصفة وتكة */
(function(){
  if(document.querySelector('.wt-mobile-dock'))return;
  var inRecipes=location.pathname.indexOf('/recipes/')!==-1;
  var root=inRecipes?'../':'./';
  var searchTarget=inRecipes?'../#searchBox':'#searchBox';
  var dock=document.createElement('nav');
  dock.className='wt-mobile-dock';
  dock.setAttribute('aria-label','التنقل السريع');
  dock.innerHTML=
    '<a href="'+root+'" aria-label="الرئيسية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span>الرئيسية</span></a>'+
    '<a href="'+root+'recipes/" aria-label="كل الوصفات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8"/></svg><span>الوصفات</span></a>'+
    '<a href="'+searchTarget+'" aria-label="ابحث عن وصفة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><span>بحث</span></a>'+
    '<a href="'+root+'shopping.html" aria-label="قائمة مشترياتي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14l1 17H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h8"/></svg><span>مشترياتي</span></a>';
  document.body.appendChild(dock);
  var links=dock.querySelectorAll('a');
  if(!inRecipes&&(location.pathname==='/'||location.pathname.endsWith('/')||location.pathname.endsWith('/index.html'))){
    links[0].setAttribute('aria-current','page');
  }else if(inRecipes&&(location.pathname.endsWith('/recipes/')||location.pathname.endsWith('/recipes/index.html'))){
    links[1].setAttribute('aria-current','page');
  }
  links[2].addEventListener('click',function(e){
    if(searchTarget.charAt(0)==='#'){
      var box=document.getElementById('searchInput')||document.getElementById('searchBox');
      if(box){e.preventDefault();box.scrollIntoView({behavior:'smooth',block:'center'});var input=box.matches('input')?box:box.querySelector('input');if(input)input.focus();}
    }
  });
})();
