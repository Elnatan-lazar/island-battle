// Online battle against another player: connection, the opponent's vehicle, shots, structures, flags, end of game.
// Both players play blue on the same mirrored map: whatever the other side sends is turned half a circle, (x,z) → (-x,-z).
// Each player's own client decides the damage they take; my shots that reach the opponent's vehicle only explode here.
/* ================= ONLINE ================= */
// network protocol version: raise it whenever a message changes in a way an older build would misread.
// The server matches only players with the same number (see server/src/index.js).
const NET_PROTO=1;
const NET={on:false,ws:null,mode:'',code:'',over:false,rx:false,last:0,sendT:0,hidAt:0,rs:null,g:null,gty:'',gst:'',
 gp:new V3(),gh:0,carry:null,sdT:[],shotN:0,shotT:0,dmgN:0,cfgSeen:false,tg:{type:'ghost',x:0,z:0,hd:0,r:1.5,h:2,alive:false,pos:new V3(),life:0}};
// connection check during a battle: a ping every PING.every seconds, answered by the server itself.
// When the opponent goes quiet, the answers tell whose connection failed: no answer = mine (a loss here).
const PING={every:2,dead:8000};
const NET_D={n:TT('אונליין'),dmg:1,rate:1,acc:1,sold:0,ev:[],fl:[]},NET_K=.7;
const netSend=o=>{if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(o))};
const r2=v=>Math.round(v*100)/100;
// Everything the other player sends is checked before use: a modified client must not be able to
// crash this game, win by a single message, or wipe out my base from across the map.
// num: the value clamped to [lo,hi], or null when it is not a real number
const num=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):null;
const NET_MAX={xy:1000,shotsPerSec:30,dmgPerSec:250,shotFrom:30,sdRange:160,sdPer5s:6};
// the most one shot of each kind can do (the real values are in player/actions.js), before NET_K
const NET_DMG={tracer:8,shell:50,rocket:40,gren:60,missile:180,drone:70};
function netCleanState(m){if(typeof m.ty!=='string'||!Object.hasOwn(VEH,m.ty)||typeof m.st!=='string'||m.st.length>12)return null;
 const n={t:'s',ty:m.ty,st:m.st,c:m.c===1&&m.ty==='jeep'?1:0};
 for(const k of['x','y','z','h','ty2','hp','rs','f']){const v=num(m[k],-NET_MAX.xy,NET_MAX.xy);if(v===null)return null;n[k]=v}
 n.rs=Math.min(1,Math.max(0,n.rs));n.f=Math.min(1,Math.max(0,n.f));return n}
// a flag win is believed only if the opponent's jeep was seen picking up my flag at my base,
// carried it long enough to cross the map, and was last seen at its own lift
function netFlagOk(){const c=NET.carry,r=NET.rs;if(!c||!c.ok||!r||!r.c)return false;
 const lx=-LIFT.x,lz=-LIFT.z,far=Math.hypot(MD.blueFlag.x-lx,MD.blueFlag.z-lz);
 return Math.hypot(-r.x-lx,-r.z-lz)<12&&performance.now()-c.t>=far/30*1000}
$('olUpd').onclick=()=>{try{sessionStorage.setItem('ib-quick',JSON.stringify({step:'setup',mode:'online'}))}catch(e){}platform.updateNow()};
function netStatus(t,code){$('olStatus').textContent=t;$('olUpd').style.display='none';$('olCode').style.display=code?'':'none';if(code){$('olCodeV').textContent=code;$('olLink').value=inviteLink(code)}
 $('olCancel').style.display=NET.ws?'':'none'}
const inviteLink=code=>platform.siteUrl?platform.siteUrl.split('?')[0]+'?join='+code:code;
function netClose(){const ws=NET.ws;NET.ws=null;if(ws)try{ws.close()}catch(e){}}
function netConnect(mode,code){
 if(platform.framed&&!platform.native){netStatus(TT('כאן, בתוך החלון של claude.ai, אי אפשר להתחבר לשרת. שחקו באתר או באפליקציה.'));return}
 if(!platform.mpUrl){netStatus(TT('שרת המשחק עוד לא הוגדר באתר הזה.'));return}
 if(mode==='join'&&!/^[A-Z0-9]{5}$/.test(code||'')){netStatus(TT('קוד הזמנה הוא 5 תווים, אותיות ומספרים.'));return}
 netClose();NET.mode=mode;NET.code=code||'';let ws;
 try{ws=new WebSocket(platform.mpUrl.replace(/\/$/,'')+'/play?mode='+mode+(code?'&code='+code:'')+'&v='+NET_PROTO+'&app='+__APP_VERSION__)}catch(e){netStatus(TT('אין חיבור לשרת. נסה שוב.'));return}
 NET.ws=ws;netStatus(mode==='random'?TT('מתחבר…'):mode==='create'?TT('יוצר משחק…'):TT('מצטרף למשחק ')+code+'…');
 ws.onmessage=e=>{if(NET.ws!==ws)return;let m;try{m=JSON.parse(e.data)}catch(er){return}if(!m||typeof m!=='object'||typeof m.t!=='string')return;try{netMsg(m)}catch(er){console.warn('net message',er)}};
 // a socket that closes during a battle without the server's 'left' first is this player's own connection going down
 // (when the opponent leaves, the server sends 'left' before closing): it ends the battle as a loss here, the opponent wins
 ws.onclose=()=>{if(NET.ws!==ws)return;NET.ws=null;if(NET.on&&started&&!NET.over){NET.rx=true;endGame(false,'conn');NET.rx=false}else if(!NET.on)netStatus(TT('החיבור לשרת נסגר. נסה שוב.'))};
 ws.onerror=()=>{if(NET.ws===ws&&!NET.on)netStatus(TT('אין חיבור לשרת. בדוק את האינטרנט ונסה שוב.'))}}
const NET_ERR={old:platform.native?TT('כדי לשחק אונליין צריך את הגרסה האחרונה של המשחק. לחץ "עדכן עכשיו", הורד והתקן את הגרסה החדשה – ההתקדמות נשמרת. משחק נגד המחשב פתוח גם בלי עדכון.'):TT('כדי לשחק אונליין צריך את הגרסה האחרונה של המשחק. לחץ "עדכן עכשיו" – ההגדרות וההתקדמות נשמרות. משחק נגד המחשב פתוח גם בלי עדכון.'),version:TT('לחבר יש גרסה אחרת של המשחק. עדכנו שניכם לגרסה האחרונה ונסו שוב.'),nogame:TT('אין משחק פתוח עם הקוד הזה. בקש מהחבר קוד חדש.'),full:TT('המשחק הזה כבר מלא.'),busy:TT('השרת עסוק, נסה שוב.'),timeout:TT('המשחק נסגר כי עבר יותר מדי זמן. פתח משחק חדש.')};
function netMsg(m){const t=m.t;
 if(t==='wait'){NET.code=m.code;if(NET.mode==='create')netStatus(TT('שלח לחבר את הקוד או את הקישור. המשחק יתחיל כשיצטרף.'),m.code);else netStatus(TT('מחפש יריב… ממתין לשחקן נוסף'))}
 else if(t==='err'){netClose();netStatus(NET_ERR[m.m]||TT('שגיאה בחיבור'));if(m.m==='old'||m.m==='version')$('olUpd').style.display=''}
 else if(t==='start'){NET.on=true;NET.over=false;NET.rs=null;NET.carry=null;NET.sdT=[];NET.shotN=0;NET.dmgN=0;NET.cfgSeen=false;NET.last=NET.pong=performance.now();NET.gst='';selMap=10+(m.r%3);netStatus('');NET.regen=m.side==='A'&&GAME.regen;if(m.side==='A')netSend({t:'cfg',regen:NET.regen});
  sfx.init();sfx.vol(SET.music,SET.fx);$('start').style.display='none';try{if(isTouch&&platform.canFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}resetGame();toast(TT('הקרב התחיל! הבא את הדגל האדום לבונקר שלך'))}
 else if(t==='pong'){NET.pong=performance.now()}
 else if(!NET.on||NET.over)return;
 else if(t==='left'){if(started){NET.rx=true;endGame(true,'left');NET.rx=false}}
 else if(t==='end'){if(!started)return;const won=m.won===true,why=typeof m.why==='string'?m.why:'';
  // "I won" is accepted only for a flag win that matches what this game saw; "I lost" always is
  if(won&&!(why==='flag'&&netFlagOk())){console.warn('online: ignored an end message that does not match the game');return}
  NET.rx=true;endGame(!won,won?'flag':(Object.hasOwn(NET_WIN,why)?why:'quit'));NET.rx=false}
 else if(t==='s'){const n=netCleanState(m);if(!n)return;NET.last=performance.now();
  if(n.c){if(!NET.carry)NET.carry={t:NET.last,ok:Math.hypot(-n.x-MD.blueFlag.x,-n.z-MD.blueFlag.z)<10}}else NET.carry=null;NET.rs=n}
 else if(t==='cfg'){if(NET.cfgSeen)return;NET.cfgSeen=true;NET.regen=GAME.regenOn=!!m.regen;if(m.regen)toast(TT('בקרב הזה כלים שהושמדו חוזרים אחרי זמן'))}
 else if(t==='shot')netRemoteShot(m);
 else if(t==='sd'||t==='sr'){const x=num(m.x,-NET_MAX.xy,NET_MAX.xy),z=num(m.z,-NET_MAX.xy,NET_MAX.xy);if(x===null||z===null)return;
  let s=null,bd=4;for(const o of structs){if(o.team!=='blue')continue;const d=Math.hypot(o.x+x,o.z+z);if(d<bd){bd=d;s=o}}if(!s)return;
  if(t==='sd'){// only near the opponent's last known position, and only a few at a time
   const r=NET.rs,now=performance.now();NET.sdT=NET.sdT.filter(q=>now-q<5000);
   if(!r||NET.sdT.length>=NET_MAX.sdPer5s||Math.hypot(-r.x-s.x,-r.z-s.z)>NET_MAX.sdRange){console.warn('online: ignored a structure hit far from the opponent');return}
   NET.sdT.push(now);hitStruct(s,1e9)}else if(s.type==='power'&&!s.alive)restorePower(s,false)}}
function restorePower(p,red){p.alive=true;p.hp=p.max;p.body.scale.y=1;p.lamp.material=LAMP_ON;if(p.rub){world.remove(p.rub);p.rub=null}
 for(const m of structs)if(m.pw===p&&m.lamp&&m.alive)m.lamp.material=LAMP_ON;
 if(red){netStruct(p,'sr');toast(TT('האויב תיקן תחנת כוח – המשגרים שלה חזרו לפעול'))}else toast(TT('תחנת הכוח שלנו תוקנה'))}
// a red structure I destroyed (or a red power station repaired by its workers) is the opponent's blue one
function netStruct(s,t){if(NET.on&&s.team==='red')netSend({t,x:r2(s.x),z:r2(s.z)})}
// my shots are sent; the other side plays them against itself
function netShot(o){if(!NET.on||o.from!=='p')return;const v=o.vel,p=o.pos,m={t:'shot',g:o.geo||'',k:o.kind||'',p:[r2(p.x),r2(p.y),r2(p.z)],v:[r2(v.x),r2(v.y),r2(v.z)],
 gr:o.grav||0,arc:o.arc?1:0,d:o.dmg||0,sp:o.splash||0,sz:o.size||0,l:o.life};
 if(o.drone)m.dr=1;if(o.homing&&o.tgt===NET.tg){m.h=1;m.tu=o.turn;m.spd=o.speed}netSend(m)}
// incoming damage is also limited per second: more than any vehicle can fire is dropped
function netDmg(d){const room=Math.max(0,NET_MAX.dmgPerSec-NET.dmgN),x=Math.min(d,room);NET.dmgN+=x;return x}
function netRemoteShot(m){if(++NET.shotN>NET_MAX.shotsPerSec)return;
 // at most this many of the opponent's projectiles (and drones) alive here at once
 let live=0,drones=0;for(const q of projs)if(q.from==='r'){live++;if(q.drone)drones++}if(live>=60||(m.dr&&drones>=4))return;const g=m.dr?'':m.g;if(!m.dr&&(typeof g!=='string'||!Object.hasOwn(PG,g)))return;
 const vec=(a,lim)=>Array.isArray(a)&&a.length===3?a.map(v=>num(v,-lim,lim)):null,p=vec(m.p,NET_MAX.xy),v=vec(m.v,120),r=NET.rs;
 if(!p||p.includes(null)||!v||v.includes(null))return;
 // a shot starts at the opponent's vehicle
 if(!r||Math.hypot(-p[0]+r.x,-p[2]+r.z)>NET_MAX.shotFrom)return;
 const o={pos:new V3(-p[0],p[1],-p[2]),vel:new V3(-v[0],v[1],-v[2]),grav:num(m.gr,-60,60)||0,arc:!!m.arc,life:num(m.l,.05,12)||2,
  dmg:netDmg(num(m.d,0,NET_DMG[m.dr?'drone':g]||0)||0)*NET_K,splash:num(m.sp,0,6)||0,size:num(m.sz,0,2.5)||0,from:'r'};
 if(m.dr){o.mesh=droneMesh();o.drone=true;o.seek=true;o.climb=.6;o.retry=0;o.turn=2.4;o.speed=16}else{o.geo=g;o.mat=g==='tracer'?PJM.etr:PJM[g]||PJM.rocket}
 if(m.k==='can')o.kind='can';if(m.h){o.homing=true;o.tgt='player';o.turn=num(m.tu,0,6)||3;o.speed=num(m.spd,1,40)||20}shoot(o);
 const d=Math.hypot(o.pos.x-player.x,o.pos.z-player.z);if(g==='tracer')sfx.emg(d);else if(g==='shell')sfx.ecannon(d);else if(g==='rocket'||g==='missile')sfx.launch(d)}
// a projectile that reaches the opponent's vehicle
function ghostHit(p){const t=NET.tg;if(!t.alive)return false;return p.pos.distanceTo(t.pos)<t.r+.45}
// remote player's vehicle
function ghostBuild(ty){if(NET.g)world.remove(NET.g.g);NET.g=buildVeh(ty,'red');NET.gty=ty;NET.g.g.visible=false;NET.tg.r=VEH[ty].r}
// runs in the game loop: whatever goes wrong here must not stop the game
function netUpdate(dt){try{netUpdate0(dt)}catch(e){console.warn('online update',e);NET.rs=null}}
function netUpdate0(dt){const now=performance.now();NET.shotT=(NET.shotT||0)+dt;if(NET.shotT>=1){NET.shotT=0;NET.shotN=0;NET.dmgN=0}
 NET.sendT-=dt;if(NET.sendT<=0){NET.sendT=1/15;
  netSend({t:'s',ty:player.type,x:r2(player.x),y:r2(player.y),z:r2(player.z),h:r2(player.h),ty2:r2(player.tYaw),st:player.state,hp:r2(player.hp),rs:r2(player.rs||0),f:r2(player.fold||0),c:carrying?1:0})}
 NET.pingT=(NET.pingT||0)-dt;if(NET.pingT<=0){NET.pingT=PING.every;if(NET.ws&&NET.ws.readyState===1)NET.ws.send('{"t":"ping"}')}
 if(now-NET.last>12000&&!NET.over){if(now-NET.pong>PING.dead)endGame(false,'conn');else endGame(true,'gone');return}
 const m=NET.rs;if(!m)return;if(!NET.g||NET.gty!==m.ty)ghostBuild(m.ty);
 const g=NET.g.g,P=NET.g.P,show=m.st==='active'||m.st==='docking'||m.st==='sinking'||m.st==='rising',air=VEH[m.ty].air;
 if(m.st==='dead'&&NET.gst!=='dead'&&g.visible)explode(new V3(NET.gp.x,NET.gp.y+1,NET.gp.z),2.2);
 const tx=-m.x,tz=-m.z,th=m.h+Math.PI;
 if(!g.visible||Math.hypot(tx-NET.gp.x,tz-NET.gp.z)>12){NET.gp.set(tx,m.y,tz);NET.gh=th}
 else{const k=Math.min(1,dt*12);NET.gp.x+=(tx-NET.gp.x)*k;NET.gp.y+=(m.y-NET.gp.y)*k;NET.gp.z+=(tz-NET.gp.z)*k;NET.gh=wrap(NET.gh+wrap(th-NET.gh)*k)}
 NET.gst=m.st;g.visible=show;g.position.set(NET.gp.x,NET.gp.y+(air?1:0),NET.gp.z);g.rotation.y=NET.gh;
 if(P.turret)P.turret.rotation.y=wrap(m.ty2-m.h);if(P.rotor){setFold(P,m.f||0);P.rotor.rotation.y+=dt*25*(m.rs||0);if(P.trot)P.trot.rotation.x+=dt*30*(m.rs||0)}
 const t=NET.tg;t.alive=m.st==='active';t.x=NET.gp.x;t.z=NET.gp.z;t.hd=NET.gh;t.life=t.alive?1:0;t.pos.set(NET.gp.x,NET.gp.y+(air?1:.9),NET.gp.z);
 // my blue towers turn and fire at the opponent here only for show: on the opponent's screen they are red and do the damage
 for(const s of blueGuns()){if(!s.alive||!s.piv)continue;const d=Math.hypot(t.x-s.x,t.z-s.z);
  const mo=s.type==='mortar';if(!t.alive||d>(mo?34:19)*VIS()||(mo&&(air||d<6))||(s.type==='sam'&&(!air||(s.pw&&!s.pw.alive)))){s.piv.rotation.y+=dt*.3;continue}
  s.piv.rotation.y=wrap(Math.atan2(t.x-s.x,t.z-s.z)-s.g.rotation.y);s.cool-=dt;if(s.cool>0)continue;
  if(s.type==='sam'){s.cool=4.2+rnd();const o=new V3(s.x,G+1.8,s.z);shoot({geo:'missile',mat:PJM.missile,pos:o,vel:new V3(0,10,0),life:5,dmg:0,size:1.2,homing:true,tgt:t,turn:1.9,speed:14,from:'v'});sfx.launch(Math.hypot(player.x-s.x,player.z-s.z));continue}
  if(mo){s.cool=6.5+rnd()*2.5;mortarShot(s,t.x+(rnd()-.5)*2,t.z+(rnd()-.5)*2,'v');continue}
  if(s.burst>0){s.burst--;s.cool=.14;const o=new V3(s.x,G+5.95,s.z),dir=t.pos.clone().sub(o).normalize().add(rv(.05)).normalize();o.addScaledVector(dir,1.8);
   shoot({geo:'tracer',mat:PJM.ptr,pos:o,vel:dir.multiplyScalar(34),life:.9,dmg:0,from:'v'});sfx.emg(Math.hypot(player.x-s.x,player.z-s.z))}else{s.burst=5;s.cool=1.5+rnd()*.7}}}
let _bg=null,_bgW=null;const blueGuns=()=>{if(_bgW!==world){_bgW=world;_bg=structs.filter(s=>s.team==='blue'&&(s.type==='tower'||s.type==='sam'||s.type==='mortar'))}return _bg};
// leaving the app for more than 12 seconds loses an online battle (the other player's game ends it too)
platform.on('pause',()=>{NET.hidAt=performance.now()});
platform.on('resume',()=>{if(NET.on&&started&&!NET.over&&NET.hidAt&&performance.now()-NET.hidAt>12000)endGame(false,'gone');NET.hidAt=0});
// ends of an online battle: tell the other side, show only the way back to the menu
function netEnd(won,why){NET.over=true;if(!NET.rx)netSend({t:'end',won,why});const ws=NET.ws;setTimeout(()=>{if(NET.ws===ws)netClose()},800);
 $('bAgain').style.display=$('bAgain2').style.display='none';$('bNext').style.display='none';
 if(won){$('winH').textContent=TT('ניצחת!');$('winSub').textContent=NET_WIN[why]||TT('ניצחת בקרב.')}}
const NET_WIN={flag:TT('הבאת את הדגל של היריב לבונקר שלך!'),jeep:TT("הג'יפ של היריב הושמד ולא נשאר לו ארגז תיקון."),gone:TT('היריב התנתק מהקרב.'),left:TT('היריב עזב את הקרב.'),quit:TT('היריב פרש מהקרב.')};
function netLeave(){if(NET.on&&started&&!NET.over){NET.over=true;netSend({t:'end',won:false,why:'quit'})}netClose();NET.on=false;NET.rs=null;
 if(NET.g){world&&world.remove(NET.g.g);NET.g=null;NET.gty=''}NET.tg.alive=false;$('bAgain').style.display=$('bAgain2').style.display=''}
// menu panel
$('olRandom').onclick=()=>netConnect('random');
$('olCreate').onclick=()=>netConnect('create');
$('olJoin').onclick=()=>netConnect('join',$('olIn').value.toUpperCase().replace(/[^A-Z0-9]/g,''));
$('olIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('olJoin').click()});
$('olCancel').onclick=()=>{netClose();netStatus('')};
$('olCopy').onclick=()=>{const l=inviteLink(NET.code);if(navigator.share&&isTouch)navigator.share({title:TT('תפוס את הדגל'),text:TT('בוא לשחק נגדי ב"תפוס את הדגל"! קוד: ')+NET.code,url:platform.siteUrl?l:undefined}).catch(()=>{});
 else navigator.clipboard?.writeText(l).then(()=>toast(TT('הקישור הועתק')),()=>{})};
{const j=new URLSearchParams(location.search).get('join');if(j){setTimeout(()=>{setMode('online');menuStep('setup');$('olIn').value=j.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);netConnect('join',$('olIn').value)},50);
 try{const u=new URL(location.href);u.searchParams.delete('join');history.replaceState(null,'',u.pathname+u.search)}catch(e){}}}
