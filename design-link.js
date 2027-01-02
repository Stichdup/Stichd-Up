/* Links that reopen a wheel design, e.g. /?design=diy&make=ford&model=Ranger&side=Alcantara&sideCol=Black
   Loaded after wheel-preview.js. Opening one fills in the configurator and shows the preview.
   The link holds wheel specs only: never the address, suburb, photo or price.
   Every value is matched against what the configurator offers now, so an edited or old link can't add anything new.
   If this file fails to load, the configurator and preview keep working without it. */
(function(){
const $=i=>document.getElementById(i),val=i=>($(i)?.value||'').trim();

// ---------- making a link ----------
function designLink(){
 const q=new URLSearchParams({design:CFG_PRODUCT}),add=(k,v)=>{if(v)q.set(k,v)};
 const top=val('sel-top-mat');
 add('make',val('v-make'));add('model',val('v-model'));add('year',val('v-year'));
 add('side',val('sel-side-mat'));add('sideCol',val('sel-side-col'));
 if(top!=='Same as Sides'){add('top',top);add('topCol',val('sel-top-col'))}
 add('stitch',STITCH_VAL||'White');
 if(val('sel-marker')!=='None')add('marker',val('sel-marker'));
 add('paddle',PADDLE_VAL);
 return location.origin+'/?'+q}

// ---------- opening a link ----------
function openDesign(q){
 const missing=[],want=k=>(q.get(k)||'').trim();
 // Picks an option only if the configurator has it and allows it
 const pick=(id,v,label)=>{
  if(!v)return false;
  const o=[...$(id).options].find(o=>o.value===v&&!o.disabled);
  if(!o){missing.push(label);return false}
  $(id).value=v;return true};

 openConfigurator(want('design')==='install'?'install':'diy');

 if(pick('v-make',want('make'),'car brand')){onMakeChange();pick('v-model',want('model'),'car model')}
 pick('v-year',want('year'),'year');validateCar();

 if(pick('sel-side-mat',want('side'),'side material')){
  cfgUpdate();pick('sel-side-col',want('sideCol'),'side colour');
  // cfgUpdate has now switched off any top material that can't go with these sides
  if(pick('sel-top-mat',want('top'),'top and bottom material')){cfgUpdate();pick('sel-top-col',want('topCol'),'top and bottom colour')}}

 const stitch=want('stitch');
 if(stitch){const c=[...document.querySelectorAll('#stitch-circles .cfg-circle')].find(c=>c.dataset.val===stitch);c?pickStitch(c):missing.push('stitching colour')}

 cfgUpdate();
 const marker=want('marker');
 if(marker){
  const [type,name]=marker.split(' - '),b=[...document.querySelectorAll('.cfg-marker-type')].find(b=>b.dataset.type===type&&!b.disabled);
  const i=b&&Object.hasOwn(MARKER_VARIANTS,type)?MARKER_VARIANTS[type].findIndex(v=>v[0]===name):-1;
  if(i<0)missing.push('centre marker');
  else{pickMarkerType(b);pickMarkerVar($('marker-variants').children[i],name)}}

 if(['Yes','No'].includes(want('paddle')))setPaddle(want('paddle'));
 cfgUpdate();

 if(missing.length)return note(missing);
 // With no wheel specs in the link, leave the customer in the configurator rather than asking for them
 if(val('sel-side-mat')&&window.openWheelPreview)openWheelPreview()}

// Shown at the top of the configurator when part of a saved design is no longer offered
function note(missing){
 const n=document.createElement('div');n.className='wp-note';n.setAttribute('role','status');n.style.margin='0 0 14px';
 n.textContent='We opened your saved design, but this is no longer available: '+missing.join(', ')+'. Please choose again below.';
 const c=document.querySelector('.cfg-controls');c.prepend(n);n.scrollIntoView({block:'center'});
 c.addEventListener('change',()=>n.remove(),{once:true})}

// ---------- copy button in the preview ----------
function mountCopy(){
 const foot=document.querySelector('#wp-dlg .wp-foot');if(!foot)return;
 const st=document.createElement('style');
 st.textContent='#wp-dlg #wp-link{grid-column:1/-1;min-height:44px;padding:4px 8px;color:var(--white);font-weight:600;text-decoration:underline;text-decoration-color:var(--red);text-decoration-thickness:2px;text-underline-offset:4px}#wp-link-box{grid-column:1/-1;width:100%;min-height:44px;padding:8px 12px;border:1px solid var(--muted);border-radius:var(--r);background:var(--bg);color:var(--white);font:16px var(--fb)}';
 document.head.append(st);
 const b=document.createElement('button'),label='Copy link to this design';let t;
 b.type='button';b.id='wp-link';b.textContent=label;b.setAttribute('aria-live','polite');
 b.onclick=async()=>{
  const link=designLink();$('wp-link-box')?.remove();
  try{await navigator.clipboard.writeText(link);b.textContent='Link copied'}
  catch{ // Some in-app browsers block copying, so show the link to copy by hand
   const i=document.createElement('input');i.id='wp-link-box';i.readOnly=true;i.value=link;i.setAttribute('aria-label','Link to this design');
   b.after(i);i.focus();i.select();b.textContent='Copy the link below'}
  clearTimeout(t);t=setTimeout(()=>{b.textContent=label},2500)};
 foot.append(b);
 $('wp-dlg').addEventListener('close',()=>$('wp-link-box')?.remove())}

mountCopy();
const q=new URLSearchParams(location.search);
if(q.has('design'))openDesign(q);
})();
