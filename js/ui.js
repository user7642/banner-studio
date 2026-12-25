'use strict';
/* ---------- panel PHẢI ---------- */
let rtab='doc';
function renderRight(force){if(force)rtab=force;if(rtab!=='sel'&&rtab!=='doc')rtab='sel';$$('#rtabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===rtab));syncers=[];const body=$('#rbody');body.replaceChildren();
  if(rtab==='sel')body.append(...inspSel());else body.append(...inspDoc());syncFields()}
$('#rtabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(t){rtab=t;renderRight()}});

function selHeader(title,it,sub){
  const bar=h('div',{class:'selhd'},h('h4',null,title),h('div',{class:'acts'},
    ibtn(it.hide?'eyeoff':'eye',it.hide?'Hiện':'Ẩn',()=>{it.hide=!it.hide;commit();renderAll()}),
    ibtn('up','Đưa lên trên',()=>moveZ(1)),
    ibtn('down','Đưa xuống dưới',()=>moveZ(-1)),
    ibtn('copy','Nhân đôi (Ctrl+D)',dupSel),
    ibtn('trash','Xóa (Del)',delSel,'danger tip-l')));
  return h('div',{class:'sec'},bar,sub?h('div',{class:'selsub',title:sub},sub):null);
}

function inspSel(){const it=selItem();
  if(!it)return[sec('Chưa chọn mục nào',h('p',{class:'hint'},'Bấm vào ảnh, badge, chữ, kính lúp hoặc lớp vùng trên canvas (hoặc trong tab Lớp) để chỉnh thuộc tính.'),h('div',{style:'height:10px'}),
     h('div',{class:'btnrow'},h('button',{class:'btn sm',onclick:()=>$('#fileImg').click()},ico('image'),'Thêm ảnh'),h('button',{class:'btn sm',onclick:addText},ico('text'),'Thêm chữ')))];
  if(sel.t==='lens')return inspLens();
  if(sel.t==='safe')return inspSafe();

  if(sel.t==='img'){
    const hd=selHeader(it.logo?'Logo':it.isBg?'Ảnh nền':'Ảnh sản phẩm',it,it.name);
    const oCur=zoneOrientOf(it), oLbl=oCur==='port'?'Dọc':'Ngang';
    const hasCustomZ=!it.logo&&!it.isBg&&(!!getPhotoZones()[oCur]||!!(S.tplZone&&S.tplZone.orient===oCur));
    const aligned=sec('Vị trí & kích thước',h('div',{class:'grid2'},
        numF('X',()=>it.x,v=>it.x=v,{dec:1}),numF('Y',()=>it.y,v=>it.y=v,{dec:1}),
        numF('Rộng',()=>it.w,v=>{if(it.lock){const a=it.w/it.h;it.w=v;it.h=v/a}else it.w=v},{min:20}),numF('Cao',()=>it.h,v=>{if(it.lock){const a=it.w/it.h;it.h=v;it.w=v*a}else it.h=v},{min:20})),
      h('div',{style:'height:12px'}),switchF('Khóa tỉ lệ',()=>it.lock,v=>it.lock=v),h('div',{style:'height:8px'}),
      h('div',{class:'btnrow'},h('button',{class:'btn sm ghost',onclick:()=>{it.x=r((1000-it.w)/2,1);commit();renderAll()}},ico('ah'),'Giữa ngang'),h('button',{class:'btn sm ghost',onclick:()=>{it.y=r((1000-it.h)/2,1);commit();renderAll()}},ico('av'),'Giữa dọc')),
      h('div',{style:'height:8px'}),h('button',{class:'btn sm ghost full',onclick:()=>{fitItem(it);commit();renderAll()}},ico('fitzone'),'Khớp vùng đặt ảnh'),
      (!it.logo&&!it.isBg)?h('div',{class:'btnrow',style:'margin-top:6px'},
        h('button',{class:'btn sm ghost',title:`Lưu vị trí & kích thước hiện tại làm vùng đặt ảnh mặc định (${oLbl})`,onclick:()=>savePhotoZoneFromImg(it)},ico('save'),`Lưu vùng (${oLbl})`),
        hasCustomZ?h('button',{class:'btn sm danger',title:`Đưa vùng đặt ảnh ${oLbl} về mặc định gốc`,onclick:()=>resetPhotoZone(oCur)},'Về gốc'):null):null,
      h('div',{style:'height:6px'}),h('button',{class:'btn sm ghost full',onclick:()=>{fitCanvas(it);commit();renderAll()}},ico('fit'),it.logo?'Khớp khung canvas':it.isBg?'Khớp khung canvas (đang làm nền)':'Khớp khung canvas (đặt làm nền)'),
      h('div',{style:'height:6px'}),h('button',{class:'btn sm ghost full',onclick:()=>startReplaceImg(it.id)},ico('swap'),it.logo?'Đổi ảnh logo này':it.isBg?'Đổi ảnh nền mới':'Thay ảnh mới (giữ khung)'),
      h('p',{class:'hint',style:'margin-top:8px'},it.isBg?'Ảnh này đang ở vai trò Ảnh nền (không đếm vào ảnh sản phẩm). Đang chọn ảnh này: nhấn Ctrl+V để dán thay ảnh nền mới ngay (Esc nếu muốn dán thêm ảnh mới).':it.logo?'Đang chọn logo: nhấn Ctrl+V để dán đổi ảnh logo này (Esc nếu muốn dán thêm ảnh mới).':'Đang chọn ảnh này: nhấn Ctrl+V để dán thay ảnh mới giữ nguyên khung (nhấn Esc trước nếu muốn dán thêm ảnh mới ở tầng trên cùng).'));
    const shadow=sec('Đổ bóng',switchF('Bật đổ bóng',()=>it.sh.on,v=>it.sh.on=v,()=>renderRight()),
      it.sh.on?h('div',{class:'stack',style:'margin-top:10px'},rangeF('Độ mờ',()=>it.sh.blur,v=>it.sh.blur=v,0,30,1,'px'),rangeF('Khoảng lệch',()=>it.sh.off,v=>it.sh.off=v,0,30,1,'px'),rangeF('Độ đậm',()=>it.sh.op,v=>it.sh.op=v,0,100,1,'%')):null);
    return[hd,aligned,shadow]}

  if(sel.t==='bdg'){
    const metaCur=badgeMeta(it.style);
    const hd=selHeader('Badge decal',it,`${metaCur.name} (${metaCur.tag})`);
    const posSec=sec('Vị trí độc lập (vùng an toàn)',h('div',{class:'stack'},
      h('div',{class:'grid2'},numF('X (tâm)',()=>it.x,v=>it.x=v),numF('Y (mép trên)',()=>it.y,v=>it.y=v)),
      h('div',{class:'qpos'},
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'topLeft');commit();renderAll()}},'Trên trái'),
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'topCenter');commit();renderAll()}},'Đỉnh giữa'),
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'topRight');commit();renderAll()}},'Trên phải'),
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'safeLeft');commit();renderAll()}},'Dưới trái'),
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'aboveFloor');commit();renderAll()}},'Trên sàn'),
        h('button',{class:'btn sm ghost',type:'button',onclick:()=>{badgePosPreset(it,'cornerBR');commit();renderAll()}},'Góc phải đáy'))));
    const hasSavedDef=!!getBadgeDef(metaCur.key);
    const stSec=sec('Kiểu & phối màu',h('div',{class:'stack'},
      selF('Kiểu badge (giữ nguyên cỡ & vị trí)',BADGE_STYLES.map(s=>[s.key,`${s.name} (${s.tag})`]),()=>metaCur.key,v=>switchBadgeStyle(it,v),()=>renderAll()),
      F('Phối màu nhanh (1 chạm)',h('div',{class:'palgrid'},...BADGE_PALETTES.map(p=>
        h('button',{type:'button',class:'palbtn',onclick:()=>{applyBadgePalette(it,p);commit();renderAll()}},
          h('div',{class:'sws'},h('i',{style:'background:'+p.bg1}),h('i',{style:'background:'+p.bg2}),h('i',{style:'background:'+p.bd})),
          h('span',null,p.name))
      ))),
      h('div',{class:'btnrow'},
        h('button',{type:'button',class:'btn sm ghost',onclick:()=>saveBadgeDef(it)},ico('save'),'Lưu mặc định mẫu này'),
        hasSavedDef?h('button',{type:'button',class:'btn sm danger',title:'Xóa mặc định đã lưu và đưa mẫu này về gốc',onclick:()=>resetBadgeDef(it)},'Về gốc'):null),
      hasSavedDef?h('p',{class:'hint'},`Đã lưu chuẩn vị trí & kích thước riêng cho ${metaCur.name} (tự áp khi chèn từ cột trái).`):null));
    const cntSec=sec('Nội dung',h('div',{class:'stack'},
      txtF('Cụm 1 (chính)',()=>it.t1,v=>it.t1=v),
      txtF('Cụm 2 (phụ)',()=>it.t2,v=>it.t2=v),
      metaCur.tag==='Đứng'?h('p',{class:'hint'},'Mẹo mẫu đứng: cụm 1 tự ngắt 2 dòng cân đối (có thể dùng dấu "/" để tự chọn chỗ ngắt dòng).'):null));
    const typSec=sec('Phân cấp chữ & giãn cách',h('div',{class:'stack'},
      selF('Font',Object.entries(FONTS).map(([k,v])=>[k,v.label]),()=>it.font,v=>it.font=v),
      h('div',{class:'grid2'},
        numF('Cỡ cụm 1',()=>it.s1,v=>it.s1=v,{min:14,max:120,dec:1}),
        numF('Cỡ cụm 2',()=>it.s2,v=>it.s2=v,{min:12,max:100,dec:1})),
      h('div',{class:'grid2'},
        numF(metaCur.rows===2?'Giãn dòng (px)':'Cách 2 cụm',()=>it.gap,v=>it.gap=v,{min:0,max:60,dec:1}),
        numF('Giãn chữ phụ',()=>it.ls2,v=>it.ls2=v,{min:0,max:10,step:.1,dec:1})),
      h('div',{class:'grid2'},
        numF('Giãn chữ chính',()=>it.ls1,v=>it.ls1=v,{min:0,max:10,step:.1,dec:1}),
        numF('Bo góc (px)',()=>it.rx,v=>it.rx=v,{min:0,max:60,dec:0})),
      switchF('Chữ đậm (font hệ thống)',()=>it.bold,v=>it.bold=v)));
    const colSec=sec('Màu sắc & hiệu ứng',h('div',{class:'stack'},
      colorF('Nền chính',()=>it.bg1,v=>it.bg1=v),
      colorF('Nền phụ / nhấn',()=>it.bg2,v=>it.bg2=v),
      colorF('Chữ cụm 1',()=>it.c1,v=>it.c1=v),
      colorF('Chữ cụm 2',()=>it.c2,v=>it.c2=v),
      colorF('Viền / vạch',()=>it.bd,v=>it.bd=v),
      switchF('Đổ bóng nhẹ',()=>it.shadow,v=>it.shadow=v)));
    return[hd,posSec,stSec,cntSec,typSec,colSec]}

  const hd=selHeader('Chữ',it);
  const t=sec('Nội dung',
    txtF('',()=>it.text,v=>it.text=v,{area:true}),
    h('div',{style:'height:4px'}),
    h('p',{class:'hint'},'Nhấp đúp vào chữ để sửa nhanh. Kéo ô vuông góc dưới phải (ngang hoặc dọc) để đổi cỡ chữ.'));
  const st=sec('Kiểu chữ',h('div',{class:'stack'},selF('Font',Object.entries(FONTS).map(([k,v])=>[k,v.label]),()=>it.font,v=>it.font=v),
      h('div',{class:'grid2'},numF('Cỡ chữ',()=>it.size,v=>it.size=v,{min:8,dec:1}),numF('Giãn dòng',()=>it.lh,v=>it.lh=v,{step:.05,min:.6,dec:2})),
      colorF('Màu chữ',()=>it.color,v=>it.color=v),
      it.bg?colorF('Màu nền',()=>it.bg,v=>it.bg=v):null,
      it.bg?numF('Bo góc (px)',()=>it.rx||0,v=>it.rx=v,{min:0,max:40,dec:0}):null,
      it.bg?switchF('Hiện viền mảnh',()=>!!it.bd,v=>{it.bd=v?'#D6B46A':''},()=>renderRight()):null,
      it.bg&&it.bd?colorF('Màu viền mảnh',()=>it.bd,v=>it.bd=v):null,
      switchF('Chữ đậm (font hệ thống)',()=>it.bold,v=>it.bold=v),
      F('Căn',segF([['start','Trái'],['middle','Giữa'],['end','Phải']],()=>it.align,v=>it.align=v))));
  const pos=sec('Vị trí',h('div',{class:'grid2'},numF('X',()=>it.x,v=>it.x=v),numF('Y (mép trên)',()=>it.y,v=>it.y=v)));
  return[hd,t,st,pos]}

function inspDoc(){
  const o=sec('Nền',h('div',{class:'stack'},colorF('Màu nền doc',()=>S.bg,v=>S.bg=v)));
  const st=getTplStore(), activeId=st.activeId||st.list[0]?.id||null;
  const nmInp=h('input',{type:'text',placeholder:suggestTemplateName(),maxlength:48,spellcheck:'false','aria-label':'Tên Template mới'});
  nmInp.addEventListener('keydown',e=>{if(e.key==='Enter'){addTemplate(nmInp.value);nmInp.value=''}});
  const addRow=h('div',{class:'tpladd'},nmInp,h('button',{class:'btn sm ghost',type:'button',onclick:()=>{addTemplate(nmInp.value);nmInp.value=''}},ico('save'),'Lưu'));
  const listEl=st.list.length?h('div',{class:'tpllist'},...st.list.map(tpl=>{
    const on=tpl.id===activeId;
    const pzSub=tpl.photoZone?` · vùng ${Math.round(tpl.photoZone.w)}×${Math.round(tpl.photoZone.h)}`:'';
    const sub=`${(tpl.badges||[]).length} badge · ${(tpl.texts||[]).length} chữ · ${(tpl.logos||[]).length} logo${pzSub}`;
    return h('div',{class:'tplrow'+(on?' on':''),title:on?'Template mặc định đang kích hoạt — bấm để áp lại lên canvas':'Bấm để đặt làm mặc định và áp lên canvas',onclick:()=>activateTemplate(tpl.id)},
      h('span',{class:'tdot'}),
      h('div',{class:'tmeta'},h('span',{class:'tnm'},tpl.name),h('span',{class:'tsub'},sub)),
      h('div',{class:'acts'},
        ibtn('save','Cập nhật đè bằng canvas hiện tại',ev=>{ev.stopPropagation();overwriteTemplate(tpl.id)}),
        ibtn('trash','Xóa Template',ev=>{ev.stopPropagation();deleteTemplate(tpl.id)},'danger tip-l')));
  })):h('p',{class:'hint'},'Chưa có Template nào. Hãy sắp sẵn Badge + Logo + Chữ rồi gõ tên ngắn và bấm Lưu.');
  const tf=sec('Template',h('div',{class:'stack'},
    addRow,
    listEl,
    st.list.length?switchF('Tự áp Template đang chọn khi kéo ảnh mới vào canvas trống',isTplAuto,setTplAuto):null,
    st.list.length?h('p',{class:'hint'},'Bấm vào tên Template để đặt làm mặc định và áp ngay lên canvas. Các chuẩn lưu riêng từng Badge ở tab Mục chọn hoạt động độc lập.'):null));
  const pj=sec('Dự án & Cài đặt (.json)',h('div',{class:'stack'},
    h('div',{class:'btnrow'},h('button',{class:'btn sm ghost',onclick:saveProject},ico('save'),'Lưu dự án'),h('button',{class:'btn sm ghost',onclick:()=>$('#fileProj').click()},ico('folder'),'Mở dự án')),
    h('div',{class:'btnrow'},h('button',{class:'btn sm ghost',onclick:exportSettings},ico('download'),'Sao lưu cài đặt'),h('button',{class:'btn sm ghost',onclick:()=>$('#fileCfg').click()},ico('folder'),'Nạp cài đặt')),
    h('p',{class:'hint'},'Template, vùng đặt ảnh, chuẩn riêng từng Badge, Logo và Kính lúp tự lưu trong trình duyệt. Dùng “Sao lưu cài đặt” để cất dự phòng khi đổi máy hoặc xóa dữ liệu trình duyệt.')));
  const ca=getCloudAuth(), cfg=getCloudCfg(), cfgOk=hasCloudCfg();
  let clBody;
  if(ca){
    const stDotCls=!cfgOk?'diff':cloudStatus==='ok'?'ok':cloudStatus==='diff'?'diff':cloudStatus==='busy'?'busy':'';
    const diffBox=(cfgOk&&cloudReport&&cloudReport.status==='diff')?h('div',{class:'clouddiff'},
      h('div',{class:'cdsec'},h('b',null,`↑ Tải lên (${diffSummaryText(cloudReport.up,'Firebase')})`),cloudReport.up.items.length?renderDiffItems(cloudReport.up.items,8):h('span',{class:'hint'},'Không đổi.')),
      h('div',{class:'cdsec'},h('b',null,`↓ Tải về (${diffSummaryText(cloudReport.down,'máy này')})`),cloudReport.down.items.length?renderDiffItems(cloudReport.down.items,8):h('span',{class:'hint'},'Không đổi.'))
    ):null;
    const accOpen=cloudAccOpen||!cfgOk;
    let accBox=null;
    if(accOpen){
      const akI=h('input',{type:'text',value:cfg.apiKey,placeholder:'Firebase Web API Key',autocomplete:'off',spellcheck:'false'});
      const pjI=h('input',{type:'text',value:cfg.projectId,placeholder:'Firebase Project ID',autocomplete:'off',spellcheck:'false'});
      const emI=h('input',{type:'email',value:ca.email||getCloudMail(),placeholder:'Email tài khoản Firebase',autocomplete:'username',spellcheck:'false'});
      const pwI=h('input',{type:'password',placeholder:'Để trống nếu chỉ lưu API Key / Project ID',autocomplete:'current-password'});
      const submit=()=>{if(pwI.value)cloudLogin(emI.value,pwI.value,akI.value,pjI.value);else saveCloudCfgOnly(akI.value,pjI.value)};
      [akI,pjI,pwI].forEach(inp=>inp.addEventListener('keydown',e=>{if(e.key==='Enter')submit()}));
      accBox=h('div',{class:'cloudacc'},
        F('API Key',akI),
        F('Project ID',pjI),
        F('Email',emI),
        F('Mật khẩu',pwI),
        h('button',{class:'btn sm primary full',type:'button',disabled:cloudBusy,onclick:submit},cloudBusy?'Đang xử lý...':'Lưu cấu hình / Đăng nhập'),
        h('p',{class:'hint'},'API Key & Project ID chỉ lưu cục bộ trên trình duyệt, không nhúng vào mã nguồn.'));
    }
    clBody=h('div',{class:'stack'},
      h('div',{class:'cloudbar'},
        h('button',{class:'ib',type:'button',disabled:cloudBusy,'data-tip':'Kiểm tra & đối chiếu',onclick:()=>cloudCheck(false)},ico('refresh')),
        h('button',{class:'ib',type:'button',disabled:cloudBusy,'data-tip':'Tải lên Firebase',onclick:cloudUploadPrompt},ico('upload')),
        h('button',{class:'ib',type:'button',disabled:cloudBusy,'data-tip':'Tải xuống từ Firebase',onclick:cloudDownloadPrompt},ico('download')),
        h('button',{class:'ib tip-l',type:'button',disabled:cloudBusy,'data-tip':'Hợp nhất 2 chiều',onclick:cloudMergePrompt},ico('swap'))),
      h('div',{class:'cloudst'},
        stDotCls?h('i',{class:'cdot '+stDotCls}):null,
        h('span',null,cloudBusy?'Đang xử lý...':(!cfgOk?'Cần nhập API Key & Project ID Firebase bên dưới để đồng bộ.':(cloudNote||'Đồng bộ thủ công Firebase (Template, vùng đặt ảnh, 8 chuẩn Badge, Logo, Kính lúp).')))),
      (()=>{
        const locSt=bgStats(bgLib), remSt=bgRemoteCache!==null?bgStats(bgRemoteCache):null;
        const lbl=remSt?`Kho nền Cloud: ${remSt.count} ảnh · ~${fmtBytes(remSt.bytes)}`:`Kho nền máy: ${locSt.count} ảnh · ~${fmtBytes(locSt.bytes)}`;
        const stTx=bgSync.status==='push'?'Cần đẩy ↑':bgSync.status==='pull'?'Cần tải ↓':bgSync.status==='both'?'Lệch 2 chiều':bgSync.status==='ok'?'Đã khớp':'';
        return h('div',{class:'cloudbg',title:`Trên máy: ${locSt.count} ảnh (~${fmtBytes(locSt.bytes)})${remSt?` · Trên Cloud: ${remSt.count} ảnh (~${fmtBytes(remSt.bytes)})`:''}`},
          h('span',null,lbl),
          stTx?h('b',{style:bgSync.status==='ok'?'color:#15803d':'color:#b45309'},stTx):null);
      })(),
      diffBox,
      h('div',{class:'cloudhd'},
        h('button',{class:'cloudacc-tg',type:'button',title:'Mở / thu gọn cấu hình tài khoản Firebase',onclick:()=>{cloudAccOpen=!accOpen;renderRight()}},
          h('span',null,(accOpen?'▾ ':'▸ ')+'Tài khoản: '+ca.email)),
        h('button',{class:'btn sm ghost',type:'button',disabled:cloudBusy,onclick:cloudLogout},'Đăng xuất')),
      accBox);
  }else{
    const akI=h('input',{type:'text',value:cfg.apiKey,placeholder:'Firebase Web API Key',autocomplete:'off',spellcheck:'false'});
    const pjI=h('input',{type:'text',value:cfg.projectId,placeholder:'Firebase Project ID',autocomplete:'off',spellcheck:'false'});
    const emI=h('input',{type:'email',value:getCloudMail(),placeholder:'Email tài khoản Firebase',autocomplete:'username',spellcheck:'false'});
    const pwI=h('input',{type:'password',placeholder:'Mật khẩu',autocomplete:'current-password'});
    const go=()=>cloudLogin(emI.value,pwI.value,akI.value,pjI.value);
    pwI.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
    clBody=h('div',{class:'stack'},
      F('API Key',akI),
      F('Project ID',pjI),
      F('Email',emI),
      F('Mật khẩu',pwI),
      h('button',{class:'btn sm primary full',type:'button',disabled:cloudBusy,onclick:go},cloudBusy?'Đang đăng nhập...':'Đăng nhập'),
      h('p',{class:'hint'},'Nhập API Key, Project ID, Email & Mật khẩu Firebase của bạn (chỉ lưu cục bộ trong trình duyệt, không nhúng vào mã nguồn).'));
  }
  const cl=sec(cfg.projectId?`Đồng bộ Cloud (${cfg.projectId})`:'Đồng bộ Cloud (Firebase)',clBody);
  cl.id='cloudSec';
  return[o,tf,pj,cl]}

/* ---------- panel TRÁI ---------- */
let ltab='blocks';
$('#ltabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(t){ltab=t;renderLeft()}});
function renderLeft(){$$('#ltabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===ltab));const b=$('#lbody');b.replaceChildren();
  if(ltab==='blocks')b.append(...leftBlocks());else b.append(...leftLayers())}
function tile(ic,label,fn,drag,cls=''){return h('button',{class:'tile '+cls,type:'button',onclick:fn,...(drag?{draggable:'true',ondragstart:e=>{e.dataTransfer.setData('text/x-block',drag);e.dataTransfer.effectAllowed='copy'}}:{})},ico(ic),label)}
function badgeTile(st){const saved=getBadgeDef(st.key), d=saved||st.def;return h('button',{class:'btile'+(saved?' saved':''),type:'button',title:`${st.name} (${st.tag})${saved?' · Đã lưu vị trí & cỡ riêng':''} — bấm đặt độc lập hoặc kéo thả`,
  onclick:()=>insertBadge(st.key),draggable:'true',ondragstart:e=>{e.dataTransfer.setData('text/x-block','bdg:'+st.key);e.dataTransfer.effectAllowed='copy'}},
  h('div',{class:'btop'},h('span',{class:'bnm'},st.name),h('span',{class:'btag'+(st.tag==='Đứng'?' v':'')},st.tag)),
  h('div',{class:'bprev'},h('i',{style:'background:'+d.bg1+';flex:2'}),h('i',{style:'background:'+d.bg2}),h('i',{style:'background:'+d.c2})))}
function logoTile(){
  const b=tile('image','Logo TVD-Store',()=>insertBlock('logo'),'logo');
  const ed=h('button',{class:'subact',type:'button',title:'Chọn / đổi file logo',onclick:()=>pickLogo(null)},ico('edit'));
  return h('div',{class:'tile-wrap'},b,ed);
}
function bgLibSection(){
  const curBg=S.images.find(i=>i.isBg), list=bgLib.filter(x=>x.cat===bgCat);
  const curIdx=curBg?list.findIndex(x=>x.id===curBg.bgLibId):-1;
  const auth=getCloudAuth(), locSt=bgStats(bgLib), remSt=bgRemoteCache!==null?bgStats(bgRemoteCache):null;
  const showDot=auth&&(bgSync.status==='push'||bgSync.status==='pull'||bgSync.status==='both'||bgSync.status==='busy');
  const dotCls=bgSync.status==='busy'?'busy':showDot?'diff':'';
  const pushHi=auth&&(bgSync.status==='push'||bgSync.status==='both');
  const pullHi=auth&&(bgSync.status==='pull'||bgSync.status==='both');
  const upTip=bgBusy?'Đang đồng bộ...':(pushHi?`Bản máy mới hơn — đẩy lên Cloud (${locSt.count} ảnh · ~${fmtBytes(locSt.bytes)})`:`Đẩy kho nền lên Cloud (${locSt.count} ảnh · ~${fmtBytes(locSt.bytes)})`);
  const downTip=bgBusy?'Đang đồng bộ...':(pullHi?`Bản Cloud mới hơn — kéo về máy${remSt?` (${remSt.count} ảnh · ~${fmtBytes(remSt.bytes)})`:''}`:`Kéo kho nền từ Cloud${remSt?` (${remSt.count} ảnh · ~${fmtBytes(remSt.bytes)})`:''}`);
  const hd=h('div',{class:'bgl-hd'},
    h('h4',{title:bgSync.note||`Nhóm ${bgCat.toUpperCase()}: ${list.length} ảnh`},
      `Thư viện nền (${list.length})`,
      dotCls?h('i',{class:'cdot '+dotCls,title:bgSync.note||'Kho nền có thay đổi chưa đồng bộ'}):null),
    h('div',{class:'acts'},
      ibtn(bgLocked?'lock':'unlock',bgLocked?'Đang khóa (bấm để mở khóa thêm/xóa nền)':'Đang mở khóa chỉnh sửa (bấm để khóa lại)',toggleBgLock,(bgLocked?'':'unlocked')+' tip-l'),
      !bgLocked?ibtn('x',`Xóa cả nhóm ${bgCat.toUpperCase()} (${list.length} ảnh)`,clearBgCatGroup,'danger tip-l'):null,
      ibtn('upload',upTip,bgLibUploadCloud,(pushHi?'sync-hi ':'')+'tip-l'),
      ibtn('download',downTip,bgLibDownloadCloud,(pullHi?'sync-hi ':'')+'tip-l')));
  const cats=h('div',{class:'bgcats'},...BG_CATS.map(c=>{
    const cnt=bgLib.filter(x=>x.cat===c.k).length;
    return h('button',{type:'button',class:'bgcat'+(bgCat===c.k?' on':''),title:`${c.n} (${cnt} ảnh)`,onclick:()=>{bgCat=c.k;renderLeft()}},c.k);
  }));
  const bar=h('div',{class:'bgbar'},
    h('button',{type:'button',class:'btn sm ghost bgnext',disabled:!list.length,title:`Xoay vòng sang ảnh nền kế tiếp trong nhóm ${bgCat.toUpperCase()}`,onclick:nextBgLibItem},
      ico('refresh'),curIdx>=0?`Đổi nền kế tiếp (${curIdx+1}/${list.length})`:'Đổi nền kế tiếp'),
    curBg?h('button',{type:'button',class:'btn sm ghost',title:'Bỏ ảnh nền hiện tại trên canvas (về nền màu trơn)',onclick:clearCanvasBg},ico('x'),'Bỏ nền'):null);
  const gridKids=list.map((it,idx)=>{
    const on=!!(curBg&&curBg.bgLibId===it.id);
    return h('div',{class:'bgitem'+(on?' on':''),title:`#${String(idx+1).padStart(2,'0')} · Bấm đặt làm nền: ${it.name}`,onclick:()=>applyBgLibItem(it)},
      h('img',{src:it.src,alt:it.name,loading:'lazy'}),
      on?h('span',{class:'bgchk','aria-hidden':'true'},ico('check')):null,
      !bgLocked?h('button',{type:'button',class:'bgdel',title:'Xóa khỏi thư viện',onclick:ev=>{ev.stopPropagation();removeBgLibItem(it.id)}},'×'):null);
  });
  if(!bgLocked){
    gridKids.push(h('button',{type:'button',class:'bgadd',title:`Thêm ảnh nền vào nhóm ${bgCat.toUpperCase()} (hoặc kéo thả vào đây)`,onclick:()=>$('#fileBgLib').click()},ico('plus'),'Thêm'));
  }else if(!list.length){
    gridKids.push(h('div',{class:'bgempty'},'Nhóm trống · Bấm biểu tượng khóa để mở và thêm ảnh nền.'));
  }
  const grid=h('div',{class:'bggrid'},...gridKids);
  const drop=h('div',{class:'bgdrop',
    ondragover:e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();e.stopPropagation();if(bgLocked){e.dataTransfer.dropEffect='none'}else drop.classList.add('over')}},
    ondragleave:e=>{if(!drop.contains(e.relatedTarget))drop.classList.remove('over')},
    ondrop:e=>{e.preventDefault();e.stopPropagation();drop.classList.remove('over');
      if(bgLocked){toast('Thư viện nền đang khóa — thả ảnh sản phẩm vào canvas giữa, hoặc mở khóa để thêm nền.');return}
      if(e.dataTransfer.files.length)addBgLibFiles(e.dataTransfer.files,bgCat)}
  },grid);
  const statsText=remSt?(bgSync.status==='ok'?`Kho nền: ${remSt.count} ảnh · ~${fmtBytes(remSt.bytes)}`:`Máy: ${locSt.count} ảnh (~${fmtBytes(locSt.bytes)}) · Cloud: ${remSt.count} ảnh (~${fmtBytes(remSt.bytes)})`):`Kho nền: ${locSt.count} ảnh · ~${fmtBytes(locSt.bytes)}`;
  const meta=h('p',{class:'bgmeta'},
    h('span',null,statsText),
    locSt.maxBytes>BG_DOC_WARN_BYTES?h('span',{class:'warn',title:'Có ảnh nền lớn bất thường, có thể gần ngưỡng 1 MB/tài liệu của Firestore'},'· có ảnh nặng!'):null);
  return h('div',{class:'sec'},hd,cats,bar,drop,meta);
}
function leftBlocks(){return[
  sec('Chèn',h('div',{class:'tiles cols3'},
    tile('image','Ảnh sản phẩm',()=>$('#fileImg').click()),
    tile('text','Chữ',()=>insertBlock('text'),'text'),
    logoTile())),
  bgLibSection(),
  sec('Badge decal (4 ngang · 4 đứng)',h('div',{class:'btiles'},...BADGE_STYLES.map(badgeTile)),
    h('p',{class:'hint',style:'margin-top:6px'},'Bấm đặt trong vùng an toàn hoặc kéo thả vào canvas.'))]}
const PRESETS={
  text:()=>({text:'Tiêu đề',x:500,y:420,size:64,color:'#1e1e1e'})};
/* pos = điểm thả (tâm khối); bỏ trống = vị trí định sẵn */
function insertBlock(type,pos){
  if(type.startsWith('bdg:'))return insertBadge(type.slice(4),pos);
  if(type==='logo')return addLogo(pos);
  const maker=PRESETS[type]||PRESETS.text;
  const t=Object.assign({id:uid(),font:'rc',bold:true,align:'middle',lh:1.1,hide:false,preset:type},maker());
  if(pos){const lines=t.text.split('\n').length,s=t.size;t.x=r(pos.x,1);t.y=r(pos.y-lines*s*t.lh/2,1)}
  S.texts.push(t);commit();renderAll();select({t:'txt',id:t.id},true);
  if(type==='text')setTimeout(()=>{const ta=$('#rbody textarea');if(ta){ta.focus();ta.select()}},30)}
/* logo: chọn file một lần, trình duyệt nhớ lại */
const LOGO_KEY='bannerStudio.logo';let logoMem=null;
const getLogo=()=>{if(logoMem)return logoMem;try{return logoMem=JSON.parse(localStorage.getItem(LOGO_KEY)||'null')}catch(e){return null}};
function pickLogo(then){const inp=h('input',{type:'file',accept:'image/*'});inp.onchange=()=>{const f=inp.files[0];if(!f)return;const fr=new FileReader();
  fr.onerror=()=>toast('Không đọc được tập tin logo.');
  fr.onload=()=>{const im=new Image();
    im.onerror=()=>toast('Tập tin logo bị lỗi hoặc không hợp lệ.');
    im.onload=()=>{
      logoMem={src:fr.result,nw:im.naturalWidth,nh:im.naturalHeight,name:f.name,updatedAt:new Date().toISOString()};try{localStorage.setItem(LOGO_KEY,JSON.stringify(logoMem));markLocalSettingsChanged()}catch(e){toast('Logo quá lớn nên chỉ nhớ đến khi tải lại trang.')}
      if(then)then();else toast('Đã lưu logo.')};im.src=fr.result};fr.readAsDataURL(f)};inp.click()}
function addLogo(pos){const m=getLogo();if(!m)return pickLogo(()=>addLogo(pos));
  const id=uid(),w=170,hh=r(w*m.nh/m.nw,1);STORE.set(id,{...m});
  S.images.push({id,name:'Logo TVD-Store',logo:true,x:pos?r(pos.x-w/2,1):30,y:pos?r(pos.y-hh/2,1):200,w,h:hh,lock:true,sh:{on:false,blur:9,off:8,op:55},over:true,hide:false});
  commit();renderAll();select({t:'img',id},true)}
function layerRow(icon,name,{on,dim,onclick,acts}={}){const row=h('div',{class:'lrow'+(on?' on':'')+(dim?' dim':''),onclick},ico(icon),h('span',{class:'nm'},name),h('div',{class:'acts'},...(acts||[])));return row}
function leftLayers(){const rows=[],mk=(t,it)=>{const isI=t==='img',isB=t==='bdg';
    const label=isI?(it.isBg?`[Nền] ${it.name}`:it.name):isB?`${badgeMeta(it.style).name} · ${it.t1||''}`:(String(it.text).split('\n')[0]||'(chữ trống)');
    return layerRow(isI?'image':isB?'strip':'text',label,{on:sel&&sel.id===it.id,dim:it.hide,onclick:()=>select({t,id:it.id}),
      acts:[ibtn(it.hide?'eyeoff':'eye',it.hide?'Hiện':'Ẩn',ev=>{ev.stopPropagation();it.hide=!it.hide;commit();renderAll()}),ibtn('up','Lên',ev=>{ev.stopPropagation();sel={t,id:it.id};moveZ(1)}),ibtn('down','Xuống',ev=>{ev.stopPropagation();sel={t,id:it.id};moveZ(-1)})]})};
  const hasAux=!!(S.safe||S.loupe.on);
  if(hasAux){
    rows.push(h('div',{class:'divl',style:'margin-top:0'},'Lớp phụ trợ'));
    if(S.safe)rows.push(layerRow('shield',`Hiển thị vùng (${S.safeCfg?.orient==='port'?'Dọc':'Ngang'}${S.safeCfg?.ruler?' · Lưới':''})`,{on:sel?.t==='safe',onclick:()=>select({t:'safe',id:'safe'},true),
      acts:[ibtn('eye','Tắt hiển thị vùng',ev=>{ev.stopPropagation();toggleSafe()})]}));
    if(S.loupe.on)rows.push(layerRow('zoom','Kính lúp phóng to',{on:sel?.t==='lens',onclick:()=>select({t:'lens',id:'lens'},true),
      acts:[ibtn('eye','Tắt kính lúp',ev=>{ev.stopPropagation();toggleLoupe()})]}));
  }
  rows.push(h('div',{class:'divl',style:hasAux?'':'margin-top:0'},'Chữ (trên cùng)'));
  if(!S.texts.length)rows.push(h('p',{class:'hint',style:'padding:0 8px'},'Chưa có chữ.'));[...S.texts].reverse().forEach(t=>rows.push(mk('txt',t)));
  rows.push(h('div',{class:'divl'},'Badge decal'));
  if(!(S.badges&&S.badges.length))rows.push(h('p',{class:'hint',style:'padding:0 8px'},'Chưa có badge.'));[...(S.badges||[])].reverse().forEach(b=>rows.push(mk('bdg',b)));
  rows.push(h('div',{class:'divl'},'Ảnh (ảnh sau cao hơn)'));
  if(!S.images.length)rows.push(h('p',{class:'hint',style:'padding:0 8px'},'Chưa có ảnh.'));
  [...S.images.filter(i=>i.over)].reverse().forEach(i=>rows.push(mk('img',i)));[...S.images.filter(i=>!i.over)].reverse().forEach(i=>rows.push(mk('img',i)));
  return[h('div',null,...rows)]}
const renderLayers=()=>{if(ltab==='layers')renderLeft()};

/* ---------- logo / dự án / xuất ---------- */
$('#fileImg').addEventListener('change',e=>{addImageFiles(e.target.files);e.target.value=''});
$('#fileRep').addEventListener('change',e=>{const f=e.target.files[0];if(f&&repTargetId)replaceImageFile(f,repTargetId);repTargetId=null;e.target.value=''});
function saveProject(){const used={};S.images.forEach(i=>{const st=STORE.get(i.id);if(st)used[i.id]=st});
  dl(new Blob([JSON.stringify({v:1,S,store:used})],{type:'application/json'}),fname()+'.json')}
$('#fileCfg').addEventListener('change',e=>{const f=e.target.files[0];if(f)importSettings(f);e.target.value=''});
$('#fileBgLib').addEventListener('change',e=>{if(e.target.files.length)addBgLibFiles(e.target.files,bgCat);e.target.value=''});
$('#fileProj').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();
  fr.onerror=()=>toast('Không đọc được tập tin dự án.');
  fr.onload=()=>{try{const o=JSON.parse(fr.result);if(!o||typeof o!=='object'||!o.S||typeof o.S!=='object')throw new Error('bad');
    for(const[id,el]of imgEls){el.remove();const fl=$('#sh-'+id);if(fl)fl.remove()}imgEls.clear();
    STORE.clear();
    if(o.store&&typeof o.store==='object')for(const k in o.store)if(o.store[k]&&o.store[k].src)STORE.set(k,o.store[k]);
    S=Object.assign(newState(),o.S);
    if(!Array.isArray(S.images))S.images=[];if(!Array.isArray(S.badges))S.badges=[];if(!Array.isArray(S.texts))S.texts=[];delete S.zones;
    S.images=S.images.filter(i=>i&&STORE.has(i.id));
    ensureSafeCfg();delete S.full;delete S.tall;S.loupe=Object.assign(newState().loupe,S.loupe,{on:false});
    sel=null;hist=[];hpos=-1;commit();pruneStore();renderAll();toast('Đã mở dự án.');
  }catch(err){toast('Không đọc được tập tin dự án.')}};fr.readAsText(f);e.target.value=''});
const fname=()=>($('#docname').value||NAME_DEF).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||NAME_DEF;
function dl(blob,name){const a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function svgString(includeSafe=true){const c=$('#doc').cloneNode(true);c.setAttribute('width',1000);c.setAttribute('height',1000);c.removeAttribute('id');
  if(includeSafe&&S.safe){const g=document.createElementNS(SVGNS,'g');g.innerHTML=safeMarkup();c.appendChild(g)}
  const t=c.querySelectorAll('[style*="display: none"]');t.forEach(n=>n.remove());return'<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(c)}
function raster(px=1000,includeSafe=true){return new Promise((res,rej)=>{const url=URL.createObjectURL(new Blob([svgString(includeSafe)],{type:'image/svg+xml;charset=utf-8'})),im=new Image();
  im.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=px;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,px,px);x.drawImage(im,0,0,px,px);URL.revokeObjectURL(url);res(cv)};im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('raster'))};im.src=url})}
$('#bPng').onclick=async()=>{try{const withSafe=!!S.safe, cv=await raster(1000,withSafe), suf=withSafe?(S.safeCfg?.ruler?'-vung-luoi':'-vung'):'';cv.toBlob(b=>{dl(b,fname()+suf+'.png');if(withSafe)toast('Đã xuất PNG kèm lớp vùng đang bật (tắt Hiển thị vùng để xuất ảnh bìa sạch).')},'image/png')}catch(e){toast('Không xuất được PNG. Vui lòng thử lại.')}};
async function copyPng(){try{if(!navigator.clipboard||typeof ClipboardItem==='undefined')throw new Error('no-api');const withSafe=!!S.safe, cv=await raster(1000,withSafe), blob=await new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error('blob')),'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast(withSafe?'Đã chép ảnh 1000×1000 (kèm lớp vùng) vào Clipboard — tắt Hiển thị vùng để chép ảnh sạch.':'Đã chép ảnh 1000×1000 vào Clipboard (Ctrl+V để dán).')}catch(e){toast('Trình duyệt không hỗ trợ chép ảnh trực tiếp từ file://. Hãy dùng nút Xuất PNG.')}}
$('#bCopyImg').onclick=copyPng;
$('#bThumb').onclick=async()=>{try{const cv=await raster(1000,false),sm=document.createElement('canvas');sm.width=sm.height=340;sm.getContext('2d').drawImage(cv,0,0,340,340);
  const jp=new Image();jp.onerror=()=>toast('Không tạo được ảnh xem thử.');jp.onload=()=>{const a=document.createElement('canvas');a.width=a.height=340;a.getContext('2d').drawImage(jp,0,0);const b=document.createElement('canvas');b.width=b.height=680;const bx=b.getContext('2d');bx.imageSmoothingEnabled=true;bx.drawImage(jp,0,0,680,680);
    $('#mImgs').replaceChildren(h('figure',null,a,h('figcaption',null,'Cỡ thật trên điện thoại (~340px)')),h('figure',null,b,h('figcaption',null,'Phóng 2× để soi chữ')));$('#modal').classList.add('on')};jp.src=sm.toDataURL('image/jpeg',.45)}catch(e){toast('Không tạo được ảnh xem thử.')}};
$('#mClose').onclick=()=>$('#modal').classList.remove('on');$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').classList.remove('on')});

/* ---------- nút trên thanh công cụ ---------- */
$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bSave').onclick=saveProject;$('#bOpen').onclick=()=>$('#fileProj').click();$('#bNew').onclick=resetCanvas;
$('#bSafe').onclick=toggleSafe;
$('#bCloud').onclick=jumpToCloud;
$('#legend').onclick=()=>{if(S.safe)select({t:'safe',id:'safe'},true)};
$('#docname').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
/* tên tập tin tự đặt = "ab-" + tên ảnh vừa tải lên (chỉ khi bạn chưa tự gõ tên; ảnh dán từ clipboard tên "image.png" thì bỏ qua) */
const NAME_DEF='banner-cover';let lastAuto=NAME_DEF;   // tên còn là mặc định hoặc đúng tên do tool tự đặt lần trước thì mới được đổi theo ảnh mới; tên bạn tự gõ thì giữ
function resetDocName(){
  $('#docname').value=lastAuto=NAME_DEF;
  toast(`Đã khôi phục tên mặc định (${NAME_DEF}).`);
}
$('#bResetName').onclick=resetDocName;
function autoName(fn){
  if($('#docname').value!==lastAuto||/^image\.\w+$/i.test(fn))return;
  let base=fn.replace(/\.[^.]+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  if(!base)return;
  if(!/^ab-/.test(base))base='ab-'+base;
  $('#docname').value=lastAuto=base}

/* ---------- kéo thả tập tin + dán ---------- */
const lp=$('#left');
['dragover','drop'].forEach(ev=>lp.addEventListener(ev,e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();if(ev==='dragover'&&bgLocked)e.dataTransfer.dropEffect='none'}}));
const cw=$('#canvasWrap');
['dragenter','dragover'].forEach(ev=>cw.addEventListener(ev,e=>{const ty=[...(e.dataTransfer?.types||[])];if(ty.includes('Files')||ty.includes('text/x-block')){e.preventDefault();cw.classList.add('dragging')}}));
['dragleave','drop'].forEach(ev=>cw.addEventListener(ev,e=>{if(ev==='dragleave'&&cw.contains(e.relatedTarget))return;cw.classList.remove('dragging')}));
cw.addEventListener('drop',e=>{e.preventDefault();const bl=e.dataTransfer.getData('text/x-block');if(bl){const p=docPt(e);if(p.x>=0&&p.x<=1000&&p.y>=0&&p.y<=1000)insertBlock(bl,p);return}if(e.dataTransfer.files.length)addImageFiles(e.dataTransfer.files)});
document.addEventListener('paste',e=>{if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
  const raw=[...(e.clipboardData?.files||[])];
  if(!raw.length&&e.clipboardData?.items)for(const it of e.clipboardData.items)if(it.kind==='file'){const f=it.getAsFile();if(f)raw.push(f)}
  const imgs=raw.filter(f=>f&&f.type&&f.type.startsWith('image/'));
  if(!imgs.length)return;
  const cur=(sel&&sel.t==='img')?selItem():null;
  if(cur){e.preventDefault();replaceImageFile(imgs[0],cur.id)}
  else{e.preventDefault();addImageFiles(imgs)}
});

/* ---------- bố cục: thu phóng ---------- */
function layoutStage(){const sc=$('#scroller'),pad=48,aw=sc.clientWidth-pad,ah=sc.clientHeight-pad,fitS=Math.max(.2,Math.min(aw,ah)/1000);
  SC=ZOOM==='fit'?fitS:ZOOM;const px=Math.round(1000*SC);const st=$('#stage');st.style.width=st.style.height=px+'px';SC=px/1000;
  $('#zoomv').textContent=ZOOM==='fit'?'Vừa · '+Math.round(SC*100)+'%':Math.round(SC*100)+'%';updateSel()}
const zsteps=[.25,.33,.5,.67,.75,1,1.5,2];
$('#zIn').onclick=()=>{const c=SC;ZOOM=zsteps.find(z=>z>c+.01)||2;layoutStage()};$('#zOut').onclick=()=>{const c=SC;ZOOM=[...zsteps].reverse().find(z=>z<c-.01)||.25;layoutStage()};$('#zFit').onclick=()=>{ZOOM='fit';layoutStage()};
new ResizeObserver(layoutStage).observe($('#scroller'));

/* ---------- vẽ lại toàn bộ ---------- */
function renderAll(){renderCanvas();renderLeft();renderRight();
  const o=imgOrient();$('#shape').hidden=!o;
  if(o){$('#shapeIc').setAttribute('href',o==='sq'?'#i-sq':o==='port'?'#i-port':'#i-land');
    $('#shapeTx').textContent=o==='sq'?'Vuông 1:1':o==='port'?'Ảnh dọc':'Ảnh ngang'}
  $('#bLoupe').classList.toggle('on',S.loupe.on);updUndo()}

/* ---------- khởi động ---------- */
loadPrefs();
(async()=>{try{await Promise.all([document.fonts.load('800 20px RCEmb','AaĐđ'),document.fonts.load('800 20px RCEmb','ẤỆƯỢ')])}catch(e){}
  $('#appVer').textContent=APP_VER;
  await loadBgLib();
  hist=[];hpos=-1;commit();renderAll();layoutStage();updateCloudDots();if(getCloudAuth())cloudCheck(true);
  document.fonts.addEventListener('loadingdone',()=>{renderBadges();renderTexts();updateSel()})})();
window.__bs={APP_VER,get S(){return S},resetDocName,get bgLocked(){return bgLocked},get bgLib(){return bgLib},get bgSync(){return bgSync},toggleBgLock,nextBgLibItem,bgStats,bgLibCheck,addImageFiles,replaceImageFile,insertBadge,switchBadgeStyle,saveBadgeDef,resetBadgeDef,getBadgeDefs,getPhotoZones,savePhotoZoneFromImg,resetPhotoZone,activeZoneBox,fitItem,fitCanvas,toggleSafe,photoGuideBox,pruneStore,getTplStore,addTemplate,activateTemplate,overwriteTemplate,deleteTemplate,exportSettings,cloudCheck,diffDirection,mergeSettingsData,BADGE_STYLES,raster,svgString,STORE};
