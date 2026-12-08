// Player progress kept on this device (ib-stats, see core/save.js): battles and wins per mode, play time,
// what was destroyed, and the best winning time per mode. Written at the end of every battle (recordGame),
// shown in the menu's "My progress" panel. Kept separate from the game objects, so a server profile
// can later take the same record.
const STAT_MODES=['train','raid','ctf','story','online'];
const statsNew=()=>({games:0,wins:0,time:0,structs:0,soldiers:0,vehicles:0,modes:Object.fromEntries(STAT_MODES.map(m=>[m,{g:0,w:0,best:0}]))});
// every field is checked: anything missing or not a sensible number starts from zero
function loadStats(){const st=statsNew(),raw=saveGet('ib-stats');if(raw==null)return st;let o;try{o=JSON.parse(raw)}catch(e){o=null}
 if(!o||typeof o!=='object'){saveBad('ib-stats',raw);return st}
 const n=x=>typeof x==='number'&&isFinite(x)&&x>=0?Math.min(1e9,x):0;
 for(const k of['games','wins','time','structs','soldiers','vehicles'])st[k]=n(o[k]);
 for(const m of STAT_MODES){const q=o.modes&&o.modes[m];if(q&&typeof q==='object')for(const k of['g','w','best'])st.modes[m][k]=n(q[k])}
 return st}
let STATS=loadStats();
// one finished battle: mode, won, seconds, and what this player destroyed
function recordGame(mode,won,sec,d){const s=STATS,m=s.modes[mode]||(s.modes[mode]={g:0,w:0,best:0});sec=Math.max(0,Math.round(sec));
 s.games++;m.g++;s.time+=sec;s.structs+=d.structs||0;s.soldiers+=d.soldiers||0;s.vehicles+=d.vehicles||0;
 if(won){s.wins++;m.w++;if(!m.best||sec<m.best)m.best=sec}
 savePut('ib-stats',JSON.stringify(s));renderStats()}
const statT=s=>s>=3600?TT('{0} שעות',(s/3600).toFixed(1)):s>=60?TT('{0} דקות',Math.round(s/60)):TT('{0} שניות',s);
function renderStats(){const b=$('statsBody');if(!b)return;const s=STATS;
 if(!s.games){b.textContent=TT('עוד לא שיחקת. הקרב הראשון שלך יופיע כאן.');return}
 const names={train:TT('אימון'),raid:TT('פשיטה'),ctf:TT('שני דגלים'),story:TT('מסע סיפור'),online:TT('אונליין')};
 const row=(a,c)=>{const r=document.createElement('div');r.className='srow';const x=document.createElement('b');x.textContent=a;const y=document.createElement('span');y.textContent=c;r.append(x,y);return r};
 b.textContent='';
 b.append(row(TT('קרבות'),TT('{0} · ניצחונות {1} ({2}%)',s.games,s.wins,Math.round(s.wins/s.games*100))),row(TT('זמן משחק'),statT(s.time)),
  row(TT('השמדת'),TT('{0} מבנים · {1} חיילים · {2} כלים',s.structs,s.soldiers,s.vehicles)));
 for(const m of STAT_MODES){const q=s.modes[m];if(!q.g)continue;b.append(row(names[m],TT('{0} קרבות · {1} ניצחונות',q.g,q.w)+(q.best?TT(' · שיא {0}',fmtSec(q.best)):'')))}}
const fmtSec=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
