(() => {
"use strict";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 960, H = 600;
const $ = id => document.getElementById(id);
const ui = {
 overlay:$("overlay"), pause:$("pauseOverlay"), over:$("gameOverOverlay"), hud:$("hud"),
 mobile:$("mobileControls"), score:$("scoreValue"), wave:$("waveValue"),
 health:$("healthBar"), healthValue:$("healthValue"), ammo:$("ammoValue"), reserve:$("reserveValue"),
 best:$("bestMenu"), finalScore:$("finalScore"), finalWave:$("finalWave"), finalKills:$("finalKills"),
 toast:$("toast")
};
let state="menu", last=0, time=0, score=0, kills=0, wave=1, spawnTimer=0, shake=0, soundOn=true;
let player, zombies=[], bullets=[], particles=[], pickups=[], keys={}, mouse={x:W/2+100,y:H/2,down:false};
let mobile={x:0,y:0,active:false,fire:false}, ammo=12, reserve=60, reload=0, hurtFlash=0;
let best=Number(localStorage.getItem("laststand_best")||0);
ui.best.textContent=best.toLocaleString();

const rand=(a,b)=>Math.random()*(b-a)+a;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function resizeCanvas(){ /* fixed logical resolution; CSS scales it responsively */ }
window.addEventListener("resize",resizeCanvas);

function newGame(){
 state="playing"; score=0;kills=0;wave=1;time=0;spawnTimer=1;
 player={x:W/2,y:H/2,r:15,hp:100,speed:235,inv:0,angle:0};
 zombies=[];bullets=[];particles=[];pickups=[];ammo=12;reserve=60;reload=0;shake=0;hurtFlash=0;
 ui.overlay.classList.add("hidden");ui.pause.classList.add("hidden");ui.over.classList.add("hidden");
 ui.hud.classList.remove("hidden");if(matchMedia("(pointer:coarse)").matches)ui.mobile.classList.remove("hidden");
 updateHud();toast("WAVE 1 — THEY'RE COMING");
}
function updateHud(){
 ui.score.textContent=String(score).padStart(6,"0");ui.wave.textContent=wave;
 ui.health.style.width=player?player.hp+"%":"100%";ui.healthValue.textContent=player?Math.ceil(player.hp):100;
 ui.ammo.textContent=ammo;ui.reserve.textContent=reserve;
}
let audioCtx=null;
function beep(freq=180,dur=.06,type="square",vol=.025){
 if(!soundOn)return;
 try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.stop(audioCtx.currentTime+dur);}catch(e){}
}
function toast(msg){ui.toast.textContent=msg;ui.toast.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>ui.toast.classList.remove("show"),1500)}
function spawnZombie(){
 const side=Math.floor(rand(0,4));let x=side===0?-25:side===1?W+25:rand(0,W),y=side===2?-25:side===3?H+25:rand(0,H);
 const tough=Math.random()<Math.min(.08+wave*.012,.35);
 zombies.push({x,y,r:tough?19:15,hp:tough?3:2,speed:rand(43,65)+wave*2.2+(tough?-5:0),hit:0,tough,phase:rand(0,6.28)});
}
function shoot(){
 if(state!=="playing"||reload>0)return;
 if(ammo<=0){beep(90,.04,"sawtooth",.02);toast("EMPTY — PRESS SPACE TO RELOAD");return;}
 if(matchMedia("(pointer:coarse)").matches && zombies.length){
  let target=zombies[0], nearest=Infinity;
  for(const z of zombies){const d=dist(z,player);if(d<nearest){nearest=d;target=z;}}
  mouse.x=target.x;mouse.y=target.y;
 }
 const a=Math.atan2(mouse.y-player.y,mouse.x-player.x);
 const spread=rand(-.035,.035);
 bullets.push({x:player.x+Math.cos(a)*18,y:player.y+Math.sin(a)*18,vx:Math.cos(a+spread)*650,vy:Math.sin(a+spread)*650,life:1.1});
 ammo--;updateHud();beep(125,.07,"sawtooth",.04);
 for(let i=0;i<4;i++)particles.push({x:player.x+Math.cos(a)*22,y:player.y+Math.sin(a)*22,vx:rand(-70,70)+Math.cos(a)*rand(30,100),vy:rand(-70,70)+Math.sin(a)*rand(30,100),life:.18,color:"#f6c66d",size:rand(2,4)});
}
function startReload(){
 if(state!=="playing"||reload>0||ammo===12||reserve<=0)return;
 reload=1.05;toast("RELOADING");beep(300,.08,"triangle",.02);
}
function damagePlayer(n){
 if(player.inv>0)return;
 player.hp=Math.max(0,player.hp-n);player.inv=.65;hurtFlash=.2;shake=9;beep(75,.15,"sawtooth",.05);updateHud();
 if(player.hp<=0)gameOver();
}
function gameOver(){
 state="over";ui.hud.classList.add("hidden");ui.mobile.classList.add("hidden");
 if(score>best){best=score;localStorage.setItem("laststand_best",best);ui.best.textContent=best.toLocaleString();}
 ui.finalScore.textContent=score.toLocaleString();ui.finalWave.textContent=wave;ui.finalKills.textContent=kills.toLocaleString();
 ui.over.classList.remove("hidden");beep(55,.5,"sawtooth",.06);
}
function addPickup(x,y,type){pickups.push({x,y,type,r:11,life:12,pulse:0})}
function killZombie(z){
 score+=z.tough?30:15;kills++;
 if(Math.random()<.13)addPickup(z.x,z.y,Math.random()<.55?"health":"ammo");
 for(let i=0;i<10;i++)particles.push({x:z.x,y:z.y,vx:rand(-130,130),vy:rand(-130,130),life:rand(.2,.55),color:z.tough?"#b4c86b":"#7bba72",size:rand(2,5)});
 beep(75,.04,"triangle",.012);
}
function update(dt){
 if(state!=="playing")return;
 time+=dt;if(hurtFlash>0)hurtFlash-=dt;if(shake>0)shake=Math.max(0,shake-dt*25);
 if(reload>0){reload-=dt;if(reload<=0){let need=12-ammo,take=Math.min(need,reserve);ammo+=take;reserve-=take;updateHud();beep(420,.08,"triangle",.025);}}
 const dx=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0)+mobile.x;
 const dy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0)+mobile.y;
 const len=Math.hypot(dx,dy)||1;
 player.x=clamp(player.x+dx/len*player.speed*dt,20,W-20);player.y=clamp(player.y+dy/len*player.speed*dt,20,H-20);
 player.angle=Math.atan2(mouse.y-player.y,mouse.x-player.x);if(player.inv>0)player.inv-=dt;
 if(mouse.down||mobile.fire)shoot();
 spawnTimer-=dt;
 if(spawnTimer<=0){let count=Math.min(2+Math.floor(wave*.55),9);for(let i=0;i<count;i++)spawnZombie();spawnTimer=Math.max(.42,2.7-wave*.12);if(zombies.length>45)spawnTimer=1.5;}
 const nextWave=Math.floor(kills/12)+1;
 if(nextWave>wave){wave=nextWave;reserve=Math.min(120,reserve+18);toast("WAVE "+wave+" — INCOMING");beep(520,.18,"triangle",.04);}
 for(let i=zombies.length-1;i>=0;i--){
  const z=zombies[i],a=Math.atan2(player.y-z.y,player.x-z.x),d=dist(z,player);
  z.x+=Math.cos(a)*z.speed*dt;z.y+=Math.sin(a)*z.speed*dt;z.phase+=dt*5;
  if(d<z.r+player.r+2)damagePlayer(z.tough?18:11);
  if(z.hit>0)z.hit-=dt;
 }
 for(let i=bullets.length-1;i>=0;i--){
  const b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  let hit=false;
  for(let j=zombies.length-1;j>=0;j--){const z=zombies[j];if(Math.hypot(b.x-z.x,b.y-z.y)<z.r+3){z.hp--;z.hit=.09;hit=true;if(z.hp<=0){killZombie(z);zombies.splice(j,1);}break;}}
  if(hit||b.life<=0||b.x<0||b.x>W||b.y<0||b.y>H)bullets.splice(i,1);
 }
 for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];p.life-=dt;p.pulse+=dt*5;if(dist(p,player)<p.r+player.r){if(p.type==="health"){player.hp=Math.min(100,player.hp+25);toast("FIRST AID +25");}else{reserve=Math.min(120,reserve+24);toast("AMMO +24");}pickups.splice(i,1);beep(650,.12,"sine",.035);updateHud();}else if(p.life<=0)pickups.splice(i,1);}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
 updateHud();
}
function drawGround(){
 ctx.fillStyle="#172329";ctx.fillRect(0,0,W,H);
 ctx.strokeStyle="rgba(170,195,185,.055)";ctx.lineWidth=1;
 for(let x=0;x<W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
 for(let y=0;y<H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 // cracked asphalt patches
 for(let i=0;i<18;i++){let x=(i*173+47)%W,y=(i*97+31)%H;ctx.strokeStyle="rgba(0,0,0,.16)";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12,y+7);ctx.lineTo(x+18,y+3);ctx.stroke();}
 // abandoned road markings
 ctx.fillStyle="rgba(220,190,105,.16)";for(let y=25;y<H;y+=70)ctx.fillRect(W/2-2,y,4,28);
 for(let i=0;i<9;i++){let x=(i*127+60)%W,y=(i*83+90)%H;ctx.fillStyle="#253239";ctx.fillRect(x,y,rand(12,24),rand(8,18));}
}
function drawPlayer(){
 const p=player;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
 ctx.fillStyle="#0a1115";ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#d1a878";ctx.beginPath();ctx.arc(2,-2,10,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#496c61";ctx.beginPath();ctx.ellipse(-2,7,11,9,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#222d31";ctx.fillRect(5,-4,24,7);ctx.fillStyle="#b5c2bd";ctx.fillRect(23,-3,9,5);
 ctx.fillStyle="#e8c68b";ctx.beginPath();ctx.arc(7,-5,2,0,Math.PI*2);ctx.fill();
 ctx.restore();
 if(p.inv>0&&Math.floor(time*18)%2===0){ctx.strokeStyle="#ffffff88";ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,22,0,Math.PI*2);ctx.stroke();}
}
function drawZombie(z){
 ctx.save();ctx.translate(z.x,z.y);ctx.rotate(Math.sin(z.phase)*.08);
 ctx.fillStyle="#090f12";ctx.beginPath();ctx.ellipse(0,5,z.r+3,z.r,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=z.hit>0?"#e9e7c6":z.tough?"#a0ad55":"#6f9b70";
 ctx.beginPath();ctx.arc(0,0,z.r,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#35483a";ctx.beginPath();ctx.ellipse(-z.r*.6,z.r*.65,7,10,-.5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#d9d7b0";ctx.beginPath();ctx.arc(5,-4,2.2,0,Math.PI*2);ctx.arc(-4,-4,2.2,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#28352c";ctx.fillRect(-5,5,11,3);
 if(z.tough){ctx.strokeStyle="#d4bd72";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,z.r+4,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
function draw(){
 ctx.save();if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake));
 drawGround();
 // atmospheric pools of light
 const glow=ctx.createRadialGradient(W*.5,H*.45,30,W*.5,H*.45,460);glow.addColorStop(0,"rgba(96,128,100,.10)");glow.addColorStop(1,"rgba(0,0,0,.28)");ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 for(const p of pickups){ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.min(1,p.life);ctx.strokeStyle=p.type==="health"?"#6bd99a":"#f0c45d";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,p.r+Math.sin(p.pulse)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle=p.type==="health"?"#6bd99a":"#f0c45d";ctx.font="bold 14px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.type==="health"?"+":"▣",0,0);ctx.restore();}
 for(const z of zombies)drawZombie(z);
 for(const b of bullets){ctx.fillStyle="#ffd47b";ctx.shadowBlur=9;ctx.shadowColor="#f6bd5c";ctx.beginPath();ctx.arc(b.x,b.y,3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
 for(const p of particles){ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);}ctx.globalAlpha=1;
 if(player)drawPlayer();
 ctx.restore();
 if(hurtFlash>0){ctx.fillStyle="rgba(190,30,25,"+(hurtFlash*.35)+")";ctx.fillRect(0,0,W,H);}
 // vignette
 const v=ctx.createRadialGradient(W/2,H/2,170,W/2,H/2,590);v.addColorStop(0,"transparent");v.addColorStop(1,"rgba(0,0,0,.55)");ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
function loop(ts){const dt=Math.min((ts-last)/1000||0,.033);last=ts;if(state==="playing")update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);

function pointerPos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
canvas.addEventListener("pointermove",e=>{const p=pointerPos(e);mouse.x=p.x;mouse.y=p.y;});
canvas.addEventListener("pointerdown",e=>{if(state==="playing"){canvas.setPointerCapture?.(e.pointerId);const p=pointerPos(e);mouse.x=p.x;mouse.y=p.y;mouse.down=true;}});
window.addEventListener("pointerup",()=>mouse.down=false);
window.addEventListener("keydown",e=>{keys[e.key]=true;if([" ","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();if(e.key===" "||e.key.toLowerCase()==="r")startReload();if(e.key==="Escape"&&state==="playing")pauseGame();});
window.addEventListener("keyup",e=>keys[e.key]=false);
function pauseGame(){if(state!=="playing")return;state="paused";mouse.down=false;ui.pause.classList.remove("hidden");ui.mobile.classList.add("hidden");}
function resumeGame(){if(state!=="paused")return;state="playing";ui.pause.classList.add("hidden");if(matchMedia("(pointer:coarse)").matches)ui.mobile.classList.remove("hidden");last=performance.now();}
$("startBtn").onclick=newGame;$("againBtn").onclick=newGame;$("restartBtn").onclick=newGame;$("pauseBtn").onclick=pauseGame;$("resumeBtn").onclick=resumeGame;
$("soundBtn").onclick=()=>{soundOn=!soundOn;$("soundBtn").textContent=soundOn?"♫":"♪";toast(soundOn?"SOUND ON":"SOUND OFF");};
$("reloadBtn").onclick=startReload;$("fireBtn").addEventListener("pointerdown",e=>{e.preventDefault();mobile.fire=true;});window.addEventListener("pointerup",()=>mobile.fire=false);
const joy=$("joystick"),stick=$("stick");
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),max=29;if(l>max){dx=dx/l*max;dy=dy/l*max;}stick.style.transform=`translate(${dx}px,${dy}px)`;mobile.x=dx/max;mobile.y=dy/max;}
joy.addEventListener("pointerdown",e=>{e.preventDefault();mobile.active=true;joy.setPointerCapture(e.pointerId);joyMove(e);});
joy.addEventListener("pointermove",e=>{if(mobile.active)joyMove(e);});
function joyEnd(){mobile.active=false;mobile.x=0;mobile.y=0;stick.style.transform="translate(0,0)";}
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
})();
