/* The plan overview and the player use the same movement notes and doses. */
(() => {
  'use strict';
  const moves = {};
  function move(id, name, dose, setup, cue, adjust) {
    moves[id] = {id, name, dose, setup, cue, adjust};
  }
  move('march','March in place','Easy pace','Stand tall. Lift one knee at a time and let your arms swing.',
    'Keep the steps small and quiet.','If foot loading is not comfortable, skip standing work. Try relaxed breathing on your back.');
  move('circles','Shoulder circles','Both directions','Stand tall with arms loose. Roll both shoulders up, back and down.',
    'Reverse halfway. Keep your neck easy.','Use smaller circles or sit down. Stop if symptoms spread into an arm.');
  move('squat','Slow squat','10–15 reps','Stand about shoulder-width apart. Sit down between your feet for three counts, then stand.',
    'Keep heels down and knees tracking over toes.','Use a shallow range. Skip for ankle instability or hip pinching. To progress, pause at the bottom.');
  move('hinge','Hip hinge','10–12 reps','Soften both knees. Push your hips back, tip forward with a long spine, then stand.',
    'Stop before your back rounds or the hamstring pulls.','Use a shorter reach and keep your weight over both feet. No forced stretch.');
  move('split','Stationary split squat','8–12 / side','Take a staggered stance. Lower the back knee straight down, then press through the front foot. Switch legs.',
    'Front heel stays down. Take three seconds to lower.','Shorten the range or use a shallow two-leg squat. No bouncing or deep front-hip pinch.');
  move('push','Push-up','6–15 reps','Hands just wider than shoulders. Lower chest and hips together, then push the floor away.',
    'Track elbows about 30–45° from your sides.','Lower your knees or reduce depth. Use a slow descent for more challenge. Skip for nerve or tendon symptoms.');
  move('pikePush','Pike push-up','5–8 reps','Lift your hips into an inverted V. Bend elbows to bring your head forward and down, then press tall.',
    'Keep elbows tracking over wrists. No flaring or head contact.','Use a small bend or a regular knee push-up. Skip if shoulders are tired from skills.');
  move('row','Self-resisted row','8–12 / side','Grip your working forearm with the other hand. Pull the elbow toward the hip against steady resistance. Switch sides.',
    'Resist the return too. Keep your torso still.','Ease the resistance. With a secure park bar and safe step down, you can substitute 3–6 strict pull-ups. Do not jump to the bar.');
  move('bridge','Glute bridge','12–15 reps','Lie on your back, knees bent and feet flat. Squeeze your glutes to raise the hips. Lower slowly.',
    'Pause two seconds at the top without arching.','Reduce the height. Skip if foot pressure hurts or hamstrings cramp.');
  move('single','Single-leg bridge','8–12 / side','Lie on your back. Lift one foot, keeping that knee bent. Push through the planted foot to lift your hips. Switch.',
    'Keep both hip bones level. Pause at the top.','Use both feet for 12–15 bridges. Stop for hamstring pulling or hip pinching.');
  move('scap','Serratus push-up','8–12 reps','Start in a high plank. Let the chest settle between the arms, then push the ground away.',
    'Keep elbows straight. Only the shoulder blades glide.','Use hands and knees. Keep the motion small. Stop for shoulder pain, tingling or weakness.');
  move('pull','Prone W pull','8–12 reps','Lie face down with arms reaching forward. Draw elbows toward your ribs to make a W. Reach forward again.',
    'Hover hands just above the mat. Keep your neck long.','Shorten the reach. Keep the forehead supported if needed. Do not lift the chest or shrug.');
  move('close','Close-grip push-up','6–10 reps','Place hands under shoulders. Lower slowly with elbows beside your ribs, then press back up.',
    'Keep your whole body moving as one.','Drop to the knees or switch to heel slides if pressing bothers the elbow. Do not force a diamond grip.');
  move('calf','Slow calf raise','12–18 reps','Stand on level ground. Rise onto both forefeet, pause, then lower for three counts.',
    'Keep your weight even across the balls of both feet.','Only after comfortable loading and stable balance. Use a smaller rise or skip. Do not duplicate your ankle block.');
  move('pause','Paused squat','8–10 reps','Sit back and down to a comfortable squat. Hold two seconds without relaxing, then stand.',
    'Keep feet planted and match the drive from each leg.','Use a smaller range or remove the pause. Do not bounce or force ankle range.');
  move('slide','Ab-braced heel slide','8 / side','Lie on your back with knees bent. Slide one heel away and back, then alternate.',
    'Keep the pelvis still and breathe out as the leg lengthens.','Take tiny heel steps on rough ground. Stop before your back arches or your hip pinches.');
  move('bird','Bird dog','5 / side','Start on hands and knees. Reach the opposite arm and leg long. Pause three seconds and switch.',
    'Keep both hip bones facing the floor.','Move one limb at a time. Leave toes down, or use heel slides if the wrists or shoulder complain.');
  move('reverse','Reverse crunch','6–10 reps','Lie face up with knees bent over hips. Exhale and curl the tailbone just off the mat. Lower for three counts.',
    'Move the pelvis without swinging the legs.','Keep feet down and practise a tiny pelvic tilt or heel slides. Stop for a hip pinch or back pain.');
  move('bug','Slow dead bug','4–6 / side','Start on your back with knees over hips and arms up. Reach one leg and the other arm away. Return and switch.',
    'Exhale for three counts. Stop before your ribs lift.','Keep knees bent and tap one heel down instead. If lifting the knees pinches, choose heel slides.');
  move('long','Long-lever plank','15–25 sec','Start on forearms and toes. Move elbows a little ahead of shoulders and gently tuck the pelvis.',
    'Squeeze glutes. Keep breathing; stop before the back sags.','Move elbows under shoulders or support on knees. Switch to heel slides for shoulder, ankle or elbow symptoms.');
  move('hollow','Tucked hollow hold','15–25 sec','Lie on your back with knees bent and shins level. Float shoulder blades up and reach toward your heels.',
    'Keep the low back steady. Breathe into the sides of your ribs.','Rest your head and use heel slides. If steady and pinch-free, reach one heel slightly farther away.');
  for (const side of ['left','right']) {
    move(side,'Side plank · '+side,'20–30 sec','Lie on your '+side+' side with elbow under shoulder. Stack your feet and lift your hips into one long line.',
      'Press away from the mat. Keep the chest facing forward.','Bend both knees and lift from the bottom knee. Skip arm loading for neck, shoulder or nerve symptoms.');
  }
  for(const side of ['left','right']){
    move(side+'Dip','Side plank dips · '+side,'8–10 + hold','Start on the '+side+' forearm with elbow under shoulder and feet stacked. Lower hips a few inches, then lift to a straight line.',
      'Two counts each way. Finish with a five-second hold.','Use a static hold from bent knees. Stop if the shoulder, neck or ankle complains.');
  }
  move('switch','Hollow leg switches','4–5 / side','Lift shoulder blades, reach forward and tuck both knees. Extend one leg low, pause, bring it back and switch.',
    'Keep your back against the mat. Breathe out as you reach.','Raise the moving leg or keep both knees tucked. Rest your head and use heel slides if the hip pinches.');
  move('knees','Knee side plank','15 sec / side','Lie on your side with knees bent. Lift hips from your forearm and bottom knee. Lower to change sides.',
    'Hold 15 seconds, take 10 to switch, then hold 15 more.','Use shorter holds. If the shoulder or neck complains, switch to heel slides.');
  move('breathe','Relaxed breathing','Easy breaths','Lie on your back with bent knees. Rest your arms and take a slow, comfortable breath.',
    'Let your belly soften as you inhale. Relax the shoulders.','Choose any comfortable resting position. Check that symptoms settle and are no worse tomorrow.');
  move('pike','Grounded pike hold','15 sec','Keep hands and feet planted. Raise your hips into an inverted V. Push tall through straight arms.',
    'Or a familiar handstand: safe exit, right leg only, no cartwheel.','Bend knees if needed. Skip handstands unless cleared for landings. On Friday, skip attempt three.');
  move('wrists','Wrist preparation','Gentle rocks','Start on hands and knees. Slowly shift toward your fingertips and back. Spread your fingers.',
    'Keep palms down. Finish with a few easy shoulder-blade presses.','Reduce the shift, or skip skills if the wrists, elbows or shoulders feel irritated.');
  move('rock','Adductor rock-back','6 / side','On hands and knees, extend one leg out to the side. Rock your hips back over the supporting knee. Switch sides.',
    'Keep your hands planted and your spine long.','Keep the leg closer and shorten the rock. Avoid groin pain or a pinch.');
  move('ham','Hamstring hinge','5 / side','Kneel on one knee, other heel out front and toes up. Tip forward from the hips, then return. Switch legs.',
    'Keep a soft front knee. No pulling into the left hamstring.','Keep your hands on the front thigh and stay tall. Skip for painful knee pressure, pinching or a pull.');
  move('child','Child’s pose','Slow breaths','From hands and knees, bring feet closer and ease hips toward heels. Reach forward as far as comfortable.',
    'Let the shoulders relax and breathe slowly.','Stay higher or lie on your back instead if knees, hips, shoulders or ankles are uncomfortable.');

  // Timed slots include recovery. Strength sets advance manually, then get a rest timer.
  const timed=(id,seconds,rest=0,dose)=>({id,seconds,rest,dose});
  const minute=(id,work=40,dose)=>timed(id,work,60-work,dose);
  const warm=['march','circles','squat','hinge'].map(id=>timed(id,30,0,'Easy · 30 sec'));
  const prep=[...warm,minute('scap',35,'5–10 easy reps'),minute('bird',40,'3 / side')];
  const end=[minute('rock',50),minute('ham',50),timed('breathe',60)];
  const skill=[timed('wrists',60),minute('pike',15),minute('pike',15),minute('pike',15),timed('breathe',60)];
  const hardAbs=[
    ['Curl + brace',minute('reverse',45,'7–8 slow reps'),minute('long',45,'2 × 20s · 5s reset')],
    ['Side support',minute('leftDip',45),minute('rightDip',45)],
    ['Control + hold',minute('bug',45,'4 slow reps / side'),minute('switch',45)]
  ];
  const plans={
    full:{name:'Full body',tag:'Travel strength',hero:'split',skills:true,
      about:'Legs, pushing and pulling in three pairs. One short ab set follows each completed pair.',
      fit:'Away all week? Do this twice on nonconsecutive days. Keep two good reps in reserve.',
      pairs:[['Legs + push','split','push','slide'],['Glutes + pull','bridge','row','reverse'],['Hinge + upper back','hinge','pull','bird']]},
    upper:{name:'Upper body',tag:'Push + pull',hero:'push',skills:true,
      about:'Alternate presses with self-resisted rows and upper-back work. No bench, band or bar needed.',
      fit:'Replace a pressing day. Use light rows if your elbow is sensitive. Avoid a hard push session before Saturday planche.',
      pairs:[['Horizontal push + pull','push','row','bug'],['Shoulders + back','pikePush','pull','slide'],['Triceps + shoulder blades','close','scap','reverse']]},
    lower:{name:'Lower body',tag:'Legs + glutes',hero:'single',
      about:'Single-leg strength, controlled squats and hip work. No jumps, steps or benches.',
      fit:'Replace leg day only when standing work is comfortable. Skip calf raises if you’re already doing the ankle block.',
      pairs:[['Quads + glutes','split','bridge','slide'],['Hips + calves','single','calf','bird'],['Squat + hinge','pause','hinge','bug']]},
    abs:{name:'Mat abs',tag:'Scaled · floor only',hero:'bug',
      about:'Two rounds per pair. Slow curls, long-lever planks, side holds and tucked hollow holds.',
      fit:'Replace your usual ab circuit. Stop for hip pinching, back arching or breath-holding. Use Adjust for an easier version.',
      pairs:[['Curl + brace',minute('reverse',40,'6–8 slow reps'),minute('long',25)],['Side support',minute('left',30),minute('right',30)],['Control + hold',minute('bug',40,'4–5 / side'),minute('hollow',25)]]},
    quick:{name:'Quick 15',tag:'Original · just a mat',hero:'bird',skills:true,
      about:'The original six-move circuit. Two rounds of 40 seconds on, 20 seconds to change position.',
      fit:'A short replacement for a missed session. Stay at 6–7/10 effort and stop with two or three good reps left.'}
  };
  function groups(plan,rounds,skills) {
    const list=[],add=(name,items,repeat=1,core=null)=>list.push({name,items,repeat,core});
    const short=plan===plans.quick,abs=plan===plans.abs;
    add('Warm-up',short?warm:abs?[minute('slide',45,'Easy heel slides'),minute('bird',45,'Easy reaches')]:prep);
    if(skills&&plan.skills)add('Optional skills',skill);
    if(short)add('Full body + abs',['squat','push','bridge','slide','bird','knees'].map(id=>minute(id,40,id==='knees'?null:'Steady · 40 sec')),2);
    else for(const [name,one,two,core] of abs&&rounds===3?hardAbs:plan.pairs){
      add(name,abs?[one,two]:[{id:one},{id:two,rest:75}],rounds,core);
    }
    add('Finish',short||abs?[timed('breathe',60)]:plan===plans.upper?[timed('child',60),timed('breathe',60)]:end);
    return list;
  }
  window.TravelWorkouts={moves,plans,groups};
})();
