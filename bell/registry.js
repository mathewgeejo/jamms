'use strict';
const ranks=['F','E','D','C','B','A','S','SS','SSS'];
const jobs=[
 ['Chalk Warden','Guard','Draw a barrier that catches a charging nightmare.','Chalk Line','Curved Barricade','Snapwire','Closed Perimeter'],
 ['Courier','Agility','Travel to bank momentum, then pierce a line of enemies.','Rush Delivery','Relay Step','Slipstream','Last Mile'],
 ['Lamplighter','Focus','Plant lanterns and arc a flare between them.','Wick Light','Beacon Net','Ember Relay','Daybreak'],
 ['Bell Striker','Precision','Strike on the bell pulse to store bonus impact.','Downbeat','Counterpoint','Rest Note','Final Chime'],
 ['Stitch Medic','Resolve','Suture a target and draw healing from follow-up hits.','Red Thread','Patchwork','Sever Thread','Ward Round'],
 ['Platform Duelist','Finesse','Dodge through a warning to charge a riposte.','Riposte','Ticket Cut','Change Platforms','Last Departure'],
 ['Turnstile Keeper','Control','Redirect pursuers between paired gates.','Paired Gates','Emergency Exit','Fare Trap','Rush Hour'],
 ['Glasswright','Focus','Angle mirrors to split a bolt across the room.','Silver Mirror','Prism Bolt','Cut Glass','Glasshouse'],
 ['Signal Thief','Insight','Catch an incoming technique and broadcast it back.','Intercept','Open Frequency','Dead Air','Pirate Broadcast'],
 ['Iron Cantor','Power','Alternate motion with heavy beats to build stagger.','Hammer Verse','Walking Bass','Ferro Chord','Iron Choir'],
 ['Fault Cartographer','Control','Connect survey marks and rupture the line between them.','Survey Pin','Contour','Fault Slip','Epicenter'],
 ['Wake Shepherd','Resolve','Raise echoes from fallen nightmares to fight beside you.','Wake Echo','Funeral March','Pallbearer','Procession'],
 ['Secondhand Saint','Precision','Record a location and rewind to repeat your strikes.','Save Second','Minute Hand','Reprise','Lost Hour'],
 ['Gravity Notary','Force','Give enemies opposite weights and pull them into collision.','Stamp Mass','Counterweight','Heavy Ink','Final Decree'],
 ['Threshold Regent','Dominion','Turn a crossing enemy against its pack.','Crown Gate','Audience','Exile','Border Kingdom'],
 ['Blackout Oracle','Insight','Mark where a moving enemy will be when the light returns.','Forecast','Blind Spot','Afterflash','Total Eclipse'],
 ['Causality Weaver','Focus','Link two foes so the next consequence passes between them.','Red Cause','Deferred Cost','Cut Thread','Chain Reaction'],
 ['Night Architect','Dominion','Raise temporary walls and turn their collapse into an attack.','Draft Wall','Cantilever','Demolition','Impossible Room']
];
function weights(scores){const avg=scores.reduce((a,b)=>a+b,0)/6,t=(avg/100)**3,lo=[48,26,14,7,3.5,1.25,.24,.01,0],hi=[2,4,8,15,24,27,16,3.9,.1];const w=lo.map((v,i)=>v+(hi[i]-v)*t);if(avg<98||Math.min(...scores)<95||scores.filter(v=>v===100).length<2){w[7]+=w[8];w[8]=0;}return w;}
function deal(scores,seed){const rng=rng32(seed^0x3715),w=weights(scores),out=[];
 for(let i=0;i<3;i++){const weightsLeft=w.map((v,j)=>out.includes(j*2)&&out.includes(j*2+1)?0:v);let roll=rng()*weightsLeft.reduce((a,b)=>a+b,0);let rank=weightsLeft.findIndex(v=>(roll-=v)<0);const pool=[2*rank,2*rank+1].filter(j=>!out.includes(j));out.push(pool[Math.floor(rng()*pool.length)]);}return out;}
function offers(){page('Three sealed offers','<p id="results"></p><p id="odds"></p><div class="cards" id="cards"></div>');
 $('results').textContent=save.scores.map((n,i)=>exams[i][0]+' '+n).join(' · ');$('odds').textContent=weights(save.scores).map((w,i)=>ranks[i]+' '+w.toFixed(2)+'%').join(' · ');
 if(!save.offers){save.offers=deal(save.scores,save.seed);persist();}
 save.offers.forEach((id,i)=>{const j=jobs[id],rank=id>>1,b=button('Unseal offer '+(i+1),()=>{b.replaceChildren();const h=document.createElement('h2');h.textContent=ranks[rank]+' · '+j[0];const p=document.createElement('p');p.textContent=j[2]+' '+j[1]+' growth ×'+(1+rank/8).toFixed(2)+' · Level ceiling '+(40+5*rank);b.append(h,p,document.createTextNode('Choose this awakening'));b.onclick=()=>{save.job=id;save.phase='hub';save.nodes=[0];persist();missionHub();};},$('cards'));});}
function gainXP(amount){save.xp+=amount;while(save.level<40+5*(save.job>>1)&&save.xp>=100+40*(save.level-1)){save.xp-=100+40*(save.level-1);save.level++;save.points++;}}
