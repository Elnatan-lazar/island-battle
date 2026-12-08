// Start menu and settings
/* start menu + settings */
let selMap=0,paused=false;
{const box=$('maps');MAPS.forEach((m,i)=>{const c=document.createElement('canvas'),md=genMap(m);c.width=c.height=W;drawMapTo(c,md,THEMES[m.theme],1);
 const b=document.createElement('button');b.className='mc'+(i===0?' on':'');b.dataset.m=i;const img=document.createElement('img');img.src=c.toDataURL();img.alt='';const nb=document.createElement('b');nb.textContent=m.name;const sm=document.createElement('small');sm.textContent=m.desc;
 b.append(img,nb,sm);b.dataset.mode=m.mode||'raid';b.onclick=()=>{selMap=i;box.querySelectorAll('.mc').forEach(x=>x.classList.toggle('on',x===b));if(!started)loadMap(i)};box.append(b)})}
// the start menu has two screens: the mode tiles, then the options for the chosen mode
const menuStep=s=>{$('start').dataset.step=s;$('start').querySelector('.card').scrollTop=0};
$('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{setMode(b.dataset.m);menuStep('setup')});
$('bBack').onclick=()=>{netClose();netStatus('');menuStep('home')};
let QUICK_MODE=null;
// opening poster: about 3 seconds from launch, a tap skips it
{const sp=$('splash'),hide=()=>{if(!sp.isConnected||sp.classList.contains('out'))return;sp.classList.add('out');setTimeout(()=>sp.remove(),600)};
 let quick=null;try{quick=JSON.parse(sessionStorage.getItem('ib-quick'));sessionStorage.removeItem('ib-quick')}catch(e){}
 document.documentElement.classList.remove('quick');
 if(quick&&quick.step==='setup'&&$('mode').querySelector(`[data-m="${String(quick.mode).replace(/\W/g,'')}"]`))QUICK_MODE=quick.mode
 if(quick){sp.style.transition='opacity .45s ease-out';sp.style.pointerEvents='none';requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(hide,80)))}// after the first frames are drawn// back from a language change or an update: the blue fades out
 else if(location.search.includes('debug'))sp.remove();
 else{sp.onclick=hide;setTimeout(hide,Math.max(400,3000-performance.now()))}}
$('tod').querySelectorAll('button').forEach(b=>b.onclick=()=>{GAME.tod=b.dataset.t;$('tod').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));if(!started){NIGHT=nightTarget();if(GAME.tod==='night')NIGHT=1}});
$('regen').querySelectorAll('button').forEach(b=>b.onclick=()=>{GAME.regen=b.dataset.r==='1';$('regen').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
$('wx').querySelectorAll('button').forEach(b=>b.onclick=()=>{GAME.wx=b.dataset.w;$('wx').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
$('bNext').onclick=()=>{$('win').style.display='none';selMission=Math.min(selMission+1,MISSIONS.length-1);resetGame()};
// after the whole game has loaded; a language reload comes back to the same mode's setup screen
$('appVer').textContent=__APP_VERSION__;renderStats();
setTimeout(()=>{setMode(QUICK_MODE||'raid');if(QUICK_MODE)menuStep('setup')});
$('diff').querySelectorAll('button').forEach(b=>b.onclick=()=>{D=DIFF[+b.dataset.d];$('diff').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
let SET={music:70,fx:80,q:platform.qualityTier(),qAuto:true,aim:'manual',or:'auto'};SET=loadSettings(SET);
const saveSet=()=>{try{localStorage.setItem('ib-settings',JSON.stringify(SET))}catch(e){}};
function applyQuality(){const q=SET.q;renderer.setPixelRatio(q===0?1:q===1?Math.min(devicePixelRatio,1.25):Math.min(devicePixelRatio,2));sun.castShadow=q>0;const ms=q===2?2048:1024;
 if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 $('sQ').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.q===q));resize()}
$('sMusic').value=SET.music;$('sFx').value=SET.fx;
$('sMusic').oninput=e=>{SET.music=+e.target.value;sfx.vol(SET.music,SET.fx);saveSet()};$('sFx').oninput=e=>{SET.fx=+e.target.value;sfx.vol(SET.music,SET.fx);saveSet()};
$('sQ').querySelectorAll('button').forEach(b=>b.onclick=()=>{SET.q=+b.dataset.q;SET.qAuto=false;saveSet();applyQuality()});
const showAim=()=>$('sAim').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.a===SET.aim));showAim();
const showOr=()=>$('sOr').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.o===SET.or));showOr();
const applyOr=()=>platform.setOrientation(SET.or);applyOr();
function setOr(o){SET.or=o;saveSet();showOr();applyOr();tutOptR();tutEv('or')}
$('sOr').querySelectorAll('button').forEach(b=>b.onclick=()=>setOr(b.dataset.o));
$('sAim').querySelectorAll('button').forEach(b=>b.onclick=()=>{SET.aim=b.dataset.a;saveSet();showAim();tutOptR();tutEv('aim')});
function openSettings(){paused=!(NET.on&&started);$('settings').style.display='flex';$('bMenu').style.display=started?'block':'none';$('bResume').textContent=started?TT('המשך לשחק'):TT('סגור');$('bMenu').textContent=NET.on&&started?TT('פרוש מהקרב (הפסד)'):TT('חזרה לתפריט')}
function closeSettings(){paused=false;$('settings').style.display='none'}
// app hidden (home button, call, switching apps): pause and silence; Android back: settings / back / leave
// a new website version: offered here in the menu only, so a match is never cut off. Saved data is kept;
// the reload comes back to the same menu screen (like a language change).
{const show=()=>{$('bUpd').style.display=''};if(platform.updateReady)show();platform.on('update',show);
 $('bUpd').onclick=()=>{if(started)return;try{sessionStorage.setItem('ib-quick',JSON.stringify({step:$('start').dataset.step,mode:GAME.mode}))}catch(e){}fadeOut(platform.applyUpdate)}}
platform.on('pause',()=>{if(started&&!paused)openSettings();sfx.suspend()});
platform.on('resume',()=>sfx.resume());
platform.on('back',()=>{if(paused)closeSettings();else if(started)openSettings();else if($('start').dataset.step==='setup')$('bBack').click();else platform.exitApp()});
$('bSet').onclick=openSettings;$('bSet2').onclick=openSettings;$('bResume').onclick=closeSettings;$('bMenu').onclick=toMenu;$('bMenu2').onclick=toMenu;$('bMenu3').onclick=toMenu;
$('bStart').addEventListener('click',()=>{sfx.init();sfx.vol(SET.music,SET.fx);$('start').style.display='none';try{if(isTouch&&platform.canFullscreen)document.documentElement.requestFullscreen().then(applyOr).catch(()=>{})}catch(e){}resetGame()});
$('bAgain').addEventListener('click',()=>{$('win').style.display='none';resetGame()});$('bAgain2').addEventListener('click',()=>{$('lose').style.display='none';resetGame()});


// privacy policy: in the apps, open the website's copy in the phone's browser
if(platform.native&&platform.siteUrl)$('bPriv').href=platform.siteUrl.split('?')[0].replace(/[^/]*$/,'')+'privacy.html';
