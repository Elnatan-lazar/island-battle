// Flags, win/lose, game start
/* ================= FLAG ================= */
let hintT=0;
function updateFlag(dt){hintT-=dt;flagOps(dt);redFlag.userData.f.rotation.y=Math.sin(time*3)*.3;blueFlag.userData.f.rotation.y=Math.sin(time*3+1)*.3;
 if(NET.on){const t=NET.rs&&NET.rs.c&&NET.tg.alive;blueState=t?'taken':'base';if(t)blueFlag.position.set(NET.gp.x,NET.gp.y+.6,NET.gp.z)}
 else if(blueState==='taken'){const c=evs.find(e=>e.alive&&e.flag);if(c)blueFlag.position.set(c.x,G+.8,c.z);else blueState='base'}
 else if(blueState==='dropped'){blueFlag.position.set(blueDrop.x,G,blueDrop.z);blueDrop.t-=dt;
  if(blueDrop.t<=0||(active()&&!VEH[player.type].air&&Math.hypot(player.x-blueDrop.x,player.z-blueDrop.z)<3)){blueState='base';toast(TT('הדגל הכחול חזר לבסיס'));sfx.pick()}}
 if(blueState==='base')blueFlag.position.set(MD.blueFlag.x,G,MD.blueFlag.z);
 if(!revealed)return;
 if(!carrying){redFlag.position.set(flagPos.x,G,flagPos.z);redFlag.rotation.set(0,0,0);redFlag.visible=true;
  if(active()&&Math.hypot(player.x-flagPos.x,player.z-flagPos.z)<3&&!VEH[player.type].air){if(player.type==='jeep'){carrying=true;toast(TT('הדגל אצלך! חזור לבונקר הכחול'));sfx.pick();flagPicked()}else if(hintT<=0){hintT=3;toast(TT("רק הג'יפ יכול לקחת את הדגל"))}}}
 else{redFlag.position.set(player.x,player.y+.6,player.z);redFlag.rotation.y=player.h;redFlag.visible=camMode!==2; // in first person the flag on the jeep would hide the road
 if(active()&&Math.hypot(player.x-LIFT.x,player.z-LIFT.z)<6){if(TUT.on){carrying=false;revealed=false;redFlag.visible=false;sfx.pick();tutEv('flag')}else if(objFlag())endGame(true,'flag');else if(hintT<=0){hintT=4;toast(TT('הדגל לא הוא המטרה במשימה הזו'))}}}}
const fmtT=()=>{const s=Math.round((performance.now()-startTime)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const LOSE={jeep:[TT("הג'יפ הושמד"),TT("בלי ג'יפ אי אפשר להביא את הדגל. המשחק נגמר.")],flag:[TT('הדגל שלך נגנב'),TT('האויב הביא את הדגל הכחול לבסיס שלו.')],time:[TT('נגמר הזמן'),TT('המשימה לא הושלמה בזמן.')],gone:[TT('התנתקת מהקרב'),TT('היית מחוץ למשחק יותר מדי זמן – היריב ניצח.')],quit:[TT('פרשת מהקרב'),TT('היריב ניצח.')]};
LOSE.conn=[TT('החיבור לשרת נותק'),TT('הקרב הסתיים כי החיבור לאינטרנט נקטע.')];
LOSE.flag2=[TT('הדגל שלך נגנב'),TT('היריב הביא את הדגל הכחול לבונקר שלו.')];
function endGame(won,why='jeep'){if(!started)return;carrying=false;started=false;if(!won){const l=LOSE[NET.on&&why==='flag'?'flag2':why]||LOSE.jeep;$('loseH').textContent=l[0];$('loseSub').textContent=l[1]}if(GAME.mission&&!won)$('loseSub').textContent+=' · '+GAME.mission.n;const st=MAPS[mapIdx].name+' · '+D.n+TT(' · זמן: {0} · מגדלים ומשגרים: {1}/{2} · חיילים: {3} · כלי אויב: {4}',fmtT(),kills,totalTargets,skills,vkills);
 if(won&&GAME.mission){const mi=MISSIONS.indexOf(GAME.mission);storyDone=Math.max(storyDone,mi+1);try{localStorage.setItem('ib-story',storyDone)}catch(e){}
  $('winH').textContent=TT('משימה הושלמה!');$('winSub').textContent=GAME.mission.n+(mi===MISSIONS.length-1?TT(' · סיימת את כל המסע! כל הכבוד, מפקד.'):'');$('bNext').style.display=mi<MISSIONS.length-1?'block':'none'}
 else if(won&&why==='train'){$('winH').textContent=TT('האימון הושלם!');$('winSub').textContent=TT('עכשיו אתה יודע להפעיל את כל הכלים ומכיר את האויבים. מומלץ להתחיל בפשיטה ברמה קלה, או במסע הסיפור.');$('bNext').style.display='none'}
 else if(won){$('winH').textContent=TT('ניצחון!');$('winSub').textContent=TT('הדגל האדום הגיע לבונקר הכחול.');$('bNext').style.display='none'}
 recordGame(NET.on?'online':GAME.mission?'story':TUT.on||why==='train'?'train':isCTF()?'ctf':'raid',won,(performance.now()-startTime)/1000,{structs:kills,soldiers:skills,vehicles:vkills});
 if(NET.on)netEnd(won,why);
 if(won){$('winStats').textContent=st;$('win').style.display='flex';sfx.win()}else{$('loseStats').textContent=st;$('lose').style.display='flex'}}
function resetGame(){tutStop();document.body.classList.remove('inmenu');GAME.mission=GAME.mode==='story'?MISSIONS[selMission]:null;if(GAME.mission){selMap=GAME.mission.map;D=DIFF[GAME.mission.d]}if(isTrain()){selMap=TRAIN_MAP;D=TRAIN_D}
 if(NET.on){GAME.mode='online';D=NET_D}
 GAME.regenOn=NET.on?NET.regen:GAME.regen&&isCTF();
 loadMap(selMap);applyWeather();guardT=50;tKills=sKills=0;totalSams=structs.filter(s=>s.type==='sam'&&s.team==='red').length;for(const p of projs)scene.remove(p.m);projs.length=0;
 for(const t of ORDER)fleet[t]={alive:true,note:''};kills=skills=vkills=0;carrying=false;revealed=false;blueState='base';blueDrop=null;flagHome=null;redDrop=null;thiefWarned=false;flagMsg=null;raidT=40;gTime=0;dangerT=0;sub.state='idle';sub.g.visible=false;
 flagHut=huts[(rnd()*huts.length)|0];spawnInitialSoldiers();if(isCTF())spawnGuards(6);initFleet();if(NET.on){revealed=true;flagPos={...MD.redFlag};redFlag.visible=true}else if(!TH.space&&!isTrain())spawnBoats((DIFF.indexOf(D)+1)+(W>96?1:0));reinT=60;evT=45;crateT=0;if(!isTrain()){for(let i=0;i<6;i++)makeCrate();makeCrate('revive')}revives=0;
 startTime=performance.now();started=true;lastNightMsg=-1;NIGHT=nightTarget();paused=false;openGarage();if(isTrain()){tutStart();chooseVeh('tank')}}
function toMenu(){netLeave();tutStop();document.body.classList.add('inmenu');smokeFx.style.opacity=0;WX=null;wxLines.visible=wxPts.visible=false;if(MD){loadMap(selMap)}started=false;paused=false;for(const id of['settings','win','lose','garage'])$(id).style.display='none';GR.anim=null;$('start').style.display='flex';player.state='off';if(player.g){world.remove(player.g);player.g=null}buildCockpit()}

