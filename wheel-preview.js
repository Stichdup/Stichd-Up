/* "Preview my wheel" for the Stichd Up configurator.
   Reads the choices already made in the configurator and shows them on a photo of the wheel. View only.
   The configurator still owns the options, rules, price and checkout: nothing here changes them.
   index.html calls three hooks: mountPreviewButton (from renderCTA) and previewFactoryLook (from setOEM),
   and both are skipped if this file fails to load, so ordering keeps working without it. */
(function(){
'use strict';
const $=i=>document.getElementById(i);

// ---------- which photo each model gets ----------
// Model names match COMPATIBLE in index.html. from/to are years: a year outside them gets the example wheel.
// No year entered still gets the photo, unless needsYear is set.
// To add a wheel: put its photo set in /images/wheels, its outline in wheel-preview-data.js and its models here.
const PHOTOS=[
 {shape:'subaru',make:'subaru',models:['Outback','Liberty','Legacy'],from:2015,to:2017,label:'2015 to 2017 Subaru Liberty and Outback'},
 // BMW: the M Sport wheel from 2019. Names that also cover older cars need a year first.
 {shape:'bmw',make:'bmw',models:['X5','X6','2 Series F44','2 Series U06','3 Series G20','4 Series G22','4 Series G23','4 Series G26','5 Series G30','5 Series G60','6 Series G32','7 Series G11','7 Series G12','7 Series G70','8 Series G14','8 Series G15','8 Series G16','F92','F93','G12','G15','G16','G23','G26','G42','G61','G83','M2 G87','M3 G80','M4 G822021','M5 F90','M8 F91','X1 U11','X2 U10','X3 G01','X3 M X3M F97','X4 G02','X4 M X4M F98','X5 G05','X5 M X5M F95','X6 G06','X6 M X6M F96','X7 G07','XM G09','Z4 G29','i4 G26','i5 G60','i7','i7 G70','iX1 U11','iX2 U10'],from:2019,label:'Newer BMW M Sport'},
 {shape:'bmw',make:'bmw',models:['1 Series','2 Series','3 Series','4 Series','5 Series','6 Series','7 Series','8 Series','X1','X2','X3','X4','X7','M2','M3','M4','M5','M8','M135i','M240i'],from:2019,needsYear:true,label:'Newer BMW M Sport'},
 {shape:'holden',make:'holden',models:['VF Commodore','Commodore'],from:2013,to:2017,label:'Holden VF Commodore'},
 {shape:'ford',make:'ford',models:['Falcon FG XR6'],from:2008,to:2014,label:'Ford Falcon FG XR'},
 // Falcon: FG from 2008, also used when the year is blank. Before that, the BA/BF wheel.
 {shape:'falcon-fg',make:'ford',models:['Falcon','Falcon Ute'],from:2008,to:2014,label:'Ford Falcon FG'},
 {shape:'other-4',make:'ford',models:['Falcon','Falcon Ute'],from:2002,to:2007,label:'2002 to 2007 Ford Falcon'},
 {shape:'porsche',make:'porsche',models:['911','991','718','Cayenne','Macan','Panamera','Taycan','718 Boxster','718 Cayman','718 Spyder'],from:2016,label:'Porsche'},
 {shape:'corolla',make:'toyota',models:['Corolla'],from:2019,label:'Toyota Corolla'},
 {shape:'hilux',make:'toyota',models:['Hilux'],from:2025,needsYear:true,label:'New Toyota HiLux'},
 {shape:'landcruiser',make:'toyota',models:['Prado','Land Cruiser Prado'],from:2025,needsYear:true,label:'New Toyota Prado'},
 // The 2018 to 2024 Prado shape. Also used when a Prado owner leaves the year blank.
 {shape:'prado-older',make:'toyota',models:['Prado','Land Cruiser Prado'],from:2018,to:2024,label:'2018 to 2024 Toyota Prado style'},
 // Two AMG wheels: the design changed for 2019. With no year, C-Class and GLC get the older one.
 {shape:'amg-c',make:'mercedes-benz',models:['C-Class','GLC'],from:2015,to:2018,label:'2015 to 2018 Mercedes-AMG'},
 {shape:'amg',make:'mercedes-benz',models:['AMG GT'],from:2019,to:2023,label:'2019 to 2023 Mercedes-AMG'},
 {shape:'amg-c',make:'mercedes-benz',models:['AMG GT'],from:2015,to:2018,label:'2015 to 2018 Mercedes-AMG'},
 {shape:'amg',make:'mercedes-benz',models:['C-Class'],from:2019,to:2021,label:'2019 to 2023 Mercedes-AMG'},
 {shape:'amg',make:'mercedes-benz',models:['AMG E53','AMG E63S'],from:2019,to:2020,label:'2019 to 2023 Mercedes-AMG'},
 {shape:'amg',make:'mercedes-benz',models:['A-Class','CLA','GLC'],from:2019,to:2023,label:'2019 to 2023 Mercedes-AMG'},
 {shape:'amg',make:'mercedes-benz',models:['GLA','GLB','GLE'],from:2020,to:2023,label:'2019 to 2023 Mercedes-AMG'},
 // Audi: one photo for every model and year.
 {shape:'audi',make:'audi',label:'Audi RS'},
 {shape:'patrol',make:'nissan',models:['Patrol'],from:2012,label:'Nissan Patrol Y62'},
 {shape:'subaru-new',make:'subaru',from:2018,needsYear:true,label:'Newer Subaru'},
 {shape:'tesla',make:'tesla',label:'Tesla Model 3 and Model Y'},
 // Ranger and Everest: the newer wheel is also used when the year is blank.
 {shape:'ranger-new',make:'ford',models:['Ranger','Everest'],from:2022,label:'2022 on Ford Ranger and Everest'},
 {shape:'ranger-old',make:'ford',models:['Ranger','Everest'],from:2015,to:2021,label:'2015 to 2021 Ford Ranger and Everest'},
 // Volkswagen: models that only came one way go by name. The rest go by year, and a blank year shows the newer wheel.
 {shape:'vw-new',make:'volkswagen',models:['Golf 8','Golf GTD 8','Golf GTE 8','Golf GTI 8','Golf R 8'],label:'Newer Volkswagen'},
 {shape:'vw-older',make:'volkswagen',models:['Beetle','Bora','CC','Cabrio','EOS','EOS MK5','EuroVan','FOX','Golf 4','Golf 5','Golf 6','Golf 6 GTI','Golf 7','Golf 7 GTI','Golf GTI 5','Golf Plus','Golf R32','Golf SportWagen','Golf Sportsvan2014','Golf Alltrack','e-Golf','Passat B5','Passat CC','Phaeton','R32','Rabbit','Routan','Scirocco','Sharan','T4','T5','Up!','Up! GTI','Volkswagen VW Jetta 5','Volkswagen VW Passat B6','Volkswagen VW Passat R36'],label:'Older Volkswagen'},
 {shape:'vw-new',make:'volkswagen',from:2020,label:'Newer Volkswagen'},
 {shape:'vw-older',make:'volkswagen',to:2019,label:'Older Volkswagen'},
 {shape:'rav4-older',make:'toyota',models:['RAV4'],from:2013,to:2018,label:'2013 to 2018 Toyota RAV4'},
 {shape:'rav4-older',make:'toyota',models:['Corolla'],from:2013,to:2018,label:'2013 to 2018 Toyota Corolla style'},
 {shape:'rav4-older',make:'toyota',models:['Camry'],from:2012,to:2017,label:'2012 to 2017 Toyota Camry style'},
 {shape:'honda',make:'honda',label:'Newer Honda'},
 // Same generation, 2012 to 2020. The D-MAX changed shape after that, so a blank year shows the example.
 {shape:'colorado',make:'holden',models:['Colorado'],from:2012,to:2020,label:'2012 to 2020 Holden Colorado'},
 {shape:'colorado',make:'isuzu',models:['D-MAX'],from:2012,to:2020,needsYear:true,label:'2012 to 2020 Isuzu D-MAX style'},
 // Evo 7, 8 and 9 share a wheel: picked by name, or by year when the customer picks the general Lancer Evolution.
 {shape:'evo-8',make:'mitsubishi',models:['Lancer Evolution 7 VII','Lancer Evolution 8 VIII','Lancer Evolution 9 IX'],label:'Mitsubishi Lancer Evolution 7, 8 and 9'},
 {shape:'evo-8',make:'mitsubishi',models:['Lancer Evolution'],from:2001,to:2007,needsYear:true,label:'Mitsubishi Lancer Evolution 7, 8 and 9'}];
// No photo for their car: the customer can switch between these two unbranded 3D renders.
const EXAMPLES=[['example-4','4 spoke'],['example-3','3 spoke']];
const findPhoto=(make,model,year)=>PHOTOS.find(p=>p.make===make&&(!p.models||p.models.includes(model))&&(year?year>=(p.from||0)&&year<=(p.to||9999):!p.needsYear));

// ---------- colours, matched to the supplier's swatches ----------
// Names match MAT_COLORS, the stitching circles and MARKER_VARIANTS in index.html.
const LEATHER_K=['leather','perf'],ALC_K=['nap','perfs'];
const MATERIALS={
 'Genuine Leather':{k:LEATHER_K,c:{Black:'#2d2d2e',Grey:'#676163','Light Grey':'#979692',Brown:'#7f4e2d',Coffee:'#33261b',Beige:'#9f9b84','Wine Red':'#731c1e'}},
 'Premium Vegan Leather':{k:LEATHER_K,c:{Black:'#2d2d2e',White:'#ececec',Red:'#c13031',Blue:'#395bc7',Grey:'#676163',Brown:'#c07c59',Beige:'#dfddce',Orange:'#eb740b'}},
 'Alcantara':{k:ALC_K,c:{Black:'#232326',Blue:'#2b48a9','Dark Green':'#2e423a','Dark Grey':'#343031',Red:'#e0242e'}},
 'Matte Carbon Fiber':{k:['matte'],c:{Black:'#59585b',Blue:'#4268c4',Red:'#dd4848'}},
 'Glossy Carbon Fiber':{k:['gloss'],c:{Black:'#1b1a19',Blue:'#1b46c0',Red:'#d51d22'}},
 'Forged Carbon Fiber':{k:['forged'],c:{'Forged Carbon':'#2a2a29'}}};
const BWR=['#3656c6','#fcfafb','#c02e31'],GER=['#2d2d2d','#c02e31','#fde73c'],GWR=['#605e60','#fcfafb','#c02e31'],ITA=['#90ae28','#ffffff','#c02e33'],BBR=['#49ade7','#3656c6','#c02e31'],ROY=['#c02e31','#fe7a26','#fee840'];
const THREAD={White:['#eeeae2'],Red:['#bd2b37'],Gold:['#d5ba54'],Blue:['#4563c4'],Green:['#8fdc7c'],Orange:['#e85a2b'],'Cyber Orange':['#f09d41'],Purple:['#9a458a'],Silver:['#d8d7d2'],Black:['#1e1e20'],'Wine Red':['#80313a'],'Dark Grey':['#625f5c'],Apricot:['#ddc49d'],'Light Blue':['#5793da'],Yellow:['#f3e052'],Beige:['#bfb6a6'],Brown:['#7d634b'],Pink:['#e25f9f'],'Dark Green':['#2f4d45'],
 'Black / Yellow / Red':GER,'Blue / White / Red':BWR,'Green / White / Red':ITA,'Grey / White / Red':GWR,'Light Blue / Dark Blue / Red':BBR,'Red / Orange / Yellow':ROY};
const MARKER={
 Leather:{k:'leather',c:{Black:'#2e2e30',Red:'#c13134',Grey:'#686263',Blue:'#3a5bc8',Pink:'#c07493',Yellow:'#fce63e','Light Blue':'#4ba9e5',Green:'#8eab26',Purple:'#7c4687','Coffee Brown':'#33261b','Dark Green':'#0d5330','Wine Red':'#741c1e','Light Grey':'#989793',White:'#f6f2f3',Beige:'#bba68a',Brown:'#6d3912',Orange:'#fc7920'}},
 Alcantara:{k:'nap',c:{Black:'#232326',Red:'#e12830',Blue:'#2d49a9','Dark Green':'#30443c','Light Blue':'#6192c8','Dark Grey':'#343131',Yellow:'#f2cb34'}},
 Holo:{k:'grid',c:{Black:'#0b0b0c',Blue:'#3b75ea',Green:'#82c85e',Orange:'#f6602c',Purple:'#c65db1',Red:'#ec3b55',White:'#eeeeea',Yellow:'#f6d32b'}},
 Flag:{k:'tri',c:{'Blue-White-Red':BWR,'Black-Red-Yellow':GER,'Grey-White-Red':GWR,'Green-White-Red':ITA,'Red-Orange-Yellow':ROY,'BMW M':BBR}}};
const SHINE={leather:.3,perf:.24,nap:.03,perfs:.03,gloss:.85,matte:.18,forged:.6};

// ---------- drawing ----------
const shade=(h,a)=>'#'+[1,3,5].map(i=>{const v=parseInt(h.substr(i,2),16);return Math.round(a>0?v+(255-v)*a:v*(1+a)).toString(16).padStart(2,'0')}).join('');
const rng=q=>()=>(q=(q*16807)%2147483647)/2147483647;
function pat(id,k,c,z=1){
 let w=60,b='';const r=rng(77),R=m=>(r()*m).toFixed(1);
 const rect=f=>`<rect width="${w}" height="${w}" fill="${f}"/>`;
 if(k==='tri')return `<pattern id="${id}" width="1" height="1">${c.map((x,i)=>`<rect x="${i*30}" width="31" height="60" fill="${x}"/>`).join('')}</pattern>`;
 if(k==='gloss'||k==='matte'){w=12;const a=shade(c,k==='gloss'?.3:.16),d=shade(c,parseInt(c.slice(3,5),16)-parseInt(c.slice(1,3),16)<-20||parseInt(c.slice(5),16)-parseInt(c.slice(3,5),16)>20?-.22:-.5);
  b=rect(d);for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%4<2)b+=`<rect x="${x*3}" y="${y*3}" width="3" height="3" fill="${(x+y)%4?a:shade(c,.1)}"/>`}
 else if(k==='forged'){b=rect('#151514');for(let i=0;i<120;i++){const x=+R(60),y=+R(60),g=['#4a4a48','#1b1b1a','#3a3a38','#434341'][i%4];b+=`<path d="M${x} ${y}l${R(13)} ${R(5)}l-${R(6)} ${R(11)}l-${R(9)} -${R(4)}z" fill="${g}"/>`}}
 else{const soft=k==='nap'||k==='perfs'; // Alcantara: svg() lays the colour and texture first, so this only adds the holes
  if(!soft){b=rect(c);for(let i=0;i<60;i++)b+=`<path d="M${R(60)} ${R(60)}l${(r()*2.6-1.3).toFixed(1)} ${R(1.3)}" stroke="${i%2?'#fff':'#000'}" stroke-opacity=".1" stroke-width=".9"/>`}
  if(k[0]==='p')for(let y=0;y<10;y++)for(let x=0;x<5;x++)b+=`<circle cx="${x*12+(y%2?9:3)}" cy="${y*6+3}" r="1.5" fill="${parseInt(c.slice(3,5),16)<0x3a?'#000':shade(c,-.72)}"/><circle cx="${x*12+(y%2?9:3)}" cy="${y*6+3.9}" r="1.5" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".5"/>`}
 return `<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="scale(${z})">${b}</pattern>`}

// Hollow grid: 3 x 7 slots cut through the wrap, colour showing from underneath.
// cx = centre, y/T = top edge and thickness of the rim there, wide = widen for swatches
const ROWS=[[.06,.028],[.155,.04],[.275,.052],[.41,.052],[.545,.048],[.67,.038],[.765,.025]];
function slots(cx,y,T,c,wide=1){
 let back='',front='';const q=(x,v,w,h,k)=>`M${(cx+x-w+k).toFixed(1)} ${(y+T*v-h).toFixed(1)}h${(2*w).toFixed(1)}l${(-2*k).toFixed(1)} ${(2*h).toFixed(1)}h${(-2*w).toFixed(1)}z`;
 for(const[v,h]of ROWS)for(const i of[-1,0,1]){const x=i*T*.115*wide,w=T*.032*wide;back+=q(x-T*.006,v-.012,w*1.12,T*(h+.008),-T*.008);front+=q(x,v+.004,w,T*h*.92,-T*.008)}
 return `<path d="${back}" fill="#050505" stroke="#fff" stroke-opacity=".12" stroke-width="${T*.006}"/><path d="${front}" fill="${c}"/>`}

// Flag markers are wider than the other types: three strips side by side.
// Stretches a path sideways around the marker's centre, and a little past the rim, where the clip trims it.
const FLAG_WIDE=2;
const widen=(d,cx,cy)=>d.replace(/([\d.]+) ([\d.]+)/g,(_,x,y)=>(cx+(x-cx)*FLAG_WIDE).toFixed(1)+' '+(+y+(y<cy?-8:8)));

function svg(shape,T,D,st,th){
 const w=WHEELS[shape],tc=T.c,dc=D.c,file='/images/wheels/'+shape,[x,y,z]=w.box,p=w.parts,box=`x="${x}" y="${y}" width="${z}" height="${z}"`,Z=2.3;
 // Alcantara texture, tiled across the wheel and clipped to the section
 const nap=(k,c,d,clip)=>k!=='nap'&&k!=='perfs'?'':`<path d="${d}" fill="${c}"/><g clip-path="url(#${clip})">${[0,1,2,3,4,5,6,7,8].map(i=>`<image href="/images/wheels/nap.webp" x="${x+i%3*z/3}" y="${y+(i/3|0)*z/3}" width="${z/3}" height="${z/3}"/>`).join('')}</g>`;
 let h=`<defs>${pat('wp-pT',T.k,tc,Z)}${pat('wp-pD',D.k,dc,Z)}${st&&st[1]!=='tri'&&st[1]!=='grid'?pat('wp-pS',st[1],st[2],Z):''}<clipPath id="wp-cT"><path d="${p.top+p.bottom}"/></clipPath><clipPath id="wp-cD"><path d="${p.left+p.right}"/></clipPath><clipPath id="wp-cS"><path d="${w.stripe}"/></clipPath><filter id="wp-sh" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="22"/></filter></defs>
 <path d="${w.outline}" transform="translate(0 26)" fill="#000" fill-opacity=".4" filter="url(#wp-sh)"/><image href="${file}.webp" ${box}/>
 ${nap(T.k,tc,p.top+p.bottom,'wp-cT')}${nap(D.k,dc,p.left+p.right,'wp-cD')}<path d="${p.top+p.bottom}" fill="url(#wp-pT)"/><path d="${p.left+p.right}" fill="url(#wp-pD)"/>`;
 const pts=w.stripe.match(/[\d.]+ [\d.]+/g).map(q=>q.split(' ').map(Number)),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),top=Math.min(...ys);
 const flag=d=>widen(d,(Math.min(...xs)+Math.max(...xs))/2,(top+Math.max(...ys))/2),tri=st&&st[1]==='tri';
 if(st)h+=st[1]==='grid'?slots(x+z/2,top,Math.max(...ys)-top,st[2]):tri?`<g clip-path="url(#wp-cT)">${w.thirds.map((d,i)=>`<path d="${flag(d)}" fill="${st[2][i]}"/>`).join('')}</g>`:nap(st[1],st[2],w.stripe,'wp-cS')+`<path d="${w.stripe}" fill="url(#wp-pS)"/>`;
 h+=`<image href="${file}-shade.webp" ${box}/><image href="${file}-shine.webp" ${box} clip-path="url(#wp-cT)" opacity="${SHINE[T.k]}"/><image href="${file}-shine.webp" ${box} clip-path="url(#wp-cD)" opacity="${SHINE[D.k]}"/>
 <path d="${w.seams.join('')}" fill="none" stroke="#000" stroke-opacity=".7" stroke-width="5"/>`;
 if(st&&st[1]!=='grid')h+=`<path d="${tri?flag(w.stripe):w.stripe}" ${tri?'clip-path="url(#wp-cT)" ':''}fill="none" stroke="#000" stroke-opacity=".55" stroke-width="4"/>`;
 // One colour: cross stitch. Three colours: one runs along each edge and the middle one zigzags between them.
 const d=th.map(()=>''),P=w.stitch,pt=([a,b,n,m],u,v=0)=>[a+n*u-m*v,b+m*u+n*v],xy=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
 if(th.length<3)P.forEach(p=>{d[0]+=`M${xy(pt(p,5,-6))}L${xy(pt(p,23,6))}`;d[th.length-1]+=`M${xy(pt(p,5,6))}L${xy(pt(p,23,-6))}`});
 else P.forEach((p,i)=>{const r=P[i+1];if(!r||Math.hypot(r[0]-p[0],r[1]-p[1])>30)return;
  const mid=(A,B)=>[(A[0]+B[0])/2,(A[1]+B[1])/2],I=pt(p,7),J=pt(r,7),O=mid(pt(p,23),pt(r,23)),z=P[i+2],N=z&&Math.hypot(z[0]-r[0],z[1]-r[1])<=30&&mid(pt(r,23),pt(z,23));
  d[1]+=`M${xy(I)}L${xy(O)}L${xy(J)}`;d[0]+=`M${xy(I)}Q${xy(mid(pt(p,-1),pt(r,-1)))} ${xy(J)}`;if(N)d[2]+=`M${xy(O)}Q${xy(pt(r,31))} ${xy(N)}`});
 h+=`<path d="${d.join('')}" transform="translate(0 2.5)" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="6"/>`+[0,2,1].filter(i=>d[i]).map(i=>`<path d="${d[i]}" fill="none" stroke="${th[i]}" stroke-width="${th.length<3?4.6:4.2}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
 return[`${x+5} ${y+5} ${z-10} ${z-10}`,h]}

// ---------- reading the configurator ----------
const val=i=>($(i)?.value||'').trim();
function read(){
 const sideMat=val('sel-side-mat'),raw=val('sel-top-mat'),same=raw==='Same as Sides';
 return{make:val('v-make'),makeName:val('v-make')?$('v-make').selectedOptions[0].textContent:'',model:val('v-model'),year:+val('v-year')||0,
  sideMat,sideCol:val('sel-side-col'),topMat:same?sideMat:raw,topCol:same?val('sel-side-col'):val('sel-top-col'),
  // White is shown as selected before a customer touches the stitching
  stitch:STITCH_VAL||'White',marker:val('sel-marker')||'None',paddle:PADDLE_VAL}}
const part=(mat,col)=>{const M=MATERIALS[mat],perf=/-Perforated$/.test(col);return{k:M.k[perf?1:0]||M.k[0],c:M.c[col.replace(/-Perforated$/,'')]||'#2d2d2e'}};
const partName=(mat,col)=>{const perf=/-Perforated$/.test(col),c=col.replace(/-Perforated$/,'');
 return mat.includes('Carbon')?(c==='Forged Carbon'?'Forged carbon fibre':c+' '+mat.replace('Fiber','Fibre').toLowerCase()):`${c} ${mat.toLowerCase().replace('alcantara','Alcantara')}, ${perf?'perforated':'smooth'}`};

// Points the customer at the first thing still missing
let noteEl=null;
function ask(id,msg){
 noteEl?.remove();
 const el=$(id);if(!el)return;
 noteEl=document.createElement('div');noteEl.className='wp-note';noteEl.setAttribute('role','status');noteEl.textContent=msg;
 (id==='paddle-no-label'?el.parentElement:el).insertAdjacentElement('afterend',noteEl);
 noteEl.scrollIntoView({block:'center',behavior:'smooth'});
 if(el.matches('select,input'))el.focus({preventScroll:true})}
const clearNote=()=>{noteEl?.remove();noteEl=null};
document.addEventListener('change',clearNote,true); // capture, so a hint added by the same change stays
document.addEventListener('click',e=>{if(e.target.closest('#paddle-yes-label,#paddle-no-label,#cfg-cta-area label'))clearNote()});

// ---------- the preview window ----------
const css=`
.wp-open{width:100%;min-height:52px;margin-bottom:12px;padding:14px;border:2px solid var(--red);border-radius:var(--r);background:transparent;color:var(--white);font-family:var(--fb);font-size:15px;font-weight:700;cursor:pointer;transition:var(--e)}
.wp-open:hover{background:var(--red-s)}
.wp-hint{min-height:44px;max-width:210px;padding:6px 0;color:var(--white);font-family:var(--fb);font-size:14px;font-weight:600;line-height:1.35;text-align:center;text-decoration:underline;text-decoration-color:var(--red);text-decoration-thickness:2px;text-underline-offset:4px;cursor:pointer}
@media(max-width:699px){.wp-hint{text-align:left}}
.wp-hint:focus-visible{outline:3px solid #fff;outline-offset:2px}
.wp-note{margin-top:8px;padding:10px 14px;border:1px solid var(--red);border-radius:var(--r);background:var(--red-s);color:var(--white);font-size:14px;font-weight:600;line-height:1.4}
#wp-dlg{position:fixed;inset:0;width:100%;max-width:none;height:100%;height:100dvh;max-height:none;margin:0;padding:0;border:0;background:var(--bg-card);color:var(--white);font-family:var(--fb);overflow:auto;overscroll-behavior:contain}
#wp-dlg::backdrop{background:rgba(0,0,0,.8)}
#wp-dlg button{font-family:inherit}
#wp-dlg button:focus-visible,.wp-open:focus-visible{outline:3px solid #fff;outline-offset:2px}
.wp-stage{background:radial-gradient(circle at 50% 35%,#eceae5,#b4b4b0);color:#1c1d1e;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 14px;text-align:center}
.wp-stage header{display:flex;justify-content:space-between;align-items:center;gap:12px}
.wp-stage h2{text-align:left;font-family:var(--fh);font-weight:400;font-size:28px;line-height:1;letter-spacing:.01em}
#wp-x{min-height:44px;padding:6px 16px;border:1px solid #1c1d1e;border-radius:var(--r);color:#1c1d1e;font-size:15px;font-weight:600}
#wp-dlg #wp-x:focus-visible{outline-color:#1c1d1e}
#wp-wheel{display:block;width:100%;height:min(92vw,46vh);margin:8px auto}
#wp-spokes{display:flex;justify-content:center;gap:8px;margin:0 0 10px}#wp-spokes[hidden]{display:none}
#wp-spokes button{min-height:44px;padding:6px 20px;border:1px solid #1c1d1e;border-radius:var(--r);color:#1c1d1e;font-size:15px;font-weight:600}
#wp-spokes [aria-pressed=true]{background:#1c1d1e;color:#fff}
#wp-dlg #wp-spokes button:focus-visible{outline-color:#1c1d1e}
#wp-label{display:inline-block;padding:5px 12px;border-radius:6px;background:#1c1d1e;color:#fff;font-size:14px;font-weight:600;line-height:1.35}
.wp-info{padding:18px 16px 14px}
#wp-spec{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 18px;font-size:15px;line-height:1.45}
#wp-spec dt{color:var(--muted)}#wp-spec dd{font-weight:600}
.wp-info p{margin-top:14px;font-size:13px;line-height:1.5;color:var(--muted)}
.wp-foot{position:sticky;bottom:0;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));background:var(--bg-card);border-top:1px solid var(--border)}
.wp-buy{grid-column:1/-1;display:flex;justify-content:space-between;gap:16px;font-size:16px}
.wp-foot button{min-height:52px;padding:8px;border-radius:var(--r);font-size:15px;font-weight:700}
#wp-back{border:1px solid var(--muted);color:var(--white)}
#wp-cart{background:var(--red);color:#fff}
@media(min-width:800px){#wp-dlg{inset:0;width:720px;height:min(94vh,960px);margin:auto;border-radius:20px}}`;
let D;
function build(){
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 D=document.createElement('dialog');D.id='wp-dlg';D.setAttribute('aria-labelledby','wp-title');
 D.innerHTML=`<section class="wp-stage"><header><h2 id="wp-title">Your wheel preview</h2><button type="button" id="wp-x">Close</button></header>
 <svg id="wp-wheel" role="img" aria-label="Steering wheel wrapped in your chosen specs"></svg><div id="wp-spokes" role="group" aria-label="Example wheel shape" hidden>${EXAMPLES.map(([k,n])=>`<button type="button" data-shape="${k}">${n}</button>`).join('')}</div><p id="wp-label"></p></section>
 <section class="wp-info"><dl id="wp-spec"></dl><p>This is a preview only. Colours are approximate, so your finished wrap will look a little different. Stichd Up is independent and not affiliated with any car maker.</p></section>
 <div class="wp-foot"><div class="wp-buy"><span id="wp-kit"></span><strong id="wp-price"></strong></div><button type="button" id="wp-back">Change specs</button><button type="button" id="wp-cart">Continue to cart</button></div>`;
 document.body.append(D);
 $('wp-spokes').onclick=e=>{const b=e.target.closest('button');if(b){example=b.dataset.shape;draw()}};
 $('wp-x').onclick=$('wp-back').onclick=()=>D.close();
 $('wp-cart').onclick=toCart;
 // Escape should close the preview only, not the configurator behind it
 D.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()})}
let data,example=EXAMPLES[0][0],draw=()=>{};
const loadData=()=>data||(data=new Promise((ok,no)=>{const s=document.createElement('script');s.src='/wheel-preview-data.js';s.onload=ok;s.onerror=()=>{data=null;s.remove();no()};document.head.append(s)}));

window.openWheelPreview=async function(){
 const c=read();
 if(!c.sideMat)return ask('sel-side-mat','Choose a side material to see your preview.');
 if(!c.sideCol)return ask('sel-side-col','Choose a side colour to see your preview.');
 if(!c.topCol)return ask('sel-top-col','Choose a top and bottom colour to see your preview.');
 try{await loadData()}catch{return ask('wp-open',"The preview couldn't load. You can still order as normal.")}
 const p=findPhoto(c.make,c.model,c.year),[type,name]=c.marker.split(' - '),M=MARKER[type],mc=M&&M.c[name];
 draw=()=>{
  const[box,art]=svg(p?p.shape:example,part(c.topMat,c.topCol),part(c.sideMat,c.sideCol),mc?[name,M.k,mc]:null,THREAD[c.stitch]||THREAD.White);
  $('wp-wheel').setAttribute('viewBox',box);$('wp-wheel').innerHTML=art;
  for(const b of $('wp-spokes').children)b.setAttribute('aria-pressed',b.dataset.shape===example)};
 draw();$('wp-spokes').hidden=!!p;
 $('wp-label').textContent=p?p.label+' wheel shown. Yours may look different':'Example wheels only, not your car';
 const rows=[['Car',[c.makeName,c.model,c.year||''].filter(Boolean).join(' ')||'Not chosen yet'],['Top and bottom',partName(c.topMat,c.topCol)],['Sides',partName(c.sideMat,c.sideCol)],['Stitching',c.stitch],['Marker',name?type+', '+name:'None'],['Paddle shifters',c.paddle||'Not answered yet']];
 $('wp-spec').replaceChildren(...rows.flatMap(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;return[t,d]}));
 $('wp-kit').textContent=CFG_PRODUCT==='install'?'Professional Mobile Install':'DIY Install Kit';
 $('wp-price').textContent='$'+calcPrice()+' AUD';
 D.showModal();D.scrollTop=0};

// Hands over to the configurator's own checkout button, after pointing out anything it still needs
function toCart(){
 const c=read();D.close();
 if(!c.make)return ask('v-model','Select your vehicle brand to continue.');
 if(!val('v-address'))return ask('v-address','Enter your address to continue.');
 if(!c.paddle)return ask('paddle-no-label','Tell us if your wheel has paddle shifters to continue.');
 if(CFG_PRODUCT==='install'&&!SELECTED_AREA)return ask('area-southeast','Select your area to continue.');
 const b=$('cfg-submit');b.scrollIntoView({block:'center'});b.click()}

// ---------- hooks called from index.html ----------
window.mountPreviewButton=function(){
 const submit=$('cfg-submit');if(!submit||$('wp-open'))return;
 const b=document.createElement('button');b.type='button';b.id='wp-open';b.className='wp-open';b.textContent='Preview my wheel';b.onclick=window.openWheelPreview;
 submit.before(b);
 if(CFG_PRODUCT==='install'){b.style.marginTop='14px';b.style.marginBottom='0'}};
// Hint beside the price, which stays in view while the options scroll. Tapping it jumps to the button.
function mountHint(){
 const b=document.createElement('button');b.type='button';b.className='wp-hint';b.textContent='Pick your specs, then scroll down to preview your wheel ↓';
 b.onclick=()=>$('wp-open')?.scrollIntoView({block:'center',behavior:'smooth'});
 $('cfg-price-badge').after(b)}

// Factory Look goes straight to the preview once a car is picked
let waiting=false;
window.previewFactoryLook=function(){
 if(val('v-make')&&(val('v-model')||$('v-model').options.length<2)&&!yearMissing())return window.openWheelPreview();
 waiting=true;val('v-make')&&val('v-model')?ask('v-year','Factory Look set. Pick your year to see the right wheel.'):ask(val('v-make')?'v-model':'v-make','Factory Look set. Pick your car to see it on your wheel.')};
$('v-make').addEventListener('change',()=>{if(waiting&&val('v-make'))ask('v-model','Now pick your model.')});
const showFactory=()=>{waiting=false;
 // Only if the Factory Look is still what's chosen
 if(val('sel-side-col')==='Black-Perforated'&&STITCH_VAL==='Dark Grey')window.openWheelPreview()};
const yearMissing=()=>!val('v-year')&&PHOTOS.some(p=>p.needsYear&&p.make===val('v-make')&&(!p.models||p.models.includes(val('v-model'))));
$('v-model').addEventListener('change',()=>{if(!waiting||!val('v-model'))return;if(yearMissing())ask('v-year','Pick your year to see the right wheel.');else showFactory()});
$('v-year').addEventListener('change',()=>{if(waiting&&val('v-model'))showFactory()});
build();mountHint();
})();
