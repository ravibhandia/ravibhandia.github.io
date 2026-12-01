/* Everyday relaxation. Content, timing and joint positions are shared by the guide, session and fallback. */
(() => {
  'use strict';
  const drills=[
    {id:'daily_chest',name:'Knee to chest',each:true,seconds:30,
      setup:'Lie on your back with both legs long. Bend one knee and cradle the shin or the back of the thigh with both hands.',
      cue:'Draw the knee toward the same-side ribs. Let your head and other leg rest on the mat.',
      avoid:'Lifting your head or pulling the knee into a pinch.',desc:'One knee bends straight toward the chest while the opposite leg stays long on the floor.'},
    {id:'daily_diagonal',name:'Knee to opposite shoulder',each:true,seconds:30,
      setup:'Lie on your back. Bend one knee, support it with your hands and guide it diagonally toward the opposite shoulder.',
      cue:'Keep both shoulders down. The knee moves diagonally rather than straight up.',
      avoid:'Forcing the knee across or tugging through hip pain.',desc:'A bent knee crosses the midline toward the opposite shoulder; the other leg rests long.'},
    {id:'daily_four',name:'Foot and knee up (figure four)',each:true,seconds:30,
      setup:'Lie on your back with knees bent. Rest one ankle on the opposite thigh, just above the knee. Reach behind the supporting thigh.',
      cue:'Draw the supporting thigh toward you. Let the crossed knee point out to the side.',
      avoid:'Placing the ankle on the kneecap or pushing the crossed knee away.',desc:'One ankle rests across the opposite thigh. Both legs come toward the torso together, keeping the figure-four shape.'},
    {id:'daily_twist',name:'Knee over to hand (lying twist)',each:true,seconds:30,
      setup:'Lie on your back. Bend one knee and guide it across your body toward the opposite hand. Leave the other leg long.',
      cue:'Let the pelvis roll and the shoulders stay heavy. The knee does not need to reach the floor.',
      avoid:'Pinning the knee down or forcing your back to twist.',desc:'The pelvis gently rolls, bringing one bent knee across the body toward the opposite hand. The shoulders remain on the mat.'},
    {id:'daily_child',name:'Child’s pose',seconds:30,
      setup:'Start on hands and knees. Bring your feet close together, open the knees comfortably and reach your hands forward.',
      cue:'Ease your hips toward your heels. Rest your forehead on the mat or a cushion and breathe into your belly.',
      avoid:'Forcing your hips to your heels or staying on sore knees.',desc:'From a kneeling position with wide knees and close feet, the hips settle back and the chest lowers between the thighs.'},
    {id:'daily_flat',name:'Flat frog (reclined butterfly)',seconds:30,
      setup:'Lie on your back with knees bent. Bring the soles of your feet together at a comfortable distance from your hips.',
      cue:'Let the knees fall apart under their own weight. Use cushions under the thighs if that feels better.',
      avoid:'Pressing on the knees or forcing the heels closer.',desc:'The person lies face up with the feet together. Both knees open out to the sides while the torso and heels stay on the mat.'},
    {id:'daily_baby',name:'Happy baby',seconds:30,
      setup:'Lie on your back and bend both knees. Reach inside the knees to hold the inner edges of your feet, or support the backs of the thighs.',
      cue:'Let the knees widen toward the armpits and the soles face up. Keep your head relaxed.',
      avoid:'Pulling so hard that the neck lifts or the hips pinch.',desc:'Both knees open beside the torso, with the lower legs pointing up. The hands reach the inner edges of the feet.'},
    {id:'daily_frog',name:'Relaxed frog (supported squat)',seconds:20,
      setup:'Only if your knees and ankles are comfortable: take a wide squat, turn the toes out slightly and rest your hands on the floor for support.',
      cue:'Settle between your heels. Let the elbows rest lightly inside the knees as you breathe.',
      avoid:'Bouncing or levering the knees apart. Skip this hold if deep squatting bothers your knees, ankles or hips.',desc:'A hand-supported squat lowers slightly between the heels and stays still; the elbows sit inside the open knees.'}
  ];
  const byKind=Object.fromEntries(drills.map(d=>[d.id,d]));
  const stop='Stop if: the stretch hurts, pinches or makes symptoms worse. Choose an easier position or skip it.';
  const duration=id=>byKind[id].seconds+5;
  function timing(id,phase){
    const hold=byKind[id].seconds,t=Math.max(0,Math.min(phase,1))*duration(id);
    const ease=v=>v*v*(3-2*v);
    if(t<2)return {amount:ease(t/2),label:'Ease in'};
    if(t<2+hold)return {amount:1,label:'Hold · '+Math.ceil(hold+2-t)+' s'};
    if(t<4+hold)return {amount:1-ease((t-2-hold)/2),label:'Ease out'};
    return {amount:0,label:'Set up'};
  }
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,n)=>a.map(v=>v*n), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
  const unit=a=>mul(a,1/(Math.hypot(...a)||1)), mix=(a,b,t)=>add(a,mul(sub(b,a),t));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)), lerp=(a,b,t)=>a+(b-a)*t;
  const along=(a,d,l)=>add(a,mul(unit(d),l));
  // Sagittal angle from the floor plus a lateral component, normalized to one unit.
  const polar=(a,z=0)=>[Math.cos(a)*Math.sqrt(1-z*z),Math.sin(a)*Math.sqrt(1-z*z),z];
  const sides=[['R',1],['L',-1]];
  function joint(a,b,l1,l2,hint){
    const axis=unit(sub(b,a)),d=Math.max(.001,Math.hypot(...sub(b,a))),h=unit(sub(hint,mul(axis,dot(hint,axis))));
    const reach=clamp((l1*l1-l2*l2+d*d)/(2*d),-l1,l1);
    return add(add(a,mul(axis,reach)),mul(h,Math.sqrt(Math.max(0,l1*l1-reach*reach))));
  }
  const upper=.77,lower=.70;
  function leg(p,k,thigh,shin,foot){
    const n=p['knee'+k]=along(p['hip'+k],thigh,upper);
    const a=p['ankle'+k]=along(n,shin,lower);p['toe'+k]=add(a,foot);
  }
  function arm(p,k,target,hint){
    const h=p['shoulder'+k],w=p['wrist'+k]=along(h,sub(target,h),Math.min(1.16,Math.hypot(...sub(target,h))));
    p['elbow'+k]=joint(h,w,.59,.58,hint);
  }
  function anchors(p){
    sides.forEach(([k,s])=>{p['hip'+k]=add(p.pelvis,[0,0,s*.19]);p['shoulder'+k]=add(p.shoulder,[0,0,s*.29]);});return p;
  }
  function supine(kind,t){
    const p=anchors({pelvis:[0,.21,0],shoulder:[-.83,.20,0],head:[-1.23,.16,0]});
    const rest={R:[.09,.135,.56],L:[.09,.135,-.56]};
    sides.forEach(([k,s])=>{leg(p,k,polar(-.055,s*.025),polar(-.10,s*.018),[.15,.17,0]);});
    if(kind==='daily_chest'||kind==='daily_diagonal'){
      const crossBody=kind==='daily_diagonal';
      leg(p,'R',polar(lerp(-.055,2.28,t),lerp(.025,crossBody?-.63:.06,t)),
        polar(lerp(-.1,crossBody?-.48:-.67,t),lerp(.018,crossBody?.58:.06,t)),mix([.15,.17,0],[.23,.04,.02],t));
      sides.forEach(([k,s])=>{
        const target=add(mix(p.kneeR,p.ankleR,.15),[-.055,.045,.085*s]);
        arm(p,k,mix(rest[k],target,t),[.22,.12,s]);
      });
    }else if(kind==='daily_four'){
      leg(p,'L',polar(lerp(.91,1.80,t),-.015),polar(lerp(-1.16,-.56,t),-.03),[.21,.035,-.015]);
      const ankle=p.ankleR=add(mix(p.hipL,p.kneeL,.84),[.01,.09,.065]);
      p.kneeR=joint(p.hipR,ankle,upper,lower,[.13,-.09,1]);p.toeR=add(ankle,[-.06,.045,-.23]);
      sides.forEach(([k,s])=>{
        const target=add(mix(p.hipL,p.kneeL,.79),[-.065,-.10,s*.085]);
        arm(p,k,mix(rest[k],target,t),[.30,.10,s]);
      });
    }else if(kind==='daily_twist'){
      p.hipR=add(p.hipR,[0,.14*t,-.10*t]);p.pelvis=mix(p.hipL,p.hipR,.5);
      const roll=1.85*t;
      leg(p,'R',[.065,Math.cos(roll),-Math.sin(roll)],unit(mix([.76,-.64,0],[.96,.015,-.26],t)),[.22,.05,-.03*t]);
      arm(p,'R',[-.76,.125,1.41],[-.25,.05,1]);
      arm(p,'L',mix(rest.L,add(p.kneeR,[0,.07,.015]),t),[.1,.02,-1]);
    }else if(kind==='daily_flat'){
      const angle=lerp(.17,1.43,t);
      sides.forEach(([k,s])=>{
        const ankle=p['ankle'+k]=[.55,.12,s*.092];
        p['knee'+k]=joint(p['hip'+k],ankle,upper,lower,[0,Math.cos(angle),s*Math.sin(angle)]);
        p['toe'+k]=add(ankle,[.21,.055,-s*.035]);arm(p,k,rest[k],[.42,.02,s]);
      });
    }else if(kind==='daily_baby'){
      sides.forEach(([k,s])=>{
        leg(p,k,unit(mix([-.34,.91,s*.20],[-.66,.36,s*.66],t)),unit(mix([.80,-.58,s*.06],[.025,.999,s*.04],t)),mix([.17,.06,0],[-.22,.02,-s*.035],t));
        const target=add(mix(p['ankle'+k],p['toe'+k],.57),[0,-.045,-s*.066]);
        arm(p,k,mix(add(mix(p['hip'+k],p['knee'+k],.65),[-.09,0,-s*.03]),target,t),[-.30,.05,s]);
      });
    }
    return p;
  }
  function child(t){
    const a=lerp(1.60,2.82,t),kneeX=.08,kneeY=.12,sag=Math.sqrt(upper*upper-.16*.16);
    const hip=[kneeX+sag*Math.cos(a),kneeY+sag*Math.sin(a),0],trunk=lerp(-.04,-.245,t);
    const shoulder=along(hip,polar(trunk),.83),p=anchors({pelvis:hip,shoulder,head:add(shoulder,[.34,.07,0])});
    sides.forEach(([k,s])=>{p['knee'+k]=[kneeX,kneeY,s*.35];p['ankle'+k]=[kneeX-.65,.115,s*.09];p['toe'+k]=[kneeX-.88,.065,s*.06];
      arm(p,k,[1.32,.09,s*.32],[.10,.52,s*.70]);});return p;
  }
  function frog(t){
    const hip=[lerp(-.24,-.44,t),lerp(.79,.50,t),0],shoulder=along(hip,polar(lerp(.48,.92,t)),.83);
    const p=anchors({pelvis:hip,shoulder,head:add(shoulder,[.20,.32,0])});
    sides.forEach(([k,s])=>{
      const ankle=p['ankle'+k]=[-.015,.11,s*.47];p['toe'+k]=[.27,.065,s*.55];
      p['knee'+k]=joint(p['hip'+k],ankle,upper,lower,[1,.03,s*.82]);
      arm(p,k,[.46,.095,s*.265],[-.80,.03,s*.45]);
    });return p;
  }
  let side='right';
  function pose(id,t,shown=side){
    const p=id==='daily_child'?child(t):id==='daily_frog'?frog(t):supine(id,t);
    if(!byKind[id].each||shown!=='left')return p;
    const mirrored={};for(const key of Object.keys(p)){
      const label=key.endsWith('L')?key.slice(0,-1)+'R':key.endsWith('R')?key.slice(0,-1)+'L':key;
      const [x,y,z]=p[key];mirrored[label]=[x,y,-z];
    }return mirrored;
  }
  // Each angle favors the landmark that matters: knee direction, ankle crossing, or floor contact.
  const eyes={daily_chest:[1.2,2.7,5.9],daily_diagonal:[4.7,5.5,1.6],daily_four:[4.7,6.2,-.7],
    daily_twist:[1.4,6.3,3.35],daily_child:[1.1,2.3,6],daily_flat:[-.9,5.2,4.4],daily_baby:[-2.6,3.5,5.4],daily_frog:[3.9,2.25,4.1]};
  function camera(id){
    const [x,y,z]=eyes[id],opposite=byKind[id].each&&side==='left';
    return {eye:[x,y,opposite?-z:z],target:[0,id==='daily_frog'?.89:.46,0]};
  }
  // Orthographic illustration for browsers without WebGL; no dependency on the Three.js bundle.
  const projections=new Map();
  function projector(id){
    const key=id+(byKind[id].each?side:'');if(projections.has(key))return projections.get(key);
    const c=camera(id),forward=unit(sub(c.eye,c.target)),right=unit(cross([0,1,0],forward)),up=unit(cross(forward,right));
    const project=v=>[dot(v,right),dot(v,up),dot(v,forward)];
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0;i<=8;i++)Object.values(pose(id,i/8)).forEach(v=>{const [x,y]=project(v);x0=Math.min(x0,x-.28);x1=Math.max(x1,x+.28);y0=Math.min(y0,y-.29);y1=Math.max(y1,y+.29);});
    const s=Math.min(350/(x1-x0),240/(y1-y0));
    const fn=v=>{const [x,y,z]=project(v);return [200+(x-(x0+x1)/2)*s,162-(y-(y0+y1)/2)*s,z];};projections.set(key,fn);return fn;
  }
  function svg(id,t){
    const p=pose(id,t),project=projector(id),j=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,project(v)]));
    const parts=[],draw=(z,str)=>parts.push([z,str]);
    function line(a,b,w,color){const v=j[a],u=j[b];draw((v[2]+u[2])/2,'<path d="M'+v[0]+' '+v[1]+'L'+u[0]+' '+u[1]+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>');}
    const near='var(--foreground)',far='var(--muted-foreground)';
    sides.forEach(([k])=>{const color=k==='R'?near:far,sock=byKind[id].each&&k===(side==='right'?'R':'L')?'#3988a6':color;
      line('hip'+k,'knee'+k,17,color);line('knee'+k,'ankle'+k,13,color);line('ankle'+k,'toe'+k,12,sock);
      line('shoulder'+k,'elbow'+k,12,color);line('elbow'+k,'wrist'+k,10,color);});
    line('pelvis','shoulder',36,near);line('shoulder','head',12,near);
    const h=j.head;draw(h[2],'<ellipse cx="'+h[0]+'" cy="'+h[1]+'" rx="15" ry="17" fill="'+near+'"/>');
    const mat=[[-1.75,0,-1.22],[1.68,0,-1.22],[1.68,0,1.22],[-1.75,0,1.22]].map(project);
    return '<polygon points="'+mat.map(a=>a[0]+','+a[1]).join(' ')+'" fill="var(--muted)" />'+parts.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('');
  }
  window.EverydayMobility={drills,byKind,stop,duration,timing,pose,camera,svg,get side(){return side;},switchSide(){side=side==='right'?'left':'right';}};
})();
