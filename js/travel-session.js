/* One ordered list drives the plan, jump menu and player. */
(() => {
  'use strict';
  const {plans,moves,groups}=window.TravelWorkouts;
  const $=id=>document.getElementById(id);
  const create=(tag,copy,cls)=>{
    const n=document.createElement(tag);
    if(copy)n.textContent=copy;
    if(cls)n.className=cls;
    return n;
  };
  const button=(label,fn)=>{const b=create('button',label);b.type='button';b.onclick=fn;return b;};
  const modal=$('session'),original=$('original'), demo=window.TravelDemo;
  const canPlay=typeof modal.showModal==='function';
  let planId,rounds,plan,steps,index,trigger,adjusted=false,owned=false;
  const minutes=n=>n===60?'1 min':n+' sec';
  const duration=n=>planId==='quick'?15:planId==='abs'?3+6*n:n===2?30:40;
  const strength=()=>!!plan.pairs && planId!=='abs';
  const skills=()=>!!plan.skills && $('skill').checked;
  const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const doseOf=item=>item.dose||moves[item.id].dose;
  let pendingStep;
  function write(method,inPlayer){
    cancelAnimationFrame(pendingStep);
    const u=new URL(location.href);
    u.searchParams.set('plan',planId);
    u.hash='';
    if(planId!=='quick')u.searchParams.set('rounds',rounds);else u.searchParams.delete('rounds');
    if(skills())u.searchParams.set('skills','1');else u.searchParams.delete('skills');
    if(inPlayer){u.searchParams.set('session','1');u.searchParams.set('step',index+1);}
    else {u.searchParams.delete('session');u.searchParams.delete('step');}
    try{history[method]({travelSession:inPlayer&&owned},'',u);}catch{owned=false;}
  }
  function choose(id,n,addSkills,save=true){
    planId=Object.hasOwn(plans,id)?id:'full';plan=plans[planId];
    rounds=planId==='quick'?2:n===2||n===3?n:planId==='abs'?3:2;
    $('skill').checked=!!plan.skills&&addSkills;
    $('add-skill').hidden=!plan.skills;
    for (const b of $('choices').children)b.setAttribute('aria-pressed',String(b.dataset.id===planId));
    const hard=planId==='abs'&&rounds===3;
    $('tag').textContent=hard?'Hard · floor only':plan.tag;
    $('plan-name').textContent=plan.name;
    $('about').textContent=hard?'45 seconds on, 15 off. Slow curls, long-lever planks, side plank dips, dead bugs and hollow leg switches.':plan.about;
    $('lengths').replaceChildren();
    $('lengths').hidden=planId==='quick';
    if(planId!=='quick')for(const count of [2,3]){
      const b=button(duration(count)+' min · '+(planId==='abs'?(count===3?'Hard':'Scaled'):count+' rounds'),()=>{
        choose(planId,count,skills());$('lengths').children[count-2].focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',String(rounds===count));$('lengths').append(b);
    }
    $('fit').textContent=plan.fit+(skills()?' Skills: pike holds by default. For trained handstands, use only safe right-leg entries and exits, no cartwheels. Skip the third attempt on Friday.':'');
    if(hard)$('fit').textContent='Three rounds per pair. Aim for 8/10 effort by round three. Too easy? Reach farther on the plank or slow the curl to a four-count descent. '+plan.fit;
    $('begin').textContent='Start session · '+(strength()?'~':'')+(duration(rounds)+(skills()?5:0))+' min';
    $('format').textContent=strength()?
      'Finish both exercises, then rest 75 seconds. Repeat the pair before doing the ab set once. Tap any movement to begin there.':
      'Start the timer for automatic changes. Finish the target, then rest for the remaining time. Tap any movement to begin there.';
    $('research').open=false;
    build(groups(plan,rounds,skills()));
    if(!modal.open)demo.show(hard?'switch':plan.hero);
    if(save)write('replaceState',false);
  }
  function build(sections){
    steps=[];$('outline').replaceChildren();$('jump').replaceChildren();
    sections.forEach(group=>{
      const start=steps.length, card=create('section',null,'work-block');
      const heading=create('h3',group.name);
      const isPair=group.repeat>1;
      const total=group.items.reduce((a,i)=>a+(i.seconds||0)+(i.rest||0),0);
      heading.append(create('span',isPair?group.repeat+' rounds':Math.round(total/60)+' min'));
      card.append(heading);
      const opt=document.createElement('optgroup');opt.label=group.name;$('jump').append(opt);
      function push(item,round,extra=false){
        const m=moves[item.id],pos=steps.length;
        const part=extra?'Abs after '+group.name.toLowerCase():group.name;
        const stage=part+(isPair&&!extra?' · '+round+'/'+group.repeat:'');
        const title=m.name;
        const step={...item,title,stage,round,of:extra?1:group.repeat,dose:doseOf(item)};
        steps.push(step);
        opt.append(new Option((isPair&&!extra?'R'+round+' · ':'')+(extra?'Abs · ':'')+title,pos));
        if(item.rest)steps.push({resting:true,seconds:item.rest,stage,round,title:'Rest',id:item.id});
        if(round!==1)return;
        const row=button('',()=>enter(pos,row));
        const label=create('span',title);
        if(extra)label.prepend(create('small','Then · abs × 1'));
        row.append(label,create('span',item.seconds?minutes(item.seconds)+(item.rest?' / '+item.rest+' off':''):step.dose));
        row.className='exercise-row';row.disabled=!canPlay;
        if(!canPlay)row.append(create('span',m.setup+' '+m.cue));
        card.append(row);
      }
      for(let n=1;n<=group.repeat;n++)group.items.forEach(item=>push(item,n));
      if(group.core)push({id:group.core},1,true);
      if(steps.length>start)$('outline').append(card);
    });
    const work=steps.filter(s=>!s.resting);
    work.forEach((s,i)=>{s.number=i+1;s.count=work.length;});
  }
  // Countdown and demonstration playback are deliberately independent.
  let remaining=0,deadline=0,interval=null;
  function updateTime(){
    const s=steps[index];
    if(!s.resting&&!adjusted){
      let prompt;
      if(s.id==='long'&&s.seconds===45)prompt=remaining>25000?'Brace · set 1 of 2':remaining>20000?'Rest on knees · 5s':'Brace · set 2 of 2';
      if(s.id==='knees')prompt=remaining>25000?'Left · 15 sec':remaining>15000?'Switch sides · 10 sec':'Right · 15 sec';
      if(s.id.endsWith('Dip')&&remaining<=5000)prompt='Hold a straight line';
      if(prompt||s.id.endsWith('Dip'))$('dose').textContent=(prompt||s.dose)+' · '+s.rest+'s rest';
    }
    $('remaining').textContent=clockText(Math.max(0,Math.ceil(remaining/1000)));
    $('run').textContent=interval!==null?'Pause':remaining===0?'Repeat':remaining<steps[index].seconds*1000?'Resume':'Start timer';
  }
  function pause(){
    if(interval!==null){
      remaining=Math.max(0,deadline-performance.now());clearInterval(interval);interval=null;updateTime();
    }
  }
  function tick(){
    remaining=Math.max(0,deadline-performance.now());updateTime();
    if(remaining>0)return;
    pause();
    if(index+1===steps.length){show(steps.length);return;}
    const next=steps[index+1];
    // A timed warm-up must never put someone straight into a strength set or an inversion.
    const runNext=!!next.seconds&&!(next.stage==='Optional skills'&&steps[index].stage!==next.stage);
    show(index+1,runNext);
  }
  function run(){
    if(!remaining)remaining=steps[index].seconds*1000;
    deadline=performance.now()+remaining;interval=setInterval(tick,150);updateTime();
  }
  function notes(on){
    adjusted=on;
    const s=steps[index],m=moves[s.id];
    $('adjust').textContent=on?'Setup':'Adjust';$('adjust').setAttribute('aria-expanded',String(on));
    $('setup').textContent=on?m.adjust:m.setup;
    $('cue').textContent=on?'Stop for pinching, spreading pain, numbness or instability.':m.cue;
    $('setup').parentElement.scrollTop=0;
  }
  function show(pos,auto=false,save=true){
    pause();index=Math.min(steps.length,Math.max(0,pos));
    const done=index===steps.length,s=steps[index],up=steps[index+1],rest=!!s?.resting;
    const current=rest?up:s;
    const title=done?'Session complete':rest?'Rest · '+minutes(s.seconds):s.title;
    const timed=!!s?.seconds;
    $('move-title').textContent=title;
    $('counter').textContent=plan.name+' · '+(done?'Done':current.number+' of '+current.count);
    $('stage').textContent=done?'Finish':s.stage;
    $('progress').max=steps.length;$('progress').value=Math.min(index+1,steps.length);
    $('jump').value=String(done?steps.length-1:rest?index+1:index);
    $('announce').textContent=title+(done?'':rest?'. Up next: '+up.title:'. '+s.dose);
    $('timer').hidden=!timed;
    $('prev').disabled=!index;
    $('next').textContent=done?'Back to plan':rest?'Skip rest':index===steps.length-1?'Finish':up.resting?'Rest · '+minutes(up.seconds):'Next';
    $('adjust').hidden=rest||done;
    $('screen').hidden=done;modal.classList.toggle('done',done);
    if(done||rest){
      $('dose').textContent=done?'Check in':('Next: '+up.title);
      $('setup').textContent=done?'Take a moment to notice how your hips, back and shoulders feel.':moves[up.id].setup;
      $('cue').textContent=done?'If symptoms are worse later or tomorrow, reduce the next session.':'Next set · '+up.dose;
      $('setup').parentElement.scrollTop=0;
      if(done)demo.stop();else demo.show(up.id);
    }else{
      $('dose').textContent=s.dose+(s.rest?' · '+s.rest+'s rest':'');
      notes(false);demo.show(s.id);
    }
    if(timed){remaining=s.seconds*1000;updateTime();if(auto)run();}
    // Coalesce rapid jumps; WebKit rate-limits frequent history changes.
    if(save){
      cancelAnimationFrame(pendingStep);
      pendingStep=requestAnimationFrame(()=>write('replaceState',true));
    }
  }
  function enter(pos,b,restore=false){
    trigger=b||$('begin');owned=restore?!!history.state?.travelSession:true;
    if(!restore)write('replaceState',false);
    document.documentElement.classList.add('in-travel');modal.showModal();$('screen').append($('studio'));
    show(pos,false,false);if(!restore)write('pushState',true);
    $('move-title').focus({preventScroll:true});
  }
  function close(back=true){
    cancelAnimationFrame(pendingStep);
    pause();demo.stop();modal.close();$('preview').append($('studio'));
    document.documentElement.classList.remove('in-travel');
    demo.show(planId==='abs'&&rounds===3?'switch':plan.hero);trigger?.focus({preventScroll:true});
    if(back&&owned&&history.state?.travelSession)history.back();else if(back)write('replaceState',false);
  }
  function restore(){
    const u=new URL(location.href);
    if(modal.open)close(false);
    const p=u.searchParams;
    choose(p.get('plan'),Number(p.get('rounds')),p.get('skills')==='1',false);
    if(u.hash&&document.getElementById(u.hash.slice(1))?.closest('#original'))original.open=true;
    if(canPlay&&p.get('session')==='1')enter(Math.max(0,Math.min(steps.length,(parseInt(p.get('step'),10)||1)-1)),null,true);
  }
  for (const [id,p] of Object.entries(plans)){
    const b=button(p.name,()=>choose(id,undefined,false));b.dataset.id=id;$('choices').append(b);
  }
  $('skill').onchange=()=>choose(planId,rounds,$('skill').checked);
  $('begin').onclick=()=>enter(0,$('begin'));
  $('begin').hidden=!canPlay;
  $('prev').onclick=()=>show(index-1);
  $('next').onclick=()=>{if(index===steps.length)close();else show(index+1,!!steps[index+1]?.resting);};
  $('jump').onchange=e=>show(Number(e.target.value));
  $('exit').onclick=()=>close();
  $('adjust').onclick=()=>{pause();notes(!adjusted);if(steps[index].seconds)updateTime();};
  $('run').onclick=()=>interval===null?run():pause();
  $('reset').onclick=()=>{pause();remaining=steps[index].seconds*1000;updateTime();};
  modal.oncancel=e=>{e.preventDefault();close();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('popstate',restore);
  original.open=false;$('travel').hidden=false;restore();
})();
