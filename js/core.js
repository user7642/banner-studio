'use strict';
/* =====================================================================
   BANNER STUDIO – Core: APP_VER, DOM helpers, State, Undo/Redo, Photo Zones
   AI VERSION RULE: Mỗi lần sửa code, tăng APP_VER thêm +0.01 (N + 0.01)
   theo định dạng thập phân 2 chữ số (v1.04 -> v1.05 -> ... -> v1.10)
   và đồng bộ chuỗi ?v=... trong index.html.
   ===================================================================== */
const APP_VER='v1.09';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const SVGNS='http://www.w3.org/2000/svg', XL='http://www.w3.org/1999/xlink';
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const r=(v,n=1)=>+(+v).toFixed(n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function h(tag,attrs,...kids){const e=document.createElement(tag);if(tag==='button'&&!(attrs&&'type'in attrs))e.type='button';
  if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
    else if(k==='value')e.value=v;else if(k==='checked')e.checked=!!v;else e.setAttribute(k,v===true?'':v)}
  for(const kd of kids.flat(9))if(kd!=null&&kd!==false)e.append(kd.nodeType?kd:document.createTextNode(kd));return e}
const ico=(n,cls='')=>{const s=document.createElementNS(SVGNS,'svg');s.setAttribute('class','ic '+cls);s.innerHTML=`<use href="#i-${n}"/>`;return s};
const ibtn=(icon,tip,fn,cls='')=>{const b=h('button',{class:'ib '+cls,type:'button','data-tip':tip,onclick:fn});b.append(ico(icon));return b};

/* ---------- nạp font nhúng từ js/font-data.js ---------- */
const FONT_CSS=['latin','viet','ext'].map(k=>`@font-face{font-family:RCEmb;font-weight:800;font-style:normal;src:url(data:font/woff;base64,${FONT_B64[k]}) format("woff");unicode-range:${FONT_RANGE[k]}}`).join('');
$('#fontStyle').textContent=FONT_CSS;
const mctx=document.createElement('canvas').getContext('2d');

/* ---------- dữ liệu ---------- */
const STORE=new Map();                 // id ảnh -> {src,nw,nh,name}
const FONTS={rc:{css:"RCEmb,'Roboto Condensed','Arial Narrow',Arial,sans-serif",w:()=>800,label:'Roboto Condensed (nhúng sẵn)'},
             sans:{css:"'Be Vietnam Pro',Arial,Helvetica,sans-serif",w:b=>b?700:400,label:'Sans hệ thống'},
             serif:{css:"Georgia,'Times New Roman',serif",w:b=>b?700:400,label:'Serif hệ thống'}};
const defaultSafeCfg=()=>({floor:true,safe:true,photo:true,orient:'land',maybe:false,ruler:false});
function newState(){return{bg:'#ffffff',images:[],badges:[],texts:[],tplZone:null,
  safe:false, safeCfg:defaultSafeCfg(),
  loupe:{on:false,placed:false,cx:500,cy:390,r:150,k:3,off:null,shape:'round',bw:6,col:'#083A44',shadow:true,handle:true,link:false,safe:true}}}
let S=newState();
let sel=null;                          // {t:'img'|'txt'|'bdg'|'lens'|'safe', id}
let SC=0.8, ZOOM='fit';
const imgEls=new Map(), txEls=new Map(), bgEls=new Map(), bdgEls=new Map();

/* ---------- lịch sử + lưu ---------- */
let hist=[],hpos=-1;
const snap=()=>JSON.stringify(S);
function ensureSafeCfg(){S.safeCfg=Object.assign(defaultSafeCfg(),S.safeCfg||{})}
function pruneStore(){const keep=new Set();
  const mark=arr=>Array.isArray(arr)&&arr.forEach(i=>i&&i.id&&keep.add(i.id));
  mark(S.images);
  for(const s of hist){try{mark(JSON.parse(s).images)}catch(e){}}
  for(const k of [...STORE.keys()])if(!keep.has(k))STORE.delete(k)}
function commit(){const s=snap();if(hist[hpos]===s)return;hist=hist.slice(0,hpos+1);hist.push(s);if(hist.length>60)hist.shift();hpos=hist.length-1;if(STORE.size>S.images.length+6)pruneStore();persist();updUndo()}
function updUndo(){$('#bUndo').disabled=hpos<=0;$('#bRedo').disabled=hpos>=hist.length-1}
function undo(){if(hpos>0){hpos--;S=JSON.parse(hist[hpos]);afterRestore()}}
function redo(){if(hpos<hist.length-1){hpos++;S=JSON.parse(hist[hpos]);afterRestore()}}
function arrOf(t){return t==='img'?S.images:t==='bdg'?S.badges:S.texts}
function afterRestore(){if(!S.badges)S.badges=[];ensureSafeCfg();
  if(sel){if(sel.t==='lens'){if(!S.loupe.on)sel=null}else if(sel.t==='safe'){if(!S.safe)sel=null}else if(!arrOf(sel.t).some(i=>i.id===sel.id))sel=null}
  updUndo();renderAll();persist()}
function persist(){try{const L=S.loupe,C=S.safeCfg||defaultSafeCfg();
  const sL=JSON.stringify({r:L.r,k:L.k,shape:L.shape,bw:L.bw,col:L.col,shadow:L.shadow,handle:L.handle,link:L.link,safe:L.safe});
  const sC=JSON.stringify({floor:!!C.floor,safe:!!C.safe,photo:!!C.photo,orient:C.orient==='port'?'port':'land',maybe:!!C.maybe,ruler:!!C.ruler});
  const sOn=S.safe?'1':'0';
  const prevL=localStorage.getItem('bannerStudio.loupe2'), prevC=localStorage.getItem('bannerStudio.safeCfg1');
  localStorage.setItem('bannerStudio.loupe2',sL);
  localStorage.setItem('bannerStudio.safeCfg1',sC);
  localStorage.setItem('bannerStudio.safeOn1',sOn);
  if((prevL!==null&&prevL!==sL)||(prevC!==null&&prevC!==sC))markLocalSettingsChanged();
}catch(e){}}
function loadPrefs(){try{const o=JSON.parse(localStorage.getItem('bannerStudio.loupe2')||'null');if(o)Object.assign(S.loupe,o,{on:false,placed:false});
  const c=JSON.parse(localStorage.getItem('bannerStudio.safeCfg1')||'null');if(c){Object.assign(S.safeCfg,c);delete S.safeCfg.exp}
  const so=localStorage.getItem('bannerStudio.safeOn1');if(so!==null)S.safe=(so==='1')}catch(e){}}

/* ---------- hình học vùng đặt ảnh & phân loại ảnh ---------- */
/* ảnh sản phẩm = mọi ảnh trừ logo và ảnh nền (isBg); phân biệt 3 tỉ lệ: vuông 1:1, ảnh dọc, ảnh ngang */
const photos=()=>S.images.filter(i=>!i.logo&&!i.isBg);
function imgOrient(){const i=photos()[0];if(!i)return null;const m=STORE.get(i.id);
  if(!m)return i.h>i.w?'port':'land';
  if(Math.abs(m.nw-m.nh)/Math.max(m.nw,m.nh)<=.03)return'sq';
  return m.nh>m.nw?'port':'land'}
function zoneOrientOf(it){const m=it&&STORE.get(it.id);if(m)return m.nh>m.nw?'port':'land';return(it&&it.h>it.w)?'port':'land'}

/* vùng đặt ảnh thủ công (lưu riêng cho Ngang & Dọc; không còn tự nhảy né Badge) */
const PZONE_KEY='bannerStudio.photoZones1', DEFAULT_ZONE={x:65,y:98,w:870,h:770};
function cleanZoneObj(z){if(!z||typeof z!=='object')return null;
  const x=+z.x,y=+z.y,w=+z.w,hh=+z.h;
  if(!isFinite(x)||!isFinite(y)||!isFinite(w)||!isFinite(hh)||w<20||hh<20)return null;
  return{x:r(clamp(x,0,980),1),y:r(clamp(y,0,980),1),w:r(clamp(w,20,1000),1),h:r(clamp(hh,20,1000),1),...(z.updatedAt?{updatedAt:z.updatedAt}:{})}}
function getPhotoZones(){try{
  const raw=JSON.parse(localStorage.getItem(PZONE_KEY)||'{}');
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return{};
  const out={};
  ['land','port'].forEach(k=>{const c=cleanZoneObj(raw[k]);if(c)out[k]=c});
  return out;
}catch(e){return{}}}
function savePhotoZoneFromImg(it){
  if(!it||it.logo||it.isBg)return;
  const o=zoneOrientOf(it), pz=getPhotoZones();
  pz[o]={x:r(it.x,1),y:r(it.y,1),w:r(it.w,1),h:r(it.h,1),updatedAt:new Date().toISOString()};
  try{localStorage.setItem(PZONE_KEY,JSON.stringify(pz))}catch(e){toast('Không lưu được vùng đặt ảnh vào trình duyệt.');return}
  if(S.tplZone&&S.tplZone.orient===o)S.tplZone=null;
  ensureSafeCfg();S.safeCfg.orient=o;
  markLocalSettingsChanged();renderAll();
  toast(`Đã lưu vùng đặt ảnh ${o==='port'?'Dọc':'Ngang'} (${Math.round(it.w)}×${Math.round(it.h)} tại X ${r(it.x,1)}, Y ${r(it.y,1)}).`);
}
function resetPhotoZone(orient){
  const o=orient==='port'?'port':'land', pz=getPhotoZones();
  const hadSaved=!!pz[o], hadTpl=!!(S.tplZone&&S.tplZone.orient===o);
  if(hadSaved){delete pz[o];try{localStorage.setItem(PZONE_KEY,JSON.stringify(pz))}catch(e){}markLocalSettingsChanged()}
  if(hadTpl)S.tplZone=null;
  if(hadSaved||hadTpl){renderAll();toast(`Đã đưa vùng đặt ảnh ${o==='port'?'Dọc':'Ngang'} về mặc định gốc.`)}
}
function activeZoneBox(orient){
  const o=orient==='port'?'port':'land';
  if(S.tplZone&&S.tplZone.orient===o){const c=cleanZoneObj(S.tplZone);if(c)return Object.assign(c,{src:'tpl'})}
  const saved=getPhotoZones()[o];
  if(saved)return Object.assign({},saved,{src:'saved'});
  return Object.assign({},DEFAULT_ZONE,{src:'default'});
}
function zone(orient){return activeZoneBox(orient||(S.safeCfg?.orient||'land'))}
/* khớp vào vùng đặt ảnh (ưu tiên Template > Vùng lưu thủ công > Mặc định); hủy vai trò ảnh nền nếu có */
function fitItem(it,frac=1,off=0){const st=STORE.get(it.id);if(!st)return;
  const o=st.nh>st.nw?'port':'land', z=activeZoneBox(o);
  if(it.isBg)delete it.isBg;
  if(it.shAuto){it.sh.on=true;delete it.shAuto}
  const sc=Math.min(z.w/st.nw,z.h/st.nh)*frac;
  it.w=r(st.nw*sc,1);it.h=r(st.nh*sc,1);it.x=r(z.x+(z.w-it.w)/2+off,1);it.y=r(z.y+(z.h-it.h)/2+off,1)}
/* khớp khung canvas 1000×1000: đặt ảnh thành nền trang (isBg), đẩy xuống lớp đáy, tắt đổ bóng, không đếm vào ảnh sản phẩm */
function fitCanvas(it){const st=STORE.get(it.id);if(!st)return;
  const sc=Math.min(1000/st.nw,1000/st.nh);
  it.w=r(st.nw*sc,1);it.h=r(st.nh*sc,1);it.x=r((1000-it.w)/2,1);it.y=r((1000-it.h)/2,1);
  if(!it.logo){
    it.isBg=true; it.over=false;
    if(it.sh.on){it.sh.on=false;it.shAuto=true}
    const idx=S.images.indexOf(it);
    if(idx>0){S.images.splice(idx,1);S.images.unshift(it)}
  }}

/* ---------- thao tác chung ---------- */
const IMG_MAX_DIM=2200, IMG_HEAVY_BYTES=1200000;
function readFileAsDataUrl(f){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=()=>rej(new Error('read'));fr.onload=()=>res(fr.result);fr.readAsDataURL(f)})}
function prepareImageFile(f,keepOrig=false){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(f), im=new Image();
    const clean=()=>URL.revokeObjectURL(url);
    im.onerror=()=>{clean();rej(new Error('decode'))};
    im.onload=async()=>{
      const ow=im.naturalWidth, oh=im.naturalHeight;
      try{
        const isSvg=f.type==='image/svg+xml';
        const needResize=!keepOrig&&!isSvg&&Math.max(ow,oh)>IMG_MAX_DIM;
        const isHeavy=!keepOrig&&!isSvg&&f.size>IMG_HEAVY_BYTES;
        if(!needResize&&!isHeavy){
          const src=await readFileAsDataUrl(f);
          clean();res({src,nw:ow,nh:oh,ow,oh,optimized:false,kb:Math.round(f.size/1024)});return;
        }
        const sc=needResize?(IMG_MAX_DIM/Math.max(ow,oh)):1;
        const nw=Math.max(1,Math.round(ow*sc)), nh=Math.max(1,Math.round(oh*sc));
        const cv=document.createElement('canvas');cv.width=nw;cv.height=nh;
        const ctx=cv.getContext('2d');
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(im,0,0,nw,nh);
        let src=cv.toDataURL('image/webp',.92);
        if(!src.startsWith('data:image/webp')){
          src=(f.type==='image/jpeg')?cv.toDataURL('image/jpeg',.92):cv.toDataURL('image/png');
        }
        const estBytes=Math.round((src.length-src.indexOf(',')-1)*.75);
        if(!needResize&&estBytes>=f.size*.95){
          const origSrc=await readFileAsDataUrl(f);
          clean();res({src:origSrc,nw:ow,nh:oh,ow,oh,optimized:false,kb:Math.round(f.size/1024)});return;
        }
        clean();res({src,nw,nh,ow,oh,optimized:true,kb:Math.max(1,Math.round(estBytes/1024))});
      }catch(err){clean();rej(err)}
    };
    im.src=url;
  });
}
function addImageFiles(files){[...files].filter(f=>f.type.startsWith('image/')).forEach(async f=>{
  try{
    const d=await prepareImageFile(f,false);
    const id=uid();STORE.set(id,{src:d.src,nw:d.nw,nh:d.nh,name:f.name});
    const it={id,name:f.name.replace(/\.[^.]+$/,''),x:0,y:0,w:100,h:100,lock:true,sh:{on:true,blur:9,off:8,op:55},over:false,hide:false};
    const first=!photos().length, wasBlank=first&&!S.badges.length&&!S.texts.length;
    if(first){autoName(f.name);ensureSafeCfg();S.safeCfg.orient=d.nh>d.nw?'port':'land'}
    const off=first?0:photos().length*24;
    S.images.push(it);
    if(wasBlank&&isTplAuto()){const at=getActiveTemplate();if(at)applyTemplateData(at)}
    fitItem(it,first?1:.45,off);
    commit();renderAll();select({t:'img',id},true);
    if(d.optimized)toast(`Đã tối ưu ảnh (${d.ow}×${d.oh} → ${d.nw}×${d.nh} px · ~${d.kb} KB).`);
  }catch(err){toast(err?.message==='decode'?'Tập tin ảnh bị lỗi hoặc không hợp lệ: '+f.name:'Không đọc được tập tin ảnh: '+f.name)}
})}
let repTargetId=null;
function startReplaceImg(id){repTargetId=id;$('#fileRep').click()}
async function replaceImageFile(f,targetId){if(!f||!f.type.startsWith('image/'))return;
  const it=S.images.find(x=>x.id===targetId);if(!it)return;
  try{
    const d=await prepareImageFile(f,!!it.logo);
    const newId=uid(), nw=d.nw, nh=d.nh;
    const fn=f.name||'image.png';
    STORE.set(newId,{src:d.src,nw,nh,name:fn});
    const ow=it.w, oh=it.h, cx=it.x+ow/2, cy=it.y+oh/2, wasBg=!!it.isBg||(!it.logo&&ow>=998&&oh>=998);
    const isMain=!it.logo&&!wasBg&&photos()[0]?.id===it.id;
    it.id=newId; if(!it.logo)it.name=fn.replace(/\.[^.]+$/,'')||'image';
    if(it.logo){it.h=r(it.w*nh/nw,1)}
    else if(wasBg){delete it.bgLibId;fitCanvas(it)}
    else{const sc=Math.min(ow/nw,oh/nh);it.w=r(nw*sc,1);it.h=r(nh*sc,1);it.x=r(cx-it.w/2,1);it.y=r(cy-it.h/2,1)}
    if(isMain){ensureSafeCfg();S.safeCfg.orient=nh>nw?'port':'land';autoName(fn)}
    commit();renderAll();select({t:'img',id:newId},true);
    toast(it.logo?'Đã đổi ảnh logo mới.':wasBg?(d.optimized?`Đã đổi ảnh nền mới (tối ưu ${nw}×${nh} px · ~${d.kb} KB).`:'Đã đổi ảnh nền mới.'):(d.optimized?`Đã thay ảnh mới (tối ưu ${nw}×${nh} px · ~${d.kb} KB, giữ nguyên khung).`:'Đã thay ảnh mới (giữ nguyên khung bìa).'));
  }catch(err){toast(err?.message==='decode'?'Tập tin ảnh bị lỗi hoặc không hợp lệ: '+f.name:'Không đọc được tập tin ảnh: '+f.name)}
}
function resetCanvas(){
  const L=S.loupe, sf=S.safe, sc=Object.assign(defaultSafeCfg(),S.safeCfg||{},{orient:'land'});delete sc.exp;
  S=newState();S.safe=sf;S.safeCfg=sc;Object.assign(S.loupe,L,{on:false,placed:false});
  sel=sf?{t:'safe',id:'safe'}:null;$('#docname').value=lastAuto=NAME_DEF;
  commit();renderAll();toast('Đã xóa trắng canvas (Ctrl+Z để hoàn tác).');
}
const addText=()=>insertBlock('text');
function dupSel(){if(!sel||sel.t==='lens'||sel.t==='safe')return;const it=selItem();if(!it)return;const c=JSON.parse(JSON.stringify(it));c.id=uid();c.x=r(c.x+20,1);c.y=r(c.y+20,1);
  if(sel.t==='img'){const o=STORE.get(it.id);if(!o)return;STORE.set(c.id,o);S.images.push(c)}else arrOf(sel.t).push(c);commit();renderAll();select({t:sel.t,id:c.id})}
function delSel(){if(!sel||sel.t==='safe')return;
  if(sel.t==='lens'){setLoupeOn(false);sel=null;commit();renderAll();return}
  const arr=arrOf(sel.t),i=arr.findIndex(x=>x.id===sel.id);if(i<0)return;arr.splice(i,1);sel=null;commit();renderAll()}
function moveZ(dir){if(!sel||sel.t==='lens'||sel.t==='safe')return;const arr=arrOf(sel.t),i=arr.findIndex(x=>x.id===sel.id),j=i+dir;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];commit();renderAll()}
function toast(msg,actLabel,act,dur=6500){const t=$('#toast');$('#toastTx').textContent=msg;const b=$('#toastBtn');b.style.display=act?'':'none';if(act){b.textContent=actLabel;b.onclick=()=>{clearTimeout(t._h);t.classList.remove('on');act()}}
  t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),dur)}
/* ---------- ô nhập (bộ dựng giao diện) ---------- */
let syncers=[];
function syncFields(){syncers.forEach(f=>f())}
function light(){renderCanvas()}
function F(label,input,cls=''){return h('div',{class:'field '+cls},label?h('label',null,label):null,input)}
function numF(label,get,set,o={}){const i=h('input',{type:'number',step:o.step||1,min:o.min,max:o.max});
  const sync=()=>{if(document.activeElement!==i)i.value=r(get(),o.dec??1)};sync();syncers.push(sync);
  i.addEventListener('input',()=>{let v=parseFloat(i.value);if(!isNaN(v)){if(o.min!=null)v=Math.max(o.min,v);if(o.max!=null)v=Math.min(o.max,v);set(v);light();updateSel()}});
  i.addEventListener('change',()=>{commit();i.value=r(get(),o.dec??1)});return F(label,i)}
function txtF(label,get,set,o={}){const i=h(o.area?'textarea':'input',{type:'text',spellcheck:'false'});i.value=get();
  i.addEventListener('input',()=>{set(i.value);light();updateSel()});i.addEventListener('change',commit);syncers.push(()=>{if(document.activeElement!==i)i.value=get()});return F(label,i)}
function rangeF(label,get,set,min,max,step=1,unit=''){const v=h('span',{class:'v'},get()+unit),i=h('input',{type:'range',min,max,step,value:get()});
  i.addEventListener('input',()=>{set(+i.value);v.textContent=i.value+unit;light()});i.addEventListener('change',commit);syncers.push(()=>{i.value=get();v.textContent=get()+unit});
  return h('div',{class:'field'},h('div',{class:'lbl'},label,v),i)}
function switchF(label,get,set,after){const i=h('input',{type:'checkbox',checked:get()});i.addEventListener('change',()=>{set(i.checked);commit();light();if(after)after()});syncers.push(()=>{i.checked=get()});
  return h('div',{class:'sw'},h('span',null,label),h('span',{class:'switch'},i,h('i')))}
function colorF(label,get,set){const c=h('input',{type:'color',value:get()}),t=h('input',{type:'text',value:get(),maxlength:7,spellcheck:'false'});
  c.addEventListener('input',()=>{t.value=c.value;set(c.value);light()});c.addEventListener('change',commit);
  t.addEventListener('input',()=>{if(/^#[0-9a-f]{6}$/i.test(t.value)){c.value=t.value;set(t.value);light()}});t.addEventListener('change',commit);
  syncers.push(()=>{c.value=get();if(document.activeElement!==t)t.value=get()});return F(label,h('div',{class:'colorrow'},c,t))}
function segF(opts,get,set){const w=h('div',{class:'seg'});const draw=()=>$$('button',w).forEach((b,i)=>b.classList.toggle('on',opts[i][0]===get()));
  opts.forEach(([v,lab,ic])=>w.append(h('button',{type:'button',onclick:()=>{set(v);draw();commit();renderAll()}},ic?ico(ic):null,lab)));draw();return w}
function selF(label,opts,get,set,after){const s=h('select');opts.forEach(([v,l])=>s.append(h('option',{value:v},l)));s.value=get();s.addEventListener('change',()=>{set(s.value);commit();light();if(after)after()});return F(label,s)}
const sec=(title,...kids)=>h('div',{class:'sec'},title?h('h4',null,title):null,...kids);
