// Synthesized sound effects and music
/* ================= AUDIO ================= */
const sfx=(()=>{let ac=null,master,mus,fx,nb,step=0,next=0,loop=0,mv=.28,fv=.7;
 const mf=m=>440*Math.pow(2,(m-69)/12);
 function tone(type,f,t,d,v,dst,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+.03)}
 function noise(t,d,v,dst,fq,type='lowpass',fq2){const s=ac.createBufferSource();s.buffer=nb;const f=ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(fq,t);if(fq2)f.frequency.exponentialRampToValueAtTime(fq2,t+d);const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dst);s.start(t);s.stop(t+d+.03)}
 const _=null;
 const LEAD=[69,_,72,_,76,_,74,72,69,_,67,_,69,_,_,_, 65,_,69,_,72,_,74,72,69,_,65,_,67,_,69,_, 67,_,71,_,74,_,76,74,71,_,67,_,74,_,76,_, 76,_,75,_,76,_,80,_,83,_,80,_,76,_,_,_];
 const ROOT=[45,41,43,40],CH=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]];
 function sched(){if(paused){next=ac.currentTime+.05;return}while(next<ac.currentTime+.12){const t=next,s=step%64,bar=(s/16)|0,b=s%16,r=ROOT[bar];
   if(b%2===0)tone('triangle',mf(r+(b%4?12:0)),t,.2,.5,mus);
   tone('square',mf(CH[bar][b%3]+12),t,.07,.05,mus);
   const l=LEAD[s];if(l&&loop%2===1)tone('square',mf(l),t,.2,.12,mus);
   if(b===0||b===8||b===10)tone('sine',140,t,.18,.7,mus,40);
   if(b===4||b===12)noise(t,.14,.35,mus,1800,'bandpass');
   if(b%2)noise(t,.03,.12,mus,7000,'highpass');
   next+=60/150/4;step++;if(step%64===0)loop++}}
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
  rocket(){if(!ok())return;const t=ac.currentTime;noise(t,.4,.35,fx,3000,'highpass',600);tone('sawtooth',500,t,.25,.08,fx,120)},
  boom(s,d){if(!ok())return;const t=ac.currentTime,v=vol(d)*clamp(s/2,.3,1);if(v<=0)return;noise(t,.4+s*.3,.9*v,fx,900,'lowpass',80);tone('sine',90,t,.4,.6*v,fx,30)},
  launch(d){if(!ok()||vol(d)<=0)return;const t=ac.currentTime;tone('sawtooth',180,t,.5,.15*vol(d),fx,900);noise(t,.6,.3*vol(d),fx,2000,'bandpass',500)},
  alarm(){if(ok())tone('square',880,ac.currentTime,.15,.12,fx)},
  sonar(){if(ok())tone('sine',1200,ac.currentTime,1.2,.25,fx,1100)},
  flare(){if(ok())noise(ac.currentTime,.3,.3,fx,4000,'highpass')},
  pop(){if(!ok())return;const t=ac.currentTime;tone('square',300,t,.12,.15,fx,120);noise(t,.15,.25,fx,1500)},
  thud(c){if(!ok())return;const t=ac.currentTime;noise(t,.12,.3,fx,500);if(c)tone('sine',120,t,.1,.3,fx,60)},
  lift(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',70,t,1.5,.08,fx,55);noise(t,1.5,.08,fx,400)},
  turbo(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',90,t,.8,.18,fx,260);noise(t,.6,.25,fx,800,'bandpass',3000)},
  drone(){if(!ok())return;const t=ac.currentTime;tone('sawtooth',220,t,.9,.07,fx,330);tone('square',225,t,.9,.04,fx,335)},
  thunder(){if(!ok())return;const t=ac.currentTime;noise(t,2.2,.7,fx,300,'lowpass',60);noise(t,.3,.4,fx,1200,'lowpass',200)},
  pick(){if(!ok())return;const t=ac.currentTime;[72,76,79,84].forEach((m,i)=>tone('square',mf(m),t+i*.08,.12,.15,fx))},
  win(){if(!ac)return;const t=ac.currentTime;[67,72,76,79,76,79,84].forEach((m,i)=>tone('square',mf(m),t+i*.12,.2,.18,fx))}}})();

