// Synthesized sound effects and music
/* ================= AUDIO ================= */
const sfx=(()=>{let ac=null,master,mus,fx,nb,step=0,next=0,loop=0,mv=.28,fv=.7;
 const mf=m=>440*Math.pow(2,(m-69)/12);
 function tone(type,f,t,d,v,dst,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+.03)}
 function noise(t,d,v,dst,fq,type='lowpass',fq2){const s=ac.createBufferSource();s.buffer=nb;const f=ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(fq,t);if(fq2)f.frequency.exponentialRampToValueAtTime(fq2,t+d);const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dst);s.start(t);s.stop(t+d+.03)}
 const _=null;
 // music: a playlist of original tracks, each a 4-bar loop of 16 steps per bar, played over and over (MUS_MIN) before the next
 // one starts after a short rest. The lead line comes in on every other pass of the loop.
 const P=(...bars)=>bars.flat();
 const kick=(t,v=.7)=>tone('sine',140,t,.18,v,mo,40),snare=(t,v=.35,d=.14)=>noise(t,d,v,mo,1800,'bandpass'),hat=(t,v=.12)=>noise(t,.03,v,mo,7000,'highpass');
 // 1 assault: chiptune in A minor (the game's first theme)
 const A_LEAD=[69,_,72,_,76,_,74,72,69,_,67,_,69,_,_,_, 65,_,69,_,72,_,74,72,69,_,65,_,67,_,69,_, 67,_,71,_,74,_,76,74,71,_,67,_,74,_,76,_, 76,_,75,_,76,_,80,_,83,_,80,_,76,_,_,_];
 const A_ROOT=[45,41,43,40],A_CH=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]];
 // 2 spy: a 60s-style walking bass, twangy guitar and organ stabs in E minor
 const S_ROOT=[40,40,36,35],S_WALK=[0,_,0,_,2,_,3,_,2,_,0,_,7,_,5,_];
 const S_LEAD=P([64,_,_,67,_,_,71,_,70,_,_,67,_,_,_,_],[64,_,_,67,_,_,71,_,72,_,71,_,67,_,_,_],[60,_,_,64,_,_,67,_,66,_,_,64,_,_,_,_],[71,_,_,_,69,_,_,_,68,_,_,_,71,_,_,_]);
 // 3 tension: slow, a ticking clock, a dark drone and half-step moves in D minor
 const T_ROOT=[38,39,38,37],T_LEAD=new Array(64).fill(_);[[0,74],[6,77],[12,76],[16,75],[22,74],[28,70],[32,74],[38,77],[44,81],[48,80],[54,77],[60,73]].forEach(([i,m])=>T_LEAD[i]=m);
 // 4 vintage march: oom-pah tuba, a marching snare with rolls, a two-voice brass line in G minor
 const M_ROOT=[43,38,41,43],M_SN=[1,0,0,1,1,0,1,0,1,0,1,1,1,0,1,0];
 const M_LEAD=P([67,_,_,_,70,_,_,69,67,_,_,_,62,_,_,_],[62,_,_,_,66,_,_,69,74,_,_,_,72,_,70,_],[65,_,_,_,69,_,_,72,77,_,_,_,75,_,74,_],[74,_,72,_,70,_,69,_,67,_,_,_,_,_,_,_]);
 // 5 night: an 80s synth arpeggio over four-on-the-floor drums in F minor
 const N_ROOT=[41,37,39,36],N_Q=[[0,3,7],[0,4,7],[0,4,7],[0,4,7]],N_ARP=[0,1,2,1,0,1,2,3];
 const N_LEAD=P([72,_,_,_,_,_,75,_,_,_,77,_,_,_,_,_],[77,_,_,_,_,_,80,_,_,_,79,_,77,_,_,_],[75,_,_,_,_,_,79,_,_,_,82,_,_,_,_,_],[79,_,_,_,_,_,76,_,_,_,74,_,72,_,_,_]);
 // 6 operation: cinematic military in C minor, a marching snare with ghost notes, heavy drums, low string ostinato, horn call
 const O_ROOT=[36,32,34,31],O_SN=[3,0,1,1,3,0,1,0,3,0,1,1,3,1,2,1];
 const O_LEAD=P([60,_,_,_,_,_,63,_,67,_,_,_,_,_,_,_],[68,_,_,_,_,_,67,_,65,_,_,_,63,_,_,_],[65,_,_,_,_,_,67,_,70,_,_,_,_,_,68,_],[67,_,_,_,_,_,_,_,62,_,_,_,59,_,_,_]);
 // 7 recon: a heartbeat, radar pings, a low string that swells bar by bar, a building snare roll and a bugle call in E minor
 const R_ROOT=[40,40,41,39],R_LEAD=new Array(64).fill(_);[[0,64],[3,67],[6,71],[8,76],[20,71],[24,67],[28,64],[32,65],[35,69],[38,72],[40,77],[52,75],[56,71],[60,66]].forEach(([i,m])=>R_LEAD[i]=m);
 const TRACKS=[
  {bpm:150,n:4,p(t,s,b,bar,lp){const r=A_ROOT[bar];if(b%2===0)tone('triangle',mf(r+(b%4?12:0)),t,.2,.5,mo);tone('square',mf(A_CH[bar][b%3]+12),t,.07,.05,mo);
   const l=A_LEAD[s];if(l&&lp%2===1)tone('square',mf(l),t,.2,.12,mo);if(b===0||b===8||b===10)kick(t);if(b===4||b===12)snare(t);if(b%2)hat(t)}},
  {bpm:100,n:3,g:.9,p(t,s,b,bar,lp){const r=O_ROOT[bar],st=60/100/4,v=O_SN[b];
   tone('sawtooth',mf(r+(b%4===3?7:0)),t,.09,.13,mo);if(b===0){tone('sawtooth',mf(r+12),t,st*16,.03,mo);tone('triangle',mf(r-12),t,st*8,.25,mo)}
   if(v)snare(t,v===3?.3:v===2?.18:.08,.07);if(b===0||b===6||(bar===3&&b===12))tone('sine',90,t,.6,.8,mo,32);
   const l=O_LEAD[s];if(l&&lp%2===1){tone('square',mf(l),t,.55,.08,mo);tone('triangle',mf(l-12),t,.55,.12,mo)}}},
  {bpm:132,n:4,g:1.3,p(t,s,b,bar,lp){const r=S_ROOT[bar],w=S_WALK[b];if(w!==_)tone('triangle',mf(r+w),t,.16,.5,mo);
   if(b%4===2)for(const k of bar===3?[3,6,10]:[3,7,10])tone('square',mf(r+12+k),t,.08,.03,mo);
   const l=S_LEAD[s];if(l&&lp%2===1){tone('sawtooth',mf(l),t,.18,.07,mo);tone('sawtooth',mf(l)*1.006,t+.02,.14,.04,mo)}
   if(b===0||b===8)kick(t,.5);if(b===4||b===12)snare(t,.25,.1);if(b%2===0)hat(t,.07)}},
  {bpm:96,n:3,g:1.7,p(t,s,b,bar,lp){const r=T_ROOT[bar],st=60/96/4;if(b===0){tone('sine',mf(r+12),t,st*16,.14,mo);tone('sawtooth',mf(r),t,st*16,.03,mo)}
   if(b%2===0)tone('sawtooth',mf(r+(b%8===6?12:0)),t,.1,.1,mo);hat(t,b%4===0?.09:.04);if(b===0||b===10)kick(t,.6);if(b===12&&bar===3)snare(t,.2,.3);
   const l=T_LEAD[s];if(l&&lp%2===1){tone('sine',mf(l),t,.5,.12,mo);tone('sine',mf(l),t+st*3,.4,.04,mo)}}},
  {bpm:112,n:3,g:1.5,p(t,s,b,bar,lp){const r=M_ROOT[bar];if(b%8===0)tone('triangle',mf(r),t,.25,.5,mo);if(b%8===4)tone('triangle',mf(r+7),t,.2,.4,mo);
   if(M_SN[b]||(bar===3&&b>=12))snare(t,b%4===0?.3:.16,.07);if(b===0||b===8)kick(t,.55);
   const l=M_LEAD[s];if(l&&lp%2===1){tone('square',mf(l),t,.3,.1,mo);tone('square',mf(l-4),t,.3,.04,mo)}else if(l&&lp%2===0&&b%8===0)tone('square',mf(l-12),t,.25,.05,mo)}},
  {bpm:88,n:3,g:1.4,p(t,s,b,bar,lp){const r=R_ROOT[bar],st=60/88/4;hat(t,b%4===0?.08:.03);
   if(b===0||b===2)kick(t,b?.4:.65);if(b===8||b===10)kick(t,b===8?.5:.3);if(b===0)tone('sine',1250,t,.9,.06,mo,1180);
   if(b%4===0){tone('triangle',mf(r),t,.3,.4,mo);tone('sawtooth',mf(r+12),t,st*4,.012+bar*.008,mo)}
   if(bar===3&&b>=8)snare(t,.06+(b-8)*.03,.06);
   const l=R_LEAD[s];if(l&&lp%2===1){tone('square',mf(l),t,.4,.07,mo);tone('triangle',mf(l),t,.5,.1,mo)}}},
  {bpm:116,n:4,g:1.15,p(t,s,b,bar,lp){const r=N_ROOT[bar],q=N_Q[bar],k=N_ARP[b%8];tone('sawtooth',mf(r+24+(k===3?12:q[k])),t,.09,.04,mo);
   if(b%2===0)tone('triangle',mf(r+(b%4===2?12:0)),t,.14,.45,mo);if(b%4===0)kick(t,.65);if(b===4||b===12)noise(t,.28,.28,mo,1400,'bandpass',500);if(b%4===2)hat(t,.1);
   const l=N_LEAD[s];if(l&&lp%2===1){tone('triangle',mf(l),t,.45,.16,mo);tone('sine',mf(l+12),t,.3,.03,mo)}}}];
 // every track plays for at least this long (whole passes of its loop) before the next one
 const MUS_MIN=75;
 let ti=0,gap=0,mo=null;
 function sched(){if(paused){next=ac.currentTime+.05;return}while(next<ac.currentTime+.12){const T=TRACKS[ti],st=60/T.bpm/4;if(!T.gn){T.gn=ac.createGain();T.gn.gain.value=T.g||1;T.gn.connect(mus)}mo=T.gn;
   if(gap>0){gap--;next+=st;continue}
   const t=next,s=step%64,bar=(s/16)|0,b=s%16;T.p(t,s,b,bar,loop);
   next+=st;step++;if(step%64===0){loop++;if(loop*64*st>=Math.max(MUS_MIN,T.n*64*st)){loop=0;step=0;ti=(ti+1)%TRACKS.length;gap=8}}}}
 // a rocket launch: the ignition crack and thump, then the motor's roar going away
 function whoosh(t,v){tone('sine',110,t,.16,.55*v,fx,42);noise(t,.07,.5*v,fx,900,'lowpass');
  noise(t+.02,.35,.32*v,fx,1300,'bandpass',3800);noise(t+.02,1.1,.45*v,fx,2600,'lowpass',260);tone('sawtooth',95,t+.02,.6,.05*v,fx,60)}
 const vol=d=>clamp(1-(d||0)/55,0,1);
 const ok=()=>!!ac&&!paused;
 return{suspend(){if(ac&&ac.state==='running')ac.suspend().catch(()=>{})},resume(){if(ac&&ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})},
  init(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();addEventListener('pointerdown',()=>{if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})},{passive:true});master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);mus=ac.createGain();mus.gain.value=mv;mus.connect(master);fx=ac.createGain();fx.gain.value=fv;fx.connect(master);
   nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;next=ac.currentTime+.1;setInterval(sched,25)},
  vol(m,f){mv=.4*m/100;fv=f/100;if(mus){mus.gain.value=mv;fx.gain.value=fv}},
  cannon(){if(!ok())return;const t=ac.currentTime;noise(t,.35,.7,fx,1200,'lowpass',200);tone('square',150,t,.2,.25,fx,45)},
  ecannon(d){if(!ok()||vol(d)<=0)return;const t=ac.currentTime;noise(t,.35,.6*vol(d),fx,1000,'lowpass',200)},
  mg(){if(ok())noise(ac.currentTime,.06,.3,fx,2500,'bandpass')},
  emg(d){if(ok()&&vol(d)>0)noise(ac.currentTime,.05,.2*vol(d),fx,1600,'bandpass')},
  rifle(d){if(ok()&&vol(d)>0)noise(ac.currentTime,.07,.15*vol(d),fx,3000,'bandpass')},
  // the heli's salvo: two launches a moment apart
  rocket(){if(!ok())return;const t=ac.currentTime;whoosh(t,1);whoosh(t+.13,.85)},
  boom(s,d){if(!ok())return;const t=ac.currentTime,v=vol(d)*clamp(s/2,.3,1);if(v<=0)return;noise(t,.4+s*.3,.9*v,fx,900,'lowpass',80);tone('sine',90,t,.4,.6*v,fx,30)},
  launch(d){if(!ok()||vol(d)<=0)return;whoosh(ac.currentTime,.75*vol(d))},
  alarm(){if(ok())tone('square',880,ac.currentTime,.15,.12,fx)},
  sonar(){if(ok())tone('sine',1200,ac.currentTime,1.2,.25,fx,1100)},
  // flares: a pop, then the hot burning hiss with random crackles
  flare(){if(!ok())return;const t=ac.currentTime;tone('square',260,t,.06,.12,fx,120);noise(t,.05,.3,fx,2000);
   noise(t+.03,1.5,.2,fx,3200,'bandpass',1800);noise(t+.03,1.2,.1,fx,700,'lowpass',300);
   for(let i=0;i<16;i++){const r=.05+Math.random()*1.35;noise(t+r,.012+Math.random()*.02,.07+Math.random()*.16*(1-r/1.6),fx,3500+Math.random()*4000,'highpass')}},
  pop(){if(!ok())return;const t=ac.currentTime;tone('square',300,t,.12,.15,fx,120);noise(t,.15,.25,fx,1500)},
  thud(c){if(!ok())return;const t=ac.currentTime;noise(t,.12,.3,fx,500);if(c)tone('sine',120,t,.1,.3,fx,60)},
  lift(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',70,t,1.5,.08,fx,55);noise(t,1.5,.08,fx,400)},
  turbo(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',90,t,.8,.18,fx,260);noise(t,.6,.25,fx,800,'bandpass',3000)},
  drone(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',220,t,.9,.07,fx,330);tone('square',225,t,.9,.04,fx,335)},
  thunder(){if(!ok())return;const t=ac.currentTime;noise(t,2.2,.7,fx,300,'lowpass',60);noise(t,.3,.4,fx,1200,'lowpass',200)},
  pick(){if(!ok())return;const t=ac.currentTime;[72,76,79,84].forEach((m,i)=>tone('square',mf(m),t+i*.08,.12,.15,fx))},
  win(){if(!ac)return;const t=ac.currentTime;[67,72,76,79,76,79,84].forEach((m,i)=>tone('square',mf(m),t+i*.12,.2,.18,fx))}}})();

