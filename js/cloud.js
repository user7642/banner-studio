'use strict';
/* ---------- Template (lưu nhiều mẫu, chọn 1 mẫu Active làm mặc định) ---------- */
const TPL_OLD_KEY='bannerStudio.tpl1', TPLS_KEY='bannerStudio.tpls1', TPL_AUTO_KEY='bannerStudio.tplAuto';
function getTplStore(){
  try{
    const raw=localStorage.getItem(TPLS_KEY);
    if(raw){const o=JSON.parse(raw);if(o&&Array.isArray(o.list))return{activeId:o.activeId||o.list[0]?.id||null,list:o.list}}
    const old=JSON.parse(localStorage.getItem(TPL_OLD_KEY)||'null');
    if(old&&typeof old==='object'){
      const item=Object.assign({id:uid(),name:'Mẫu mặc định cũ'},old);
      const st={activeId:item.id,list:[item]};
      localStorage.setItem(TPLS_KEY,JSON.stringify(st));localStorage.removeItem(TPL_OLD_KEY);
      return st;
    }
  }catch(e){}
  return{activeId:null,list:[]};
}
function saveTplStore(st,silent=false){try{localStorage.setItem(TPLS_KEY,JSON.stringify(st));if(!silent)markLocalSettingsChanged();return true}catch(e){return false}}
function getActiveTemplate(){const st=getTplStore();return st.list.find(x=>x.id===st.activeId)||st.list[0]||null}
const isTplAuto=()=>{try{return localStorage.getItem(TPL_AUTO_KEY)==='1'}catch(e){return false}};
function setTplAuto(v,silent=false){try{localStorage.setItem(TPL_AUTO_KEY,v?'1':'0');if(!silent)markLocalSettingsChanged()}catch(e){}}
function captureTemplateSnapshot(){
  const p=photos().find(i=>!i.hide)||photos()[0];
  let photoZone=null;
  if(p){photoZone={orient:zoneOrientOf(p),x:r(p.x,1),y:r(p.y,1),w:r(p.w,1),h:r(p.h,1)}}
  else if(S.tplZone){const c=cleanZoneObj(S.tplZone);if(c)photoZone=Object.assign({orient:S.tplZone.orient==='port'?'port':'land'},c)}
  else{const o=S.safeCfg?.orient==='port'?'port':'land', saved=getPhotoZones()[o];if(saved)photoZone={orient:o,x:saved.x,y:saved.y,w:saved.w,h:saved.h}}
  return{
    bg:S.bg,
    badges:JSON.parse(JSON.stringify(S.badges||[])),
    texts:JSON.parse(JSON.stringify(S.texts||[])),
    logos:S.images.filter(i=>i.logo).map(({x,y,w,h,lock,over,hide})=>({x,y,w,h,lock,over,hide})),
    photoZone
  };
}
function suggestTemplateName(){
  const b=(S.badges||[]).find(x=>!x.hide)||S.badges?.[0];
  const o=imgOrient();
  const dir=(o==='port'||(!o&&S.safeCfg?.orient==='port'))?'Dọc':o==='sq'?'Vuông':'Ngang';
  return (b?badgeMeta(b.style).name:'Khung bìa')+' · '+dir;
}
function addTemplate(rawName){
  const nm=String(rawName||'').trim()||suggestTemplateName();
  const st=getTplStore(), snap=captureTemplateSnapshot();
  const item=Object.assign({id:uid(),name:nm,updatedAt:new Date().toISOString()},snap);
  st.list.push(item); st.activeId=item.id;
  if(saveTplStore(st)){renderRight();toast(`Đã lưu Template “${nm}” và đặt làm mặc định.`)}
  else toast('Không lưu được Template vào trình duyệt.');
}
function applyTemplateData(tpl){
  if(!tpl)return;
  S.bg=tpl.bg||'#ffffff';
  S.badges=(tpl.badges||[]).map(b=>Object.assign(JSON.parse(JSON.stringify(b)),{id:uid()}));
  S.texts=(tpl.texts||[]).map(t=>Object.assign(JSON.parse(JSON.stringify(t)),{id:uid()}));
  const pz=tpl.photoZone&&cleanZoneObj(tpl.photoZone);
  S.tplZone=pz?Object.assign({orient:tpl.photoZone.orient==='port'?'port':'land'},pz):null;
  if(S.tplZone&&!photos().length){ensureSafeCfg();S.safeCfg.orient=S.tplZone.orient}
  const m=getLogo();
  if(Array.isArray(tpl.logos)&&(tpl.logos.length===0||m)){
    S.images=S.images.filter(i=>!i.logo);
    if(m)tpl.logos.forEach(lg=>{
      const id=uid();STORE.set(id,{...m});
      S.images.push(Object.assign({id,name:'Logo TVD-Store',logo:true,sh:{on:false,blur:9,off:8,op:55},over:true,hide:false},lg));
    });
  }
}
function activateTemplate(id){
  const st=getTplStore(), tpl=st.list.find(x=>x.id===id);if(!tpl)return;
  st.activeId=tpl.id; saveTplStore(st);
  applyTemplateData(tpl); commit(); renderAll();
  toast(`Đang dùng Template “${tpl.name}” làm mặc định.`);
}
function overwriteTemplate(id){
  const st=getTplStore(), idx=st.list.findIndex(x=>x.id===id);if(idx<0)return;
  const old=st.list[idx];
  st.list[idx]=Object.assign({id:old.id,name:old.name,updatedAt:new Date().toISOString()},captureTemplateSnapshot());
  if(saveTplStore(st)){renderRight();toast(`Đã cập nhật đè Template “${old.name}”.`)}
  else toast('Không cập nhật được Template.');
}
function deleteTemplate(id){
  const st=getTplStore(), idx=st.list.findIndex(x=>x.id===id);if(idx<0)return;
  const [gone]=st.list.splice(idx,1);
  if(st.activeId===id)st.activeId=st.list[0]?.id||null;
  if(!st.list.length)setTplAuto(false);
  saveTplStore(st); renderRight();
  toast(`Đã xóa Template “${gone.name}”.`);
}
const LOCAL_MOD_KEY='bannerStudio.settingsMod1', CLOUD_BASE_KEY='bannerStudio.cloudBase1';
const getLocalMod=()=>{try{return localStorage.getItem(LOCAL_MOD_KEY)||''}catch(e){return''}};
const setLocalMod=iso=>{try{if(iso)localStorage.setItem(LOCAL_MOD_KEY,iso);else localStorage.removeItem(LOCAL_MOD_KEY)}catch(e){}};
const getCloudBase=()=>{try{return localStorage.getItem(CLOUD_BASE_KEY)||''}catch(e){return''}};
const setCloudBase=sig=>{try{if(sig)localStorage.setItem(CLOUD_BASE_KEY,sig);else localStorage.removeItem(CLOUD_BASE_KEY)}catch(e){}};

function buildSettingsData(freshTs=false){
  let loupe=null, safeCfg=null, safeOn=false;
  try{loupe=JSON.parse(localStorage.getItem('bannerStudio.loupe2')||'null')}catch(e){}
  try{safeCfg=JSON.parse(localStorage.getItem('bannerStudio.safeCfg1')||'null')}catch(e){}
  try{safeOn=localStorage.getItem('bannerStudio.safeOn1')==='1'}catch(e){}
  return{type:'bannerStudioSettings',v:1,updatedAt:freshTs?new Date().toISOString():(getLocalMod()||''),badgeDefs:getBadgeDefs(),photoZones:getPhotoZones(),templates:getTplStore(),tplAuto:isTplAuto(),logo:getLogo(),loupe,safeCfg,safeOn};
}
function applySettingsData(o,fromCloud=false){
  if(!o||o.type!=='bannerStudioSettings')throw new Error('bad');
  if(o.badgeDefs&&typeof o.badgeDefs==='object'&&!Array.isArray(o.badgeDefs))localStorage.setItem(BADGE_DEF_KEY,JSON.stringify(o.badgeDefs));
  else if(fromCloud)localStorage.removeItem(BADGE_DEF_KEY);
  if(o.photoZones&&typeof o.photoZones==='object'&&!Array.isArray(o.photoZones)){
    const clean={};['land','port'].forEach(k=>{const c=cleanZoneObj(o.photoZones[k]);if(c)clean[k]=c});
    localStorage.setItem(PZONE_KEY,JSON.stringify(clean));
  }else if(fromCloud)localStorage.removeItem(PZONE_KEY);
  if(o.templates&&Array.isArray(o.templates.list))localStorage.setItem(TPLS_KEY,JSON.stringify({activeId:o.templates.activeId||o.templates.list[0]?.id||null,list:o.templates.list}));
  else if(fromCloud)localStorage.removeItem(TPLS_KEY);
  if(typeof o.tplAuto==='boolean')setTplAuto(o.tplAuto,true);
  if(o.logo&&o.logo.src){logoMem=o.logo;try{localStorage.setItem(LOGO_KEY,JSON.stringify(o.logo))}catch(e){}}
  else if(fromCloud){logoMem=null;try{localStorage.removeItem(LOGO_KEY)}catch(e){}}
  if(o.loupe&&typeof o.loupe==='object')localStorage.setItem('bannerStudio.loupe2',JSON.stringify(o.loupe));
  if(o.safeCfg&&typeof o.safeCfg==='object')localStorage.setItem('bannerStudio.safeCfg1',JSON.stringify(o.safeCfg));
  if(typeof o.safeOn==='boolean')localStorage.setItem('bannerStudio.safeOn1',o.safeOn?'1':'0');
  if(fromCloud)setLocalMod(o.updatedAt||new Date().toISOString());
  else markLocalSettingsChanged();
  loadPrefs(); renderAll();
  return{nb:Object.keys(getBadgeDefs()).length,nt:getTplStore().list.length};
}
function exportSettings(){
  dl(new Blob([JSON.stringify(buildSettingsData(true))],{type:'application/json'}),'banner-studio-cai-dat.json');
  toast('Đã xuất file sao lưu cài đặt (.json).');
}
function importSettings(f){
  if(!f)return;
  const fr=new FileReader();
  fr.onerror=()=>toast('Không đọc được tập tin cài đặt.');
  fr.onload=()=>{try{
    const {nb,nt}=applySettingsData(JSON.parse(fr.result),false);
    toast(`Đã nạp cài đặt (${nb} chuẩn badge, ${nt} Template).`);
  }catch(err){toast('Tập tin cài đặt không hợp lệ.')}};
  fr.readAsText(f);
}

/* ---------- Đồng bộ Cloud thủ công (Firebase REST · người dùng tự nhập API Key & Project ID) ---------- */
const CLOUD_APP='banner-studio';
const CLOUD_AUTH_KEY='bannerStudio.cloudAuth1', CLOUD_MAIL_KEY='bannerStudio.cloudMail1', CLOUD_CFG_KEY='bannerStudio.cloudCfg1';
let cloudBusy=false, cloudStatus='idle', cloudNote='', cloudCache=undefined, cloudReport=null, cloudAccOpen=false;
const getCloudCfg=()=>{try{const o=JSON.parse(localStorage.getItem(CLOUD_CFG_KEY)||'null');return{apiKey:String(o?.apiKey||'').trim(),projectId:String(o?.projectId||'').trim()}}catch(e){return{apiKey:'',projectId:''}}};
const saveCloudCfg=(apiKey,projectId)=>{const c={apiKey:String(apiKey||'').trim(),projectId:String(projectId||'').trim()};try{localStorage.setItem(CLOUD_CFG_KEY,JSON.stringify(c))}catch(e){}return c};
const hasCloudCfg=()=>{const c=getCloudCfg();return!!(c.apiKey&&c.projectId)};
function requireCloudCfg(){const c=getCloudCfg();if(!c.apiKey||!c.projectId)throw new Error('Chưa nhập API Key và Project ID Firebase.');return c}
const getCloudAuth=()=>{try{const o=JSON.parse(localStorage.getItem(CLOUD_AUTH_KEY)||'null');return(o&&o.uid&&o.refreshToken)?o:null}catch(e){return null}};
const saveCloudAuth=o=>{try{if(o)localStorage.setItem(CLOUD_AUTH_KEY,JSON.stringify(o));else localStorage.removeItem(CLOUD_AUTH_KEY)}catch(e){}};
const getCloudMail=()=>{try{return localStorage.getItem(CLOUD_MAIL_KEY)||''}catch(e){return''}};
const fmtTime=iso=>{if(!iso)return'';const d=new Date(iso);if(isNaN(d))return'';const p=n=>String(n).padStart(2,'0');return`${p(d.getHours())}:${p(d.getMinutes())} · ${p(d.getDate())}/${p(d.getMonth()+1)}`};
const tsNum=iso=>{const t=Date.parse(iso||'');return isNaN(t)?0:t};

function canon(v,stripKeys=['updatedAt']){
  if(v===null||typeof v!=='object')return v;
  if(Array.isArray(v))return v.map(x=>canon(x,stripKeys));
  const out={};
  Object.keys(v).sort().forEach(k=>{if(!stripKeys.includes(k)&&v[k]!==undefined)out[k]=canon(v[k],stripKeys)});
  return out;
}
function canonStr(v,stripKeys=['updatedAt']){return JSON.stringify(canon(v,stripKeys))}
function normPrefsObj(o,def){const r0=Object.assign({},def);if(o&&typeof o==='object')for(const k in def)if(o[k]!==undefined)r0[k]=o[k];return r0}
function normalizeSettings(raw){
  const o=(raw&&typeof raw==='object')?raw:{};
  const bd=(o.badgeDefs&&typeof o.badgeDefs==='object'&&!Array.isArray(o.badgeDefs))?o.badgeDefs:{};
  const pz={};
  if(o.photoZones&&typeof o.photoZones==='object'&&!Array.isArray(o.photoZones)){
    ['land','port'].forEach(k=>{const c=cleanZoneObj(o.photoZones[k]);if(c)pz[k]=c});
  }
  const tl=(o.templates&&Array.isArray(o.templates.list))?o.templates.list.filter(x=>x&&typeof x==='object'&&x.id):[];
  const act=tl.some(x=>x.id===o.templates?.activeId)?o.templates.activeId:(tl[0]?.id||null);
  const lg=(o.logo&&o.logo.src)?{src:o.logo.src,nw:o.logo.nw,nh:o.logo.nh,name:o.logo.name||'',updatedAt:o.logo.updatedAt||''}:null;
  const defL={r:150,k:3,shape:'round',bw:6,col:'#083A44',shadow:true,handle:true,link:false,safe:true};
  const defS={floor:true,safe:true,photo:true,orient:'land',maybe:false,ruler:false};
  return{
    type:'bannerStudioSettings',v:1,updatedAt:o.updatedAt||'',
    badgeDefs:bd, photoZones:pz, templates:{activeId:act,list:tl}, tplAuto:!!o.tplAuto, logo:lg,
    loupe:normPrefsObj(o.loupe,defL), safeCfg:normPrefsObj(o.safeCfg,defS)
  };
}
function settingsSig(raw){
  const n=normalizeSettings(raw);
  const tpls=[...n.templates.list].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  return canonStr({badgeDefs:n.badgeDefs,photoZones:n.photoZones,templates:{activeId:n.templates.activeId,list:tpls},tplAuto:n.tplAuto,logo:n.logo,loupe:n.loupe,safeCfg:n.safeCfg});
}
function diffDirection(srcRaw,dstRaw){
  const src=normalizeSettings(srcRaw), dst=normalizeSettings(dstRaw);
  const items=[]; let add=0, upd=0, del=0;
  const sm=new Map(src.templates.list.map(x=>[x.id,x])), dm=new Map(dst.templates.list.map(x=>[x.id,x]));
  src.templates.list.forEach(t=>{
    const d=dm.get(t.id);
    if(!d){add++;items.push({k:'add',t:`Template: ${t.name}`})}
    else if(canonStr(t)!==canonStr(d)){upd++;items.push({k:'upd',t:`Template: ${t.name}`})}
  });
  dst.templates.list.forEach(t=>{
    if(!sm.has(t.id)){del++;items.push({k:'del',t:`Template: ${t.name}`})}
  });
  if(src.templates.activeId!==dst.templates.activeId&&sm.has(src.templates.activeId)&&dm.has(src.templates.activeId)){
    const nm=sm.get(src.templates.activeId)?.name||'';
    upd++;items.push({k:'upd',t:`Template mặc định: ${nm}`});
  }
  BADGE_STYLES.forEach(st=>{
    const sb=src.badgeDefs[st.key], db=dst.badgeDefs[st.key];
    if(sb&&!db){add++;items.push({k:'add',t:`Chuẩn Badge: ${st.name}`})}
    else if(!sb&&db){del++;items.push({k:'del',t:`Chuẩn Badge: ${st.name}`})}
    else if(sb&&db&&canonStr(sb)!==canonStr(db)){upd++;items.push({k:'upd',t:`Chuẩn Badge: ${st.name}`})}
  });
  [['land','Ngang'],['port','Dọc']].forEach(([k,lbl])=>{
    const sz=src.photoZones[k], dz=dst.photoZones[k];
    if(sz&&!dz){add++;items.push({k:'add',t:`Vùng đặt ảnh (${lbl})`})}
    else if(!sz&&dz){del++;items.push({k:'del',t:`Vùng đặt ảnh (${lbl})`})}
    else if(sz&&dz&&canonStr(sz)!==canonStr(dz)){upd++;items.push({k:'upd',t:`Vùng đặt ảnh (${lbl})`})}
  });
  if(src.logo&&!dst.logo){add++;items.push({k:'add',t:`Logo (${src.logo.name||'TVD-Store'})`})}
  else if(!src.logo&&dst.logo){del++;items.push({k:'del',t:'Logo TVD-Store'})}
  else if(src.logo&&dst.logo&&src.logo.src!==dst.logo.src){upd++;items.push({k:'upd',t:`Logo (${src.logo.name||'TVD-Store'})`})}
  if(src.tplAuto!==dst.tplAuto){upd++;items.push({k:'upd',t:`Tự áp Template: ${src.tplAuto?'Bật':'Tắt'}`})}
  if(canonStr(src.loupe)!==canonStr(dst.loupe)){upd++;items.push({k:'upd',t:'Cài đặt Kính lúp'})}
  if(canonStr(src.safeCfg)!==canonStr(dst.safeCfg)){upd++;items.push({k:'upd',t:'Cài đặt Hiển thị vùng'})}
  return{add,upd,del,total:add+upd+del,items};
}
function diffSummaryText(d,targetLabel){
  const p=[];
  if(d.add)p.push(`thêm ${d.add}`);
  if(d.upd)p.push(`sửa ${d.upd}`);
  if(d.del)p.push(`bỏ ${d.del}`);
  return `${targetLabel} sẽ ${p.length?p.join(', '):'không đổi'}`;
}
function mergeSettingsData(localRaw,remoteRaw){
  const loc=normalizeSettings(localRaw), rem=normalizeSettings(remoteRaw);
  const locT=tsNum(loc.updatedAt), remT=tsNum(rem.updatedAt), remNewer=remT>locT;
  const tMap=new Map(), tList=[];
  loc.templates.list.forEach(t=>{const c=JSON.parse(JSON.stringify(t));tMap.set(c.id,c);tList.push(c)});
  rem.templates.list.forEach(rt=>{
    const ex=tMap.get(rt.id);
    if(!ex){
      const dup=tList.find(x=>x.name===rt.name&&canonStr(x,['id','updatedAt'])===canonStr(rt,['id','updatedAt']));
      if(!dup){const c=JSON.parse(JSON.stringify(rt));tMap.set(c.id,c);tList.push(c)}
    }else if(canonStr(ex)!==canonStr(rt)){
      const lt=tsNum(ex.updatedAt)||locT, rtt=tsNum(rt.updatedAt)||remT;
      if(rtt>lt){const c=JSON.parse(JSON.stringify(rt));tMap.set(c.id,c);tList[tList.findIndex(x=>x.id===c.id)]=c}
    }
  });
  let activeId=remNewer?(rem.templates.activeId||loc.templates.activeId):(loc.templates.activeId||rem.templates.activeId);
  if(!tList.some(x=>x.id===activeId))activeId=tList[0]?.id||null;

  const badgeDefs={};
  const keys=new Set([...Object.keys(loc.badgeDefs),...Object.keys(rem.badgeDefs)]);
  keys.forEach(k=>{
    const lb=loc.badgeDefs[k], rb=rem.badgeDefs[k];
    if(lb&&!rb)badgeDefs[k]=JSON.parse(JSON.stringify(lb));
    else if(!lb&&rb)badgeDefs[k]=JSON.parse(JSON.stringify(rb));
    else if(lb&&rb){
      if(canonStr(lb)===canonStr(rb))badgeDefs[k]=JSON.parse(JSON.stringify(lb));
      else{
        const lt=tsNum(lb.updatedAt)||locT, rt=tsNum(rb.updatedAt)||remT;
        badgeDefs[k]=JSON.parse(JSON.stringify(rt>lt?rb:lb));
      }
    }
  });

  const photoZones={};
  ['land','port'].forEach(k=>{
    const lz=loc.photoZones[k], rz=rem.photoZones[k];
    if(lz&&!rz)photoZones[k]=JSON.parse(JSON.stringify(lz));
    else if(!lz&&rz)photoZones[k]=JSON.parse(JSON.stringify(rz));
    else if(lz&&rz){
      if(canonStr(lz)===canonStr(rz))photoZones[k]=JSON.parse(JSON.stringify(lz));
      else{
        const lt=tsNum(lz.updatedAt)||locT, rt=tsNum(rz.updatedAt)||remT;
        photoZones[k]=JSON.parse(JSON.stringify(rt>lt?rz:lz));
      }
    }
  });

  let logo=null;
  if(loc.logo&&!rem.logo)logo=JSON.parse(JSON.stringify(loc.logo));
  else if(!loc.logo&&rem.logo)logo=JSON.parse(JSON.stringify(rem.logo));
  else if(loc.logo&&rem.logo){
    const lt=tsNum(loc.logo.updatedAt)||locT, rt=tsNum(rem.logo.updatedAt)||remT;
    logo=JSON.parse(JSON.stringify(rt>lt?rem.logo:loc.logo));
  }
  return{
    type:'bannerStudioSettings',v:1,updatedAt:new Date().toISOString(),
    badgeDefs,photoZones,templates:{activeId,list:tList},
    tplAuto:remNewer?rem.tplAuto:loc.tplAuto,
    logo,
    loupe:JSON.parse(JSON.stringify(remNewer?rem.loupe:loc.loupe)),
    safeCfg:JSON.parse(JSON.stringify(remNewer?rem.safeCfg:loc.safeCfg))
  };
}
function analyzeCloudState(localData,remoteData){
  const locSig=settingsSig(localData);
  if(!remoteData){
    const hasLocal=Object.keys(localData.badgeDefs||{}).length>0||Object.keys(localData.photoZones||{}).length>0||(localData.templates?.list||[]).length>0||!!localData.logo;
    const up=diffDirection(localData,{});
    return{status:hasLocal?'diff':'ok',hint:hasLocal?'Chưa có bản lưu trên Cloud: nên Tải lên.':'Chưa có dữ liệu trên Cloud và máy này.',up,down:diffDirection({},localData)};
  }
  const remSig=settingsSig(remoteData);
  if(locSig===remSig){
    return{status:'ok',hint:`Đã khớp với Cloud${remoteData.updatedAt?' ('+fmtTime(remoteData.updatedAt)+')':''}.`,up:diffDirection(localData,remoteData),down:diffDirection(remoteData,localData)};
  }
  const up=diffDirection(localData,remoteData), down=diffDirection(remoteData,localData);
  const base=getCloudBase();
  let hint;
  if(base&&locSig===base)hint='Firebase có bản mới: nên Tải về.';
  else if(base&&remSig===base)hint='Máy này có thay đổi mới: nên Tải lên.';
  else if(up.add>0&&down.add>0)hint='Cả 2 bên đều có mục mới: nên Hợp nhất.';
  else if(tsNum(remoteData.updatedAt)>tsNum(localData.updatedAt))hint='Firebase có bản mới: nên Tải về.';
  else hint='Máy này mới hơn hoặc khác Cloud: xem đối chiếu rồi chọn hướng đồng bộ.';
  return{status:'diff',hint,up,down};
}
function updateCloudDots(){
  const auth=getCloudAuth(), cfgOk=hasCloudCfg(), st=auth?(cfgOk?cloudStatus:'diff'):'none';
  const bgDiff=auth&&cfgOk&&(bgSync.status==='push'||bgSync.status==='pull'||bgSync.status==='both');
  const bgBusyNow=auth&&cfgOk&&(bgSync.status==='busy'||bgBusy);
  const docCls=st==='ok'?'ok':st==='diff'?'diff':st==='busy'?'busy':'';
  const topCls=(st==='diff'||bgDiff)?'diff':(st==='busy'||bgBusyNow)?'busy':st==='ok'?'ok':'';
  const bgMetaTip=(auth&&bgRemoteCache!==null)?` · Kho nền Cloud: ${bgStats(bgRemoteCache).count} ảnh (~${fmtBytes(bgStats(bgRemoteCache).bytes)})`:'';
  const cfg=getCloudCfg(), projLbl=cfg.projectId?` (${cfg.projectId})`:' (Firebase)';
  const tip=!auth?'Đồng bộ Cloud · Chưa đăng nhập':!cfgOk?'Đồng bộ Cloud · Cần nhập API Key & Project ID':(st==='diff'||bgDiff)?`Đồng bộ Cloud · Có thay đổi chưa đồng bộ${bgMetaTip}`:(st==='busy'||bgBusyNow)?'Đồng bộ Cloud · Đang kiểm tra...':st==='ok'?`Đồng bộ Cloud · Đã khớp với Firebase${bgMetaTip}`:`Đồng bộ Cloud${projLbl}`;
  const dd=$('#docDot');if(dd)dd.className='cdot'+(docCls?' '+docCls:'');
  const cd=$('#cloudDot');if(cd)cd.className='cdot'+(topCls?' '+topCls:'');
  const bc=$('#bCloud');if(bc)bc.setAttribute('data-tip',tip);
}
function markLocalSettingsChanged(){
  setLocalMod(new Date().toISOString());
  if(!getCloudAuth()||cloudCache===undefined)return;
  const an=analyzeCloudState(buildSettingsData(false),cloudCache);
  cloudStatus=an.status;
  cloudNote=an.hint;
  cloudReport=(an.status==='diff')?an:null;
  updateCloudDots();
  if(rtab==='doc')renderRight();
}

function renderDiffItems(items,limit=10){
  const ul=h('ul',{class:'cdiff-list'});
  items.slice(0,limit).forEach(x=>{
    const sym=x.k==='add'?'+':x.k==='del'?'−':'~', cls=x.k==='add'?'cd-add':x.k==='del'?'cd-del':'cd-upd';
    ul.append(h('li',null,h('span',{class:cls},sym),h('span',null,x.t)));
  });
  if(items.length>limit)ul.append(h('li',null,h('span',{class:'hint'},`… và ${items.length-limit} mục khác`)));
  return ul;
}
let cmResolve=null;
function closeConfirm(ok){const m=$('#cmodal');m.classList.remove('on');const fn=cmResolve;cmResolve=null;if(fn)fn(ok)}
$('#cmCancel').onclick=()=>closeConfirm(false);
$('#cmOk').onclick=()=>closeConfirm(true);
$('#cmodal').addEventListener('click',e=>{if(e.target.id==='cmodal')closeConfirm(false)});
function openConfirmModal(title,sub,sections,okLabel='Đồng ý'){
  return new Promise(res=>{
    cmResolve=res;
    $('#cmTitle').textContent=title;
    $('#cmSub').textContent=sub;
    const box=$('#cmBox');box.replaceChildren();
    sections.forEach(s=>{
      const d=h('div',null,s.head?h('b',null,s.head):null,s.items.length?renderDiffItems(s.items,14):h('p',{class:'hint'},'Không có thay đổi.'));
      box.append(d);
    });
    $('#cmOk').textContent=okLabel;
    $('#cmodal').classList.add('on');
  });
}

function fbErrMsg(code){
  const m={INVALID_LOGIN_CREDENTIALS:'Sai email hoặc mật khẩu.',EMAIL_NOT_FOUND:'Không tìm thấy tài khoản email này.',INVALID_PASSWORD:'Mật khẩu không đúng.',INVALID_EMAIL:'Email không đúng định dạng.',TOO_MANY_ATTEMPTS_TRY_LATER:'Thử sai quá nhiều lần, vui lòng đợi vài phút.',USER_DISABLED:'Tài khoản đã bị khóa.'};
  return m[code]||(code?`Lỗi Firebase: ${code}`:'Không kết nối được máy chủ Firebase.');
}
async function cloudLogin(email,password,apiKey,projectId){
  const cfg=(apiKey!==undefined||projectId!==undefined)?saveCloudCfg(apiKey,projectId):getCloudCfg();
  const em=String(email||'').trim(), pw=String(password||'');
  if(!cfg.apiKey||!cfg.projectId){toast('Hãy nhập đầy đủ API Key và Project ID Firebase.');return}
  if(!em||!pw){toast('Hãy nhập đầy đủ Email và Mật khẩu.');return}
  if(cloudBusy)return; cloudBusy=true; cloudStatus='busy'; updateCloudDots(); renderRight();
  try{
    const res=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(cfg.apiKey)}`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw,returnSecureToken:true})});
    const j=await res.json();
    if(!res.ok)throw new Error(fbErrMsg(j?.error?.message));
    const auth={uid:j.localId,email:j.email||em,idToken:j.idToken,refreshToken:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000-60000};
    saveCloudAuth(auth);
    try{localStorage.setItem(CLOUD_MAIL_KEY,auth.email)}catch(e){}
    cloudAccOpen=false;
    toast(`Đã đăng nhập Cloud (${auth.email}).`);
    cloudBusy=false;
    await cloudCheck(true);
    return;
  }catch(e){cloudStatus='idle';toast(e.message||'Không đăng nhập được.')}
  finally{cloudBusy=false;updateCloudDots();renderRight()}
}
async function saveCloudCfgOnly(apiKey,projectId){
  const cfg=saveCloudCfg(apiKey,projectId);
  if(!cfg.apiKey||!cfg.projectId){toast('Hãy nhập đầy đủ API Key và Project ID Firebase.');updateCloudDots();renderRight();return}
  cloudAccOpen=false;
  updateCloudDots(); renderRight();
  toast(`Đã lưu cấu hình Firebase (${cfg.projectId}).`);
  if(getCloudAuth())await cloudCheck(false);
}
function cloudLogout(){
  saveCloudAuth(null); cloudCache=undefined; cloudReport=null; cloudStatus='idle'; cloudNote=''; cloudAccOpen=false;
  bgRemoteCache=null; bgSync=defaultBgSync();
  updateCloudDots(); renderLeft(); renderRight(); toast('Đã đăng xuất Cloud.');
}
async function ensureCloudToken(){
  const cfg=requireCloudCfg();
  const a=getCloudAuth(); if(!a)throw new Error('Bạn chưa đăng nhập Cloud.');
  if(a.idToken&&a.exp&&Date.now()<a.exp)return a;
  const res=await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(cfg.apiKey)}`,{
    method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.refreshToken)});
  const j=await res.json();
  if(!res.ok){saveCloudAuth(null);cloudStatus='idle';updateCloudDots();throw new Error('Phiên đăng nhập hết hạn, hãy đăng nhập lại.')}
  const na={uid:j.user_id||a.uid,email:a.email,idToken:j.id_token,refreshToken:j.refresh_token||a.refreshToken,exp:Date.now()+(+j.expires_in||3600)*1000-60000};
  saveCloudAuth(na); return na;
}
const cloudDocUrl=uid=>{const cfg=requireCloudCfg();return`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}/apps/${CLOUD_APP}`};
async function fetchCloudRemote(){
  const a=await ensureCloudToken();
  const res=await fetch(cloudDocUrl(a.uid),{headers:{'Authorization':'Bearer '+a.idToken}});
  if(res.status===404)return{auth:a,remote:null};
  const j=await res.json();
  if(!res.ok)throw new Error(j?.error?.message||'Không đọc được dữ liệu từ Firestore.');
  const raw=j?.fields?.payload?.stringValue;
  if(!raw)return{auth:a,remote:null};
  const parsed=JSON.parse(raw);
  if(!parsed.updatedAt&&j?.fields?.updatedAt?.stringValue)parsed.updatedAt=j.fields.updatedAt.stringValue;
  return{auth:a,remote:parsed};
}
async function pushCloudData(auth,data){
  const payload=JSON.stringify(data);
  if(payload.length>900000)throw new Error('Dữ liệu cài đặt (có thể do Logo quá lớn) vượt ngưỡng 900 KB của Firestore.');
  const body={fields:{payload:{stringValue:payload},updatedAt:{stringValue:data.updatedAt},app:{stringValue:CLOUD_APP}}};
  const res=await fetch(cloudDocUrl(auth.uid),{method:'PATCH',headers:{'Content-Type':'application/json','Authorization':'Bearer '+auth.idToken},body:JSON.stringify(body)});
  const j=await res.json();
  if(!res.ok)throw new Error(j?.error?.message||'Không tải lên được Firestore (kiểm tra Rules).');
}
async function cloudCheck(silent=false){
  if(!getCloudAuth()||cloudBusy)return;
  if(!hasCloudCfg()){
    cloudStatus='idle';cloudNote='Nhập API Key & Project ID Firebase để bật đồng bộ Cloud.';cloudAccOpen=true;
    updateCloudDots();if(!silent)toast(cloudNote);if(rtab==='doc'||!silent)renderRight();return;
  }
  cloudBusy=true; cloudStatus='busy'; updateCloudDots(); if(!silent)renderRight();
  try{
    const {remote}=await fetchCloudRemote();
    cloudCache=remote;
    const loc=buildSettingsData(false), an=analyzeCloudState(loc,remote);
    cloudStatus=an.status; cloudNote=an.hint;
    if(an.status==='ok'){setCloudBase(settingsSig(loc));cloudReport=null}
    else cloudReport=an;
    await bgLibCheck(true);
    if(!silent)toast(an.hint);
  }catch(e){
    cloudStatus='offline';
    cloudNote=silent?'Chưa kiểm tra được Cloud (ngoại tuyến).':(e.message||'Không kết nối được Cloud.');
    if(!silent)toast(cloudNote);
  }finally{cloudBusy=false;updateCloudDots();renderLeft();if(rtab==='doc'||!silent)renderRight()}
}
async function cloudUploadPrompt(){
  if(cloudBusy)return; cloudBusy=true; updateCloudDots(); renderRight();
  try{
    const {auth,remote}=await fetchCloudRemote();
    cloudCache=remote;
    const loc=buildSettingsData(true);
    const an=analyzeCloudState(loc,remote);
    if(an.status==='ok'){
      cloudStatus='ok';cloudNote=an.hint;cloudReport=null;setCloudBase(settingsSig(loc));
      toast('Dữ liệu trên Cloud đã khớp 100%, không cần tải lên.');return;
    }
    cloudBusy=false; renderRight();
    const ok=await openConfirmModal(
      'Tải lên và thay bản trên Firebase?',
      diffSummaryText(an.up,'Firebase')+(remote?.updatedAt?` · Bản Cloud hiện tại: ${fmtTime(remote.updatedAt)}`:' · Chưa có bản lưu trên Cloud'),
      [{head:`↑ ${diffSummaryText(an.up,'Firebase')}`,items:an.up.items}],
      'Đồng ý tải lên'
    );
    if(!ok)return;
    cloudBusy=true; renderRight();
    await pushCloudData(auth,loc);
    setLocalMod(loc.updatedAt); setCloudBase(settingsSig(loc));
    cloudCache=loc; cloudStatus='ok'; cloudReport=null;
    cloudNote=`Đã tải lên lúc ${fmtTime(loc.updatedAt)}.`;
    const nb=Object.keys(loc.badgeDefs||{}).length, nt=(loc.templates?.list||[]).length;
    toast(`Đã tải lên Cloud (${nb} chuẩn badge, ${nt} Template).`);
  }catch(e){toast(e.message||'Lỗi tải lên Cloud.')}
  finally{cloudBusy=false;updateCloudDots();renderRight()}
}
async function cloudDownloadPrompt(){
  if(cloudBusy)return; cloudBusy=true; updateCloudDots(); renderRight();
  try{
    const {remote}=await fetchCloudRemote();
    cloudCache=remote;
    if(!remote)throw new Error('Chưa có dữ liệu banner-studio trên Cloud. Hãy bấm Tải lên trước.');
    const loc=buildSettingsData(false), an=analyzeCloudState(loc,remote);
    if(an.status==='ok'){
      cloudStatus='ok';cloudNote=an.hint;cloudReport=null;setCloudBase(settingsSig(loc));
      toast('Cài đặt trên máy đã khớp 100% với Cloud.');return;
    }
    cloudBusy=false; renderRight();
    const ok=await openConfirmModal(
      'Tải về và thay cài đặt máy này?',
      diffSummaryText(an.down,'Máy này')+(remote.updatedAt?` · Bản Cloud: ${fmtTime(remote.updatedAt)}`:''),
      [{head:`↓ ${diffSummaryText(an.down,'Máy này')}`,items:an.down.items}],
      'Đồng ý tải về'
    );
    if(!ok)return;
    cloudBusy=true; renderRight();
    const {nb,nt}=applySettingsData(remote,true);
    setCloudBase(settingsSig(remote));
    cloudCache=remote; cloudStatus='ok'; cloudReport=null;
    cloudNote=`Đã tải xuống bản ${fmtTime(remote.updatedAt)||'mới nhất'}.`;
    toast(`Đã đồng bộ từ Cloud (${nb} chuẩn badge, ${nt} Template).`);
  }catch(e){toast(e.message||'Lỗi tải xuống Cloud.')}
  finally{cloudBusy=false;updateCloudDots();renderRight()}
}
async function cloudMergePrompt(){
  if(cloudBusy)return; cloudBusy=true; updateCloudDots(); renderRight();
  try{
    const {auth,remote}=await fetchCloudRemote();
    cloudCache=remote;
    if(!remote)throw new Error('Chưa có dữ liệu trên Cloud để hợp nhất. Hãy bấm Tải lên trước.');
    const loc=buildSettingsData(false), an=analyzeCloudState(loc,remote);
    if(an.status==='ok'){
      cloudStatus='ok';cloudNote=an.hint;cloudReport=null;setCloudBase(settingsSig(loc));
      toast('Hai bên đã khớp 100%, không cần hợp nhất.');return;
    }
    const merged=mergeSettingsData(loc,remote);
    const dLoc=diffDirection(merged,loc), dRem=diffDirection(merged,remote);
    cloudBusy=false; renderRight();
    const ok=await openConfirmModal(
      'Hợp nhất cài đặt máy này và Firebase?',
      'Gộp tất cả Template và chuẩn Badge riêng của cả 2 bên (trùng mục lấy bản mới hơn) rồi đồng bộ lên Cloud.',
      [
        {head:`↓ ${diffSummaryText(dLoc,'Máy này')}`,items:dLoc.items},
        {head:`↑ ${diffSummaryText(dRem,'Firebase')}`,items:dRem.items}
      ],
      'Đồng ý hợp nhất'
    );
    if(!ok)return;
    cloudBusy=true; renderRight();
    const {nb,nt}=applySettingsData(merged,true);
    await pushCloudData(auth,merged);
    setCloudBase(settingsSig(merged));
    cloudCache=merged; cloudStatus='ok'; cloudReport=null;
    cloudNote=`Đã hợp nhất lúc ${fmtTime(merged.updatedAt)}.`;
    toast(`Đã hợp nhất 2 chiều (${nb} chuẩn badge, ${nt} Template).`);
  }catch(e){toast(e.message||'Lỗi hợp nhất Cloud.')}
  finally{cloudBusy=false;updateCloudDots();renderRight()}
}
function jumpToCloud(){
  rtab='doc'; renderRight();
  const el=$('#cloudSec');
  if(el){
    el.scrollIntoView({behavior:'smooth',block:'nearest'});
    el.classList.add('flash');
    setTimeout(()=>el.classList.remove('flash'),900);
  }
}
