/* Phenethylamine, c1ccccc1CCN. Coordinates in Å from RDKit ETKDGv3
   (seed 46), lowest of ten MMFF94-optimized conformers, with explicit H. */
(() => {
  const host = document.getElementById('molecule-viewer');
  if (!host) return;
  const coordinates = [
    [ .6859, 1.2135, .0015],[-.7098, 1.2009, .0001],[-1.3974,-.0114,-.0010],
    [-.6903,-1.2123, .0002],[ .7053,-1.2020, .0015],[1.4063, .0114,-.0023],
    [2.9156, .0215, .0204],[3.4590,-.0213,1.4524],[4.9215, .0000,1.4645],
    [1.2080,2.1675, .0042],[-1.2610,2.1375,-.0001],[-2.4840,-.0204,-.0027],
    [-1.2256,-2.1582, .0003],[1.2444,-2.1470, .0048],[3.2927,-.8337,-.5556],
    [3.2800, .9179,-.4983],[3.1161,-.9304,1.9595],[3.0837, .8322,2.0289],
    [5.2467,-.0022,2.4308],[5.2535, .8729,1.0559]
  ];
  const parentAtom = [0,1,2,3,4,6,6,7,7,8,8];
  const bonds = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[5,6],[6,7],[7,8],
    ...parentAtom.map((atom, i) => [atom, i+9])];
  const group = index => index < 6 ? 0 : index < 8 ? 1 : 2;
  const atomGroup = coordinates.map((_, i) => group(i < 9 ? i : parentAtom[i-9]));
  const motifCenters = [[0,0,0],[2.72,0,.66],[4.93,0,1.46]];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const mix = (a, b, f) => a + (b-a)*f;

  const style = document.createElement('style');
  style.textContent = `
    #molecule-viewer {width:100%; min-width:0; position:relative; isolation:isolate;}
    #molecule-viewer .mol-stage {width:100%; aspect-ratio:1.53; display:block; outline-offset:-5px; border-radius:6px; touch-action:pan-y; cursor:grab;}
    #molecule-viewer .mol-stage.is-dragging {cursor:grabbing;}
    #molecule-viewer .mol-control {display:flex; align-items:center; justify-content:center; gap:1.15rem; margin:.12rem 0 0; white-space:nowrap;}
    #molecule-viewer .mol-name {color:#afc2c7; font:500 .77rem/1.3 "Inter","Helvetica Neue",Arial,sans-serif; letter-spacing:.015em;}
    #molecule-viewer .mol-switch {display:inline-flex; border:1px solid #637b81; border-radius:2rem; padding:3px; background:#0b1c22;}
    #molecule-viewer .mol-switch button {background:none; color:#d1e1e4; border:0; border-radius:2rem; padding:.51rem 1.22rem; font:600 .85rem/1.06 "Inter","Helvetica Neue",Arial,sans-serif; cursor:pointer; transition:background-color .18s,color .18s;}
    #molecule-viewer .mol-switch button[aria-pressed="true"] {background:#9bf2d4; color:#092c23;}
    #molecule-viewer .mol-switch button:focus-visible,#molecule-viewer canvas:focus-visible {outline:2px solid #e4fff5; outline-offset:3px;}
    #molecule-viewer .mol-switch button:focus-visible {outline-offset:1px;}
    #molecule-viewer .mol-sr {position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;}
    @media(max-width:620px) {#molecule-viewer .mol-stage {aspect-ratio:1.7;} #molecule-viewer .mol-switch button {min-height:38px;}}
    @media(prefers-reduced-motion:reduce) {#molecule-viewer .mol-switch button {transition:none;}}
  `;
  document.head.append(style);
  host.innerHTML = `<canvas class="mol-stage" tabindex="0" role="img" aria-label="Ball-and-stick model of phenethylamine. Drag or use arrow keys to rotate."></canvas>
    <div class="mol-control"><span class="mol-name">Phenethylamine</span>
      <div class="mol-switch" role="group" aria-label="Molecular representation">
        <button type="button" aria-pressed="true" data-mode="atoms">Atoms</button>
        <button type="button" aria-pressed="false" data-mode="motifs">Motifs</button>
      </div></div>
    <span aria-live="polite" class="mol-sr"></span>`;
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const buttons = Array.from(host.querySelectorAll('button'));
  const announcement = host.querySelector('.mol-sr');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let yaw = .29, pitch = -.56, roll = .36, progress = 0, target = 0, frame = 0;
  let w = 0, h = 0, ratio = 1;
  let sceneScale=1, midX=0, midY=0;

  // Pre-light the sphere textures once. The large softbox and narrow reflection
  // from its opposite side give the graphite, porcelain and mint their form.
  const palettes = {
    carbon: {body:[.102,.138,.153],light:[.75,.82,.84],gloss:.70},
    hydrogen: {body:[.325,.409,.427],light:[.86,.93,.92],gloss:.78},
    nitrogen: {body:[.17,.68,.53],light:[.84,1,.94],gloss:.84},
    ring: {body:[.11,.44,.37],light:[.67,.98,.88],gloss:.72},
    linker: {body:[.24,.37,.46],light:[.70,.91,.96],gloss:.73}
  };
  const lights = [[-.46,-.67,.58],[.75,-.24,-.47]];
  const dot = (x,y,z,light) => Math.max(0,x*light[0]+y*light[1]+z*light[2]);
  function sphereTexture({body,light,gloss}) {
    const n=208, tex=document.createElement('canvas'); tex.width=tex.height=n;
    const c=tex.getContext('2d'), pixels=c.createImageData(n,n);
    for(let iy=0;iy<n;iy++) for(let ix=0;ix<n;ix++) {
      const x=(ix+.5)*2/n-1, y=(iy+.5)*2/n-1, rr=x*x+y*y;
      if(rr>=1) continue;
      const z=Math.sqrt(1-rr), diffuse=dot(x,y,z,lights[0]);
      const spec=.44*Math.exp(-6.2*((x+.29)**2+(y+.63)**2))
                +.145*Math.exp(-23*((x+.32)**2+(y+.68)**2));
      const rim=.27*(1-z)**2 + .45*dot(x,y,z,lights[1])**2.8;
      const bounce=.07*Math.exp(-9*((x-.37)**2+(y-.54)**2));
      const dust=(Math.sin(ix*12.99+iy*78.23)*4375.5)%1*.009*(.35+diffuse);
      const p=4*(iy*n+ix);
      for(let i=0;i<3;i++) {
        const lit=body[i]*(.46+1.03*diffuse+.24*z)+light[i]*(gloss*spec+rim+bounce)+dust;
        pixels.data[p+i]=Math.round(255*clamp(lit,0,1));
      }
      pixels.data[p+3]=Math.round(255*clamp((1-Math.sqrt(rr))*n/2,0,1));
    }
    c.putImageData(pixels,0,0); return tex;
  }
  const sprites=Object.fromEntries(Object.entries(palettes).map(([k,v])=>[k,sphereTexture(v)]));
  function rotate([ox,oy,oz]) {
    const x=ox-1.38, z=oz-.16;
    const a=x*Math.cos(yaw)+z*Math.sin(yaw), b=-x*Math.sin(yaw)+z*Math.cos(yaw);
    const c=oy*Math.cos(pitch)-b*Math.sin(pitch), d=oy*Math.sin(pitch)+b*Math.cos(pitch);
    return [a*Math.cos(roll)-c*Math.sin(roll),a*Math.sin(roll)+c*Math.cos(roll),d];
  }
  function project(point) {
    const [x,y,z]=rotate(point), lens=1/(1-.030*z);
    return {x:x*lens,y:-y*lens,z,lens};
  }
  function composeView() {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    coordinates.forEach((point,i)=>{
      const q=project(point),rad=(i<9?.48:.25)*q.lens;
      left=Math.min(left,q.x-rad);right=Math.max(right,q.x+rad);
      top=Math.min(top,q.y-rad);bottom=Math.max(bottom,q.y+rad);
    });
    sceneScale=Math.min(w*.94/(right-left),h*.91/(bottom-top));
    midX=(left+right)/2;midY=(top+bottom)/2;
  }
  function world(point) {
    const q=project(point);
    return {x:w*.50+(q.x-midX)*sceneScale,y:h*.51+(q.y-midY)*sceneScale,z:q.z,s:sceneScale*q.lens};
  }
  function bond(a,b,r,opacity=1,startRadius=0,endRadius=0) {
    if(opacity<.008) return;
    const vx=b.x-a.x,vy=b.y-a.y,full=Math.hypot(vx,vy);
    const len=full-startRadius-endRadius;if(len<1) return;
    const dx=vx/full,dy=vy/full;
    ctx.save();ctx.globalAlpha=opacity;ctx.translate(a.x+dx*startRadius,a.y+dy*startRadius);ctx.rotate(Math.atan2(dy,dx));
    const g=ctx.createLinearGradient(0,-r,0,r);
    const lightFromTop=dx + .42*dy>=0;
    const stops=[[0,'#293c44'],[.16,'#657c83'],[.34,'#bfcac8'],[.46,'#929f9e'],[.72,'#536971'],[.96,'#263840'],[1,'#202f36']];
    for(const [p,col] of stops) g.addColorStop(lightFromTop?p:1-p,col);
    ctx.fillStyle=g;ctx.fillRect(0,-r,len,r*2);
    const shadow=ctx.createLinearGradient(0,0,len,0);
    shadow.addColorStop(0,'rgba(7,15,19,.40)');shadow.addColorStop(.38,'rgba(7,15,19,0)');
    shadow.addColorStop(.65,'rgba(7,15,19,0)');shadow.addColorStop(1,'rgba(7,15,19,.42)');
    ctx.fillStyle=shadow;ctx.fillRect(0,-r,len,r*2);ctx.restore();
  }
  function ball(p,r,material,opacity=1) {
    if(opacity<.008||r<.35) return;
    ctx.globalAlpha=opacity;ctx.drawImage(sprites[material],p.x-r,p.y-r,2*r,2*r);ctx.globalAlpha=1;
  }
  function ringPlate(alpha) {
    if(alpha<.008) return;
    const corners=[[-1.70,-1.46,-.22],[1.66,-1.46,-.22],[1.66,1.47,-.22],[-1.70,1.47,-.22]].map(world);
    ctx.globalAlpha=alpha;
    ctx.beginPath();corners.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
    const g=ctx.createLinearGradient(corners[3].x,corners[3].y,corners[1].x,corners[1].y);
    g.addColorStop(0,'rgba(100,226,196,.24)');g.addColorStop(.45,'rgba(68,183,157,.10)');g.addColorStop(1,'rgba(60,191,164,.035)');
    ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='rgba(136,237,205,.47)';ctx.stroke();ctx.globalAlpha=1;
  }
  function motifLabel(p,kind,r,opacity) {
    if(opacity<=0) return;
    ctx.save();ctx.globalAlpha=opacity;ctx.translate(p.x,p.y);
    ctx.fillStyle='#f2fcf9';ctx.strokeStyle='#d1f6e9';ctx.lineWidth=Math.max(1.3,r*.049);
    if(kind===0) {
      ctx.beginPath();
      for(let k=0;k<6;k++){
        const angle=(k+.5)*Math.PI/3,x=Math.cos(angle)*r*.44,y=Math.sin(angle)*r*.44;
        if(k===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.23,0,Math.PI*2);ctx.stroke();
    } else {
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='600 '+Math.round(r*(kind===1?.36:.46))+'px Arial, sans-serif';
      ctx.fillText(kind===1?'CC':'N',0,1);
    }
    ctx.restore();
  }
  function draw() {
    if(!w||!h) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    composeView();
    const f=progress, atomAlpha=1-clamp((f-.40)/.40,0,1);
    const motifAlpha=clamp((f-.52)/.40,0,1);
    const p=coordinates.map((point,i)=>world(point.map((v,k)=>mix(v,motifCenters[atomGroup[i]][k],f))));
    const centers=motifCenters.map(world);
    ringPlate((1-f)*(1-f));
    const parts=[];
    const radius=i=>(i>=9?.245:i===8?.458:.472)*p[i].s*(1-.45*f);
    for(const [a,b] of bonds) {
      if(atomAlpha<.008) continue;
      const light=b>=9, ra=p[a], rb=p[b];
      parts.push({depth:(ra.z+rb.z)/2-.007,paint:()=>bond(ra,rb,Math.min(ra.s,rb.s)*(light?.049:.075),atomAlpha,radius(a)*.93,radius(b)*.93)});
    }
    p.forEach((q,i)=>{
      const rad=radius(i);
      const material=i>=9?'hydrogen':i===8?'nitrogen':'carbon';
      parts.push({depth:q.z,paint:()=>ball(q,rad,material,atomAlpha)});
    });
    if(motifAlpha>0) {
      for(let g=0;g<2;g++) {
        const a=centers[g],b=centers[g+1];
        parts.push({depth:(a.z+b.z)/2-.08,paint:()=>bond(a,b,Math.min(a.s,b.s)*.071,motifAlpha,[.95,.75][g]*a.s*.95,[.75,.59][g]*b.s*.95)});
      }
      for(let g=0;g<3;g++) {
        const q=centers[g], r=[.95,.75,.59][g]*q.s;
        parts.push({depth:q.z+.15,paint:()=>{
          ball(q,r,['ring','linker','nitrogen'][g],motifAlpha);
          motifLabel(q,g,r,motifAlpha);
        }});
      }
    }
    parts.sort((a,b)=>a.depth-b.depth).forEach(part=>part.paint());
  }
  function resize() {
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;ratio=Math.min(window.devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);draw();
  }
  function select(value) {
    target=value==='motifs'?1:0;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===value)));
    announcement.textContent=target?'Three units: a phenyl ring, a two-carbon linker, and an amine.':'Individual atoms and bonds in phenethylamine.';
    canvas.setAttribute('aria-label',target?'Motif representation of phenethylamine: a phenyl ring, a two-carbon linker and an amine. Drag or use arrow keys to rotate.':'Ball-and-stick model of phenethylamine. Drag or use arrow keys to rotate.');
    cancelAnimationFrame(frame);
    const start=performance.now(),initial=progress,duration=700*Math.abs(target-initial);
    if(reducedMotion.matches||duration<1){progress=target;draw();return;}
    function animate(time){
      const u=clamp((time-start)/duration,0,1);progress=mix(initial,target,u*u*(3-2*u));draw();
      if(u<1) frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.mode)));
  let pointer=null;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||e.pointerId!==pointer.id)return;
    yaw+=(e.clientX-pointer.x)*.008;pitch=clamp(pitch-(e.clientY-pointer.y)*.007,-1.2,1.2);
    pointer.x=e.clientX;pointer.y=e.clientY;draw();
  });
  function stop(){pointer=null;canvas.classList.remove('is-dragging');}
  canvas.addEventListener('pointerup',stop);canvas.addEventListener('lostpointercapture',stop);canvas.addEventListener('pointercancel',stop);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.15:.15;
    else pitch=clamp(pitch+(e.key==='ArrowUp'?.13:-.13),-1.2,1.2);
    draw();
  });
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  resize();
})();
