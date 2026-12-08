// Saved data on the device (localStorage; in the apps mirrored to native storage by src/platform).
//   ib-save-v   save format version (SAVE_V). A missing value means a save from before versions (0.11.x or older).
//   ib-settings settings object, read through loadSettings() so that bad values fall back to defaults
//   ib-story    number of story missions completed
//   ib-lang     'he' | 'en' | 'ru'
//   ib-stats    the player's progress: battles, wins, time, kills, best times (core/stats.js)
// To change the format: raise SAVE_V and add a step to SAVE_STEPS that turns version n-1 into n.
// Old saves are upgraded once at start; nothing is deleted. A value that cannot be read is copied
// to ib-bad-<key> before the default replaces it, so it can still be recovered by hand.
const SAVE_V=1;
const SAVE_STEPS={
 1:()=>{} // 0 -> 1: same keys as before; only the version is recorded
};
const saveGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const savePut=(k,v)=>{try{localStorage.setItem(k,String(v));return true}catch(e){return false}};
const saveBad=(k,v)=>{if(v!=null)savePut('ib-bad-'+k,v)};
(function saveMigrate(){let v=parseInt(saveGet('ib-save-v'),10);if(!(v>=0))v=0;
 if(v>SAVE_V)return;// saved by a newer version (the player went back to an older build): read it as it is, change nothing
 for(let n=v+1;n<=SAVE_V;n++){try{SAVE_STEPS[n]()}catch(e){console.error('save step',n,e)}}
 if(v!==SAVE_V)savePut('ib-save-v',SAVE_V)})();
// settings: every field is checked; anything unknown, missing or out of range takes the default
function loadSettings(def){const raw=saveGet('ib-settings');if(raw==null)return {...def};let o;try{o=JSON.parse(raw)}catch(e){o=null}
 if(!o||typeof o!=='object'||Array.isArray(o)){saveBad('ib-settings',raw);return {...def}}
 const r={...def},n=(x,a,b)=>typeof x==='number'&&isFinite(x)?Math.max(a,Math.min(b,x)):undefined,one=(x,l)=>l.includes(x)?x:undefined;
 const chk={music:x=>n(x,0,100),fx:x=>n(x,0,100),q:x=>one(x,[0,1,2]),qAuto:x=>typeof x==='boolean'?x:undefined,aim:x=>one(x,['manual','auto']),or:x=>one(x,['auto','landscape','portrait'])};
 for(const k in chk){const v=chk[k](o[k]);if(v!==undefined)r[k]=v}return r}
function loadStory(max){const raw=saveGet('ib-story');if(raw==null)return 0;const v=parseInt(raw,10);if(!(v>=0)){saveBad('ib-story',raw);return 0}return Math.min(v,max)}
