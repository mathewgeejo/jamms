'use strict';
const floors=[
 ['Last Service','Restore the signal boxes','Fare Collector',720,['Canal','Chambers','Franklin']],
 ['Office Hours','Recover the erased student records','Registrar',960,['Ortiz','Cho','Miles']],
 ['The Borrowed Skyline','Reroute rooftop power','Superintendent',1200,['Clinic','Dormitory','Transmitter']]
];
function missionHub(){
 const ended=save.floor>3;
 page(ended?'After the thirteenth bell':'Library steps','<p id="profile"></p><section class="panel" id="hub"></section>');
 const job=jobs[save.job];$('profile').textContent=save.name+' · '+ranks[save.job>>1]+' '+job[0]+' · Level '+save.level+' · '+save.xp+' XP';
 const hub=$('hub');save.outcomes.forEach((o,i)=>{const p=document.createElement('p');p.textContent=floors[i][0]+' · '+(o==='clear'?'Sealed before rupture.':['The station remains boarded up.','Three library aisles are closed.','The clinic is still on emergency power.'][i]);hub.append(p);});
 if(ended)return;
 const title=document.createElement('h2');title.textContent=floors[save.floor-1][0];hub.append(title);
 const row=document.createElement('div');row.className='row';hub.append(row);classmates.forEach((s,i)=>{const b=button(s.name+' · '+s.aid,()=>{save.assist=i;persist();missionHub();},row);b.setAttribute('aria-pressed',String(i===save.assist));});
 button(save.mission?.break?'Defend the district':'Enter floor '+save.floor,()=>{save.phase='floor';persist();enterFloor();},hub);
}
function enterFloor(){
 const f=floors[save.floor-1],idx=save.floor-1;
 if(!save.mission)save.mission={time:f[3],break:false,wave:0,seals:[],health:100,rescued:[],kills:0};
 const m=save.mission;
 page(m.break?'District breach':f[0],'<canvas id="city"></canvas><p id="prompt"></p>'+padHTML+'<div class="row" id="actions"></div><div id="dialog" class="modal" hidden></div>');
 const bg=cityArt(m.break,true),bc=bg.getContext('2d');
 if(!m.break){bc.fillStyle=['#50535e','#5e4b54','#58646f'][idx];bc.fillRect(0,171,640,189);
 for(let y=175;y<360;y+=12)for(let x=0;x<640;x+=28){bc.fillStyle=['#73737c','#816a67','#808e94'][idx];bc.fillRect(x+(y%2)*9,y,27,1);}
 bc.fillStyle='#252b37';bc.fillRect(0,87,640,63);bc.fillStyle='#d4b16e';bc.font='bold 18px monospace';bc.fillText(f[0].toUpperCase(),30,121);}
 const p={a:save.appearance,x:90,y:270,view:'Side'},signals=[[140,210],[310,317],[524,208]],enemies=[],fx=[];
 let paused=false,cool=0,invul=0,assist=0,aim=[1,0],tick=0,enc=0;
 function spawn(boss=false){const n=boss?1:m.break?6+m.wave*2:3+idx;for(let i=0;i<n;i++)enemies.push({x:500+(i%4)*24,y:186+(i*31)%141,hp:(boss?120:25)*(1+idx*.3)*(m.break?1.6:1),boss,phase:i*.32,flash:0});}
 spawn(!m.break&&m.seals.length===3||m.break&&m.wave===3);
 function finish(){gainXP(140+idx*95);save.outcomes.push(m.break?'defended':'clear');save.floor++;delete save.mission;save.phase='hub';persist();missionHub();}
 function strike(mult=1){if(paused||cool>0)return;cool=.30;const pow=(9+save.level*(1+(save.job>>1)/8))*mult;
 fx.push({x:p.x,y:p.y-18,dx:aim[0]*270,dy:aim[1]*270,time:.95,pow});}
 function dodge(){if(paused||invul>0)return;p.x=Math.max(15,Math.min(625,p.x+aim[0]*32));p.y=Math.max(178,Math.min(344,p.y+aim[1]*32));invul=.9;}
 function interact(){if(paused)return;signals.forEach(([x,y],i)=>{if(Math.hypot(p.x-x,p.y-y)>32)return;
 if(m.break){if(!m.rescued.includes(i)){m.rescued.push(i);save.rescues.push([idx,i]);gainXP(15);}}
 else if(!m.seals.includes(i)){m.seals.push(i);gainXP(20);if(m.seals.length===3)spawn(true);}
 persist();});}
 function ability(){if(paused||assist>0)return;assist=9;if(save.assist===1)m.health=Math.min(100,m.health+30);else enemies.forEach(e=>{e.flash=2;e.hp-=save.assist===0?10:7;});}
 function modal(text,label,cb){paused=true;$('dialog').hidden=false;$('dialog').textContent=text;button(label,()=>{cb();},$('dialog'));}
 const controls=[['Attack',strike],['Dodge',dodge],['Interact',interact],['Classmate',ability],['Pause',()=>{if(!paused)modal('Mission paused.','Resume',()=>{paused=false;$('dialog').hidden=true;});}]];
 for(const [s,fn] of controls)button(s,()=>fn(),$('actions'));
 const kd=e=>{if(e.repeat)return;if(e.code==='Space')strike();if(e.code==='ShiftLeft')dodge();if(e.code==='KeyE')interact();if(e.code==='KeyQ')ability();};
 addEventListener('keydown',kd);
 $('city').onpointerdown=e=>{const r=e.target.getBoundingClientRect(),dx=(e.clientX-r.left)*640/r.width-p.x,dy=(e.clientY-r.top)*360/r.height-(p.y-18),d=Math.hypot(dx,dy)||1;aim=[dx/d,dy/d];strike();};
 stage(bg,(ctx,dt,keys,t)=>{
 if(paused)dt=0;
 if(!m.break){m.time=Math.max(0,m.time-dt);if(!m.time){m.break=true;m.health=100;persist();enterFloor();return;}}
 tick+=dt;if(tick>=1){persist();tick=0;}cool-=dt;assist-=dt;invul-=dt;
 const before=[p.x,p.y],moving=!paused&&moveUnit(p,keys,dt);if(moving){const dx=p.x-before[0],dy=p.y-before[1],d=Math.hypot(dx,dy);if(d)aim=[dx/d,dy/d];}
 signals.forEach(([x,y],i)=>{const done=(m.break?m.rescued:m.seals).includes(i);ctx.fillStyle=done?'#658e78':'#cb9771';ctx.fillRect(x-6,y-16,12,16);ctx.fillStyle='#f8e2be';ctx.font='10px monospace';ctx.fillText(m.break?'Rescue':f[4][i],x-15,y-20);});
 actor(ctx,p,t,invul>.65?'Dodge':cool>.15?'Cast':moving?'Walk':'Idle');
 for(const e of enemies){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,spd=(e.boss?14:18)*(m.break?1.3:1);if(d>10&&e.flash<=0){e.x+=dx/d*dt*spd;e.y+=dy/d*dt*spd;}e.flash-=dt;e.phase+=dt;
 if(d<18&&invul<=0&&dt){m.health-=(e.boss?17:9)*(m.break?1.35:1);invul=.62;}
 const size=e.boss?20:10;ctx.fillStyle=e.flash>0?'#ddb892':['#3a3646','#46313e','#363d4e'][idx];ctx.fillRect(e.x-size/2,e.y-size,size,size);ctx.fillStyle='#e6a076';ctx.fillRect(e.x-3,e.y-size+3,5,2);
 if(e.boss){ctx.fillStyle='#fff0cd';ctx.fillText(f[2],e.x-30,e.y-size-5);}
 }
 for(const b of fx){b.x+=b.dx*dt;b.y+=b.dy*dt;b.time-=dt;ctx.fillStyle='#f2ce8f';ctx.fillRect(b.x-3,b.y-1,7,3);
 const e=enemies.find(e=>Math.hypot(e.x-b.x,e.y-9-b.y)<14);if(e){e.hp-=b.pow;e.flash=.14;b.time=0;}}
 for(let i=fx.length-1;i>=0;i--)if(fx[i].time<=0)fx.splice(i,1);
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp<=0){const e=enemies.splice(i,1)[0];m.kills++;gainXP(8);if(e.boss&&!m.break){finish();return;}}
 if(m.break&&!enemies.length){if(++m.wave>3){finish();return;}persist();spawn(m.wave===3);}
 if(!m.break&&!enemies.length&&m.seals.length<3){enc+=dt;if(enc>8){enc=0;spawn();}}
 if(!paused&&m.health<=0){m.health=100;persist();modal('Luis hauls you behind the shelter doors. Regroup while he dresses the wound.','Retry encounter',enterFloor);}
 $('prompt').textContent=(m.break?'Break · wave '+(m.wave+1)+'/4':f[1]+' · '+m.seals.length+'/3 · '+Math.ceil(m.time)+'s')+'   HP '+Math.ceil(m.health)+'   Level '+save.level;
 });
 const cleanup=dispose;dispose=()=>{cleanup();removeEventListener('keydown',kd);};
}
