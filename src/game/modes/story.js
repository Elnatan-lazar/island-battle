// Game modes and story missions
/* ================= MODES / STORY ================= */
const GAME={mode:'raid',mission:null,wx:'rand',tod:'day',regen:false,regenOn:false};let gTime=0,tKills=0,sKills=0,totalSams=0;
const MISSIONS=[
 {n:TT('נחיתה ראשונה'),map:0,d:0,obj:{t:'towers',n:3},b:TT('האויב הקים מגדלי שמירה בג׳ונגל. השמד 3 מגדלי שמירה כדי לפתוח את הדרך לכוחות שלנו.')},
 {n:TT('שמיים נקיים'),map:1,d:0,obj:{t:'sams'},b:TT('משגרי הטילים מונעים מהמסוקים שלנו לטוס מעל הארכיפלג. השמד את כל משגרי הטילים.')},
 {n:TT('הדגל הראשון'),map:2,d:1,obj:{t:'flag'},b:TT('הדגל האדום מוחבא באחד המחסנים. מצא אותו והבא אותו עם הג׳יפ לבונקר.')},
 {n:TT('מרוץ בסופה'),map:3,d:1,wx:'storm',obj:{t:'flag',time:600},b:TT('סופת חול מכסה את נווה המדבר. יש לך 10 דקות להביא את הדגל לפני שתגבורת האויב מגיעה.')},
 {n:TT('קור כלבים'),map:5,d:1,wx:'storm',obj:{t:'sams'},b:TT('בסופת שלג על גושי הקרח, השמד את כל משגרי הטילים. הראות נמוכה – גם לאויב.')},
 {n:TT('העיר נופלת'),map:6,d:2,obj:{t:'towers',n:6},b:TT('העיר ההרוסה מלאה מגדלי שמירה. השמד 6 מהם. היעזר בחוליות הקומנדו.')},
 {n:TT('מבצע לילה'),map:9,d:1,obj:{t:'flag'},b:TT('תחת חסות החושך, חדור לבסיס האויב והבא את הדגל. הזרקורים סורקים את השטח.')},
 {n:TT('הגנה והתקפה'),map:10,d:1,ctf:true,obj:{t:'flag'},b:TT('מפת ענק. האויב שולח ג׳יפים לגנוב את הדגל שלך. הגן עליו – והבא את הדגל שלהם.')},
 {n:TT('נמל באש'),map:7,d:2,wx:'storm',obj:{t:'flag',time:720},b:TT('גשם זלעפות בנמל ההרוס. 12 דקות להביא את הדגל לפני שהספינות של האויב סוגרות את הגשרים.')},
 {n:TT('צעד קטן לאדם'),map:8,d:2,obj:{t:'flag'},b:TT('הקרב האחרון – על הירח. אין צוללות, אבל הלוויין של האויב מחכה למי שמתרחק מהבסיס.')}];
let storyDone=0;try{storyDone=+localStorage.getItem('ib-story')||0}catch(e){}
let selMission=Math.min(storyDone,MISSIONS.length-1);
const objFlag=()=>!GAME.mission||GAME.mission.obj.t==='flag';
const fmtS=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function objText(){const m=GAME.mission;if(!m)return'';const o=m.obj;let t=TT(' · משימה: ');
 if(o.t==='towers')t+=TT('מגדלים {0}/{1}',tKills,o.n);else if(o.t==='sams')t+=TT('משגרים {0}/{1}',sKills,totalSams);else t+=TT('הבא את הדגל');
 if(o.time)t+=TT(' · זמן: {0}',fmtS(Math.max(0,o.time-gTime)));return t}
function checkObjective(dt){gTime+=dt;const m=GAME.mission;if(!m||!started)return;const o=m.obj;
 if(o.t==='towers'&&tKills>=o.n)endGame(true);else if(o.t==='sams'&&sKills>=totalSams)endGame(true);
 else if(o.time&&gTime>o.time)endGame(false,'time')}
function renderStory(){const box=$('story');box.innerHTML=MISSIONS.map((m,i)=>{const lock=i>storyDone,done=i<storyDone;
 return `<button class="ms${i===selMission?' on':''}" data-i="${i}" ${lock?'disabled':''}><span class="mn">${i+1}</span><b>${m.n}</b><small>${lock?TT('נעול – השלם את המשימה הקודמת'):MAPS[m.map].name+' · '+DIFF[m.d].n+(done?TT(' · ✓ הושלמה'):'')}</small></button>`}).join('')+
 `<div class="brief"><b>${TT('תדריך · {0}',MISSIONS[selMission].n)}</b><p>${MISSIONS[selMission].b}</p></div>`;
 box.querySelectorAll('.ms').forEach(b=>b.onclick=()=>{selMission=+b.dataset.i;renderStory();loadMap(MISSIONS[selMission].map)})}
function setMode(m){GAME.mode=m;$('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));const st=m==='story',ol=m==='online',tr=m==='train';if(!ol&&(D===NET_D||D===TRAIN_D))D=DIFF[+($('diff').querySelector('.on')||{dataset:{d:1}}).dataset.d];
 $('story').style.display=st?'grid':'none';for(const id of['maps','mapsH','oDiff','oWx','oTod'])$(id).style.display=st||ol||tr?'none':'';$('online').style.display=ol?'':'none';for(const id of['oRegen'])$(id).style.display=m==='ctf'||ol?'':'none';$('bStart').style.display=ol?'none':'';if(!ol){netClose();netStatus('')}
 $('modeName').textContent=$('mode').querySelector(`[data-m=${m}] b`).textContent;$('modeDesc').textContent={train:TT('אימון: מדריך צעד אחר צעד על אי שקט. מתחילים בטנק עם מטרות אימון, עוברים למסוק, לנגמ"ש ולג׳יפ, ומכירים את האויבים. מומלץ למשחק הראשון.'),raid:TT('פשיטה: אתה תוקף את האי ומנסה לגנוב את הדגל האדום. 10 איים.'),ctf:TT('שני דגלים: מפות ענק. גם האויב שולח ג׳יפים לגנוב את הדגל הכחול שלך – הגן עליו!'),story:TT('מסע סיפור: 10 משימות ברצף. כל משימה פותחת את הבאה.'),online:TT('אונליין: קרב שני דגלים מול שחקן אמיתי. לכל אחד אותו בסיס – מגדלים, משגרים, תחנת כוח ובונקר עם 4 כלים. מי שמביא ראשון את הדגל של השני לבונקר שלו – מנצח.')}[m];
 if(ol){loadMap(10);return}
 if(tr){loadMap(TRAIN_MAP);return}
 if(st){renderStory();loadMap(MISSIONS[selMission].map);return}
 const cards=[...$('maps').querySelectorAll('.mc')];cards.forEach(c=>c.style.display=c.dataset.mode===m?'':'none');
 if((MAPS[selMap].mode||'raid')!==m){const c=cards.find(c=>c.dataset.mode===m);c.click()}}

