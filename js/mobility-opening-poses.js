/* One movement score drives every renderer. World axes: +x forward, +y up, +z near side. */
(() => {
  'use strict';
  const V = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const add = (p,x,y,z=0) => p.clone().add(V(x,y,z));
  const blend = (a,b,t) => a.clone().lerp(b,t);
  const ease = t => t*t*(3-2*t);
  const moves = {
    squat: {
      name:'Deep squat pulses', duration:2600, focus:[.10,.83], height:1.98, middle:.5,
      labels:['Settle','Rise a little','Settle'],
      setup:'Plant both heels and turn the toes out comfortably. The model uses forward-facing fingertips on the floor. Use support or a shallower squat if that helps you keep your balance.',
      watch:'Watch the gap between the hips and the heels. It changes a few inches while the soles stay grounded.'
    },
    swoop: {
      name:'Kneeling Hindu push-ups', duration:5500, focus:[-.02,.79], height:2.12, middle:.44,
      labels:['Hips back','Chest glides low','Press up','Hips back'],
      setup:'Pad both knees and set the hands shoulder-width apart with fingers forward. Start with hips back. Keep the neck long as the elbows bend, the chest passes forward and the arms press.',
      watch:'Follow the chest on the way forward. On the return, send the hips back with long arms. Hands and knees stay in place.'
    },
    breath: {
      name:'Half-kneeling core pulses', duration:3900, focus:[.02,1.01], height:2.43, middle:.43,
      labels:['Inhale','Easy “shh” exhale','Inhale again'],
      setup:'Pad the back knee and plant the front foot. Rest the hands lightly on the lower ribs. Make a short, easy “shh,” then take an unforced inhale. Repeat with the other knee down.',
      watch:'The hands follow the lower ribs inward and outward. The movement is small. Keep the pelvis level and the torso tall.'
    }
  };
  // Two fixed-length segments between planted contact and moving body. The hint selects the bend plane.
  function joint(a,b,upper,lower,hint) {
    const axis=b.clone().sub(a), d=Math.max(.0001,axis.length()); axis.divideScalar(d);
    const across=hint.clone().addScaledVector(axis,-hint.dot(axis)).normalize();
    const along=Math.min(upper,Math.max(-upper,(upper*upper-lower*lower+d*d)/(2*d)));
    return a.clone().addScaledVector(axis,along).addScaledVector(across,Math.sqrt(Math.max(0,upper*upper-along*along)));
  }
  function track(phase,keys) {
    let i=1; while(i<keys.length-1 && phase>keys[i][0]) i++;
    const a=keys[i-1], b=keys[i], t=ease(Math.max(0,Math.min(1,(phase-a[0])/(b[0]-a[0]))));
    return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t);
  }
  function pose(kind,time) {
    const t=((time%1)+1)%1, p={kind,breath:0}, hip=V(0,0), sh=V(0,0);
    let headAngle=0;
    if(kind==='squat') {
      const rise=(1-Math.cos(t*2*Math.PI))/2;
      hip.set(-.39+.052*rise,.47+.17*rise,0);
      const tilt=.74+.14*rise;
      sh.copy(add(hip,.76*Math.sin(tilt),.76*Math.cos(tilt)));
      headAngle=.30;
    } else if(kind==='swoop') {
      // Angles of the thigh (around the grounded knee), trunk, and neck.
      const [thigh,trunk,neck]=track(t,[[0,2.40,.37,.52],[.22,1.75,-.27,1.02],[.44,1.12,-.26,.93],[.68,.60,.99,.10],[.80,1.42,.36,.48],[1,2.40,.37,.52]]);
      hip.set(-.41+.66*Math.cos(thigh),.12+.66*Math.sin(thigh),0);
      sh.copy(add(hip,.79*Math.cos(trunk),.79*Math.sin(trunk)));
      headAngle=neck;
    } else {
      p.breath=track(t,[[0,0],[.18,0],[.43,1],[.54,1],[1,0]])[0];
      hip.set(-.035,.81,0); sh.copy(add(hip,.045+.016*p.breath,.76-.023*p.breath));
      headAngle=.035;
    }
    p.pelvis=hip; p.shoulder=sh;
    p.head=add(sh,.32*Math.sin(headAngle)+.03,.32*Math.cos(headAngle));
    p.headAngle=headAngle;
    for(const s of [-1,1]) {
      const k=s===1?'L':'R', h=add(hip,0,0,s*.18), shoulder=add(sh,0,0,s*.26);
      let knee,ankle,toe,wrist,elbow;
      if(kind==='squat') {
        ankle=V(-.010,.10,s*.39); toe=V(.29,.055,s*.45);
        knee=joint(h,ankle,.66,.62,V(1,0,s*.42));
        wrist=V(.49,.075,s*.235);
        elbow=joint(shoulder,wrist,.54,.54,V(-1,0,s*.19));
      } else if(kind==='swoop') {
        knee=V(-.41,.12,s*.23); ankle=V(-1.00,.12,s*.23); toe=V(-1.23,.065,s*.23);
        wrist=V(.62,.085,s*.27);
        elbow=joint(shoulder,wrist,.55,.55,V(-1,.04,s*.23));
      } else {
        if(s===1) {
          ankle=V(.60,.10,.235); toe=V(.93,.055,.235);
          knee=joint(h,ankle,.66,.66,V(1,.6,.05));
        } else {
          knee=V(-.14,.12,-.21); ankle=V(-.75,.12,-.21); toe=V(-.97,.06,-.21);
        }
        wrist=add(blend(hip,sh,.68),.158,-.005,s*(.224-.059*p.breath));
        elbow=joint(shoulder,wrist,.41,.38,V(-.28,-1,s*.26));
      }
      p['hip'+k]=h; p['shoulder'+k]=shoulder; p['elbow'+k]=elbow; p['wrist'+k]=wrist;
      p['knee'+k]=knee; p['ankle'+k]=ankle; p['toe'+k]=toe;
    }
    return p;
  }
  function phaseLabel(kind,t) {
    const l=moves[kind].labels;
    if(kind==='swoop') return t<.13?l[0]:t<.50?l[1]:t<.76?l[2]:l[3];
    if(kind==='breath') return t<.18?l[0]:t<.54?l[1]:l[2];
    return t<.08 || t>.77?l[0]:t<.60?l[1]:'Lower again';
  }
  window.OpeningMotion={moves,pose,phaseLabel};
})();
