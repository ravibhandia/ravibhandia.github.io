/* Travel movements in the same proportions and materials as the mobility studio.
   The second renderer projects the same joint coordinates when WebGL is unavailable. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),stage=$('studio'),canvas=$('figure'),button=$('animate');
  const moves=window.TravelWorkouts.moves,T=window.THREE, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!T){
    canvas.hidden=button.hidden=true;$('illustration').hidden=false;
    window.TravelDemo={show:id=>{$('illustration').textContent=moves[id].setup;},stop(){}};return;
  }
  const v=(x,y,z=0)=>new T.Vector3(x,y,z),offset=(a,x,y,z=0)=>a.clone().add(v(x,y,z));
  const mix=(a,b,t)=>a.clone().lerp(b,t), {sin,cos,sqrt,PI}=Math;
  const arc=(a,r)=>v(r*cos(a),r*sin(a)),end=(p,a,r)=>p.clone().add(arc(a,r));
  const sides=[['L',1],['R',-1]];
  // Two linked segments, with the hint controlling which way the joint bends.
  function joint(a,b,hint,upper=.76,lower=.71){
    const axis=b.clone().sub(a),d=axis.length();axis.normalize();
    const along=(upper*upper-lower*lower+d*d)/(2*d);
    const side=hint.addScaledVector(axis,-hint.dot(axis)).normalize();
    return a.clone().addScaledVector(axis,along).addScaledVector(side,sqrt(Math.max(0,upper*upper-along*along)));
  }
  function body(hip,shoulder,angle){
    const p={kind:'daily_travel',pelvis:hip,shoulder,headAngle:angle,breath:0,head:end(shoulder,PI/2-angle,.36)};
    for(const [k,s] of sides){
      p['hip'+k]=offset(hip,0,0,s*.19);p['shoulder'+k]=offset(shoulder,0,0,s*.29);
    }
    return p;
  }
  function arm(p,k,w,hint,e){
    p['wrist'+k]=w;p['elbow'+k]=e||joint(p['shoulder'+k],w,hint,.56,.54);
  }
  function leg(p,k,a,toe,hint,knee){
    p['ankle'+k]=a;p['toe'+k]=toe;p['knee'+k]=knee||joint(p['hip'+k],a,hint);
  }
  function upright(id,t,wave){
    const split=id==='split',hinge=id==='hinge',calf=id==='calf',row=id==='row';
    const base=split?v(-.06,1.32-.54*t):hinge?v(-.42*t,1.565-.22*t):calf?v(.06*t,1.565+.13*t):
      id==='squat'||id==='pause'?v(-.48*t,1.565-.69*t):v(0,1.565);
    const angle=hinge?t*1.03:split?.08+.12*t:id==='squat'||id==='pause'?.46*t:0;
    const p=body(base,end(base,PI/2-angle,.84),angle*.72);
    for(const [k,s] of sides){
      const back=split&&s<0,step=id==='march'?Math.max(0,wave*s):0;
      const foot=v(split?(back?-.88:.60):calf?.08*t:0,back?.25:calf?.115+.13*t:.115,s*(split?.21:.25));
      const tip=calf?v(.24,.06,foot.z):offset(foot,back?.20:.23,back?-.19:-.055);
      if(step){
        const knee=end(p['hip'+k],-PI/2+1.24*step,.76),ank=offset(knee,-.08,.00-.704);
        leg(p,k,ank,offset(ank,.23,-.055),null,knee);
      }else leg(p,k,foot,tip,v(1,0,s*.07));
      const sh=p['shoulder'+k];
      if(row)continue;
      if(id==='circles')sh.add(v(.088*sin(2*PI*t),.092*t));
      if(split||id==='pause')arm(p,k,offset(sh,.37,-.10,-s*.23),v(.34,-1,s*.18));
      else{
        const theta=id==='squat'?t*1.50:id==='march'?-.50*wave*s:0;
        const w=end(sh,theta-PI/2,1.09);w.z+=s*.07;
        arm(p,k,w,v(-1,-.1,s*.2),mix(sh,w,.51));
      }
    }
    if(row){
      const w=v(.95-.64*t,2.04,.18);
      arm(p,'L',w,v(-1,-.75,.25));
      arm(p,'R',mix(p.elbowL,w,.83),v(.15,-1,-.65));
    }
    return p;
  }
  function supine(id,t,wave){
    const lift=id==='single'||id==='bridge'?t:0, curl=id==='reverse'?t:0, hollow=id==='switch'?1:id==='hollow'?t:0;
    const hip=v(.04-.14*lift-.035*curl,.212+.456*lift+.114*curl);
    const sh=v(-.80+.08*hollow,.205+.195*hollow);
    const p=body(hip,sh,-PI/2+.58*hollow);
    p.head=offset(sh,-.36+.05*hollow,-.034+.16*hollow);
    p.breath=id==='breathe'?t*.55:0;
    for(const [k,s] of sides){
      const h=p['hip'+k],q=p['shoulder'+k],z=h.z;
      if(['bug','reverse','hollow','switch'].includes(id)){
        const reach=id==='bug'||id==='switch'?Math.max(0,s*wave):0;
        const n=end(h,PI/2+.47*curl-(id==='switch'?1.47:1.16)*reach+.10*hollow,.76);
        const a=end(n,.47*curl-(id==='switch'?.14:.52)*reach,.71);
        leg(p,k,a,offset(a,.20,.084),null,n);
      }else if(id==='single'&&s===1){
        const n=end(h,1.38,.76),a=offset(n,.69,-.15);
        leg(p,k,a,offset(a,.215,.04),null,n);
      }else{
        const reach=id==='slide'?Math.max(0,s*wave):0;
        const a=v(.75+.742*reach,.115,z);
        leg(p,k,a,offset(a,.235,-.052+.19*reach),v(0,1,.06*s));
      }
      const w=id==='bug'?end(q,PI/2+1.27*Math.max(0,-s*wave),1.09):
        v(.23,.113+.33*hollow,q.z+s*.18);
      arm(p,k,w,v(-.1,.02,s),id==='bug'?mix(q,w,.5):null);
    }
    return p;
  }
  function support(id,t){
    const pike=id==='pike'||id==='pikePush',long=id==='long',scap=id==='scap';
    let hip,sh,angle;
    if(pike){
      const a=id==='pikePush'?1.27-.59*t:1.17+.10*t;
      hip=end(v(-.86,.212),a,1.466);
      sh=id==='pikePush'?end(hip,-.57-.16*t,.84):joint(hip,v(.60,.082),v(1,1),.84,1.10);
      angle=id==='pikePush'?2.18+.18*t:2.21;
    }else{
      const h=long?.25+.06*t:scap?.405-.065*t:.424-.289*t;
      hip=end(v(-1.25,.213),h,1.466);sh=end(hip,h,.84);angle=PI/2-h;
    }
    const p=body(hip,sh,angle);
    for(const [k,s] of sides){
      const a=v(pike?-.86:-1.25,.213,.18*s);
      leg(p,k,a,offset(a,.196,-.156),v(0,-1),mix(p['hip'+k],a,.517));
      const q=p['shoulder'+k];
      if(long){
        const e=v(1.167,.081,s*.29);arm(p,k,offset(e,.54,-.002),null,e);
      }else{
        const w=v(id==='pike'?.60:pike?.49:.826,.082,s*(id==='close'?.285:.356));
        arm(p,k,w,v(-1,0,s*(pike?.09:id==='close'?.16:.52)),scap||id==='pike'?mix(q,w,.505):null);
      }
    }
    return p;
  }
  function kneel(id,t,wave){
    const child=id==='child',a=PI/2+(child?1.24*t:0);
    const hip=end(v(-.33,.12),a,.756),sh=end(hip,child?-.24*t:id==='wrists'?-.09*t:0,.84);
    if(id==='wrists'){hip.x+=.18*t;sh.x+=.18*t;}
    const p=body(hip,sh,1.57+.22*(child?t:0));
    for(const [k,s] of sides){
      let n=v(-.33,.12,s*.19),ank=offset(n,-.70,-.014);
      const kick=id==='bird'?Math.max(0,s*wave):0;
      if(kick){
        n=end(p['hip'+k],-PI/2-PI/2*kick,.757);
        ank=end(n,PI+.035*kick,.704);
      }
      leg(p,k,ank,offset(ank,-.205,-.035),null,n);
      const reach=id==='bird'?Math.max(0,-s*wave):0;
      let w=end(p['shoulder'+k],-PI/2+(PI/2)*reach,.80+reach*.28);
      if(child)w=v(1.04,.08,s*.29);
      if(id==='wrists')w=v(.54,.08,s*.29);
      arm(p,k,w,v(-1,.15,s*.3),mix(p['shoulder'+k],w,.50));
    }
    return p;
  }
  function prone(t){
    const p=body(v(-.15,.21),v(.69,.226),PI/2);
    for(const [k,s] of sides){
      const a=v(-1.60,.115,.19*s);
      leg(p,k,a,offset(a,-.21,-.048),null,mix(p['hip'+k],a,.52));
      const q=p['shoulder'+k],e=offset(q,.56*cos(.25+1.90*t),.04,.56*s*sin(.25+1.90*t));
      arm(p,k,offset(e,.52*cos(.26+.32*t),.005,.52*s*sin(.26+.32*t)),null,e);
    }
    return p;
  }
  // Roll the whole local skeleton onto one side, so the shoulder and hip axes stack.
  function sidePlank(id,t){
    const knees=id==='knees',s=id.startsWith('right')?1:-1;
    if(id.endsWith('Dip'))t=.42+.58*t;
    const angle=knees?.56:.36;
    const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
      v(0,0,1),v(-s*cos(angle),sin(angle)),v(-sin(angle),-s*cos(angle))));
    const local=a=>a.clone().applyQuaternion(rot.clone().invert());
    const hip=v(.02,.35+(knees?.23:.33)*t),sh=v(-s*.79,.92);
    const p=body(local(hip),local(sh),0);
    for(const [k,d] of sides){
      const near=d===s, n=v(s*.718, (knees?.124:.17+.148*t)+(near?0:.24),0);
      const ankle=knees?offset(n,0,-.01,-.694):v(s*1.36,.112+(near?0:.15),0);
      leg(p,k,local(ankle),local(offset(ankle,0,-.015,.22)),null,local(n));
      if(near){const e=v(-s*.772,.081,.0);arm(p,k,local(offset(e,0,.004,.53)),null,local(e));}
      else arm(p,k,local(offset(hip,s*.14,.24,.14)),v(1,0,d));
    }
    p.rotation=rot;return p;
  }
  const standing=['march','circles','squat','hinge','split','pause','calf','row'];
  function pose(id,f){
    const wave=sin(2*PI*f),amount=.5-.5*cos(2*PI*f);
    const t=['long','left','right','knees','hollow','child','pike'].includes(id)?Math.min(1,amount*3):
      id==='pause'?Math.min(1,amount*1.55):amount;
    if(standing.includes(id))return upright(id,t,wave);
    if(['push','close','scap','pike','pikePush','long'].includes(id))return support(id,t);
    if(['wrists','child','bird'].includes(id))return kneel(id,t,wave);
    if(['right','left','knees','leftDip','rightDip'].includes(id))return sidePlank(id,t);
    if(id==='pull')return prone(t);
    if(id==='rock'||id==='ham')return mobility(id,t);
    return supine(id,t,wave);
  }
  function mobility(id,t){
    const rock=id==='rock',hip=rock?v(-.18-.5*t,.864-.20*t):v(-.43-.04*t,.859);
    const a=rock?1.54-.13*t:.14+.59*t;
    const sh=end(hip,PI/2-a,.84),p=body(hip,sh,a);
    for(const [k,s] of sides){
      const extended=k==='L';
      const n=v(rock?-.18:-.43,.114,s*.19),ank=extended?(rock?v(-.28,.122,1.46):v(.88,.11,.195)):offset(n,-.70,0);
      leg(p,k,ank,offset(ank,extended?.19:-.21,extended&&!rock?.17:-.047),null,extended?mix(p['hip'+k],ank,.52):n);
      const w=rock?v(.92,.081,s*.29):v(.11+.19*t,.68-.18*t,.19+s*.16);
      arm(p,k,w,v(-1,0,s*.6),rock?mix(p['shoulder'+k],w,.50):null);
    }return p;
  }

  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,35);
  const frames=new Map(),identity=new T.Quaternion();
  let renderer,rig,shadow,active,playing=!reduced.matches,phase=0,raf=0,last=null;
  function fallback(){
    renderer=null;canvas.hidden=true;$('illustration').hidden=false;
    $('illustration').setAttribute('role','img');
  }
  try{
    renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputEncoding=T.sRGBEncoding;
    scene.add(new T.HemisphereLight(0xfff4e4,0xb8c8cd,.89));
    const light=new T.DirectionalLight(0xfff5e5,1.12);light.position.set(2,5,3);scene.add(light);
    rig=OpeningStudio.character.create(scene);
    const mat=new T.Mesh(new T.BoxGeometry(4.05,.028,1.92),new T.MeshBasicMaterial({color:new T.Color(0xa6bbae).convertSRGBToLinear()}));
    mat.position.y=-.016;scene.add(mat);shadow=OpeningStudio.groundShadow(scene);
    canvas.addEventListener('webglcontextlost',()=>{fallback();render();});
  }catch{fallback();}
  function points(p){
    return Object.entries(p).filter(([,q])=>q?.isVector3)
      .map(([k,q])=>[k,p.rotation?q.clone().applyQuaternion(p.rotation):q.clone()]);
  }
  function fit(id){
    const above={row:.44,pull:1.16,rock:.68,bug:.46,bird:.43,slide:.53,reverse:.41,left:.28,right:.28,knees:.32};
    const yaw={row:1.0,pull:.16,rock:.93,split:.47,left:.36,right:-.36,knees:.47,bug:-.28,slide:.37,single:.38};
    const view=id.replace('Dip','');
    const a=yaw[view]??(standing.includes(id)?.50:.26),b=above[view]??(standing.includes(id)?.18:.29);
    camera.position.set(7*sin(a)*cos(b),7*sin(b),7*cos(a)*cos(b));
    camera.lookAt(0,0,0);camera.updateMatrixWorld();
    if(!frames.has(id)){
      const bounds=new T.Box3();
      for(let f=0;f<=24;f++)for(const [k,q] of points(pose(id,f/24))){
        const size=k==='head'?.245:k==='pelvis'?.30:.145;
        const center=q.applyMatrix4(camera.matrixWorldInverse);
        bounds.expandByPoint(offset(center,size,size));bounds.expandByPoint(offset(center,-size,-size));
      }
      frames.set(id,{mid:bounds.getCenter(v()),size:bounds.getSize(v())});
    }
    const {mid,size}=frames.get(id);
    const aspect=stage.clientWidth/stage.clientHeight;
    // Leave room for the playback control above raised feet and outstretched arms.
    const inset=standing.includes(id)?0:Math.min(.26,(button.offsetHeight+8)/stage.clientHeight);
    const h=Math.max(size.x/aspect,size.y/(1-inset))*.546;
    camera.left=mid.x-h*aspect;camera.right=mid.x+h*aspect;
    camera.top=mid.y+h*(1+inset);camera.bottom=mid.y-h*(1-inset);
    camera.updateProjectionMatrix();
  }
  function flat(p){
    const target=$('illustration'),j={},paths=[],w=stage.clientWidth,h=stage.clientHeight;
    const px=h/(camera.top-camera.bottom);
    for(const [k,q] of points(p)){q.project(camera);j[k]=[(1+q.x)*w/2,(1-q.y)*h/2,q.z];}
    function line(i,k,width,color){
      const [x,y,z]=j[i],[u,l,d]=j[k];
      paths.push({z:(z+d)/2,svg:'<path d="M'+x+' '+y+' L'+u+' '+l+'" stroke="'+color+'" stroke-linecap="round" stroke-width="'+width*px+'"/>'});
    }
    for(const [k,s] of sides){
      const c=s>0?'#89543a':'#633c2a';
      line('hip'+k,'knee'+k,.20,c);line('knee'+k,'ankle'+k,.15,c);line('ankle'+k,'toe'+k,.12,c);
      line('shoulder'+k,'elbow'+k,.16,c);line('elbow'+k,'wrist'+k,.12,c);
    }
    line('pelvis','shoulder',.41,'#386d64');line('hipL','hipR',.30,'#2a404a');
    line('shoulder','head',.13,'#754630');line('head','head',.34,'#89543a');
    target.innerHTML='<svg width="100%" height="100%" aria-hidden="true">'+paths.sort((x,y)=>y.z-x.z).map(c=>c.svg).join('')+'</svg>';
  }
  function render(){
    if(!active||!stage.clientHeight||!stage.clientWidth)return;
    fit(active);
    const p=pose(active,phase);
    if(!renderer){flat(p);return;}
    const w=stage.clientWidth,h=stage.clientHeight,r=renderer.getPixelRatio();
    if(canvas.width!==Math.floor(w*r)||canvas.height!==Math.floor(h*r))renderer.setSize(w,h,false);
    rig.group.quaternion.copy(p.rotation||identity);OpeningStudio.character.update(rig,p);
    shadow.scale.set(standing.includes(active)?1.45:3.52,1.15,1);
    shadow.position.x=p.rotation?0:p.pelvis.x*.4;
    renderer.render(scene,camera);
  }
  function frame(now){
    if(last===null)last=now;
    if(now-last>=33){
      const length=['bug','bird','slide','switch'].includes(active)?8000:active==='march'?2400:active==='reverse'?5400:4200;
      phase=(phase+Math.min(now-last,100)/length)%1;last=now;render();
    }
    raf=requestAnimationFrame(frame);
  }
  function clock(){
    cancelAnimationFrame(raf);last=null;
    button.textContent=playing?'Pause demo':'Play demo';
    if(playing&&active&&!document.hidden&&visible)raf=requestAnimationFrame(frame);
  }
  let visible=true;
  if(window.IntersectionObserver)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;clock();}).observe(stage);
  if(window.ResizeObserver)new ResizeObserver(render).observe(stage);
  window.addEventListener('resize',render);
  document.addEventListener('visibilitychange',clock);
  button.onclick=()=>{playing=!playing;clock();};
  reduced.addEventListener?.('change',()=>{if(reduced.matches){playing=false;clock();}});
  window.TravelDemo={
    show(id){
      active=id;phase=['march','bird','slide','bug','switch'].includes(id)?.25:id.endsWith('Dip')?.2:.46;
      const m=moves[id],label=m.name+' demonstration. '+m.setup;
      canvas.setAttribute('aria-label',label);$('illustration').setAttribute('aria-label',label);
      render();clock();
    },
    stop(){active=null;clock();}
  };
})();
