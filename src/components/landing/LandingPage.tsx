import React, { useEffect, useRef, useState } from 'react';

interface LandingPageProps {
  isLoggedIn: boolean;
  onUpload: (file: File) => void;
  onDemo: () => void;
  onAuth?: () => void;
  onUploadDocs?: () => void;
  onSummary?: () => void;
  onHome?: () => void;
  onSos?: () => void;
}

export function LandingPage({ isLoggedIn, onDemo, onAuth, onUploadDocs, onSummary, onHome, onSos }: LandingPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<{x:number;y:number;r:number;a:number;da:number}[]|null>(null);
  const curRef = useRef(0);
  const tgtRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [isLight, setIsLight] = useState(() => document.documentElement.classList.contains('light'));
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains('light');
    document.documentElement.classList.toggle('light', next);
    localStorage.setItem('ds-theme', next ? 'light' : 'dark');
    setIsLight(next);
  }

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let W = 0, H = 0;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      starsRef.current = null;
    }
    resize();
    window.addEventListener('resize', resize);

    const driver = document.getElementById('ds-driver')!;

    function getP() {
      const total = driver.offsetHeight - window.innerHeight;
      return Math.max(0, Math.min(1, window.scrollY / total));
    }

    function onScroll() { tgtRef.current = getP(); }
    window.addEventListener('scroll', onScroll, { passive: true });

    const brandEl = document.getElementById('ds-brand')!;
    const cueEl   = document.getElementById('ds-cue')!;
    const tabsOv  = document.getElementById('ds-tabs-overlay')!;
    const tabsMod = document.getElementById('ds-tabs-modal')!;
    const cards   = [1,2,3,4,5,6].map(i => document.getElementById('ds-tc'+i)!);

    function clamp(v:number,a:number,b:number){return Math.max(a,Math.min(b,v));}
    function lerp(a:number,b:number,t:number){return a+(b-a)*t;}
    function eio(t:number){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
    function eout(t:number){return 1-Math.pow(1-t,3);}
    function eout2(t:number){return 1-Math.pow(1-t,2);}

    function rr(x:number,y:number,w:number,h:number,r:number){
      ctx.beginPath();
      ctx.moveTo(x+r,y);
      ctx.lineTo(x+w-r,y); ctx.arcTo(x+w,y,x+w,y+r,r);
      ctx.lineTo(x+w,y+h-r); ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
      ctx.lineTo(x+r,y+h); ctx.arcTo(x,y+h,x,y+h-r,r);
      ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r);
      ctx.closePath();
    }

    function drawDoc(cx:number,cy:number,w:number,h:number,rot:number,alpha:number,highlight:boolean){
      ctx.save();
      ctx.globalAlpha=alpha;
      ctx.translate(cx,cy);
      ctx.rotate(rot);
      const hw=w/2,hh=h/2,rx=w*0.04;
      ctx.save();ctx.globalAlpha*=0.4;ctx.shadowColor='rgba(0,0,0,0.9)';ctx.shadowBlur=w*0.15;ctx.shadowOffsetY=w*0.05;ctx.fillStyle='#1a0800';rr(-hw,-hh,w,h,rx);ctx.fill();ctx.restore();
      const pG=ctx.createLinearGradient(-hw,-hh,hw,hh);
      if(highlight){pG.addColorStop(0,'#ffffff');pG.addColorStop(1,'#fdf8f0');}
      else{pG.addColorStop(0,'#2a2018');pG.addColorStop(1,'#1e1610');}
      ctx.fillStyle=pG;rr(-hw,-hh,w,h,rx);ctx.fill();
      const hBarH=h*0.14;
      const hG=ctx.createLinearGradient(-hw,-hh,hw,-hh);
      hG.addColorStop(0,highlight?'#7a3e0a':'#3a2010');hG.addColorStop(1,highlight?'#c4721a':'#6a3810');
      ctx.fillStyle=hG;
      ctx.save();ctx.beginPath();ctx.moveTo(-hw+rx,-hh);ctx.lineTo(hw-rx,-hh);ctx.arcTo(hw,-hh,hw,-hh+rx,rx);ctx.lineTo(hw,-hh+hBarH);ctx.lineTo(-hw,-hh+hBarH);ctx.lineTo(-hw,-hh+rx);ctx.arcTo(-hw,-hh,-hw+rx,-hh,rx);ctx.closePath();ctx.fill();ctx.restore();
      ctx.fillStyle=highlight?'rgba(255,255,255,0.2)':'rgba(200,150,80,0.25)';ctx.beginPath();ctx.arc(-hw+w*0.1,-hh+hBarH*0.5,w*0.05,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=highlight?'rgba(255,255,255,0.75)':'rgba(210,160,80,0.6)';ctx.fillRect(-hw+w*0.19,-hh+hBarH*0.25,w*0.38,hBarH*0.15);
      ctx.fillStyle=highlight?'rgba(255,255,255,0.38)':'rgba(180,130,60,0.4)';ctx.fillRect(-hw+w*0.19,-hh+hBarH*0.58,w*0.26,hBarH*0.11);
      const lineA=highlight?'rgba(120,90,40,0.08)':'rgba(180,130,60,0.08)';
      const startY=-hh+hBarH+h*0.06,lineSpacing=h*0.065;
      for(let i=0;i<8;i++){const ly=startY+i*lineSpacing;if(ly>hh-h*0.04)break;ctx.fillStyle=lineA;ctx.fillRect(-hw+w*0.07,ly,w*0.86,1);}
      const cc=['#0d9488','#1d4ed8','#7c3aed','#dc2626','#d97706','#059669'];
      const contentY=-hh+hBarH+h*0.07,blockW=(w*0.82)/3-w*0.02,blockH=h*0.13;
      for(let row=0;row<2;row++){for(let col=0;col<3;col++){
        const bx=-hw+w*0.07+col*(blockW+w*0.03),by=contentY+row*(blockH+h*0.04),idx=row*3+col;
        ctx.fillStyle=highlight?'rgba(255,255,255,0.85)':'rgba(255,200,100,0.07)';rr(bx,by,blockW,blockH,w*0.018);ctx.fill();
        ctx.globalAlpha*=highlight?1:0.55;ctx.fillStyle=cc[idx];rr(bx,by,blockW,blockH*0.2,w*0.018);ctx.fill();ctx.fillRect(bx,by+blockH*0.1,blockW,blockH*0.1);ctx.globalAlpha/=highlight?1:0.55;
        ctx.fillStyle=highlight?'rgba(15,23,42,0.7)':'rgba(200,160,90,0.35)';ctx.fillRect(bx+w*0.02,by+blockH*0.30,blockW*0.7,blockH*0.09);
        ctx.fillStyle=highlight?'rgba(100,116,139,0.5)':'rgba(180,140,70,0.25)';ctx.fillRect(bx+w*0.02,by+blockH*0.46,blockW*0.88,blockH*0.08);ctx.fillRect(bx+w*0.02,by+blockH*0.58,blockW*0.72,blockH*0.08);
      }}
      ctx.save();ctx.strokeStyle=highlight?'rgba(212,131,42,0.5)':'rgba(160,100,30,0.25)';ctx.lineWidth=highlight?w*0.012:w*0.008;rr(-hw,-hh,w,h,rx);ctx.stroke();ctx.restore();
      ctx.restore();
    }

    function drawFolder(cx:number,cy:number,w:number,h:number,alpha:number){
      ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,cy);
      const hw=w/2,hh=h/2,rx=w*0.04;
      ctx.save();ctx.globalAlpha*=0.45;ctx.shadowColor='rgba(0,0,0,0.8)';ctx.shadowBlur=w*0.18;ctx.shadowOffsetY=w*0.07;ctx.fillStyle='#3a1800';rr(-hw,-hh,w,h,rx);ctx.fill();ctx.restore();
      const bg=ctx.createLinearGradient(-hw,-hh,hw,hh*0.5);bg.addColorStop(0,'#d4832a');bg.addColorStop(0.5,'#c4721a');bg.addColorStop(1,'#a85c0e');ctx.fillStyle=bg;rr(-hw,-hh,w,h,rx);ctx.fill();
      ctx.save();ctx.strokeStyle='rgba(255,200,100,0.18)';ctx.lineWidth=2;rr(-hw+1,-hh+1,w-2,h-2,rx);ctx.stroke();ctx.restore();
      const lipH=h*0.055,lipG=ctx.createLinearGradient(0,-hh,0,-hh+lipH);lipG.addColorStop(0,'#7a3e0a');lipG.addColorStop(1,'#9a5210');ctx.fillStyle=lipG;
      ctx.save();ctx.beginPath();ctx.moveTo(-hw+rx,-hh);ctx.lineTo(hw-rx,-hh);ctx.arcTo(hw,-hh,hw,-hh+rx,rx);ctx.lineTo(hw,-hh+lipH);ctx.lineTo(-hw,-hh+lipH);ctx.lineTo(-hw,-hh+rx);ctx.arcTo(-hw,-hh,-hw+rx,-hh,rx);ctx.closePath();ctx.fill();ctx.restore();
      const paperBaseY=-hh-h*0.22,paperW=w*0.72,paperH=h*0.58;
      ctx.save();ctx.translate(w*0.06,0);ctx.rotate(0.06);const p3G=ctx.createLinearGradient(0,paperBaseY,0,paperBaseY+paperH);p3G.addColorStop(0,'#ede8e0');p3G.addColorStop(1,'#ddd8cc');ctx.fillStyle=p3G;rr(-paperW/2,paperBaseY,paperW,paperH,4);ctx.fill();for(let l=0;l<4;l++){ctx.fillStyle='rgba(100,80,60,0.1)';ctx.fillRect(-paperW/2+paperW*0.1,paperBaseY+paperH*0.12+l*paperH*0.12,paperW*0.7,1.5);}ctx.restore();
      ctx.save();ctx.translate(-w*0.04,0);ctx.rotate(-0.05);const p2G=ctx.createLinearGradient(0,paperBaseY,0,paperBaseY+paperH);p2G.addColorStop(0,'#f5f0e8');p2G.addColorStop(1,'#e8e0d4');ctx.fillStyle=p2G;rr(-paperW/2,paperBaseY,paperW,paperH,4);ctx.fill();ctx.fillStyle='#d4832a';ctx.fillRect(-paperW/2+paperW*0.08,paperBaseY+paperH*0.22,paperW*0.45,3);for(let l=0;l<5;l++){ctx.fillStyle='rgba(100,80,60,0.08)';ctx.fillRect(-paperW/2+paperW*0.08,paperBaseY+paperH*0.1+l*paperH*0.1,paperW*0.75,1.5);}ctx.restore();
      const p1G=ctx.createLinearGradient(0,paperBaseY,0,paperBaseY+paperH);p1G.addColorStop(0,'#ffffff');p1G.addColorStop(1,'#f5f0e8');ctx.fillStyle=p1G;rr(-paperW/2,paperBaseY,paperW,paperH,4);ctx.fill();
      ctx.fillStyle='rgba(100,80,60,0.1)';ctx.fillRect(-paperW/2+paperW*0.1,paperBaseY+paperH*0.12,paperW*0.65,2.5);
      for(let l=1;l<6;l++){ctx.fillStyle=l===2?'rgba(180,100,20,0.35)':'rgba(100,80,60,0.07)';const lw=l===2?paperW*0.38:(l%2===0?paperW*0.72:paperW*0.58);ctx.fillRect(-paperW/2+paperW*0.1,paperBaseY+paperH*0.1+l*paperH*0.09,lw,l===2?2.5:1.5);}
      const bG=ctx.createLinearGradient(0,0,0,hh);bG.addColorStop(0,'rgba(90,40,5,0)');bG.addColorStop(1,'rgba(90,40,5,0.35)');ctx.fillStyle=bG;rr(-hw,-hh,w,h,rx);ctx.fill();
      const crossX=hw*0.5,crossY=hh*0.55,cs=w*0.065;ctx.fillStyle='rgba(255,180,80,0.22)';ctx.fillRect(crossX-cs/3,crossY-cs,cs*2/3,cs*2);ctx.fillRect(crossX-cs,crossY-cs/3,cs*2,cs*2/3);
      const gloss=ctx.createLinearGradient(-hw,-hh,-hw+w*0.4,-hh);gloss.addColorStop(0,'rgba(255,200,120,0.12)');gloss.addColorStop(1,'transparent');ctx.fillStyle=gloss;rr(-hw,-hh,w*0.4,h,rx);ctx.fill();
      ctx.save();ctx.scale(1,-1);ctx.globalAlpha*=0.18;const refG=ctx.createLinearGradient(-hw,hh,hw,hh+h*0.4);refG.addColorStop(0,'#c4721a');refG.addColorStop(1,'transparent');ctx.fillStyle=refG;rr(-hw,hh,w,h*0.4,rx);ctx.fill();ctx.restore();
      ctx.restore();
    }

    function getDocs(){
      const dw=Math.min(W*0.24,240),dh=dw*1.35;
      return [
        {cx:W*0.5,cy:H*0.68,w:dw*1.05,h:dh*1.05,rot:0,baseRot:0},
        {cx:W*0.13,cy:H*0.35,w:dw,h:dh,rot:-0.20,baseRot:-0.20},
        {cx:W*0.87,cy:H*0.33,w:dw,h:dh,rot:0.18,baseRot:0.18},
        {cx:W*0.12,cy:H*0.74,w:dw*0.88,h:dh*0.88,rot:-0.14,baseRot:-0.14},
        {cx:W*0.88,cy:H*0.72,w:dw*0.88,h:dh*0.88,rot:0.13,baseRot:0.13},
      ];
    }
    function getFolderPos(){const fw=Math.min(W*0.34,320);return{cx:W*0.5,cy:H*0.68,w:fw,h:fw*1.28};}

    function frame(){
      curRef.current+=(tgtRef.current-curRef.current)*0.07;
      const p=curRef.current;
      function ph(s:number,e:number){return clamp((p-s)/(e-s),0,1);}
      ctx.clearRect(0,0,W,H);
      const isLight=document.documentElement.classList.contains('light');
      const bgG=ctx.createLinearGradient(0,0,0,H);
      if(isLight){bgG.addColorStop(0,'#eee6d8');bgG.addColorStop(0.5,'#f5f0e8');bgG.addColorStop(1,'#ede8d8');}
      else{bgG.addColorStop(0,'#080c18');bgG.addColorStop(0.5,'#0a1020');bgG.addColorStop(1,'#060810');}
      ctx.fillStyle=bgG;ctx.fillRect(0,0,W,H);
      const cG=ctx.createRadialGradient(W/2,H*0.55,0,W/2,H*0.55,W*0.5);cG.addColorStop(0,isLight?'rgba(180,100,20,0.08)':'rgba(180,100,20,0.06)');cG.addColorStop(1,'transparent');ctx.fillStyle=cG;ctx.fillRect(0,0,W,H);
      if(!starsRef.current){starsRef.current=[];for(let i=0;i<Math.floor(W*H/3500);i++){starsRef.current.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.1+0.1,a:Math.random()*0.6+0.1,da:(Math.random()-0.5)*0.003});}}
      for(const s of starsRef.current){s.a+=s.da;if(s.a>0.7||s.a<0.05)s.da*=-1;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=isLight?`rgba(100,80,40,${s.a*0.12})`:`rgba(200,210,240,${s.a*0.5})`;ctx.fill();}
      const docs=getDocs(),fpos=getFolderPos();
      const flyT=eio(ph(0,0.35)),docAlphaT=eout2(ph(0,0.22)),zoomT=eio(ph(0.35,0.65)),zoom=lerp(1,9,zoomT);
      const folderAlpha=lerp(1,0.15,eout(ph(0.25,0.55)));
      drawFolder(fpos.cx,fpos.cy,fpos.w,fpos.h,folderAlpha);
      const mainDoc=docs[0];
      ctx.save();
      ctx.translate(mainDoc.cx,mainDoc.cy);ctx.scale(zoom,zoom);ctx.translate(-mainDoc.cx,-mainDoc.cy);
      for(let i=1;i<docs.length;i++){
        const d=docs[i];
        const cx=lerp(fpos.cx,d.cx,flyT),cy=lerp(fpos.cy+fpos.h*0.1,d.cy,flyT),rot=lerp(0,d.baseRot,flyT);
        const alpha=lerp(0,0.75,docAlphaT)*lerp(1,0,eout(ph(0.35,0.55)));
        if(alpha>0.01)drawDoc(cx,cy,d.w,d.h,rot,alpha,false);
      }
      {const d=mainDoc;const cx=lerp(fpos.cx,d.cx,flyT),cy=lerp(fpos.cy,d.cy,flyT),alpha=lerp(0,1,docAlphaT);if(alpha>0.01)drawDoc(cx,cy,d.w,d.h,0,alpha,true);}
      ctx.restore();
      const brandFade=1-eout(ph(0,0.12));
      brandEl.style.opacity=String(brandFade);
      brandEl.style.transform=`translate(-50%, calc(-50% + ${lerp(0,-18,eout(ph(0,0.12)))}px))`;
      cueEl.style.opacity=String(1-eout(ph(0,0.08)));
      const tabsT=eout(ph(0.62,0.76));
      tabsOv.style.opacity=String(tabsT);
      tabsOv.style.pointerEvents=tabsT>0.3?'auto':'none';
      tabsOv.style.background=`rgba(${isLight?'245,240,232':'8,12,24'},${lerp(0,0.94,eout(ph(0.60,0.74)))})`;
      tabsMod.style.transform=`translateY(${lerp(16,0,eout(ph(0.62,0.76)))}px) scale(${lerp(0.96,1,eout(ph(0.62,0.76)))})`;
      cards.forEach((c,i)=>{if(!c)return;const ct=clamp((p-(0.70+i*0.05))/0.07,0,1),et=eout(ct);c.style.opacity=String(et);c.style.transform=`translateY(${lerp(14,0,et)}px)`;});
      rafRef.current=requestAnimationFrame(frame);
    }
    rafRef.current=requestAnimationFrame(frame);

    return()=>{
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      <style>{`
        #ds-driver { height: 600vh; position: relative; }
        #ds-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; }
        #ds-c { position: absolute; inset: 0; width: 100%; height: 100%; }
        #ds-topnav {
          position: absolute; top: 0; left: 0; right: 0; z-index: 20; height: 76px;
          display: flex; align-items: center; justify-content: space-between; padding: 0 40px;
          background: var(--ds-nav-bg, rgba(7,8,15,0.55));
          backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          transition: background 0.3s;
        }
        html.light #ds-topnav { background: rgba(245,240,232,0.92); border-bottom-color: rgba(0,0,0,0.08); }
        .ds-tnav-left { display: flex; align-items: center; gap: 10px; }
        .ds-tnav-brand { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 700; color: #f5ede0; letter-spacing: -0.3px; transition: color 0.3s; }
        html.light .ds-tnav-brand { color: #0f172a; }
        .ds-tnav-links { display: flex; align-items: center; gap: 4px; }
        .ds-tnav-link { padding: 8px 16px; font-size: 16px; font-weight: 500; color: rgba(245,237,224,0.55); background: none; border: none; border-radius: 8px; cursor: pointer; transition: color 0.2s, background 0.2s; font-family: 'DM Sans', sans-serif; }
        .ds-tnav-link:hover { color: #f5ede0; background: rgba(128,128,128,0.1); }
        html.light .ds-tnav-link { color: rgba(15,23,42,0.6); }
        html.light .ds-tnav-link:hover { color: #0f172a; }
        .ds-hamburger {
          display: none; background: none; border: none; color: #f5ede0; cursor: pointer; padding: 8px; flex-shrink: 0;
        }
        html.light .ds-hamburger { color: #0f172a; }
        .ds-mobile-menu {
          display: none; position: absolute; top: 76px; left: 0; right: 0;
          background: rgba(7,10,20,0.98); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          flex-direction: column; padding: 24px 20px; gap: 12px;
          z-index: 1000;
        }
        html.light .ds-mobile-menu { background: rgba(245,240,232,0.98); border-bottom-color: rgba(0,0,0,0.08); }
        .ds-mobile-menu.open { display: flex; }
        .ds-mmenu-item { padding: 14px 18px; font-size: 16px; font-weight: 500; color: #f5ede0; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; cursor: pointer; text-align: left; font-family: 'DM Sans', sans-serif; transition: background 0.2s; }
        html.light .ds-mmenu-item { color: #0f172a; background: rgba(0,0,0,0.03); border-color: rgba(0,0,0,0.06); }
        .ds-tnav-login { padding: 10px 22px; font-size: 16px; font-weight: 600; color: #f5ede0; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; cursor: pointer; transition: background 0.2s; font-family: 'DM Sans', sans-serif; }
        .ds-tnav-login:hover { background: rgba(128,128,128,0.15); }
        html.light .ds-tnav-login { color: #0f172a; background: rgba(15,23,42,0.06); border-color: rgba(15,23,42,0.14); }
        .ds-theme-toggle { width: 44px; height: 44px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.08); color: #f5ede0; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s; flex-shrink: 0; margin-left: 8px; }
        .ds-theme-toggle:hover { background: rgba(128,128,128,0.15); }
        html.light .ds-theme-toggle { color: #0f172a; background: rgba(15,23,42,0.06); border-color: rgba(15,23,42,0.14); }
        #ds-brand { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); text-align: center; z-index: 10; width: 100%; padding: 0 24px; pointer-events: none; }
        .ds-hero-badge { display: inline-flex; align-items: center; gap: 7px; padding: 6px 16px; background: rgba(196,114,26,0.12); border: 1px solid rgba(196,114,26,0.3); border-radius: 999px; margin-bottom: 24px; }
        .ds-hero-badge span { font-size: 12px; font-weight: 600; color: #d4872a; letter-spacing: 0.3px; }
        html.light .ds-hero-badge span { color: #a85c0e; }
        #ds-brand h1 { font-family: 'DM Sans', sans-serif; font-size: clamp(36px,6.5vw,88px); font-weight: 800; letter-spacing: -2px; line-height: 1.05; color: #ffffff; text-shadow: 0 2px 40px rgba(0,0,0,0.85),0 0 80px rgba(0,0,0,0.6); margin-bottom: 20px; max-width: 820px; margin-left: auto; margin-right: auto; }
        html.light #ds-brand h1 { color: #1a1008; text-shadow: 0 2px 20px rgba(245,240,232,0.8); }
        #ds-brand .ds-sub { font-size: clamp(14px,1.6vw,18px); color: rgba(245,237,224,0.55); font-weight: 400; line-height: 1.6; max-width: 520px; margin: 0 auto 36px; text-shadow: 0 1px 12px rgba(0,0,0,0.8); }
        html.light #ds-brand .ds-sub { color: rgba(40,25,10,0.65); text-shadow: none; }
        .ds-hero-btns { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; pointer-events: all; }
        .ds-btn-primary { padding: 14px 28px; background: #1d4ed8; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 600; border-radius: 10px; border: none; cursor: pointer; box-shadow: 0 4px 24px rgba(29,78,216,0.45); transition: background 0.2s, transform 0.15s; }
        .ds-btn-primary:hover { background: #2563eb; transform: translateY(-1px); }
        .ds-btn-secondary { padding: 14px 28px; background: rgba(255,255,255,0.08); color: #f5ede0; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 600; border-radius: 10px; border: 1px solid rgba(255,255,255,0.15); cursor: pointer; transition: background 0.2s, transform 0.15s; }
        .ds-btn-secondary:hover { background: rgba(255,255,255,0.13); transform: translateY(-1px); }
        #ds-cue { position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%); z-index: 10; display: flex; flex-direction: column; align-items: center; gap: 8px; }
        #ds-cue p { font-size: 22px; letter-spacing: 8px; text-transform: uppercase; color: #f5ede0; font-weight: 700; }
        html.light #ds-cue p { color: rgba(40,25,10,0.8); }
        .ds-cue-line { width: 1px; height: 40px; background: linear-gradient(to bottom,#d4872a,transparent); transform-origin: top; animation: ds-cl 2s ease-in-out infinite; }
        @keyframes ds-cl { 0%{transform:scaleY(0);opacity:1;transform-origin:top;} 50%{transform:scaleY(1);opacity:1;transform-origin:top;} 51%{transform:scaleY(1);opacity:1;transform-origin:bottom;} 100%{transform:scaleY(0);opacity:0;transform-origin:bottom;} }
        #ds-tabs-overlay { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 56px 36px 36px; opacity: 0; pointer-events: none; }
        .ds-tabs-modal { width: min(980px,94vw); height: min(660px,88vh); background: #fff; border-radius: 4px; box-shadow: 0 0 0 1px rgba(0,0,0,0.06),0 40px 100px rgba(0,0,0,0.2); display: flex; flex-direction: column; overflow: hidden; transform: translateY(16px) scale(0.97); }
        .ds-tabs-header { background: linear-gradient(90deg,#7a3e0a,#c4721a); padding: 16px 24px; display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
        .ds-th-logo { width: 32px; height: 32px; background: rgba(255,255,255,0.15); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
        .ds-th-title { font-family: 'Cormorant Garamond',serif; font-size: 22.5px; font-weight: 700; color: #fff; }
        .ds-th-sub { font-size: 13.5px; color: rgba(255,255,255,0.55); margin-top: 1px; letter-spacing: 0.3px; }
        .ds-th-badge { margin-left: auto; padding: 6px 14px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; font-size: 13.5px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: rgba(255,255,255,0.7); white-space: nowrap; }
        .ds-tabs-body { flex: 1; background: linear-gradient(160deg,#fafaf7,#f4f0e8); padding: 22px; display: flex; flex-direction: column; overflow: hidden; position: relative; }
        .ds-tabs-body::before { content: ''; position: absolute; inset: 0; background-image: repeating-linear-gradient(transparent,transparent 28px,rgba(80,60,30,0.035) 28px,rgba(80,60,30,0.035) 29px); pointer-events: none; }
        .ds-tabs-grid { flex: 1; display: grid; grid-template-columns: repeat(3,1fr); grid-template-rows: repeat(2,1fr); gap: 12px; min-height: 0; position: relative; z-index: 1; }
        @media(max-width:900px){
          .ds-tabs-grid { grid-template-columns: repeat(2,1fr); grid-template-rows: repeat(3,1fr); } 
          .ds-tnav-links { display: none; } 
          .ds-hamburger { display: block; }
        }
        @media(max-width:768px){
          #ds-topnav { padding: 0 20px; }
          #ds-brand h1 { font-size: clamp(32px, 8vw, 42px); }
          .ds-hero-btns { flex-direction: column; width: 100%; padding: 0 20px; }
          .ds-hero-btns button { width: 100%; }
          .ds-tabs-grid { grid-template-columns: 1fr; grid-template-rows: auto; }
          .ds-tabs-modal { width: 92vw; height: 92vh; }
        }
        .ds-tab-card { background: #fff; border: 1px solid rgba(0,0,0,0.07); border-radius: 12px; padding: 15px 14px 13px; display: flex; flex-direction: column; gap: 6px; opacity: 0; transform: translateY(14px); box-shadow: 0 1px 4px rgba(0,0,0,0.05); position: relative; overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; }
        .ds-tab-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.1); transform: translateY(-2px) !important; }
        .ds-tab-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 12px 12px 0 0; }
        #ds-tc1::before{background:linear-gradient(90deg,#0d9488,#14b8a6);}
        #ds-tc2::before{background:linear-gradient(90deg,#1d4ed8,#3b82f6);}
        #ds-tc3::before{background:linear-gradient(90deg,#7c3aed,#a78bfa);}
        #ds-tc4::before{background:linear-gradient(90deg,#dc2626,#f87171);}
        #ds-tc5::before{background:linear-gradient(90deg,#d97706,#fbbf24);}
        #ds-tc6::before{background:linear-gradient(90deg,#059669,#34d399);}
        .ds-tc-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; margin-bottom: 4px; }
        #ds-tc1 .ds-tc-icon{background:#f0fdf9;} #ds-tc2 .ds-tc-icon{background:#eff6ff;} #ds-tc3 .ds-tc-icon{background:#f5f3ff;} #ds-tc4 .ds-tc-icon{background:#fff1f2;} #ds-tc5 .ds-tc-icon{background:#fffbeb;} #ds-tc6 .ds-tc-icon{background:#f0fdf4;}
        .ds-tc-title { font-size: 17.5px; font-weight: 700; color: #0f172a; line-height: 1.3; margin-top: 4px; }
        .ds-tc-desc { font-size: 14.5px; color: #64748b; line-height: 1.55; flex: 1; margin-top: 4px; }
        /* page section */
        #ds-page { background: #fff; position: relative; z-index: 10; }
        .ds-pg-hero { background: #0f172a; padding: 96px 48px 88px; text-align: center; position: relative; overflow: hidden; }
        .ds-pg-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 70% 55% at 50% 110%,rgba(196,114,26,0.15),transparent); pointer-events: none; }
        .ds-pg-hero .ds-ey { font-size: 10px; letter-spacing: 5px; text-transform: uppercase; color: #e8972e; font-weight: 600; display: block; margin-bottom: 18px; }
        .ds-pg-hero h2 { font-family: 'Cormorant Garamond',serif; font-size: clamp(38px,5vw,68px); font-weight: 700; color: #fff; letter-spacing: -0.5px; line-height: 1.1; margin-bottom: 18px; }
        .ds-pg-hero h2 i { color: #e8972e; }
        .ds-pg-hero p { font-size: 16px; color: rgba(255,255,255,0.38); max-width: 460px; margin: 0 auto 36px; line-height: 1.75; font-weight: 300; }
        .ds-pg-btn { display: inline-flex; align-items: center; gap: 8px; padding: 14px 32px; background: #c4721a; color: #fff; font-family: 'DM Sans',sans-serif; font-weight: 600; font-size: 14px; border-radius: 8px; border: none; cursor: pointer; box-shadow: 0 4px 20px rgba(196,114,26,0.4); transition: background .2s, transform .2s; }
        .ds-pg-btn:hover { background: #d4832a; transform: translateY(-1px); }
        .ds-pg-section { padding: 80px 48px; max-width: 1100px; margin: 0 auto; }
        .ds-pg-label { margin-bottom: 52px; }
        .ds-pg-label .ds-ey { font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c4721a; font-weight: 600; display: block; margin-bottom: 10px; }
        .ds-pg-label h3 { font-family: 'Cormorant Garamond',serif; font-size: clamp(28px,3.8vw,50px); font-weight: 700; color: #0f172a; letter-spacing: -0.5px; line-height: 1.15; margin-bottom: 12px; }
        .ds-pg-label p { font-size: 15px; color: #64748b; max-width: 420px; line-height: 1.7; font-weight: 300; }
        .ds-pg-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
        @media(max-width:900px){.ds-pg-grid{grid-template-columns:repeat(2,1fr);}}
        @media(max-width:768px){
          .ds-pg-hero { padding: 60px 24px; }
          .ds-pg-section { padding: 40px 20px; }
          .ds-footer { padding: 24px 20px; flex-direction: column; gap: 12px; text-align: center; }
        }
        @media(max-width:560px){.ds-pg-grid{grid-template-columns:1fr;}}
        .ds-pg-card { background: #fff; border: 1px solid rgba(0,0,0,0.07); border-radius: 16px; padding: 28px 22px 24px; position: relative; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.04); transition: box-shadow .25s, transform .25s; }
        .ds-pg-card:hover { box-shadow: 0 12px 40px rgba(0,0,0,0.1); transform: translateY(-3px); }
        .ds-pg-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 16px 16px 0 0; }
        .ds-pg-card:nth-child(1)::before{background:linear-gradient(90deg,#0d9488,#14b8a6);}
        .ds-pg-card:nth-child(2)::before{background:linear-gradient(90deg,#1d4ed8,#3b82f6);}
        .ds-pg-card:nth-child(3)::before{background:linear-gradient(90deg,#7c3aed,#a78bfa);}
        .ds-pg-card:nth-child(4)::before{background:linear-gradient(90deg,#dc2626,#f87171);}
        .ds-pg-card:nth-child(5)::before{background:linear-gradient(90deg,#d97706,#fbbf24);}
        .ds-pg-card:nth-child(6)::before{background:linear-gradient(90deg,#059669,#34d399);}
        .ds-pg-icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 18px; }
        .ds-pg-card:nth-child(1) .ds-pg-icon{background:#f0fdf9;} .ds-pg-card:nth-child(2) .ds-pg-icon{background:#eff6ff;} .ds-pg-card:nth-child(3) .ds-pg-icon{background:#f5f3ff;} .ds-pg-card:nth-child(4) .ds-pg-icon{background:#fff1f2;} .ds-pg-card:nth-child(5) .ds-pg-icon{background:#fffbeb;} .ds-pg-card:nth-child(6) .ds-pg-icon{background:#f0fdf4;}
        .ds-pg-ct { font-size: 16px; font-weight: 600; color: #0f172a; margin-bottom: 9px; }
        .ds-pg-cd { font-size: 14px; color: #64748b; line-height: 1.7; font-weight: 300; }
        .ds-footer { border-top: 1px solid rgba(0,0,0,0.06); padding: 28px 48px; display: flex; align-items: center; justify-content: space-between; background: #fafaf7; }
        .ds-f-logo { font-family: 'Cormorant Garamond',serif; font-size: 18px; font-weight: 700; color: #0f172a; }
        .ds-f-logo i { color: #c4721a; }
        .ds-footer p { font-size: 12px; color: #94a3b8; }
      `}</style>

      {/* Scroll driver + sticky canvas stage */}
      <div id="ds-driver">
        <div id="ds-stage">
          <canvas id="ds-c" ref={canvasRef} />

          {/* Navbar */}
          <nav id="ds-topnav">
            <div className="ds-tnav-left">
              <div style={{width:38,height:38,background:'none',borderRadius:0,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:38,height:38}}>
                  <path d="M24 3L6 10v12c0 10 7.5 19.4 18 22 10.5-2.6 18-12 18-22V10L24 3z" fill="#b8d4e8" stroke="#4a7fa5" strokeWidth="1.5" strokeLinejoin="round"/>
                  <rect x="13" y="8" width="20" height="26" rx="2" fill="white" stroke="#1a1a2e" strokeWidth="1.6"/>
                  <path d="M29 8 L33 12 L29 12 Z" fill="#e0e8f0" stroke="#1a1a2e" strokeWidth="1.2"/>
                  <rect x="16" y="13" width="5" height="5" rx="0.8" fill="#3b82f6"/>
                  <line x1="23" y1="14" x2="30" y2="14" stroke="#1a1a2e" strokeWidth="1.4" strokeLinecap="round"/>
                  <line x1="23" y1="17" x2="30" y2="17" stroke="#1a1a2e" strokeWidth="1.4" strokeLinecap="round"/>
                  <path d="M16 22 l1.5 1.5 2.5-2.5" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <line x1="22" y1="22.5" x2="30" y2="22.5" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round"/>
                  <path d="M16 26.5 l1.5 1.5 2.5-2.5" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <line x1="22" y1="27" x2="30" y2="27" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round"/>
                  <path d="M16 31 l1.5 1.5 2.5-2.5" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <line x1="22" y1="31.5" x2="28" y2="31.5" stroke="#1a1a2e" strokeWidth="1.3" strokeLinecap="round"/>
                  <path d="M30 30 l-6 2.5c0 4 2.5 7 6 8 3.5-1 6-4 6-8L30 30z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.2" strokeLinejoin="round"/>
                  <line x1="30" y1="34" x2="30" y2="39" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                  <line x1="27.5" y1="36.5" x2="32.5" y2="36.5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="ds-tnav-brand">DischargeShield</span>
            </div>
            <div className="ds-tnav-links">
              <button className="ds-tnav-link" onClick={onHome}>Home</button>
              <button className="ds-tnav-link" onClick={onUploadDocs}>Upload Documents</button>
              <button className="ds-tnav-link" onClick={onSummary}>Summary</button>
              <button className="ds-tnav-link" onClick={onAuth}>Account</button>
              {isLoggedIn ? (
                <>
                  <button onClick={onSos} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 700, color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", marginLeft: 4 }}>
                    SOS
                  </button>
                  <button className="ds-tnav-login" onClick={onAuth}>Profile</button>
                </>
              ) : (
                <button className="ds-tnav-login" onClick={onAuth}>Login / Sign up</button>
              )}
              <button className="ds-theme-toggle" onClick={toggleTheme} title="Toggle theme">
                {isLight ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{width:20,height:20}}>
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{width:20,height:20}}>
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
                  </svg>
                )}
              </button>
            </div>

            <button className="ds-hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ width: 24, height: 24 }}>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            
            {/* Mobile Menu Overlay */}
            <div className={`ds-mobile-menu ${isMenuOpen ? 'open' : ''}`}>
              <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onHome?.(); }}>Home</button>
              <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onUploadDocs?.(); }}>Upload Documents</button>
              <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onSummary?.(); }}>Summary</button>
              <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onAuth?.(); }}>Account</button>
              {isLoggedIn ? (
                <>
                  <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onSos?.(); }} style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)' }}>
                    SOS Emergency
                  </button>
                  <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onAuth?.(); }} style={{ background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', border: 'none' }}>
                    Profile
                  </button>
                </>
              ) : (
                <button className="ds-mmenu-item" onClick={() => { setIsMenuOpen(false); onAuth?.(); }} style={{ background: 'linear-gradient(90deg,#7a3e0a,#c4721a)', border: 'none' }}>
                  Login / Sign up
                </button>
              )}
            </div>
          </nav>

          {/* Hero */}
          <div id="ds-brand">
            <div className="ds-hero-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="#d4872a" strokeWidth="1.8" strokeLinecap="round" style={{width:14,height:14}}>
                <path d="M12 2L3 7v10l9 5 9-5V7L12 2z"/>
              </svg>
              <span>AI-powered discharge translator</span>
            </div>
            <h1>Your hospital discharge<br/>papers, made simple.</h1>
            <p className="ds-sub">Upload your paperwork and DischargeShield's AI will create a clear, easy-to-follow recovery plan for you and your caregivers.</p>
          </div>

          <div id="ds-cue">
            <p>scroll</p>
            <div className="ds-cue-line"></div>
          </div>
        </div>
      </div>

      {/* Tabs overlay */}
      <div id="ds-tabs-overlay">
        <div className="ds-tabs-modal" id="ds-tabs-modal">
          <div className="ds-tabs-header">
            <div className="ds-th-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" style={{width:17,height:17}}>
                <path d="M12 2L3 7v10l9 5 9-5V7L12 2z"/>
              </svg>
            </div>
            <div>
              <div className="ds-th-title">DischargeShield · Patient Recovery File</div>
              <div className="ds-th-sub">Govt. General Hospital · Ward 4B · Dr. S. Anand · Ref: DS-2026-0317</div>
            </div>
            <div className="ds-th-badge">✓ Discharge Approved</div>
          </div>
          <div className="ds-tabs-body">
            <div className="ds-tabs-grid">
              {[
                {id:'ds-tc1',stroke:'#0d9488',title:'AI-Powered Translation',desc:'Converts complex medical jargon into clear, plain-language instructions anyone can follow.',path:<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></>},
                {id:'ds-tc2',stroke:'#1d4ed8',title:'Medicine Schedule',desc:'Organizes all prescribed medicines with dosages, timing, and purpose in an easy-to-read format.',path:<><path d="M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-4"/><rect x="9" y="1" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="12" y1="9" x2="12" y2="15"/></>},
                {id:'ds-tc3',stroke:'#7c3aed',title:'Follow-Up Tracker',desc:'Lists all upcoming appointments, lab tests, and check-ups with dates and locations.',path:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/></>},
                {id:'ds-tc4',stroke:'#dc2626',title:'Emergency Warnings',desc:'Highlights critical symptoms that need immediate medical attention, so you know when to act.',path:<><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>},
                {id:'ds-tc5',stroke:'#d97706',title:'Caregiver Mode',desc:'Provides helpful tips and a dedicated view for family members managing the patient\'s care.',path:<><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></>},
                {id:'ds-tc6',stroke:'#059669',title:'Multi-Language Support',desc:'Available in English, Hindi, Bengali, and Tamil to reach more patients and families.',path:<><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></>},
              ].map(card => (
                <div className="ds-tab-card" id={card.id} key={card.id}>
                  <div className="ds-tc-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="1.8" strokeLinecap="round" style={{width:16,height:16}}>{card.path}</svg>
                  </div>
                  <div className="ds-tc-title">{card.title}</div>
                  <div className="ds-tc-desc">{card.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Normal page below the scroll sequence */}
      <div id="ds-page">
        <div className="ds-pg-hero">
          <span className="ds-ey">Trusted by patients across India</span>
          <h2>Your recovery,<br/><i>made clear.</i></h2>
          <p>Upload your hospital discharge paper and get a personalized, plain-language recovery plan in seconds.</p>
          <button className="ds-pg-btn" onClick={() => isLoggedIn ? onUploadDocs?.() : onAuth?.()}>
            Upload Discharge Paper
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{width:15,height:15}}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>
        <div className="ds-pg-section">
          <div className="ds-pg-label">
            <span className="ds-ey">What's inside your file</span>
            <h3>Six guides, automatically<br/>extracted for you.</h3>
            <p>Every section of your discharge paperwork, simplified and organized into actionable steps.</p>
          </div>
          <div className="ds-pg-grid">
            {[
              {stroke:'#0d9488',title:'AI-Powered Translation',desc:'Converts complex medical jargon into clear, plain-language instructions anyone can follow.',path:<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></>},
              {stroke:'#1d4ed8',title:'Medicine Schedule',desc:'Organizes all prescribed medicines with dosages, timing, and purpose in an easy-to-read format.',path:<><path d="M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-4"/><rect x="9" y="1" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="12" y1="9" x2="12" y2="15"/></>},
              {stroke:'#7c3aed',title:'Follow-Up Tracker',desc:'Lists all upcoming appointments, lab tests, and check-ups with dates and locations.',path:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/></>},
              {stroke:'#dc2626',title:'Emergency Warnings',desc:'Highlights critical symptoms that need immediate medical attention, so you know when to act.',path:<><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>},
              {stroke:'#d97706',title:'Caregiver Mode',desc:'Provides helpful tips and a dedicated view for family members managing the patient\'s care.',path:<><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></>},
              {stroke:'#059669',title:'Multi-Language Support',desc:'Available in English, Hindi, Bengali, and Tamil to reach more patients and families.',path:<><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></>},
            ].map((card,i) => (
              <div className="ds-pg-card" key={i}>
                <div className="ds-pg-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="1.8" strokeLinecap="round" style={{width:22,height:22}}>{card.path}</svg>
                </div>
                <div className="ds-pg-ct">{card.title}</div>
                <div className="ds-pg-cd">{card.desc}</div>
              </div>
            ))}
          </div>
        </div>
        <footer className="ds-footer">
          <div className="ds-f-logo">Discharge<i>Shield</i></div>
          <p>Hackathon 2025 · Empowering recovery across India</p>
        </footer>
      </div>
    </>
  );
}
