/* 콘띠 공통 스크립트 (v0.3 · 4페이지 공통): 예전 주소 넘기기 · 나타나기(사진 로드 후) · 같은 페이지 앵커 rAF 스크롤(R-25) */
(function(){
  /* 예전 한 페이지 주소(…/#brunch 등)로 들어오면 새 페이지로 */
  var lg={'#brunch':'/menu','#drinks':'/menu#coffee','#space':'/space','#visit':'/visit'};
  if(document.body.getAttribute('data-page')==='home'){
    if(lg[location.hash]){ location.replace(lg[location.hash]); return; }
    window.addEventListener('hashchange',function(){ if(lg[location.hash]){ location.replace(lg[location.hash]); } });
  }

  /* 나타나기: 사진 로드 후 페이드 + 폰트 준비 후 시작 */
  function show(el){
    if(el._wait) return;
    var imgs=el.tagName==='IMG'?[el]:[].slice.call(el.querySelectorAll('img'));
    var left=imgs.filter(function(i){ return !i.complete; });
    if(!left.length){ el.classList.add('is-in'); return; }
    el._wait=true; var n=left.length;
    var fin=function(){ if(--n<=0) el.classList.add('is-in'); };
    left.forEach(function(i){
      if(i.loading==='lazy') i.loading='eager';
      i.addEventListener('load',fin,{once:true}); i.addEventListener('error',fin,{once:true});
    });
    setTimeout(function(){ el.classList.add('is-in'); },2500);
  }
  var pending=[].slice.call(document.querySelectorAll('.reveal'));
  var t, started=false;
  function tick(){
    if(!pending.length){ clearInterval(t); return; }
    if(window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4){
      pending.forEach(show); pending=[]; return;
    }
    var line=window.innerHeight*0.92;
    pending=pending.filter(function(el){
      if(el.getBoundingClientRect().top < line){ show(el); return false; }
      return true;
    });
  }
  function start(){ if(started) return; started=true; tick(); t=setInterval(tick,120); }
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(start); }
  setTimeout(start,1200);

  /* 같은 페이지 앵커(R-25): '동작 줄이기'에서도 rAF로 직접 이동 · 1초 폴백 · 휠/터치면 중단 · 끝나면 대상으로 포커스 */
  document.addEventListener('click',function(e){
    var a=e.target.closest ? e.target.closest('a[href^="#"]') : null; if(!a) return;
    var id=a.getAttribute('href'); if(id.length<2) return;
    var el=document.querySelector(id); if(!el) return;
    e.preventDefault();
    var head=document.querySelector('.site-head'); var off=(head ? head.getBoundingClientRect().height : 0)+10;
    var y0=window.pageYOffset, y1=Math.max(0, el.getBoundingClientRect().top+y0-off);
    var dur=600, s0=null, done=false;
    function ease(p){ return p<.5 ? 4*p*p*p : 1-Math.pow(-2*p+2,3)/2; }
    function stop(){ done=true; window.removeEventListener('wheel',stop); window.removeEventListener('touchstart',stop); }
    function finish(){ stop(); if(!el.hasAttribute('tabindex')){ el.setAttribute('tabindex','-1'); } el.focus({preventScroll:true}); }
    window.addEventListener('wheel',stop,{passive:true}); window.addEventListener('touchstart',stop,{passive:true});
    function step(ts){ if(done) return; if(s0===null) s0=ts; var p=Math.min((ts-s0)/dur,1); window.scrollTo(0, y0+(y1-y0)*ease(p)); if(p<1){ requestAnimationFrame(step); } else { finish(); } }
    requestAnimationFrame(step);
    setTimeout(function(){ if(!done){ window.scrollTo(0,y1); finish(); } }, dur+300);
    if(history.pushState){ history.pushState(null,'',id); }
  });
})();
