(() => {
  'use strict';
  const $=id=>document.getElementById(id), motion=window.OpeningMotion,views={};
  const params=new URLSearchParams(location.search), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const allowed=m=>Object.prototype.hasOwnProperty.call(motion.moves,m);
  let kind=allowed(params.get('move'))?params.get('move'):'squat', angle='quarter', time=0,playing=!reduced.matches,raf=0,then=null;
  const day=params.get('mobility'), index=Number(params.get('exercise'));
  if(['a','b','c'].includes(day)&&Number.isInteger(index)&&index>=1&&index<=(day==='c'?8:6)) $('return-link').href='stretching.html?mobility='+day+'&exercise='+index+'#mobility-primer';
  function openView(id,factory) {
    const canvas=$(id);
    try {views[id]=factory(canvas);}
    catch(error) {canvas.hidden=true;canvas.parentElement.querySelector('.fallback').hidden=false;console.warn('Movement view unavailable:',id,error);}
  }
  openView('studio',canvas=>OpeningStudio.create(canvas));
  openView('ink',canvas=>OpeningInk.create(canvas));
  function syncPlay(){const b=$('play');b.textContent=playing?'Pause':'Play';b.setAttribute('aria-label',playing?'Pause all demos':'Play all demos');}
  function draw() {
    const p=motion.pose(kind,time),def=motion.moves[kind],side=angle==='side';
    const yaw=side?0:(kind==='breath'?.68:.52),elev=side?.09:.23;
    Object.entries(views).forEach(([id,v])=>{if(id!=='reference-canvas'||$('reference').open) v.draw(p,def,yaw,elev);});
    const label=motion.phaseLabel(kind,time),pct=Math.round(time*100);
    if($('phase').textContent!==label)$('phase').textContent=label;
    $('timeline').value=pct;$('timeline').setAttribute('aria-valuetext',label+', '+pct+' percent');
  }
  function frame(now) {
    raf=0;if(!playing||document.hidden){then=null;return;}
    if(then!==null)time=(time+(now-then)/motion.moves[kind].duration)%1;
    then=now;draw();raf=requestAnimationFrame(frame);
  }
  function clock(){cancelAnimationFrame(raf);raf=0;then=null;if(playing&&!document.hidden)raf=requestAnimationFrame(frame);syncPlay();}
  function freeze(t){playing=false;time=t;clock();draw();}
  function select(next,updateURL) {
    kind=next;time=0;then=null;
    const d=motion.moves[kind];$('move-name').textContent=d.name;$('watch').textContent=d.watch;$('setup').textContent=d.setup;
    document.querySelectorAll('[data-move]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.move===kind)));
    [['studio','Shaded mannequin'],['ink','Flat illustration'],['reference-canvas','Current site mannequin']].forEach(([id,label])=>$(id).setAttribute('aria-label',label+' showing '+d.name));
    const stills=$('stills');stills.replaceChildren();
    const stops=kind==='swoop'?[[0,d.labels[0]],[d.middle,d.labels[1]],[.68,d.labels[2]]]:[[0,d.labels[0]],[d.middle,d.labels[1]]];
    stops.forEach(([t,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>freeze(t));stills.append(b);});
    if(updateURL) {const url=new URL(location.href);url.searchParams.set('move',kind);try{history.replaceState(null,'',url);}catch{/* Some file viewers disallow history writes. */}}
    draw();clock();
  }
  document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.move,true)));
  $('angle').addEventListener('change',e=>{angle=e.target.value;draw();});
  $('play').addEventListener('click',()=>{playing=!playing;clock();});
  $('restart').addEventListener('click',()=>{time=0;clock();draw();});
  $('timeline').addEventListener('input',e=>freeze(Number(e.target.value)/100));
  let triedReference=false;
  $('reference').addEventListener('toggle',()=>{if($('reference').open&&!triedReference){triedReference=true;openView('reference-canvas',canvas=>OpeningStudio.create(canvas,true));}draw();});
  const pref=e=>{if(e.matches){playing=false;clock();draw();}};
  if(reduced.addEventListener)reduced.addEventListener('change',pref);else reduced.addListener(pref);
  document.addEventListener('visibilitychange',clock);
  if(window.ResizeObserver){const observer=new ResizeObserver(draw);document.querySelectorAll('.stage').forEach(el=>observer.observe(el));}
  else window.addEventListener('resize',draw);
  select(kind,false);
})();
