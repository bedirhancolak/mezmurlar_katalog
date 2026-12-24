/* All coordinates in the renderer are relative to the top of the spine,
   with one page width as the unit. A leaf is rasterised only on change. */
const Paper = (() => {
  const H=210/297, pad=.025;
  const make=(w,h)=>{
    const el=document.createElement('canvas');
    el.width=Math.ceil(w); el.height=Math.ceil(h);
    return el;
  };
  function finish(ctx,path,x1,x2,stops) {
    const light=ctx.createLinearGradient(x1,0,x2,0);
    for(const [t,color] of stops) light.addColorStop(t,color);
    ctx.fillStyle=light;ctx.fill(path);
  }
  const lift=(u)=>.014*Math.exp(-Math.pow((u-.175)/.205,2))+.0035*Math.sin(Math.PI*u)-.020*Math.exp(-u*26)-.003*u;
  function edge(shape,side,flat) {
    const path=new Path2D();
    for(let i=0;i<=100;i++){
      const u=i/100;
      path.lineTo(side*u,flat?0:-lift(u)*shape);
    }
    for(let i=100;i>=0;i--){
      const u=i/100;
      path.lineTo(side*u,H+(flat?0:lift(u)*shape*.96));
    }
    path.closePath();return path;
  }
  // The two faces of a sheet get different grazing light from the left.
  function leaf(img,width,side,flat) {
    const w=Math.min(width,2700),h=Math.ceil(w*H);
    const scaled=make(w,h),small=scaled.getContext('2d',{alpha:false});
    small.imageSmoothingQuality='high';
    small.drawImage(img,0,0,img.naturalWidth-1,img.naturalHeight-1,0,0,w,h);
    const p=make(w,w*(H+2*pad)),c=p.getContext('2d'),shape=edge(1,side,flat);
    c.translate(side===1?0:w,pad*w);
    c.save(); c.scale(w,w);c.clip(shape);c.scale(1/w,1/w);
    if(flat)c.drawImage(scaled,side===1?0:-w,0);
    else {
      for(let x=0;x<w;x++){
        const u=(x+.5)/w,dy=lift(side===1?u:1-u)*w;
        c.drawImage(scaled,x,0,1,h,x+(side===1?0:-w),-dy-.6,1,w*H+1.96*dy+1.2);
      }
    }
    c.restore();scaled.width=0;
    c.scale(w,w);
    if(!flat){
      finish(c,shape,0,side,[
        [0,'rgba(4,11,20,.60)'],[.003,'rgba(7,13,26,.41)'],[.01,'rgba(7,12,19,.28)'],
        [.026,'rgba(9,16,23,.16)'],[.063,'rgba(0,6,14,.064)'],[.12,'rgba(0,9,18,0)'],
        [.63,'rgba(0,10,28,0)'],[.94,'rgba(7,19,36,.034)'],[.985,'rgba(8,21,41,.018)'],[1,'rgba(3,17,32,.055)']
      ]);
      finish(c,shape,0,side,[
        [0,'#ffffff00'],[.007,'#d9ecff0a'],[.028,'#eaf4ff00'],
        [.095,side>0?'#e7f5ff09':'#eaf6ff03'],[.185,side>0?'#f6fbff1a':'#ecf7ff12'],
        [.28,side>0?'#f6fbff10':'#e9f8ff0a'],[.55,'#effaff00'],[.89,'#effaff00'],
        [.99,'#ffffff05'],[1,'#ffffff0a']
      ]);
    }else{
      finish(c,shape,0,side,[[0,'#02091f30'],[.01,'#ffffff12'],[.018,'#050d2717'],[.028,'#ffffff07'],[.2,'#ffffff00'],[1,'#162f4606']]);
    }
    c.save();c.clip(shape);
    const sheen=c.createLinearGradient(-1,0,1,H);
    sheen.addColorStop(0,'#d1edff0e');sheen.addColorStop(.8,'#ffffff00');sheen.addColorStop(1,'#06234c05');
    c.fillStyle=sheen;c.fillRect(-1,-pad,2,1);
    c.lineWidth=.0017;c.strokeStyle='#eff6ff2b';c.stroke(shape);c.restore();
    return {image:p,side,flat,shape};
  }
  function stamp(ctx,page) {
    if(page)ctx.drawImage(page.image,page.side===1?0:-1,-pad,1,H+2*pad);
  }
  function stack(c,page,n) {
    const d=page.side, len=page.flat?6:(d===1?Math.ceil((12-n)/2):Math.floor(n/2));
    const out=.004+.0016*len,thick=.004+.0015*len;
    c.save();
    // Six fine printed sheets, fanned very slightly at the fore edge.
    for(let i=len;i>=1;i--){
      const f=i/len, inset=out*f;
      c.save();
      c.translate(0,thick*f);c.scale(1+inset,1);
      const path=edge(1-f*.092,d,page.flat);
      c.fillStyle=i===len?'#243456':(i%2?'#c8ccd0':'#969fab');c.fill(path);
      c.strokeStyle=i===len?'#162441':'#5a626f';c.lineWidth=.00078;c.stroke(path);
      c.translate(0,-.00096);c.scale(.999,1);
      c.strokeStyle='#fbfdff';c.lineWidth=.00112;c.stroke(path);
      c.restore();
    }
    c.restore();
  }
  function base(left,right,n,m,unit) {
    const u=Math.min(1550,unit), layer=make(2.4*u,(H+.4)*u),c=layer.getContext('2d');
    c.scale(u,u);c.translate(1.2,.2);
    const outline=new Path2D();
    if(left)outline.addPath(edge(1,-1,left.flat));
    if(right)outline.addPath(edge(1,1,right.flat));
    c.save();
    // Contact, soft ambient occlusion, and a cast shadow below the page arch.
    for(const [blur,dx,dy,col] of [
      [.079,.012,.05,'rgba(22,37,56,.24)'],[.034,.008,.026,'rgba(16,27,49,.27)'],[.012,.004,.015,'rgba(7,16,30,.33)']
    ]){
      c.shadowColor=col;c.shadowBlur=u*blur;c.shadowOffsetX=dx*u;c.shadowOffsetY=dy*u;
      c.fillStyle='#334053';c.fill(outline);
    }
    c.restore();
    if(left)stack(c,left,n);
    if(right)stack(c,right,m);
    return layer;
  }
  function layBase(c,b){
    c.drawImage(b,-1.2,-.2,2.4,H+.4);
  }
  // In crease space the rolling edge is vertical. Reflecting x places
  // the actual verso on the back, without ever mirroring the printing.
  function curl(c,front,back,t,corner,side,unit,solo) {
    const rise=Math.sin(Math.PI*t), angle=corner*.178*rise*(1.27-.58*t);
    const k=Math.tan(angle);
    const distance=(1-t+k*H/2)*Math.cos(angle);
    const stretch=.23*rise;
    c.save();c.scale(side,1);c.rotate(angle);c.translate(distance,0);
    function map(face,reverse,paint) {
      c.save();
      if(reverse)c.scale(-1,1);
      c.translate(-distance,0);c.rotate(-angle);c.scale(reverse?-side:side,1);
      if(paint)paint(face);
      else stamp(c,face);
      c.restore();
    }
    // Shadow sweeping across the exposed part of the next page.
    const roll=c.getTransform();
    map(front,false,face=>{
    c.clip(face.shape);c.setTransform(roll);
    c.beginPath();c.rect(0,-2,2,4);c.clip();
    const shadow=c.createLinearGradient(0,0,.013+stretch,0);
    shadow.addColorStop(0,'rgba(0,7,23,'+(.17+.21*rise)+')');
    shadow.addColorStop(.23,'rgba(0,9,30,'+(.21*rise)+')');
    shadow.addColorStop(1,'rgba(0,12,29,0)');
    c.fillStyle=shadow;c.fillRect(0,-1,.35,3);
    });
    c.beginPath();c.rect(-3,-2,3.0006,4);c.clip();
    map(front,false);
    c.save();
    c.shadowBlur=unit*(.014+.05*rise);
    c.shadowColor='rgba(0,9,27,'+(.2+.23*rise)+')';
    c.shadowOffsetX=-side*unit*.024*rise;c.shadowOffsetY=unit*.028*rise;
    map(back,true,face=>{c.fillStyle='#fafafa';c.fill(face.shape)});
    c.restore();
    // Shading remains clipped to the folded paper, even at the corners.
    const creaseSpace=c.getTransform();
    map(back,true,face=>{
      c.clip(face.shape);
      if(solo){c.fillStyle='#f1f4fa';c.fill(face.shape);c.globalAlpha=.09;stamp(c,face);c.globalAlpha=1}
      else stamp(c,face);
      c.setTransform(creaseSpace);
      const a=rise*(solo ? .8 : 1);
      const g=c.createLinearGradient(-.36-.15*rise,0,0,0);
      g.addColorStop(0,'#00102400');g.addColorStop(.43,'rgba(4,15,28,'+(.1*a)+')');
      g.addColorStop(.78,'rgba(7,15,24,'+(.31*a)+')');
      g.addColorStop(.91,'rgba(198,210,226,'+(.18*a)+')');
      g.addColorStop(.977,'rgba(255,255,255,'+(.42*a)+')');
      g.addColorStop(1,'rgba(218,228,235,'+(.78*a)+')');
      c.fillStyle=g;c.fillRect(-1,-2,1,4);
    });
    c.restore();
  }
  return {H,leaf,base,layBase,stamp,curl};
})();
