window.ME_LABS={};
(function(){
var G=9.8;
function f(v,n){n=(n===undefined)?2:n;if(!isFinite(v))return '-';var s=v.toFixed(n);return s.replace(/\.?0+$/,'')||'0';}
/* Mechanics lab drawings on the Math template.
   Ids in the page: canvas cv-<p>, sliders s-<p>-<k>, outputs o-<p>-<k>, readout ro-<p>. */
var LABS={};
function num(id){var e=document.getElementById('s-'+id);return e?+e.value:0;}
function out(id,v){var e=document.getElementById('o-'+String(id).replace(/^out-/,''));if(e)e.textContent=v;}
function rows(id,list){
  var e=document.getElementById('ro-'+id); if(!e)return;
  e.innerHTML=list.map(function(r){return '<div class="row"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';}).join('');
}
function axes(x,W,H,pad){
  x.clearRect(0,0,W,H); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
  x.strokeStyle='#E8CFA0'; x.lineWidth=1;
  for(var i=0;i<=4;i++){ var y=pad+(H-2*pad)*i/4; x.beginPath();x.moveTo(pad,y);x.lineTo(W-pad,y);x.stroke(); }
  for(var j=0;j<=4;j++){ var xx=pad+(W-2*pad)*j/4; x.beginPath();x.moveTo(xx,pad);x.lineTo(xx,H-pad);x.stroke(); }
  x.strokeStyle='#2A1B08'; x.lineWidth=2;
  x.beginPath();x.moveTo(pad,pad);x.lineTo(pad,H-pad);x.lineTo(W-pad,H-pad);x.stroke();
}
function txt(x,s,px,py,col,size){ x.fillStyle=col||'#2A1B00'; x.font='700 '+(size||15)+'px "Segoe UI",Arial,sans-serif'; x.fillText(s,px,py); }

/* suvat lab: constant acceleration, final velocity and displacement */
LABS['suvat']=function(cv,p){
  var x=cv.getContext('2d'),pad=34;
  function draw(){
    var W=cv.width,H=cv.height;
    var u=num(p+'-u'), a=num(p+'-a'), t=num(p+'-t');
    var v=u+a*t, s=u*t+0.5*a*t*t;
    var lo=Math.min(0,u,v), hi=Math.max(u,v,1); var span=(hi-lo)||1;
    axes(x,W,H,pad);
    function Y(val){ return H-pad-(H-2*pad)*((val-lo)/span); }
    x.fillStyle='rgba(228,87,46,.14)'; x.beginPath();
    x.moveTo(pad,Y(u)); x.lineTo(W-pad,Y(v)); x.lineTo(W-pad,Y(0)); x.lineTo(pad,Y(0)); x.closePath(); x.fill();
    x.strokeStyle='#2A1B08'; x.lineWidth=3; x.beginPath(); x.moveTo(pad,Y(u)); x.lineTo(W-pad,Y(v)); x.stroke();
    txt(x,'t (s)',W-pad-30,H-pad+18); txt(x,'v (m/s)',pad-30,pad+4);
    out('out-'+p+'-u',u+' m/s'); out('out-'+p+'-a',a+' m/s²'); out('out-'+p+'-t',t+' s');
    rows(p,[['final velocity, v = u + at',f(v,2)+' m/s'],
                  ['displacement, s = ut + &frac12;at<sup>2</sup>',f(s,2)+' m'],
                  ['check with v<sup>2</sup> = u<sup>2</sup> + 2as',f(Math.sqrt(Math.max(u*u+2*a*s,0)),2)+' m/s'],
                  ['average velocity, &frac12;(u + v)',f((u+v)/2,2)+' m/s']]);
  }
  [p+'-u',p+'-a',p+'-t'].forEach(function(id){ var e=document.getElementById('s-'+id); if(e) e.oninput=draw; });
  draw();
};

/* free fall lab: gravity fixed at 9.8 m/s² downward, the axis sets the signs */
LABS['freefall']=function(cv,p){
  var x=cv.getContext('2d'),pad=30,g=9.8;
  function draw(){
    var W=cv.width,H=cv.height;
    var h=num(p+'-h'), u=num(p+'-u'), upPos=num(p+'-t')===1;
    var tFall=(u+Math.sqrt(u*u+2*g*h))/g;
    var vImpact=g*tFall;
    var top=h+u*u/(2*g);
    var hMax=Math.max(top,h,1)*1.06;
    function Y(val){ return H-pad-(H-2*pad)*(val/hMax); }
    x.clearRect(0,0,W,H); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    /* ground */
    x.strokeStyle='#C9A96A'; x.lineWidth=2; x.beginPath(); x.moveTo(pad,H-pad); x.lineTo(W-pad,H-pad); x.stroke();
    /* guide line of the fall */
    var gx=Math.round(W*0.5);
    x.strokeStyle='#D9BC85'; x.setLineDash([5,6]); x.lineWidth=1;
    x.beginPath(); x.moveTo(gx,Y(top)); x.lineTo(gx,H-pad); x.stroke(); x.setLineDash([]);
    /* the object at its starting height, and the top of its flight */
    x.fillStyle='#2A1B08'; x.beginPath(); x.arc(gx,Y(h),8,0,6.2832); x.fill();
    if(u>0){ x.strokeStyle='#2A1B08'; x.lineWidth=1.5; x.beginPath(); x.moveTo(gx-14,Y(top)); x.lineTo(gx+14,Y(top)); x.stroke();
             txt(x,'highest point '+f(top,1)+' m',gx+20,Y(top)+5,'#7A4E00',13); }
    /* gravity arrow, always pointing down */
    var ax=Math.round(W*0.78), y0=Y(top*0.98), y1=Y(top*0.55);
    x.strokeStyle='#2A1B08'; x.lineWidth=3; x.beginPath(); x.moveTo(ax,y0); x.lineTo(ax,y1); x.stroke();
    x.beginPath(); x.moveTo(ax-8,y1-11); x.lineTo(ax,y1); x.lineTo(ax+8,y1-11); x.stroke();
    txt(x,'g = 9.8 m/s\u00b2',ax-30,y1+22,'#2A1B08',14);
    txt(x,'ground',W-pad-56,H-pad+18,'#7A4E00',13);
    txt(x,'start height '+h+' m',pad+2,Y(h)-14,'#2A1B00',13);
    out('out-'+p+'-h',h+' m'); out('out-'+p+'-u',u+' m/s');
    out('out-'+p+'-t', upPos?'up positive':'down positive');
    rows(p,[['acceleration', (upPos?'-':'+')+'9.8 m/s\u00b2 ('+(upPos?'up':'down')+' positive)'],
                     ['time to reach the ground',f(tFall,2)+' s'],
                     ['impact velocity, with its sign',(upPos?'-':'+')+f(vImpact,2)+' m/s'],
                     ['highest point above the ground',f(top,2)+' m'],
                     ['acceleration on the way up', (upPos?'-':'+')+'9.8 m/s\u00b2, unchanged']]);
  }
  [p+'-h',p+'-u',p+'-t'].forEach(function(id){ var e=document.getElementById('s-'+id); if(e) e.oninput=draw; });
  draw();
};

/* graph lab: x-t slope or v-t area */
LABS['graph']=function(cv,p){
  var x=cv.getContext('2d'),pad=34;
  function draw(){
    var W=cv.width,H=cv.height;
    var mode=cv.dataset.mode||'xt';
    var t2=num(p+'-t2'), v0=num(p+'-v0'), a=num(p+'-a');
    axes(x,W,H,pad);
    var tMax=Math.max(t2,1);
    if(mode==='xt'){
      var x2=num(p+'-x2'); var s=Math.max(x2,1)/tMax;
      var yMax=Math.max(x2,1)*1.15;
      x.strokeStyle='#2A1B08'; x.lineWidth=3; x.beginPath();
      x.moveTo(pad,H-pad); x.lineTo(pad+(W-2*pad)*(t2/tMax), H-pad-(H-2*pad)*(x2/yMax)); x.stroke();
      txt(x,'t (s)',W-pad-30,H-pad+18); txt(x,'x (m)',pad-26,pad+4);
      out('out-'+p+'-t2',t2+' s'); out('out-'+p+'-x2',x2+' m');
      rows(p,[['velocity, the slope',f(x2/t2,2)+' m/s'],
              ['position at t = '+f(t2/2,1)+' s',f((x2/t2)*(t2/2),1)+' m'],
              ['what the straight line means','constant velocity, no acceleration']]);
    } else {
      var vMax=Math.max(v0+a*t2,1)*1.15;
      var y0=H-pad-(H-2*pad)*(v0/vMax), y1=H-pad-(H-2*pad)*((v0+a*t2)/vMax);
      /* the displacement is this area, so draw it */
      x.fillStyle='rgba(228,87,46,.16)'; x.beginPath();
      x.moveTo(pad,H-pad); x.lineTo(pad,y0); x.lineTo(pad+(W-2*pad)*(t2/tMax),y1); x.lineTo(pad+(W-2*pad)*(t2/tMax),H-pad);
      x.closePath(); x.fill();
      x.strokeStyle='#2A1B08'; x.lineWidth=3; x.beginPath();
      x.moveTo(pad,y0); x.lineTo(pad+(W-2*pad)*(t2/tMax),y1); x.stroke();
      txt(x,'t (s)',W-pad-30,H-pad+18); txt(x,'v (m/s)',pad-30,pad+4);
      out('out-'+p+'-t2',t2+' s'); out('out-'+p+'-v0',v0+' m/s'); out('out-'+p+'-a',a+' m/s²');
      var vt=v0+a*t2, disp=0.5*(v0+vt)*t2;
      rows(p,[['final velocity',f(vt,2)+' m/s'],
              ['acceleration, the slope',f(a,2)+' m/s²'],
              ['displacement, the area',f(disp,2)+' m'],
              ['average velocity',f(disp/t2,2)+' m/s']]);
    }
  }
  [p+'-t2',p+'-x2',p+'-v0',p+'-a'].forEach(function(id){
    var e=document.getElementById('s-'+id); if(e) e.oninput=draw;
  });
  draw();
};

/* relative velocity in 1-D */
LABS['relvel']=function(cv,p){
  var x=cv.getContext('2d');
  function draw(){
    var W=cv.width,H=cv.height;
    var vA=num(p+'-vA'), vB=num(p+'-vB'), t=document.getElementById(p+'-t');
    var same=t?(+t.value===0):true;
    x.clearRect(0,0,W,H); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    var mid=H/2;
    x.strokeStyle='#E8CFA0'; x.lineWidth=1; x.beginPath(); x.moveTo(20,mid); x.lineTo(W-20,mid); x.stroke();
    function arrow(y,v,col,label){
      var len=Math.min(180,Math.abs(v)*4), dir=v>=0?1:-1, x0=W/2;
      x.strokeStyle=col; x.lineWidth=4; x.beginPath(); x.moveTo(x0,y); x.lineTo(x0+dir*len,y); x.stroke();
      x.beginPath(); x.moveTo(x0+dir*len,y); x.lineTo(x0+dir*(len-12),y-8); x.lineTo(x0+dir*(len-12),y+8); x.closePath(); x.fillStyle=col; x.fill();
      txt(x,label,x0+dir*(len+8)-(dir<0?60:0),y+5,col,14);
    }
    arrow(mid-56, vA, '#2A1B08', 'A '+vA+' m/s');
    arrow(mid+56, same?vB:-vB, '#F2A900', 'B '+vB+' m/s');
    var rel = same ? vA-vB : vA+vB;
    txt(x,'east is positive',24,24,'#7A4E00',13);
    txt(x, same?'same direction':'opposite directions', W-150, 24, '#7A4E00',13);
    out('out-'+p+'-vA',vA+' m/s'); out('out-'+p+'-vB',vB+' m/s'); out('out-'+p+'-t',same?'same direction':'opposite');
    var dirAB = rel>0?'east':(rel<0?'west':'');
    rows(p,[['velocity of A relative to B', Math.abs(rel)<0.05?'zero':f(Math.abs(rel),1)+' m/s '+dirAB],
                   ['velocity of B relative to A', Math.abs(rel)<0.05?'zero':f(Math.abs(rel),1)+' m/s '+(rel>0?'west':'east')],
                   ['rule',same?'subtract the velocities, with signs':'add the velocities, with signs']]);
  }
  [p+'-vA',p+'-vB',p+'-t'].forEach(function(id){var e=document.getElementById('s-'+id); if(e) e.oninput=draw;});
  draw();
};

/* free fall */
/* resultant of two vectors at an angle */
LABS['resultant']=function(cv,p){
  var x=cv.getContext('2d');
  function draw(){
    var W=cv.width,H=cv.height;
    var A=num(p+'-A'), aA=num(p+'-aA'), B=num(p+'-B'), aB=num(p+'-aB');
    var rA=aA*Math.PI/180, rB=aB*Math.PI/180;
    var ax=A*Math.cos(rA), ay=A*Math.sin(rA), bx=B*Math.cos(rB), by=B*Math.sin(rB);
    var rx=ax+bx, ry=ay+by, R=Math.hypot(rx,ry);
    x.clearRect(0,0,W,H); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    var ox=Math.round(W*0.18), oy=Math.round(H*0.78);
    var span=Math.max(A,B,R,1);
    var u=Math.min((W*0.76)/span,(H*0.66)/span);
    function P(px,py){ return [ox+px*u, oy-py*u]; }
    /* grid */
    x.strokeStyle='#E8CFA0'; x.lineWidth=1;
    for(var i=0;i<=4;i++){ var yy=oy-(H*0.66)*i/4; x.beginPath(); x.moveTo(ox,yy); x.lineTo(W-14,yy); x.stroke(); }
    x.strokeStyle='#D9BC85'; x.beginPath(); x.moveTo(ox,14); x.lineTo(ox,oy); x.moveTo(ox,oy); x.lineTo(W-14,oy); x.stroke();
    function vec(px,py,col,wid){
      var q=P(px,py);
      x.strokeStyle=col; x.lineWidth=wid||3; x.beginPath(); x.moveTo(ox,oy); x.lineTo(q[0],q[1]); x.stroke();
      var ang=Math.atan2(q[1]-oy,q[0]-ox);
      x.fillStyle=col; x.beginPath();
      x.moveTo(q[0],q[1]);
      x.lineTo(q[0]-11*Math.cos(ang-0.4),q[1]-11*Math.sin(ang-0.4));
      x.lineTo(q[0]-11*Math.cos(ang+0.4),q[1]-11*Math.sin(ang+0.4));
      x.closePath(); x.fill();
      return q;
    }
    /* parallelogram */
    var pB=P(bx,by), pR=P(rx,ry), pA=P(ax,ay);
    x.strokeStyle='#D9BC85'; x.setLineDash([5,5]); x.lineWidth=1.5;
    x.beginPath(); x.moveTo(pA[0],pA[1]); x.lineTo(pR[0],pR[1]); x.moveTo(pB[0],pB[1]); x.lineTo(pR[0],pR[1]); x.stroke(); x.setLineDash([]);
    vec(ax,ay,'#2A1B08',4); vec(bx,by,'#F2A900',4); vec(rx,ry,'#E4572E',4);
    txt(x,'A',pA[0]+6,pA[1]-6,'#2A1B08',14); txt(x,'B',pB[0]+6,pB[1]-6,'#F2A900',14);
    txt(x,'R',pR[0]+6,pR[1]-6,'#E4572E',14);
    txt(x,'x',W-22,oy+16,'#7A4E00',13); txt(x,'y',ox-16,20,'#7A4E00',13);
    out('out-'+p+'-A',A+' m'); out('out-'+p+'-aA',aA+' deg'); out('out-'+p+'-B',B+' m'); out('out-'+p+'-aB',aB+' deg');
    rows(p,[['components of A',f(ax,1)+', '+f(ay,1)],
                      ['components of B',f(bx,1)+', '+f(by,1)],
                      ['resultant components',f(rx,1)+', '+f(ry,1)],
                      ['magnitude of the resultant',f(R,2)+' m'],
                      ['angle of the resultant',f((Math.atan2(ry,rx)*180/Math.PI+360)%360,1)+' deg'],
                      ['check with the cosine rule',f(Math.sqrt(A*A+B*B+2*A*B*Math.cos(rA-rB)),2)+' m']]);
  }
  [p+'-A',p+'-aA',p+'-B',p+'-aB'].forEach(function(id){ var e=document.getElementById('s-'+id); if(e) e.oninput=draw; });
  draw();
};

/* 2-D vector components */
LABS['vec2d']=function(cv,p){
  var x=cv.getContext('2d');
  function draw(){
    var W=cv.width,H=cv.height;
    var mag=num(p+'-m'), ang=num(p+'-a');
    x.clearRect(0,0,W,H); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    var ox=60, oy=H-40, u=Math.min((W-100)/Math.max(mag,1),(H-80)/Math.max(mag,1));
    x.strokeStyle='#E8CFA0'; x.lineWidth=1;
    for(var i=0;i<=4;i++){ x.beginPath(); x.moveTo(ox+ (W-100)*i/4, 20); x.lineTo(ox+(W-100)*i/4, oy); x.stroke(); }
    for(var j=0;j<=4;j++){ x.beginPath(); x.moveTo(ox, oy-(H-60)*j/4); x.lineTo(W-20, oy-(H-60)*j/4); x.stroke(); }
    var rad=ang*Math.PI/180, cx=ox+mag*Math.cos(rad)*u, cy=oy-mag*Math.sin(rad)*u;
    x.strokeStyle='#D9BC85'; x.setLineDash([5,5]); x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx,oy); x.moveTo(cx,cy); x.lineTo(ox,cy); x.stroke(); x.setLineDash([]);
    x.strokeStyle='#2A1B08'; x.lineWidth=4; x.beginPath(); x.moveTo(ox,oy); x.lineTo(cx,cy); x.stroke();
    x.fillStyle='#2A1B08'; x.beginPath(); x.arc(cx,cy,6,0,Math.PI*2); x.fill();
    txt(x,'x component',(ox+cx)/2-30,oy+18,'#7A4E00',13);
    txt(x,'y',cx+8,(oy+cy)/2,'#7A4E00',13);
    out('out-'+p+'-m',mag+' m'); out('out-'+p+'-a',ang+' deg');
    var vx=mag*Math.cos(rad), vy=mag*Math.sin(rad);
    rows(p,[['x component, R cos theta',f(vx,2)],
                  ['y component, R sin theta',f(vy,2)],
                  ['magnitude check',f(Math.hypot(vx,vy),2)],
                  ['angle check',f(Math.atan2(vy,vx)*180/Math.PI,1)+' deg']]);
  }
  [p+'-m',p+'-a'].forEach(function(id){var e=document.getElementById('s-'+id); if(e) e.oninput=draw;});
  draw();
};


function paint(cv,force){
  if(!cv) return;
  var fn=LABS[cv.dataset.lab]; if(!fn) return;
  var w=Math.round(cv.clientWidth||0);
  if(w>0){
    var h=Math.round(w*0.58);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    else if(!force) return;
  } else if(!cv.width||!cv.height){ cv.width=520; cv.height=300; }
  fn(cv, cv.dataset.prefix||'');
}
function all(){ return [].slice.call(document.querySelectorAll('.labtop canvas')); }
function paintAll(){ all().forEach(function(cv){ paint(cv,true); }); }
document.addEventListener('DOMContentLoaded',function(){
  all().forEach(function(cv){
    paint(cv,true);
    if(window.ResizeObserver){ try{ new ResizeObserver(function(){ paint(cv,true); }).observe(cv); }catch(e){} }
  });
});
window.addEventListener('load',function(){ setTimeout(paintAll,60); });
var rt=0; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(paintAll,200); });
document.addEventListener('visibilitychange',function(){ if(!document.hidden) setTimeout(paintAll,60); });
window.ME_LABS_PAINT=paintAll;
})();
