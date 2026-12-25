/* After hours. Original artwork drawn here; no assets, libraries, or network requests. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  if (!ctx || !window.HTMLDialogElement) return; // The ordinary link directory remains usable.
  const world = $('world'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gold = '#c9a87c', ink = '#d7d1bd';
  const objects = [
    {id:'bike',x:-3,y:-2,title:'The long way home.',label:'A bicycle',chapter:'01 / ON TWO WHEELS',mark:'Keep moving',meaning:'A road that refuses to be straight.',body:'San Francisco meant a lot of time on a bike in Marin. A small machine for making the world feel bigger.',links:[['The San Francisco chapter','../story.html#sf'],['Training notes','../exercises/index.html']]},
    {id:'mic',x:3,y:-3,title:'A little more nerve.',label:'A stand-up mic',chapter:'02 / ON STAGE',mark:'Be brave',meaning:'A small spark, before the first word.',body:'San Francisco was also where I tried stand-up comedy for the first time. Another way of finding out what happens when you put yourself out there.',links:[['Read my story','../story.html#sf']]},
    {id:'books',x:-4,y:2,title:'Keep a page open.',label:'A pile of books',chapter:'03 / ON THE NIGHTSTAND',mark:'Stay curious',meaning:'An open page, with room for more.',body:'On my reading shelf: Desiderata by Max Ehrmann, and The Chrysanthemum and the Sword by Ruth Benedict. A poem and a different way of seeing a culture.',links:[['Read Desiderata','https://www.desiderata.com/desiderata.html'],['The Chrysanthemum and the Sword','https://tuttlepublishing.com/japan/the-chrysanthemum-and-the-sword-9784805319765'],['My posts','https://ravibhandia.substack.com/']]},
    {id:'quotes',x:0,y:-5,title:'Words that stay.',label:'A loose page',chapter:'04 / IN THE MARGINS',mark:'Look again',meaning:'Two small marks that open a thought.',body:'A collection of favorite quotes. Sometimes a sentence becomes a place you return to.',links:[['Open the collection','../quotes.html'],['Follow my thoughts','https://twitter.com/ravi_bhandia']]},
    {id:'mat',x:4,y:2,title:'Turn things over.',label:'A handstand mat',chapter:'05 / PRACTICE',mark:'Find balance',meaning:'A line held steady through repetition.',body:'A handstand mat. A reason to return to the floor, try again, and pay attention. My exercise routines and training notes live here.',links:[['Browse exercise routines','../exercises/index.html']]},
    {id:'mail',x:0,y:4,title:'Leave a little light.',label:'A mailbox',chapter:'06 / SAY HELLO',mark:'Reach out',meaning:'Two lines, meeting in the middle.',body:'You found your way here. I’d love to hear from you.',links:[['Write to Ravi','mailto:ravi@bhandia.com']]},
    {id:'desk',x:-3,y:5,title:'Something worth making.',label:'A workbench',chapter:'07 / BUILDING THINGS',mark:'Make things',meaning:'Separate ideas, joined into something new.',body:'Engineering, data science, a startup, and AI products across cybersecurity and healthcare. A path from California to New York, with a lot of building along the way.',links:[['The work chapter','../story.html#work'],['The whole story','../story.html']]},
    {id:'mirror',x:5,y:-1,title:'What would you carry?',label:'A small mirror',chapter:'A PERSONAL SYMBOL',body:'A tattoo can be a tiny reminder of a much larger story. The marks you find here are imagined possibilities: movement, courage, curiosity, practice. Choose one to carry through this world.'}
  ];
  const symbols = {
    bike:'<path d="M8 33C9 20 32 28 32 13M24 13h8v8"/>',
    mic:'<path d="M20 5v9m0 12v9M5 20h9m12 0h9M9 9l6 6m10 10 6 6M9 31l6-6m10-10 6-6"/>',
    books:'<path d="M20 12c-6-5-11-4-15-3v22c5-1 10-1 15 4 5-5 10-5 15-4V9c-4-1-9-2-15 3v23"/>',
    quotes:'<path d="M8 25c0-8 1-12 7-15M26 25c0-8 1-12 7-15"/><circle cx="11" cy="26" r="4"/><circle cx="29" cy="26" r="4"/>',
    mat:'<path d="M6 32h28M20 32V12m-9 8 9-8 9 8M20 12V5"/>',
    mail:'<path d="m5 13 15 13 15-13M5 32h30V9H5z"/>',
    desk:'<circle cx="9" cy="11" r="4"/><circle cx="31" cy="11" r="4"/><circle cx="20" cy="31" r="4"/><path d="m11 15 7 12m11-12-7 12M13 11h14"/>',
    mirror:'<ellipse cx="20" cy="18" rx="11" ry="14"/><path d="M20 32v5m-7 0h14m2-28-13 16"/>'
  };
  const symbol = id => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[id]}</svg>`;
  const state = {x:0,y:0,drawX:0,drawY:0,cameraX:0,cameraY:0,moved:false,steps:0,direction:'down',visited:new Set(),order:[],carried:null,near:null,lastStep:0,footprints:[],width:0,height:0,unit:52};
  let holdTimer, holdInterval, lastAnnouncement='', raf;
  document.body.classList.add('playing');
  $('directory-mount').append(document.querySelector('.direct-links'));
  const allDialogs = [$('note'),$('marks'),$('links')];
  const modalOpen = () => allDialogs.some(d => d.open);
  function announce(text) { if(text!==lastAnnouncement){ $('announcement').textContent=text;lastAnnouncement=text;} }
  function stopHold(){clearTimeout(holdTimer);clearInterval(holdInterval);}
  function show(dialog){stopHold();dialog.showModal();}
  function close(dialog){dialog.close();}
  allDialogs.forEach(dialog=>{
    dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>close(dialog)));
    dialog.addEventListener('close',()=>{stopHold(); world.focus({preventScroll:true});});
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(dialog);}});
  });
  $('directory-open').addEventListener('click',e=>{e.preventDefault();show($('links'));});
  $('marks-open').addEventListener('click',()=>{renderMarks();show($('marks'));});
  function renderMarks(){
    $('mark-list').innerHTML=objects.filter(o=>o.mark).map(o=>{
      const found=state.visited.has(o.id),carried=state.carried===o.id;
      return `<button type="button" class="symbol-row" data-mark="${o.id}" ${found?'':'disabled'} aria-pressed="${carried}">${symbol(o.id)}<span class="symbol-copy"><strong>${found?o.mark:'Still in the dark'}</strong><small>${found?o.meaning:'A story waiting to be found.'}</small></span><small>${found?(carried?'Carrying':'Carry'):'·'}</small></button>`;
    }).join('');
    $('mark-list').querySelectorAll('[data-mark]').forEach(b=>b.addEventListener('click',()=>{
      state.carried=state.carried===b.dataset.mark?null:b.dataset.mark;
      renderMarks();$('mark-list').querySelector(`[data-mark="${b.dataset.mark}"]`).focus();const o=objects.find(o=>o.id===state.carried);
      $('marks-note').textContent=o?`Carrying “${o.mark}”. Its mark will follow your footsteps.`:'Choose a discovered mark to carry as you walk.';
    }));
  }
  function interact(){
    if(modalOpen()||!state.near)return;
    const o=state.near;
    if(o.id==='mirror'){renderMarks();show($('marks'));return;}
    const fresh=!state.visited.has(o.id);state.visited.add(o.id);if(fresh)state.order.push(o.id);
    $('mark-count').textContent=`${state.visited.size} / 7 marks`;
    $('note-content').innerHTML=`<div class="note-icon">${symbol(o.id)}</div><p class="eyebrow">${o.chapter}</p><h2 id="note-title">${o.title}</h2><p class="note-body">${o.body}</p><div class="note-links">${o.links.map(([label,href])=>`<a href="${href}">${label}<span aria-hidden="true">↗</span></a>`).join('')}</div><p class="found-mark">${fresh?'A mark found':'Your mark'} · ${o.mark}<br>${o.meaning}</p>`;
    show($('note'));
    if(state.visited.size===7)$('place').textContent='A life is what you keep returning to.';
  }
  $('touch-discover').addEventListener('click',interact);
  const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  function nearby(){return objects.find(o=>Math.abs(o.x-state.x)+Math.abs(o.y-state.y)<=1)||null;}
  function update(){
    state.near=nearby();const o=state.near;
    $('position').textContent=`${String(state.x).padStart(2,'0')} / ${String(-state.y).padStart(2,'0')}`;
    world.dataset.position=`${state.x},${state.y}`;
    $('nearby').hidden=!o;$('nearby-label').textContent=o?o.label:'';
    $('touch-discover').disabled=!o;$('touch-hint').textContent=o?o.label:'Walk toward a glimmer.';
    if(o){$('place').textContent=o.label;announce(`${o.label} nearby. Press Z to discover it.`);}
    else{
      const closest=objects.filter(o=>!state.visited.has(o.id)).sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0];
      let caption='A life is what you keep returning to.';
      if(closest){const dx=closest.x-state.x,dy=closest.y-state.y;const direction=(dy<0?'north':dy>0?'south':'')+(dx<0?'west':dx>0?'east':'');caption=state.moved?`A glimmer to the ${direction}.`:'You are here.';}
      $('place').textContent=caption;announce(caption);
    }
  }
  function move(direction, allowRapid=false){
    if(modalOpen())return;
    const now=performance.now();if(!allowRapid&&now-state.lastStep<105)return;state.lastStep=now;state.direction=direction;
    const [dx,dy]=vectors[direction],nx=state.x+dx,ny=state.y+dy;
    if(nx < -7||nx>7||ny < -7||ny>7){$('place').textContent='The world turns inward here.';announce('Edge of the world. Try another direction.');return;}
    if(objects.some(o=>o.x===nx&&o.y===ny)){update();return;}
    state.footprints.push({x:state.x,y:state.y,t:now});if(state.footprints.length>28)state.footprints.shift();
    state.x=nx;state.y=ny;state.steps++;state.moved=true;document.body.classList.add('has-walked');
    if(reduced){state.drawX=nx;state.drawY=ny;state.cameraX=nx;state.cameraY=ny;}update();
  }
  const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||modalOpen())return;
    const target=e.target;
    if(target!==document.body && !world.contains(target) && !target.closest('.touch-controls'))return;
    if(keys[e.key]){e.preventDefault();move(keys[e.key],!e.repeat);}
    else if(e.key.toLowerCase()==='z'&&!e.repeat){e.preventDefault();interact();}
  });
  world.addEventListener('pointerdown',()=>world.focus({preventScroll:true}));
  document.querySelectorAll('[data-dir]').forEach(button=>{
    button.addEventListener('contextmenu',e=>e.preventDefault());
    button.addEventListener('pointerdown',e=>{e.preventDefault();stopHold();button.setPointerCapture(e.pointerId);move(button.dataset.dir,true);holdTimer=setTimeout(()=>{holdInterval=setInterval(()=>move(button.dataset.dir),145);},240);});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,stopHold);
    button.addEventListener('click',e=>{if(e.detail===0)move(button.dataset.dir,true);});
  });
  window.addEventListener('blur',stopHold);
  document.addEventListener('visibilitychange',()=>{stopHold();if(document.hidden)cancelAnimationFrame(raf);else{lastTime=performance.now();raf=requestAnimationFrame(frame);}});
  function resize(){const r=world.getBoundingClientRect();state.width=r.width;state.height=r.height;state.unit=r.width<601?45:54;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  new ResizeObserver(resize).observe(world);resize();
  function point(x,y){return [state.width/2+(x-state.cameraX)*state.unit,state.height*.54+(y-state.cameraY)*state.unit];}
  function line(points,color=ink,width=1.3){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
  function circle(x,y,r,color=ink,width=1.3,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function rect(x,y,w,h,fill,stroke){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.3;ctx.strokeRect(x,y,w,h);}}
  function glow(x,y,r,strength){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(175,157,111,${strength})`);g.addColorStop(.48,`rgba(128,123,84,${strength*.35})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
  function drawObject(o,time){
    const distance=Math.hypot(o.x-state.drawX,o.y-state.drawY),found=state.visited.has(o.id);
    const alpha=state.moved?Math.max(found?.32:0,Math.min(1,(4.2-distance)/2.2)):0;
    if(alpha<=0)return;
    const [x,y]=point(o.x,o.y);if(x < -100||x>state.width+100||y < -100||y>state.height+100)return;
    ctx.save();ctx.globalAlpha=alpha;glow(x,y+8,found?72:48,found?.055:.035);ctx.translate(x,y);const scale=state.unit/54;ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';
    ctx.fillStyle='#030403';ctx.beginPath();ctx.ellipse(0,17,34,7,0,0,Math.PI*2);ctx.fill();
    if(o.id==='bike'){
      circle(-22,9,15,'#9eaa98');circle(24,9,15,'#9eaa98');
      line([[-22,9],[-9,-15],[2,9],[-22,9],[-9,-15],[16,-15],[2,9]],gold,2);
      line([[24,9],[13,-23],[22,-23],[24,-19]],ink,1.7);line([[-14,-20],[-5,-20]],ink,2.5);line([[-9,-20],[-9,-15]],gold);circle(2,9,3,gold);line([[2,9],[7,13],[11,13]],ink);line([[-22,9],[-8,8]],'#777f70',.7);line([[24,9],[33,0]],'#777f70',.7);
    }else if(o.id==='mic'){
      ctx.fillStyle='#171b15';ctx.beginPath();ctx.ellipse(0,18,28,7,0,0,7);ctx.fill();
      line([[0,-23],[0,14],[-13,19],[0,14],[14,19]],ink,1.6);line([[-5,-27],[9,-23]],gold,6);circle(-8,-28,4,ink,1,'#737369');
      ctx.strokeStyle='#807b65';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(11,-23);ctx.bezierCurveTo(33,-1,-13,21,24,25);ctx.stroke();
    }else if(o.id==='books'){
      rect(-22,6,43,10,'#444e43','#84917d');rect(-18,-3,36,9,'#76654d',gold);rect(-25,-12,40,9,'#343d37','#8d9a85');
      line([[-17,10],[15,10]],'#a8ac96');line([[-12,0],[12,0]],'#a99879');line([[-20,-8],[9,-8]],'#8f9d85');
      ctx.save();ctx.translate(12,-15);ctx.rotate(.12);rect(-10,-15,20,17,'#9d977c');line([[-7,-11],[5,-11]],'#44483b',.8);line([[-7,-7],[7,-7]],'#44483b',.8);line([[-7,-3],[3,-3]],'#44483b',.8);ctx.restore();
    }else if(o.id==='quotes'){
      ctx.save();ctx.rotate(-.12);rect(-15,-23,30,40,'#aaa58a','#ded6b5');rect(-9,-15,3,5,'#474b3b');rect(-3,-15,3,5,'#474b3b');for(let i=0;i<3;i++)line([[-9,-2+i*5],[i===2?4:9,-2+i*5]],'#686c55',.8);ctx.restore();
    }else if(o.id==='mat'){
      ctx.fillStyle='#2e3934';ctx.beginPath();ctx.moveTo(-30,3);ctx.lineTo(17,-7);ctx.lineTo(34,16);ctx.lineTo(-13,27);ctx.closePath();ctx.fill();line([[-30,3],[17,-7],[34,16],[-13,27],[-30,3]],'#8ca08a');
      line([[-8,11],[0,7],[8,11]],gold,2);line([[0,7],[0,-13],[-10,-28]],ink,2.5);line([[0,-13],[9,-29]],ink,2.5);circle(0,-1,3.5,gold,1,'#a48d6b');
    }else if(o.id==='mail'){
      line([[0,-5],[0,24]],'#aaa28a',3);rect(-17,-25,30,20,'#444d3e',ink);ctx.fillStyle='#657054';ctx.beginPath();ctx.arc(13,-15,10,-Math.PI/2,Math.PI/2);ctx.lineTo(13,-25);ctx.fill();line([[13,-25],[13,-5]],'#bdc2a6');line([[-8,-21],[4,-21]],'#cacdb5');line([[20,-16],[20,-34],[29,-34],[29,-29],[20,-29]],gold,1.8);
    }else if(o.id==='desk'){
      rect(-28,-5,56,7,'#645a43',gold);line([[-23,2],[-23,24]],ink,2);line([[23,2],[23,24]],ink,2);
      rect(-17,-29,31,22,'#313b30','#b4b99e');rect(-13,-25,23,13,'#151c16');line([[-8,-20],[-4,-17],[-8,-14]],gold,1);line([[0,-14],[6,-14]],gold,1);line([[-2,-7],[-2,-5]],ink,2);rect(20,-16,6,9,'#a39374');
    }else{
      ctx.fillStyle='#111a18';ctx.beginPath();ctx.ellipse(0,-8,17,25,0,0,7);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=1.6;ctx.stroke();line([[-9,4],[8,-17]],'#9caa93',.7);line([[-5,8],[11,-12]],'#586858',.7);line([[0,17],[0,25],[-12,27],[12,27]],gold);
    }
    if(found){circle(0,34,2,gold,1,gold);}else if(distance<3.2){const pulse=reduced?1:.65+Math.sin(time/550)*.3;ctx.globalAlpha=alpha*pulse;circle(0,-43,1.5,gold,1,gold);}
    ctx.restore();
  }
  const sprite=['...hhh...','..hhhhh..','..hsssh..','...sss...','..jjwjj..','.jjjwjjs.','.sjjwjj..','..jjwjj..','..jjjjj..','...ppp...','...p.p...','...p.p...','...b.b...'];
  function drawPerson(time){
    const [x,y]=point(state.drawX,state.drawY);ctx.save();ctx.translate(x,y);ctx.fillStyle='#020302';ctx.beginPath();ctx.ellipse(0,6,14,5,0,0,7);ctx.fill();
    const moving=performance.now()-state.lastStep<140,walk=moving&&!reduced?Math.sin(state.steps*2.1)*1.4:0;
    const colors={h:'#242722',s:'#bf9474',j:'#798673',w:'#cec8ad',p:'#343e36',b:'#c2bda5'};
    const px=2.5;ctx.translate(-11.25,-28);if(state.direction==='left'){ctx.translate(22.5,0);ctx.scale(-1,1);}
    sprite.forEach((row,iy)=>[...row].forEach((c,ix)=>{if(c==='.')return;ctx.fillStyle=colors[c];const shift=iy>9?(ix<4?walk:-walk):0;ctx.fillRect(ix*px,iy*px+shift,px,px);}));
    ctx.fillStyle=gold;ctx.fillRect(21,18,3,4);glow(22,20,17,.18);ctx.restore();
    if(state.carried){ctx.save();ctx.translate(x,y+22);ctx.globalAlpha=.75;ctx.strokeStyle=gold;ctx.lineWidth=1;const cached=carriedPaths[state.carried];if(cached){ctx.scale(.4,.4);ctx.translate(-20,-20);cached.forEach(p=>ctx.stroke(p));}ctx.restore();}
  }
  // Keep carried emblems as simple, original vector paths, also used by the accessible symbol list.
  const carriedPaths={bike:[new Path2D('M8 33C9 20 32 28 32 13M24 13h8v8')],mic:[new Path2D('M20 5v9m0 12v9M5 20h9m12 0h9M9 9l6 6m10 10 6 6M9 31l6-6m10-10 6-6')],books:[new Path2D('M20 12c-6-5-11-4-15-3v22c5-1 10-1 15 4 5-5 10-5 15-4V9c-4-1-9-2-15 3v23')],quotes:[new Path2D('M8 25c0-8 1-12 7-15M26 25c0-8 1-12 7-15')],mat:[new Path2D('M6 32h28M20 32V12m-9 8 9-8 9 8M20 12V5')],mail:[new Path2D('m5 13 15 13 15-13M5 32h30V9H5z')],desk:[new Path2D('M9 11H31L20 31Z')]};
  let lastTime=performance.now();
  function frame(time){
    const dt=Math.min(50,time-lastTime);lastTime=time;const lerp=reduced?1:1-Math.exp(-dt/65);
    state.drawX+=(state.x-state.drawX)*lerp;state.drawY+=(state.y-state.drawY)*lerp;state.cameraX+=(state.drawX-state.cameraX)*lerp;state.cameraY+=(state.drawY-state.cameraY)*lerp;
    ctx.clearRect(0,0,state.width,state.height);const [px,py]=point(state.drawX,state.drawY);
    glow(px,py,state.unit*3.2,.065);
    for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
      const distance=Math.hypot(x-state.drawX,y-state.drawY),[sx,sy]=point(x,y);
      if(distance>4||sx<0||sx>state.width||sy<0||sy>state.height)continue;
      ctx.globalAlpha=Math.max(0,(1-distance/4)*.24);ctx.fillStyle='#a7a48b';ctx.fillRect(sx-1,sy-1,2,2);
    }
    ctx.globalAlpha=1;
    if(state.order.length>1){ctx.save();ctx.globalAlpha=.15;ctx.setLineDash([2,6]);line(state.order.map(id=>{const o=objects.find(o=>o.id===id);return point(o.x,o.y);}),gold,.8);ctx.restore();}
    state.footprints.forEach((p,i)=>{const age=time-p.t;if(age>14000)return;const [x,y]=point(p.x,p.y);ctx.globalAlpha=(1-age/14000)*.2;line([[x-3,y+3],[x-3,y+6]],gold,1.5);line([[x+3,y+1],[x+3,y+4]],gold,1.5);});ctx.globalAlpha=1;
    objects.filter(o=>o.y<=state.drawY).forEach(o=>drawObject(o,time));drawPerson(time);objects.filter(o=>o.y>state.drawY).forEach(o=>drawObject(o,time));
    // A single edge glimmer keeps even a small phone viewport navigable.
    if(state.moved&&!state.near){const candidate=objects.filter(o=>!state.visited.has(o.id)).sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0];if(candidate){let [x,y]=point(candidate.x,candidate.y);const margin=28;if(x<margin||x>state.width-margin||y<margin||y>state.height-margin){x=Math.max(margin,Math.min(state.width-margin,x));y=Math.max(margin,Math.min(state.height-margin,y));glow(x,y,16,.14);circle(x,y,1,gold,1,gold);}}}
    raf=requestAnimationFrame(frame);
  }
  update();raf=requestAnimationFrame(frame);
})();
