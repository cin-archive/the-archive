const TT_EN=document.documentElement.classList.contains('en');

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

const menuPages=[{"src": "assets/002.jpg", "caption": TT_EN?"Original menu | Page 1":"酒單原稿｜第 1 頁"}, {"src": "assets/003.jpg", "caption": TT_EN?"Original menu | Page 2":"酒單原稿｜第 2 頁"}, {"src": "assets/004.jpg", "caption": TT_EN?"Original menu | Page 3":"酒單原稿｜第 3 頁"}, {"src": "assets/005.jpg", "caption": TT_EN?"Original menu | Page 4":"酒單原稿｜第 4 頁"}, {"src": "assets/006.jpg", "caption": TT_EN?"Original menu | Page 5":"酒單原稿｜第 5 頁"}, {"src": "assets/007.jpg", "caption": TT_EN?"Original menu | Page 6":"酒單原稿｜第 6 頁"}, {"src": "assets/008.jpg", "caption": TT_EN?"Original menu | Page 7":"酒單原稿｜第 7 頁"}];

const reader=document.querySelector('#menu-reader'),stage=document.querySelector('#menu-stage'),spread=document.querySelector('#menu-spread'),mp=document.querySelector('#menu-prev'),mn=document.querySelector('#menu-next'),mc=document.querySelector('#menu-count'),dots=document.querySelector('#menu-dots');
const single=matchMedia('(max-width: 720px)');let active=0,busy=false;
function groups(){return single.matches?menuPages.map((_,i)=>[i]):[[0],...[1,3,5].map(i=>[i,i+1].filter(x=>x<menuPages.length))];}
function showMenu(){const g=groups(),idx=g.findIndex(x=>x.includes(active));const currentGroup=g[Math.max(0,idx)];spread.classList.toggle('single-page',currentGroup.length===1);spread.replaceChildren();currentGroup.forEach(i=>{const page=menuPages[i],btn=document.createElement('button'),img=document.createElement('img');btn.className='menu-page';btn.type='button';btn.setAttribute('aria-label',(TT_EN?'Enlarge ':'放大 ')+page.caption);img.src=page.src;img.alt=page.caption;btn.append(img);btn.onclick=()=>{opener=btn;dialogImg.src=page.src;dialogImg.alt=page.caption;dialogCaption.textContent=page.caption;dialog.showModal();document.body.style.overflow='hidden';};spread.append(btn);});mc.textContent=currentGroup.map(i=>String(i+1).padStart(2,'0')).join(' / ')+'  ·  '+String(menuPages.length).padStart(2,'0');mp.disabled=idx<=0;mn.disabled=idx>=g.length-1;dots.replaceChildren();g.forEach((items,i)=>{const b=document.createElement('button');b.type='button';b.className='menu-dot'+(i===idx?' active':'');b.setAttribute('aria-label',TT_EN?'Go to page '+(items[0]+1):'跳至第 '+(items[0]+1)+' 頁');b.setAttribute('aria-current',i===idx?'page':'false');b.onclick=()=>turnTo(items[0],i>idx?1:-1);dots.append(b);});}
function turnTo(target,direction){
  if(busy||target===active)return;
  if(reduced){active=target;showMenu();return;}
  busy=true;
  const dir=direction>0?'forward':'backward';
  if(single.matches){active=target;showMenu();stage.classList.add('mobile-turn',dir);setTimeout(()=>{stage.classList.remove('mobile-turn',dir);busy=false;},280);return;}
  const oldPages=[...spread.querySelectorAll('.menu-page')], forward=direction>0;
  const turning=forward?oldPages.at(-1):oldPages[0];
  const stationary=oldPages.length===2?(forward?oldPages[0]:oldPages[1]):null;
  const stageRect=stage.getBoundingClientRect();
  function overlay(el,rect){const r=rect.getBoundingClientRect();Object.assign(el.style,{left:(r.left-stageRect.left)+'px',top:(r.top-stageRect.top)+'px',width:r.width+'px',height:r.height+'px'});}
  const sheet=document.createElement('div');sheet.className='menu-sheet '+dir;sheet.setAttribute('aria-hidden','true');overlay(sheet,turning);
  function face(cls,src){const f=document.createElement('div');f.className='menu-face '+cls;if(src){const img=document.createElement('img');img.src=src;img.alt='';f.append(img);}return f;}
  sheet.append(face('front',turning.querySelector('img').src));
  let still=null;if(stationary){still=document.createElement('div');still.className='menu-still';still.setAttribute('aria-hidden','true');overlay(still,stationary);still.append(stationary.querySelector('img').cloneNode());}
  active=target;showMenu();const newPages=[...spread.querySelectorAll('.menu-page')];
  const back=forward?(newPages.length===2?newPages[0]:null):newPages.at(-1);
  sheet.append(face('back',back?.querySelector('img').src));if(still)stage.append(still);stage.append(sheet);
  function finish(){sheet.remove();still?.remove();busy=false;}
  sheet.addEventListener('animationend',finish,{once:true});setTimeout(finish,730);
}
function moveMenu(dir){const g=groups(),idx=g.findIndex(x=>x.includes(active)),nextIndex=idx+dir;if(nextIndex>=0&&nextIndex<g.length)turnTo(g[nextIndex][0],dir);}
mp.onclick=()=>moveMenu(-1);mn.onclick=()=>moveMenu(1);reader.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveMenu(e.key==='ArrowLeft'?-1:1);}});single.addEventListener('change',showMenu);let sx=0,sy=0;stage.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY;},{passive:true});stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();moveMenu(dx<0?1:-1);}},{passive:false});showMenu();

const pano=document.querySelector('#christmas-panorama'),pPrev=document.querySelector('#pano-prev'),pNext=document.querySelector('#pano-next'),pBar=document.querySelector('.pano-progress span');
function panoState(){const max=Math.max(0,pano.scrollWidth-pano.clientWidth),ratio=pano.clientWidth/pano.scrollWidth;pPrev.disabled=pano.scrollLeft<2;pNext.disabled=pano.scrollLeft>=max-2;pBar.style.width=(ratio*100)+'%';pBar.style.left=(max?100*(1-ratio)*pano.scrollLeft/max:0)+'%';}
function movePano(dir){pano.scrollBy({left:dir*pano.clientWidth*.8,behavior:reduced?'instant':'smooth'});}
pPrev.onclick=()=>movePano(-1);pNext.onclick=()=>movePano(1);pano.addEventListener('scroll',panoState,{passive:true});new ResizeObserver(panoState).observe(pano);pano.querySelectorAll('img').forEach(i=>i.addEventListener('load',panoState));panoState();
pano.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();movePano(e.key==='ArrowLeft'?-1:1);}});
let pDrag=null;pano.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;pDrag={x:e.clientX,left:pano.scrollLeft,id:e.pointerId};pano.setPointerCapture(e.pointerId);pano.classList.add('dragging');});pano.addEventListener('pointermove',e=>{if(pDrag&&e.pointerId===pDrag.id)pano.scrollLeft=pDrag.left+pDrag.x-e.clientX;});function endPano(){pDrag=null;pano.classList.remove('dragging');}pano.addEventListener('pointerup',endPano);pano.addEventListener('pointercancel',endPano);pano.addEventListener('lostpointercapture',endPano);
