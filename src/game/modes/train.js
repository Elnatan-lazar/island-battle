// Training mode: a guided tour of every vehicle, weapon and enemy on a small, calm island
/* ================= TRAINING ================= */
const TRAIN_MAP=MAPS.findIndex(m=>m.mode==='train');
const TRAIN_D={n:TT('אימון'),dmg:.5,rate:.8,acc:1.4,sold:0,ev:[],fl:[]};
const TUT={on:false,i:-1,t:0,ev:new Set(),pt:0};
const isTrain=()=>GAME.mode==='train';
function tutEv(k){if(TUT.on)TUT.ev.add(k)}
const K_=(desk,touch)=>isTouch?touch:desk;
const tgrp=g=>structs.filter(s=>s.type==='target'&&s.grp===g);
const tleft=g=>tgrp(g).filter(s=>s.alive);
const tstr=t=>structs.find(s=>s.team==='red'&&s.type===t);
const dleft=g=>soldiers.filter(s=>s.alive&&s.dummy===g);
const near=(p,r)=>p&&Math.hypot(player.x-p.x,player.z-p.z)<r;
const firstAlive=a=>a.find(s=>s.alive)||null;
// a practice dummy: an enemy soldier that never moves or shoots
function spawnDummies(i,j,n,g){for(let k=0;k<n;k++){const x=wx(i)+(k-(n-1)/2)*2.6,z=wx(j)+(k%2)*1.6;makeSoldier(x,z,{x,z});const s=soldiers[soldiers.length-1];s.dummy=g;s.h=-Math.PI/2}}
// wake an enemy post for its lesson, and put it back to sleep when the lesson moves on
const wake=t=>{const s=tstr(t);if(s)s.dorm=false;return s};
const sleep=t=>{const s=tstr(t);if(s&&s.alive)s.dorm=true};
const tutMk=(()=>{const g=new THREE.Group(),c='#ffe14a';
 const r=new THREE.Mesh(new THREE.RingGeometry(1.7,2.2,32),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,fog:false}));r.rotation.x=-Math.PI/2;r.position.y=.1;r.renderOrder=3;g.add(r);
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,16,6,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.4,depthWrite:false,fog:false}));b.position.y=8;g.add(b);
 g.visible=false;scene.add(g);return g})();
const vehName=t=>VEH[t].name;
// the lessons, in order: what to read, where to go (a yellow beam marks it), and when it is done
const STEPS=[
 {h:TT('נהיגה'),veh:'tank',b:()=>K_(TT('ברוך הבא לאימון! נוסעים עם W A S D או עם החצים. סע אל העיגול הצהוב.'),TT('ברוך הבא לאימון! נוסעים עם הג׳ויסטיק בפינה השמאלית התחתונה. סע אל העיגול הצהוב.')),
  keys:['W','A','S','D'],hl:['#jbase'],at:()=>({x:wx(22),z:wx(29)}),done:()=>near({x:wx(22),z:wx(29)},3.5)},
 {h:TT('מצלמה'),b:()=>K_(TT('לחץ C כדי להחליף מצלמה: מלמעלה, מאחור וגוף ראשון. הגלגלת עושה זום, וקליק ימני עם גרירה מסובב את הזווית.'),TT('לחץ על 🎥 למעלה כדי להחליף מצלמה: מלמעלה, מאחור וגוף ראשון. צביטה עושה זום, וגרירה על המסך מסובבת את הזווית.')),
  keys:['C'],hl:['#bCam'],done:()=>TUT.ev.has('cam')},
 {h:TT('כיוון מסך'),skip:()=>!isTouch,b:()=>TT('אפשר לשחק כשהטלפון לרוחב או לאורך. בוחרים כאן, או בכל זמן בהגדרות (II) תחת "כיוון מסך". "אוטומטי" מסתובב עם הטלפון.'),
  opts:()=>[['auto',TT('אוטומטי')],['landscape',TT('לרוחב')],['portrait',TT('לאורך')]].map(([o,l])=>[l,()=>setOr(o),SET.or===o]),hl:['#tutOpt button'],done:()=>TUT.ev.has('or')},
 {h:TT('ירי בתותח'),veh:'tank',b:()=>K_(TT('הזז את העכבר: העיגול הצהוב על הקרקע מראה איפה הפגז ינחת. קליק או רווח יורים. הפגז עף בקשת, עד 18 מטר. השמד את 3 המטרות.'),TT('החזק את כפתור האש האדום וגרור לכיוון המטרה: ככל שגוררים רחוק יותר, הפגז עף רחוק יותר. העיגול הצהוב מראה איפה הוא ינחת. השמד את 3 המטרות.')),
  keys:['🖱','Space'],hl:['#abase'],at:()=>firstAlive(tgrp('a')),prog:()=>TT('מטרות: {0}/{1}',3-tleft('a').length,3),done:()=>!tleft('a').length},
 {h:TT('מקלע'),veh:'tank',enter:()=>spawnDummies(25,41,3,1),b:()=>K_(TT('לחץ T כדי להחליף מתותח למקלע, ושוב T כדי לחזור. המקלע מהיר וטוב נגד חיילים. חסל את 3 הבובות.'),TT('לחץ על "משני" כדי להחליף מתותח למקלע, ושוב כדי לחזור. המקלע מהיר וטוב נגד חיילים. חסל את 3 הבובות.')),
  keys:['T'],hl:['#bSec'],at:()=>firstAlive(dleft(1)),prog:()=>TT('בובות: {0}/{1}',3-dleft(1).length,3),done:()=>!dleft(1).length},
 {h:TT('כיוון אוטומטי'),opts:()=>[[TT('כיוון: ידני'),()=>setAim('manual'),SET.aim==='manual'],[TT('כיוון: אוטומטי'),()=>setAim('auto'),SET.aim==='auto']],hl:['#tutOpt button:not(.on)'],b:()=>TT('לא חייבים לכוון לבד. בכיוון אוטומטי הכלי מכוון בעצמו אל האויב הקרוב שלפניך, ואתה רק יורה. מחליפים בכפתור כאן או בהגדרות (II). נסה עכשיו.'),
  done:()=>TUT.ev.has('aim')},
 {h:TT('מסך עשן'),veh:'tank',b:()=>K_(TT('לחץ G (מיוחד) כדי לירות מסך עשן. בתוך העשן האויב לא רואה אותך. לכל כלי יש נשק מיוחד משלו, עם מספר מוגבל של שימושים.'),TT('לחץ על "מיוחד" כדי לירות מסך עשן. בתוך העשן האויב לא רואה אותך. לכל כלי יש נשק מיוחד משלו, עם מספר מוגבל של שימושים.')),
  keys:['G'],hl:['#bSpec'],done:()=>TUT.ev.has('spec_tank')},
 {h:TT('אויב: מגדל שמירה'),veh:'tank',enter:()=>wake('tower'),leave:()=>sleep('tower'),b:()=>TT('זה מגדל שמירה של האויב. הוא יורה במקלע על כל מי שמתקרב (בערך 19 מטר), ובלילה הזרקורים שלו מחפשים אותך. התותח שלך מגיע כמעט עד לשם – השמד אותו מהקצה.'),
  hl:['#abase'],at:()=>tstr('tower'),done:()=>!tstr('tower').alive},
 {h:TT('אויב: מרגמה'),veh:'tank',enter:()=>wake('mortar'),leave:()=>sleep('mortar'),b:()=>TT('מרגמה יורה פגזים איטיים מרחוק. עיגול אדום על הקרקע מראה איפה הפגז ינחת – צא ממנו מהר! מקרוב המרגמה לא יכולה לירות. השמד אותה.'),
  hl:['#abase'],at:()=>tstr('mortar'),done:()=>!tstr('mortar').alive},
 {h:TT('בונקר והחלפת כלי'),b:()=>K_(TT('חזור לבסיס ועצור על המעלית הצהובה (או לחץ עליה E). אחרי ספירה קצרה תרד לבונקר. בבונקר מתקנים, מחמשים ומחליפים כלי. בחר מסוק.'),TT('חזור לבסיס ועצור על המעלית הצהובה. אחרי ספירה קצרה תרד לבונקר. בבונקר מתקנים, מחמשים ומחליפים כלי. בחר מסוק.')),
  keys:['E'],hl:()=>pickHL('heli'),at:()=>player.type==='heli'?null:LIFT,done:()=>active()&&player.type==='heli'},
 {h:TT('מסוק ורקטות'),veh:'heli',b:()=>K_(TT('המסוק עף מעל חומות ומים. טוס אל המתחם המוקף חומה. V יורה רקטות ישר קדימה (צריך לחכות שייטענו), והעכבר מכוון את המקלע. השמד את 2 המטרות.'),TT('המסוק עף מעל חומות ומים. טוס אל המתחם המוקף חומה. "רקטות" יורה ישר קדימה (צריך לחכות שייטענו), וכפתור האש מפעיל את המקלע. השמד את 2 המטרות.')),
  keys:['V','🖱'],hl:['#bRkt'],at:()=>firstAlive(tgrp('b')),prog:()=>TT('מטרות: {0}/{1}',2-tleft('b').length,2),done:()=>!tleft('b').length},
 {h:TT('אויב: משגר טילים'),veh:'heli',enter:()=>wake('sam'),b:()=>K_(TT('משגר טילים יורה טילים עוקבים – רק על מסוקים. התקרב אליו, וכשטיל משוגר לחץ F כדי להפיל נורים שמטעים אותו.'),TT('משגר טילים יורה טילים עוקבים – רק על מסוקים. התקרב אליו, וכשטיל משוגר לחץ על "נורים" כדי להטעות אותו.')),
  keys:['F'],hl:['#bFlare'],at:()=>tstr('sam'),done:()=>TUT.ev.has('flare')},
 {h:TT('אויב: תחנת כוח'),veh:'heli',b:()=>TT('המשגר מקבל חשמל מתחנת הכוח – רואים את הכבל ביניהם. השמד את התחנה, והמשגר נכבה. פועלים באים לתקן אותה, אז אפשר לחסל גם אותם.'),
  hl:['#abase'],at:()=>tstr('power'),done:()=>{const p=tstr('power');return!p||!p.alive}},
 {h:TT('טיל מונחה'),veh:'heli',leave:()=>sleep('sam'),b:()=>K_(TT('G יורה טיל מונחה שננעל על המטרה שמולך. השמד את המשגר. T מוריד חוליית קומנדו בחבל.'),TT('"מיוחד" יורה טיל מונחה שננעל על המטרה שמולך. השמד את המשגר. "משני" מוריד חוליית קומנדו בחבל.')),
  keys:['G','T'],hl:['#bSpec'],at:()=>tstr('sam'),done:()=>!tstr('sam').alive},
 {h:TT('נגמ"ש'),b:()=>K_(TT('נחת על המנחת (H) ליד הבסיס וחכה לספירה (או לחץ E) – המסוק יורד לבונקר. הפעם בחר נגמ"ש.'),TT('נחת על המנחת (H) ליד הבסיס וחכה לספירה – המסוק יורד לבונקר. הפעם בחר נגמ"ש.')),
  keys:['E'],hl:()=>pickHL('apc'),at:()=>player.type==='heli'?HPAD:player.type==='apc'?null:LIFT,done:()=>active()&&player.type==='apc'},
 {h:TT('רחפן וחוליה'),veh:'apc',enter:()=>spawnDummies(25,45,4,2),b:()=>K_(TT('הנגמ"ש דורס חיילים ויורה במקלע. G משגר רחפן מתאבד שננעל על מטרה. עצור ולחץ T כדי לפרוק חוליית קומנדו שנלחמת לצידך. נסה את שניהם ליד הבובות.'),TT('הנגמ"ש דורס חיילים ויורה במקלע. "מיוחד" משגר רחפן מתאבד שננעל על מטרה. עצור ולחץ על "משני" כדי לפרוק חוליית קומנדו שנלחמת לצידך. נסה את שניהם ליד הבובות.')),
  keys:['G','T'],hl:()=>TUT.ev.has('spec_apc')?['#bSec']:['#bSpec'],at:()=>firstAlive(dleft(2)),prog:()=>TT('רחפן {0} · חוליה {1}',TUT.ev.has('spec_apc')?'✓':'✗',TUT.ev.has('squad')?'✓':'✗'),done:()=>TUT.ev.has('spec_apc')&&TUT.ev.has('squad')},
 {h:TT("ג'יפ"),b:()=>TT("חזור לבונקר ובחר ג'יפ – הכלי היחיד שיכול לקחת את הדגל."),keys:['E'],hl:()=>pickHL('jeep'),at:()=>player.type==='jeep'?null:LIFT,done:()=>active()&&player.type==='jeep'},
 {h:TT('מחסן'),veh:'jeep',b:()=>K_(TT("הג'יפ מהיר ושברירי. T מפעיל טורבו, G זורק רימון קדימה. פוצץ את המחסן עם הגג האדום – בפנים מוחבא הדגל."),TT("הג'יפ מהיר ושברירי. \"משני\" מפעיל טורבו, \"מיוחד\" זורק רימון קדימה. פוצץ את המחסן עם הגג האדום – בפנים מוחבא הדגל.")),
  keys:['T','G'],hl:()=>TUT.ev.has('turbo')?['#bSpec']:['#bSec'],at:()=>flagHut,done:()=>revealed},
 {h:TT('הדגל'),veh:'jeep',b:()=>TT("סע אל הדגל כדי לקחת אותו, והבא אותו למעלית הצהובה בבסיס. במשחק עצמו, אם הג'יפ מושמד – המשחק נגמר!"),
  at:()=>carrying?LIFT:flagPos,done:()=>TUT.ev.has('flag')}];
// what to point at while picking a vehicle: its button in the bunker, else the bunker button when the lift is in reach
const pickHL=t=>player.state==='garage'?['.gb[data-t='+t+']']:player.type===t?[]:['#dockHint'];
function setAim(a){SET.aim=a;saveSet();showAim();tutOptR();tutEv('aim')}
function tutStart(){TUT.on=true;TUT.i=-1;TUT.ev.clear();for(const s of structs)if(s.team==='red'&&s.piv)s.dorm=true;
 for(const s of soldiers)world.remove(s.g);soldiers.length=0;for(const p of powers)if(p.team==='red'){p.wT=45;spawnWorkers(p)}
 flagHut=huts[0]||null;document.body.classList.add('train');$('tut').style.display='block';tutGo(0)}
function tutStop(){TUT.on=false;for(const id of['tut','tutArr','tutHand'])$(id).style.display='none';tutMk.visible=false;tutHL(null);document.body.classList.remove('train')}
function tutGo(i){const prev=STEPS[TUT.i];if(prev&&prev.leave)prev.leave();while(STEPS[i]&&STEPS[i].skip&&STEPS[i].skip())i++;
 TUT.i=i;TUT.t=0;TUT.pt=0;const st=STEPS[i];$('tut').classList.remove('min');$('tutMin').textContent='▾';
 if(!st){tutStop();endGame(true,'train');return}if(st.enter)st.enter();
 $('tutN').textContent=TT('שלב {0}/{1}',i+1,STEPS.length);$('tutT').textContent=st.h;$('tutB').textContent=st.b();$('tutX').textContent='';
 const k=$('tutK');k.innerHTML='';if(!isTouch&&st.keys)for(const c of st.keys){const e=document.createElement('kbd');e.textContent=c;k.append(e)}k.style.display=k.childElementCount?'':'none';
 tutOptR();$('tut').classList.remove('pop');void $('tut').offsetWidth;$('tut').classList.add('pop');if(i)sfx.pick()}
function tutOptR(){const box=$('tutOpt'),st=TUT.on&&STEPS[TUT.i];box.innerHTML='';if(!st||!st.opts)return;
 for(const[l,f,on]of st.opts()){const b=document.createElement('button');b.textContent=l;if(on)b.classList.add('on');b.onclick=f;box.append(b)}}
// point at a control: the first of the step's selectors that is on screen pulses, and a hand taps on it
let hlEl=null;
function tutHL(el){if(hlEl===el)return;if(hlEl)hlEl.classList.remove('tutHL');hlEl=el;if(el)el.classList.add('tutHL');const h=$('tutHand');h.style.display=el?'block':'none'}
function tutHand(st){const sel=typeof st.hl==='function'?st.hl():st.hl||[];let el=null;
 for(const q of sel){const e=document.querySelector(q);if(e){const r=e.getBoundingClientRect();if(r.width>0&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=="hidden"){el=e;break}}}
 tutHL(el);if(el){const r=el.getBoundingClientRect(),h=$('tutHand');h.style.left=(r.left+r.width/2)+'px';h.style.top=(r.top+r.height*.6)+'px'}}
// where to go: a bouncing arrow over the yellow beam, or at the screen edge pointing toward it when it is out of view
const arrV=new V3();
function tutArrow(at){const a=$('tutArr');if(!at||player.state==='garage'){a.style.display='none';return}
 arrV.set(at.x,G+3.2,at.z).project(camera);const Wd=innerWidth,Hd=innerHeight,behind=arrV.z>1;let x=(arrV.x+1)/2*Wd,y=(1-arrV.y)/2*Hd;if(behind){x=Wd-x;y=Hd-y}
 const m=46,top=Math.max(m,$('tut').getBoundingClientRect().bottom+34),on=!behind&&x>m&&x<Wd-m&&y>top+30&&y<Hd-m;let ang=Math.PI/2;
 if(on){if(Math.hypot(player.x-at.x,player.z-at.z)<4){a.style.display='none';return}y-=24}
 else{const cx=Wd/2,cy=(top+Hd-m)/2,dx=x-cx||1e-3,dy=y-cy||1e-3,s=Math.min((cx-m)/Math.abs(dx),(cy-top)/Math.abs(dy));x=cx+dx*s;y=cy+dy*s;ang=Math.atan2(dy,dx)}
 a.style.display='block';a.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${ang}rad)`}
function updateTutorial(dt){if(!TUT.on||!started)return;const st=STEPS[TUT.i];if(!st)return;TUT.t+=dt;
 const at=st.at&&st.at();tutMk.visible=!!at&&player.state!=='garage';if(at){tutMk.position.set(at.x,G,at.z);tutMk.children[0].scale.setScalar(1+.12*Math.sin(time*5))}
 tutArrow(at);$('tut').classList.toggle('gar',player.state==='garage');
 TUT.pt-=dt;if(TUT.pt<=0){TUT.pt=.2;let x=st.prog?st.prog():'';
  if(st.veh&&player.type!==st.veh)x=player.state==='garage'?TT('בחר: {0}',vehName(st.veh)):TT('בשלב הזה צריך {0} – חזור לבונקר והחלף כלי',vehName(st.veh));
  $('tutX').textContent=x;tutHand(st)}
 if(TUT.t>.6&&st.done()){toast(TT('✓ כל הכבוד!'));tutGo(TUT.i+1)}}
$('tutSkip').textContent=TT('דלג ›');$('tutQuit').textContent=TT('יציאה');
$('tutSkip').onclick=()=>{if(TUT.on&&started)tutGo(TUT.i+1)};
$('tutQuit').onclick=()=>{if(started)toMenu()};
// fold or open the panel (only the title line stays)
$('tutMin').onclick=e=>{e.stopPropagation();const m=$('tut').classList.toggle('min');$('tutMin').textContent=m?'▸':'▾'};
