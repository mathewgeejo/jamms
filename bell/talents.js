'use strict';
// The index is the saved class ID. Each set names the passives, modifiers, keystones and synergies.
const doctrines=[
 ['Dense chalk','White enamel','Enduring line','Fleet foot','Hooked line','Crosshatch','Sidewalk theorem','Dust reserve'],
 ['Long stride','Reinforced sole','Unbroken route','Back-alley map','Tow cable','Express junction','Dead drop','Return post'],
 ['Deep wick','Fresnel glass','Last light','Quick strike','Kindling hook','Chain lamps','Firewatch','Spare oil'],
 ['Resonant brass','Long sustain','Bronze peal','Light clapper','Syncopation','Double time','Tuned fork','Echo chamber'],
 ['Running stitch','Sterile needle','Lifeline','Steady hand','Barbed suture','Cross stitch','Red ledger','Spool reserve'],
 ['Balanced stance','Counter edge','Unbroken guard','Quick transfer','Hook step','Double feint','Fare credit','Reserve ticket'],
 ['Long bar','Brake spring','Locked axle','Free passage','Gravity hinge','Signal crossing','Head count','Spare token'],
 ['Thick silver','Polarized edge','Armored prism','Light step','Beveled glass','Kaleidoscope','True reflection','Spare shard'],
 ['Broadband','Repeat signal','Clear channel','Station hop','Carrier pull','Cross talk','Signal boost','Buffer'],
 ['Iron lung','Chest voice','Fermata','March step','Falling fifth','Overtone','Harmonic bond','Deep breath'],
 ['Stable pin','Deep incision','Bedrock','Traverse','Slip vector','Intersect','Survey chain','Field book'],
 ['Long vigil','Shroud','Last watch','Quiet step','Pall tether','Twin wake','Memory knot','Held breath'],
 ['Deep imprint','Clock case','Fixed point','Quick tick','Second pull','Superposition','Parallel hour','Spare second'],
 ['Heavy seal','Black lead','Absolute mass','Free fall','Opposed force','Binary orbit','Witness mark','Blank page'],
 ['Broad mandate','Royal armor','Standing order','Right of way','Summons','Twin courts','Fealty','Last writ'],
 ['Long horizon','Sight glass','Certainty','Blind stride','Tidal omen','Forked future','Witness','Reserve light'],
 ['Long thread','Braided cause','Immutable','Loose end','Attraction','Interweave','Shared fate','Saved cause'],
 ['Foundation','Strut','Load bearing','Service passage','Keystone pull','Intersection','Flying buttress','Spare stone']
];
const prereqs=[[],[0],[1],[2],[3],[0],[5],[6],[7],[2,5],[1,6],[9]];
function treeFor(id){
 const j=jobs[id],d=doctrines[id],names=[j[3],d[0],j[4],d[1],d[2],d[3],j[5],d[4],d[5],d[6],d[7],j[6]];
 const text=[j[2],'+25% technique damage.','Unlock the mastery cast: empowered impact and a four-second ward.','Mastery ward absorbs 12 more damage.','Mastery casts repeat their impact after 1 second.','Move 15% faster while fighting.','Unlock the transformation cast: shift forward and cast over a wider area.','Transformation pulls nearby foes toward its origin.','Transformation leaves a second damaging field.','All casts stagger enemies for an extra 0.45 seconds.','All ability cooldowns recover 20% faster.','Release a wide-area ultimate with triple signature power.'];
 return names.map((name,i)=>({name,description:text[i],requires:prereqs[i],cost:i===0?0:1,index:i}));
}
function mayLearn(save,i){return Number.isInteger(i)&&i>0&&i<12&&!save.nodes.includes(i)&&save.points>=1&&prereqs[i].every(n=>save.nodes.includes(n))&&!(i===4&&save.nodes.includes(8)||i===8&&save.nodes.includes(4))&&(i!==11||save.nodes.includes(4)||save.nodes.includes(8));}
function skillMenu(){
 page(jobs[save.job][0],'<p id="profile"></p><section id="branches"></section><button class="primary" id="return">Return to library</button>');
 $('profile').textContent='Level '+save.level+' · '+save.points+' skill points · '+jobs[save.job][1]+' growth ×'+(1+(save.job>>1)/8).toFixed(2);
 const all=treeFor(save.job);
 for(const [title,ids] of [['Signature',[0]],['Mastery',[1,2,3,4]],['Transformation',[5,6,7,8]],['Synergies and ultimate',[9,10,11]]]){
 const part=document.createElement('section');part.className='panel';const h=document.createElement('h2');h.textContent=title;part.append(h);const cards=document.createElement('div');cards.className='cards';part.append(cards);$('branches').append(part);
 for(const i of ids){const n=all[i],b=button('',()=>{if(mayLearn(save,i)){save.points-=n.cost;save.nodes.push(i);persist();skillMenu();}},cards);
 const bold=document.createElement('strong');bold.textContent=n.name;const desc=document.createElement('p');desc.textContent=n.description;const small=document.createElement('small');small.textContent=save.nodes.includes(i)?'Learned':'1 point · requires '+n.requires.map(k=>all[k].name).join(' + ')+(i===11?' + either keystone':'');b.append(bold,desc,small);b.disabled=!mayLearn(save,i);}
 }
 $('return').onclick=missionHub;
}
function powerKit(p,enemies,aim,terrain=null){
 function shift(dx,dy){const n=Math.ceil(Math.hypot(dx,dy)/3)||1;for(let i=0;i<n;i++){const x=p.x+dx/n,y=p.y+dy/n;if(terrain){if(!terrain.free(x,y))break;p.x=x;p.y=y;}else{p.x=Math.max(15,Math.min(625,x));p.y=Math.max(178,Math.min(344,y));}}}

 let clock=0,momentum=0,ward=0,wardUntil=0,marked=null,echoPoint=null,castingSerial=0;
 const fields=[],timers=[0,0,0,0],links=[],delayed=[];
 const has=i=>save.nodes.includes(i),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const power=()=> (12+save.level*(1+(save.job>>1)/8))*(has(1)?1.25:1);
 function damage(e,n){e.hp-=n;e.flash=.2+(has(9)?.45:0);for(const link of links)if(link.a===e&&link.b.hp>0)link.b.hp-=n*.65;}
 function area(x,y,r,n){for(const e of enemies)if(Math.hypot(e.x-x,e.y-y)<=r)damage(e,n);}
 function field(x,y,r,life,color,fn){fields.push({x,y,r,life,color,fn,next:0});}
 function cast(slot){
 const node=[0,2,6,11][slot];if(!has(node)||timers[slot]>0)return;
 timers[slot]=[2.4,5,6,15][slot]*(has(10)?.8:1);castingSerial++;
 const [dx,dy]=aim(),ox=p.x,oy=p.y;
 if(slot===2){shift(dx*26,dy*26);}
 const byDist=[...enemies].sort((a,b)=>dist(a,p)-dist(b,p)),near=byDist[0],tx=near?.x??p.x+dx*35,ty=near?.y??p.y+dy*35;
 const n=power()*[1,1.35,1,3][slot],radius=slot===3?120:slot===2?57:38;
 if(slot===1){ward=has(3)?26:14;wardUntil=clock+4;if(has(4))delayed.push({at:clock+1,fn:()=>area(tx,ty,radius,n)});}
 if(slot===2&&has(7))for(const e of byDist)if(dist(e,p)<85){e.x=(e.x+p.x)/2;e.y=(e.y+p.y)/2;}
 if(slot===2&&has(8))field(ox,oy,radius,2,'#d196ab',()=>area(ox,oy,radius,n*.4));
 if(slot===3)area(p.x,p.y,120,n);
 switch(save.job){
 case 0:case 17:{
 const x=p.x+dx*22,y=p.y+dy*22;let charges=save.job===17?4:has(4)?2:1;
 field(x,y,21,4,'#e9dfbd',f=>{for(const e of enemies)if(charges>0&&dist(e,f)<23){damage(e,n);e.x+=dx*19;e.y+=dy*13;charges--;}if(!charges)f.life=0;});
 if(save.job===17)delayed.push({at:clock+4,fn:()=>area(x,y,50,n*1.5)});break;}
 case 1:{const range=24+Math.min(70,momentum);shift(dx*range,dy*range);for(let k=0;k<5;k++)area(ox+(p.x-ox)*k/4,oy+(p.y-oy)*k/4,17,n*.55);momentum=0;break;}
 case 2:case 7:case 10:{const pin={x:tx,y:ty};if(echoPoint)for(let k=0;k<7;k++)area(echoPoint.x+(tx-echoPoint.x)*k/6,echoPoint.y+(ty-echoPoint.y)*k/6,16,n*.45);
 echoPoint=pin;field(tx,ty,radius,save.job===2?4:2,save.job===7?'#aadce3':'#e2b876',f=>area(f.x,f.y,radius,n*.28));if(save.job===7&&byDist[1])damage(byDist[1],n*.6);break;}
 case 3:case 9:area(p.x,p.y,radius+26,n*(save.job===3?(clock%.8<.18?2.5:1):(momentum>20?2:1)));momentum=0;break;
 case 4:if(near){marked=near;damage(near,n*.6);}break;
 case 5:if(near){damage(near,n*(clock<wardUntil?2.5:1));}break;
 case 6:{const dest=echoPoint||{x:ox,y:oy};field(tx,ty,18,3,'#9ac0ad',f=>{for(const e of enemies)if(dist(e,f)<18){damage(e,n*.5);e.x=dest.x;e.y=dest.y;}});echoPoint={x:ox,y:oy};break;}
 case 8:if(near){const charge=near.phase%2;damage(near,n*(charge>1?2:.75));if(charge>1)area(near.x,near.y,radius,n*.7);}break;
 case 11:{field(tx,ty,radius,4,'#b4a3c3',f=>{const e=enemies.find(e=>dist(e,f)<radius);if(e)damage(e,n*.55);});break;}
 case 12:{const prev=echoPoint;echoPoint={x:ox,y:oy};if(prev){p.x=prev.x;p.y=prev.y;}delayed.push({at:clock+.55,fn:()=>area(ox,oy,70,n*1.6)});break;}
 case 13:if(near){for(const e of byDist.slice(0,3)){e.x=(tx+e.x)/2;e.y=(ty+e.y)/2;damage(e,n);}}break;
 case 14:field(tx,ty,radius,4,'#ccb88b',f=>{const e=enemies.find(e=>dist(e,f)<radius);if(e){e.flash=1;const foe=enemies.find(other=>other!==e);if(foe)damage(foe,n*.55);}});break;
 case 15:{const angle=Math.atan2(oy-ty,ox-tx),x=tx+Math.cos(angle)*12,y=ty+Math.sin(angle)*12;field(x,y,17,.7,'#afc7e5',()=>{});delayed.push({at:clock+.7,fn:()=>area(x,y,radius,n*2)});break;}
 case 16:if(near){if(byDist[1])links.push({a:near,b:byDist[1],end:clock+6});damage(near,n);}break;
 }
 field(tx,ty,Math.min(radius,28),.22,'#f1c5a0',()=>{});
 }
 function update(ctx,dt,moved){clock+=dt;momentum=Math.min(75,momentum+moved);for(let i=0;i<4;i++)timers[i]=Math.max(0,timers[i]-dt);
 for(let i=delayed.length-1;i>=0;i--)if(clock>=delayed[i].at)delayed.splice(i,1)[0].fn();
 for(let i=links.length-1;i>=0;i--)if(clock>=links[i].end)links.splice(i,1);
 for(let i=fields.length-1;i>=0;i--){const f=fields[i];f.life-=dt;f.next-=dt;if(f.next<=0&&dt){f.fn(f);f.next=.55;}ctx.strokeStyle=f.color;ctx.beginPath();ctx.ellipse(f.x,f.y-4,f.r,f.r*.42,0,0,Math.PI*2);ctx.stroke();if(f.life<=0)fields.splice(i,1);}
 }
 return {cast,update,timers,block(n){if(clock>wardUntil)return n;const take=Math.min(n,ward);ward-=take;return n-take;},onDodge(){if(save.job===5&&enemies.some(e=>dist(e,p)<40))wardUntil=clock+2;},onHit(e,n){if(e===marked)save.mission.health=Math.min(100,save.mission.health+n*.32);for(const link of links)if(link.a===e&&link.b.hp>0)link.b.hp-=n*.65;}};
}
