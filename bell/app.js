'use strict';
const app=document.querySelector('#app'),key='thirteenth-bell.chapter.v1',$=id=>document.getElementById(id);
const fresh=()=>({version:1,phase:'creator',name:'',appearance:freshAppearance(),met:[],seed:crypto.getRandomValues(new Uint32Array(1))[0],scores:[],offers:null,level:1,xp:0,points:0,nodes:[],floor:1,outcomes:[],rescues:[],assist:0});
let save=fresh(),storageIssue='',dispose=()=>{};
try{const record=JSON.parse(localStorage.getItem(key));if(record?.version===1)save={...save,...record,appearance:{...freshAppearance(),...record.appearance}};}catch{storageIssue='Local saving is unavailable.';}
function persist(){try{localStorage.setItem(key,JSON.stringify(save));}catch{storageIssue='Local saving is unavailable.';}}
function button(label,fn,parent){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b;}
function page(title,html){dispose();dispose=()=>{};app.innerHTML='<header><span>BELLWETHER COLLEGE</span><span>LOWER MANHATTAN</span></header><h1></h1>'+html;app.querySelector('h1').textContent=title;if(storageIssue){const n=document.createElement('p');n.textContent=storageIssue;app.append(n);}}
function creator(){
 page('The Thirteenth Bell','<div class="split"><section class="sheet"><h2>Student portrait</h2><div class="portrait"><canvas id="portrait"></canvas><canvas id="mini"></canvas></div><div id="views" class="row"></div><div id="poses" class="row"></div><label>Name <input id="studentName" type="text" maxlength="30" placeholder="Student name" required></label></section><section class="panel"><h2>Character studio</h2><nav class="row" id="tabs"></nav><div id="fields" class="fields"></div></section></div><div class="row"><button class="primary" id="enroll">Enter campus</button><span id="msg" role="status"></span></div>');
 let tab='Illustration',view='Front',pose='Idle',raf,last=-100;
 function choices(id,arr,get,set){const bar=$(id);bar.replaceChildren();for(const item of arr){const b=button(item,()=>{set(item);choices(id,arr,get,set);},bar);b.setAttribute('aria-pressed',String(get()===item));}}
 function fields(){
 const parent=$('fields');parent.replaceChildren();
 if(tab==='Illustration'){const hint=document.createElement('p');hint.textContent='Preview an outfit on your student.';parent.append(hint);const row=document.createElement('div');row.className='row';parent.append(row);
 for(const [label,kit] of [['Campus cardigan',{Style:0,Top:3,Bottom:2,Shoes:1,Dye:0,Fringe:0,Back:1,Accessory:5}],['Night hunter',{Style:1,Top:3,Bottom:1,Shoes:2,Dye:1,Fringe:1,Back:2,Accessory:4}],['Remove outfit',{Top:0,Bottom:0,Shoes:0,Bag:0,Accessory:0}]]){
   const b=button(label,()=>{Object.assign(save.appearance,kit);persist();fields();last=-100;},row);
   if(kit.Style!==undefined){const art=document.createElement('canvas');drawBust(art,{...save.appearance,...kit});b.prepend(art);b.className='lookCard';b.setAttribute('aria-pressed',String(save.appearance.Top===kit.Top&&save.appearance.Style===kit.Style&&save.appearance.Accessory===kit.Accessory));}
 }}
 for(const [k,options] of Object.entries(studentGroups[tab])){
 const line=document.createElement('label'),name=document.createElement('span');name.textContent=k.replace('-',' ');line.append(name);
 const control=document.createElement(typeof options==='number'?'input':'select');
 if(typeof options==='number'){control.type='range';control.min=0;control.max=4;}else options.forEach((v,i)=>control.add(new Option(v,i)));
 control.value=save.appearance[k];control.oninput=()=>{save.appearance[k]=Number(control.value);persist();last=-100;};
 line.append(control);const reset=button('↺',e=>{e.preventDefault();control.value=typeof options==='number'?2:0;control.oninput();},line);reset.setAttribute('aria-label','Reset '+k);parent.append(line);
 }}
 choices('tabs',Object.keys(studentGroups),()=>tab,v=>{tab=v;fields();});fields();
 choices('views',['Front','Side','Back'],()=>view,v=>view=v);choices('poses',['Idle','Walk','Dodge','Cast'],()=>pose,v=>pose=v);
 $('studentName').value=save.name;$('studentName').oninput=e=>{save.name=e.target.value;persist();};
 function preview(t){if(t-last>=90){drawBust($('portrait'),save.appearance,view);drawStudent($('mini'),save.appearance,view,pose,t/180);last=t;}raf=requestAnimationFrame(preview);}
 raf=requestAnimationFrame(preview);dispose=()=>cancelAnimationFrame(raf);
 $('enroll').onclick=()=>{save.name=save.name.trim();if(!save.name){$('studentName').focus();$('msg').textContent='Enter a student name.';return;}save.phase='campus';persist();campus();};
}
function route(){if(save.phase==='creator')creator();else if((save.phase==='campus'||save.phase==='defense'))campus();else if(save.phase==='exam')exam();else if(save.phase==='offers')offers();else if(save.phase==='floor')enterFloor();else missionHub();}
route();
