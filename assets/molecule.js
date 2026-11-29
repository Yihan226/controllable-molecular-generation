/* Neutral p-hydroxybenzoate esters. Explicit 3D coordinates (Å) share a
   reference trans n-butyl skeleton from RDKit ETKDGv3 and MMFF94. A shorter
   member replaces the remaining chain with an optimized terminal hydrogen.
   Experimental octanol/water log P: Health Canada, Parabens Group, table 3-1. */
(() => {
  'use strict';
  const host = document.getElementById('molecule-viewer');
  const slider = document.getElementById('property-slider');
  if (!host || !slider) return;
  const compounds = [
    {name:'Methylparaben', alkyl:'Methyl', logP:'1.96'},
    {name:'Ethylparaben', alkyl:'Ethyl', logP:'2.47'},
    {name:'Propylparaben', alkyl:'Propyl', logP:'3.04'},
    {name:'Butylparaben', alkyl:'Butyl', logP:'3.57'}
  ];
  const geometry = [
    ["OH","O",0,-2.7501,0.0478,-0.0],
    ["R1","C",0,-1.3881,0.0004,-0.0],
    ["R2","C",0,-0.6997,1.2085,0.0],
    ["R3","C",0,0.6975,1.2121,0.0],
    ["R4","C",0,1.4028,0.0004,-0.0],
    ["R5","C",0,0.6925,-1.21,0.0],
    ["R6","C",0,-0.705,-1.2114,0.0],
    ["EC","C",1,2.8901,-0.0589,-0.0],
    ["EO","O",1,3.5228,-1.1032,-0.0],
    ["EX","O",1,3.4194,1.1896,-0.0],
    ["C1","C",2,4.853,1.2213,-0.0],
    ["H_OH_1","H",0,-3.0951,-0.8603,-0.0],
    ["H_R2_1","H",0,-1.249,2.1462,-0.0],
    ["H_R3_1","H",0,1.2194,2.1656,-0.0],
    ["H_R5_1","H",0,1.2281,-2.1579,0.0],
    ["H_R6_1","H",0,-1.235,-2.1588,0.0],
    ["H_C1_1","H",2,5.23,0.7143,0.896],
    ["H_C1_2","H",2,5.23,0.7143,-0.896],
    ["H_C1_3","H",2,5.167,2.2686,-0.0],
    ["C2","C",2,5.2916,2.6816,-0.0],
    ["H_C2_1","H",2,4.866,3.1881,-0.8754],
    ["H_C2_2","H",2,4.866,3.1881,0.8754],
    ["H_C2_3","H",2,6.3823,2.7593,-0.0],
    ["C3","C",2,6.8118,2.8136,-0.0],
    ["H_C3_1","H",2,7.229,2.3146,0.8824],
    ["H_C3_2","H",2,7.229,2.3146,-0.8824],
    ["H_C3_3","H",2,7.099,3.8695,-0.0],
    ["C4","C",2,7.2444,4.271,-0.0],
    ["H_C4_1","H",2,6.87,4.7914,0.8873],
    ["H_C4_2","H",2,8.3366,4.3423,-0.0],
    ["H_C4_3","H",2,6.87,4.7914,-0.8874]
  ];
  const bonds = [
    ["OH","R1",1.0],
    ["R1","R2",1.5],
    ["R2","R3",1.5],
    ["R3","R4",1.5],
    ["R4","R5",1.5],
    ["R5","R6",1.5],
    ["R4","EC",1.0],
    ["EC","EO",2.0],
    ["EC","EX",1.0],
    ["EX","C1",1.0],
    ["R6","R1",1.5],
    ["OH","H_OH_1",1.0],
    ["R2","H_R2_1",1.0],
    ["R3","H_R3_1",1.0],
    ["R5","H_R5_1",1.0],
    ["R6","H_R6_1",1.0],
    ["C1","H_C1_1",1.0],
    ["C1","H_C1_2",1.0],
    ["C1","H_C1_3",1.0],
    ["C1","C2",1.0],
    ["C2","H_C2_1",1.0],
    ["C2","H_C2_2",1.0],
    ["C2","H_C2_3",1.0],
    ["C2","C3",1.0],
    ["C3","H_C3_1",1.0],
    ["C3","H_C3_2",1.0],
    ["C3","H_C3_3",1.0],
    ["C3","C4",1.0],
    ["C4","H_C4_1",1.0],
    ["C4","H_C4_2",1.0],
    ["C4","H_C4_3",1.0]
  ];
  const atoms = geometry.map(([id, element, group, x, y, z]) => {
    const match = /^(?:H_)?C([1-4])(?:_(\d))?$/.exec(id);
    return {id, element, group, point:[x,y,z], layer:match?Number(match[1]):0,
      cap:!!match && match[2]==='3'};
  });
  const byId = Object.fromEntries(atoms.map(atom=>[atom.id,atom]));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const mix = (a, b, f) => a + (b-a)*f;
  const between = (a,b,f) => a.map((v,k)=>mix(v,b[k],f));
  const smooth = t => t*t*(3-2*t);
  const ease = t => smooth(clamp(t,0,1));
  const paletteRadius = {C:.425,H:.176,O:.35};
  const motifRadii = [1.12,.91,.94];

  const style = document.createElement('style');
  style.textContent = `
    #molecule-viewer {width:100%; min-width:0; position:relative; isolation:isolate;}
    #molecule-viewer .mol-stage {width:100%; aspect-ratio:1.75; display:block; outline-offset:-5px; border-radius:6px; touch-action:pan-y; cursor:grab;}
    #molecule-viewer .mol-stage.is-dragging {cursor:grabbing;}
    #molecule-viewer .mol-control {display:flex; align-items:center; justify-content:center; margin:.1rem 0 0;}
    #molecule-viewer .mol-switch {display:inline-flex; border:1px solid #637b81; border-radius:2rem; padding:3px; background:#0b1c22;}
    #molecule-viewer .mol-switch button {background:none; color:#d1e1e4; border:0; border-radius:2rem; padding:.5rem 1.18rem; font:600 .85rem/1.1 "Inter","Helvetica Neue",Arial,sans-serif; cursor:pointer; transition:background-color .18s,color .18s;}
    #molecule-viewer .mol-switch button[aria-pressed="true"] {background:#9bf2d4; color:#092c23;}
    #molecule-viewer .mol-switch button:focus-visible,#molecule-viewer canvas:focus-visible {outline:2px solid #e4fff5; outline-offset:3px;}
    #molecule-viewer .mol-sr {position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;}
    @media(max-width:620px) {#molecule-viewer .mol-stage {aspect-ratio:1.85;} #molecule-viewer .mol-switch button {min-height:38px;}}
    @media(prefers-reduced-motion:reduce) {#molecule-viewer .mol-switch button {transition:none;}}
  `;
  document.head.append(style);
  host.insertAdjacentHTML('afterbegin', `<canvas class="mol-stage" tabindex="0" role="img"></canvas>
    <div class="mol-control"><div class="mol-switch" role="group" aria-label="Molecular representation">
      <button type="button" aria-pressed="true" data-mode="atoms">Atoms</button>
      <button type="button" aria-pressed="false" data-mode="motifs">Motifs</button>
    </div></div><span aria-live="polite" class="mol-sr"></span>`);
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stops = document.querySelectorAll('.property-stops span');
  const buttons = Array.from(host.querySelectorAll('button[data-mode]'));
  const announcement = host.querySelector('.mol-sr');
  const nameOutput = document.getElementById('compound-name');
  const scoreOutput = document.getElementById('logp-value');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=.28,pitch=-.58,roll=.10,w=0,h=0,ratio=1,sceneScale=1,midX=0,midY=0;
  let selected = clamp(Number.parseInt(slider.value,10)||0,0,3), representation=0;
  // Fractional side-chain length is used only to animate between physical examples.
  let length=selected+1, fold=0, frame=0;
  const transitions = {length:null, fold:null};
  let tailFocusStart=null,tailFocus=0;

  // The materials share a studio light. Graphite scatters the softbox broadly,
  // satin oxygen carries a tighter reflection, and pearl picks up a brighter fill.
  const materials = {
    carbon:   {shadow:[3,6,8], diffuse:[70,74,81], sheen:[119,116,116], glint:[7,5,3], rim:43, bounce:0, grain:35},
    oxygen:   {shadow:[12,51,34], diffuse:[111,192,175], sheen:[71,4,21], glint:[31,2,22], rim:10, bounce:0, grain:1.8},
    hydrogen: {shadow:[59,61,62], diffuse:[141,147,155], sheen:[69,61,53], glint:[6,5,4], rim:9, bounce:24, grain:3}
  };
  function sphereTexture(material) {
    const n=192, texture=document.createElement('canvas');
    texture.width=texture.height=n;
    const surface=texture.getContext('2d'), pixels=surface.createImageData(n,n);
    // Fixed, two-scale grain stays stable across animation and resampling.
    let seed=16057;
    function noise() {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296-.5;
    }
    const tiles=new Float32Array((n/2)**2);
    for(let i=0;i<tiles.length;i++) tiles[i]=noise();
    for(let iy=0;iy<n;iy++) for(let ix=0;ix<n;ix++) {
      const x=(ix+.5)*2/n-1, y=(iy+.5)*2/n-1;
      const radius=Math.hypot(x,y);
      if(radius>=1) continue;
      const z=Math.sqrt(1-radius*radius);
      const incidence=-.52*x-.76*y+.40*z;
      const diffuse=(incidence+Math.sqrt(incidence*incidence+.16))*.5;
      const sheen=Math.exp(-4.8*(x+.43)**2-5.8*(y+.66)**2);
      const glint=Math.exp(-27*(x+.49)**2-31*(y+.63)**2);
      const rim=(1-z)**2*material.rim;
      const bounce=material.bounce && material.bounce*Math.exp(-10*(x+.58)**2-25*(y-.62)**2);
      const grain=(noise()*.85+tiles[(iy>>1)*(n/2)+(ix>>1)]*.8)
        *material.grain*(.10+diffuse)*(1-.30*sheen);
      const offset=4*(iy*n+ix);
      for(let k=0;k<3;k++) {
        pixels.data[offset+k]=material.shadow[k]+material.diffuse[k]*diffuse
          +material.sheen[k]*sheen+material.glint[k]*glint+rim+bounce+grain;
      }
      pixels.data[offset+3]=255*Math.min(1,(1-radius)*n/2);
    }
    surface.putImageData(pixels,0,0);
    return texture;
  }
  const sprites=Object.fromEntries(Object.entries(materials).map(([name,material])=>[name,sphereTexture(material)]));
  function rotate([ox,oy,oz]) {
    const x=ox-2.1, z=oz;
    const a=x*Math.cos(yaw)+z*Math.sin(yaw), b=-x*Math.sin(yaw)+z*Math.cos(yaw);
    const c=oy*Math.cos(pitch)-b*Math.sin(pitch), d=oy*Math.sin(pitch)+b*Math.cos(pitch);
    return [a*Math.cos(roll)-c*Math.sin(roll),a*Math.sin(roll)+c*Math.cos(roll),d];
  }
  function project(point) {
    const [x,y,z]=rotate(point), lens=1/(1-.024*z);
    return {x:x*lens,y:-y*lens,z,lens};
  }
  // Build the annotation in the camera plane so it still frames the whole
  // substituent when a user rotates the molecule edge-on.
  function tailFrame(items) {
    const tilt=.16, ux=Math.cos(tilt), uy=Math.sin(tilt);
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    for(const {q,r} of items) {
      const u=q.x*ux+q.y*uy, v=-q.x*uy+q.y*ux;
      left=Math.min(left,u-r); right=Math.max(right,u+r);
      top=Math.min(top,v-r); bottom=Math.max(bottom,v+r);
    }
    const pad=.22;
    return [[left-pad,top-pad],[right+pad,top-pad],[right+pad,bottom+pad],[left-pad,bottom+pad]]
      .map(([u,v])=>({x:u*ux-v*uy,y:u*uy+v*ux}));
  }

  function projectModel(chainLength) {
    const centers=motifCenters(chainLength,fold);
    const atomOpacity=1-ease((fold-.40)/.44);
    const motifOpacity=ease((fold-.37)/.49);
    const atomNodes=[], motifNodes=[], selectedRegion=[];
    if(atomOpacity>0) {
      for(const atom of atoms) {
        const {position,amount}=state(atom,chainLength);
        if(amount<=.001) continue;
        const q=project(between(position,centers[atom.group],fold));
        const r=paletteRadius[atom.element]*q.lens*(1-.44*fold)*(.45+.55*amount);
        const item={atom,q,r,alpha:amount*atomOpacity};
        atomNodes.push(item);
        if(atom.group===2) selectedRegion.push(item);
      }
    }
    if(motifOpacity>0) {
      centers.forEach((point,index)=>{
        const q=project(point);
        const r=motifRadii[index]*q.lens*ease(fold);
        const item={index,q,r,alpha:motifOpacity};
        motifNodes.push(item);
        if(index===2) selectedRegion.push(item);
      });
    }
    return {atomNodes,motifNodes,frame:tailFrame(selectedRegion),atomOpacity,motifOpacity};
  }

  function composeView(current) {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    function include(point,r) {
      left=Math.min(left,point.x-r);right=Math.max(right,point.x+r);
      top=Math.min(top,point.y-r);bottom=Math.max(bottom,point.y+r);
    }
    // Frame methyl and ethyl at one scale, then widen only as the longer
    // chains need room. The three-node view has a shared layout at every stop.
    for(const model of length===2 ? [current] : [current,projectModel(2)]) {
      for(const {q,r} of model.atomNodes) include(q,r);
      for(const {q,r} of model.motifNodes) include(q,r);
      for(const corner of model.frame) include(corner,.015);
    }
    sceneScale=Math.min(w*.968/(right-left),h*.95/(bottom-top));
    midX=(left+right)/2;midY=(top+bottom)/2;
  }
  function screen(q) {
    return {x:w*.5+(q.x-midX)*sceneScale,y:h*.5+(q.y-midY)*sceneScale,
            z:q.z,s:sceneScale*(q.lens||1)};
  }
  function bond(a,b,r,opacity=1,startRadius=0,endRadius=0) {
    const vx=b.x-a.x, vy=b.y-a.y, full=Math.hypot(vx,vy);
    if(opacity<.008||full<1) return;
    const dx=vx/full, dy=vy/full;
    // Where a cylinder emerges from its sphere moves inwards as the bond
    // points towards the camera. Trimming by a fixed radius leaves gaps.
    const depth=(b.z-a.z)*(a.s+b.s)*.5;
    const projectedFraction=full/Math.hypot(full,depth);
    const start=startRadius*projectedFraction;
    const len=full-start-endRadius*projectedFraction;
    if(len<.5) return;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.translate(a.x+dx*start,a.y+dy*start);
    ctx.rotate(Math.atan2(dy,dx));
    const stripe=.5+.25*(.52*dy-.76*dx);
    const silver=ctx.createLinearGradient(0,-r,0,r);
    silver.addColorStop(0,'#3a4045');
    silver.addColorStop(stripe*.48,'#717a81');
    silver.addColorStop(stripe*.80,'#b8c0c6');
    silver.addColorStop(stripe-.048,'#e7ebed');
    silver.addColorStop(stripe,'#ffffff');
    silver.addColorStop(stripe+.045,'#f1f2f2');
    silver.addColorStop(stripe+(1-stripe)*.24,'#a6acb1');
    silver.addColorStop(stripe+(1-stripe)*.59,'#555d63');
    silver.addColorStop(1,'#282c30');
    ctx.fillStyle=silver;
    ctx.fillRect(0,-r,len,2*r);
    const endShade=ctx.createLinearGradient(0,0,len,0);
    const contact=Math.min(.38,1.5*r/len);
    endShade.addColorStop(0,'rgba(8,12,16,.42)');
    endShade.addColorStop(contact,'rgba(8,12,16,0)');
    endShade.addColorStop(1-contact,'rgba(8,12,16,0)');
    endShade.addColorStop(1,'rgba(8,12,16,.42)');
    ctx.fillStyle=endShade;
    ctx.fillRect(0,-r,len,2*r);
    ctx.restore();
  }
  function ball(p,r,material,opacity=1,focus=0) {
    if(opacity<.008||r<.35) return;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.drawImage(sprites[material],p.x-r,p.y-r,2*r,2*r);
    if(focus>0) {
      ctx.globalAlpha=opacity*focus;
      ctx.strokeStyle='rgba(154,241,207,.8)';
      ctx.lineWidth=Math.max(1,r*.05);
      ctx.beginPath();
      ctx.arc(p.x,p.y,r*.97,Math.PI*.85,Math.PI*1.79);
      ctx.stroke();
    }
    ctx.restore();
  }
  function motifFilm(corners,opacity,context=ctx) {
    if(opacity<.008) return;
    const [tl,tr,,bl]=corners;
    const width=Math.hypot(tr.x-tl.x,tr.y-tl.y), height=Math.hypot(bl.x-tl.x,bl.y-tl.y);
    const reach=Math.max(width,height,1);
    context.save();
    context.globalAlpha=opacity;
    context.beginPath();
    context.moveTo(tl.x,tl.y);
    for(const corner of corners.slice(1)) context.lineTo(corner.x,corner.y);
    context.closePath();

    // The clear center transmits the page background. A soft reflection from
    // the upper-left softbox and fine edge highlights reveal the plane itself.
    const reflection=context.createRadialGradient(tl.x,tl.y,0,tl.x,tl.y,reach*.68);
    reflection.addColorStop(0,'rgba(139,204,198,.38)');
    reflection.addColorStop(.29,'rgba(95,179,169,.24)');
    reflection.addColorStop(.65,'rgba(44,141,129,.10)');
    reflection.addColorStop(1,'rgba(34,118,109,.043)');
    context.fillStyle=reflection;
    context.fill();
    const br=corners[2];
    const glint=context.createLinearGradient(tl.x,tl.y,br.x,br.y);
    glint.addColorStop(0,'rgba(224,243,238,.92)');
    glint.addColorStop(.23,'rgba(147,216,199,.66)');
    glint.addColorStop(.56,'rgba(103,196,172,.37)');
    glint.addColorStop(.84,'rgba(170,238,219,.79)');
    glint.addColorStop(1,'rgba(122,198,178,.52)');
    context.strokeStyle=glint;
    context.lineWidth=clamp(reach*.003,.68,1.25);
    context.lineJoin='round';
    context.stroke();
    context.restore();
  }
  // Start the fold at each group's heavy-atom centroid. All four homologs
  // share the final node positions so their substituents can be compared.
  const coreCenters = [0,1].map(group=>{
    const heavy=atoms.filter(atom=>atom.group===group && atom.element!=='H');
    return [0,1,2].map(axis=>heavy.reduce((sum,atom)=>sum+atom.point[axis],0)/heavy.length);
  });
  const motifLayout = [[-.35,0,0],[3.12,-.46,0],[6.36,1.23,0]];
  function motifCenters(chainLength,fold) {
    const alkyl=[0,0,0];
    for(let i=1;i<=4;i++) {
      const weight=clamp(chainLength-i+1,0,1)/chainLength;
      const carbon=byId['C'+i].point;
      for(let axis=0;axis<3;axis++) alkyl[axis]+=weight*carbon[axis];
    }
    return [...coreCenters,alkyl].map((center,i)=>between(center,motifLayout[i],fold));
  }
  function drawMotifLabel(screen,index,radius,alpha) {
    if(alpha<=.01 || radius<5) return;
    ctx.save();
    ctx.translate(screen.x,screen.y);
    ctx.globalAlpha=alpha;
    ctx.fillStyle='#f6fffc';
    ctx.strokeStyle='#effff9';
    ctx.lineWidth=Math.max(1,radius*.035);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.shadowColor='rgba(4,14,21,.95)';
    ctx.shadowOffsetY=1;
    ctx.shadowBlur=Math.max(2,radius*.07);
    let label, labelY=0;
    if(index===0) {
      const ringRadius=radius*.34, ringY=-radius*.19;
      ctx.beginPath();
      for(let i=0;i<6;i++) {
        const angle=(i+.5)*Math.PI/3;
        const x=ringRadius*Math.cos(angle), y=ringY+ringRadius*Math.sin(angle);
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,ringY,ringRadius*.51,0,2*Math.PI);
      ctx.stroke();
      label='Aryl–OH';
      labelY=radius*.41;
    } else {
      label=index===1 ? 'Ester' : compounds[selected].alkyl;
    }
    const fontSize=Math.max(10,Math.round(radius*(index===0?.30:.42)));
    ctx.font='600 '+fontSize+'px Inter, Arial, sans-serif';
    ctx.fillText(label,0,labelY,radius*1.7);
    ctx.restore();
  }
  function state(atom,chainLength) {
    if(!atom.layer) return {position:atom.point,amount:1};
    const n=atom.layer;
    const amount=atom.cap?clamp(1-Math.abs(chainLength-n),0,1):clamp(chainLength-n+1,0,1);
    if(amount===1) return {position:atom.point,amount};
    const k=chainLength<n?Math.max(1,n-1):n;
    const anchor=byId['C'+k].point;
    return {position:between(anchor,atom.point,ease(amount)),amount};
  }
  function drawAtomBond(a,b,order,alpha) {
    const radiusScale=Math.min(a.screen.s,b.screen.s);
    const r=radiusScale*(a.element==='H'||b.element==='H'?.052:.078);
    if(order!==2){
      bond(a.screen,b.screen,r,alpha,a.radius*.92,b.radius*.92);
      return;
    }
    const dx=b.screen.x-a.screen.x,dy=b.screen.y-a.screen.y;
    const distance=Math.hypot(dx,dy);
    if(distance<.5) return;
    for(const sign of [-1,1]) {
      const factor=sign*radiusScale*.075/distance;
      const offset=q=>({...q,x:q.x-dy*factor,y:q.y+dx*factor});
      bond(offset(a.screen),offset(b.screen),r*.64,alpha,a.radius*.90,b.radius*.90);
    }
  }
  // Inner alternating strokes identify the aromatic ring without obscuring
  // the projected atoms or implying six double bonds.
  function aromaticStrokes(visible,center,alpha) {
    if(alpha<=0) return;
    for(const [i,j] of [[1,2],[3,4],[5,6]]) {
      const a=visible['R'+i].screen,b=visible['R'+j].screen;
      const inner=q=>({...q,x:mix(q.x,center.x,.18),y:mix(q.y,center.y,.18)});
      bond(inner(a),inner(b),a.s*.040,alpha,a.s*.25,b.s*.25);
    }
  }
  function draw() {
    if(!w||!h) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const model=projectModel(length);
    composeView(model);
    motifFilm(model.frame.map(screen),1);
    const parts=[], visible={};
    for(const {atom,q,r,alpha} of model.atomNodes) {
      const p=screen(q), radius=r*sceneScale;
      visible[atom.id]={element:atom.element,screen:p,radius,alpha};
      const material=atom.element==='C'?'carbon':atom.element==='O'?'oxygen':'hydrogen';
      const focus=atom.element==='C' && atom.layer===selected+1 ? tailFocus : 0;
      parts.push({depth:p.z,paint:()=>ball(p,radius,material,alpha,focus)});
    }
    if(model.atomOpacity>0) {
      for(const [aId,bId,order] of bonds) {
        const a=visible[aId], b=visible[bId];
        if(!a||!b) continue;
        const alpha=Math.min(a.alpha,b.alpha);
        parts.push({depth:(a.screen.z+b.screen.z)/2-.014,paint:()=>drawAtomBond(a,b,order,alpha)});
      }
      const ring=Array.from({length:6},(_,i)=>visible['R'+(i+1)].screen)
        .reduce((sum,p)=>({x:sum.x+p.x/6, y:sum.y+p.y/6, z:sum.z+p.z/6}),{x:0,y:0,z:0});
      parts.push({depth:ring.z-.1,paint:()=>aromaticStrokes(visible,ring,model.atomOpacity*(1-fold))});
    }
    const groups=model.motifNodes.map(({q,r,index,alpha})=>{
      const p=screen(q), radius=r*sceneScale;
      const material=index===2?'oxygen':'carbon';
      parts.push({depth:p.z,paint:()=>{
        ball(p,radius,material,alpha);
        drawMotifLabel(p,index,radius,alpha);
      }});
      return {p,radius};
    });
    for(let i=1;i<groups.length;i++) {
      const a=groups[i-1], b=groups[i];
      parts.push({depth:(a.p.z+b.p.z)*.5-.02,paint:()=>bond(a.p,b.p,
        Math.min(a.p.s,b.p.s)*.083,model.motifOpacity,a.radius*.96,b.radius*.96)});
    }
    parts.sort((a,b)=>a.depth-b.depth).forEach(part=>part.paint());
  }
  function resize() {
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;ratio=Math.min(window.devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    draw();
  }
  function advance(transition,now) {
    const t=clamp((now-transition.start)/transition.duration,0,1);
    return mix(transition.from,transition.to,smooth(t));
  }
  function animate(now) {
    frame=0;
    if(transitions.length) {
      length=advance(transitions.length,now);
      if(now>=transitions.length.start+transitions.length.duration) transitions.length=null;
    }
    if(transitions.fold) {
      fold=advance(transitions.fold,now);
      if(now>=transitions.fold.start+transitions.fold.duration) transitions.fold=null;
    }
    if(tailFocusStart!==null) {
      const t=clamp((now-tailFocusStart)/500,0,1);
      tailFocus=ease(t/.29)*(1-ease((t-.29)/.71));
      if(t===1)tailFocusStart=null;
    }
    draw();
    scheduleFrame();
  }
  function scheduleFrame() {
    if(!frame&&(transitions.length||transitions.fold||tailFocusStart!==null))
      frame=requestAnimationFrame(animate);
  }
  function transition(channel,from,to,duration) {
    if(reducedMotion.matches||Math.abs(to-from)<.001) {
      transitions[channel]=null;
      if(channel==='fold')fold=to;else length=to;
      draw();
    } else {
      transitions[channel]={from,to,start:performance.now(),duration};
    }
    scheduleFrame();
  }
  function describe() {
    const compound=compounds[selected];
    const alkyl=compound.alkyl.toLowerCase();
    const details=representation
      ? 'Motif graph: hydroxyphenyl, ester, and '+alkyl+'. The sheet marks the '+alkyl+' node.'
      : 'Ball-and-stick structure. The sheet marks the '+alkyl+' side chain.';
    canvas.setAttribute('aria-label',compound.name+'. '+details+' Drag or use arrow keys to rotate.');
  }
  function updateCompoundInfo() {
    const compound=compounds[selected];
    if(nameOutput)nameOutput.textContent=compound.name;
    if(scoreOutput)scoreOutput.textContent=compound.logP;
    slider.setAttribute('aria-valuetext',compound.name+', experimental log P '+compound.logP);
    slider.style.setProperty('--progress',(selected*100/(compounds.length-1))+'%');
    stops.forEach((stop,index)=>stop.setAttribute('aria-current',String(index===selected)));
    describe();
  }
  function selectCompound() {
    const next=clamp(Number(slider.value),0,3);
    if(next===selected)return;
    selected=next;
    updateCompoundInfo();
    const distance=Math.abs(selected+1-length),duration=340+110*distance;
    tailFocus=0;
    tailFocusStart=reducedMotion.matches?null:performance.now()+(distance<.001?0:.70*duration);
    transition('length',length,selected+1,duration);
  }
  function selectMode(mode) {
    representation=mode==='motifs'?1:0;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    announcement.textContent=representation
      ? 'Three connected motif nodes. The sheet marks the variable alkyl group.'
      : 'Individual atoms and bonds. The sheet marks the variable alkyl side chain.';
    describe();
    transition('fold',fold,representation,Math.max(220,650*Math.abs(representation-fold)));
  }
  buttons.forEach(b=>b.addEventListener('click',()=>selectMode(b.dataset.mode)));
  slider.addEventListener('input',selectCompound);
  slider.disabled=false;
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
  reducedMotion.addEventListener?.('change',event=>{
    if(!event.matches)return;
    transitions.length=transitions.fold=null;
    tailFocusStart=null;tailFocus=0;length=selected+1;fold=representation;
    if(frame)cancelAnimationFrame(frame);
    frame=0;draw();
  });
  resize();updateCompoundInfo();
})();
