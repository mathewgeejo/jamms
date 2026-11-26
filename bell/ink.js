const facePatterns={
 town:[
 '.......iiiiii.......','.....ihhhmhhhii.....','....ihhmmmmmlmhi....','...ihmmmllmmmmhhi...','..ihmmllmmmlmmmhh...',
 '..ihmmmlmmmmmhmhhi..','..ihmmmhmmmmhhmmhi..','..ihhmhhhmhhssmhhi..','..ihhhsshhssbssmhi..','..ihssdsssddsssdhi..',
 '..idhbsisssissbshi..','..idswesssswesdshi..','...dhseLsssLe sdhi..'.replace(/ /g,''),'...hdcsssLssscdh....','....idsssddsssd.....',
 '.....dsssLsssdi.....','......dssrrssd......','.......dssssd.......','........dddd........'],
 hunter:[
 '.........iiiiii.....','......iiihhhhmmii...','....iihhmmmllmhhhi..','...ihhhllmmmmhhhhi..','..ihmlllmmmhhmmhhhi.',
 '..ihlmmlmmhhmmmhhhi.','..ihmmmmhhmmmdshhhi.','..ihmmhhhmmddsshhi..','..ihhhhmmdssdsshhi..','..ihhhmdsLssbsddhi..',
 '..ihhhshhsssihsshi..','..ihhdwesssswesdhi..','..ihddsessLsedsdh...','...hhdscsLsscsdh....','...ihdsssddsssdh....',
 '....ihdssLsssdi.....','.....iddsrrsdi......','.......dsdsd........','........ddd.........'],
 side:[
 '.......iiiiiii......','.....ihhhmmmhhii....','....ihmmllllmmhhi...','...ihmlllmmmmmmhi...','...ihmmmmmmmmhhhi...',
 '..ihhhmmmhmhmssdi...','..ihhmhhmhhssssd....','..ihhhmhhsssssbs....','..ihhhhhdsssssih....','..ihhhhdsssssweL....',
 '..ihhhhdsssssseL....','...ihhdsdssssssLs...','...ihhdcssssssdss...','....ihhdsssssddd....','.....iidssssssr.....',
 '.......idsssssL.....','........ddsssd......','.........dddd.......'],
 back:[
 '.......iiiiii.......','.....ihhhmmmhii.....','....ihmmmmmllmhi....','...ihmmmllmmlmmhi...','..ihmmmllmmmmmhhhi..',
 '..ihmmmmlmmmhmmhhi..','..ihhmmmmmhhhmmhhi..','..ihhmmmlmmmhmmhhi..','..ihhhmmlmhhmmhhhi..','..ihhhmmhmhhmmhhhi..',
 '..ihhhmmhhmhmmhhhi..','..ihhhmhmmhhhmhhhi..','...ihhmhmhhhhhmmhi..','...ihhhhmhhhhhmhi...','....ihhhhhhhdhhi....',
 '.....ihhhihdhhi.....','......ihhsddhi......','........dddd........']
};
// The hair mask and face use the same template landmarks as the wardrobe and body rig.
function inkPortrait(r,a,x,y,view){
 const gothic=a.Style===1,profile=view==='Side',back=view==='Back',hair=hairColors[a.Pigment],s=skinColors[a.Skin];
 const colors={i:gothic?'#251f30':'#40323c',h:tint(hair,-10),m:tint(hair,18),l:tint(hair,gothic?57:43),s,d:tint(s,-34),L:tint(s,17),c:tint(s,-16),b:tint(hair,2),r:gothic?'#975e69':'#aa7065',w:'#f7e3c7',e:['#67513e','#496e87','#617752','#646979'][a.Eyeshade]};
 const rows=back?facePatterns.back:profile?facePatterns.side:gothic?facePatterns.hunter:facePatterns.town;
 const scale=1+(a.Head-2)*.055;
 for(let j=0;j<rows.length;j++)for(let k=0;k<rows[j].length;k++){const token=rows[j][k];if(!colors[token])continue;
 let hue=colors[token],xx=k-9.5,yy=j-8;
 if(j>13)xx*=1+(a.Jaw-2)*.09;
 if('hml'.includes(token)&&a.Fringe===4&&a.Back===4)hue=j<7?colors.L:colors.s;
 else if(!back&&a.Fringe===2&&j===7&&k>3&&k<16)hue=colors.h;
 if('ew'.includes(token))xx*=1+(a.Eyes-2)*.065;
 if(token==='b')yy-=(a.Brows-2)*.6;
 if(token==='r')xx*=1+(a.Mouth-2)*.22;
 r(hue,x+xx*scale,y+yy,1.2,1);
 }
 if(!back){
 const px=x+(profile?6:0);r(colors.d,px,y+5,1+(a.Nose-2)*.42);
 if(a.Freckles)for(let i=0;i<a.Freckles+1;i++){r(colors.d,x-6+i*2,y+5+i%2);r(colors.d,x+4+i*2,y+5+i%2);}
 if(a.Birthmark===1)r(colors.d,x+6,y-1,2);
 if(a.Scar===1||a.Scar===2){r('#b87770',x+4,y+(a.Scar===1?1:5));r('#d39789',x+5,y+(a.Scar===1?0:4));}
 }
}
// Dialogue busts have their own pixel composition; the in-world sprite uses the same palette and recipe.
function drawBust(canvas,a,view='Front'){
 canvas.width=80;canvas.height=82;const c=canvas.getContext('2d');
 const skin=skinColors[a.Skin],hair=hairColors[a.Pigment],cloth=a.Top?clothColors[a.Dye]:skin,goth=a.Style===1;
 const dark=tint(skin,-55),warm=tint(skin,-26),lit=tint(skin,16),ink=goth?'#2a2332':'#413340',lock=tint(hair,21),shine=tint(hair,50);
 function fill(col,...pts){for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){const cuts=[];pts.forEach(([x1,y1],i)=>{const [x2,y2]=pts[(i+1)%pts.length];if((y1>y)!==(y2>y))cuts.push(x1+(x2-x1)*(y-y1)/(y2-y1));});cuts.sort((a,b)=>a-b);c.fillStyle=col;for(let j=0;j<cuts.length;j+=2)c.fillRect(Math.ceil(cuts[j]),y,Math.ceil(cuts[j+1])-Math.ceil(cuts[j]),1);}}
 function marks(col,...pixels){c.fillStyle=col;for(const [x,y,w=1,h=1] of pixels)c.fillRect(x,y,w,h);}
 const length=[41,53,71,64,37][a.Back],jaw=a.Jaw-2,shoulder=a.Shoulders-2;
 if(a.Back!==4)fill(ink,[12,27],[19,13],[35,7],[52,9],[61,22],[61,42],[66,length],[54,length-3],[47,length+1],[30,length-2],[16,length],[19,47],[12,51]);
 fill(ink,[28,55],[46,52],[51,60],[64,62],[74+shoulder,70],[79,82],[2,82],[5-shoulder,70],[15,63],[28,60]);
 fill(cloth,[30,56],[46,55],[51,61],[63,64],[72+shoulder,71],[76,82],[4,82],[7-shoulder,71],[17,64],[31,61]);
 fill(tint(cloth,-30),[6,75],[14,68],[19,70],[16,82],[4,82]);fill(tint(cloth,-21),[53,65],[66,67],[70,73],[61,71],[57,77],[56,82],[52,82]);
 fill(warm,[30,46],[47,44],[45,55],[49,61],[43,66],[37,70],[28,62]);fill(skin,[33,50],[44,49],[42,57],[46,62],[38,66],[33,62]);
 if(a.Top){fill(goth?'#553544':tint(cloth,-40),[24,59],[30,58],[38,67],[43,64],[49,58],[53,62],[46,72],[41,70],[37,76],[32,70],[25,67]);fill(goth?'#b7956e':'#d8c7a4',[25,60],[30,61],[35,67],[30,65]);marks('#ddba7d',[38,75,2,2],[39,80,2]);}
 fill(ink,[18,24],[24,15],[40,12],[54,19],[57,31],[54,38],[55,41],[52,44],[51,50],[46+jaw,55],[39,58],[31,57],[23,51],[18,41]);
 fill(warm,[19,25],[26,16],[41,14],[52,20],[56,30],[53,38],[54,41],[51,43],[50,50],[44+jaw,54],[38,56],[31,54],[24,49],[20,40]);
 fill(skin,[25,23],[32,17],[45,17],[53,24],[54,31],[50,37],[52,40],[49,42],[48,50],[41,54],[33,52],[28,48],[25,41],[22,39],[21,31]);
 fill(lit,[28,24],[38,19],[47,21],[51,26],[46,26],[42,29],[38,27],[30,28]);fill(lit,[27,37],[34,38],[36,41],[31,43],[27,41]);
 fill(warm,[42,33],[43,38],[46,40],[42,42],[40,40]);marks(lit,[42,37,1,3]);marks(dark,[42,41,2],[46,40]);
 if(view!=='Back'){
  const e=['#755134','#547689','#627c50','#6d7581'][a.Eyeshade],b=a.Brows-2;
  fill(hair,[26,29+b],[29,27+b],[34,27+b],[37,30+b],[32,29+b]);fill(hair,[45,29+b],[48,26+b],[52,26+b],[51,28+b]);
  for(const [x,y,w] of [[27,33,10],[46,31,6]]){
   fill(ink,[x-1,y-2],[x+3,y-2],[x+w-2,y-1],[x+w,y+1],[x+w-2,y+2],[x+1,y+1]);
   marks('#f6e7cb',[x+1,y,w-2,2],[x+2,y+2,w-4]);marks(e,[x+w-6,y,3,3]);marks(ink,[x+w-5,y,2,2]);marks('#fff9db',[x+w-6,y]);marks(warm,[x+2,y+3,w-4]);}
  marks('#a36360',[38,46,4],[42,45,4],[41,48,3]);marks(lit,[39,49,3]);marks(tint(skin,-15),[29,39,4],[47,37,3]);
  if(a.Freckles)marks(dark,[28,38],[31,40],[34,39],[47,38],[49,37]);if(a.Birthmark===1)marks(dark,[50,29,2,2]);
  if(a.Scar===1||a.Scar===2)marks('#b77e78',[31,29+a.Scar*2],[32,31+a.Scar*2],[33,32+a.Scar*2]);
 }
 fill(warm,[18,33],[23,34],[26,40],[23,44],[20,42],[17,37]);marks(dark,[19,35,3],[21,37,2,3]);
 if(a.Back!==4||a.Fringe!==4){
 fill(hair,[13,29],[16,19],[23,11],[34,7],[44,8],[52,11],[57,19],[59,26],[55,33],[53,26],[49,22],[46,19],[42,25],[35,29],[39,22],[32,26],[24,29],[22,36],[23,42],[18,38],[17,31],[13,37]);
 fill(lock,[16,25],[20,17],[30,11],[41,10],[46,12],[36,13],[30,18],[24,19]);fill(shine,[22,18],[29,13],[35,12],[30,15],[25,18]);
 fill(lock,[24,25],[35,16],[42,13],[46,13],[42,18],[37,22],[40,17],[33,22]);fill(lock,[47,13],[53,16],[56,22],[53,20],[52,18]);
 if(goth||a.Fringe===1)fill(hair,[41,12],[52,16],[48,24],[39,32],[32,36],[36,29],[31,32],[38,22]);
 if(a.Fringe===2)fill(hair,[24,23],[48,19],[50,25],[45,28],[44,26],[37,29],[37,27],[29,30],[24,30]);
 if(a.Back===2||a.Back===3){fill(lock,[17,39],[21,43],[20,52],[24,60],[19,58],[17,63],[15,56]);fill(lock,[54,44],[58,40],[58,56],[62,65],[56,61],[53,65]);}
 if(view==='Back'){fill(hair,[19,22],[47,15],[55,22],[55,44],[49,52],[33,55],[22,50]);fill(lock,[28,21],[34,19],[28,33],[27,46],[24,40]);}
 }
 if(a.Tie===1||a.Tie===3){fill(hair,[17,17],[12,12],[14,6],[21,3],[28,6],[28,13],[23,18]);marks(shine,[16,8,4],[17,6,5]);}
 if(a.Accessory===2)marks('#e4bd64',[21,42,2,3],[22,46]);if(a.Accessory===3)fill('#b75664',[17,21],[23,14],[34,10],[43,11],[32,13],[24,16]);
 if(a.Accessory===1&&view!=='Back'){marks(ink,[25,31,13],[25,32,1,5],[26,37,10],[37,32,1,4],[38,32,7],[45,29,9],[45,30,1,5],[46,35,7]);}
 if(a.Accessory===4){
 fill('#282431',[7,24],[15,19],[17,10],[20,4],[27,2],[35,5],[48,2],[53,8],[54,17],[66,18],[73,22],[69,25],[56,24],[43,22],[24,22],[14,26],[5,27]);
 fill('#473947',[17,18],[21,6],[26,4],[35,8],[46,5],[51,10],[51,16],[36,17]);
 fill('#914f53',[16,16],[37,15],[53,13],[54,17],[36,19],[16,20]);marks('#d9af78',[45,14,4],[45,15,1,3],[48,14,1,3],[45,17,4]);
 fill('#65515b',[8,24],[20,20],[35,19],[52,18],[65,20],[49,19],[28,21],[12,25]);
 }
 if(a.Accessory===5){fill('#783d4c',[12,17],[16,8],[26,3],[42,3],[53,8],[55,13],[48,16],[21,20]);fill('#a95b61',[17,13],[22,7],[32,5],[40,6],[31,8],[23,13]);fill('#563441',[15,18],[52,12],[51,17],[20,22]);}

}
