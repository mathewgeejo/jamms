'use strict';
function nightmareRoom(i){
 const c=surface(640,360),g=c.getContext('2d');
 const r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w|0,h|0);};
 const label=(t,x,y,col,size)=>{g.fillStyle=col;g.font='bold '+size+'px monospace';g.fillText(t,x,y);};
 const floor=['#50575e','#665957','#596072'][i],edge=['#74777b','#8a7165','#78818a'][i];
 r('#242632',0,0,640,360);
 for(let j=0;j<36;j++){const x=(j*37)%640,h=20+j*29%92;r('#353a49',x,122-h,20,h);for(let k=0;k<6;k++)r('#9b8d7e',x+3+k%3*4,120-h+(k/3|0)*9,2,4);}
 r(floor,0,158,640,202);
 for(let y=160;y<360;y+=12)for(let x=-(y%24);x<640;x+=36){r(edge,x,y,35,1);r(edge,x,y,1,9);}
 if(i===0){
  r('#4c6062',0,40,640,67);for(let y=41;y<106;y+=5)for(let x=-(y%2)*4;x<640;x+=10)r('#6b7a75',x,y,9,4);
  r('#242b38',0,108,640,46);r('#8a8077',0,128,640,2);r('#8a8077',0,146,640,3);
  for(let x=0;x<640;x+=13)r('#69615e',x,131,6,13);
  r('#b89666',0,157,640,5);for(let x=0;x<640;x+=7)r('#e3be7d',x,157,3,2);
  for(const x of [32,180,420,577]){r('#284647',x,25,11,132);r('#68908a',x,29,3,126);r('#547271',x-3,151,17,6);}
  r('#233239',223,51,160,29);label('LAST SERVICE',247,69,'#d59f66',14);
 }else if(i===1){
  for(let j=0;j<8;j++){const x=3+j*81;r('#493943',x,22,76,125);for(let shelf=0;shelf<5;shelf++){const y=25+shelf*24;
  for(let k=0;k<13;k++){const h=11+(j+k+shelf)*3%9;r(['#8f6b5b','#7a5757','#7c8070','#8f7f6a'][(k*3+shelf)%4],x+3+k*5,y+21-h,4,h);r('#d0ad83',x+3+k*5,y+18,3,1);}
  r('#ab8668',x,y+22,76,3);}}
  for(let j=0;j<40;j++){const x=20+j*157%608,y=180+j*37%155;r('#d1c3a8',x,y,5+j%4,3);r('#9c9281',x+1,y+1,4,1);}
 }else{
  for(let j=0;j<10;j++){const x=j*71;r('#343b49',x,86,2,74);r('#727786',x,88,72,2);r('#565f6d',x,124,72,2);}
  for(const x of [28,200,447,588]){r('#4c4a57',x,90,3,56);r('#4c4a57',x+30,90,3,56);r('#877467',x-2,58,37,51);for(let k=0;k<6;k++)r('#705e58',x+k*6,59,1,50);r('#383d4b',x-4,65,41,3);r('#383d4b',x-4,98,41,3);r('#5e5b65',x+2,53,29,5);}
  for(let j=0;j<9;j++)r('#c0a67d',j*78,165,29,3);
 }
 return c;
}
function drawFoe(g,e,i,t){
 const x=Math.round(e.x),y=Math.round(e.y),s=e.boss?2:1;
 g.save();g.translate(x,y);g.scale(s,s);const b=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
 const stride=Math.round(Math.sin(e.phase*6)*2),ink='#272936',lit=e.flash>0?'#ffe4bc':['#71627b','#9a827d','#788693'][i];
 b('#4a454d',-8,0,17,2);b(ink,-5,-5,3,6+stride);b(ink,3,-5,3,6-stride);
 if(i===0){b(ink,-6,-18,13,15);b(lit,-5,-17,11,10);b('#9d867a',-4,-16,7,2);b('#30303f',-8,-21,17,4);b('#53495d',-5,-25,10,5);b('#d6af78',-4,-21,9,1);b('#222739',-4,-14,10,4);b('#e49672',1,-13,4,1);b('#bf9c7f',-3,-8,1,4);b('#615a66',-9,-14,3,9);b('#8d7b79',7,-13,3,10);}
 else if(i===1){b(ink,-7,-17,14,16);b(lit,-6,-17,11,12);b('#d4bf99',-5,-19,10,10);b('#754b53',-3,-16,7,2);b('#62515d',-4,-11,9,2);b('#dfcba1',7,-14+stride,6,8);b('#ac8f79',9,-12+stride,3,1);b('#624e5b',-9,-9,4,8);}
 else{b(ink,-8,-18,16,15);b(lit,-7,-17,12,10);b('#a48570',-6,-22,11,6);b('#b19870',-8,-21,16,2);b('#db9b70',-3,-16,8,2);b('#515562',-11,-13,4,12);b('#8c8d88',7,-15,6,12);b('#b5a790',-5,-9,10,2);}
 if(e.boss){b('#dcba7e',-8,-27,16,1);b('#c68a69',-6,-29,2,3);b('#d1ae80',4,-29,2,3);}
 g.restore();
}
const terminalFiles=[
 [['Canal dispatch','Mina’s recording ends with two short bells. The Canal platform has one silent train and one that answers twice.',['Route the double bell','Route the silent train'],0],['Chambers relay','The signal log predates the rupture by eleven seconds. The only live line still carries a breathing sound.',['Cut all lines','Connect the live line'],1],['Franklin switch','The board calls every student by name. The real train announces only the street.',['Select Franklin Street','Select your own name'],0]],
 [['Ortiz','A carbon-copy attendance slip is indented with a signature. The typed register claims Ortiz withdrew before the semester.',['File the typed register','Recover the signed slip'],1],['Cho','Two versions of the same photograph hang beside the ledger. Only the older one has Cho’s lab partner in it.',['Restore the older photograph','Erase the partner'],0],['Miles','A loan receipt bears Miles’s handwriting and yesterday’s date. The archive calls the borrower an unknown object.',['Dispose of the book','Reattach the loan receipt'],1]],
 [['Clinic circuit','The clinic’s emergency batteries are almost empty. The illuminated sign draws from the same line.',['Shed the sign load','Divert clinic power'],0],['Dormitory circuit','The dormitory relay trips when its shadow touches the next building. Its backup conductor is insulated.',['Bridge the shadows','Route through backup'],1],['Transmitter circuit','Mina’s antenna must stay on the same gravity circuit as the studio. The rooftop beacon can share either bus.',['Pair studio and antenna','Pair beacon and studio'],0]]
];
