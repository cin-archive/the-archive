
const rail=document.getElementById('chapter-rail'),prev=document.getElementById('rail-prev'),next=document.getElementById('rail-next'),count=document.getElementById('rail-count');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function railState(){const max=rail.scrollWidth-rail.clientWidth;prev.disabled=rail.scrollLeft<3;next.disabled=rail.scrollLeft>=max-3;const step=rail.children[0].offsetWidth+parseFloat(getComputedStyle(rail).gap||0);const i=Math.min(rail.children.length,Math.round(rail.scrollLeft/step)+1);count.textContent=String(i).padStart(2,'0')+' / '+String(rail.children.length).padStart(2,'0');}
function moveRail(d){rail.scrollBy({left:d*(rail.children[0].offsetWidth+parseFloat(getComputedStyle(rail).gap||0)),behavior:reduced?'instant':'smooth'});}
prev.addEventListener('click',()=>moveRail(-1));next.addEventListener('click',()=>moveRail(1));rail.addEventListener('scroll',railState,{passive:true});addEventListener('resize',railState);railState();
rail.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveRail(e.key==='ArrowLeft'?-1:1);}});
let down=false,startX=0,startScroll=0,dragged=false;
rail.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down=true;dragged=false;startX=e.clientX;startScroll=rail.scrollLeft;});
rail.addEventListener('pointermove',e=>{if(!down)return;const diff=e.clientX-startX;if(Math.abs(diff)>7){dragged=true;rail.scrollLeft=startScroll-diff;}});
addEventListener('pointerup',()=>{down=false;});rail.addEventListener('dragstart',e=>e.preventDefault());rail.addEventListener('click',e=>{if(dragged){e.preventDefault();dragged=false;}},true);
const bar=document.querySelector('.nav-progress span'),nav=document.querySelector('.site-nav'),current=document.getElementById('current');
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?100*scrollY/max:0)+'%';nav.classList.toggle('scrolled',scrollY>10);}
addEventListener('scroll',updateScroll,{passive:true});updateScroll();
const chapters=[...document.querySelectorAll('.chapter')];const obs=new IntersectionObserver(es=>{for(const entry of es){if(entry.isIntersecting){current.textContent=entry.target.querySelector('.chapter-name .micro').textContent;}}},{rootMargin:'-20% 0px -55% 0px'});chapters.forEach(el=>obs.observe(el));const heroObs=new IntersectionObserver(es=>{if(es[0].isIntersecting)current.textContent=current.dataset.initial;},{threshold:.4});heroObs.observe(document.querySelector('.hero'));
const dialog=document.getElementById('lightbox'),dialogImg=dialog.querySelector('img'),dialogCaption=dialog.querySelector('p');let opener=null;
document.querySelectorAll('.image-open').forEach(btn=>btn.addEventListener('click',()=>{opener=btn;dialogImg.src=btn.dataset.src;dialogImg.alt=btn.dataset.caption;dialogCaption.textContent=btn.dataset.caption;dialog.showModal();document.body.style.overflow='hidden';}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.classList.contains('lightbox-inner'))dialog.close();});dialog.addEventListener('close',()=>{document.body.style.overflow='';dialogImg.removeAttribute('src');if(opener)opener.focus();});

// Start the motion study only when it is visible. Respect reduced-motion preferences.
const motion07=document.getElementById('motion-07');
if(motion07 && 'IntersectionObserver' in window){
  motion07.muted=true;
  let inView=false;
  const motionObs=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const visible=entry.isIntersecting&&entry.intersectionRatio>=0.5;
      if(visible===inView)continue;
      inView=visible;
      if(visible&&!document.hidden&&!reduced)motion07.play().catch(()=>{});
      else if(!visible)motion07.pause();
    }
  },{threshold:[0,0.5]});
  motionObs.observe(motion07);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)motion07.pause();});
}
