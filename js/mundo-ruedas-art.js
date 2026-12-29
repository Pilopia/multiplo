// Mundo Ruedas' illustrations are scene content only. The app supplies the frame.
const INK = '#233452';
const svgNS = 'http://www.w3.org/2000/svg';
const rect = (x,y,w,h,fill,r=5) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
const circle = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const path = (d,fill='none') => '<path d="'+d+'" fill="'+fill+'"/>';
const group = (x,y,inside,s=1) => '<g transform="translate('+x+' '+y+') scale('+s+')">'+inside+'</g>';
const line = (x,y,a,b) => path('M'+x+' '+y+'L'+a+' '+b);
const bone = (x,y,angle=0,size=1,fill='#fff1cd') => group(x,y,'<g transform="rotate('+angle+')">'+path('M-13-3C-20-12-26-1-21 2C-26 9-17 13-13 5L13 5C18 13 26 8 21 2C26-4 19-13 13-3Z',fill)+'</g>',size);
const wheel = (x,y,r=19) => circle(x,y,r,'#4e5870')+circle(x,y,r*.65,'#def1ff')+circle(x,y,r*.18,'#f6c65b');
const progress = (active, filled, empty = '') => '<g data-placement="'+(active?'placed':'empty')+'">'+(active?filled:empty)+'</g>';
const slot = (x,y,r=11) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#eef1f8" stroke-dasharray="3 4" opacity=".7"/>';
const tire = (x,y,r,active) => progress(active,wheel(x,y,r),slot(x,y,r));
const person = (x,y,s=1) => group(x,y,circle(0,-22,11,'#ffc486')+path('M-9-15Q0-9 9-15L13 13H-13Z','#7cb4ff')+path('M-12 11L-18 28H-9L0 19L9 28H18L12 11','#395480'),s);
const bike = (x,y,s=1,n=2) => group(x,y,tire(-43,0,22,n>0)+tire(43,0,22,n>1)+path('M-43 0L-16-35L14 0H-43L-24-28M14 0L31-34L43 0M-25-35H-9M31-34L29-46H44','#f77169')+circle(14,0,4,'#fff7e0'),s);
const uni = (x,y,s=1,n=1) => group(x,y,tire(0,0,21,n>0)+path('M-9-28H9M0-27V-3M-8 6H8')+person(0,-55,.83),s);
const colors = ['#ef786c','#ffd477','#78d3b1','#86bbfb','#bca9ff'];
const trays = (ready) => group(0,0,rect(24,128,312,13,'#ad7549')+rect(43,75,127,52,'#ffca87')+rect(190,75,127,52,'#ffca87')+Array.from({length:8},(_,i)=>progress(ready(Math.floor(i/4),i%4,4),group(61+(i%4)*29+(i>3?147:0),93,glyph('bread',colors[1]),.55),slot(61+(i%4)*29+(i>3?147:0),93,7))).join('')+path('M28 59H332L312 25H48Z','#f48e75')+path('M52 58L68 25M112 58L121 25M173 58V25M235 58L225 25M298 58L281 25'));
const plant = (x,y,s=1) => group(x,y,path('M0 13V-9M0 1Q-17-2-13-14Q0-16 0 0Q15-19 20-11Q20 1 0 3','#78cd92'),s);
const school = (ready) => rect(43,37,274,89,'#86c0aa')+path('M58 52H302M58 66H302M58 80H302')+rect(25,118,310,19,'#b8835f')+rect(54,84,120,37,'#ffc67b')+rect(186,84,120,37,'#bda9f3')+Array.from({length:14},(_,i)=>{const x=65+(i%7)*16+Math.floor(i/7)*132;return progress(ready(Math.floor(i/7),i%7,7),group(x,101,glyph('pencil',colors[i%5]),.62),line(x-2,111,x+3,91));}).join('');
const train = (ready) => path('M18 134H342M18 146H342M25 146L42 134M92 146L109 134M159 146L176 134M226 146L243 134M293 146L310 134')+[34,190].map((x,i)=>group(x,63,rect(0,0,135,52,i?'#aeb9fd':'#8bcfbd')+rect(13,10,27,18,'#f2fdff')+rect(53,10,27,18,'#f2fdff')+rect(94,10,27,18,'#f2fdff')+[24,67,111].map((v,j)=>tire(v,-3,8,ready(i,j,6))+tire(v,55,9,ready(i,j+3,6))).join(''))).join('')+line(169,106,190,106);
const truck = (ready) => rect(31,31,211,79,'#97bcf6')+rect(39,38,193,57,'#cce5fe')+Array.from({length:18},(_,i)=>tire(53+(i%9)*20,53+Math.floor(i/9)*26,7,ready(Math.floor(i/9),i%9,9))).join('')+path('M241 110V73H298L330 95V111Z','#f89970')+path('M256 79H291L308 94H256Z','#effafe')+rect(16,111,327,13,'#657490');
const theater = (ready) => path('M25 29H335V44H25Z','#b875bb')+path('M29 41H84Q84 84 44 105L56 144H29Z','#d37aa9')+path('M331 41H276Q276 84 316 105L304 144H331Z','#d37aa9')+rect(91,49,77,76,'#475779')+rect(192,49,77,76,'#475779')+Array.from({length:16},(_,i)=>progress(ready(Math.floor(i/8),i%8,8),circle(107+(i%4)*15+(i>=8?101:0),72+Math.floor(i%8/4)*25,6,'#ffe191'),circle(107+(i%4)*15+(i>=8?101:0),72+Math.floor(i%8/4)*25,5,'#657591'))).join('')+path('M36 144H324');
const bones = [
  [[102,64,-9,.9],[109,81,11,.72]],
  [[80,90,-42,.87],[63,104,-37,.79]],
  [[128,88,12,.75],[151,96,8,.8]],
  [[174,99,3,.8],[199,99,0,.87]],
  [[225,95,-11,.86],[250,89,-14,.72]],
  [[272,83,-14,.72],[293,75,-19,.7]],
  [[133,108,58,.67],[146,122,66,.63]],
  [[161,114,76,.75],[172,134,11,.56]],
  [[208,111,110,.83],[197,134,99,.77]],
  [[224,113,64,.83],[232,135,82,.77]]
];
const dino = (ready,final=false) => rect(21,24,318,134,'#f0eafd',11)+path('M37 145H322')+bones.map((pair,i)=>'<g data-bone-pair="'+(i+1)+'">'+pair.map((p,j)=>{const live=final?ready(0,i,10):ready(j,i,10); const shape=i===0&&j===0?path('M79 53Q96 42 117 52L121 64L113 70H84L75 63Z',live?'#ffe1a1':'#bcc3d4')+circle(105,56,3,INK)+path('M81 64H109'):bone(...p,live?'#ffe1a1':'#bcc3d4');return '<g data-bone-state="'+(live?'placed':'empty')+'" opacity="'+(live?1:.22)+'">'+shape+'</g>';}).join('')+'</g>').join('');
// The exhibition presents rows; the assembled skeleton belongs to the last challenge only.
const exhibit = ready => rect(20,22,320,134,'#f0eafd',12)+[66,116].map((y,i)=>
 rect(33,y-23,294,42,i?'#e3d4f4':'#f8eecf',8)+Array.from({length:10},(_,j)=>
   progress(ready(i,j,10),bone(52+j*28,y,-12+(j%3)*12,.49),line(46+j*28,y+6,58+j*28,y+6))).join('')
).join('');
const variants = (id,variant,ready) => {
  if (id==='monocycle') return uni(110,128,.9,+ready(0,0,1))+uni(250,128,.9,+ready(1,0,1));
  if (id==='bicycle') return bike(180,119,1.24,+ready(0,0,2)+Number(ready(0,1,2)));
  if (id==='one'||id==='workshop') return variant==='inverse'
    ? variants('monocycle',variant,ready)
    : variants('bicycle',variant,ready);
  if (id==='two') return bike(98,114,.92,+ready(0,0,2)+Number(ready(0,1,2)))+bike(262,114,.92,+ready(1,0,2)+Number(ready(1,1,2)));
  if (id==='weights') return person(180,102,1.55)+path('M55 68H305V77H55Z','#a4b1c4')+[107,91,75,253,269,285].map((x,i)=>progress(ready(Math.floor(i/3),i%3,3),rect(x,49,12,48,colors[i%3]))).join('');
  if (id==='bakery') return trays(ready);
  if (id==='farm') return circle(265,49,19,'#ffe08c')+path('M0 117Q89 62 181 114Q270 67 360 112V162H0Z','#b0d49b')+[34,193].map((x,i)=>group(x,102,rect(0,0,134,33,'#da986f')+Array.from({length:5},(_,j)=>progress(ready(i,j,5),plant(15+j*25,-7,.65),circle(15+j*25,5,3,'#b58360'))).join(''))).join('');
  if (id==='train') return train(ready);
  if (id==='school') return school(ready);
  if (id==='theater') return theater(ready);
  if (id==='truck') return truck(ready);
  if (id==='museum') return exhibit(ready);
  return '';
};
const aliases = {
  '1':'one','2':'two','3':'weights','4':'bakery','5':'farm','6':'train','7':'school','8':'theater','9':'truck','10':'museum',
  bike:'bicycle', bikes:'two', workshop:'workshop', taller:'workshop', gym:'weights', pesas:'weights',
  cafeteria:'bakery', cafe:'bakery', nursery:'farm', garden:'farm', granja:'farm', rail:'train', station:'train',
  colegio:'school', pencils:'school', theatre:'theater', teatro:'theater', lights:'theater', tractor:'truck', trailer:'truck', tractomula:'truck',
  dinosaur:'museum', fossils:'museum', museo:'museum'
};
function artNode(viewBox,inside,label) {
  const svg = document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox',viewBox);
  svg.setAttribute('focusable','false');
  if (label) {
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',label);
  } else svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<g stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+inside+'</g>';
  return svg;
}
function glyph(kind,fill) {
  if (kind==='bread'||kind==='pan') return path('M-18 8Q-22-8-9-13Q6-20 17-8Q24 7 12 10H-13Z',fill||'#ffc66b')+path('M-10-9L-5-2M1-12L6-5M11-9L15-3');
  if (kind==='seed'||kind==='plant') return path('M0 15Q-21 9-14-6Q-5-16 12-15Q19 5 0 15Z',fill||'#85d8a5')+path('M-5 7L8-8');
  if (kind==='pencil'||kind==='lápiz') return path('M-3 17L-8 10L-1-16L9-13L3 13Z',fill||'#ffd575')+path('M-8 10L3 13M-3 17L-2 12');
  if (kind==='light'||kind==='bulb'||kind==='foco') return circle(0,-3,13,fill||'#ffe28c')+rect(-6,8,12,8,'#b4c5e2',2);
  if (kind==='disk'||kind==='disc'||kind==='weight') return circle(0,0,17,fill||'#f98987')+circle(0,0,5,'#eff6fe');
  if (kind==='bone'||kind==='hueso') return bone(0,0,-21,.78,fill||'#ffe2a0');
  return wheel(0,0,17);
}
export function drawWheelsScene(sceneId,{placed=0,counts,final=false,variant='direct',label,round}={}) {
  const key=String(sceneId).trim().toLowerCase();
  const id=['bicycle','bike','monocycle','bikes'].includes(key)?(aliases[key]||key):(aliases[String(round)]||aliases[key]||key);
  const total=Math.max(0,Math.min(final?10:20,Math.trunc(Number(placed)||0)));
  const ready=(group,index,capacity)=>{
    if(final) return index<total;
    // Inverted group arrangements are rendered in the interactive group board.
    if(variant==='inverse'&&id!=='monocycle'&&id!=='bicycle') return true;
    if(Array.isArray(counts)&&Number.isFinite(counts[group])) return index<counts[group];
    return group*capacity+index<total;
  };
  const svg=artNode('0 0 360 170',final?dino(ready,true):variants(id,variant,ready),label);
  svg.classList.add('wheels-scene-art');
  return svg;
}
export function drawWheelsItem(kind,{color}={}) {
  const svg=artNode('-26 -26 52 52',glyph(kind,typeof color==='string'&&/^#[0-9a-f]{3,8}$/i.test(color)?color:undefined));
  svg.classList.add('wheels-item-art');
  return svg;
}
