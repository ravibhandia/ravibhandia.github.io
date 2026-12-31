/* A single shared studio for the five ankle movements. Without WebGL the
   complete written guide remains available, including all doses. */
(() => {
  'use strict';
  const T = window.THREE, studio = window.OpeningStudio;
  const player = document.querySelector('.ankle-player');
  if (!T || !studio || !player) return;
  const find = selector => player.querySelector(selector);
  const canvas = find('canvas');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  } catch { return; }
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 30);
  const v = (x,y,z=0) => new T.Vector3(x,y,z);
  const offset = (p,x,y,z) => p.clone().add(v(x,y,z));
  const color = hex => new T.Color(hex).convertSRGBToLinear();
  const material = hex => new T.MeshStandardMaterial({color:color(hex), roughness:.85});
  const matte = hex => new T.MeshBasicMaterial({color:color(hex)});
  function mesh(parent, geo, mat, x=0,y=0,z=0) {
    const part = new T.Mesh(geo,mat);
    parent.add(part);
    part.position.set(x,y,z);
    return part;
  }
  function group() {
    const g = new T.Group();
    scene.add(g);
    return g;
  }
  scene.add(new T.HemisphereLight(0xfff4e4,0xb8c8cd,.87));
  const key = new T.DirectionalLight(0xfff5e5,1.12), rim = new T.DirectionalLight(0xe0edf3,.36);
  key.position.set(2,5,3);
  rim.position.set(-3,3,-3);
  scene.add(key,rim);
  const rig = studio.character.create(scene);
  mesh(scene,new T.BoxGeometry(3.35,.025,2.65),matte(0xb9c5b7),0,-.014,0);
  const shadow = studio.groundShadow(scene);
  shadow.scale.set(1.8,1,1);

  function platform(x,z,height,depth,width) {
    const stand = group(), frame = material(0x496061);
    stand.position.set(x,0,z);
    mesh(stand,new T.BoxGeometry(depth,.085,width),material(0x79918a),0,height-.042,0);
    for (const dx of [-1,1]) for (const dz of [-1,1]) {
      mesh(stand,new T.BoxGeometry(.065,height-.08,.065),frame,dx*(depth/2-.06),(height-.08)/2,dz*(width/2-.06));
    }
    return stand;
  }
  const bench = platform(-.76,0,.74,.72,1.05);
  const step = platform(.93,-.25,.51,.68,.65);
  const counter = platform(-.94,0,1.56,.60,1.08);
  const sphere = new T.SphereGeometry(1,24,16);
  const sides = [['R',1],['L',-1]];
  const feet = {};
  for (const [side,sign] of sides) {
    const limb = rig.sides[side];
    limb.heel.visible = limb.foot.visible = false;
    const arch = group(), toes = group(), contact = studio.groundShadow(scene);
    const skin = limb.foot.material;
    contact.scale.set(.66,.34,1);
    // Coordinates are relative to the heel contact. The toes can stay
    // horizontal while the heel and instep rotate around the forefoot.
    mesh(arch,sphere,skin,0,.066).scale.set(.078,.066,.068);
    mesh(arch,sphere,skin,.023,.097).scale.set(.079,.064,.068);
    const instep = mesh(arch,sphere,skin,.105,.077);
    instep.scale.set(.165,.064,.073);
    instep.rotation.z = -.22;
    mesh(arch,sphere,skin,.212,.05).scale.set(.093,.05,.094);
    for (let i=0;i<5;i++) {
      const radius = .024-.0015*i;
      mesh(toes,sphere,skin,.072-.008*i,radius-.045,sign*(i*.035-.067)).scale.set(.061-.004*i,radius,radius);
    }
    feet[side] = {arch,toes,contact};
  }

  const {PI,sin,cos,sqrt} = Math;
  const arcSteps = 18;
  const ribbon = new T.BufferGeometry();
  const strip = new T.BufferAttribute(new Float32Array((2*(arcSteps+1)+1)*6),3);
  ribbon.setAttribute('position',strip);
  const indices = [];
  for (let n=0;n<strip.count-2;n+=2) indices.push(n,n+1,n+2,n+1,n+3,n+2);
  ribbon.setIndex(indices);
  const loop = mesh(scene,ribbon,matte(0x23789d));
  loop.material.side = T.DoubleSide;
  loop.frustumCulled = false;
  // Wrap the two forefeet with one continuous flat band. Tangents connect
  // the two end caps, so the length tracks the moving foot every frame.
  function stretchBand(a,b,vertical) {
    // Keep the underside of the loop just above the mat.
    a = offset(a,0,.012);
    if (!vertical) b = offset(b,0,.012);
    const up = b.clone().sub(a).normalize();
    const across = v(0,-up.z,up.y).normalize();
    let n = 0;
    for (const sign of [-1,1]) {
      const end = sign === 1 ? b : a;
      const width = vertical && sign===1 ? .07 : vertical ? .099 : .055;
      const radius = vertical && sign===1 ? .101 : vertical ? .052 : .1;
      for (let j=0;j<=arcSteps;j++) {
        const angle = PI*j/arcSteps;
        const point = end.clone().addScaledVector(up,sign*radius*sin(angle))
          .addScaledVector(across,sign*width*cos(angle));
        for (const dx of [-.032,.032]) strip.setXYZ(n++,point.x+dx,point.y,point.z);
      }
    }
    strip.copyAt(n,strip,0);
    strip.copyAt(n+1,strip,1);
    strip.needsUpdate = true;
  }

  const targets = [v(.91,0,-.19),v(.23,0,-.98),v(-.55,0,-.19)];
  const rings = targets.map(p => {
    const ring = mesh(scene,new T.RingGeometry(.112,.139,40),matte(0x49766c),p.x,.007,p.z);
    ring.rotation.x = -PI/2;
    return ring;
  });

  function joint(a,b,hint,upper=.76,lower=.71) {
    const axis = b.clone().sub(a), d = axis.length();
    axis.normalize();
    const along = (upper*upper-lower*lower+d*d)/(2*d);
    const bend = hint.addScaledVector(axis,-hint.dot(axis)).normalize();
    return a.clone().addScaledVector(axis,along)
      .addScaledVector(bend,sqrt(Math.max(0,upper*upper-along*along)));
  }
  const ball = v(.22,.045), ankle = v(0,.11);
  function pose(id,t) {
    const calf = id==='calf', tib = id==='tib', cross = id==='inversion';
    const seated = cross || id==='eversion', taps = id==='taps';
    const cycle = Math.min(t,.999999)*(taps ? 3 : 1);
    const dir = Math.floor(cycle), beat = cycle-dir;
    const amount = .5-.5*cos(2*PI*beat);
    bench.visible = seated;
    counter.visible = tib;
    step.visible = calf;
    loop.visible = seated;
    rings.forEach((ring,i) => {
      ring.visible = taps;
      ring.material.color.copy(color(dir===i ? 0xab5d29 : 0x638479));
    });
    const p = {kind:'daily_ankle',breath:0};
    for (const [side,sign] of sides) {
      const {arch,toes,contact} = feet[side], right = side==='R';
      let pivot = v(0,0), at = v(0,0,sign*(seated ? .265 : .19));
      let pitch = 0, roll = 0, turn = 0, floor = 0;
      if (calf && right) {
        pitch = -.68*amount;
        pivot = ball;
        at.add(ball);
      } else if (calf) {
        floor = .51;
        at.set(.8,floor,-.25);
      } else if (tib) {
        pivot = v(0,.065);
        at.add(pivot);
        pitch = .49*amount;
      } else if (cross && right) {
        pivot = ankle;
        at.set(-.065,1.045,-.245);
        roll = 1.47+.36*amount;
        pitch = .47*amount;
      } else if (seated && right) {
        pivot = v(0,.065);
        at.add(pivot);
        turn = -.44*amount;
        roll = -.26*amount;
        pitch = .16*amount;
      } else if (taps && !right) {
        pivot = ball;
        at = v(.25,0,-.19).lerp(targets[dir],amount);
        at.y = .045+.095*(1-amount);
        pitch = -.32-(dir===2 ? .51 : .12)*amount;
      }
      arch.rotation.set(roll,turn,pitch,'YZX');
      arch.position.copy(at).sub(pivot.clone().applyQuaternion(arch.quaternion));
      const local = a => a.clone().applyQuaternion(arch.quaternion).add(arch.position);
      p['ankle'+side] = local(ankle);
      toes.position.copy(local(ball));
      toes.quaternion.copy(arch.quaternion);
      if (pitch < 0) toes.rotation.set(0,0,0);
      p['toe'+side] = offset(toes.position,.105,0);
      contact.visible = !(cross && right);
      contact.position.set(toes.position.x-.085,.011+floor,toes.position.z);
    }
    if (seated) {
      loop.material.color.copy(color(cross ? 0x19769c : 0xb83e74));
      stretchBand(feet.L.toes.position,feet.R.toes.position,cross);
    }

    let lean = .035;
    if (calf) p.pelvis = offset(p.ankleR,0,1.45,-.19);
    if (tib) {
      p.pelvis = v(-.51,1.478);
      lean = -.08;
    }
    if (seated) {
      p.pelvis = v(-.73,.92);
      lean = .15;
    }
    if (taps) {
      const reach = amount*[.21,.22,.24][dir];
      p.pelvis = v(-.025-reach*.76,1.52-reach,.085);
      lean = .065+amount*[.035,.27,.68][dir];
    }
    p.shoulder = offset(p.pelvis,.84*sin(lean),.84*cos(lean),taps ? .08 : 0);
    p.headAngle = lean+(seated ? .25 : .08);
    p.head = offset(p.shoulder,.36*sin(p.headAngle),.36*cos(p.headAngle));
    for (const [side,sign] of sides) {
      const high = cross && side==='R';
      const hip = p['hip'+side] = offset(p.pelvis,0,0,.19*sign);
      const sh = p['shoulder'+side] = offset(p.shoulder,0,0,.29*sign);
      p['knee'+side] = joint(hip,p['ankle'+side],high ? v(1,.28,1.1) : v(1,0,.03*sign));
      let hand = offset(p.pelvis,.07,.11,.27*sign);
      if (tib) hand = v(-.81,1.68,.38*sign);
      if (seated) hand = offset(p.pelvis,.32,high ? .26 : .155,.18*sign);
      p['wrist'+side] = hand;
      p['elbow'+side] = joint(sh,hand,v(-1,-.35,.77*sign),.49,.45);
    }
    studio.character.update(rig,p);
    shadow.position.x = p.pelvis.x*.55;
    if (taps) return amount<.09 ? 'Center' : ['Front','Side','Back'][dir];
    const cues = {
      calf:['Heel down','Lift heel'], tib:['Feet flat','Lift toes'],
      inversion:['Relax','Turn in'], eversion:['Relax','Turn out']
    };
    return amount<.04 ? cues[id][0] : beat<.54 ? cues[id][1] : 'Slow return';
  }

  // Focus, viewing direction and vertical span for the two framings.
  const views = {
    calf:      [[.31,1.49,0,  -.48,.24,1, 3.58],[.24,.36,.12, -.54,.22,1, 1.07]],
    tib:       [[-.45,1.39,0, .57,.2,1, 3.32],[.10,.265,0, .48,.34,1, .84]],
    inversion: [[-.34,1.12,0, 1,.32,.63, 2.84],[.075,1.04,-.22, .33,.29,-1, .78]],
    eversion:  [[-.32,1.1,0, 1,.37,.39, 2.85],[.105,.135,.053, 1,.91,.12, .94]],
    taps:      [[0,1.31,-.19, .66,.48,-1, 3.64],[0,.36,-.27, .3,1,-1, 2.04]]
  };

  const articles = [...player.querySelectorAll('[data-drill]')];
  const picker = find('select'), scrub = find('input');
  const phase = find('.ankle-phase'), play = find('[data-action="play"]');
  const zoom = find('[data-action="zoom"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let id, time = 0, close = false, playing = !reduced.matches;
  let frame, last, inView = false;
  const title = article => article.querySelector('h3').textContent;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w,h,false);
    const [x,y,z,dx,dy,dz,range] = views[id][Number(close)];
    const height = Math.max(range, (id==='taps' ? 2.62 : close ? 1.24 : 1.76)*h/w);
    camera.top = height/2;
    camera.right = camera.top*w/h;
    camera.bottom = -camera.top;
    camera.left = -camera.right;
    camera.position.set(x+dx*6,y+dy*6,z+dz*6);
    camera.lookAt(x,y,z);
    camera.updateProjectionMatrix();
    draw();
  }
  function draw() {
    const cue = pose(id,time);
    if (phase.textContent !== cue) phase.textContent = cue;
    scrub.value = Math.round(time*1000);
    renderer.render(scene,camera);
  }
  function tick(now) {
    if (last && now-last<1000/32) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (last) time = (time+Math.min(100,now-last)/(id==='taps' ? 7800 : 3700))%1;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(frame);
    last = 0;
    play.textContent = playing ? 'Pause' : 'Play';
    if (inView && playing && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function select(index) {
    const article = articles[index];
    picker.selectedIndex = index;
    id = article.dataset.drill;
    time = 0;
    articles.forEach(item => { item.hidden = item !== article; });
    canvas.setAttribute('aria-label',title(article)+'. '+article.querySelectorAll('p')[2].textContent);
    resize();
    playback();
  }
  const names = {calf:'Calf raise', tib:'Tibialis raise', inversion:'Inversion', eversion:'Eversion', taps:'Toe taps'};
  articles.forEach((article,i) => {
    picker.add(new Option((i+1)+' / '+articles.length+' · '+names[article.dataset.drill]));
  });
  picker.onchange = () => select(picker.selectedIndex);
  for (const [action,step] of [['previous',-1],['next',1]]) {
    find('[data-action="'+action+'"]').onclick = () => {
      select((picker.selectedIndex+step+articles.length)%articles.length);
    };
  }
  play.onclick = () => { playing = !playing; playback(); };
  find('[data-action="restart"]').onclick = () => { time = 0; draw(); playback(); };
  zoom.onclick = () => {
    close = !close;
    zoom.textContent = close ? 'Full body' : 'Foot view';
    resize();
  };
  scrub.oninput = () => {
    playing = false;
    time = Number(scrub.value)/1000;
    playback();
    draw();
  };
  reduced.addEventListener('change', () => {
    if (reduced.matches) { playing = false; playback(); }
  });
  document.addEventListener('visibilitychange',playback);
  find('.ankle-demo').hidden = find('.ankle-picker').hidden = false;
  player.classList.add('guided');
  select(0);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    playback();
  }).observe(canvas);
})();
