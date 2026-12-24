'use strict';
/* ---------- vẽ canvas ---------- */
function renderImages(){
  const below=$('#gImgBelow'),above=$('#gImgAbove'),present=new Set();
  S.images.forEach(it=>{const st=STORE.get(it.id);if(!st||!st.src)return;
    present.add(it.id);let el=imgEls.get(it.id);
    if(!el){el=document.createElementNS(SVGNS,'image');el.setAttributeNS(XL,'xlink:href',st.src);el.setAttribute('preserveAspectRatio','none');imgEls.set(it.id,el)}
    applyImg(it,el);(it.over?above:below).appendChild(el)});
  for(const[id,el]of imgEls)if(!present.has(id)){el.remove();imgEls.delete(id);const f=$('#sh-'+id);if(f)f.remove()}
}
function applyImg(it,el=imgEls.get(it.id)){if(!el)return;
  ['x','y'].forEach(k=>el.setAttribute(k,it[k]));el.setAttribute('width',it.w);el.setAttribute('height',it.h);
  el.style.display=it.hide?'none':'';
  let f=document.getElementById('sh-'+it.id);
  if(it.sh&&it.sh.on){if(!f){f=document.createElementNS(SVGNS,'filter');f.id='sh-'+it.id;f.setAttribute('x','-30%');f.setAttribute('y','-30%');f.setAttribute('width','160%');f.setAttribute('height','160%');f.setAttribute('color-interpolation-filters','sRGB');
      f.innerHTML='<feGaussianBlur in="SourceAlpha"/><feOffset/><feComponentTransfer><feFuncA type="linear"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>';$('#gFilters').appendChild(f)}
    f.children[0].setAttribute('stdDeviation',it.sh.blur);f.children[1].setAttribute('dx',it.sh.off);f.children[1].setAttribute('dy',it.sh.off);f.children[2].children[0].setAttribute('slope',it.sh.op/100);
    el.setAttribute('filter',`url(#sh-${it.id})`)}else{el.removeAttribute('filter');if(f)f.remove()}}
function renderTexts(){const g=$('#gTexts'),present=new Set();
  S.texts.forEach(it=>{present.add(it.id);let el=txEls.get(it.id);if(!el){el=document.createElementNS(SVGNS,'text');txEls.set(it.id,el)}
    const F=FONTS[it.font]||FONTS.rc,lines=String(it.text).split('\n');
    el.setAttribute('x',it.x);el.setAttribute('y',r(it.y+it.size*.82,2));el.setAttribute('font-size',it.size);el.setAttribute('fill',it.color);
    el.setAttribute('font-family',F.css);el.setAttribute('font-weight',F.w(it.bold));el.setAttribute('text-anchor',it.align);
    const key=it.text+'|'+it.x+'|'+it.size+'|'+it.lh;
    if(el.dataset.k!==key){el.dataset.k=key;el.textContent='';lines.forEach((ln,i)=>{const t=document.createElementNS(SVGNS,'tspan');t.setAttribute('x',it.x);if(i)t.setAttribute('dy',r(it.size*it.lh,2));t.textContent=ln||'\u00a0';el.appendChild(t)})}
    g.appendChild(el);
    let bg=bgEls.get(it.id);
    if(it.hide){el.style.display='none';if(bg)bg.style.display='none';return}
    el.style.display='';
    if(it.bg){if(!bg){bg=document.createElementNS(SVGNS,'rect');bgEls.set(it.id,bg)}const b=txBox(it);
      if(b){[['x',b.x],['y',b.y],['width',b.width],['height',b.height],['fill',it.bg],['rx',clamp(+it.rx||0,0,b.height/2)]].forEach(([k,v])=>bg.setAttribute(k,v));
        if(it.bd){bg.setAttribute('stroke',it.bd);bg.setAttribute('stroke-width',it.bw||1.5)}else{bg.removeAttribute('stroke');bg.removeAttribute('stroke-width')}
        bg.style.display='';g.insertBefore(bg,el)}}
    else if(bg){bg.remove();bgEls.delete(it.id)}});
  for(const m of [txEls,bgEls])for(const[id,el]of m)if(!present.has(id)){el.remove();m.delete(id)}}
/* khung bao của chữ; chữ có nền thì tính theo khung nền (an toàn trên Firefox khi ẩn) */
function txBox(it){const el=txEls.get(it.id);if(!el||it.hide||el.style.display==='none')return null;
  let b;try{b=el.getBBox()}catch(e){return null}
  const s=it.size;return it.bg?{x:b.x-s*.45,y:b.y-s*.15,width:b.width+s*.9,height:b.height+s*.3}:b}

/* ---------- HIỂN THỊ VÙNG (sàn che, an toàn, đặt ảnh ngang/dọc, có thể bị che, lưới tọa độ) ---------- */
function rulerSvg(){let o='';
  for(let v=50;v<1000;v+=50){const big=v%100===0,a=`stroke="#e0007a" stroke-width="${big?2:1}" stroke-opacity="${big?.75:.4}"`;
    o+=`<path d="M${v} 0V1000M0 ${v}H1000" fill="none" ${a}/>`}
  const t=(x,y,v,anchor)=>`<text x="${x}" y="${y}" text-anchor="${anchor||'middle'}" font-family="RCEmb,'Roboto Condensed',Arial,sans-serif" font-weight="800" font-size="24" fill="#b00060" stroke="#fff" stroke-width="5" paint-order="stroke">${v}</text>`;
  for(let v=100;v<1000;v+=100){
    for(const y of [28,868,940])o+=t(v,y,v);
    o+=t(4,v+8,v,'start')+t(996,v+8,v,'end')}
  for(let v=650;v<1000;v+=100)o+=t(v,968,v);
  return o+t(996,872,880,'end')+'<path d="M0 880H1000" stroke="#e0007a" stroke-width="3"/>'}
function photoGuideBox(orient){
  const o=orient==='port'?'port':'land', z=activeZoneBox(o);
  if(z.src==='tpl'||z.src==='saved')return{x:r(z.x,1),y:r(z.y,1),w:r(z.w,1),h:r(z.h,1),src:z.src};
  const rw=o==='port'?594:841, rh=o==='port'?841:594;
  const sc=Math.min(z.w/rw,z.h/rh);
  const w=r(rw*sc,1), h=r(rh*sc,1);
  return{x:r(z.x+(z.w-w)/2,1), y:r(z.y+(z.h-h)/2,1), w, h, src:'default'};
}
function safeMarkup(){
  ensureSafeCfg();
  const C=S.safeCfg;
  let o='';
  if(C.floor){
    o+='<defs><pattern id="safeHatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="rgba(220,30,30,.16)"/><rect width="5" height="14" fill="rgba(220,30,30,.22)"/></pattern></defs>';
  }
  if(C.maybe){
    o+='<rect x="0" y="100" width="115" height="90" fill="rgba(255,150,0,.22)"/>';
    o+='<rect x="650" y="100" width="350" height="90" fill="rgba(255,150,0,.16)"/>';
    o+='<g font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="18" fill="#8a4b00"><text x="57" y="140">CÓ THỂ</text><text x="57" y="164">BỊ CHE</text><text x="825" y="152">CÓ THỂ BỊ CHE · Y 100–190</text></g>';
    o+='<rect x="876" y="886" width="90" height="44" rx="22" fill="rgba(255,150,0,.26)" stroke="#b45309" stroke-width="2" stroke-dasharray="5 3"/>';
    o+='<text x="921" y="914" font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke" font-size="16" fill="#8a4b00">1/5 TIKTOK</text>';
  }
  if(C.safe){
    o+='<rect x="36" y="20" width="928" height="848" fill="none" stroke="#2e9d4f" stroke-width="2.2" stroke-dasharray="10 7"/>';
    o+='<text transform="translate(58 500) rotate(-90)" font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="20" fill="#1d6b34">VÙNG AN TOÀN · X 36–964 · Y 20–868</text>';
  }
  if(C.photo){
    const p=photoGuideBox(C.orient), x1=Math.round(p.x), y1=Math.round(p.y), x2=Math.round(p.x+p.w), y2=Math.round(p.y+p.h), W=Math.round(p.w), H=Math.round(p.h);
    const cl=20;
    o+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="rgba(124,58,237,.06)" stroke="#7C3AED" stroke-width="2.6" stroke-dasharray="10 6"/>`;
    o+=`<path d="M${p.x} ${r(p.y+cl,1)}V${p.y}H${r(p.x+cl,1)}M${r(p.x+p.w-cl,1)} ${p.y}H${r(p.x+p.w,1)}V${r(p.y+cl,1)}M${p.x} ${r(p.y+p.h-cl,1)}V${r(p.y+p.h,1)}H${r(p.x+cl,1)}M${r(p.x+p.w-cl,1)} ${r(p.y+p.h,1)}H${r(p.x+p.w,1)}V${r(p.y+p.h-cl,1)}" fill="none" stroke="#7C3AED" stroke-width="4" stroke-linecap="square"/>`;
    const lblY=p.y+28;
    const lblText=C.orient==='port'?`VÙNG ĐẶT ẢNH DỌC · ${W}×${H}`:`VÙNG ĐẶT ẢNH NGANG · X ${x1}–${x2} · Y ${y1}–${y2} (${W}×${H})`;
    o+=`<text x="${r(p.x+p.w/2,1)}" y="${r(lblY,1)}" font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="18" fill="#5B21B6">${lblText}</text>`;
    if(C.orient==='port'){
      o+=`<text x="${r(p.x+p.w/2,1)}" y="${r(lblY+24,1)}" font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="16" fill="#5B21B6">X ${x1}–${x2} · Y ${y1}–${y2}</text>`;
    }
  }
  if(C.floor){
    o+='<path d="M0 880H700L730 1000H0Z" fill="url(#safeHatch)" stroke="#c81e1e" stroke-width="3"/>';
    o+='<g font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="25" fill="#a80f0f"><text x="535" y="932">TIKTOK CHE</text><text x="535" y="968">X 0–700 · Y 880–1000</text></g>';
    o+='<rect x="0" y="884" width="362" height="116" fill="rgba(40,90,230,.55)" stroke="#1238a8" stroke-width="3"/>';
    o+='<g font-family="Arial" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke" font-size="25" fill="#0b2a85"><text x="181" y="932">SHOPEE CHE</text><text x="181" y="968">X 0–362 · Y 884–1000</text></g>';
  }
  if(C.ruler)o+=rulerSvg();
  return o;
}
function renderSafe(){
  ensureSafeCfg();
  const C=S.safeCfg, sv=$('#safe'), lg=$('#legend');
  sv.classList.toggle('on',!!S.safe);
  $('#bSafe').classList.toggle('on',!!S.safe);
  lg.classList.toggle('on',!!S.safe);
  if(!S.safe){sv.innerHTML='';lg.innerHTML='';return}
  sv.innerHTML=safeMarkup();
  const items=[];
  if(C.floor){
    items.push('<span><i style="background:rgba(220,30,30,.35)"></i>TikTok che</span>');
    items.push('<span><i style="background:rgba(40,90,230,.55)"></i>Shopee che</span>');
  }
  if(C.safe)items.push('<span><i style="border:2px dashed #2e9d4f"></i>vùng an toàn</span>');
  if(C.photo)items.push(`<span><i style="border:2px dashed #7C3AED;background:rgba(124,58,237,.12)"></i>đặt ảnh (${C.orient==='port'?'dọc':'ngang'})</span>`);
  if(C.maybe)items.push('<span><i style="background:rgba(255,150,0,.4)"></i>có thể bị che</span>');
  if(C.ruler)items.push('<span><i style="border:2px solid #e0007a"></i>lưới tọa độ</span>');
  lg.innerHTML=items.join('');
}
function toggleSafe(){
  S.safe=!S.safe;
  if(S.safe){sel={t:'safe',id:'safe'};rtab='sel'}
  else if(sel?.t==='safe')sel=null;
  commit();renderAll();
}
function safeFloorHit(p){return!!(S.safe&&S.safeCfg&&S.safeCfg.floor&&p.y>=880&&p.x<=730)}

function renderCanvas(){$('#bgRect').setAttribute('fill',S.bg);renderImages();renderBadges();renderTexts();renderLoupe();renderSafe();$('#empty').classList.toggle('on',!S.images.length&&!S.texts.length&&!(S.badges&&S.badges.length));updateSel()}

/* ---------- khung chọn + kéo thả ---------- */
function selItem(){if(!sel)return null;
  if(sel.t==='lens')return S.loupe.on?S.loupe:null;
  if(sel.t==='safe')return S.safe?S.safeCfg:null;
  return arrOf(sel.t).find(i=>i.id===sel.id)||null}
function selBox(){const it=selItem();if(!it||it.hide||sel.t==='lens'||sel.t==='safe')return null;
  if(sel.t==='img')return{x:it.x,y:it.y,w:it.w,h:it.h};
  if(sel.t==='bdg'){const b=badgeBox(it);return{x:b.x,y:b.y,w:b.width,h:b.height}}
  const b=txBox(it);return b?{x:b.x,y:b.y,w:b.width,h:b.height}:null}
function updateSel(){const b=selBox(),bx=$('#selbox');if(!b){bx.style.display='none';return}
  bx.style.display='block';bx.className=(sel.t==='txt'||sel.t==='bdg')?'text':'';bx.style.left=b.x*SC+'px';bx.style.top=b.y*SC+'px';bx.style.width=b.w*SC+'px';bx.style.height=b.h*SC+'px'}
function docPt(e){const rc=$('#stage').getBoundingClientRect();return{x:(e.clientX-rc.left)/SC,y:(e.clientY-rc.top)/SC}}
function hitTest(p){
  for(let i=S.texts.length-1;i>=0;i--){const it=S.texts[i];if(it.hide)continue;const b=txBox(it);if(!b)continue;
    if(p.x>=b.x-4&&p.x<=b.x+b.width+4&&p.y>=b.y-4&&p.y<=b.y+b.height+4)return{t:'txt',id:it.id}}
  for(let i=(S.badges||[]).length-1;i>=0;i--){const it=S.badges[i];if(it.hide)continue;const b=badgeBox(it);
    if(p.x>=b.x-4&&p.x<=b.x+b.width+4&&p.y>=b.y-4&&p.y<=b.y+b.height+4)return{t:'bdg',id:it.id}}
  const order=[...S.images.filter(i=>i.over),...S.images.filter(i=>!i.over)].reverse();   // phủ-dải ở trên, trong mỗi nhóm ảnh sau cao hơn
  for(const it of order){if(it.hide)continue;if(p.x>=it.x&&p.x<=it.x+it.w&&p.y>=it.y&&p.y<=it.y+it.h)return{t:'img',id:it.id}}
  return null}
let drag=null, keyTimer=null, loupeTimer=null;
function select(s,tab=true){sel=s;updateSel();renderLayers();renderRight(tab&&s?'sel':null)}
$('#hit').addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=docPt(e);
  if(S.loupe.on){const L=S.loupe;
    if(e.shiftKey){if(!(sel&&sel.t==='lens'))select({t:'lens',id:'lens'},true);drag={mode:'lensR',p0:p,r0:L.r,moved:false};$('#hit').setPointerCapture(e.pointerId);return}
    const part=lensHit(p);
    if(part==='m'){if(!(sel&&sel.t==='lens'))select({t:'lens',id:'lens'},true);drag={mode:'lensM',p0:p,o:{cx:L.cx,cy:L.cy},moved:false};$('#hit').style.cursor='grabbing';$('#hit').setPointerCapture(e.pointerId);return}
    if(part==='b'){if(!(sel&&sel.t==='lens'))select({t:'lens',id:'lens'},true);const g=lensLayout();drag={mode:'lensB',p0:p,o:{x:g.bx-g.sx,y:g.by-g.sy},moved:false};$('#hit').style.cursor='grabbing';$('#hit').setPointerCapture(e.pointerId);return}}
  const hit=hitTest(p);
  if(safeFloorHit(p)&&(!hit||hit.t==='img')){select({t:'safe',id:'safe'},true);return}
  if(!hit){if(S.safe){select({t:'safe',id:'safe'},true)}else{select(null,false);if(rtab==='sel')renderRight()}return}
  if(!(sel&&sel.id===hit.id))select(hit);const it=selItem(),b=selBox()||{x:it.x,y:it.y,w:0,h:0};
  drag={mode:'move',p0:p,o:{x:it.x,y:it.y,bx:b.x,by:b.y,bw:b.w,bh:b.h},moved:false};$('#hit').setPointerCapture(e.pointerId)});
$('#selbox').addEventListener('pointerdown',e=>{const hd=e.target.dataset.h;if(!hd)return;e.stopPropagation();const it=selItem();if(!it)return;const b=selBox();
  drag={mode:'resize',h:hd,p0:docPt(e),o:{x:b.x,y:b.y,w:b.w,h:b.h,size:it.size,s1:it.s1,s2:it.s2,gap:it.gap},moved:false};e.target.setPointerCapture(e.pointerId)});
/* đường gióng nam châm khi kéo (giữ Alt để tắt tạm thời) */
const SNAP_X=[{v:500,c:'#e0007a'},{v:36,c:'#2e9d4f'},{v:964,c:'#2e9d4f'},{v:0,c:'#3858e9'},{v:1000,c:'#3858e9'}];
const SNAP_Y=[{v:500,c:'#e0007a'},{v:20,c:'#2e9d4f'},{v:868,c:'#2e9d4f'},{v:0,c:'#3858e9'},{v:1000,c:'#3858e9'}];
function clearGuides(){const g=$('#guides');if(g)g.innerHTML=''}
function drawGuides(lines){const g=$('#guides');if(!g)return;
  g.innerHTML=lines.map(l=>l.ax==='x'?`<line x1="${l.v}" y1="0" x2="${l.v}" y2="1000" stroke="${l.c}" stroke-width="1.6" stroke-dasharray="6 4"/>`:
    `<line x1="0" y1="${l.v}" x2="1000" y2="${l.v}" stroke="${l.c}" stroke-width="1.6" stroke-dasharray="6 4"/>`).join('')}
function calcSnap(bx,by,bw,bh){const TH=7,gl=[];let sx=0,sy=0,bestX=TH+1,bestY=TH+1,hitX=null,hitY=null;
  const xs=[bx,bx+bw/2,bx+bw], ys=[by,by+bh/2,by+bh];
  for(const t of SNAP_X)for(const a of xs){const d=t.v-a;if(Math.abs(d)<bestX){bestX=Math.abs(d);sx=d;hitX=t}}
  for(const t of SNAP_Y)for(const a of ys){const d=t.v-a;if(Math.abs(d)<bestY){bestY=Math.abs(d);sy=d;hitY=t}}
  if(hitX)gl.push({ax:'x',v:hitX.v,c:hitX.c});if(hitY)gl.push({ax:'y',v:hitY.v,c:hitY.c});
  return{sx,sy,gl}}
function onMove(e){if(!drag)return;const p=docPt(e),dx=p.x-drag.p0.x,dy=p.y-drag.p0.y;
  if(drag.mode==='lensM'||drag.mode==='lensR'||drag.mode==='lensB'){const L=S.loupe;drag.moved=true;if(drag.mode==='lensM'){L.cx=drag.o.cx+dx;L.cy=drag.o.cy+dy}else if(drag.mode==='lensB')L.off={x:drag.o.x+dx,y:drag.o.y+dy};else L.r=drag.r0+dx;renderLoupe();syncFields();return}
  const it=selItem();if(!it)return;drag.moved=true;
  if(drag.mode==='move'){
    let sx=0,sy=0;
    if(!e.altKey&&drag.o.bw>0){const sn=calcSnap(drag.o.bx+dx,drag.o.by+dy,drag.o.bw,drag.o.bh);sx=sn.sx;sy=sn.sy;drawGuides(sn.gl)}else clearGuides();
    it.x=r(drag.o.x+dx+sx,1);it.y=r(drag.o.y+dy+sy,1);
  }else if(sel.t==='txt'){
    const proj=(dx*drag.o.w+dy*drag.o.h)/Math.max(drag.o.w*drag.o.w+drag.o.h*drag.o.h,100);
    it.size=r(clamp(drag.o.size*clamp(1+proj,.35,3),8,400),1);
  }else if(sel.t==='bdg'){
    const proj=(dx*drag.o.w+dy*drag.o.h)/Math.max(drag.o.w*drag.o.w+drag.o.h*drag.o.h,100);
    const k=clamp(1+proj,.45,2.6);
    it.s1=r(clamp(drag.o.s1*k,14,120),1);it.s2=r(clamp(drag.o.s2*k,12,100),1);
    if(drag.o.gap>0)it.gap=r(clamp(drag.o.gap*k,4,60),1);
  }else{const o=drag.o,hd=drag.h,lock=it.lock!==e.shiftKey,ar=o.w/o.h;let x=o.x,y=o.y,w=o.w,hh=o.h;
    if(hd.length===2){const sx=hd.includes('e')?1:-1;w=Math.max(20,o.w+sx*dx);if(lock)hh=w/ar;else hh=Math.max(20,o.h+(hd.includes('s')?1:-1)*dy);
      if(hd.includes('w'))x=o.x+o.w-w;if(hd.includes('n'))y=o.y+o.h-hh}
    else if(hd==='e')w=Math.max(20,o.w+dx);else if(hd==='w'){w=Math.max(20,o.w-dx);x=o.x+o.w-w}
    else if(hd==='s')hh=Math.max(20,o.h+dy);else{hh=Math.max(20,o.h-dy);y=o.y+o.h-hh}
    it.x=r(x,1);it.y=r(y,1);it.w=r(w,1);it.h=r(hh,1)}
  sel.t==='img'?applyImg(it):sel.t==='bdg'?renderBadges():renderTexts();
  if(sel.t==='bdg'&&S.safe)renderSafe();
  updateSel();syncFields()}
function onUp(){clearGuides();if(drag&&drag.moved){commit();renderLayers();if(sel?.t==='bdg'&&S.safe)renderSafe()}drag=null;$('#hit').style.cursor=''}
['#hit','#selbox'].forEach(s=>{$(s).addEventListener('pointermove',onMove);$(s).addEventListener('pointerup',onUp);$(s).addEventListener('pointercancel',onUp)});
$('#hit').addEventListener('dblclick',e=>{const hit=hitTest(docPt(e));if(hit&&(hit.t==='txt'||hit.t==='bdg')){renderRight('sel');const inp=$('#rbody textarea, #rbody input[type=text]');if(inp){inp.focus();inp.select()}}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($('#cmodal').classList.contains('on')){e.preventDefault();closeConfirm(false);return}
    if($('#modal').classList.contains('on')){e.preventDefault();$('#modal').classList.remove('on');return}
  }
  const tag=(e.target.tagName||'').toLowerCase(),typing=['input','textarea','select'].includes(tag);
  if((e.ctrlKey||e.metaKey)&&!typing){const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(k==='y'){e.preventDefault();redo();return}if(k==='d'&&sel){e.preventDefault();dupSel();return}}
  if(typing)return;if(loupeKeys(e))return;const it=selItem();if(!it)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel();return}
  if(e.key==='Escape'){select(null,false);return}
  if(sel.t==='safe')return;
  const st=e.shiftKey?10:1,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(mv){e.preventDefault();
    if(sel.t==='lens'){S.loupe.cx=r(S.loupe.cx+mv[0],1);S.loupe.cy=r(S.loupe.cy+mv[1],1);renderLoupe()}
    else{it.x=r(it.x+mv[0],1);it.y=r(it.y+mv[1],1);sel.t==='img'?applyImg(it):sel.t==='bdg'?renderBadges():renderTexts();if(sel.t==='bdg')renderSafe();updateSel()}
    syncFields();clearTimeout(keyTimer);keyTimer=setTimeout(commit,350)}});


/* ---------- KÍNH LÚP kiểu print-preview: kính nhỏ cố định làm "đầu ngắm" + vùng phóng tròn lớn đặt bên cạnh ---------- */
function lensLayout(){const L=S.loupe;L.r=clamp(+L.r||150,50,330);L.k=clamp(+L.k||3,1.5,6);const R=L.r,k=L.k,rs=R/k;
  const x0=L.safe?36:0,x1=L.safe?964:1000,y0=L.safe?20:0,y1=L.safe?880:1000;
  L.cx=clamp(L.cx,Math.max(x0,rs+4),Math.min(x1,996-rs));L.cy=clamp(L.cy,Math.max(y0,rs+4),Math.min(y1,996-rs));const sx=L.cx,sy=L.cy;
  let bx,by;
  if(L.off){bx=sx+L.off.x;by=sy+L.off.y}
  else{const d=R+rs+26;let best=null,bo=1e9;
    for(const a of [45,135,-45,-135,0,180,90,-90]){const rad=a*Math.PI/180,tx=sx+d*Math.cos(rad),ty=sy+d*Math.sin(rad),
        ov=Math.hypot(clamp(tx,x0+R,x1-R)-tx,clamp(ty,y0+R,y1-R)-ty);if(ov<.5){best=[tx,ty];break}if(ov<bo){bo=ov;best=[tx,ty]}}
    [bx,by]=best}
  bx=clamp(bx,x0+R,x1-R);by=clamp(by,y0+R,y1-R);
  return{sx,sy,bx,by,R,rs,k}}
function lensHit(p){const L=S.loupe;if(!L.on)return null;const g=lensLayout(),sq=L.shape==='sq';
  const inShape=(cx,cy,rr)=>sq?(Math.abs(p.x-cx)<=rr&&Math.abs(p.y-cy)<=rr):Math.hypot(p.x-cx,p.y-cy)<=rr;
  if(inShape(g.sx,g.sy,Math.max(g.rs,16)+4))return'm';
  if(L.handle){const a=handleSeg(g),vx=a.x2-a.x1,vy=a.y2-a.y1,t=clamp(((p.x-a.x1)*vx+(p.y-a.y1)*vy)/(vx*vx+vy*vy),0,1);
    if(Math.hypot(p.x-(a.x1+t*vx),p.y-(a.y1+t*vy))<=a.hw/2+8)return'm'}
  if(inShape(g.bx,g.by,g.R))return'b';return null}
function handleSeg(g){const L=S.loupe,x0=L.safe?36:0,x1=L.safe?964:1000,y0=L.safe?20:0,y1=L.safe?880:1000,rs=g.rs,len=Math.max(30,rs*1.1),hw=Math.max(9,rs*.22),m=hw/2+3,
    base=Math.atan2(g.sy-g.by,g.sx-g.bx);let best=null,bs=-1e9;
  for(const d of [0,30,-30,60,-60,90,-90,120,-120,150,-150,180]){const a=base+d*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),ex=g.sx+ux*(rs*.98+len),ey=g.sy+uy*(rs*.98+len),
      out=Math.max(x0+m-ex,ex-(x1-m),y0+m-ey,ey-(y1-m),0),hitB=Math.hypot(ex-g.bx,ey-g.by)<g.R+m?g.R+m-Math.hypot(ex-g.bx,ey-g.by):0,sc=-out*3-hitB;
    if(sc>bs){bs=sc;best={ux,uy}}if(out===0&&hitB===0)break}
  /* cán bắt đầu đúng mép vòng, đầu cắt phẳng với hai góc nằm trên vòng, nên không nhô vào trong tâm ngắm */
  const st=L.shape==='sq'?Math.min(rs/Math.max(Math.abs(best.ux),1e-6),rs/Math.max(Math.abs(best.uy),1e-6))*.93:Math.sqrt(Math.max(rs*rs-hw*hw/4,0));
  return{x1:g.sx+best.ux*st,y1:g.sy+best.uy*st,x2:g.sx+best.ux*(st+len),y2:g.sy+best.uy*(st+len),hw}}
function renderLoupe(){const gE=$('#gLoupe'),L=S.loupe;if(!L.on){gE.innerHTML='';return}
  const g=lensLayout(),{sx,sy,bx,by,R,rs,k}=g,sq=L.shape==='sq',tag=sq?'rect':'circle',col=esc(L.col),bgc=esc(S.bg),bw=L.bw,
    shp=(cx,cy,rr)=>sq?`x="${r(cx-rr,1)}" y="${r(cy-rr,1)}" width="${r(2*rr,1)}" height="${r(2*rr,1)}" rx="${r(rr*.28,1)}"`:`cx="${r(cx,1)}" cy="${r(cy,1)}" r="${r(rr,1)}"`,
    bG=shp(bx,by,R),mG=shp(sx,sy,rs),mw=Math.max(3,bw*.75);
  let o=`<defs><clipPath id="lpClip"><${tag} ${bG}/></clipPath><filter id="lpSh" x="-30%" y="-30%" width="170%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="8"/><feOffset dx="0" dy="6"/><feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  if(L.link){const dx=bx-sx,dy=by-sy,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;
    o+=`<line x1="${r(sx+ux*rs,1)}" y1="${r(sy+uy*rs,1)}" x2="${r(bx-ux*R,1)}" y2="${r(by-uy*R,1)}" stroke="#fff" stroke-width="${r(mw+4,1)}"/><line x1="${r(sx+ux*rs,1)}" y1="${r(sy+uy*rs,1)}" x2="${r(bx-ux*R,1)}" y2="${r(by-uy*R,1)}" stroke="${col}" stroke-width="${r(mw,1)}"/>`}
  o+=`<g${L.shadow?' filter="url(#lpSh)"':''}>`;
  let hd='';if(L.handle){const a=handleSeg(g),ln=(w,c)=>`<line x1="${r(a.x1,1)}" y1="${r(a.y1,1)}" x2="${r(a.x2,1)}" y2="${r(a.y2,1)}" stroke="${c}" stroke-width="${r(w,1)}" stroke-linecap="butt"/><circle cx="${r(a.x2,1)}" cy="${r(a.y2,1)}" r="${r(w/2,1)}" fill="${c}"/>`;hd=ln(a.hw+5,'#fff')+ln(a.hw,col)}
  o+=hd+`<${tag} ${bG} fill="${bgc}" stroke="#fff" stroke-width="${r(bw+6,1)}"/></g>`;
  o+=`<g clip-path="url(#lpClip)"><rect x="0" y="0" width="1000" height="1000" fill="${bgc}"/><g transform="translate(${r(bx,2)},${r(by,2)}) scale(${k}) translate(${r(-sx,2)},${r(-sy,2)})">`+
     ['gImgBelow','gImgAbove','gBadges','gTexts'].map(i=>`<use href="#${i}" xlink:href="#${i}"/>`).join('')+`</g></g>`;
  if(bw>0)o+=`<${tag} ${bG} fill="none" stroke="${col}" stroke-width="${bw}"/>`;
  o+=`<${tag} ${mG} fill="none" stroke="#fff" stroke-width="${r(mw+4,1)}"/><${tag} ${mG} fill="rgba(255,255,255,.08)" stroke="${col}" stroke-width="${r(mw,1)}"/>`;
  gE.innerHTML=o}
function setLoupeOn(v){const L=S.loupe;L.on=v;if(v&&!L.placed){const z=zone();L.cx=z.x+z.w/2;L.cy=z.y+z.h/2;L.off=null;L.placed=true}}
function toggleLoupe(){setLoupeOn(!S.loupe.on);
  if(S.loupe.on){sel={t:'lens',id:'lens'};rtab='sel'}else if(sel?.t==='lens')sel=null;
  commit();renderAll();
  if(S.loupe.on)toast('Kính lúp BẬT: bấm vào cán hoặc vòng kính để chỉnh · kéo để dời · Shift + kéo ngang đổi cỡ')}
function loupeKeys(e){if(e.ctrlKey||e.metaKey||e.altKey)return false;const L=S.loupe;
  if(e.key==='k'||e.key==='K'){e.preventDefault();toggleLoupe();return true}
  if(!L.on)return false;
  const m={'[':['s',-12],']':['s',12],'-':['k',-.25],'=':['k',.25],'+':['k',.25]}[e.key];if(!m)return false;e.preventDefault();
  if(m[0]==='s')L.r+=m[1];else L.k=r(L.k+m[1],2);renderLoupe();syncFields();clearTimeout(loupeTimer);loupeTimer=setTimeout(commit,350);return true}
$('#hit').addEventListener('pointermove',e=>{if(drag)return;const p=docPt(e);if(S.loupe.on){if(e.shiftKey){$('#hit').style.cursor='ew-resize';return}if(lensHit(p)){$('#hit').style.cursor='grab';return}}$('#hit').style.cursor=safeFloorHit(p)?'pointer':''});
$('#hit').addEventListener('wheel',e=>{const L=S.loupe;if(!L.on)return;if(!(e.shiftKey||lensHit(docPt(e))))return;e.preventDefault();
  const dl=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)>0?-1:1;
  if(e.shiftKey)L.r+=dl*12;else L.k=r(L.k+dl*.25,2);renderLoupe();syncFields();clearTimeout(loupeTimer);loupeTimer=setTimeout(commit,350)},{passive:false});
$('#bLoupe').onclick=toggleLoupe;
function inspLens(){const L=S.loupe;
  const hd=h('div',{class:'sec'},h('div',{class:'selhd'},h('h4',null,'Kính lúp phóng to'),h('div',{class:'acts'},
    ibtn('x','Tắt kính lúp (K)',()=>{setLoupeOn(false);if(sel?.t==='lens')sel=null;commit();renderAll()},'danger tip-l'))),
    h('p',{class:'hint',style:'margin-top:8px'},'Bấm vào cán, vòng kính nhỏ hoặc vùng phóng trên canvas để mở lại bảng chỉnh này. Kính lúp được vẽ thẳng vào ảnh PNG xuất ra.'));
  return[hd,
    sec('Kích thước & độ phóng',h('div',{class:'stack'},rangeF('Độ phóng',()=>L.k,v=>L.k=v,1.5,6,.1,'×'),rangeF('Đường kính vùng phóng',()=>Math.round(L.r*2),v=>L.r=v/2,100,660,2,'px'),
      F('Hình dạng',segF([['round','Tròn'],['sq','Bo vuông']],()=>L.shape,v=>L.shape=v)),
      h('p',{class:'hint'},'Kính nhỏ tự co theo độ phóng: phóng càng nhiều, kính chỉ càng nhỏ.'))),
    sec('Kiểu dáng',h('div',{class:'stack'},colorF('Màu viền & tay cầm',()=>L.col,v=>L.col=v),rangeF('Độ dày viền',()=>L.bw,v=>L.bw=v,0,20,1,'px'),
      switchF('Có tay cầm',()=>L.handle,v=>L.handle=v),switchF('Đường nối kính – vùng phóng',()=>L.link,v=>L.link=v),switchF('Đổ bóng',()=>L.shadow,v=>L.shadow=v),
      switchF('Giữ trong vùng an toàn của sàn',()=>L.safe,v=>L.safe=v))),
    sec('Vị trí & phím tắt',h('div',{class:'stack'},
      h('button',{class:'btn sm ghost full',onclick:()=>{L.off=null;commit();renderAll()}},ico('fitzone'),'Vùng phóng: tự chọn góc đẹp'),
      h('button',{class:'btn sm ghost full',onclick:()=>{const z=zone();L.cx=z.x+z.w/2;L.cy=z.y+z.h/2;L.off=null;L.placed=true;commit();renderAll()}},ico('ah'),'Đưa kính về giữa vùng ảnh'),
      h('p',{class:'hint'},'• Kéo kính nhỏ hoặc cán: chọn chỗ cần phóng',h('br'),'• Kéo vùng phóng: dời sang chỗ khác',h('br'),'• Shift + kéo ngang: đổi cỡ · Lăn chuột: đổi độ phóng',h('br'),'• K: bật/tắt · [ ] đổi cỡ · − = đổi độ phóng')))]}

function inspSafe(){
  ensureSafeCfg();
  const C=S.safeCfg, p=photoGuideBox(C.orient);
  const hd=h('div',{class:'sec'},h('div',{class:'selhd'},h('h4',null,'Hiển thị vùng'),h('div',{class:'acts'},
    ibtn('x','Tắt hiển thị vùng',()=>{S.safe=false;if(sel?.t==='safe')sel=null;commit();renderAll()},'danger tip-l'))),
    h('p',{class:'hint',style:'margin-top:8px'},'Bấm vào dải sàn che ở đáy, khoảng trống canvas hoặc thanh chú thích dưới cùng để mở lại bảng chỉnh này.'));
  const visSec=sec('Các vùng hiển thị',h('div',{class:'stack'},
    switchF('Vùng sàn che (Shopee / TikTok)',()=>C.floor,v=>C.floor=v,()=>renderAll()),
    switchF('Vùng an toàn nội dung',()=>C.safe,v=>C.safe=v,()=>renderAll()),
    switchF('Vùng đặt ảnh sản phẩm',()=>C.photo,v=>C.photo=v,()=>renderAll()),
    switchF('Vùng có thể bị che (Y 100–190 · 1/5)',()=>C.maybe,v=>C.maybe=v,()=>renderAll()),
    switchF('Lưới tọa độ',()=>!!C.ruler,v=>C.ruler=v,()=>renderAll())));
  const pzMode=p.src==='tpl'?'Đang dùng vùng từ Template đang áp.':p.src==='saved'?'Đang dùng vùng thủ công đã lưu.':'Đang dùng vùng mặc định gốc (chọn ảnh sản phẩm → “Lưu vùng” để tùy chỉnh).';
  const phSec=C.photo?sec('Khổ vùng đặt ảnh',h('div',{class:'stack'},
    segF([['land','Ngang','land'],['port','Dọc','port']],()=>C.orient,v=>C.orient=v),
    h('p',{class:'hint'},`Khung ${C.orient==='port'?'dọc':'ngang'}: X ${Math.round(p.x)}–${Math.round(p.x+p.w)}, Y ${Math.round(p.y)}–${Math.round(p.y+p.h)} (${Math.round(p.w)} × ${Math.round(p.h)} px). ${pzMode}`),
    (p.src==='tpl'||p.src==='saved')?h('button',{class:'btn sm danger full',type:'button',onclick:()=>resetPhotoZone(C.orient)},'Đặt lại vùng gốc'):null)):null;
  const expSec=sec('Gửi ảnh bản đồ vùng cho AI',h('div',{class:'stack'},
    switchF('Kèm lớp vùng khi Chép / Xuất PNG',()=>C.exp,v=>C.exp=v),
    h('p',{class:'hint'},'Mặc định TẮT để ảnh bìa xuất ra sạch đẹp. Bật lên rồi bấm nút Chép ảnh PNG ở thanh trên để dán bản đồ vùng 1000×1000 thẳng vào khung chat AI.')));
  return[hd,visSec,phSec,expSec].filter(Boolean)}
