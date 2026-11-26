'use strict';
const studentGroups = {
  Body: Object.fromEntries('Height Build Shoulders Chest Waist Hips Upper-arms Forearms Hands Thighs Calves Feet'.split(' ').map(k=>[k,5])),
  Face: Object.fromEntries('Head Jaw Brows Eyes Nose Mouth Ears'.split(' ').map(k=>[k,5])),
  Surface: {Skin:['Porcelain','Peach','Ochre','Copper','Umber','Ebony'],Eyeshade:['Amber','Blue','Hazel','Grey'],Freckles:['None','Light','Dense'],Scar:['None','Brow','Cheek','Arm'],Birthmark:['None','Temple','Shoulder','Leg']},
  Hair: {Fringe:['Parted','Curtain','Blunt','Short','None'],Back:['Crop','Bob','Long','Waves','None'],Tie:['None','Topknot','Low pony','Twin buns'],Pigment:['Ink','Chestnut','Auburn','Ash','Indigo','Honey']},
  Wardrobe: {Top:['None','College tee','Oxford','Varsity jacket'],Bottom:['None','Jeans','Pleated skirt','Joggers'],Shoes:['None','Sneakers','Boots'],Accessory:['None','Glasses','Earrings','Headband'],Bag:['None','Crossbody','Backpack'],Dye:['Petrol','Burgundy','Ochre','Indigo','Slate']}
};
const freshAppearance=()=>Object.fromEntries(Object.values(studentGroups).flatMap(group=>Object.entries(group).map(([k,v])=>[k,typeof v==='number'?2:0])));
const skinColors=['#f6cfb6','#eaba96','#d29d72','#b77d59','#895b47','#613d35'];
const hairColors=['#352c36','#664438','#9d5038','#aca69c','#504a76','#bc925b'];
const clothColors=['#356d70','#934956','#b58a45','#555d8e','#566675'];
function tint(hex,n){return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,parseInt(hex.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('');}

// One native pixel lattice for the editor, portraits and in-world frames. The feet stay at y=124.
function drawStudent(canvas,a,view='Front',pose='Idle',phase=0){
  canvas.width=96;canvas.height=128;
  const c=canvas.getContext('2d'),profile=view==='Side',back=view==='Back';
  const skin=skinColors[a.Skin],shadow=tint(skin,-34),glow=tint(skin,18),hair=hairColors[a.Pigment],cloth=clothColors[a.Dye],ink='#352d39';
  const value=k=>a[k]-2;
  const r=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  function oval(col,x,y,w,h){for(let j=-Math.floor(h);j<=h;j++){const dx=Math.floor(w*Math.sqrt(Math.max(0,1-(j/h)**2)));r(col,x-dx,y+j,dx*2+1);}}
  function poly(col,pts){
    for(let y=Math.ceil(Math.min(...pts.map(p=>p[1])));y<Math.max(...pts.map(p=>p[1]));y++){
      const cuts=[];
      pts.forEach(([x1,y1],i)=>{const [x2,y2]=pts[(i+1)%pts.length];if((y1>y)!==(y2>y))cuts.push(x1+(y-y1)*(x2-x1)/(y2-y1));});
      cuts.sort((x,y)=>x-y);for(let i=0;i+1<cuts.length;i+=2)r(col,Math.ceil(cuts[i]),y,Math.ceil(cuts[i+1])-Math.ceil(cuts[i]));
    }
  }
  const cycle=Math.sin(phase),walk=pose==='Walk'?cycle:0,dodge=pose==='Dodge'?(1-Math.cos(phase))*.5:0,cast=pose==='Cast'?(1-Math.cos(phase))*.5:0;
  const hipY=73-value('Height')*1.3+Math.abs(walk)*2+dodge*8,neck=hipY-35-value('Height')*1.4;
  const x=47+dodge*7,faceY=neck-14,lean=2*dodge,fx=x+lean;
  const span=profile?.66:1, hips=(9+value('Hips')+value('Build')*.65)*span,shoulders=(11+value('Shoulders')+value('Build')*.55)*span;
  const waist=(6+value('Waist')*.9+value('Build')*.6)*span,chest=(10+value('Chest')*.9+value('Build')*.55)*span;
  const head=8.5+value('Head')*.6,jaw=5+value('Jaw')*.65;
  const leg=(s)=>{
    const stride=s*walk,thigh=4.6+value('Thighs')*.65+value('Build')*.3,calf=3.3+value('Calves')*.6;
    const hx=x+s*hips*.56,kx=hx+s*2+stride*5,ky=(hipY+123)/2+stride*2;
    const ax=kx+stride*6+s*dodge*7,foot=123-Math.max(0,stride)*4;
    const pants=a.Bottom===1||a.Bottom===3,base=pants?(a.Bottom===1?'#455365':'#656678'):skin;
    poly(tint(base,-24),[[hx-thigh,hipY-4],[hx+thigh,hipY-4],[kx+calf,ky],[ax+2,foot-2],[ax-2,foot-2],[kx-calf,ky+5]]);
    poly(base,[[hx-thigh,hipY-4],[hx+thigh-1,hipY],[kx+2,ky-1],[kx-2,ky+2],[kx-calf,ky-3]]);
    poly(base,[[kx-calf,ky],[kx+calf-1,ky+2],[ax+1,foot-3],[ax-2,foot-4]]);
    const shoe=a.Shoes===1?'#e8dcc2':a.Shoes===2?'#715448':skin;
    r(shoe,ax-2,foot-(a.Shoes===2?10:3),5,a.Shoes===2?11:4);
    r(shoe,ax-2-(s<0&&!profile?2:0),foot-1,7+value('Feet'),3);
    if(a.Shoes)r(ink,ax-2-(s<0&&!profile?2:0),foot+1,7+value('Feet'));
    if(a.Birthmark===3&&!pants)r(shadow,kx,ky+4,2,3);
  };
  if(a.Back!==4){
    const len=[5,12,33,26][a.Back];
    oval(hair,fx-Number(profile)*3,faceY+4,head+2,13);
    poly(hair,[[fx-head-1,faceY],[fx+head,faceY],[fx+head+2,faceY+len],[fx+3,faceY+len-2],[fx-head-2,faceY+len]]);
    for(let i=0;i<3;i++)r(tint(hair,16),fx-head+i*3,faceY+3,1,len-2);
  }
  if(a.Tie===1)oval(hair,fx-3,faceY-14,6,5);
  if(a.Tie===2)oval(hair,fx-head-2,faceY+14,4,11);
  if(a.Tie===3)for(const s of [-1,1])oval(hair,fx+s*(head+1),faceY-6,5,5);
  leg(-1);leg(1);
  const body=a.Top?cloth:skin;
  poly(body,[[x-shoulders,neck+1],[x-4,neck-1],[x+4,neck-1],[x+shoulders,neck+1],[x+chest,neck+12],[x+waist,hipY-11],[x+hips,hipY-2],[x+hips-1,hipY+4],[x,hipY+7],[x-hips,hipY+4],[x-hips,hipY-2],[x-waist,hipY-11],[x-chest,neck+12]]);
  poly(tint(body,-22),[[x+chest-3,neck+10],[x+chest,neck+9],[x+waist,hipY-11],[x+hips,hipY-2],[x+hips-3,hipY+4],[x+waist-2,hipY-10]]);
  r(shadow,fx-3,neck-6,6,8);r(skin,fx-3,neck-4,4,6);
  if(a.Top===2||a.Top===3){r(tint(cloth,38),x,neck+5,2,24);poly('#e3d6be',[[x-5,neck],[x,neck+4],[x-3,neck+8]]);if(a.Top===3)r('#e0b873',x+4,neck+10,3,4);}
  if(a.Bottom){const flare=a.Bottom===2?4:0;poly('#454c60',[[x-hips,hipY-5],[x+hips,hipY-5],[x+hips+flare,hipY+7+flare],[x-hips-flare,hipY+7+flare]]);r('#77778a',x-hips,hipY-5,hips*2,2);}
  for(const s of [-1,1]){
    const arm=2.6+value('Upper-arms')*.4,fore=2+value('Forearms')*.4;
    const sx=x+s*shoulders,ex=sx+s*(4+cast*4)+walk*s*2,ey=neck+15-cast*6;
    const wx=ex+s*(1+cast*10)+walk*s*2,wy=ey+14-cast*17;
    poly(a.Top?cloth:skin,[[sx-arm,neck+1],[sx+arm,neck+1],[ex+arm,ey],[ex-arm,ey+1]]);
    poly(skin,[[ex-fore,ey],[ex+fore,ey],[wx+fore,wy],[wx-fore,wy]]);
    oval(skin,wx,wy,2+value('Hands')*.4,3+value('Hands')*.4);
    if(a.Scar===3&&s===1)r('#a96760',ex,ey+3,1,4);
  }
  if(a.Birthmark===2&&!a.Top)r(shadow,x-shoulders+2,neck+3,2,2);
  if(a.Bag===1){for(let k=0;k<24;k++)r('#765341',x+7-k*.6,neck+3+k,2,2);r('#a87d50',x-hips-3,hipY-11,9,10);}
  if(a.Bag===2){if(back){r('#745b49',x-8,neck+5,17,23);r('#a0815e',x-7,neck+7,14,7);}else for(const s of [-1,1])r('#88745d',x+s*(shoulders-2),neck+3,2,15);}
  oval(skin,fx,faceY,head,11);
  poly(skin,[[fx-head,faceY],[fx+head,faceY],[fx+jaw,faceY+9],[fx+2,faceY+12],[fx-2,faceY+12],[fx-jaw,faceY+9]]);
  for(const s of [-1,1])oval(shadow,fx+s*head,faceY+2,1.5+value('Ears')*.3,2.5);
  if(!back){
    for(const s of profile?[1]:[-1,1]){
      const ex=fx+s*(profile?5:4);
      r(ink,ex-2,faceY-2-value('Brows')*.5,3+value('Brows')*.5);
      r('#fff1dc',ex-2,faceY+1,3+value('Eyes')*.6,2);r(['#674833','#517786','#67805c','#77808a'][a.Eyeshade],ex,faceY+1,2,2);
      if(a.Freckles)for(let j=0;j<a.Freckles+1;j++)r(shadow,ex-2+j*2,faceY+4+j%2);
    }
    r(shadow,fx+(profile?head:0),faceY+3,2+value('Nose')*.65,2);r(tint(skin,-52),fx+(profile?3:-2),faceY+8,4+value('Mouth'));
    if(a.Scar===1||a.Scar===2)r('#aa7669',fx-5,faceY+(a.Scar===1?-3:4),1,3);
    if(a.Birthmark===1)r(shadow,fx+6,faceY-2,2,2);
  }
  if(a.Fringe!==4||a.Back!==4){
    const depth=back?11:[-4,-5,-1,-6,-8][a.Fringe];
    for(let j=-12;j<=depth;j++){const w=Math.sqrt(Math.max(0,1-(j/14)**2))*(head+1);r(hair,fx-w,faceY+j,2*w);}
    if(!back&&a.Fringe<2)poly(hair,[[fx-head,faceY-6],[fx+3,faceY-8],[fx-5,faceY+2],[fx-head,faceY+5]]);
    r(tint(hair,24),fx-4,faceY-11,6);
  }
  if(a.Accessory===1&&!back){for(const s of profile?[1]:[-1,1]){r(ink,fx+s*4-3,faceY,6);r(ink,fx+s*4-3,faceY+3,6);}r(ink,fx-2,faceY+1,4);}
  if(a.Accessory===2)for(const s of [-1,1])r('#f5c878',fx+s*head,faceY+5,2,3);
  if(a.Accessory===3)r('#bb5664',fx-head+1,faceY-7,head*2-2,2);
}
