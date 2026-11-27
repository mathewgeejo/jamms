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
 button('Skill tree · '+save.points+' points',skillMenu,hub);button('Walk the district',()=>{save.phase='campus';persist();campus();},hub);if(ended)return;
 if(save.mission&&!save.mission.break){const clock=document.createElement('p');clock.id='retreatTime';hub.append(clock);runRetreatClock();}
 const title=document.createElement('h2');title.textContent=floors[save.floor-1][0];hub.append(title);
 const row=document.createElement('div');row.className='row';hub.append(row);classmates.forEach((s,i)=>{const b=button(s.name+' · '+s.aid,()=>{save.assist=i;persist();missionHub();},row);b.setAttribute('aria-pressed',String(i===save.assist));});
 button(save.mission?.break?'Defend the district':'Enter floor '+save.floor,()=>{save.phase='floor';persist();enterFloor();},hub);
}
function enterFloor(){
 const f=floors[save.floor-1],idx=save.floor-1;
 if(!save.mission)save.mission={time:f[3],break:false,wave:0,seals:[],health:100,rescued:[],kills:0};
 const m=save.mission;if(m.break){save.phase="defense";persist();campus();return;}
 page(m.break?'District breach':f[0],'<canvas id="city"></canvas><p id="prompt"></p>'+padHTML+'<div class="row" id="actions"></div><div id="dialog" class="modal" hidden></div>');
 document.body.classList.add('fighting');
 const map=m.break?null:floorPlan(save.seed,idx);const bg=m.break?cityArt(true,true):mapArt(map);
 const origin=map?map.center(map.start):[90,270];
 const p={a:save.appearance,x:m.checkpoint?.x??origin[0],y:m.checkpoint?.y??origin[1],view:'Side'};
 const signals=map?map.objectives.map(map.center):[[140,210],[310,317],[524,208]],enemies=[],fx=[];
 const exit=map?map.center(map.exit):null;let cameraX=0,cameraY=0,lastCell=-1,flow=null,showMap=true;
 let paused=false,cool=0,invul=0,assist=0,aim=[1,0],tick=0,enc=0;
 const kit=powerKit(p,enemies,()=>aim,map);
 function spawn(boss=false){const n=boss?1:m.break?6+m.wave*2:3+idx;
  const legal=map?.walk.filter(q=>Math.hypot(...map.center(q).map((v,i)=>v-[p.x,p.y][i]))>100);
  for(let i=0;i<n;i++){const pt=map?(boss?exit:map.center(legal[(m.kills*17+i*61+29)%legal.length])):[500+i%4*24,186+(i*31)%141];
  enemies.push({x:pt[0],y:pt[1],hp:(boss?120:25)*(1+idx*.3)*(m.break?1.6:1),boss,phase:i*.32,flash:0});}}
 if(m.checkpoint?.foes)enemies.push(...m.checkpoint.foes.map(e=>({...e})));else spawn(!m.break&&m.seals.length===3||m.break&&m.wave===3);
 function checkpoint(){m.checkpoint={x:p.x,y:p.y,foes:enemies.map(e=>({...e}))};persist();}
 function finish(){gainXP(140+idx*95);save.outcomes.push(m.break?'defended':'clear');save.floor++;delete save.mission;save.phase='hub';persist();missionHub();}
 function strike(mult=1){if(paused||cool>0)return;cool=.30;const pow=(9+save.level*(1+(save.job>>1)/8))*mult;
 fx.push({x:p.x,y:p.y-18,dx:aim[0]*270,dy:aim[1]*270,time:.95,pow});}
 function dodge(){if(paused||invul>0)return;for(let j=0;j<8;j++){const x=p.x+aim[0]*4,y=p.y+aim[1]*4;if(map){if(!map.free(x,y))break;p.x=x;p.y=y;}else{p.x=Math.max(15,Math.min(625,x));p.y=Math.max(178,Math.min(344,y));}}invul=.9;kit.onDodge();}
 function interact(){if(paused)return;if(map&&m.bossCleared&&Math.hypot(p.x-exit[0],p.y-exit[1])<32){finish();return;}if(map&&Math.hypot(p.x-origin[0],p.y-origin[1])<30){checkpoint();save.phase='hub';persist();missionHub();return;}signals.forEach(([x,y],i)=>{if(Math.hypot(p.x-x,p.y-y)>32)return;
 if(m.break){if(!m.rescued.includes(i)){m.rescued.push(i);save.rescues.push([idx,i]);gainXP(15);}}
 else if(!m.seals.includes(i)){const [title,clue,choices,answer]=terminalFiles[idx][i];const d=$('dialog');paused=true;d.hidden=false;d.textContent=title+' ? '+clue;
 choices.forEach((option,which)=>button(option,()=>{if(which===answer){m.seals.push(i);gainXP(20);if(m.seals.length===3)spawn(true);checkpoint();}else{m.time=Math.max(0,m.time-15);persist();}d.hidden=true;paused=false;},d));}
 persist();});}
 function ability(){if(paused||assist>0)return;assist=9;if(save.assist===1)m.health=Math.min(100,m.health+30);else enemies.forEach(e=>{e.flash=2;e.hp-=save.assist===0?10:7;});}
 function modal(text,label,cb){paused=true;$('dialog').hidden=false;$('dialog').textContent=text;button(label,()=>{cb();},$('dialog'));}
 const controls=[['Attack',strike],['Dodge',dodge],['Interact',interact],['Classmate',ability],['Pause',()=>{if(!paused)modal('Mission paused.','Resume',()=>{paused=false;$('dialog').hidden=true;});}]];
 for(const [s,fn] of controls)button(s,()=>fn(),$('actions'));
 for(const [slot,node] of [0,2,6,11].entries())if(save.nodes.includes(node))button((slot+1)+' · '+treeFor(save.job)[node].name,()=>{if(!paused)kit.cast(slot);},$('actions'));
 button('Map',()=>showMap=!showMap,$('actions'));
 const kd=e=>{if(e.repeat)return;if(!paused&&/^Digit[1-4]$/.test(e.code))kit.cast(Number(e.code.slice(-1))-1);if(e.code==='Space')strike();if(e.code==='ShiftLeft')dodge();if(e.code==='KeyE')interact();if(e.code==='KeyQ')ability();};
 addEventListener('keydown',kd);
 $('city').onpointerdown=e=>{const r=e.target.getBoundingClientRect(),scale=Math.min(r.width/640,r.height/360),dx=(e.clientX-r.left-(r.width-640*scale)/2)/scale+cameraX-p.x,dy=(e.clientY-r.top-(r.height-360*scale)/2)/scale+cameraY-(p.y-18),d=Math.hypot(dx,dy)||1;aim=[dx/d,dy/d];strike();};
 stage(bg,(ctx,dt,keys,t,ox,oy)=>{cameraX=ox;cameraY=oy;
 if(paused)dt=0;
 if(!m.break&&!m.bossCleared){const was=m.time;m.time=Math.max(0,m.time-dt);
 for(const threshold of [f[3]*.5,f[3]*.2,60])if(was>threshold&&m.time<=threshold){m.alarm=threshold===60?'FINAL MINUTE':threshold===f[3]*.2?'Rupture imminent':'The tower walls are thinning';m.alarmUntil=m.time-8;}if(!m.time){m.break=true;delete m.checkpoint;m.health=100;save.phase='defense';save.cityPos={x:0,z:4};persist();campus();return;}}
 tick+=dt;if(tick>=1){checkpoint();tick=0;}cool-=dt;assist-=dt;invul-=dt;
 const before=[p.x,p.y],moving=!paused&&moveUnit(p,keys,dt,save.nodes.includes(5)?103.5:90,map?.free);if(moving){const dx=p.x-before[0],dy=p.y-before[1],d=Math.hypot(dx,dy);if(d)aim=[dx/d,dy/d];}
 signals.forEach(([x,y],i)=>{const done=(m.break?m.rescued:m.seals).includes(i);ctx.fillStyle=done?'#658e78':'#cb9771';ctx.fillRect(x-6,y-16,12,16);ctx.fillStyle='#f8e2be';ctx.font='10px monospace';ctx.fillText(m.break?'Rescue':f[4][i],x-15,y-20);});
 if(map){
 const pc=map.cell(p.x,p.y);if(pc!==lastCell){flow=map.distances(pc);lastCell=pc;}
 ctx.fillStyle='#efcf95';ctx.fillText('Return to campus',origin[0]-30,origin[1]-25);ctx.fillText('Floor seal',exit[0]-18,exit[1]-20);
 if(showMap){const k=2,mx=ox+5,my=oy+5;ctx.fillStyle='#202632df';ctx.fillRect(mx-2,my-2,map.cols*k+4,map.rows*k+4);
 map.walk.forEach(q=>{ctx.fillStyle='#737b83';ctx.fillRect(mx+q%map.cols*k,my+(q/map.cols|0)*k,k,k);});
 function dot(q,color){ctx.fillStyle=color;ctx.fillRect(mx+q%map.cols*k-1,my+(q/map.cols|0)*k-1,4,4);}
 map.objectives.forEach((q,i)=>dot(q,m.seals.includes(i)?'#75aa88':'#eeb678'));dot(map.start,'#85c1cd');dot(map.exit,'#bc7883');dot(pc,'#fff1b0');}
 }
 kit.update(ctx,dt,Math.hypot(p.x-before[0],p.y-before[1]));
 actor(ctx,p,t,invul>.65?'Dodge':cool>.15?'Cast':moving?'Walk':'Idle');
 for(const e of enemies){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,spd=(e.boss?14:18)*(m.break?1.3:1);if(d>10&&e.flash<=0){let tx=p.x,ty=p.y;
 if(map){const here=map.cell(e.x,e.y);if(here!==lastCell){const next=map.around(here).find(q=>map.open[q]&&flow[q]===flow[here]-1);if(next!==undefined)[tx,ty]=map.center(next);}}
 const len=Math.hypot(tx-e.x,ty-e.y)||1,xx=e.x+(tx-e.x)/len*dt*spd,yy=e.y+(ty-e.y)/len*dt*spd;
 if(!map||map.free(xx,e.y))e.x=xx;if(!map||map.free(e.x,yy))e.y=yy;}e.flash-=dt;e.phase+=dt;
 if(d<18&&invul<=0&&dt){m.health-=kit.block((e.boss?17:9)*(m.break?1.35:1));invul=.62;}
 if(e.boss){
 const period=[4,5.2,4.7][idx],beat=e.phase%period;
 if(beat<period-1.2){e.warn=false;e.lock=null;}
 else{
  e.lock??={x:p.x,y:p.y};ctx.fillStyle='#cf775d55';
  if(idx===0)ctx.fillRect(ox,e.lock.y-8,640,16);
  else if(idx===1)ctx.fillRect(e.lock.x-23,e.lock.y-18,46,36);
  else{ctx.beginPath();ctx.arc(e.lock.x,e.lock.y,36,0,Math.PI*2);ctx.fill();}
  if(beat>period-.24&&!e.warn&&dt){e.warn=true;const hit=idx===0?Math.abs(p.y-e.lock.y)<8:Math.hypot(p.x-e.lock.x,p.y-e.lock.y)<(idx===1?22:36);
   if(hit&&invul<=0){m.health-=kit.block(19+idx*3);invul=.55;if(idx===2){const x=p.x+(p.x>e.x?-16:16);if(!map||map.free(x,p.y))p.x=x;}}}
 }
 }
 drawFoe(ctx,e,idx,t);const size=e.boss?32:16;
 if(e.boss){ctx.fillStyle='#fff0cd';ctx.fillText(f[2],e.x-30,e.y-size-5);}
 }
 for(const b of fx){b.x+=b.dx*dt;b.y+=b.dy*dt;b.time-=dt;if(map&&!map.free(b.x,b.y+12)){b.time=0;continue;}ctx.fillStyle='#f2ce8f';ctx.fillRect(b.x-3,b.y-1,7,3);
 const e=enemies.find(e=>Math.hypot(e.x-b.x,e.y-9-b.y)<14);if(e){kit.onHit(e,b.pow);e.hp-=b.pow;e.flash=.14;b.time=0;}}
 for(let i=fx.length-1;i>=0;i--)if(fx[i].time<=0)fx.splice(i,1);
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp<=0){const e=enemies.splice(i,1)[0];m.kills++;gainXP(8);if(e.boss&&!m.break){m.bossCleared=true;checkpoint();}}
 if(m.bossCleared&&map){ctx.fillStyle='#e8ce91';ctx.fillText('Exit open',exit[0]-22,exit[1]-34);}
 if(m.break&&!enemies.length){if(++m.wave>3){finish();return;}persist();spawn(m.wave===3);}
 if(!m.break&&!enemies.length&&m.seals.length<3){enc+=dt;if(enc>8){enc=0;spawn();}}
 if(!paused&&m.health<=0){delete m.checkpoint;m.health=100;persist();modal('Luis hauls you behind the shelter doors. Regroup while he dresses the wound.','Retry encounter',enterFloor);}
 $('prompt').textContent=(m.break?'Break · wave '+(m.wave+1)+'/4':f[1]+' · '+m.seals.length+'/3 · '+Math.ceil(m.time)+'s')+((m.alarm&&m.time>m.alarmUntil)?'  '+m.alarm:'')+'   HP '+Math.ceil(m.health)+'   Level '+save.level;
 },p);
 const cleanup=dispose;dispose=()=>{cleanup();document.body.classList.remove('fighting');removeEventListener('keydown',kd);};
}

function runRetreatClock(){
 let previous=performance.now(),untilSave=0;
 const reset=()=>{previous=performance.now();};
 const timer=setInterval(()=>{
  const now=performance.now(),dt=(now-previous)/1000;previous=now;
  const m=save.mission;
  if(!m||m.break||document.hidden||document.querySelector('#dialog:not([hidden])'))return;
  m.time=Math.max(0,m.time-dt);untilSave+=dt;
  const output=$('retreatTime');if(output)output.textContent='Floor deadline · '+Math.ceil(m.time)+' s remaining';
  if(!m.time){m.break=true;m.health=100;delete m.checkpoint;save.phase='defense';save.cityPos={x:0,z:4};persist();campus();}
  else if(untilSave>=1){persist();untilSave=0;}
 },200);
 document.addEventListener('visibilitychange',reset);
 const previousDispose=dispose;dispose=()=>{clearInterval(timer);document.removeEventListener('visibilitychange',reset);previousDispose();};
}
