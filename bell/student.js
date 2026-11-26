'use strict';
const studentGroups = {
  Illustration: {Style:["Town portrait","Gothic hunter"]},
  Body: Object.fromEntries('Height Build Shoulders Chest Waist Hips Upper-arms Forearms Hands Thighs Calves Feet'.split(' ').map(k=>[k,5])),
  Face: Object.fromEntries('Head Jaw Brows Eyes Nose Mouth Ears'.split(' ').map(k=>[k,5])),
  Surface: {Skin:['Porcelain','Peach','Ochre','Copper','Umber','Ebony'],Eyeshade:['Amber','Blue','Hazel','Grey'],Freckles:['None','Light','Dense'],Scar:['None','Brow','Cheek','Arm'],Birthmark:['None','Temple','Shoulder','Leg']},
  Hair: {Fringe:['Parted','Curtain','Blunt','Short','None'],Back:['Crop','Bob','Long','Waves','None'],Tie:['None','Topknot','Low pony','Twin buns'],Pigment:['Ink','Chestnut','Auburn','Ash','Indigo','Honey']},
  Wardrobe: {Top:['None','College tee','Oxford','Varsity jacket'],Bottom:['None','Jeans','Pleated skirt','Joggers'],Shoes:['None','Sneakers','Boots'],Accessory:['None','Glasses','Earrings','Headband','Hunter brim','Wool beret'],Bag:['None','Crossbody','Backpack'],Dye:['Petrol','Burgundy','Ochre','Indigo','Slate']}
};
const freshAppearance=()=>Object.fromEntries(Object.values(studentGroups).flatMap(group=>Object.entries(group).map(([k,v])=>[k,typeof v==='number'?2:0])));
const skinColors=['#f6cfb6','#eaba96','#d29d72','#b77d59','#895b47','#613d35'];
const hairColors=['#352c36','#664438','#9d5038','#aca69c','#504a76','#bc925b'];
const clothColors=['#356d70','#934956','#b58a45','#555d8e','#566675'];
function tint(hex,n){return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,parseInt(hex.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('');}

// One native pixel lattice for the editor, portraits and in-world frames. The feet stay at y=124.
function drawStudent(canvas,a,view='Front',pose='Idle',phase=0){
 if(canvas.width!==96||canvas.height!==128){canvas.width=96;canvas.height=128;}
 const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,96,128);c.setTransform(2,0,0,2,0,0);
 const r=(col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
 function shape(col,pts){for(let y=Math.ceil(Math.min(...pts.map(p=>p[1])));y<Math.max(...pts.map(p=>p[1]));y++){
 const cuts=[];pts.forEach(([x,v],j)=>{const [u,b]=pts[(j+1)%pts.length];if((v>y)!==(b>y))cuts.push(x+(y-v)*(u-x)/(b-v));});cuts.sort((a,b)=>a-b);
 for(let i=0;i+1<cuts.length;i+=2)r(col,Math.ceil(cuts[i]),y,Math.ceil(cuts[i+1])-Math.ceil(cuts[i]));}}
 function egg(col,x,y,w,h){for(let j=-Math.floor(h);j<=h;j++){const d=Math.round(w*Math.sqrt(Math.max(0,1-(j/h)**2)));r(col,x-d,y+j,2*d+1);}}
 const v=k=>a[k]-2,skin=skinColors[a.Skin],sd=tint(skin,-29),light=tint(skin,15),hair=hairColors[a.Pigment],hl=tint(hair,31),cloth=clothColors[a.Dye],ink='#39303c';
 const side=view==='Side',back=view==='Back',wave=Math.sin(phase),walk=pose==='Walk'?wave:0,cast=pose==='Cast'?(1-Math.cos(phase))/2:0,dodge=pose==='Dodge'?(1-Math.cos(phase))/2:0;
 const x=24+Math.round(dodge*3),hip=46-v('Height')*.6+Math.round(dodge*2),neck=hip-13-Math.round(Math.abs(walk))-.5*v('Height'),cy=neck-10;
 const wide=side?.76:1,hw=(8+v('Head')*.55)*wide,shoulder=(6+.55*v('Shoulders')+.25*v('Build'))*wide;
 const pelvis=(5+.52*v('Hips')+.35*v('Build'))*wide,waist=(4+.4*v('Waist')+.3*v('Build'))*wide,bust=(5+.48*v('Chest')+.25*v('Build'))*wide;
 const garment=a.Top?cloth:skin;
 if(a.Back!==4){const l=[4,8,17,14][a.Back];egg(ink,x-1,cy+1,hw+2,10);shape(hair,[[x-hw,cy],[x+hw,cy],[x+hw+2,cy+l],[x+1,cy+l-1],[x-hw-2,cy+l]]);r(hl,x-hw,cy+2,1,l-1);}
 if(a.Tie===1){egg(ink,x-3,cy-10,4,4);egg(hl,x-4,cy-11,2,2);}
 if(a.Tie===2)egg(hair,x-hw,cy+6,3,7);
 if(a.Tie===3)for(const s of [-1,1])egg(hair,x+s*(hw+1),cy-6,4,4);
 for(const s of [-1,1]){
 const base=x+s*pelvis*.57,foot=base+s*(side?walk*3:1)+s*dodge*2,y=60-Math.max(0,s*walk)*3;
 const tw=2.5+.45*v('Thighs'),cw=1.65+.35*v('Calves'),leg=a.Bottom===1?'#515e72':a.Bottom===3?'#686878':skin;
 shape(tint(leg,-19),[[base-tw,hip-2],[base+tw,hip-2],[base+tw,hip+5],[foot+cw,y],[foot-cw,y],[base-tw,hip+6]]);
 r(leg,base-tw+1,hip,tw,7);r(leg,foot-cw,y-5,cw+1,6);
 const shoe=a.Shoes===1?'#ebd9b6':a.Shoes===2?'#7d5647':skin;
 r(shoe,foot-cw,y-(a.Shoes===2?4:0),4+.5*v('Feet'),a.Shoes===2?6:2);r(a.Shoes?ink:sd,foot-cw,y+2,4+.5*v('Feet')+(side?1:0));
 if(a.Birthmark===3&&!a.Bottom)r(sd,foot,y-3);
 }
 shape(tint(garment,-26),[[x-shoulder,neck],[x+shoulder,neck],[x+bust+1,neck+5],[x+waist,hip-4],[x+pelvis+1,hip],[x+pelvis,hip+3],[x,hip+4],[x-pelvis,hip+3],[x-pelvis-1,hip],[x-waist,hip-4],[x-bust-1,neck+5]]);
 shape(garment,[[x-shoulder,neck],[x+shoulder-1,neck],[x+bust,neck+5],[x+waist-1,hip-4],[x+pelvis,hip],[x+pelvis-1,hip+2],[x-pelvis,hip+2],[x-waist,hip-4],[x-bust,neck+5]]);
 if(a.Bottom){shape('#495168',[[x-pelvis,hip-2],[x+pelvis,hip-2],[x+pelvis+(a.Bottom===2?3:0),hip+4],[x-pelvis-(a.Bottom===2?3:0),hip+4]]);r('#858195',x-pelvis,hip-2,pelvis*2);}
 if(a.Top===2||a.Top===3){r(tint(cloth,45),x,neck+2,1,9);r('#e4d8c1',x-3,neck+1,3,2);r('#e4d8c1',x+1,neck+1,3,2);}
 for(const s of [-1,1]){
 const arm=x+s*shoulder,el=arm+s*(1+cast*1.7)+s*walk,hand=el+s*cast*5,ey=neck+6-cast*3,hy=ey+5-cast*6;
 const uw=1.8+.4*v('Upper-arms'),fw=1.3+.28*v('Forearms');
 shape(garment,[[arm-uw,neck+1],[arm+uw,neck+1],[el+uw,ey+1],[el-uw,ey+1]]);
 shape(sd,[[el-fw,ey],[el+fw,ey],[hand+fw,hy+1],[hand-fw,hy+1]]);egg(skin,hand,hy,1.45+.32*v('Hands'),1.7+.28*v('Hands'));
 if(a.Scar===3&&s===1)r('#ad746c',el,ey+1);
 }
 if(a.Birthmark===2&&!a.Top)r(sd,x-shoulder+1,neck+1,2);
 if(a.Bag===1){for(let j=0;j<13;j++)r('#8e6652',x+4-j*.56,neck+j);r('#b38555',x-pelvis-2,hip-4,5,5);r('#e2ba79',x-pelvis,hip-3);}
 if(a.Bag===2){if(back)r('#8b6b52',x-4,neck+1,9,10);else for(const s of [-1,1])r('#937555',x+s*(shoulder-1),neck+1,1,6);}
 egg(sd,x,neck-1,2,3);
 // Stitch, collar, cuff and hem details are drawn at garment anchors in every pose.
 if(a.Top===3){
  const dark=tint(cloth,-39),trim=a.Style===1?'#cca382':'#e2c79a';
  shape(dark,[[x-shoulder,neck],[x-2,neck+1],[x,neck+6],[x+2,neck+1],[x+shoulder,neck],[x+3,neck+7],[x,neck+9],[x-4,neck+5]]);
  r(trim,x-4,neck+1,3);r(trim,x+1,neck+1,3);r(tint(cloth,27),x-shoulder+1,neck+5,2,5);
  r(dark,x-waist,hip-4,2,3);r(dark,x+waist-1,hip-4,2,3);r(trim,x+1,neck+9);r(trim,x+1,neck+12);
  if(a.Style===1){
   shape('#593b4b',[[x-shoulder,neck],[x+1,neck],[x+3,neck+4],[x+6,hip+6],[x+1,hip+4],[x-1,neck+5],[x-4,neck+7],[x-8,neck+6]]);
   r('#d4a475',x,neck+3,2);r('#69483f',x-pelvis,hip-3,pelvis*2,2);r('#dcb479',x,hip-3,3,2);
  }
 }
 if(a.Bottom===2){for(let i=-1;i<=1;i++)r('#323d53',x+3*i,hip+1,1,4);r('#aa967e',x-pelvis+1,hip-2,pelvis*2-2);}
 if(a.Shoes===2)for(const sideSign of [-1,1]){
 const base=x+sideSign*pelvis*.57,foot=base+sideSign*(side?walk*3:1)+sideSign*dodge*2,y=60-Math.max(0,sideSign*walk)*3;
 r('#483c40',foot-2,y-5,5,2);r('#bf9473',foot-1,y-4,3);r('#9c755b',foot-1,y,3);
 }
  inkPortrait(r,a,x,cy,view);
 if(a.Accessory===1&&!back)for(const s of side?[1]:[-1,1]){r(ink,x+s*4-2,cy-1,5);r(ink,x+s*4-2,cy+2,5);}
 if(a.Accessory===2)for(const s of [-1,1])r('#f7c87d',x+s*hw,cy+4,1,2);
 if(a.Accessory===3)r('#c5626b',x-hw+1,cy-6,hw*2-2,2);
 if(a.Accessory===4){
  shape('#322c39',[[x-9,cy-8],[x-7,cy-14],[x-1,cy-16],[x+2,cy-13],[x+6,cy-14],[x+9,cy-7],[x+14,cy-5],[x+10,cy-3],[x-10,cy-5],[x-14,cy-7]]);
  r('#965d57',x-7,cy-8,15,2);r('#d5ac70',x+4,cy-8,2,2);r('#645364',x-9,cy-6,12);
 }
 if(a.Accessory===5){egg('#86424e',x-1,cy-10,10,4);r('#b66b69',x-7,cy-12,6);r('#573440',x-8,cy-7,15,2);}
 c.setTransform(1,0,0,1,0,0);
}
