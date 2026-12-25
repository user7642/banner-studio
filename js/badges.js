'use strict';
/* ---------- HỆ THỐNG BADGE DECAL (8 mẫu độc lập: 4 ngang · 4 đứng, tối ưu đọc trên điện thoại) ---------- */
const BADGE_PALETTES=[
  {id:'teal',   name:'Cổ vịt · Kim',   bg1:'#0F3A42', bg2:'#F2D27A', c1:'#FFFFFF', c2:'#0F3A42', c2s:'#F5D67B', bd:'#D6B46A', dark:true},
  {id:'slate',  name:'Than chì · Kem', bg1:'#1B2430', bg2:'#F3D98B', c1:'#FFFFFF', c2:'#1B2430', c2s:'#F3D98B', bd:'#C9B27C', dark:true},
  {id:'ivory',  name:'Trắng ngà · Đỏ', bg1:'#FCFBF8', bg2:'#8E1F24', c1:'#1C2329', c2:'#FFFFFF', c2s:'#8E1F24', bd:'#B89347', dark:false},
  {id:'crimson',name:'Đỏ son · Đồng',  bg1:'#7E1922', bg2:'#F3D78A', c1:'#FFFFFF', c2:'#611313', c2s:'#F6DD98', bd:'#DFBA69', dark:true},
  {id:'navy',   name:'Navy · Kem',     bg1:'#142D4C', bg2:'#E8CFA0', c1:'#FFFFFF', c2:'#142D4C', c2s:'#F2DDA8', bd:'#C8AF7E', dark:true},
  {id:'moss',   name:'Xanh rêu · Kim', bg1:'#183A37', bg2:'#E5C375', c1:'#FFFFFF', c2:'#183A37', c2s:'#F2D891', bd:'#CFAF68', dark:true}
];

const BADGE_STYLES=[
  {key:'split1', name:'Thanh đôi #1',   rows:1, tag:'1D',   def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:36, s2:31, gap:0,  ls1:0.7, ls2:0.6, rx:6,  bg1:'#0F3A42', bg2:'#F2D27A', c1:'#FFFFFF', c2:'#0F3A42', bd:'#D6B46A', shadow:true}, pos:'aboveFloor'},
  {key:'slim2',  name:'Thanh mảnh #2',  rows:1, tag:'1D',   def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:36, s2:30, gap:22, ls1:0.8, ls2:1.3, rx:4,  bg1:'#FCFBF8', bg2:'#B89347', c1:'#1C2329', c2:'#8E1F24', bd:'#C4A974', shadow:true}, pos:'topCenter'},
  {key:'pill1',  name:'Viên thuốc #1',  rows:1, tag:'1D',   def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:35, s2:29, gap:16, ls1:0.6, ls2:0.6, rx:40, bg1:'#1B2430', bg2:'#F3D98B', c1:'#FFFFFF', c2:'#1B2430', bd:'#C9B27C', shadow:true}, pos:'topCenter'},
  {key:'card2',  name:'Góc thẻ kép #2', rows:2, tag:'2D',   def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:27, s2:22, gap:12, ls1:0.5, ls2:1.2, rx:8,  bg1:'#FFFFFF', bg2:'#142D4C', c1:'#152536', c2:'#F5DDA0', bd:'#CBD4E1', shadow:true}, pos:'cornerBR'},
  {key:'vert1',  name:'Thẻ đứng #1',    rows:2, tag:'Đứng', def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:31, s2:23, gap:10, ls1:0.6, ls2:1.0, rx:10, bg1:'#7E1922', bg2:'#F3D78A', c1:'#FFFFFF', c2:'#5A1015', bd:'#DFBA69', shadow:true}, pos:'cornerBR'},
  {key:'vert2',  name:'Thẻ đứng #2',    rows:2, tag:'Đứng', def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:30, s2:22, gap:10, ls1:0.6, ls2:1.0, rx:8,  bg1:'#FCFBF8', bg2:'#8E1F24', c1:'#1C2329', c2:'#FFFFFF', bd:'#B89347', shadow:true}, pos:'cornerBR'},
  {key:'pillar', name:'Cột đứng mảnh',  rows:2, tag:'Đứng', def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:26, s2:20, gap:8,  ls1:0.4, ls2:0.7, rx:6,  bg1:'#142D4C', bg2:'#E8CFA0', c1:'#FFFFFF', c2:'#142D4C', bd:'#E8CFA0', shadow:true}, pos:'cornerBR'},
  {key:'seal',   name:'Tem tròn #1',    rows:2, tag:'Đứng', def:{t1:'DECAL DÁN TƯỜNG', t2:'CÓ KEO SẴN', font:'rc', bold:true, s1:27, s2:21, gap:8,  ls1:0.5, ls2:0.8, rx:0,  bg1:'#0F3A42', bg2:'#F2D27A', c1:'#FFFFFF', c2:'#0F3A42', bd:'#D6B46A', shadow:true}, pos:'cornerBR'}
];
const badgeMeta=k=>BADGE_STYLES.find(s=>s.key===(k==='dock'?'vert1':k))||BADGE_STYLES[0];

function splitVertLines(str){
  const s=String(str||'').trim();
  if(!s)return[];
  if(s.includes('\n'))return s.split('\n').map(x=>x.trim()).filter(Boolean);
  if(s.includes('/'))return s.split('/').map(x=>x.trim()).filter(Boolean);
  const w=s.split(/\s+/);
  if(w.length<=1)return[s];
  if(w.length===2)return[w[0],w[1]];
  if(w.length===3&&w[0].length<=6)return[w[0],w[1]+' '+w[2]];
  let best=1, bs=1e9;
  for(let i=1;i<w.length;i++){
    const a=w.slice(0,i).join(' ').length, b=w.slice(i).join(' ').length;
    const sc=Math.max(a,b)*2+Math.abs(a-b);
    if(sc<bs){bs=sc;best=i}
  }
  return[w.slice(0,best).join(' '),w.slice(best).join(' ')];
}

function twBadge(s,size,ls=0,font='rc',bold=true){
  const F=FONTS[font]||FONTS.rc, str=String(s||'');
  if(!str)return 0;
  mctx.font=`${F.w(bold)} ${size}px ${F.css}`;
  return mctx.measureText(str).width+Math.max(0,str.length-1)*ls;
}

function badgeMetrics(it){
  const s1=+it.s1||36, s2=+it.s2||30, gap=(it.gap==null||isNaN(+it.gap))?14:+it.gap, ls1=+it.ls1||0, ls2=+it.ls2||0;
  const w1=twBadge(it.t1,s1,ls1,it.font,it.bold), w2=twBadge(it.t2,s2,ls2,it.font,it.bold);
  const k=it.style==='dock'?'vert1':it.style;
  if(k==='split1'){
    const px1=Math.max(22,s1*.72), px2=Math.max(20,s2*.72);
    const bw1=Math.max(w1+px1*2,s1*3.4), bw2=it.t2?Math.max(w2+px2*2,s2*2.6):0;
    const h=Math.round(Math.max(s1,s2)*1.74);
    return{w:r(bw1+bw2,1),h,bw1:r(bw1,1),bw2:r(bw2,1),w1,w2};
  }
  if(k==='slim2'){
    const px=Math.max(24,s1*.72), sep=Math.max(10,gap);
    const h=Math.round(Math.max(s1,s2)*1.68);
    const w=w1+(it.t2?sep*2+w2:0)+px*2;
    return{w:r(w,1),h,px,sep,w1,w2};
  }
  if(k==='pill1'){
    const padL=Math.max(24,s1*.74), padR=7, inPad=Math.max(18,s2*.64), mid=Math.max(8,gap);
    const h=Math.round(Math.max(s1,s2)*1.82);
    const pillH=h-padR*2, pillW=it.t2?Math.max(w2+inPad*2,s2*2.6):0;
    const w=padL+w1+(it.t2?mid+pillW+padR:padL);
    return{w:r(w,1),h,padL,padR,mid,pillW:r(pillW,1),pillH:r(pillH,1),w1,w2};
  }
  if(k==='card2'){
    const px=Math.max(16,s1*.62), h1=Math.round(s1*1.78), h2=it.t2?Math.round(s2*1.85+Math.max(0,(gap-12)*.5)):0;
    const w=Math.max(w1,w2)+px*2;
    return{w:r(Math.max(w,210),1),h:h1+h2,h1,h2,w1,w2};
  }
  if(k==='vert1'){
    const lines1=splitVertLines(it.t1);
    const s1a=lines1.length>=2?r(s1*1.18,1):s1, s1b=lines1.length>=2?r(s1*.92,1):s1;
    const mw1=lines1.reduce((mx,ln,i)=>Math.max(mx,twBadge(ln,i===0?s1a:s1b,ls1,it.font,it.bold)),0);
    const px=Math.max(16,s1*.54), subGap=Math.max(8,Math.round(gap*.82));
    const topPad=Math.round(s1*.72), botPad=Math.round(s1*.62);
    const text1H=lines1.reduce((acc,_,i)=>acc+(i?subGap:0)+(i===0?s1a:s1b)*.80,0);
    const h1=Math.max(Math.round(topPad+text1H+botPad),Math.round(s1*3.95));
    const h2=it.t2?Math.max(Math.round(s2*2.55+Math.max(0,gap-10)*.5),58):0;
    const rawW=Math.max(mw1,w2)+px*2;
    const w=Math.max(168,rawW);
    const h=Math.max(h1+h2,Math.round(w*1.12));
    const h1Adj=h-h2;
    return{w:r(w,1),h,h1:h1Adj,h2,lines1,s1a,s1b,subGap,w1:mw1,w2};
  }
  if(k==='vert2'){
    const lines1=splitVertLines(it.t1);
    const s1a=lines1.length>=2?r(s1*1.16,1):s1, s1b=lines1.length>=2?r(s1*.92,1):s1;
    const mw1=lines1.reduce((mx,ln,i)=>Math.max(mx,twBadge(ln,i===0?s1a:s1b,ls1,it.font,it.bold)),0);
    const px=Math.max(18,s1*.60), subGap=Math.max(8,Math.round(gap*.82));
    const topPad=Math.round(s1*.76), botPad=Math.round(s1*.66);
    const text1H=lines1.reduce((acc,_,i)=>acc+(i?subGap:0)+(i===0?s1a:s1b)*.80,0);
    const h1=Math.max(Math.round(topPad+text1H+botPad),Math.round(s1*3.8));
    const h2=it.t2?Math.max(Math.round(s2*2.45+Math.max(0,gap-10)*.5),54):0;
    const rawW=Math.max(mw1,w2)+px*2;
    const w=Math.max(170,rawW);
    const h=Math.max(h1+h2,Math.round(w*1.14));
    const h1Adj=h-h2;
    return{w:r(w,1),h,h1:h1Adj,h2,lines1,s1a,s1b,subGap,w1:mw1,w2};
  }
  if(k==='pillar'){
    const lines1=splitVertLines(it.t1);
    const s1a=lines1.length>=2?r(s1*1.12,1):s1, s1b=lines1.length>=2?r(s1*.88,1):s1;
    const mw1=lines1.reduce((mx,ln,i)=>Math.max(mx,twBadge(ln,i===0?s1a:s1b,ls1,it.font,it.bold)),0);
    const barW=Math.max(7,Math.round(s1*.28)), px=Math.max(11,s1*.42), subGap=Math.max(6,Math.round(gap*.78));
    const topPad=Math.round(s1*.66), botPad=Math.round(s1*.58);
    const text1H=lines1.reduce((acc,_,i)=>acc+(i?subGap:0)+(i===0?s1a:s1b)*.80,0);
    const h1=Math.max(Math.round(topPad+text1H+botPad),Math.round(s1*3.65));
    const h2=it.t2?Math.max(Math.round(s2*2.35+Math.max(0,gap-8)*.45),48):0;
    const rawW=Math.max(mw1+barW+px*2,w2+px*2);
    const w=Math.max(142,rawW);
    const h=Math.max(h1+h2,Math.round(w*1.24));
    const h1Adj=h-h2;
    return{w:r(w,1),h,h1:h1Adj,h2,barW,lines1,s1a,s1b,subGap,w1:mw1,w2};
  }
  if(k==='seal'){
    const lines1=splitVertLines(it.t1);
    const s1a=lines1.length>=2?r(s1*1.15,1):s1, s1b=lines1.length>=2?r(s1*.90,1):s1;
    const mw1=lines1.reduce((mx,ln,i)=>Math.max(mx,twBadge(ln,i===0?s1a:s1b,ls1,it.font,it.bold)),0);
    const subGap=Math.max(6,Math.round(gap*.75));
    const text1H=lines1.reduce((acc,_,i)=>acc+(i?subGap:0)+(i===0?s1a:s1b)*.80,0);
    const d=Math.max(184,Math.ceil(Math.max(mw1/.82,it.t2?w2/.74:0,(text1H+(it.t2?s2+gap*2:0))*1.62)));
    return{w:d,h:d,d,lines1,s1a,s1b,subGap,w1:mw1,w2};
  }
  /* tương thích ngược cho dự án .json cũ (ribbon, frame1, stack1) */
  if(k==='ribbon'){
    const slant=Math.round(Math.max(16,s1*.58)), barW=7, px=Math.max(15,s1*.56), py=Math.round(s1*.52);
    const h=Math.round(py*2+s1*.88+(it.t2?gap+s2*.88:0));
    const w=Math.max(w1,w2)+slant+px*2+barW;
    return{w:r(Math.max(w,220),1),h,slant,barW,px,py,w1,w2};
  }
  if(k==='frame1'){
    const px=Math.max(28,s1*.84), py=Math.round(s1*.52);
    const h=Math.round(py*2+s1*.86+(it.t2?gap+s2*.86:0));
    const w=Math.max(w1,w2+48)+px*2;
    return{w:r(Math.max(w,280),1),h,px,py,w1,w2};
  }
  const px=Math.max(18,s1*.64), py=Math.round(s1*.54);
  const h=Math.round(py*2+s1*.88+(it.t2?gap+s2*.88:0));
  const w=Math.max(w1,w2)+px*2;
  return{w:r(Math.max(w,210),1),h,px,py,w1,w2};
}

function badgeBox(it){const m=badgeMetrics(it);return{x:r(it.x-m.w/2,1),y:r(it.y,1),width:m.w,height:m.h,m}}

function badgePosPreset(it,mode){
  const m=badgeMetrics(it);
  if(mode==='topLeft'){it.x=r(36+m.w/2,1);it.y=24}
  else if(mode==='topCenter'){it.x=500;it.y=24}
  else if(mode==='topRight'){it.x=r(964-m.w/2,1);it.y=24}
  else if(mode==='safeLeft'){it.x=r(36+m.w/2,1);it.y=r(868-m.h,1)}
  else if(mode==='aboveFloor'){it.x=500;it.y=r(868-m.h,1)}
  else if(mode==='safeRight'){it.x=r(964-m.w/2,1);it.y=r(868-m.h,1)}
  else if(mode==='cornerBR'){it.x=r(992-m.w/2,1);it.y=r(992-m.h,1)}
}

function applyBadgePalette(it,pal){
  it.bd=pal.bd;
  const k=it.style==='dock'?'vert1':it.style;
  if(k==='card2'||k==='vert2'){
    if(pal.dark){it.bg1=k==='vert2'?'#FCFBF8':'#FFFFFF';it.c1=pal.bg1;it.bg2=pal.bg1;it.c2=pal.c2s}
    else{it.bg1=pal.bg1;it.c1=pal.c1;it.bg2=pal.bg2;it.c2=pal.c2}
  }else if(k==='split1'||k==='pill1'||k==='vert1'||k==='pillar'||k==='seal'){
    it.bg1=pal.bg1;it.bg2=pal.bg2;it.c1=pal.c1;it.c2=pal.c2;
  }else{
    it.bg1=pal.bg1;it.bg2=pal.bg2;it.c1=pal.c1;it.c2=pal.c2s;
  }
}

function renderBadges(){
  const g=$('#gBadges'), fg=$('#gFilters'), present=new Set();
  (S.badges||[]).forEach(it=>{
    present.add(it.id);
    let el=bdgEls.get(it.id);
    if(!el){el=document.createElementNS(SVGNS,'g');bdgEls.set(it.id,el)}
    const shId='bdg-sh-'+it.id, clId='bdg-cl-'+it.id;
    let f=document.getElementById(shId);
    if(it.shadow){
      if(!f){
        f=document.createElementNS(SVGNS,'filter');f.id=shId;
        f.setAttribute('x','-20%');f.setAttribute('y','-25%');f.setAttribute('width','140%');f.setAttribute('height','160%');
        f.setAttribute('color-interpolation-filters','sRGB');
        f.innerHTML='<feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dx="0" dy="4"/><feComponentTransfer><feFuncA type="linear" slope="0.26"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>';
        fg.appendChild(f);
      }
    }else if(f){f.remove()}

    const b=badgeBox(it), {x,y,width:w,height:h,m}=b;
    const F=FONTS[it.font]||FONTS.rc, fw=F.w(it.bold);
    const s1=+it.s1||36, s2=+it.s2||30, gap=(it.gap==null||isNaN(+it.gap))?14:+it.gap, ls1=+it.ls1||0, ls2=+it.ls2||0;
    const rx=clamp(+it.rx||0,0,h/2);
    const bg1=esc(it.bg1), bg2=esc(it.bg2), c1=esc(it.c1), c2=esc(it.c2), bd=esc(it.bd);
    const txt=(str,tx,ty,sz,fill,ls,anc='middle')=>str?`<text x="${r(tx,1)}" y="${r(ty,1)}" font-family="${esc(F.css)}" font-weight="${fw}" font-size="${r(sz,1)}" fill="${esc(fill)}" text-anchor="${anc}"${ls?` letter-spacing="${r(ls,2)}"`:''}>${esc(str)}</text>`:'';
    const k=it.style==='dock'?'vert1':it.style;
    let inner='';

    if(k==='split1'){
      const cy=y+h/2;
      inner+=`<defs><clipPath id="${clId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<rect x="${x}" y="${y}" width="${m.bw1}" height="${h}" fill="${bg1}"/>`;
      if(it.t2)inner+=`<rect x="${r(x+m.bw1,1)}" y="${y}" width="${r(m.bw2+1,1)}" height="${h}" fill="${bg2}"/>`;
      inner+=`</g>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${bd}" stroke-width="1.2" stroke-opacity="0.45"/>`;
      inner+=txt(it.t1,x+m.bw1/2,cy+s1*.345,s1,c1,ls1);
      if(it.t2)inner+=txt(it.t2,x+m.bw1+m.bw2/2,cy+s2*.345,s2,c2,ls2);
    }else if(k==='slim2'){
      const cy=y+h/2, sepX=x+m.px+m.w1+m.sep;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${bg1}" stroke="${bd}" stroke-width="1.6"/>`;
      inner+=`<line x1="${r(x+10,1)}" y1="${r(y+4.5,1)}" x2="${r(x+w-10,1)}" y2="${r(y+4.5,1)}" stroke="${bd}" stroke-width="0.8" stroke-opacity="0.45"/>`;
      inner+=`<line x1="${r(x+10,1)}" y1="${r(y+h-4.5,1)}" x2="${r(x+w-10,1)}" y2="${r(y+h-4.5,1)}" stroke="${bd}" stroke-width="0.8" stroke-opacity="0.45"/>`;
      inner+=txt(it.t1,x+m.px+m.w1/2,cy+s1*.345,s1,c1,ls1);
      if(it.t2){
        inner+=`<line x1="${r(sepX,1)}" y1="${r(y+h*.22,1)}" x2="${r(sepX,1)}" y2="${r(y+h*.78,1)}" stroke="${bg2}" stroke-width="2" stroke-linecap="round"/>`;
        inner+=txt(it.t2,sepX+m.sep+m.w2/2,cy+s2*.345,s2,c2,ls2);
      }
    }else if(k==='pill1'){
      const cy=y+h/2, rr=Math.min(rx||h/2,h/2);
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r(rr,1)}" fill="${bg1}" stroke="${bd}" stroke-width="1.4" stroke-opacity="0.5"/>`;
      inner+=txt(it.t1,x+m.padL+m.w1/2,cy+s1*.345,s1,c1,ls1);
      if(it.t2){
        const px=x+w-m.padR-m.pillW, py=y+m.padR, pr=Math.min(rr-m.padR*.7,m.pillH/2);
        inner+=`<rect x="${r(px,1)}" y="${r(py,1)}" width="${m.pillW}" height="${m.pillH}" rx="${r(Math.max(2,pr),1)}" fill="${bg2}"/>`;
        inner+=txt(it.t2,px+m.pillW/2,cy+s2*.345,s2,c2,ls2);
      }
    }else if(k==='card2'){
      inner+=`<defs><clipPath id="${clId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${m.h1}" fill="${bg1}"/>`;
      if(it.t2)inner+=`<rect x="${x}" y="${r(y+m.h1,1)}" width="${w}" height="${r(m.h2+1,1)}" fill="${bg2}"/>`;
      inner+=`</g>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${bd}" stroke-width="1.5"/>`;
      inner+=txt(it.t1,x+w/2,y+m.h1/2+s1*.345,s1,c1,ls1);
      if(it.t2)inner+=txt(it.t2,x+w/2,y+m.h1+m.h2/2+s2*.345,s2,c2,ls2);
    }else if(k==='vert1'){
      const cx=x+w/2, lines=m.lines1;
      inner+=`<defs><clipPath id="${clId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${m.h1}" fill="${bg1}"/>`;
      if(it.t2)inner+=`<rect x="${x}" y="${r(y+m.h1,1)}" width="${w}" height="${r(m.h2+1,1)}" fill="${bg2}"/>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="5" fill="${bd}" opacity="0.95"/>`;
      inner+=`</g>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${bd}" stroke-width="1.5" stroke-opacity="0.8"/>`;
      const blockH=lines.reduce((acc,_,i)=>acc+(i?m.subGap:0)+(i===0?m.s1a:m.s1b)*.80,0);
      let curY=y+5+(m.h1-5-blockH)/2;
      lines.forEach((ln,i)=>{
        const sz=i===0?m.s1a:m.s1b;
        const ls=i===0&&lines.length>=2?ls1+1.2:ls1;
        curY+=sz*.80;
        inner+=txt(ln,cx,curY,sz,c1,ls);
        curY+=m.subGap;
      });
      if(it.t2){
        inner+=`<polygon points="${r(cx,1)},${r(y+m.h1-4.5,1)} ${r(cx+5,1)},${r(y+m.h1,1)} ${r(cx,1)},${r(y+m.h1+4.5,1)} ${r(cx-5,1)},${r(y+m.h1,1)}" fill="${bg2}" stroke="${bg1}" stroke-width="1.5"/>`;
        inner+=txt(it.t2,cx,y+m.h1+m.h2/2+s2*.345,s2,c2,ls2);
      }
    }else if(k==='vert2'){
      const cx=x+w/2, lines=m.lines1;
      inner+=`<defs><clipPath id="${clId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${m.h1}" fill="${bg1}"/>`;
      if(it.t2)inner+=`<rect x="${x}" y="${r(y+m.h1,1)}" width="${w}" height="${r(m.h2+1,1)}" fill="${bg2}"/>`;
      inner+=`</g>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${bd}" stroke-width="1.8"/>`;
      if(m.h1>24){
        inner+=`<rect x="${r(x+5.5,1)}" y="${r(y+5.5,1)}" width="${r(w-11,1)}" height="${r(m.h1-11,1)}" rx="${Math.max(0,r(rx-3,1))}" fill="none" stroke="${bd}" stroke-width="1" stroke-opacity="0.7"/>`;
      }
      const blockH=lines.reduce((acc,_,i)=>acc+(i?m.subGap:0)+(i===0?m.s1a:m.s1b)*.80,0);
      let curY=y+6+(m.h1-12-blockH)/2;
      lines.forEach((ln,i)=>{
        const sz=i===0?m.s1a:m.s1b;
        const ls=i===0&&lines.length>=2?ls1+1.1:ls1;
        curY+=sz*.80;
        inner+=txt(ln,cx,curY,sz,c1,ls);
        curY+=m.subGap;
      });
      if(it.t2){
        inner+=`<line x1="${r(x+6,1)}" y1="${r(y+m.h1,1)}" x2="${r(x+w-6,1)}" y2="${r(y+m.h1,1)}" stroke="${bd}" stroke-width="1.2"/>`;
        inner+=txt(it.t2,cx,y+m.h1+m.h2/2+s2*.345,s2,c2,ls2);
      }
    }else if(k==='pillar'){
      const cx1=x+m.barW+(w-m.barW)/2, cx2=x+w/2, lines=m.lines1;
      inner+=`<defs><clipPath id="${clId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${m.h1}" fill="${bg1}"/>`;
      inner+=`<rect x="${x}" y="${y}" width="${m.barW}" height="${m.h1}" fill="${bg2}"/>`;
      if(it.t2)inner+=`<rect x="${x}" y="${r(y+m.h1,1)}" width="${w}" height="${r(m.h2+1,1)}" fill="${bg2}"/>`;
      inner+=`</g>`;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${bd}" stroke-width="1.4" stroke-opacity="0.85"/>`;
      const blockH=lines.reduce((acc,_,i)=>acc+(i?m.subGap:0)+(i===0?m.s1a:m.s1b)*.80,0);
      let curY=y+(m.h1-blockH)/2;
      lines.forEach((ln,i)=>{
        const sz=i===0?m.s1a:m.s1b;
        const ls=i===0&&lines.length>=2?ls1+0.9:ls1;
        curY+=sz*.80;
        inner+=txt(ln,cx1,curY,sz,c1,ls);
        curY+=m.subGap;
      });
      if(it.t2){
        inner+=txt(it.t2,cx2,y+m.h1+m.h2/2+s2*.345,s2,c2,ls2);
      }
    }else if(k==='seal'){
      const R=w/2, cx=x+R, cy=y+R, bandY=it.t2?y+h*.62:y+h, lines=m.lines1;
      inner+=`<defs><clipPath id="${clId}"><circle cx="${r(cx,1)}" cy="${r(cy,1)}" r="${r(R,1)}"/></clipPath></defs>`;
      inner+=`<g clip-path="url(#${clId})">`;
      inner+=`<circle cx="${r(cx,1)}" cy="${r(cy,1)}" r="${r(R,1)}" fill="${bg1}"/>`;
      if(it.t2){
        inner+=`<rect x="${x}" y="${r(bandY,1)}" width="${w}" height="${r(y+h-bandY+1,1)}" fill="${bg2}"/>`;
        inner+=`<line x1="${x}" y1="${r(bandY,1)}" x2="${r(x+w,1)}" y2="${r(bandY,1)}" stroke="${bd}" stroke-width="1.6"/>`;
      }
      inner+=`</g>`;
      inner+=`<circle cx="${r(cx,1)}" cy="${r(cy,1)}" r="${r(R-1.1,1)}" fill="none" stroke="${bd}" stroke-width="2.2"/>`;
      inner+=`<circle cx="${r(cx,1)}" cy="${r(cy,1)}" r="${r(Math.max(4,R-6.5),1)}" fill="none" stroke="${bd}" stroke-width="1" stroke-opacity="0.68"/>`;
      const blockH=lines.reduce((acc,_,i)=>acc+(i?m.subGap:0)+(i===0?m.s1a:m.s1b)*.80,0);
      const topZoneH=(bandY-y)-18;
      let curY=y+16+Math.max(0,(topZoneH-blockH)/2);
      lines.forEach((ln,i)=>{
        const sz=i===0?m.s1a:m.s1b;
        const ls=i===0&&lines.length>=2?ls1+1.0:ls1;
        curY+=sz*.80;
        inner+=txt(ln,cx,curY,sz,c1,ls);
        curY+=m.subGap;
      });
      if(it.t2){
        const botMid=bandY+(y+h-12-bandY)/2;
        inner+=txt(it.t2,cx,botMid+s2*.31,s2,c2,ls2);
      }
    }else if(k==='frame1'){
      const cx=x+w/2, y1=y+m.py+s1*.80, y2=y1+gap+s2*.80;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${bg1}" stroke="${bd}" stroke-width="2.2"/>`;
      inner+=`<rect x="${r(x+5.5,1)}" y="${r(y+5.5,1)}" width="${r(w-11,1)}" height="${r(h-11,1)}" rx="${Math.max(0,r(rx-2,1))}" fill="none" stroke="${bd}" stroke-width="1" stroke-opacity="0.78"/>`;
      inner+=txt(it.t1,cx,y1,s1,c1,ls1);
      if(it.t2){
        const ly=y2-s2*.33, hw=m.w2/2+10, lw=16;
        inner+=`<line x1="${r(cx-hw-lw,1)}" y1="${r(ly,1)}" x2="${r(cx-hw,1)}" y2="${r(ly,1)}" stroke="${bd}" stroke-width="1.5"/>`;
        inner+=`<line x1="${r(cx+hw,1)}" y1="${r(ly,1)}" x2="${r(cx+hw+lw,1)}" y2="${r(ly,1)}" stroke="${bd}" stroke-width="1.5"/>`;
        inner+=txt(it.t2,cx,y2,s2,c2,ls2);
      }
    }else if(k==='ribbon'){
      const cx=x+m.slant+(w-m.slant-m.barW)/2, y1=y+m.py+s1*.80, y2=y1+gap+s2*.80;
      const pts=`${r(x+m.slant,1)},${y} ${r(x+w,1)},${y} ${r(x+w,1)},${r(y+h,1)} ${x},${r(y+h,1)}`;
      inner+=`<polygon points="${pts}" fill="${bg1}"/>`;
      inner+=`<rect x="${r(x+w-m.barW,1)}" y="${y}" width="${m.barW}" height="${h}" fill="${bg2}"/>`;
      inner+=`<line x1="${r(x+m.slant+2,1)}" y1="${r(y+1,1)}" x2="${r(x+w-m.barW,1)}" y2="${r(y+1,1)}" stroke="${bd}" stroke-width="1.2" stroke-opacity="0.55"/>`;
      inner+=txt(it.t1,cx,y1,s1,c1,ls1);
      if(it.t2)inner+=txt(it.t2,cx,y2,s2,c2,ls2);
    }else{
      const cx=x+w/2, y1=y+m.py+s1*.80, y2=y1+gap+s2*.80;
      inner+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${bg1}" stroke="${bd}" stroke-width="1.5" stroke-opacity="0.85"/>`;
      inner+=`<rect x="${r(x+4.5,1)}" y="${r(y+4.5,1)}" width="${r(w-9,1)}" height="${r(h-9,1)}" rx="${Math.max(0,r(rx-3,1))}" fill="none" stroke="${bd}" stroke-width="0.8" stroke-opacity="0.32"/>`;
      inner+=txt(it.t1,cx,y1,s1,c1,ls1);
      if(it.t2){
        const ly=y1+gap*.44, hw=Math.min(w*.34,120);
        inner+=`<line x1="${r(cx-hw,1)}" y1="${r(ly,1)}" x2="${r(cx-6,1)}" y2="${r(ly,1)}" stroke="${bg2}" stroke-width="1.2" stroke-opacity="0.72"/>`;
        inner+=`<line x1="${r(cx+6,1)}" y1="${r(ly,1)}" x2="${r(cx+hw,1)}" y2="${r(ly,1)}" stroke="${bg2}" stroke-width="1.2" stroke-opacity="0.72"/>`;
        inner+=`<polygon points="${r(cx,1)},${r(ly-3.2,1)} ${r(cx+3.2,1)},${r(ly,1)} ${r(cx,1)},${r(ly+3.2,1)} ${r(cx-3.2,1)},${r(ly,1)}" fill="${bg2}" opacity="0.9"/>`;
        inner+=txt(it.t2,cx,y2,s2,c2,ls2);
      }
    }

    el.innerHTML=inner;
    if(it.shadow)el.setAttribute('filter',`url(#${shId})`);else el.removeAttribute('filter');
    el.style.display=it.hide?'none':'';
    g.appendChild(el);
  });
  for(const[id,el]of bdgEls)if(!present.has(id)){el.remove();bdgEls.delete(id);const f=$('#bdg-sh-'+id);if(f)f.remove()}
}

const BADGE_DEF_KEY='bannerStudio.badgeDefs1';
const getBadgeDefs=()=>{try{const o=JSON.parse(localStorage.getItem(BADGE_DEF_KEY)||'{}');return(o&&typeof o==='object'&&!Array.isArray(o))?o:{}}catch(e){return{}}};
const getBadgeDef=k=>{const key=badgeMeta(k).key,o=getBadgeDefs();return(o[key]&&typeof o[key]==='object')?o[key]:null};
function saveBadgeDef(it){
  const meta=badgeMeta(it.style), defs=getBadgeDefs();
  defs[meta.key]={x:r(it.x,1),y:r(it.y,1),t1:it.t1,t2:it.t2,font:it.font,bold:!!it.bold,s1:r(it.s1,1),s2:r(it.s2,1),gap:r(it.gap,1),ls1:r(it.ls1,2),ls2:r(it.ls2,2),rx:r(it.rx,1),bg1:it.bg1,bg2:it.bg2,c1:it.c1,c2:it.c2,bd:it.bd,shadow:!!it.shadow,updatedAt:new Date().toISOString()};
  try{localStorage.setItem(BADGE_DEF_KEY,JSON.stringify(defs));markLocalSettingsChanged();renderLeft();renderRight();
    toast(`Đã lưu mặc định riêng cho ${meta.name} (X ${defs[meta.key].x}, Y ${defs[meta.key].y}).`);
  }catch(e){toast('Không lưu được mặc định mẫu vào trình duyệt.')}
}
function resetBadgeDef(it){
  const meta=badgeMeta(it.style), defs=getBadgeDefs();
  delete defs[meta.key];
  try{localStorage.setItem(BADGE_DEF_KEY,JSON.stringify(defs))}catch(e){}
  markLocalSettingsChanged();
  Object.assign(it,JSON.parse(JSON.stringify(meta.def)));
  badgePosPreset(it,meta.pos);
  commit();renderAll();toast(`Đã đưa ${meta.name} về mặc định gốc.`);
}
function switchBadgeStyle(it,v){
  const prevMeta=badgeMeta(it.style), meta=badgeMeta(v), d=meta.def;
  const k=clamp((+it.s1||prevMeta.def.s1)/(prevMeta.def.s1||36),.45,3);
  it.style=meta.key;
  it.s1=r(clamp(d.s1*k,14,120),1);
  it.s2=r(clamp(d.s2*k,12,100),1);
  it.gap=d.gap>0?r(clamp(d.gap*k,0,60),1):0;
  it.ls1=d.ls1; it.ls2=d.ls2; it.rx=d.rx;
  it.bg1=d.bg1; it.bg2=d.bg2; it.c1=d.c1; it.c2=d.c2; it.bd=d.bd; it.shadow=d.shadow;
  let m=badgeMetrics(it);
  if(m.w>960){
    const f=960/m.w;
    it.s1=r(clamp(it.s1*f,14,120),1);
    it.s2=r(clamp(it.s2*f,12,100),1);
    if(it.gap>0)it.gap=r(clamp(it.gap*f,0,60),1);
    m=badgeMetrics(it);
  }
  it.x=r(clamp(it.x,m.w/2,1000-m.w/2),1);
  it.y=r(clamp(it.y,0,1000-m.h),1);
}
function insertBadge(styleKey,pos){
  const st=badgeMeta(styleKey), saved=getBadgeDef(st.key);
  const base=JSON.parse(JSON.stringify(saved?Object.assign({},st.def,saved):st.def));
  const it=Object.assign({id:uid(),style:st.key,x:500,y:800,hide:false},base);
  if(!S.badges)S.badges=[];
  if(pos){const m=badgeMetrics(it);it.x=r(pos.x,1);it.y=r(pos.y-m.h/2,1)}
  else if(saved&&typeof saved.x==='number'&&typeof saved.y==='number'){it.x=r(saved.x,1);it.y=r(saved.y,1)}
  else badgePosPreset(it,st.pos);
  S.badges.push(it);commit();renderAll();select({t:'bdg',id:it.id},true);
}
