// HUD, minimap, warnings
/* ================= HUD ================= */
const warn=$('warn'),msg=$('msg');let msgT=0;
function toast(t){msg.textContent=t;msg.style.opacity=1;msgT=2.6}
const mini=$('mini'),mx=mini.getContext('2d'),mbase=document.createElement('canvas');mbase.width=mbase.height=192;
const m2=v=>(v/T+W/2)*192/W;
function tri(x,z,h,c,s=5){mx.save();mx.translate(m2(x),m2(z));mx.rotate(-h);mx.fillStyle=c;mx.beginPath();mx.moveTo(0,s+3);mx.lineTo(s,-s);mx.lineTo(-s,-s);mx.fill();mx.restore()}
function drawMini(){mx.drawImage(mbase,0,0);for(const p of powers)if(!p.alive){mx.fillStyle=time%1<.5?'#ffd34a':'#3a3a30';mx.fillRect(m2(p.x)-3,m2(p.z)-3,6,6)}for(const s of structs)if(s.alive&&s.type!=='wall'){mx.fillStyle=s.type==='power'?'#ffd34a':s.type==='hut'?'#f0a030':s.type==='ruin'?'#55534d':TEAM[s.team];mx.fillRect(m2(s.x)-3,m2(s.z)-3,6,6)}
 const near=o=>NIGHT<.5||Math.hypot(o.x-player.x,o.z-player.z)<18;mx.fillStyle='#7a1a12';for(const s of soldiers)if(s.alive&&near(s))mx.fillRect(m2(s.x)-1,m2(s.z)-1,3,3);
 mx.fillStyle='#6fd0ff';for(const a of allies)if(a.alive)mx.fillRect(m2(a.x)-1.5,m2(a.z)-1.5,4,4);
 for(const c of crates){mx.fillStyle=CR[c.type].c;const z=c.type==='revive'?(time%.8<.4?8:6):5;mx.fillRect(m2(c.x)-z/2,m2(c.z)-z/2,z,z)}
 for(const b of boats)if(b.alive&&near(b))tri(b.x,b.z,b.hd,'#b02a20',4);
 if(NET.on&&NET.tg.alive&&(NET.rs.c||Math.hypot(NET.tg.x-player.x,NET.tg.z-player.z)<45))tri(NET.tg.x,NET.tg.z,NET.tg.hd,'#ff4040',5);
 for(const e of evs)if(e.alive&&(near(e)||e.raid))tri(e.x,e.z,e.hd,e.raid?'#ff9a1a':'#d83a2e',e.raid?5:4);
 if(blueState!=='base'){mx.fillStyle=time%.6<.3?'#6fb8ff':'#fff';mx.fillRect(m2(blueFlag.position.x)-4,m2(blueFlag.position.z)-4,8,8)}
 if(revealed&&!carrying){mx.fillStyle=redDrop&&time%.6<.3?'#fff':'#ffe14a';mx.fillRect(m2(flagPos.x)-4,m2(flagPos.z)-4,8,8)}
 if(player.g&&player.state!=='dead')tri(player.x,player.z,player.h,carrying?'#ffe14a':'#fff')}
let lastFleet='';
function updateFPV(on){const f=$('fpv'),show=camMode===2&&on;f.style.display=show?'block':'none';if(!show)return;
 const deg=((Math.round(-((player.type==='tank'||player.type==='apc'?player.tYaw:player.h+camCfg[2].yaw))*180/Math.PI)%360)+450)%360,dirs=['N','NE','E','SE','S','SW','W','NW'];
 $('fpvTape').textContent=dirs[Math.round(deg/45)%8]+' '+String(deg).padStart(3,'0')+'°';
 const S=VEH[player.type];$('fpvInfo').textContent=TT('{0} קמ"ש',Math.round(Math.abs(player.v)*3.6))+(S.air?TT(" · גובה {0} מ'",Math.max(0,Math.round((player.y-G)*3))):'')+` · ${S.spec}: ${player.ammo}`
 if(S.air){const l=$('hLad'),pt=(camCfg[2].pitch-.22)*110,roll=player.turnIn*.16*57.3,set=(id,f)=>{const r=$(id);if(r){const hgt=100*clamp(f,0,1);r.setAttribute('y',50-hgt);r.setAttribute('height',hgt)}};
  if(l)l.setAttribute('transform',`rotate(${roll.toFixed(1)}) translate(0 ${clamp(pt,-70,70).toFixed(1)})`);set('hAltF',(player.y-G)/14);set('hSpdF',Math.abs(player.v)/(S.speed||10))}}
function updateHUD(dt){updateClock();const S=VEH[player.type],on=!!player.g&&player.state!=='dead'&&player.state!=='garage';
 $('vname').textContent=on?S.name+(carrying?TT(' · דגל!'):''):started?TT('בבונקר'):TT('תפוס את הדגל');const f=on?clamp(player.hp/S.hp,0,1):0;const hb=$('hpbar');hb.style.width=(f*100)+'%';$('rbar').style.width=(on&&player.crip?clamp(player.rhp/60,0,1)*100:0)+'%';
 hb.style.background=hpFlash>0?'#fff':player.shield>0?'#6fb8ff':f>.5?'#7bd34a':f>.25?'#f0c03a':'#e5432f';
 $('extra').textContent=on?(player.type==='tank'?TT('נשק: {0} · ',player.wpn==='mg'?TT('מקלע'):TT('תותח')):player.type==='heli'?TT('רקטות: {0} · ',player.rcool>0?TT('נטען'):TT('מוכן')):'')+`${S.spec}: ${player.ammo}`+(S.sq?TT(' · חוליות: {0}',player.squads):'')+(player.type==='jeep'?TT(' · טורבו: {0}',player.tcool>0?Math.ceil(player.tcool):TT('מוכן')):'')+(S.air?TT(' · נורים: {0}',player.flares):'')+(player.shield>0?TT(' · מגן: {0}',Math.ceil(player.shield)):'')+(playerHidden()?TT(' · מוסתר בעשן'):'')+(player.crip?TT(' · זחל קרוע!'):''):'';
 const na=allies.filter(a=>a.alive).length;$('score').textContent=started?TT('מגדלים: {0}/{1} · חיילים: {2} · כלים: {3}',kills,totalTargets,skills,vkills)+(na?TT(' · קומנדו: {0}',na):'')+TT(' · דגל: {0}',revealed?(carrying?TT('אצלך'):flagDropTxt()||TT('נחשף')):TT('מוסתר'))+((GAME.mission?GAME.mission.tod:GAME.tod)==='cycle'?(nightTarget()?TT(' · 🌙 שחר בעוד {0}',fmtS(cycleLeft())):TT(' · ☀ לילה בעוד {0}',fmtS(cycleLeft()))):'')+(revives?TT(' · החייאות: {0}',revives):'')+(playerLit?TT(' · בזרקור!'):'')+(isCTF()?TT(' · הדגל שלך: {0}',blueState==='base'?TT('בבסיס'):blueState==='taken'?TT('נגנב!'):TT('נפל')):'')+objText():'';
 const fk=ORDER.map(t=>(fleet[t]?.alive?1:0)+(t===player.type&&on?'c':'')).join();if(fk!==lastFleet){lastFleet=fk;$('fleet').innerHTML=ORDER.map(t=>`<span class="${fleet[t]&&!fleet[t].alive?'dead':t===player.type&&on?'cur':''}">${VEH[t].name}</span>`).join('')}
 $('bSpec').textContent=S.spec;$('bSec').textContent=player.type==='tank'?(player.wpn==='mg'?TT('מקלע ⇄'):TT('תותח ⇄')):S.sec;
 const rk=$('bRkt');rk.style.display=on&&player.type==='heli'?'block':'none';rk.style.setProperty('--p',clamp(1-player.rcool/1.5,0,1));$('bSec').style.visibility=on?'visible':'hidden';$('bFlare').style.display=on&&S.air?'block':'none';
 const cd=canDock()&&!player.deploy;if(!cd){if(active())dockArm=true;dockT=0}$('bDock').style.display='none';const dh=$('dockHint');dh.style.display=cd&&dockArm?'block':'none';
 if(cd&&dockArm&&!paused){dockT+=dt;dh.textContent=TT('נכנס לבונקר בעוד {0} – הישאר על המשטח',Math.max(0,3-dockT).toFixed(1));if(dockT>=3){dockT=0;dockArm=false;dock()}}
 updateFPV(on);const gar=player.state==='garage'||player.state==='gout'||player.state==='gin';$('touch').style.visibility=gar?'hidden':'visible';$('hint').style.visibility=gar?'hidden':'visible';
 if(msgT>0){msgT-=dt;if(msgT<=0)msg.style.opacity=0}hpFlash-=dt;if(MD)drawMini()}

