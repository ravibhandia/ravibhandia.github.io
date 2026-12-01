/* A one-screen view of the existing guide. Its drill data, canvas and playback state stay shared. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const days = {a:'Pancake + hamstrings', b:'Ankles + squat', c:'Hip rotation + control',daily:'Pelvic-floor relaxation'};
  const dayLabel = d => d==='daily'?'Everyday':'Mobility '+d.toUpperCase();
  const openingCues = {squat:'Rise a few inches and settle, with both heels down.',swoop:'Let the chest travel forward between the hands.',breath:'Keep the pelvis still. Fully relax on the inhale.'};
  const doubleDoses = {bridge:['Glute bridge','Side plank'],calf_tib:['Tibialis raise','Calf raise']};
  function doses(entry) {
    const [name,raw,kind]=entry, parts=raw.split(/\s+\+\s+/);
    const daily=window.EverydayMobility?.byKind[kind];
    if(daily)return [[daily.each?'Holds per side':'Holds','1 (up to 3)'],['Hold time',daily.seconds+' sec']];
    if(parts.length>1) return parts.map((part,i)=>{
      const [n,q]=part.split(/\s*×\s*/);
      return [(doubleDoses[kind]||name.split(/\s*\+\s*/))[i],n+' sets × '+q+(/sec/.test(q)?'':' reps')];
    });
    const match=/^(\d+)\s*×\s*([\d–-]+)\s*(sec)?(?:\s+per\s+(.+))?$/.exec(raw);
    if(!match)return [['Dose',raw]];
    const [,sets,amount,sec,per]=match;
    return [['Sets',sets],[(sec?'Hold':'Reps')+(per?' per '+per:''),amount+(sec?' sec':'')]];
  }
  const fetched = new Map();
  function script(file) {
    if(!fetched.has(file)) fetched.set(file,new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=new URL('../js/'+file,document.baseURI).href;s.onload=resolve;
      s.onerror=()=>{fetched.delete(file);s.remove();reject(new Error(file+' is unavailable'));};document.head.append(s);
    }));
    return fetched.get(file);
  }
  function init(guide) {
    const modal=get('mobility-session');
    if(!modal || typeof modal.showModal!=='function')return;
    const root=guide.root, pose=root.querySelector('.pose'), original=pose.parentElement, reading=modal.querySelector('.ms-reading');
    const primer=Array.from(root.querySelectorAll('#mobility-primer ol li')).map(li=>{
      const link=li.querySelector('[data-primer-move]'),p=li.querySelector('p'),strong=p.querySelector('strong');
      return {id:link.dataset.primerMove,name:link.textContent.trim(),dose:strong.textContent.trim().replace(/\.$/,''),
        setup:p.textContent.slice(strong.textContent.length).trim(),cue:openingCues[link.dataset.primerMove]};
    });
    const picker=get('ms-picker'),entryButton=root.querySelector('[data-start-session="routine"]');
    const openerGroup=document.createElement('optgroup');openerGroup.label='Training opening round (A, B, C)';
    primer.forEach(step=>openerGroup.append(new Option(step.name,'p/'+step.id)));picker.append(openerGroup);
    Object.keys(days).forEach(d=>{
      const group=document.createElement('optgroup');group.label=dayLabel(d)+' · '+days[d];
      guide.data[d].forEach((e,i)=>group.append(new Option((i+1)+'. '+e[0],d+'/'+i)));picker.append(group);
    });
    let day='a',index=0,primerIndex=-1,playing=false,trigger=null,ownedEntry=false,inSession=false;
    let phase=0,last=null,raf=0,model=null,loading=null,failed=false;
    const motionLabel=()=>{get('ms-play').textContent=playing?'Pause':'Play';get('ms-play').setAttribute('aria-label',playing?'Pause demonstration':'Play demonstration');};
    function drawOpening() {
      if(!inSession||primerIndex<0||!model)return;
      const id=primer[primerIndex].id,def=OpeningMotion.moves[id];
      model.draw(OpeningMotion.pose(id,phase),def,id==='breath'?.68:.52,.23);
    }
    function frame(t) {
      raf=0;if(!inSession||primerIndex<0||!playing||!model||document.hidden){last=null;return;}
      if(last!==null)phase=(phase+(t-last)/OpeningMotion.moves[primer[primerIndex].id].duration)%1;
      last=t;drawOpening();raf=requestAnimationFrame(frame);
    }
    function clock() {
      if(raf)cancelAnimationFrame(raf);raf=0;last=null;
      if(inSession&&primerIndex>=0&&playing&&model&&!document.hidden)raf=requestAnimationFrame(frame);
    }
    function openingRenderer() {
      if(model)return Promise.resolve();
      if(loading)return loading;
      loading=(async()=>{
        await script('mobility-opening-poses.js');
        if(!window.THREE)throw new Error('Missing pose library');
        try {
          if(!window.Mobility3D?.available)throw new Error('Use the illustrated guide');
          if(!window.OpeningStudio)await script('mobility-opening-studio.js');model=OpeningStudio.create(get('ms-studio'));
          get('ms-studio').hidden=false;get('ms-ink').hidden=true;
        } catch {
          await Promise.all([script('vendor/zdog-1.1.3.min.js'),script('mobility-opening-ink.js')]);
          model=OpeningInk.create(get('ms-ink'));get('ms-studio').hidden=true;get('ms-ink').hidden=false;
        }
        failed=false;
      })().catch(()=>{failed=true;}).finally(()=>{loading=null;});
      return loading;
    }
    function setSafety(on) {
      get('ms-notes').setAttribute('aria-expanded',String(on));get('ms-notes').textContent=on?'Show setup':'Safety notes';
      get('ms-safety').hidden=!on;get('ms-instructions').hidden=on;reading.scrollTop=0;
    }
    function values(rows) {
      const dl=get('ms-dose');dl.replaceChildren();
      rows.forEach(([label,value])=>{
        const box=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
        dt.textContent=label;dd.textContent=value;box.append(dt,dd);dl.append(box);
      });
    }
    function urlFor(on) {
      const u=new URL(location.href);u.searchParams.set('mobility',day);u.searchParams.set('exercise',String(index+1));
      if(on)u.searchParams.set('session','1');else u.searchParams.delete('session');
      if(on&&primerIndex>=0)u.searchParams.set('primer',primer[primerIndex].id);else u.searchParams.delete('primer');
      return u;
    }
    function writeURL(method,on) {
      try {const state={...(history.state||{})};if(on&&ownedEntry)state.mobilitySessionEntry=true;else delete state.mobilitySessionEntry;
        history[method](state,'',urlFor(on));} catch {/* File viewers may restrict history. The session still works. */}
    }
    function show(write=true) {
      const op=primerIndex>=0, e=guide.data[day][index], o=primer[primerIndex], title=op?o.name:e[0];
      const pos=op?'Opening round · '+(primerIndex+1)+' of '+primer.length:dayLabel(day)+' · '+(index+1)+' of '+guide.data[day].length;
      const selection=guide.selection();
      if(!op&&(selection.day!==day||selection.index!==index))guide.select(day,index);
      guide.suspend(op);guide.play(!op&&playing);
      get('ms-guide').hidden=op;get('ms-opener').hidden=!op;
      get('ms-title').textContent=title;get('ms-position').textContent=pos;
      get('ms-announcement').textContent=pos+'. '+title;
      picker.value=op?'p/'+o.id:day+'/'+index;
      values(op?[['Rounds','1'],['Per round',o.dose]]:doses(e));
      get('ms-description').textContent=op?o.setup:(guide.setup[e[2]]||e[3]);get('ms-cue').textContent=op?o.cue:e[3];
      get('ms-avoid').textContent=op?'Forced range, painful wrist positions or breath-holding.':e[4];
      get('ms-stop').textContent=op?'Stop for joint pain, pinching or dizziness. Skip the loaded squat if your ankle is painful or unstable.':get('pain').textContent;
      setSafety(false);phase=0;clock();motionLabel();
      get('ms-prev').disabled=(op&&primerIndex===0)||(!op&&day==='daily'&&index===0);
      get('ms-side').hidden=op||!window.EverydayMobility?.byKind[e[2]]?.each;
      get('ms-next').textContent=op?(primerIndex===primer.length-1?'Start drills':'Next move'):(index===guide.data[day].length-1?'Finish session':'Next drill');
      get('ms-play').disabled=false;get('ms-restart').disabled=false;
      if(op) {
        [get('ms-studio'),get('ms-ink')].forEach(c=>c.setAttribute('aria-label',title+' demonstration'));
        get('ms-visual-status').hidden=Boolean(model);get('ms-visual-status').textContent='Loading demonstration…';
        openingRenderer().then(()=>{
          if(!inSession||primerIndex<0)return;
          get('ms-visual-status').hidden=!failed;
          if(failed){get('ms-visual-status').textContent='Demo unavailable. The dose and movement cues are below.';get('ms-play').disabled=get('ms-restart').disabled=true;}
          drawOpening();clock();
        });
      }
      if(write)writeURL('replaceState',true);
    }
    function enter(button,fromURL=false) {
      if(inSession)return;
      const current=guide.selection(),p=new URLSearchParams(location.search);
      day=current.day;index=current.index;trigger=button||entryButton;
      const intent=button?.dataset.startSession;
      if(intent==='daily')index=0;
      primerIndex=fromURL?(p.has('primer')?primer.findIndex(o=>o.id===p.get('primer')):p.has('exercise')?-1:0):
        (intent==='opening'||(intent==='routine'&&!current.explicit)?0:-1);
      if(day==='daily')primerIndex=-1;
      playing=!guide.reduced.matches&&guide.isPlaying();
      inSession=true;ownedEntry=fromURL?Boolean(history.state?.mobilitySessionEntry):true;
      root.ownerDocument.documentElement.classList.add('ms-open');
      modal.showModal();get('ms-guide').append(pose);pose.setAttribute('aria-live','off');
      show(false);if(!fromURL)writeURL('pushState',true);
      get('ms-title').focus({preventScroll:true});
    }
    function exit(useBack=true) {
      if(!inSession)return;
      const back=useBack&&ownedEntry&&history.state?.mobilitySessionEntry;
      inSession=false;clock();guide.suspend(false);
      original.insertBefore(pose,original.firstChild);pose.setAttribute('aria-live','polite');
      modal.close();document.documentElement.classList.remove('ms-open');
      guide.play(playing&&!guide.reduced.matches);trigger?.focus({preventScroll:true});
      if(back){pendingExit={day,index};history.back();}
      else if(useBack)writeURL('replaceState',false);
    }
    let pendingExit=null;
    function restoreFromHistory() {
      const p=new URLSearchParams(location.search);
      if(pendingExit){({day,index}=pendingExit);pendingExit=null;writeURL('replaceState',false);return;}
      const d=Object.hasOwn(days,p.get('mobility'))?p.get('mobility'):'a';
      const n=Number(p.get('exercise')),i=Number.isInteger(n)&&n>=1&&n<=guide.data[d].length?n-1:0;
      if(p.get('session')==='1'){
        guide.select(d,i);
        if(!inSession)enter(null,true);
        else{day=d;index=i;primerIndex=d==='daily'?-1:primer.findIndex(o=>o.id===p.get('primer'));show(false);}
      }else{
        if(inSession){exit(false);writeURL('replaceState',false);return;}
        const current=guide.selection();if(current.day!==d||current.index!==i)guide.select(d,i);
      }
    }
    root.querySelector('.session-entry').hidden=false;
    root.querySelectorAll('[data-start-session]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>enter(b));});
    picker.addEventListener('change',()=>{
      const [d,n]=picker.value.split('/');
      if(d==='p'){if(day==='daily'){day='a';index=0;guide.select(day,index);}primerIndex=primer.findIndex(o=>o.id===n);}else{day=d;index=Number(n);primerIndex=-1;}
      show();
    });
    get('ms-next').onclick=()=>{
      if(primerIndex>=0){if(++primerIndex===primer.length)primerIndex=-1;}
      else if(index<guide.data[day].length-1)index++;else {exit();return;}
      show();
    };
    get('ms-prev').onclick=()=>{
      if(primerIndex>0)primerIndex--;else if(primerIndex<0&&index>0)index--;else if(primerIndex<0&&day!=='daily')primerIndex=primer.length-1;
      show();
    };
    get('ms-play').onclick=()=>{playing=!playing;if(primerIndex<0)guide.play(playing);motionLabel();clock();};
    get('ms-restart').onclick=()=>{if(primerIndex<0)guide.restart();else{phase=0;drawOpening();clock();}};
    get('ms-notes').onclick=()=>setSafety(get('ms-safety').hidden);
    get('ms-exit').onclick=()=>exit();modal.addEventListener('cancel',e=>{e.preventDefault();exit();});
    window.addEventListener('popstate',restoreFromHistory);
    document.addEventListener('visibilitychange',clock);
    const onPref=e=>{if(inSession&&e.matches){playing=false;guide.play(false);motionLabel();clock();}};
    if(guide.reduced.addEventListener)guide.reduced.addEventListener('change',onPref);else guide.reduced.addListener(onPref);
    if(window.ResizeObserver)new ResizeObserver(drawOpening).observe(get('ms-opener'));
    if(new URLSearchParams(location.search).get('session')==='1')enter(null,true);
  }
  window.MobilitySession={init};
})();
