// Day/night lighting, night vision, searchlights
/* ================= NIGHT ================= */
let NIGHT=0,LB=null,nvOn=false,flashL=0,revealT=0,playerLit=false,lastNightMsg=-1;const NIGHTC=new THREE.Color('#03060f'),NVC=new THREE.Color('#0a0f0a'),_c=new THREE.Color();
// day/night cycle (420 s): day 300 s shown as 06:00–18:00, night 120 s as 18:00–06:00
const cycleOn=()=>GAME.mode!=='online'&&!(TH&&TH.night)&&(GAME.mission?GAME.mission.tod:GAME.tod)==='cycle';let clkKey='';
function updateClock(){const on=started&&cycleOn();$('clock').style.display=on?'':'none';if(!on)return;const c=gTime%420,day=c<300;
 const h=day?6+c/300*12:(18+(c-300)/120*12)%24,left=day?300-c:420-c,hh=Math.floor(h),mm=Math.floor((h-hh)*60/10)*10;
 const k=hh+':'+mm+':'+Math.ceil(left);if(k===clkKey)return;clkKey=k;$('clock').className='hud'+(day?'':' night');
 $('clkI').textContent=day?'☀️':'🌙';$('clkT').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
 $('clkL').textContent=(day?TT('לילה בעוד '):TT('בוקר בעוד '))+Math.floor(left/60)+':'+String(Math.floor(left)%60).padStart(2,'0');$('clkB').style.width=(day?c/300:(c-300)/120)*100+'%'}
function nightTarget(){if(GAME.mode==='online'||GAME.mode==='train')return 0;if(TH&&TH.night)return 1;const m=GAME.mission?GAME.mission.tod||'day':GAME.tod;if(m==='night')return 1;if(m==='cycle'&&started)return gTime%420<300?0:1;return 0}
function cycleLeft(){const t=gTime%420;return t<300?300-t:420-t}
function updateLighting(dt){if(!LB)return;const tg=nightTarget();NIGHT+=clamp(tg-NIGHT,-dt/7,dt/7);const n=NIGHT;
 if(started&&tg!==lastNightMsg){if(lastNightMsg>=0)toast(tg?TT('יורד הלילה – רואים רק באור הפנסים'):TT('עלה השחר'));lastNightMsg=tg}
 const nv=n>.5&&!!player.g&&(active()||player.state==='rising'||player.state==='docking')&&(VEH[player.type].air||camMode===2);
 if(nv!==nvOn){nvOn=nv;canvas.style.filter=nv?'grayscale(1) sepia(1) hue-rotate(58deg) saturate(3.2) brightness(1.1) contrast(1.15)':'';$('nvMask').style.display=nv?'block':'none'}
 hemi.intensity=(nv?.95:LB.hi+(.1-LB.hi)*n)+flashL;sun.intensity=nv?.05:LB.si+(.05-LB.si)*n;flashL=Math.max(0,flashL-dt*10);
 _c.copy(LB.fogC).lerp(NIGHTC,n);if(nv)_c.copy(NVC);scene.fog.color.copy(_c);scene.background.copy(_c);
 PULSE.offset.y+=dt*1.3;for(const p of powers)if(p.cm)p.cm.opacity=p.alive?.45+.55*n:0;
 const cd=player.g&&player.state!=='garage'?camera.position.distanceTo(_cv.set(player.x,player.y,player.z)):20;
 scene.fog.near=nv?cd*.85+5:Math.max(LB.fogN+(cd*.85+9-LB.fogN)*n,cd*.5);scene.fog.far=nv?cd+30:Math.max(LB.fogF+(cd+34-LB.fogF)*n,cd+40)}
const _cv=new V3();
// searchlights: wander until one finds you, then hold on until you outrun it or leave its range
function updateSearch(dt){const show=NIGHT>.3;playerLit=false;const P=new V3(),cand=[];
 for(const s of structs){if(!s.sl)continue;for(const L of s.sl){const on=show&&s.alive;L.cone.visible=L.dec.visible=on;L.lp.material=on?LAMP_Y:LAMP_OFF;if(!on){L.lock=false;continue}
   if(!L.lock){L.t-=dt;if(L.t<=0){L.t=2+rnd()*3;L.ty=rnd()*6.28;L.td=6+rnd()*11}L.yaw+=clamp(wrap(L.ty-L.yaw),-.55*dt,.55*dt);L.dist+=(L.td-L.dist)*Math.min(1,dt*.6)}
   else{const want=Math.atan2(player.x-L.lx,player.z-L.lz),wd=Math.hypot(player.x-L.lx,player.z-L.lz);L.yaw+=clamp(wrap(want-L.yaw),-.85*dt,.85*dt);L.dist+=clamp(wd-L.dist,-4.5*dt,4.5*dt)}
   const px=L.lx+Math.sin(L.yaw)*L.dist,pz=L.lz+Math.cos(L.yaw)*L.dist,err=Math.hypot(px-player.x,pz-player.z),pd=Math.hypot(player.x-L.lx,player.z-L.lz);
   if(!L.lock&&active()&&err<2.4&&pd<22&&!playerHidden()){L.lock=true;toast(TT('זרקור ננעל עליך! צא מהאור'));sfx.alarm()}
   else if(L.lock&&(!active()||pd>22||err>3.4||playerHidden()))L.lock=false;
   if(L.lock)playerLit=true;
   P.set(px,G+.06,pz);const top=new V3(L.lx,G+6.98,L.lz),dir=P.clone().sub(top),len=dir.length();
   L.cone.position.copy(top);L.cone.quaternion.setFromUnitVectors(DOWN,dir.normalize());const rad=1.9*(.55+len/16);L.cone.scale.set(rad,len,rad);
   L.dec.position.copy(P);L.dec.rotation.z=-L.yaw;L.dec.scale.set(rad,rad*(1+L.dist/18),1);beamM.opacity=.1;decM.color.set(L.lock?'#ffd0a0':'#fff0b8');cand.push({d:Math.hypot(P.x-player.x,P.z-player.z),top,P:P.clone(),len,rad})}}
 cand.sort((a,b)=>a.d-b.d);SLS.forEach((l,k)=>{const c=cand[k];if(!c||c.d>45){l.intensity=0;return}l.position.copy(c.top);l.target.position.copy(c.P);l.angle=Math.min(1,Math.atan(c.rad*1.15/c.len));l.distance=c.len+12;l.intensity=6*NIGHT})}
const nightSees=(x,z)=>NIGHT<.5||playerLit||revealT>0||Math.hypot(player.x-x,player.z-z)<8;

