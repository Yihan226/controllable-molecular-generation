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
  const paletteRadius = {C:.52,H:.25,O:.52};
  const quotientRadii = [1.16,.95,.99];
  const ringCenter = [0,0,0];
  const esterCenter = byId.EC.point.map((v,k)=>(v+byId.EO.point[k]+byId.EX.point[k])/3);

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
  const buttons = Array.from(host.querySelectorAll('button[data-mode]'));
  const announcement = host.querySelector('.mol-sr');
  const nameOutput = document.getElementById('compound-name');
  const scoreOutput = document.getElementById('logp-value');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=.43,pitch=-.53,roll=-.10,w=0,h=0,ratio=1,sceneScale=1,midX=0,midY=0;
  let selected = clamp(Number.parseInt(slider.value,10)||0,0,3), representation=0;
  // Fractional side-chain length is used only to animate between physical examples.
  let length=selected+1, fold=0, frame=0;
  const transitions = {length:null, fold:null};
  let tailFocusStart=null,tailFocus=0;

  // Light the steel, ice, mint, and pearl swatches with a broad softbox.
  // Small differences in exposure distinguish the terminal carbon and motifs.
  const palettes = {
    carbon: {swatch:'#537C99',exposure:.80,gloss:.54},
    ring: {swatch:'#537C99',exposure:1,gloss:.58},
    hydrogen: {swatch:'#CAD9DC',exposure:.89,gloss:.42},
    oxygen: {swatch:'#78C9EA',exposure:1,gloss:.57},
    linker: {swatch:'#78C9EA',exposure:.91,gloss:.54},
    alkyl: {swatch:'#68E5BA',exposure:.81,gloss:.53},
    tip: {swatch:'#68E5BA',exposure:1,gloss:.55}
  };
  const lights = [[-.46,-.67,.58],[.75,-.24,-.47]];
  const softbox=[.88,.95,1],edgeLight=[.63,.87,1];
  const dot = (x,y,z,light) => Math.max(0,x*light[0]+y*light[1]+z*light[2]);
  function sphereTexture({swatch,exposure,gloss}) {
    const body=swatch.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255);
    const n=208, tex=document.createElement('canvas'); tex.width=tex.height=n;
    const c=tex.getContext('2d'), pixels=c.createImageData(n,n);
    for(let iy=0;iy<n;iy++) for(let ix=0;ix<n;ix++) {
      const x=(ix+.5)*2/n-1, y=(iy+.5)*2/n-1, rr=x*x+y*y;
      if(rr>=1) continue;
      const z=Math.sqrt(1-rr), diffuse=dot(x,y,z,lights[0]);
      const spec=.39*Math.exp(-4.2*(x+.32)**2-7.6*(y+.57)**2)
                +.075*Math.exp(-17*((x+.35)**2+(y+.60)**2));
      const rim=.10*(1-z)**2 + .27*dot(x,y,z,lights[1])**2.8;
      const bounce=.035*Math.exp(-9*((x-.37)**2+(y-.54)**2));
      const dust=(Math.sin(ix*12.99+iy*78.23)*4375.5)%1*.009*(.35+diffuse);
      const p=4*(iy*n+ix);
      for(let i=0;i<3;i++) {
        const lit=body[i]*exposure*(.26+.71*diffuse+.19*z)
          +softbox[i]*(gloss*spec+bounce)+edgeLight[i]*rim+dust;
        pixels.data[p+i]=Math.round(255*clamp(lit,0,1));
      }
      pixels.data[p+3]=Math.round(255*clamp((1-Math.sqrt(rr))*n/2,0,1));
    }
    c.putImageData(pixels,0,0); return tex;
  }
  const sprites=Object.fromEntries(Object.entries(palettes).map(([k,v])=>[k,sphereTexture(v)]));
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
  function composeView() {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    function include(point,radius) {
      const q=project(point),r=radius*q.lens;
      left=Math.min(left,q.x-r);right=Math.max(right,q.x+r);
      top=Math.min(top,q.y-r);bottom=Math.max(bottom,q.y+r);
    }
    // Fit the union of the four homologs, independent of the slider. Refit
    // during the fold and orbit so the smaller motif graph earns its own frame.
    for(let n=1;n<=4;n++) {
      const centers=motifCenters(n);
      for(const a of atoms) {
        if(a.layer>n || (a.cap&&a.layer!==n)) continue;
        include(between(a.point,centers[a.group],fold),paletteRadius[a.element]*(1-.4*fold));
      }
      centers.forEach((p,i)=>include(p,quotientRadii[i]*ease(1.5*fold)));
    }
    sceneScale=Math.min(w*.96/(right-left),h*.92/(bottom-top),w*.22);
    midX=(left+right)/2;midY=(top+bottom)/2;
  }
  function world(point) {
    const q=project(point);
    return {x:w*.50+(q.x-midX)*sceneScale,y:h*.5+(q.y-midY)*sceneScale,z:q.z,s:sceneScale*q.lens};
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
  function ball(p,r,material,opacity=1,focus=0) {
    if(opacity<.008||r<.35) return;
    ctx.globalAlpha=opacity;ctx.drawImage(sprites[material],p.x-r,p.y-r,2*r,2*r);ctx.globalAlpha=1;
    if(focus<=0)return;
    ctx.save();ctx.globalAlpha=opacity*focus;
    const glow=ctx.createRadialGradient(p.x-r*.23,p.y-r*.30,r*.05,p.x,p.y,r);
    glow.addColorStop(0,'rgba(210,255,233,.62)');
    glow.addColorStop(.65,'rgba(109,255,196,.28)');
    glow.addColorStop(1,'rgba(160,255,217,.10)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,r*.99,0,2*Math.PI);ctx.fill();
    ctx.strokeStyle='rgba(191,255,226,.68)';ctx.lineWidth=Math.max(1,r*.045);
    ctx.beginPath();ctx.arc(p.x,p.y,r*.94,Math.PI,Math.PI*1.79);ctx.stroke();
    ctx.restore();
  }
  function state(atom) {
    if(!atom.layer) return {position:atom.point,amount:1};
    const n=atom.layer;
    const amount=atom.cap?clamp(1-Math.abs(length-n),0,1):clamp(length-n+1,0,1);
    if(amount===1) return {position:atom.point,amount};
    const k=length<n?Math.max(1,n-1):n;
    const anchor=byId['C'+k].point;
    return {position:between(anchor,atom.point,ease(amount)),amount};
  }
  function motifCenters(chainLength) {
    const sum=[0,0,0];
    let mass=0;
    for(let i=1;i<=4;i++) {
      const t=clamp(chainLength+1-i,0,1), xyz=byId['C'+i].point;
      for(let k=0;k<3;k++) sum[k]+=t*xyz[k];
      mass+=t;
    }
    // Ease the true group centroids into an open schematic layout as atoms
    // coalesce. The slight spacing lets each motif and its attachment read.
    const alkylCenter=sum.map(v=>v/mass);
    return [ringCenter,between(esterCenter,[3.1,-.50,0],fold),
      [alkylCenter[0]+1.2*fold,alkylCenter[1]+.30*fold,alkylCenter[2]]];
  }
  function label(p,kind,r,alpha) {
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(p.x,p.y);
    ctx.fillStyle='#f1fffa';ctx.strokeStyle='#d3f3ec';ctx.lineWidth=Math.max(1.3,r*.045);
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.shadowColor='rgba(3,21,34,.82)';ctx.shadowBlur=Math.max(2,r*.09);
    ctx.shadowOffsetY=Math.max(1,r*.025);
    ctx.font='600 '+Math.round(r*.40)+'px Arial, sans-serif';
    if(kind===0) {
      const radius=.34*r,cy=-.19*r;
      ctx.beginPath();
      for(let i=0;i<6;i++) {
        const a=(i+.5)*Math.PI/3,x=radius*Math.cos(a),y=cy+radius*Math.sin(a);
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,cy,r*.175,0,2*Math.PI);ctx.stroke();
      ctx.font='600 '+Math.round(r*.28)+'px Arial, sans-serif';ctx.fillText('Aryl–OH',0,r*.40);
    } else {
      ctx.fillText(kind===1?'Ester':compounds[Math.round(length)-1].alkyl,0,0);
    }
    ctx.restore();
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
      bond(inner(a),inner(b),a.s*.032,alpha*.83,a.s*.30,b.s*.30);
    }
  }
  function draw() {
    if(!w||!h) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);composeView();
    const atomAlpha=1-ease((fold-.40)/.42),motifAlpha=ease((fold-.42)/.45);
    const centers=motifCenters(length),projectedCenters=centers.map(world);
    const motifSize=ease(1.5*fold);
    const parts=[],visible={};
    for(const atom of atoms) {
      const {position,amount}=state(atom);
      if(amount<=.001) continue;
      const q=world(between(position,centers[atom.group],fold));
      const radius=paletteRadius[atom.element]*q.s*(1-.4*fold)*(.45+.55*amount);
      visible[atom.id]={element:atom.element,screen:q,amount,radius};
      if(atomAlpha<=.001) continue;
      const terminal=atom.layer===Math.round(length);
      let material='carbon';
      if(atom.element==='H')material='hydrogen';
      else if(atom.element==='O')material='oxygen';
      else if(atom.group===2)material=terminal?'tip':'alkyl';
      const focus=atom.element==='C'&&atom.group===2&&atom.layer===selected+1?tailFocus:0;
      parts.push({depth:q.z,paint:()=>ball(q,radius,material,atomAlpha*amount,focus)});
    }
    if(atomAlpha>.001) {
      for(const [aId,bId,order] of bonds) {
        const a=visible[aId],b=visible[bId];if(!a||!b)continue;
        parts.push({depth:(a.screen.z+b.screen.z)/2-.014,
          paint:()=>drawAtomBond(a,b,order,atomAlpha*Math.min(a.amount,b.amount))});
      }
      parts.push({depth:projectedCenters[0].z-.1,
        paint:()=>aromaticStrokes(visible,projectedCenters[0],atomAlpha*(1-fold))});
    }
    if(motifAlpha>.001) {
      for(let i=0;i<2;i++) {
        const a=projectedCenters[i],b=projectedCenters[i+1];
        parts.push({depth:(a.z+b.z)/2-.08,paint:()=>bond(a,b,Math.min(a.s,b.s)*.076,
          motifAlpha,quotientRadii[i]*a.s*.94*motifSize,quotientRadii[i+1]*b.s*.94*motifSize)});
      }
      projectedCenters.forEach((q,i)=>{
        const r=quotientRadii[i]*q.s*motifSize,mat=['ring','linker','tip'][i];
        parts.push({depth:q.z+.15,paint:()=>{
          ball(q,r,mat,motifAlpha,i===2?tailFocus:0);label(q,i,r,motifAlpha);
        }});
      });
    }
    parts.sort((a,b)=>a.depth-b.depth).forEach(part=>part.paint());
  }
  function resize() {
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;ratio=Math.min(window.devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);draw();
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
    const details=representation
      ? 'Illustrative motif grouping: a hydroxyphenyl ring, an ester, and a '+compound.alkyl.toLowerCase()+' group.'
      : 'Ball-and-stick structure. The alkyl tail is highlighted in mint.';
    canvas.setAttribute('aria-label',compound.name+'. '+details+' Drag or use arrow keys to rotate.');
  }
  function updateCompoundInfo() {
    const compound=compounds[selected];
    if(nameOutput)nameOutput.textContent=compound.name;
    if(scoreOutput)scoreOutput.textContent=compound.logP;
    slider.setAttribute('aria-valuetext',compound.name+', experimental log P '+compound.logP);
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
      ? 'Illustrative motifs: hydroxyphenyl, ester, and '+compounds[selected].alkyl.toLowerCase()+'.'
      : 'Individual atoms and bonds. The alkyl tail is highlighted in mint.';
    describe();
    transition('fold',fold,representation,Math.max(180,700*Math.abs(representation-fold)));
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
