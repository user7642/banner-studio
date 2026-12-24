'use strict';
/* ---------- THƯ VIỆN NỀN 1 CHẠM (IndexedDB + đồng bộ Firestore) ---------- */
const BG_CATS=[
  {k:'be',n:'Thiếu nhi & gia đình'},
  {k:'ht',n:'Học tập & văn hóa'},
  {k:'tt',n:'Thư pháp & truyền thống'},
  {k:'kt',n:'Biển báo & kỹ thuật'},
  {k:'dc',n:'Trang trí & nội thất'},
  {k:'tc',n:'Tường nghệ thuật thuần'}
];
const BG_DB_NAME='bannerStudioBgDB', BG_STORE_NAME='bgs', BG_MAX_DIM=1000, BG_BASE_KEY='bannerStudio.bgBase1', BG_DOC_WARN_BYTES=820000;
const defaultBgSync=()=>({status:'idle',toUp:0,toDelRemote:0,toDown:0,toDelLocal:0,note:''});
let bgLib=[], bgCat='be', bgBusy=false, bgDbProm=null;
let bgLocked=true; // Luôn khóa mặc định mỗi lần mở trang / F5 (KHÔNG lưu vào localStorage)
let bgRemoteCache=null, bgSync=defaultBgSync();

function bgItemBytes(it){return it&&it.src?(it.src.length+200):0}
function bgStats(list){
  const arr=Array.isArray(list)?list:[];
  let bytes=0, maxBytes=0;
  for(const it of arr){const b=bgItemBytes(it);bytes+=b;if(b>maxBytes)maxBytes=b}
  return{count:arr.length,bytes,maxBytes};
}
function fmtBytes(b){
  if(!b||b<=0)return'0 KB';
  if(b<1024*1024)return Math.max(1,Math.round(b/1024))+' KB';
  return (b/(1024*1024)).toFixed(1)+' MB';
}
function getBgBase(){try{const o=JSON.parse(localStorage.getItem(BG_BASE_KEY)||'null');return(o&&typeof o==='object'&&!Array.isArray(o))?o:null}catch(e){return null}}
function saveBgBase(list){
  try{
    const m={};
    (list||[]).forEach(x=>{if(x&&x.id)m[x.id]=x.updatedAt||''});
    localStorage.setItem(BG_BASE_KEY,JSON.stringify(m));
  }catch(e){}
}
function recomputeBgSync(){
  if(!getCloudAuth()){bgSync=defaultBgSync();updateCloudDots();return}
  const locMap=new Map(bgLib.map(x=>[x.id,x]));
  const base=getBgBase();
  if(bgRemoteCache===null){
    if(base){
      const allIds=new Set([...Object.keys(base),...locMap.keys()]);
      let locDiff=false;
      for(const id of allIds){
        const l=locMap.get(id), lTs=l?(l.updatedAt||''):null, bTs=base[id];
        if((bTs!==undefined?lTs!==bTs:lTs!==null)){locDiff=true;break}
      }
      if(locDiff)bgSync={status:'push',toUp:1,toDelRemote:0,toDown:0,toDelLocal:0,note:'Kho nền trên máy có thay đổi chưa đẩy lên Cloud — bấm ↑ để đẩy lên.'};
    }
    updateCloudDots();return;
  }
  const remMap=new Map(bgRemoteCache.map(x=>[x.id,x]));
  let locChanged=false, remChanged=false;
  const toUp=bgLib.filter(x=>!remMap.has(x.id)||remMap.get(x.id).updatedAt!==x.updatedAt).length;
  const toDelRemote=bgRemoteCache.filter(x=>!locMap.has(x.id)).length;
  const toDown=bgRemoteCache.filter(x=>!locMap.has(x.id)||locMap.get(x.id).updatedAt!==x.updatedAt).length;
  const toDelLocal=bgLib.filter(x=>!remMap.has(x.id)).length;
  if(!toUp&&!toDelRemote){
    saveBgBase(bgLib);
    bgSync={status:'ok',toUp:0,toDelRemote:0,toDown:0,toDelLocal:0,note:'Kho nền đã khớp với Cloud.'};
    updateCloudDots();
    return;
  }
  if(base){
    const allIds=new Set([...Object.keys(base),...locMap.keys(),...remMap.keys()]);
    for(const id of allIds){
      const bTs=base[id], l=locMap.get(id), r0=remMap.get(id);
      const lTs=l?(l.updatedAt||''):null, rTs=r0?(r0.updatedAt||''):null;
      const bHas=bTs!==undefined;
      if((bHas?lTs!==bTs:lTs!==null)&&lTs!==rTs)locChanged=true;
      if((bHas?rTs!==bTs:rTs!==null)&&rTs!==lTs)remChanged=true;
    }
  }else{
    if(bgLib.length>0&&bgRemoteCache.length===0)locChanged=true;
    else if(bgRemoteCache.length>0&&bgLib.length===0)remChanged=true;
    else{
      const locMax=bgLib.reduce((m,x)=>Math.max(m,tsNum(x.updatedAt)),0);
      const remMax=bgRemoteCache.reduce((m,x)=>Math.max(m,tsNum(x.updatedAt)),0);
      if(locMax>remMax)locChanged=true;
      else if(remMax>locMax)remChanged=true;
      else{locChanged=true;remChanged=true}
    }
  }
  let status='push', note='';
  if(locChanged&&remChanged){
    status='both';
    note='Cả máy này và Cloud đều có thay đổi kho nền (chọn ↑ đẩy lên hoặc ↓ kéo về).';
  }else if(remChanged){
    status='pull';
    note='Cloud có bản kho nền mới hơn — bấm ↓ để kéo về máy.';
  }else{
    status='push';
    note='Bản kho nền trên máy mới hơn — bấm ↑ để đẩy lên Cloud.';
  }
  bgSync={status,toUp,toDelRemote,toDown,toDelLocal,note};
  updateCloudDots();
}
function toggleBgLock(){
  bgLocked=!bgLocked;
  renderLeft();
  toast(bgLocked?'Đã khóa Thư viện nền (chặn xóa & kéo thả nhầm).':'Đã mở khóa Thư viện nền (có thể thêm hoặc xóa ảnh nền).');
}
function nextBgLibItem(){
  const list=bgLib.filter(x=>x.cat===bgCat);
  if(!list.length){toast(`Nhóm ${bgCat.toUpperCase()} chưa có ảnh nền nào.`);return}
  const curBg=S.images.find(i=>i.isBg);
  const idx=curBg?list.findIndex(x=>x.id===curBg.bgLibId):-1;
  const nextIdx=(idx+1)%list.length;
  applyBgLibItem(list[nextIdx]);
}

function openBgDB(){
  if(bgDbProm)return bgDbProm;
  bgDbProm=new Promise((res,rej)=>{
    if(!window.indexedDB){rej(new Error('no-idb'));return}
    const rq=indexedDB.open(BG_DB_NAME,1);
    rq.onupgradeneeded=()=>{const db=rq.result;if(!db.objectStoreNames.contains(BG_STORE_NAME))db.createObjectStore(BG_STORE_NAME,{keyPath:'id'})};
    rq.onsuccess=()=>res(rq.result);
    rq.onerror=()=>rej(rq.error||new Error('idb-open'));
  });
  return bgDbProm;
}
async function idbGetAllBgs(){
  const db=await openBgDB();
  return new Promise((res,rej)=>{
    const tx=db.transaction(BG_STORE_NAME,'readonly'), rq=tx.objectStore(BG_STORE_NAME).getAll();
    rq.onsuccess=()=>res(Array.isArray(rq.result)?rq.result:[]);
    rq.onerror=()=>rej(rq.error);
  });
}
async function idbPutBg(item){
  const db=await openBgDB();
  return new Promise((res,rej)=>{
    const tx=db.transaction(BG_STORE_NAME,'readwrite');
    tx.objectStore(BG_STORE_NAME).put(item);
    tx.oncomplete=()=>res();
    tx.onerror=()=>rej(tx.error);
  });
}
async function idbDelBg(id){
  const db=await openBgDB();
  return new Promise((res,rej)=>{
    const tx=db.transaction(BG_STORE_NAME,'readwrite');
    tx.objectStore(BG_STORE_NAME).delete(id);
    tx.oncomplete=()=>res();
    tx.onerror=()=>rej(tx.error);
  });
}
async function loadBgLib(){
  try{
    const list=await idbGetAllBgs();
    bgLib=list.sort((a,b)=>(a.updatedAt||'').localeCompare(b.updatedAt||''));
    recomputeBgSync();
    renderLeft();
  }catch(e){}
}
function compressBgFile(f){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(f), im=new Image();
    const clean=()=>URL.revokeObjectURL(url);
    im.onerror=()=>{clean();rej(new Error('decode'))};
    im.onload=()=>{
      try{
        const ow=im.naturalWidth, oh=im.naturalHeight;
        const sc=Math.min(1,BG_MAX_DIM/Math.max(ow,oh));
        const nw=Math.max(1,Math.round(ow*sc)), nh=Math.max(1,Math.round(oh*sc));
        const cv=document.createElement('canvas');cv.width=nw;cv.height=nh;
        const ctx=cv.getContext('2d');
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(im,0,0,nw,nh);
        let src=cv.toDataURL('image/webp',.88);
        if(!src.startsWith('data:image/webp'))src=cv.toDataURL('image/jpeg',.88);
        clean();res({src,nw,nh});
      }catch(err){clean();rej(err)}
    };
    im.src=url;
  });
}
async function addBgLibFiles(files,cat=bgCat){
  if(bgLocked){toast('Thư viện nền đang khóa — hãy mở khóa trước khi thêm ảnh nền.');return}
  const imgs=[...files].filter(f=>f.type.startsWith('image/'));
  if(!imgs.length)return;
  let added=0;
  for(const f of imgs){
    try{
      const d=await compressBgFile(f);
      const item={id:uid(),cat,name:f.name.replace(/\.[^.]+$/,''),src:d.src,nw:d.nw,nh:d.nh,updatedAt:new Date().toISOString()};
      await idbPutBg(item);
      bgLib.push(item);
      added++;
    }catch(e){}
  }
  if(added){
    recomputeBgSync();renderLeft();if(rtab==='doc')renderRight();
    toast(`Đã thêm ${added} ảnh nền vào nhóm ${cat.toUpperCase()}.`);
  }else toast('Không thêm được ảnh nền nào.');
}
async function removeBgLibItem(id){
  if(bgLocked)return;
  const idx=bgLib.findIndex(x=>x.id===id);
  if(idx<0)return;
  const gone=bgLib[idx];
  try{
    await idbDelBg(id);
    bgLib.splice(idx,1);
    recomputeBgSync();renderLeft();if(rtab==='doc')renderRight();
    toast(`Đã xóa ảnh nền “${gone.name}”.`,'Hoàn tác',async()=>{
      try{
        await idbPutBg(gone);
        if(!bgLib.some(x=>x.id===gone.id)){
          bgLib.splice(Math.min(idx,bgLib.length),0,gone);
        }
        recomputeBgSync();renderLeft();if(rtab==='doc')renderRight();
        toast(`Đã khôi phục ảnh nền “${gone.name}”.`);
      }catch(err){toast('Không khôi phục được ảnh nền.')}
    },5000);
  }catch(e){toast('Không xóa được ảnh nền.')}
}
async function clearBgCatGroup(){
  if(bgLocked)return;
  const cat=bgCat, list=bgLib.filter(x=>x.cat===cat);
  if(!list.length){toast(`Nhóm ${cat.toUpperCase()} hiện đang trống.`);return}
  const ok=await openConfirmModal(
    `Xóa toàn bộ nhóm ${cat.toUpperCase()}?`,
    `Sẽ xóa ${list.length} ảnh nền trong nhóm ${cat.toUpperCase()} khỏi máy này.`,
    [{head:`Nhóm ${cat.toUpperCase()} (${list.length} ảnh)`,items:list.map(x=>({k:'del',t:x.name}))}],
    'Xóa cả nhóm'
  );
  if(!ok)return;
  const snapshot=list.map(x=>Object.assign({},x));
  try{
    for(const it of snapshot)await idbDelBg(it.id);
    const delIds=new Set(snapshot.map(x=>x.id));
    bgLib=bgLib.filter(x=>!delIds.has(x.id));
    recomputeBgSync();renderLeft();if(rtab==='doc')renderRight();
    toast(`Đã xóa ${snapshot.length} ảnh nền nhóm ${cat.toUpperCase()}.`,'Hoàn tác',async()=>{
      try{
        for(const it of snapshot){
          await idbPutBg(it);
          if(!bgLib.some(x=>x.id===it.id))bgLib.push(it);
        }
        bgLib.sort((a,b)=>(a.updatedAt||'').localeCompare(b.updatedAt||''));
        recomputeBgSync();renderLeft();if(rtab==='doc')renderRight();
        toast(`Đã khôi phục ${snapshot.length} ảnh nền nhóm ${cat.toUpperCase()}.`);
      }catch(err){toast('Không khôi phục được nhóm ảnh nền.')}
    },5000);
  }catch(e){toast('Không xóa được nhóm ảnh nền.')}
}
function applyBgLibItem(item){
  if(!item||!item.src)return;
  const ex=S.images.find(i=>i.isBg);
  if(ex){
    const newId=uid();
    STORE.set(newId,{src:item.src,nw:item.nw,nh:item.nh,name:item.name});
    ex.id=newId; ex.name=item.name; ex.bgLibId=item.id; ex.hide=false;
    fitCanvas(ex);
  }else{
    const id=uid();
    STORE.set(id,{src:item.src,nw:item.nw,nh:item.nh,name:item.name});
    const it={id,name:item.name,bgLibId:item.id,x:0,y:0,w:1000,h:1000,lock:true,sh:{on:false,blur:9,off:8,op:55},over:false,hide:false,isBg:true};
    S.images.unshift(it);
    fitCanvas(it);
  }
  commit();renderAll();
}
function clearCanvasBg(){
  const idx=S.images.findIndex(i=>i.isBg);
  if(idx<0){toast('Canvas hiện chưa có ảnh nền.');return}
  const gone=S.images[idx];
  S.images.splice(idx,1);
  if(sel&&sel.t==='img'&&sel.id===gone.id)sel=null;
  commit();renderAll();toast('Đã bỏ ảnh nền (trở về nền màu trơn).');
}
const bgColUrl=uid=>{const cfg=requireCloudCfg();return`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}/apps/${CLOUD_APP}/bgLib`};
async function fetchRemoteBgDocs(auth){
  const docs=[]; let pageToken='';
  do{
    const url=bgColUrl(auth.uid)+'?pageSize=100'+(pageToken?'&pageToken='+encodeURIComponent(pageToken):'');
    const res=await fetch(url,{headers:{'Authorization':'Bearer '+auth.idToken}});
    if(res.status===404)return[];
    const j=await res.json();
    if(!res.ok)throw new Error(j?.error?.message||'Không đọc được thư viện nền từ Firestore.');
    if(Array.isArray(j.documents))docs.push(...j.documents);
    pageToken=j.nextPageToken||'';
  }while(pageToken);
  return docs.map(d=>{
    const f=d.fields||{}, id=d.name.split('/').pop();
    return{id,cat:f.cat?.stringValue||'be',name:f.name?.stringValue||id,src:f.src?.stringValue||'',nw:+(f.nw?.integerValue||1000),nh:+(f.nh?.integerValue||1000),updatedAt:f.updatedAt?.stringValue||''};
  }).filter(x=>x.src);
}
async function bgLibCheck(silent=true){
  if(!getCloudAuth()||!hasCloudCfg()||bgBusy)return;
  bgSync=Object.assign({},bgSync,{status:'busy'});updateCloudDots();if(!silent)renderLeft();
  try{
    const a=await ensureCloudToken();
    const remote=await fetchRemoteBgDocs(a);
    bgRemoteCache=remote;
    recomputeBgSync();
  }catch(e){
    bgSync=Object.assign(defaultBgSync(),{status:'offline',note:'Chưa kiểm tra được kho nền Cloud.'});
    updateCloudDots();
  }finally{renderLeft();if(rtab==='doc')renderRight()}
}
async function bgLibUploadCloud(){
  if(bgBusy)return; bgBusy=true; updateCloudDots(); renderLeft();
  try{
    const a=await ensureCloudToken();
    const remote=await fetchRemoteBgDocs(a);
    bgRemoteCache=remote;
    const remMap=new Map(remote.map(x=>[x.id,x])), locMap=new Map(bgLib.map(x=>[x.id,x]));
    const toUp=bgLib.filter(x=>!remMap.has(x.id)||remMap.get(x.id).updatedAt!==x.updatedAt);
    const toDel=remote.filter(x=>!locMap.has(x.id));
    if(!toUp.length&&!toDel.length){
      recomputeBgSync();
      toast('Thư viện nền trên Cloud đã khớp 100%.');return;
    }
    const heavy=toUp.find(x=>bgItemBytes(x)>950000);
    if(heavy)throw new Error(`Ảnh nền “${heavy.name}” (~${fmtBytes(bgItemBytes(heavy))}) vượt giới hạn ~1 MB/tài liệu của Firestore.`);
    const locSt=bgStats(bgLib);
    const items=[...toUp.map(x=>({k:'add',t:`[${x.cat.toUpperCase()}] ${x.name}`})),...toDel.map(x=>({k:'del',t:`[${x.cat.toUpperCase()}] ${x.name}`}))];
    bgBusy=false; updateCloudDots(); renderLeft();
    const ok=await openConfirmModal('Tải thư viện nền lên Firebase?',`Firebase sẽ tải lên ${toUp.length} ảnh, xóa ${toDel.length} ảnh · Tổng sau đồng bộ: ${locSt.count} ảnh (~${fmtBytes(locSt.bytes)}).`,[{head:'Chi tiết thay đổi trên Firebase',items}],'Đồng ý tải lên');
    if(!ok)return;
    bgBusy=true; updateCloudDots(); renderLeft();
    for(const it of toUp){
      const body={fields:{cat:{stringValue:it.cat},name:{stringValue:it.name},src:{stringValue:it.src},nw:{integerValue:String(it.nw)},nh:{integerValue:String(it.nh)},updatedAt:{stringValue:it.updatedAt}}};
      const res=await fetch(`${bgColUrl(a.uid)}/${encodeURIComponent(it.id)}`,{method:'PATCH',headers:{'Content-Type':'application/json','Authorization':'Bearer '+a.idToken},body:JSON.stringify(body)});
      if(!res.ok)throw new Error('Lỗi khi tải lên ảnh nền: '+it.name);
    }
    for(const it of toDel){
      const res=await fetch(`${bgColUrl(a.uid)}/${encodeURIComponent(it.id)}`,{method:'DELETE',headers:{'Authorization':'Bearer '+a.idToken}});
      if(!res.ok&&res.status!==404)throw new Error('Lỗi khi xóa ảnh nền cũ trên Cloud.');
    }
    bgRemoteCache=bgLib.map(x=>Object.assign({},x));
    saveBgBase(bgLib);
    recomputeBgSync();
    toast(`Đã đồng bộ lên Cloud (+${toUp.length}, −${toDel.length} ảnh nền).`);
  }catch(e){toast(e.message||'Lỗi tải thư viện nền lên Cloud.')}
  finally{bgBusy=false;updateCloudDots();renderLeft();if(rtab==='doc')renderRight()}
}
async function bgLibDownloadCloud(){
  if(bgBusy)return; bgBusy=true; updateCloudDots(); renderLeft();
  try{
    const a=await ensureCloudToken();
    const remote=await fetchRemoteBgDocs(a);
    bgRemoteCache=remote;
    if(!remote.length){recomputeBgSync();toast('Chưa có ảnh nền nào trên Cloud. Hãy bấm Tải lên trước.');return}
    const locMap=new Map(bgLib.map(x=>[x.id,x])), remMap=new Map(remote.map(x=>[x.id,x]));
    const toDown=remote.filter(x=>!locMap.has(x.id)||locMap.get(x.id).updatedAt!==x.updatedAt);
    const toDelLocal=bgLib.filter(x=>!remMap.has(x.id));
    if(!toDown.length&&!toDelLocal.length){
      recomputeBgSync();
      toast('Thư viện nền trên máy đã khớp 100% với Cloud.');return;
    }
    const remSt=bgStats(remote);
    const items=[...toDown.map(x=>({k:'add',t:`[${x.cat.toUpperCase()}] ${x.name}`})),...toDelLocal.map(x=>({k:'del',t:`[${x.cat.toUpperCase()}] ${x.name}`}))];
    bgBusy=false; updateCloudDots(); renderLeft();
    const ok=await openConfirmModal('Tải thư viện nền từ Firebase?',`Máy này sẽ tải về ${toDown.length} ảnh${toDelLocal.length?`, gỡ ${toDelLocal.length} ảnh không còn trên Cloud`:''} · Kho Cloud: ${remSt.count} ảnh (~${fmtBytes(remSt.bytes)}).`,[{head:'Chi tiết đồng bộ về máy',items}],'Đồng ý tải về');
    if(!ok)return;
    bgBusy=true; updateCloudDots(); renderLeft();
    for(const it of toDown){await idbPutBg(it)}
    for(const it of toDelLocal){await idbDelBg(it.id)}
    saveBgBase(remote);
    await loadBgLib();
    recomputeBgSync();
    toast(`Đã đồng bộ từ Cloud (+${toDown.length}${toDelLocal.length?`, −${toDelLocal.length}`:''} ảnh nền).`);
  }catch(e){toast(e.message||'Lỗi tải thư viện nền từ Cloud.')}
  finally{bgBusy=false;updateCloudDots();renderLeft();if(rtab==='doc')renderRight()}
}
