// The suite and hallway use the same coordinates as the editable tree and seating.
function tourRoom(which=city){
 if(which===7)return forestCabin()
 if(which===1||which===6){
  count=0;idx=-2;F=0;cityInterior(which===6);builtIns(which);return rearPassage()
 }
 if(which<3)return originalSuite()
 if(which===4)return stoneCottage()
 // The coast has a flat plaster soffit. The aurora house has a glazed
 // ridge roof, with rafters that meet the side windows at the eaves.
 count=0;idx=-2;F=0
 const north=which===5,rail=north?[.25,.171,.117]:[.17,.16,.145],stone=[.78,.739,.65]
 box(0,-9,430,2400,18,3270,white,40)
 box(north?-110:20,3,north?117:0,north?1170:1610,6,north?992:1070,stone,12)
 const e=north?682:803,ridge=north?997:e
 for(let s of [-1,1]){
  const end=s*1090
  quad([0,ridge,-1010],[end,e,-1010],[end,0,-1010],[0,0,-1010],white,41)
  quad([end,e,-1010],[end,e,1260],[end,0,1260],[end,0,-1010],white,41)
  if(north){
   quad([0,ridge,-1010],[end,e,-1010],[end,e,1260],[0,ridge,1260],white,41)
   quad([0,ridge,1260],[end,e,1260],[end,622,1260],[0,622,1260],rail,17)
   for(let z=-995;z<1300;z+=441)tube([0,ridge-9,z],[s*1082,e-9,z],13,13,rail,17,8)
   for(let t of [.34,.68])box(end*t,ridge-(ridge-e)*t-5,125,10,10,2270,rail)
   tube([0,ridge-10,-981],[end,e-10,-981],18,18,rail,17,8)
  }
  for(let z=-991;z<1300;z+=north?441:724)box(s*1078,e/2,z,north?27:15,e,20,rail)
  for(let y of [16,e-13])box(s*1078,y,119,26,28,2270,rail)
  for(let z=-1340;z<1250;z+=256)box(s*1320,79,z,6,158,6,rail)
  box(s*1320,160,-35,10,8,2690,rail)
 }
 if(!north){
  box(0,e+19,152,2300,46,2360,stone)
  for(let x of [-972,972]){
   box(x,e-32,116,171,64,2260,stone)
   box(x,e-65,116,9,3,2234,[1,.81,.54],16)
  }
  for(let x of [-625,625])for(let z of [-765,282,951])tube([x,e-10,z],[x,e,z],19,19,[1,.85,.62],16,20)
  box(0,793,-992,2180,23,22,rail)
 }else{
  box(0,ridge-9,125,33,32,2260,rail)
  for(let x of [-755,-652,-553]){
   const h=460+78*sin(x)
   tube([x,h,-658],[x,ridge-18-Math.abs(x)*.289,-658],2,2,gold,4,8)
   tube([x,h-49,-658],[x,h+43,-658],26,21,[1,.746,.39],16,24)
   for(let y of [h-46,h+41])tube([x,y,-658],[x,y+6,-658],27,27,rail,17,24)
  }
 }
 for(let x of north?[-866,-433,0,433,866]:[-463,463]){
  let h=ridge-(ridge-e)*Math.abs(x)/1090
  box(x,h/2,-995,north?21:12,h,18,rail)
 }
 box(0,13,-994,2190,26,26,rail)
 for(let x=-1300;x<=1320;x+=260)box(x,79,-1340,6,158,6,rail)
 box(0,160,-1340,2650,8,10,rail)
 builtIns(which);rearPassage()
}
function rearPassage(){
 const wood=[.53,.33,.19],brass=[.74,.49,.23],ebony=[.115,.086,.063]
 function wall(x,z,X,Z,l,h,m){quad([x,h,z],[X,h,Z],[X,l,Z],[x,l,z],white,m)}
 for(let s of [-1,1]){
  wall(s*290,1260,s*1110,1260,0,809,43)
  box(686*s,390,1244,19,780,25,wood)
  box(302*s,400,1238,64,800,60,ebony)
  box(266*s,306,1200,12,612,19,brass,4)
  for(let y of [65,717])box(677*s,y,1225,795,14,19,brass,4)
  box(s*466,387,1208,17,187,19,brass,4)
  tube([s*466,351,1176],[s*466,438,1176],34,30,[1,.76,.43],16,24)
  wall(294*s,1260,294*s,1920,0,633,43)
  for(let z of [1340,1630,1890])box(s*279,300,z,21,603,12,brass,4)
 }
 wall(-301,1905,301,1905,0,623,44)
 box(0,611,1578,665,34,755,wood,10)
 box(0,591,1602,375,6,299,[1,.81,.55],16)
 box(0,707,1254,595,221,60,ebony)
 box(0,601,1192,541,13,20,brass,4)
 box(0,3,1510,522,5,788,white,45)
 for(let x of [-247,247])box(x,6,1510,8,2,784,brass,4)
 for(let j=1;j<count;j+=11)if(buffer[j]>626)buffer[j]+=1.28*(buffer[j]-626)
}
function foyerDoors(){
 const start=count
 for(let s of [-1,1]){
  let x=260*s*eye.door
  let a=s<0?-263:0,b=a+263
  const v=(X,y)=>vertex([X+x,y,1220],white,46,(X+263)/526,1-y/596)
  v(a,596);v(b,596);v(a,6);v(a,6);v(b,596);v(b,6)
  box(x+3*s,300,1218,6,591,8,[.78,.52,.23],4)
 }
 fitArchitecture(start,city)
}

// Pleated velvet and cord tiebacks modelled in front of the glazing.
function originalSuite(){
 count=0;idx=-2;F=0
 const wood=[.53,.33,.19],brass=[.74,.49,.23],ebony=[.115,.086,.063]
 originalDecor()
 function wall(x1,z1,x2,z2,y1,y2,m){
  quad([x1,y2,z1],[x2,y2,z2],[x2,y1,z2],[x1,y1,z1],white,m)
 }
 box(0,-9,430,2400,18,3270,white,40)
 box(-32,3,31,1350,6,1150,[.84,.72,.67],12)
 box(0,827,430,2400,42,3270,wood,40)
 wall(-1110,-1010,1110,-1010,0,795,41)
 wall(-1100,1276,-1100,-1010,0,795,41)
 for(let x=-1080;x<1110;x+=270)box(x,396,-996,14,792,20,ebony)
 for(let z=-995;z<1260;z+=281)box(-1087,396,z,20,792,15,ebony)
 for(let y of [20,646,781]){
  box(0,y,-991,2210,26,36,ebony);box(-1080,y,105,33,26,2230,ebony)
 }
 for(let v of [-990,-400,190,780,1210])box(0,778,v,2260,74,48,wood,10)
 for(let j=0;j<4;j++)wall(1090,-1010+j*574,1090,-436+j*574,0,807,j%2?13:43)
 for(let j=0;j<5;j++)box(1086,404,-1008+j*574,56,810,49,wood,10)
 // Deep window seat, brass skirting, broad stone chimney with animated embers.
 box(680,400,-852,736,800,307,white,11)
 wall(310,-689,1050,-689,0,800,42)
 box(680,17,-697,772,34,230,white,11)
 box(684,332,-696,774,20,90,wood,10)
 for(let s of [-1,1]){
  wall(s*290,1260,s*1110,1260,0,809,43)
  box(686*s,390,1244,19,780,25,wood)
  box(302*s,400,1238,64,800,60,ebony)
  box(266*s,306,1200,12,612,19,brass,4)
  for(let y of [65,717])box(677*s,y,1225,795,14,19,brass,4)
  box(s*466,387,1208,17,187,19,brass,4)
  tube([s*466,351,1176],[s*466,438,1176],34,30,[1,.76,.43],16,24)
  wall(294*s,1260,294*s,1920,0,633,43)
  for(let z of [1340,1630,1890])box(s*279,300,z,21,603,12,brass,4)
 }
 wall(-301,1905,301,1905,0,623,44)
 box(0,611,1578,665,34,755,wood,10)
 box(0,591,1602,375,6,299,[1,.81,.55],16)
 box(0,707,1254,595,221,60,ebony)
 box(0,601,1192,541,13,20,brass,4)
 box(0,3,1510,522,5,788,white,45)
 for(let x of [-247,247])box(x,6,1510,8,2,784,brass,4)
}
function originalDecor(){
 const metal=[.72,.46,.19],walnut=[.32,.19,.105]
 for(let [x,dir] of [[-1070,1],[304,-1]]){
  function fold(j,y){
   let t=j/80,phase=t*45+sin(y*.006+t)*.32
   let fan=74+106*Math.pow(Math.abs(y-264)/502,1.33)
   return [x+dir*(fan*t+4*sin(phase)),y,-906+13*cos(phase)+29*sin(3.14*t)+9*sin(y*.008)]
  }
  for(let j=0;j<80;j++){
   let t=(j+.5)/80
   for(let l=0;l<25;l++){
    let y=6+30*l,a=fold(j,y),b=fold(j+1,y),c=fold(j+1,y+30),d=fold(j,y+30)
    let light=.66+.33*sin(t*45+sin(y*.006+t)*.32)+.14*cos(t*91)
    quad(a,b,c,d,mul(t>.978||l===0?metal:[.36,.064,.056],light),47)
   }
   for(let h of [257,264,271]){
    let a=fold(j,h),b=fold(j+1,h);a[2]+=4;b[2]+=4
    tube(a,b,3,3,metal,4,5)
   }
  }
 }
 for(let s of [-1,1]){
  for(let h of [60,711,726])box(1055*s,h,96,15,9,2270,metal,4)
  for(let z of [-688,-88,512,1112]){
   box(s*1056,382,z,21,660,12,walnut,10)
   box(s*1044,382,z,5,660,4,metal,4)
  }
 }
 for(let h of [49,705,722])box(-402,h,-960,1379,7,8,metal,4)
 for(let x of [-807,-537,-267,3,273]){
  box(x,385,-983,3,665,4,metal,4)
  for(let y of [112,566])box(x,y,-979,13,9,7,metal,4)
 }
 for(let z of [-990,-400,190,780,1210]){
  box(0,740,z,2160,4,31,walnut,10)
  box(0,738,z,2160,2,4,metal,4)
 }
 for(let x of [-926,-535,0,535,926])box(x,786,100,23,38,2250,walnut,10)
 for(let j=0;j<3;j++){
  let x=-882+120*j,z=-666+34*j,y=440+92*(j%2)+27*j
  tube([x,y,z],[x,790,z],2,2,metal,4,6)
  tube([x,y-12,z],[x,y+8,z],12,9,metal,4,18)
  for(let h=0;h<12;h++){
   let t=Math.PI*h/12,b=Math.PI*(h+1)/12
   tube([x,y-48+41*cos(t),z],[x,y-48+41*cos(b),z],32*sin(t),32*sin(b),[1,.77,.46],48,24)
  }
 }
 for(let x of [355,398,941,997]){
  let h=47+(x%13)*4
  tube([x,343,-661],[x,343+h,-661],14,14,[.92,.68,.4],24,16)
  tube([x,343+h,-661],[x,362+h,-661],5,0,[1,.72,.31],16,8)
 }
}

// The cottage uses the same metre scale as the original rooms. Windows are
// openings through the masonry, with separate oak reveals and exterior panes.
function sideHearth(start){
 for(let i=start;i<count;i+=11){
  const u=buffer[i]
  buffer[i]=77-buffer[i+2]
  buffer[i+2]=u-496
 }
}
function stoneCottage(){
 count=0;idx=-2;F=0
 const oak=[.43,.245,.13],darkOak=[.23,.117,.058],plaster=[.63,.541,.405],iron=[.13,.105,.07]
 const beam=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,oak,10)
 box(0,-9,160,1800,18,1900,white,40)
 box(13,3,63,1160,6,936,[.91,.77,.66],12)
 box(0,777,160,1800,36,1900,[.45,.357,.27],17)
 for(let z=-665;z<1090;z+=378)beam(0,722,z,1760,72,52)
 for(let x of [-810,-202,415,810])beam(x,748,150,39,32,1860)
 // Low plaster eaves, oak knee braces and a deep return round the settle.
 for(let side of [-1,1]){
  const a=side*410,b=side*811
  quad([a,750,-711],[b,590,-711],[b,590,997],[a,750,997],plaster,17)
  beam(side*785,584,143,63,42,1710)
  for(let z=-665;z<975;z+=378){
   tube([side*777,473,z],[side*531,690,z],20,18,darkOak,10,8)
   tube([side*779,575,z],[side*404,732,z],19,21,oak,10,8)
   beam(side*776,305,z,34,566,36)
  }
 }
 // The pantry and side bookcase frame a recessed entrance.
 box(554,324,932,457,648,156,plaster,17)
 beam(333,316,850,44,632,63)
 beam(72,552,852,584,46,63)
 beam(-202,282,853,35,564,46)
 for(let y of [21,162,515])beam(553,y,843,431,25,26)
 for(let j=0;j<12;j++)box(367+j*34,89,850,32,132,21,[.28,.332,.229],10)
 for(let k of [-1,1]){
  let x=551+88*k
  box(x,355,844,146,194,19,darkOak,10)
  box(x,355,832,125,173,8,[.85,.76,.568],17)
  for(let j=-2;j<3;j++){
   let t=x+j*17
   tube([t,309,826],[t+7*k,394-j*j*6,826],2,1,[.29,.32,.16],0,6)
   for(let l=0;l<4;l++)tube([t+3*k,329+l*11,826],[t+(l%2?12:-11),340+l*11,826],4,.4,[.36,.42,.21],0,6)
  }
 }
 function casement(side,c,span){
  let start=count
  const l=c-span/2,r=c+span/2
  const fill=(a,b,y,t)=>box((a+b)/2,(y+t)/2,-752,b-a,t-y,72,plaster,17)
  fill(-880,l,0,763);fill(r,side?1055:880,0,763);fill(l,r,0,189);fill(l,r,548,763)
  quad([l,549,-781],[r,549,-781],[r,188,-781],[l,188,-781],white,41)
  for(let x of [l,r]){
   beam(x,368,-735,32,398,104)
   beam(x,373,-675,39,413,19)
  }
  for(let y of [189,548])beam(c,y,-731,span+56,30,125)
  beam(c,183,-673,span+94,22,109)
  beam(c,589,-698,span+152,38,54)
  for(let j=1;j<6;j++)box(l+j*span/6,368,-755,j%2?4:10,346,14,darkOak)
  for(let y of [307,434])box(c,y,-755,span,5,14,darkOak)
  // Deep honey limestone reveals, projecting sills and a pine swag.
  for(let y=214;y<570;y+=49)for(let x of [l-30,r+30])box(x,y,-696,57,47,62,[.60,.48,.32],17)
  box(c,168,-663,span+136,16,141,[.54,.402,.265],17)
  for(let j=0;j<=108;j++){
   let u=j/108,x=l-55+(span+110)*u,y=604-43*Math.abs(sin(TAU*u)),z=-595+5*sin(j*.6)
   for(let k=0;k<5;k++){
    let a=j*2.4+k*1.25,d=20+7*sin(j*13+k)
    tube([x,y,z],[x+23*cos(TAU*u),y+d*cos(a),z+d*sin(a)],7,.2,mul([.114,.21,.098],.84+.31*sin(a*5)),0,4)
   }
   if(j%6===0)tube([x,y-5,z+22],[x,y+3,z+22],4,3,amber,16,7)
   if(j%9===2)tube([x,y-4,z+19],[x,y+10,z+19],8,6,[.57,.038,.022],0,8)
  }
  for(let x of [l+47,r-49,r-85]){
   let h=x===r-49?65:43
   tube([x,194,-645],[x,194+h,-645],12,12,[.95,.78,.55],24,16)
   tube([x,194+h,-645],[x,210+h,-645],4,.3,amber,16,8)
  }
  for(let x of [l-65,r+65]){
   for(let j=0;j<24;j++){
    let u=j/24,v=u+1/24
    function pt(t,y){let wrap=Math.min(1,Math.abs(y-267)/291)
     return [x+Math.sign(c-x)*37*wrap*wrap+(t-.5)*(62+77*wrap),y,-631+(9+5*wrap)*sin(31*t)+6*wrap]}
    for(let y=18;y<593;y+=25)quad(pt(u,y),pt(v,y),pt(v,y+25),pt(u,y+25),mul([.31,.066,.051],.84+.28*sin(u*31)),47)
   }
   box(x,267,-613,76,9,10,gold,4)
  }
  if(side)for(let i=start;i<count;i+=11){let x=buffer[i];buffer[i]=buffer[i+2]-98;buffer[i+2]=-x+175}
 }
 casement(false,-315,594);casement(true,13,534)
 box(850,378,152,65,762,1810,plaster)
 box(0,378,1024,1760,762,55,plaster)
 for(let x of [-789,785]){
  beam(x,376,-636,73,757,78)
  for(let z of [-436,60,573,920])beam(x,375,z,42,750,45)
 }
 for(let y of [41,156]){
  beam(0,y,-703,1710,24,33)
  for(let x of [-788,790])beam(x,y,151,37,21,1698)
 }
 for(let z=-593;z<1001;z+=42)for(let x of [-793,796])box(x,94,z,16,105,39,darkOak,10)
 const hearthStart=count
 // Recessed brick firebox, lime plaster chimney and a carved oak surround.
 const coal=[.092,.085,.081],brick=[.524,.236,.128],cream=[.83,.723,.52]
 box(496,509,-631,597,400,210,[.84,.756,.612],17)
 box(496,158,-692,580,316,34,[.30,.223,.172],17)
 for(let row=0;row<12;row++){
  for(let i=0;i<8;i++){
   let x=306+i*52+row%2*26
   box(x,34+24*row,-666,49,21,22,mul(brick,.67+.24*sin(i*72+row*4)),17)
  }
  for(let d of [-1,1]){
   let x=496+d*232
   for(let j=0;j<4;j++)box(x,34+24*row,-634+59*j,61,22,57,mul(brick,.88+.24*sin(row*37+j)),17)
   box(x,34+24*row,-422,94,22,38,mul(brick,1+.29*sin(row*33)),17)
  }
 }
 box(496,17,-518,596,34,312,[.655,.561,.441],17)
 beam(496,302,-479,616,46,171)
 // Cast iron stove, raised feet, a flue with collars, inset door and latch.
 for(let d of [-1,1])for(let z of [-563,-455])tube([496+d*72,34,z],[496+d*62,69,z],8,12,coal,17,10)
 box(496,128,-519,174,146,132,coal,17)
 for(let y of [58,196])box(496,y,-517,186,9,146,[.175,.152,.136],17)
 tube([496,200,-537],[496,307,-537],24,24,coal,17,28)
 for(let y of [202,263])tube([496,y,-537],[496,y+8,-537],28,28,[.19,.174,.169],17,24)
 box(496,134,-446,156,109,14,[.214,.194,.172],17)
 quad([431,177,-438],[561,177,-438],[561,91,-438],[431,91,-438],white,15)
 for(let y of [95,101])tube([432,y,-436],[560,y,-436],2,2,coal,17,9)
 for(let j=-3;j<=3;j++)box(496+j*13,72,-446,6,8,15,[.03,.028,.026])
 tube([569,139,-439],[594,139,-423],4,4,gold,4,10)
 tube([594,139,-423],[594,111,-423],5,5,coal,17,10)
 // Small framed winter landscapes above the oak lintel.
 for(let [x,w,h] of [[287,81,111],[389,101,79],[505,108,140],[618,86,104],[711,80,121]]){
  box(x,350+h/2,-516,w,h,19,darkOak,10)
  box(x,350+h/2,-505,w-10,h-10,5,gold,4)
  box(x,350+h/2,-501,w-15,h-15,5,[.42,.395,.301],17)
  for(let j=-2;j<=2;j++){
   let u=x+j*(w-20)*.17
   tube([u,364,-496],[u,386+h*.4+10*sin(j+x),-496],w*.09,.4,[.106,.161,.11],0,8)
  }
 }
 for(let j=0;j<=128;j++){
  let t=j/128,x=205+582*t,y=331-32*Math.abs(sin(t*TAU)),z=-377+7*sin(j)
  for(let k=0;k<6;k++){
   let a=j*2.39+k*1.04
   tube([x,y,z],[x+28*cos(a),y+26*sin(a),z+19*cos(a*4)],8,.6,mul([.15,.254,.112],1+.34*sin(j+k)),0,5)
  }
  if(j%5===0)tube([x,y,z+18],[x,y+6,z+19],3,3,amber,16,8)
  if(j%9===1)tube([x,y-8,z+17],[x,y+4,z+18],6,6,[.57,.06,.03],0,9)
 }
 for(let x of [255,719]){
  const wool=[.52,.044,.024]
  tube([x,292,-368],[x-13,209,-364],19,16,wool,6,16)
  tube([x-13,212,-364],[x+17,201,-364],16,13,wool,6,16)
  tube([x,291,-368],[x-2,274,-367],23,22,cream,6,16)
 }
 for(let x of [250,289,679,701,741]){
  let h=49+23*sin(x)
  tube([x,325,-427],[x,325+h,-427],12,12,[.93,.74,.49],24,16)
  tube([x,325+h,-427],[x,341+h,-427],4,.3,amber,16,8)
 }
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
  let x=105+i*32+j*16,y=20+29*j
  tube([x,y,-576],[x,y,-424],16,15,darkOak,24,9)
  tube([x,y,-424],[x,y,-422],13,13,[.72,.479,.25],24,9)
 }
 // Rotate the complete inglenook onto the long internal wall.
 sideHearth(hearthStart)
 for(let z of [-287,91,469]){
  for(let j=0;j<29;j++){
   let u=-676+48*j,y=682-32*Math.abs(sin(j*Math.PI/7))
   tube([u,y,z],[u+48,682-32*Math.abs(sin((j+1)*Math.PI/7)),z],.78,.78,oak,10,5)
   tube([u,y-6,z],[u,y,z],3,3,amber,16,8)
  }
 }

 // Twin recessed oak book presses flanking the chimney breast.
 for(let mid of [-485,485]){
  quad([790,550,mid-171],[790,550,mid+171],[790,170,mid+171],[790,170,mid-171],white,43)
  for(let z of [mid-174,mid+174])beam(752,350,z,83,430,21)
  for(let y of [169,554])beam(751,y,mid,99,25,378)
  box(731,82,mid,131,164,364,[.275,.314,.187],10)
  for(let d of [-1,1]){
   box(661,86,mid+d*87,13,135,159,[.36,.402,.254],10)
   tube([650,115,mid+d*27],[639,115,mid+d*27],6,5,gold,4,10)
  }
 }
 // Cottage settle under the prints on the former chimney wall.
 beam(405,92,-626,475,19,140)
 for(let x of [199,608])beam(x,49,-624,30,88,113)
 for(let x of [295,513])box(x,115,-625,211,29,119,[.51,.185,.142],25)
 for(let x of [285,523]){
  box(x,373,-695,202,247,22,darkOak,10)
  box(x,373,-680,180,226,11,[.81,.706,.526],17)
  quad([x-84,477,-673],[x+84,477,-673],[x+84,269,-673],[x-84,269,-673],x<400?[.96,.84,.67]:[.671,.736,.68],46)
 }
 box(37,237,987,297,474,26,oak,10)
 for(let x of [-122,196])beam(x,246,954,31,492,66)
 beam(37,495,953,355,32,66)
 for(let x of [-26,101])for(let y of [120,349])box(x,y,966,111,195,14,darkOak,10)
 tube([140,216,955],[140,216,938],13,10,gold,4,18)
}
// Two city plans. Only the rear passage is shared with the lodge.
function cityInterior(library){
 const oak=[.49,.29,.18],bronze=[.69,.47,.23],ink=[.08,.095,.112],stone=[.55,.52,.45]
 const frame=library?oak:ink
 box(0,-9,430,2400,18,3270,white,40)
 box(0,801,430,2400,18,3270,library?oak:stone,17)
 box(-74,3,100,library?1190:1490,6,library?1000:924,library?[.47,.60,.58]:[.57,.57,.62],12)
 function pane(l,r,y,t){
  quad([l,t,-1010],[r,t,-1010],[r,y,-1010],[l,y,-1010],white,41)
  for(let x of [l,r])box(x,(t+y)/2,-994,library?21:10,t-y+12,24,frame)
  for(let h of [y,t])box((l+r)/2,h,-990,r-l,library?20:11,29,frame)
 }
 function shelves(cx,w){
  box(cx,398,-1037,w,791,53,[.16,.095,.062])
  box(cx,66,-963,w,132,110,oak,10)
  for(let x of [cx-w/2,cx,cx+w/2]){
   box(x,390,-945,19,778,102,oak,10)
   box(x,390,-892,4,737,3,bronze,4)
  }
  for(let j=0;j<8;j++){
   let y=133+80*j
   box(cx,y,-944,w,10,109,oak,10)
   box(cx,y-4,-888,w,2,3,bronze,4)
   if(j%3===0)box(cx,y+70,-926,w-20,2,8,[1,.64,.26],16)
   for(let x=cx-w/2+21;x<cx+w/2-15;x+=20){
    if(Math.abs(x-cx)<18)continue
    const b=sin(x*8+j*51),h=51+13*b
    const c=[[.38,.128,.08],[.12,.25,.195],[.195,.15,.13],[.155,.185,.24],[.53,.31,.14]][Math.floor((b+1)*2.49)]
    box(x,y+h/2+5,-952,18,h,60,c)
    for(let a of [10,h-3])box(x,y+a,-921,17,2,2,bronze,4)
   }
  }
  box(cx,768,-937,w+12,43,139,oak,10)
 }
 if(library){
  shelves(-896,408);shelves(686,828)
  box(-210,73,-1002,962,146,80,oak,10)
  box(-210,154,-963,992,16,110,oak,10)
  for(let x of [-690,-370,-50])pane(x,x+320,161,660)
  box(-210,722,-998,966,121,65,oak,10)
  for(let x of [-690,-370,-50,270]){
   box(x,416,-973,23,530,38,oak,10)
   box(x,419,-952,4,498,4,bronze,4)
  }
  for(let y of [567,629])box(-210,y,-974,956,9,12,oak,10)
  for(let x of [-590,158]){
   tube([x,170,-934],[x,273,-934],4,4,bronze,4)
   tube([x,244,-934],[x,308,-934],48,28,[.93,.68,.37],26,32)
   tube([x,163,-934],[x,175,-934],30,21,bronze,4,24)
  }
  for(let z=-972;z<1180;z+=238){
   box(-1080,400,z,46,816,241,[.126,.211,.18])
   box(-1052,392,z,16,756,14,oak,10)
   for(let y of [170,688])box(-1050,y,z,20,13,240,oak,10)
  }
  for(let z of [-928,-480,-32,416,864])box(0,768,z,2170,65,48,oak,10)
 }else{
  for(let x=-1100;x<1080;x+=550)pane(x,x+550,0,790)
  quad([-1100,790,1260],[-1100,790,-1010],[-1100,0,-1010],[-1100,0,1260],white,41)
  for(let z=-1000;z<=1220;z+=555)box(-1090,398,z,19,795,12,ink)
  for(let y of [20,731]){
   box(0,y,-974,2170,9,32,ink)
   box(-1076,y,75,35,9,2177,ink)
  }
  box(0,766,-850,2200,43,230,stone)
  box(0,742,-813,2140,6,12,[1,.77,.44],16)
  for(let x of [596,694,796]){
   const y=445+73*cos(x)
   tube([x,y,-678],[x,800,-678],1.7,1.7,bronze,4)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/12,b=a+Math.PI/12
    tube([x,y+42*cos(a),-678],[x,y+42*cos(b),-678],42*sin(a),42*sin(b),white,48,24)
   }
  }
  box(660,52,-908,739,88,114,[.20,.205,.22])
  box(660,101,-906,753,9,124,stone)
  for(let x of [401,575,750,924])box(x,55,-849,2,76,4,bronze,4)
 }
 for(let j=0;j<34;j++)box(1087,395,-984+66*j,30,796,66,library?oak:stone,17)
 for(let j=0;j<34;j++)box(1069,395,-984+66*j,10,796,library?10:3,library?oak:ink)
 for(let z of [-620,0,620])box(1058,375,z,4,294,7,[1,.69,.36],16)
}

// Architectural fittings sit outside the main paths. Their footprints are
// shared by the player and guest navigation in blockedByBuiltIn.
function builtIns(i){
 const oak=[.56,.33,.17],pale=[.75,.605,.43],metal=[.14,.117,.09],linen=[.84,.77,.62]
 if(i===1){
  // Open walnut screen divides the entrance from the lounge.
  for(let j=0;j<13;j++){
   const x=620+34*j
   box(x,390,643,13,780,29,oak,10)
   box(x-5,391,626,2,765,3,gold,4)
  }
  box(838,54,582,483,96,93,metal)
  box(838,105,582,501,9,103,pale,17)
  for(let j=0;j<3;j++)tube([726+j*55,109,580],[726+j*55,169+31*sin(j*4),580],17,11,j===1?gold:linen,17,28)
 }else if(i===3){
  // Marble breakfast counter along the sea-facing side, with two stools.
  box(-957,93,438,116,182,627,[.46,.36,.26],10)
  box(-933,190,438,202,17,674,[.85,.84,.76],17)
  for(let z of [273,560]){
   tube([-755,6,z],[-755,14,z],50,46,metal,17,32)
   tube([-755,14,z],[-755,122,z],7,7,gold,4,16)
   tube([-755,121,z],[-755,145,z],49,48,[.22,.39,.42],6,32)
   tube([-891,199,z],[-891,228,z],14,19,linen,17,24)
   tube([-891,228,z],[-891,229,z],15,15,[.09,.044,.02],17,24)
  }
 }else if(i===5){
  // Low birch storage and a quilted bench under the eaves.
  box(974,47,-346,172,88,950,pale,10)
  for(let z=-760;z<125;z+=146){
   box(876,47,z,15,68,138,oak,10)
   box(866,59,z,7,6,39,metal)
   box(958,104,z,183,26,143,[.32,.415,.45],6)
   box(1032,165,z,27,122,140,linen,6)
  }
 }else if(i===6){
  // Writer's desk and a pool of reading light along the panelled wall.
  box(-939,159,565,218,16,603,oak,10)
  for(let z of [331,792]){
   box(-947,79,z,155,148,108,[.36,.19,.112],10)
   for(let y of [37,84,131])box(-866,y,z,11,7,46,gold,4)
  }
  for(let j=0;j<6;j++)box(-933+6*sin(j*4),174+j*12,683,104,11,74,j%2?metal:[.44,.117,.078])
  tube([-938,166,386],[-938,293,386],5,5,gold,4,16)
  tube([-938,266,386],[-938,325,386],51,30,[.91,.69,.42],26,32)
 }
}
function blockedByBuiltIn(x,z,r=0){
 const [cx,cz]=readingCorners[city];if(D(x-cx,z-cz)<(city===4?82:99)+r)return true
 if((city===3||city===5)&&Math.abs(x-(city===3?507:-535))<(city===3?300:256)+r&&Math.abs(z+935)<57+r)return true
 const [sx,sz]=shellSizes[city];x/=sx;z/=sz;r/=Math.min(sx,sz)
 if(city===4)return (x>307-r&&z>818-r)||(x< -183+r&&z>803-r)||(x>457-r&&Math.abs(z)<275+r)||(x>634-r&&Math.abs(z)<666+r)||D(x-556,z+320)<75+r||(x>166-r&&z< -550+r)
 if(city===1)return x>588-r&&Math.abs(z-601)<76+r
 if(city===3)return x< -697+r&&Math.abs(z-438)<340+r
 if(city===5)return x>855-r&&Math.abs(z+346)<485+r
 if(city===7)return (x>260-r&&z< -655+r)||(x>575-r&&z>395-r)||(x< -877+r&&z>616-r)
 if(city===6)return x< -820+r&&Math.abs(z-565)<310+r
 return false
}

// Pottery, folded books and candlelight are geometry, visible in profile.
function ceramic(x,y,z,r,h,clay){
 let prev=0,width=.58
 for(const [t,w] of [[.08,.74],[.36,1],[.61,.91],[.86,.41],[.96,.41],[1,.5]]){
  tube([x,y+h*prev,z],[x,y+h*t,z],r*width,r*w,clay,17,20)
  prev=t;width=w
 }
 tube([x,y+h,z],[x,y+h+.3,z],r*.49,0,[.06,.043,.03],17,18)
}
function bookPile(x,y,z,n){
 for(let k=0;k<n;k++){
  let c=[[.15,.256,.21],[.393,.061,.043],[.136,.18,.216],[.51,.33,.164]][k%4]
  let X=x+6*sin(k*3.5),Y=y+k*12,Z=z+4*cos(k*1.7)
  for(let d of [1,11])box(X,Y+d,Z,72,2,46,c)
  box(X,Y+6,Z,68,9,43,[.86,.739,.537])
  box(X,Y+6,Z+22,71,10,4,c)
  for(let t of [-28,-25,25,28])box(X+t,Y+6,Z+24.2,1,9,1,gold,4)
 }
}
function votive(x,y,z,r,h){
 tube([x,y,z],[x,y+h,z],r,r,[.98,.76,.46],24,15)
 tube([x,y+h,z],[x,y+h+.5,z],r,0,[.96,.69,.36],16,15)
 tube([x,y+h,z],[x+2,y+h+13,z],3,.1,[1,.71,.25],16,9)
}
function decorateHome(i){
 const oak=[.51,.297,.16],ivory=[.86,.802,.662],blue=[.126,.24,.32],sage=[.316,.395,.272]
 if(i===4){
  cottageWinter()
  // Farmhouse dresser opposite the hearth with creamware and sage doors.
  box(-468,209,948,528,416,42,oak,10)
  box(-468,86,897,539,172,126,sage)
  for(let x of [-662,-533,-404,-275]){
   box(x,84,831,120,147,14,mul(sage,1.2))
   box(x,78,823,95,116,6,sage)
   tube([x,130,820],[x,130,808],6,5,gold,4,12)
  }
  for(let x of [-730,-206])box(x,312,922,18,255,90,sage)
  for(let y of [179,269,357,441]){
   box(-468,y,905,557,12,y===179?161:109,oak,10)
   box(-468,y-5,853,551,9,12,ivory)
  }
  for(let x=-664;x<=-251;x+=81){
   tube([x,314,918],[x,314,906],31,34,ivory,17,28)
   tube([x,314,906],[x,314,900],33,0,ivory,17,28)
   tube([x,314,903],[x,314,900],22,19,blue,17,28)
   ceramic(x,363,897,23,53,ivory)
  }
  for(let x of [-651,-589,-536])ceramic(x,185,875,24,61+15*sin(x),blue)
  bookPile(-348,185,873,4)
  const basketStart=count
  // Wicker log basket beside the fire.
  for(let h=6;h<84;h+=6)tube([176,h,-479],[176,h+6,-479],60+h*.19,62+h*.19,mul(oak,1+.18*sin(h)),10,28)
  for(let j=0;j<8;j++)tube([133+26*(j%4),80+22*(j>>2),-514],[142+26*(j%4),87+22*(j>>2),-430],14,13,oak,24,10)
  sideHearth(basketStart)
 }else if(i===1){
  bookPile(474,106,-899,5)
  for(let x of [663,750,819])ceramic(x,106,-901,37,91+34*sin(x),x===750?ivory:blue)
  // Fluted media wall with a recessed triptych of brass reliefs.
  for(let z of [-502,-173,156]){
   box(1045,408,z,28,417,283,gold,4)
   box(1029,408,z,9,404,271,blue)
   for(let j=0;j<7;j++){
    let r=37+j*11
    tube([1022,411+48*sin(z),z],[1021,411+48*sin(z),z],r,r+3,gold,4,48)
   }
  }
 }else if(i===3){
  ceramic(-914,199,423,34,94,ivory)
  for(let j=0;j<11;j++){
   let t=j*2.4,x=-915+64*sin(t),z=429+55*cos(t),y=365+33*cos(t)
   tube([-914,279,423],[x,y,z],2,1,sage,17,6)
   for(let k=0;k<8;k++)tube([x,y+k*5,z],[x+14*sin(t+k),y+k*5+21,z+9*cos(k)],5,.4,[.811,.659,.423],17,6)
  }
  // Suspended linen shades above the bar.
  for(let z of [242,451,660]){
   tube([-876,438,z],[-876,791,z],2,2,gold,4,9)
   tube([-876,426,z],[-876,485,z],63,21,ivory,26,36)
   tube([-876,425,z],[-876,426,z],59,1,[1,.77,.45],16,32)
  }
 }else if(i===5){
  // Round birch cushions along the glazed reading nook.
  for(let z of [-642,-338,-52]){
   tube([982,168,z],[933,168,z],49,44,z===-338?sage:ivory,6,24)
   tube([933,168,z],[921,168,z],44,0,z===-338?sage:ivory,6,24)
  }
  for(let z of [-671,-437,-203]){
   tube([681,642,z],[681,809,z],1,1,gold,4,7)
   for(let j=0;j<7;j++){
    let t=j*Math.PI/7
    tube([681,604+42*cos(t),z],[681,604+42*cos(t+Math.PI/7),z],42*sin(t),42*sin(t+Math.PI/7),ivory,26,24)
   }
  }
 }else if(i===6){
  bookPile(-336,162,-953,4)
  bookPile(-79,162,-953,3)
  for(let z of [-725,-119,487]){
   box(-1035,425,z,24,270,191,gold,4)
   box(-1020,425,z,10,255,177,[.19,.081,.043])
   for(let j=0;j<14;j++){
    const a=j*TAU/14
    tube([-1010,425,z],[-1010,425+89*cos(a),z+68*sin(a)],5,.8,gold,4,6)
   }
  }
 }
}

// Small still lifes live on the sill and hearth and leave the walking lanes free.
function cottageWinter(){
 const wax=[.96,.846,.659],fir=[.103,.223,.092],berry=[.69,.044,.033],sage=[.254,.332,.235]
 // A green front door with a brass letter slot, a holly wreath and velvet tails.
 for(let i=-4;i<=4;i++)box(37+32*i,238,955,31,466,14,sage,17)
 box(37,178,945,113,29,8,gold,4)
 box(37,180,940,89,8,4,[.088,.062,.044])
 function holly(x,y,z,t){
  const u=19*cos(t),v=19*sin(t),p=[x,y,z],q=[x+u*2,y+v*2,z-6]
  for(let s of [-1,1])quad(p,[x+u-v*.48*s,y+v+u*.48*s,z-5],q,[x+u,y+v,z-9],mul(fir,1+s*.21+.22*cos(t*5)))
 }
 for(let j=0;j<104;j++){
  const t=j*TAU/104,x=37+82*cos(t),y=321+82*sin(t)
  tube([x,y,931],[37+82*cos(t+.065),321+82*sin(t+.065),931],16,16,fir,0,6)
  holly(x,y,921,t+sin(j)*1.4);holly(x,y,919,t+2.5)
  if(j%5===0)tube([x,y,915],[x+1,y+3,907],5,4,berry,0,8)
 }
 for(let s of [-1,1]){
  tube([37,242,901],[37+s*39,253,904],7,22,berry,6,16)
  quad([37,244,901],[37+s*14,239,902],[37+s*37,187,901],[37+s*17,196,896],berry,6)
 }
 // Curved leaves of an open book, glazed tea mug and a small winter bouquet.
 box(-324,192,-655,225,6,88,[.425,.27,.145],10)
 for(let s of [-1,1]){
  const page=(i,z)=>[-303+s*49*i,200+8*sin(i*2.66)+i*3,z]
  for(let j=0;j<9;j++)quad(page(j/9,-682),page(j/9,-618),page((j+1)/9,-618),page((j+1)/9,-682),wax)
  for(let j=0;j<11;j++){
   let z=-674+j*4.6
   for(let k=1;k<7;k++)tube(page(k/9,z),page((k+1)/9,z),.56,.56,[.29,.15,.07],0,4)
  }
 }
 tube([-388,195,-649],[-388,230,-649],15,19,sage,17,22)
 tube([-388,230,-649],[-388,231,-649],16,16,[.155,.068,.026],17,22)
 for(let j=0;j<12;j++){
  const p=t=>[-404-12*sin(t),214+11*cos(t),-649]
  tube(p(j*Math.PI/12),p((j+1)*Math.PI/12),2,2,sage,17,6)
 }
 ceramic(-202,194,-653,20,48,[.52,.227,.074])
 for(let j=0;j<7;j++){
  let t=j*2.4,x=-202+28*cos(t),y=271+18*sin(3*t),z=-653+24*sin(t)
  tube([-202,231,-653],[x,y,z],1.4,.7,fir,0,6)
  for(let k=0;k<6;k++)tube([x,y,z],[x+9*cos(k*1.05),y+8,z+9*sin(k*1.05)],2,5,wax,6,7)
 }
 // Fluted reading lamp on a ceramic foot.
 ceramic(-469,194,-664,24,66,sage)
 tube([-469,249,-664],[-469,279,-664],4,4,gold,4,12)
 tube([-469,273,-664],[-469,325,-664],44,31,wax,26,36)
 for(let j=0;j<28;j++){
  const t=j*TAU/28
  tube([-469+44*cos(t),273,-664+44*sin(t)],[-469+31*cos(t),325,-664+31*sin(t)],.8,.6,[.78,.59,.34],0,5)
 }
 const first=count
 for(let x of [346,629,658]){
  votive(x,34,-411,11,38+16*cos(x))
  votive(x-14,34,-440,8,63+16*sin(x))
 }
 for(let j=0;j<20;j++){
  let x=230+28*j,y=316-32*Math.abs(sin(j*TAU/19))
  tube([x,y,-383],[x,y,-359],7,6,fir,0,6)
  for(let k=0;k<(j%5?3:8);k++){
   holly(x+6*sin(k),y-10*k,-360,-1.55+1.04*cos(k*3+j))
  }
  if(j%3===0)tube([x,y-5,-347],[x,y+2,-344],5,4,amber,16,8)
 }
 sideHearth(first)
}

// Timber frame. In local coordinates the roof ridge is at 1040 and
// each glazed panel ends on the underside of its actual rafter.
function forestCabin(){
 count=0;idx=-2;F=0
 const oak=[.79,.737,.657],char=[.225,.163,.126],pine=[1,.94,.856],iron=[.112,.097,.089]
 const timber=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,43)
 box(0,-11,85,2220,22,2220,white,40)
 box(-95,3,81,1310,6,1280,white,46)
 for(let s of [-1,1]){
  let X=s*1090
  quad([0,1040,-1010],[X,637,-1010],[X,0,-1010],[0,0,-1010],white,41)
  quad([0,1040,1170],[X,637,1170],[X,0,1170],[0,0,1170],oak,43)
  for(let j=0;j<18;j++){
   const pt=(k,z)=>[X*k/18,1040-403*k/18,z]
   quad(pt(j,-1012),pt(j+1,-1012),pt(j+1,1171),pt(j,1171),mul(pine,.87+.086*sin(j*6.8)),43)
   tube(pt(j,-1012),pt(j,1171),1.6,1.6,char,17,5)
  }
  for(let z of [-984,-564,-144,276,696,1116]){
   tube([0,1012,z],[X,609,z],39,39,oak,43,8)
   timber(X*.966,294,z,47,588,47)
   tube([X*.96,445,z],[X*.69,727,z],21,21,oak,43,8)
  }
 }
 timber(0,1001,80,63,85,2180)
 quad([-1090,636,-1010],[-1090,636,387],[-1090,0,387],[-1090,0,-1010],white,41)
 for(let x of [-1060,-639,-182,282,730,1060]){
  let h=1035-Math.abs(x)*.37
  timber(x,h/2,-982,35,h,54)
 }
 timber(0,632,-973,2170,36,57)
 timber(-1090,66,-302,57,132,1395)
 timber(-368,47,-979,1420,94,62)
 for(let j=0;j<14;j++){
  const y=j*46+23
  timber(1091,y,82,46,45,2191,mul(oak,.88+.12*sin(j*7)))
  timber(-1091,y,780,46,45,785,mul(oak,.87+.09*cos(j*7)))
 }
 timber(-1074,324,387,54,650,47)
 for(let j=0;j<16;j++)timber(-173+j*22,223,1143,21,446,29,char)
 for(let x of [-190,177])timber(x,235,1112,23,477,48)
 timber(0,469,1112,398,29,44)
 // Hand-laid masonry. Tapered courses and irregular chamfered edges.
 function stone(x,y,z,w,h,d,seed){
  let c=mul([.85,.79,.744],.78+.21*sin(seed*71))
  function edge(j,k){
   let a=j*TAU/12,soft=q=>Math.sign(q)*Math.pow(Math.abs(q),.38)
   return [x+(w*.5-k*5)*soft(cos(a)),y+(h*.5-k*5)*soft(sin(a))+1.65*cos(seed+j),z+d*k*.5+sin(j*4+seed)*3]
  }
  for(let i=0;i<12;i++){
   quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),mul(c,.71+.21*sin(i*.52)),44)
   for(let q of [edge(i,1),edge(i+1,1),[x,y,z+d*.5+3]])vertex(q,c,44)
  }
 }
 timber(680,310,-976,806,620,47,char)
 box(674,169,-908,730,342,124,[.103,.076,.058])
 for(let x of [379,965])box(x,160,-885,172,320,212,white,44)
 box(672,436,-885,758,289,212,white,44)
 // Sloping stonework meets the timber roof with a recessed lintel.
 quad([293,925,-779],[1051,651,-779],[1051,580,-779],[293,580,-779],white,44)
 quad([293,925,-986],[293,925,-779],[293,580,-779],[293,580,-986],white,44)
 for(let x of [465,879])box(x,176,-796,15,223,48,[.66,.59,.52],44)
 for(let j=0;j<8;j++)stone(341+j*95,29,-767,94,54,174,j)
 box(669,58,-777,767,24,224,[.834,.817,.778],44)
 timber(670,324,-737,817,49,136,pine)
 quad([465,292,-838],[875,292,-838],[875,69,-838],[465,69,-838],white,15)
 for(let j=0;j<3;j++)tube([513,74+4*j,-755-j*10],[819,79+7*sin(j),-815+j*10],7,6,char,43,11)
 for(let k=0;k<8;k++)tube([510+k*45,67,-706],[510+k*45,127,-706],3,3,iron,17,9)
 for(let y of [83,111])tube([510,y,-706],[825,y,-706],3,3,iron,17,10)
 for(let x of [332,375,420,915,949])votive(x,349,-716,13,34+18*sin(x))
 for(let j=0;j<85;j++){
  const x=291+j*9,y=364+18*cos(j*.22)
  for(let k=0;k<5;k++)tube([x,y,-661],[x+36*cos(k+j),y+27*sin(j*3+k),-645+12*cos(k) ],7,.3,[.115,.189,.114],0,6)
  if(j%6===0)tube([x,y,-633],[x,y+5,-632],3,3,amber,16,10)
 }
 // Window pendant and a low reading nook with layered linen.
 tube([-692,727,-498],[-692,488,-498],2,2,iron,0,8)
 tube([-692,486,-498],[-692,422,-498],29,94,iron,17,44)
 tube([-692,421,-498],[-692,424,-498],91,0,amber,26,44)
 for(let x of [-479,479]){
  tube([x,398,1126],[x,398,1043],8,8,iron,17,12)
  tube([x,350,1043],[x,438,1043],38,26,[1,.76,.49],26,36)
 }
 timber(839,55,789,438,110,627)
 for(let k=0;k<46;k++)for(let j=0;j<50;j++){
  const pt=(a,b)=>{
   let u=a/46,v=b/50,h=150+9*sin(23*u+4*v)+6*sin(39*v+5*u)+3*cos(69*u+29*v)+62*Math.exp(-((v-.88)**2)/.007)
   return [609+441*u,h-51*(Math.pow(2*u-1,14)+Math.pow(2*v-1,18)),463+621*v]
  }
  quad(pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),j<16?[.81,.665,.539]:[.99,.978,.964],45)
 }
 timber(-1004,82,860,160,164,448)
 bookPile(-1006,164,812,5)
 ceramic(-1004,164,982,43,119,[.656,.477,.317])
 for(let i=0;i<11;i++)votive(-980+17*cos(i),164,669+13*i,9,29+13*sin(i))
}

// Small room-specific arrangements, built with the static architecture.
function windowFurniture(i){
 const sea=i===3,north=i===5
 if(!sea&&!north)return
 const wood=sea?[.49,.263,.142]:[.78,.588,.38],white=[.86,.804,.69],ever=[.105,.208,.144]
 const x=sea?507:-535,z=-935
 const width=sea?592:504
 for(const side of [-1,1])for(const d of [-36,36])
  tube([x+side*(width/2-30),2,z+d],[x+side*(width/2-38),45,z+d],5,7,wood,10,12)
 box(x,76,z,width,79,106,wood,10)
 box(x,116,z,width+8,7,112,sea?white:wood,sea?17:10)
 if(sea){
  // Fluted teak sideboard with a stone top and recessed brass handles.
  for(let j=0;j<96;j++){
   let X=x-width/2+3+j*width/96
   tube([X,39,z+52],[X,111,z+52],2.6,2.6,mul(wood,.94+.075*sin(j*14)),10,7)
  }
  for(let j of [-1,0,1])box(x+j*185,83,z+59,39,3,5,gold,4)
  ceramic(x-173,120,z,39,84,[.24,.395,.413])
  for(let j=0;j<13;j++){
   const theta=2.4*j,h=137+78*sin(j*11),len=46+61*(.5+.5*sin(16*j))
   function leaf(t,edge){
    const r=len*t,spread=edge*14*sin(Math.PI*t)
    return [x-173+r*sin(theta)+spread*cos(theta),198+h*(t*1.8-.93*t*t)-Math.abs(spread)*.45,z+r*cos(theta)-spread*sin(theta)]
   }
   for(let k=0;k<9;k++)for(let s of [-1,1]){
    const a=k/9,b=(k+1)/9
    quad(leaf(a,0),leaf(a,s),leaf(b,s),leaf(b,0),mul(ever,1.17+.24*s+.19*sin(j)),17)
   }
  }
  bookPile(x-12,120,z,3)
  votive(x+57,120,z+5,13,42);votive(x+92,120,z,15,29)
  ceramic(x+196,120,z,45,97,[.81,.722,.58])
  tube([x+196,216,z],[x+196,248,z],4,4,gold,4,12)
  tube([x+196,238,z],[x+196,309,z],65,43,white,26,48)
  for(let j=0;j<48;j++){
   const a=j*TAU/48
   tube([x+196+65*cos(a),238,z+65*sin(a)],[x+196+43*cos(a),309,z+43*sin(a)],.85,.6,wood,17,5)
  }
 }else{
  box(x,75,z+54,width-12,69,2,[.136,.09,.062])
  for(let j=0;j<27;j++){
   let X=x-222+j*17
   box(X,74,z+42,14,46+19*cos(j*9),66,[ever,wood,[.37,.12,.095],white][j%4])
   box(X,65,z+76,12,2,2,gold,4)
  }
  for(let j=0;j<3;j++){
   let X=x-152+j*82
   const tall=145+j*44
   tube([X,120,z],[X,149,z],5,5,wood,10,9)
   for(let l=0;l<4;l++){
    const y=140+l*tall*.186
    tube([X,y,z],[X,y+tall*.44,z],52-l*7,1,mul(ever,.93+.12*l),17,18)
    for(let k=0;k<10;k++){
     const t=k*2.4+l*1.4,r=48-l*7
     const p=[X+r*sin(t),y+5,z+r*cos(t)]
     tube(p,sum(p,[0,4,0]),2.35,1.2,amber,16,7)
    }
   }
  }
  for(let j of [0,1,2])votive(x+82+j*51,120,z+11*cos(j*3),18,[46,83,61][j])
 }
 // Folded linen on the two outer window returns, clear through the centre.
 for(let s of [-1,1]){
  const Y=sea?782:672
  for(let k=0;k<72;k++){
   function edge(j,t){
    const f=j/72
    return [s*(1062-f*(sea?161:138)*(1-.34*sin(t*Math.PI))),8+t*(Y-8),-916+17*cos(f*46+t*.7)+9*sin(t*5+f)]
   }
   for(let row=0;row<9;row++){
    const t=row/9,u=(row+1)/9
    quad(edge(k,t),edge(k+1,t),edge(k+1,u),edge(k,u),mul(sea?white:[.212,.303,.323],.72+.20*sin(k*.64)),47)
   }
  }
 }
}

// A reading table at the edge of the entry view, leaving the centre aisle open.
const readingCorners=[[236,466],[-186,419],[236,466],[-403,439],[349,421],[220,443],[-227,364],[213,398]]
function readingCorner(i){
 const [x,z]=readingCorners[i],modern=[1,3,6].includes(i)
 const wood=modern?[.205,.132,.094]:[.428,.239,.137],clay=[[.19,.255,.187],[.14,.152,.164],[.28,.122,.065],[.684,.578,.448]][i%4]
 const r=i===4?82:99
 for(let j=0;j<3;j++){
  const dx=sin(j*TAU/3),dz=cos(j*TAU/3)
  tube([x+r*.77*dx,3,z+r*.77*dz],[x+r*.58*dx,107,z+r*.58*dz],4,8,wood,10,12)
 }
 for(const [y,h,a,b,c,m] of [[30,6,.76,.76,wood,10],[101,5,.88,1,wood,10],[106,3,1,1,gold,4],[109,7,1,.98,wood,10],[116,.3,.98,0,wood,10]])
  tube([x,y,z],[x,y+h,z],r*a,r*b,c,m,48)
 bookPile(x,36,z,3)
 const side=Math.sign(x),X=x+side*5,Z=z-40
 ceramic(X,116,Z,29,76,clay)
 for(let k=0;k<8;k++){
  const a=2.4*k,dx=sin(a)*56,dz=cos(a)*43,h=73+36*sin(7*k)
  tube([X,187,Z],[X+dx,187+h,Z+dz],1.3,.6,[.233,.174,.077],10,6)
  for(let j=1;j<8;j++){
   const t=j/8,u=X+t*dx,v=Z+t*dz,b=a+j*2.38,y=187+h*t
   const leaf=mul([.174,.246,.139],.88+.25*sin(j*k))
   tube([u,y,v],[u+15*sin(b),y+11,v+15*cos(b)],1,5,leaf,17,6)
   tube([u+15*sin(b),y+11,v+15*cos(b)],[u+23*sin(b),y+16,v+23*cos(b)],5,0,leaf,17,6)
   if(!modern&&j===7)tube([u,y,v],[u+2,y+8,v],5,3,[.54,.047,.034],17,9)
  }
 }
 bookPile(x-side*34,116,z+23,2)
 votive(x-side*32,140,z+24,14,27)
 votive(x+side*17,116,z+43,17,41)
}

// Window still lifes are shallow, behind the walkable edge of the room.
function winterHome(i){
 hearthWood(i)
 const hearth=[0,2,4,7].includes(i),pine=[.093,.174,.102],wood=[.395,.211,.123],wine=[.447,.051,.051]
 const porcelain=[.86,.78,.616],metal=[.55,.371,.167]
 const start=i===4?-719:i===6?-639:-984,end=[223,985,223,946,278,960,218,230][i]
 const y=[668,700,668,744,563,687,685,604][i],z=i===4?-618:-926
 function spray(x,h,d,t,w){
  const point=(a,b,c)=>[x+cos(t)*a-sin(t)*b,h+sin(t)*a+cos(t)*b,d+c]
  tube(point(0,0,0),point(w,0,0),1.8,.7,wood,17,5)
  for(let n=0;n<14;n++){
   const a=n/14*w,k=1-n/20,v=(n%2?1:-1)*k
   const p=point(a,0,0),q=point(a+19*k,12*v,4*sin(n)),r=point(a+17*k,5*v,9*k)
   const tint=mul(pine,1+.36*cos(x*3+n))
   quad(p,q,point(a+32*k,18*v,5),r,tint,17)
  }
 }
 const spans=end-start>1400?3:2
 for(let j=0;j<spans;j++){
  const width=(end-start)/spans
  const point=t=>[start+(j+t)*width,y-4*t*(1-t)*(hearth?61:100),z+7*sin(t*6.28)]
  for(let k=0;k<36;k++){
   let t=k/36,[x,h,d]=point(t)
   tube([x,h,d],point(t+1/36),hearth?8:1.6,hearth?8:1.6,pine,17,5)
   if(hearth){
    for(let side of [-1,1])spray(x,h,d+6,side*(.4+.55*sin(k*33))+(k<18?0:Math.PI),27+9*sin(k))
    if(k%5===1)for(let l=0;l<3;l++)tube([x+l*5,h+5*sin(l),d+12],[x+l*5,h+5*sin(l)+6,d+14],4,3,wine,17,7)
   }
   if(k%2===0){
    let v=h+(hearth?8*sin(k*33):-7)
    tube([x,v,d+16],[x+1,v+5,d+16],2.7,1.8,[1,.88,.56],16,8)
   }
   if(k%12===6){
    const drop=hearth?33:88+48*cos(k+j)
    tube([x,h,d],[x,h-drop,d],.9,.8,metal,4,5)
    for(let n=0;n<8;n++){
     const p=a=>[x,h-drop+16*cos(a),d]
     tube(p(n*.3927),p((n+1)*.3927),15*sin(n*.3927),15*sin((n+1)*.3927),hearth&&k===18?wine:gold,4,16)
    }
   }
  }
 }
 if(i===4)return
 const cx=[-391,-340,-391,-491,0,432,-230,-363][i],Z=-962,H=i===6?162:i===7?95:108
 if(i!==6&&i!==7){
  box(cx,50,Z,835,98,66,mul(wood,.78),10)
  for(let n=0;n<7;n++){
   let X=cx-354+n*118
   box(X,50,Z+36,114,86,9,wood,10)
   box(X,50,Z+41,99,72,3,mul(wood,.8),10)
   tube([X,67,Z+42],[X,67,Z+51],4,5,metal,4,9)
  }
  box(cx,103,Z,854,10,94,wood,10)
 }
 const X=[-519,-155,-519,-200,0,180,-504,-507][i]
 if(i!==6){
  ceramic(X,H,Z,32,92,hearth?[.213,.314,.193]:[.537,.334,.214])
  tube([X,H+90,Z],[X,H+168,Z],4,3,gold,4,12)
  for(let n=0;n<72;n++){
   const pt=(j,v)=>[X+(70-v*29+j%2*4)*cos(j*TAU/72),H+138+v*76,Z+(70-v*29+j%2*4)*sin(j*TAU/72)]
   quad(pt(n,0),pt(n+1,0),pt(n+1,1),pt(n,1),mul([1,.732,.396],n%2?.89:1.08),26)
  }
  for(let h of [138,212])tube([X,H+h,Z],[X,H+h+3,Z],h===138?73:44,h===138?73:44,metal,4,48)
 }
 bookPile(cx-80,H,Z,3)
 ceramic(cx-80,H+36,Z,18,34,porcelain)
 for(let k=0;k<3;k++)votive(cx+31+31*k,H,Z+6*sin(k),11,35+21*sin(k*4))
 if(i!==6){
  const u=cx+(i===1||i===3?-321:293)
  ceramic(u,H,Z,31,84,porcelain)
  for(let n=0;n<10;n++){
   let t=1+n*.13
   spray(u,H+70,Z+n,t,76+38*cos(n*7))
  }
 }
}

function hearthWood(i){
 if(![0,2,7].includes(i))return
 const x=i===7?807:930,z=i===7?-885:-633
 const base=i===7?5:34,brass=[.55,.33,.11]
 for(let k=0;k<14;k++){
  let r=65+k*.93,h=base+k*6
  tube([x,h,z],[x,h+6,z],r,r+2,mul([.53,.305,.141],.8+.2*cos(k*3)),10,28)
 }
 for(let j=0;j<25;j++){
  let t=j*TAU/25
  tube([x+66*sin(t),base,z+66*cos(t)],[x+79*sin(t),base+83,z+79*cos(t)],2,2,brass,17,5)
 }
 for(let k=0;k<7;k++){
  let u=x+(k<4?k-1.5:k-5)*34,v=base+(k<4?96:125)+3*cos(k*2)
  const end=z+57+12*sin(k)
  tube([u,v,z-56],[u,v,end],17,18,[.23,.14,.077],10,14)
  for(let j=0;j<6;j++)tube([u,v,end+j*.1],[u,v,end+(j+1)*.1],17-j*2.8,14.2-j*2.8,mul([.73,.49,.27],.85+.1*sin(j*3)),17,14)
 }
}
