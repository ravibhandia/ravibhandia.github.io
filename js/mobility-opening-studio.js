/* Local Three.js r128 studio. The reference uses the exact mannequin from the mobility guide. */
(() => {
  'use strict';
  if(!window.THREE)return;
  const T=window.THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const mix=(a,b,t)=>a.clone().lerp(b,t), shift=(p,x,y,z=0)=>p.clone().add(V(x,y,z));
  const linear=c=>new T.Color(c).convertSRGBToLinear();
  const mat=c=>new T.MeshStandardMaterial({color:linear(c),roughness:.85,metalness:0});
  const materials={shirt:mat(0x386d64),shorts:mat(0x2a404a),skin:mat(0x764c37),hair:mat(0x41352f),sole:mat(0x825b46)};
  const sphere=new T.SphereGeometry(1,24,16), up=V(0,1,0);
  function profile(rows) {
    const ends=[[rows[0][0],0],...rows,[rows[rows.length-1][0],0]];
    return new T.LatheGeometry(ends.map(r=>new T.Vector2(r[1],r[0])),28);
  }
  const forms={
    shirt:profile([[-.04,.18],[.03,.20],[.16,.185],[.34,.175],[.53,.205],[.73,.229],[.86,.232],[.95,.18],[1.01,.09]]),
    thigh:profile([[-.04,.098],[.05,.123],[.24,.123],[.48,.109],[.71,.101],[.90,.092],[1.01,.082]]),
    shorts:profile([[-.03,.10],[.05,.152],[.32,.16],[.74,.148],[1,.138]]),
    calf:profile([[-.02,.079],[.12,.089],[.32,.105],[.53,.087],[.82,.055],[1,.051]]),
    upper:profile([[-.025,.067],[.06,.096],[.24,.098],[.46,.089],[.7,.075],[1.01,.063]]),
    lower:profile([[-.02,.063],[.18,.079],[.45,.073],[.75,.049],[1,.042]]),
    sleeve:profile([[0,.075],[.18,.117],[.5,.117],[1,.101]]),
    neck:profile([[0,.083],[1,.075]])
  };
  function mesh(group,geo,material) {const m=new T.Mesh(geo,material);group.add(m);return m;}
  function ball(object,p,x,y,z,angle=0){object.position.copy(p);object.scale.set(x,y,z);object.rotation.set(0,0,-angle);}
  function ovalBetween(object,a,b,thickness,width){
    const delta=b.clone().sub(a),len=Math.max(.001,delta.length());
    object.position.copy(mix(a,b,.5));object.quaternion.setFromUnitVectors(V(1,0,0),delta.multiplyScalar(1/len));
    object.scale.set(len*.54,thickness,width);
  }
  function span(object,a,b,x=1,z=x,fixedAxes=false) {
    const d=b.clone().sub(a),l=Math.max(.001,d.length());
    object.position.copy(a);object.scale.set(x,l,z);
    if(fixedAxes) object.rotation.set(0,0,-Math.atan2(d.x,d.y)); else object.quaternion.setFromUnitVectors(up,d.multiplyScalar(1/l));
  }
  function createCharacter(scene) {
    const root=new T.Group();scene.add(root);
    const bulb=color=>mesh(root,sphere,materials[color]), segment=(geo,color)=>mesh(root,forms[geo],materials[color]);
    const body={group:root,tee:segment('shirt','shirt'),yoke:bulb('shirt'),seat:bulb('shorts'),neck:segment('neck','skin'),
      head:bulb('skin'),jaw:bulb('skin'),nose:bulb('skin'),hair:bulb('hair'),sides:{}};
    ['L','R'].forEach(k=>{body.sides[k]={thigh:segment('thigh','skin'),shorts:segment('shorts','shorts'),calf:segment('calf','skin'),
      knee:bulb('skin'),heel:bulb('sole'),foot:bulb('skin'),arm:segment('upper','skin'),sleeve:segment('sleeve','shirt'),
      delt:bulb('shirt'),elbow:bulb('skin'),forearm:segment('lower','skin'),palm:bulb('skin'),thumb:bulb('skin'),ear:bulb('skin'),eye:bulb('hair')};});
    return body;
  }
  function dress(b,p) {
    const pelvis=p.pelvis, shoulder=p.shoulder, head=p.head, a=p.headAngle, d=V(Math.sin(a),Math.cos(a));
    const front=V(Math.cos(a),-Math.sin(a));
    const hp=(f,u,z=0)=>head.clone().addScaledVector(front,f).addScaledVector(d,u).add(V(0,0,z));
    ball(b.seat,shift(pelvis,0,.014),.214,.187,.289);
    span(b.tee,pelvis,shoulder,.86+.04*(1-p.breath),1.31-.10*p.breath,true);
    ball(b.yoke,mix(pelvis,shoulder,.935),.143,.094,.302,Math.atan2(shoulder.x-pelvis.x,shoulder.y-pelvis.y));
    span(b.neck,mix(shoulder,head,.08),mix(shoulder,head,.65));
    ball(b.head,head,.143,.188,.132,a);ball(b.jaw,hp(.034,-.083),.113,.10,.117,a);
    ball(b.nose,hp(.139,-.011),.032,.039,.032,a);ball(b.hair,hp(-.029,.083),.145,.117,.140,a+.08);
    ['L','R'].forEach((k,i)=>{
      const s=i===0?1:-1,l=b.sides[k],h=p['hip'+k],n=p['knee'+k],ank=p['ankle'+k],toe=p['toe'+k],
        sh=p['shoulder'+k],e=p['elbow'+k],w=p['wrist'+k];
      span(l.thigh,mix(h,n,.47),n);span(l.shorts,h,mix(h,n,.57));span(l.calf,n,ank);ball(l.knee,n,.090,.091,.092);
      const reversed=toe.x<ank.x, foot=mix(ank,toe,.48);
      ball(l.heel,shift(ank,reversed?.024:-.033,-.025),.078,.068,.074);
      ball(l.foot,shift(foot,0,-.015),Math.abs(toe.x-ank.x)*.58+.035,.055,.086);
      ball(l.delt,sh,.107,.102,.109);
      span(l.arm,mix(sh,e,.27),e);span(l.sleeve,sh,mix(sh,e,.35));span(l.forearm,e,w);ball(l.elbow,e,.065,.067,.068);
      if(p.kind==='breath') {
        ball(l.palm,shift(w,.028,.006,-s*.023),.055,.084,.036,.42);
        ball(l.thumb,shift(w,.057,.027,-s*.014),.029,.043,.025,.40);
      } else {
        ball(l.palm,shift(w,.056,-.032),.108,.042,.061);
        ball(l.thumb,shift(w,.077,-.037,-s*.051),.052,.032,.029);
      }
      ball(l.ear,hp(-.004,-.008,s*.131),.032,.046,.018,a);
      ball(l.eye,hp(.126,.022,s*.059),.009,.010,.009,a);
      if(p.kind.startsWith('daily_')){
        // Floor positions and crossed feet may point out of the sagittal plane.
        const footDir=toe.clone().sub(ank).normalize();
        ball(l.heel,ank.clone().addScaledVector(footDir,-.015),.072,.062,.074);
        ovalBetween(l.foot,ank.clone().addScaledVector(footDir,-.04),toe,.058,.080);
        const onFloor=w.y<.18,dir=onFloor?V(1,0,0):w.clone().sub(e).normalize();
        const hand=w.clone().add(V(0,onFloor?-.043:0,0));
        ovalBetween(l.palm,hand.clone().addScaledVector(dir,-.055),hand.clone().addScaledVector(dir,.095),onFloor?.035:.045,.056);
        ball(l.thumb,hand.clone().addScaledVector(dir,.036).add(V(0,.005,k==='L'?.046:-.046)),.037,.033,.025);
      }
    });
  }
  function shade(scene) {
    const c=document.createElement('canvas');c.width=c.height=64;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(31,48,45,.27)');g.addColorStop(.50,'rgba(31,48,45,.12)');g.addColorStop(1,'rgba(31,48,45,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
    const m=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.y=.009;return m;
  }
  function create(canvas,isReference=false) {
    const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
    gl.setPixelRatio(Math.min(window.devicePixelRatio||1,2));gl.outputEncoding=T.sRGBEncoding;
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
    scene.add(new T.HemisphereLight(0xfff4e4,0xb8c8cd,.87));
    const key=new T.DirectionalLight(0xfff5e5,1.12);key.position.set(2,5,3);scene.add(key);
    const rim=new T.DirectionalLight(0xe0edf3,.36);rim.position.set(-3,3,-3);scene.add(rim);
    const plane=mesh(scene,new T.BoxGeometry(3.1,.025,1.64),new T.MeshBasicMaterial({color:linear(0xb9c5b7)}));plane.position.y=-.014;
    const shadow=shade(scene),contacts=Array.from({length:4},()=>{const foot=shadow.clone();scene.add(foot);foot.position.y=.012;return foot;});
    const rig=isReference?window.MobilityReferenceRig.create(scene):createCharacter(scene);
    let oldW=0,oldH=0;
    function draw(p,def,yaw,elev) {
      const parent=canvas.parentElement,w=parent.clientWidth,h=parent.clientHeight;if(!w||!h)return;
      if(w!==oldW||h!==oldH){gl.setSize(w,h,false);oldW=w;oldH=h;}
      const range=Math.max(def.height,2.72*h/w),aspect=w/h,[x,y]=def.focus;
      camera.left=-range*aspect/2;camera.right=-camera.left;camera.top=range/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
      camera.position.set(x+6*Math.sin(yaw)*Math.cos(elev),y+6*Math.sin(elev),6*Math.cos(yaw)*Math.cos(elev));
      camera.lookAt(x,y,0);shadow.position.x=p.pelvis.x*.42;shadow.scale.set(p.kind==='swoop'?2.7:1.6,.99,1);
      const rests=p.kind==='squat'?[p.ankleL,p.ankleR,p.wristL,p.wristR]:p.kind==='swoop'?[p.kneeL,p.kneeR,p.wristL,p.wristR]:[p.ankleL,p.kneeR,p.ankleR,p.toeL];
      contacts.forEach((c,i)=>{c.position.x=rests[i].x+.025;c.position.z=rests[i].z;c.scale.set(.43,.27,1);});
      if(isReference)window.MobilityReferenceRig.update(rig,p);else dress(rig,p);gl.render(scene,camera);
    }
    return {draw};
  }
  window.OpeningStudio={create,character:{create:createCharacter,update:dress},groundShadow:shade};
})();
