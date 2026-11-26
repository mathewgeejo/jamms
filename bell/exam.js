'use strict';
const exams=[
 ['Needlelight','Keep the pale light inside your reticle. Tap when the amber light crosses it.'],
 ['False Bell','Respond once when both panels show the same symbol. Leave mismatches alone.'],
 ['Afterimage','Watch the numbered platform lights. Repeat the sequence after they go dark.'],
 ['Crosswalk','Steer through the openings in the approaching barriers. Each clean crossing counts.'],
 ['Split Signal','Tap the highlighted distress call and strike the beat using Space or the Beat button.'],
 ['Last Transfer','Reach both stranded riders, then the exit. A step costs one charge. Crossing a marked hazard also consumes a ward.']
];
function rng32(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let v=Math.imul(seed^seed>>>15,1|seed);v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296;};}
function exam(){
 const id=save.scores.length;if(id>=6){save.phase='offers';persist();offers();return;}
 page(exams[id][0],'<p id="brief"></p><canvas class="exam" id="trial" width="480" height="240" tabindex="0"></canvas><div id="status" aria-live="polite" class="muted"></div><div class="row" id="examButtons"></div>');
 $('brief').textContent='Trial '+(id+1)+' of 6 · '+exams[id][1];
 const cv=$('trial'),ctx=cv.getContext('2d'),bar=$('examButtons');
 let raf,run=false,scored=false,t=0,last=0,rand,x=240,y=120,period=-1,success=0,total=0,penalty=0,track=0;
 let target,windowId=-1,signalOnset=0,bells,responded,seq=[],seqStart=0,entry=0,gates=[],beatId=-1,beats=0,board,pos,energy,wards,rescued,completed;
 const tiles=(i,n)=>({x:100+(i%n)*Math.floor(280/n),y:18+Math.floor(i/n)*Math.floor(202/n)});
 function txt(str,x,y,color='#e5ddcc',font=14){ctx.fillStyle=color;ctx.font=font+'px monospace';ctx.fillText(str,x,y);}
 function disk(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
 function boardReset(){const flip=rand()>.5;pos=flip?4:0;const other=flip?0:4;board={riders:new Set([other,17]),exit:flip?20:24,hazards:new Set()};for(let i=0;i<(t>=30?9:6);i++){const n=5+Math.floor(rand()*15);if(n!==17)board.hazards.add(n);}energy=18;wards=t>=30?1:2;rescued=0;}
 function pattern(){seq=Array.from({length:Math.min(9,(t>=30?7:4)+Math.floor(t/14))},()=>Math.floor(rand()*9));entry=0;seqStart=t;}
 function start(real){
  run=true;scored=real;t=0;last=0;period=-1;success=total=penalty=track=beats=completed=0;beatId=windowId=-1;gates=[];x=240;y=120;rand=rng32(save.seed+id*997+(real?0:773));pattern();boardReset();bar.replaceChildren();cv.focus();
  if(id===4)button('Beat · Space',beat,bar);
  $('status').textContent=real?'Scored attempt · 40 seconds':'Practice · 8 seconds';
 }
 function menu(){bar.replaceChildren();button('Practice again',()=>start(false),bar);button('Start scored attempt',()=>start(true),bar).className='primary';}
 function score(){
   const bound=n=>Math.max(0,Math.min(100,n));
   if(id===0)return bound(65*track/Math.max(.1,t)+35*success/Math.max(1,total)-penalty*3);
   if(id===4)return bound(50*beats/Math.max(1,Math.floor(t/.8))+50*success/Math.max(1,total)-penalty);
   if(id===5)return bound((completed*2+rescued)*12.5-penalty*2);
   return bound(100*success/Math.max(1,total)-penalty*2);
 }
 function finish(){run=false;const raw=score(),n=Math.round(raw*100)/100;$('status').textContent=(scored?'Recorded':'Practice score')+' · '+n+' / 100';if(scored){save.scores.push(n);persist();bar.replaceChildren();button(id===5?'Reveal class odds':'Next trial',exam,bar);}else menu();}
 function beat(){if(!run||id!==4)return;const k=Math.round(t/.8);if(k>0&&beatId!==k&&Math.abs(t-k*.8)<(t>=30?.085:.13)){beats++;beatId=k;}else penalty++;}
 function select(px,py){if(!run)return;
  if(id===0){if(Math.abs(target.offset)<15&&Math.hypot(px-target.x,py-target.y)<20&&windowId!==period){success++;windowId=period;}else penalty++;}
  if(id===1&&!responded){responded=true;if(bells[0]===bells[1])success+=Math.max(.25,1-Math.max(0,t-signalOnset-.24));else penalty+=2;}
  if(id===2&&t-seqStart>=seq.length*.47){const n=tileAt(px,py,3);if(n<0)return;total++;if(n===seq[entry]){success++;if(++entry===seq.length)pattern();}else{total+=seq.length-entry-1;pattern();}}
  if(id===4&&!responded){responded=true;if(tileAt(px,py,3)===target)success++;else penalty++;}
  if(id===5){const n=tileAt(px,py,5);if(n<0||Math.abs(n%5-pos%5)+Math.abs((n/5|0)-(pos/5|0))!==1)return;
   if(board.hazards.has(n)&&!wards){penalty++;return;}if(board.hazards.delete(n))wards--;pos=n;energy--;if(board.riders.delete(n))rescued++;
   if(pos===board.exit&&rescued===2){completed++;boardReset();}else if(!energy){penalty++;boardReset();}
  }
 }
 function tileAt(px,py,n){const a=Math.floor((px-100)/Math.floor(280/n)),b=Math.floor((py-18)/Math.floor(202/n));return a>=0&&a<n&&b>=0&&b<n?b*n+a:-1;}
 function point(e){const r=cv.getBoundingClientRect();x=(e.clientX-r.left)*480/r.width;y=(e.clientY-r.top)*240/r.height;}
 cv.onpointermove=point;cv.onpointerdown=e=>{point(e);select(x,y);};
 const keydown=e=>{if(!run||e.repeat)return;if(e.code==='Space'){e.preventDefault();if(id===4)beat();else if(id===0||id===1)select(x,y);}if(id===3){if(e.key==='ArrowDown')y=Math.min(228,y+14);if(e.key==='ArrowUp')y=Math.max(12,y-14);}};
 addEventListener('keydown',keydown);
 function render(now){
  const dt=last&&!document.hidden?Math.min(.1,(now-last)/1000):0;last=now;ctx.fillStyle='#26323e';ctx.fillRect(0,0,480,240);
  if(run){
   t+=dt;const hard=t>=30;
   if(id===0){const k=Math.floor(t/1.4),phase=t/1.4-k;target={x:240+130*Math.sin(t*(hard?2.1:1.35)),y:119+69*Math.cos(t*1.8),offset:(phase-.50)*166};
    if(k!==period){period=k;total++;}track+=dt*Math.max(0,1-Math.max(0,Math.hypot(x-target.x,y-target.y)-7)/35);
    disk(target.x,target.y,8,'#c0eee3');disk(target.x+target.offset,target.y,5,'#e6a86c');ctx.strokeStyle='#ffffff';ctx.strokeRect(x-8,y-8,16,16);
   }else if(id===1||id===4){
    const length=id===1?(hard?.73:1.06):(hard?.91:1.24),k=Math.floor((hard?t-30:t)/length)+(hard?100:0);
    if(k!==period){if(id===1&&period>=0&&bells[0]!==bells[1]&&!responded)success++;period=k;signalOnset=t;responded=false;total++;
     const a=Math.floor(rand()*4);bells=[a,rand()<.48?a:(a+1+Math.floor(rand()*3))%4];target=id===1?length:Math.floor(rand()*9);}
    if(id===1){for(let j=0;j<2;j++){txt(['△','□','○','◇'][bells[j]],140+j*150,146,responded?'#75838a':'#ffe3ba',48);}}
    else {for(let i=0;i<9;i++){const q=tiles(i,3);ctx.fillStyle=i===target&&!responded?'#df866a':'#424e5c';ctx.fillRect(q.x,q.y,88,58);txt(i===target?'SOS':'—',q.x+25,q.y+35);}
     ctx.fillStyle='#eac891';ctx.fillRect(5,226,470*(t%.8)/.8,5);}
   }else if(id===2){const elapsed=t-seqStart,lit=elapsed<seq.length*.47?seq[Math.floor(elapsed/.47)]:-1;
    for(let i=0;i<9;i++){const q=tiles(i,3);ctx.fillStyle=i===lit&&elapsed%.47<.36?'#efb279':'#415363';ctx.fillRect(q.x,q.y,88,61);txt(String(i+1),q.x+37,q.y+38);}
    txt(lit<0?'Repeat '+(entry+1)+' / '+seq.length:'Watch',6,235);
    if(elapsed>seq.length*.47+seq.length*.95){total+=seq.length-entry;pattern();}
   }else if(id===3){const k=Math.floor(t/(hard?.72:1.1));if(k!==period){period=k;gates.push({x:480,gap:40+rand()*160,done:false});}
    for(const gate of gates){gate.x-=dt*(hard?165:125);const half=hard?15:22;ctx.fillStyle='#ae867c';ctx.fillRect(gate.x,0,9,gate.gap-half);ctx.fillRect(gate.x,gate.gap+half,9,240);
      if(gate.x<66&&!gate.done){total++;if(Math.abs(y-gate.gap)<half-4)success++;gate.done=true;}}
    gates=gates.filter(g=>g.x>0);disk(65,Math.max(4,Math.min(236,y)),4,'#e4e9a9');
   }else{for(let i=0;i<25;i++){const q=tiles(i,5);ctx.fillStyle=i===pos?'#568e89':board.hazards.has(i)?'#995e58':'#424e5d';ctx.fillRect(q.x,q.y,52,36);txt(i===pos?'YOU':board.riders.has(i)?'SOS':i===board.exit?'EXIT':board.hazards.has(i)?'!':'·',q.x+8,q.y+24);}
    txt('Steps '+energy+'  Wards '+wards,5,235);}
   txt(String(Math.max(0,Math.ceil((scored?40:8)-t))),7,17);
   if(t>=(scored?40:8))finish();
  }else txt($('status').textContent||'Awakening hall',24,123);
  raf=requestAnimationFrame(render);
 }
 button('Begin practice',()=>start(false),bar);raf=requestAnimationFrame(render);
 dispose=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',keydown);};
}

