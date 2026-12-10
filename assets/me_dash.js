/* Mechanics dashboard engine: renders window.ME_DASH[key] into #me-dash */
(function(){
var G=9.8;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;}
function f(v,n){n=(n===undefined)?2:n;if(!isFinite(v))return '-';var s=v.toFixed(n);return s.replace(/\.?0+$/,'')||'0';}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
/* mh: content authored in this repo, markup allowed (entities, <sub>, <sup>) */
function mh(s){return String(s);}

function build(key){
  var D=window.ME_DASH&&window.ME_DASH[key]; if(!D) return;
  var host=document.getElementById('me-dash'); if(!host) return;
  host.innerHTML='';
  var head=el('div','md-head');
  head.appendChild(el('div','', '<h2>Dashboard <span class="md-code">'+esc(D.code)+'</span></h2><p class="md-sub">'+mh(D.lead)+'</p>'));
  host.appendChild(head);
  var chips=el('div','md-chips');
  chips.setAttribute('role','tablist');
  host.appendChild(chips);
  var wrap=el('div','md-panels');
  host.appendChild(wrap);
  D.concepts.forEach(function(c,i){
    var b=el('button','',(i+1)+'. '+mh(c.name));
    b.type='button'; b.setAttribute('role','tab'); b.setAttribute('aria-selected',i===0?'true':'false');
    b.onclick=function(){
      [].forEach.call(chips.children,function(x){x.setAttribute('aria-selected','false');});
      b.setAttribute('aria-selected','true');
      [].forEach.call(wrap.children,function(p){p.classList.remove('on');});
      panel.classList.add('on');
      requestAnimationFrame(function(){
        [].forEach.call(panel.querySelectorAll('canvas'),function(cv){ paintLab(cv,true); });
      });
      var top=host.getBoundingClientRect().top+window.pageYOffset-8;
      window.scrollTo(0,Math.max(0,top));
    };
    chips.appendChild(b);
    var panel=el('section','md-panel'+(i===0?' on':''));
    panel.appendChild(conceptCard(c));
    if(c.lab) panel.appendChild(labCard(c.lab,i));
    if(c.quiz&&c.quiz.length) panel.appendChild(quizCard(c.quiz));
    wrap.appendChild(panel);
  });
  if(D.cheat) host.appendChild(cheatCard(D.cheat));
  startLabs(host);
}

function conceptCard(c){
  var card=el('div','md-card');
  card.appendChild(el('h3','',mh(c.name)));
  (c.quote||[]).forEach(function(q){
    var d=el('div','md-quote','<p>'+esc(q.t)+'</p>'+(q.src?'<span class="md-src">'+esc(q.src)+'</span>':''));
    card.appendChild(d);
  });
  if(c.formula) card.appendChild(el('div','md-formula',c.formula));
  if((c.clar||[]).length){
    var body=(c.clar||[]).map(function(t){return '<p>'+t+'</p>';}).join('');
    card.appendChild(el('div','md-card md-clar','<span class="md-tag">Clarification added</span>'+body));
  }
  return card;
}

function labCard(L,idx){
  var p=L.id+(idx===undefined?'':'-'+idx);
  var card=el('div','md-card md-lab');
  card.appendChild(el('h3','','Interactive lab'));
  if(L.intro) card.appendChild(el('p','',mh(L.intro)));
  var cv=el('canvas'); cv.width=520; cv.height=300; cv.id='cv-'+p; cv.dataset.lab=L.id; cv.dataset.prefix=p; cv.setAttribute('aria-label',L.alt||'interactive graph');
  if(L.mode) cv.dataset.mode=L.mode;
  card.appendChild(cv);
  var ctl=el('div','md-ctl'); card.appendChild(ctl);
  (L.sliders||[]).forEach(function(s){
    var row=el('div','md-row');
    row.innerHTML='<label for="'+p+'-'+s.k+'">'+esc(s.label)+'</label><span class="md-out" id="out-'+p+'-'+s.k+'">'+s.value+(s.unit||'')+'</span>';
    ctl.appendChild(row);
    var inp=el('input'); inp.type='range'; inp.id=p+'-'+s.k; inp.min=s.min; inp.max=s.max; inp.step=s.step||1; inp.value=s.value;
    inp.style.width='100%';
    ctl.appendChild(inp);
  });
  if(L.toggle){
    var row=el('div','md-row');
    row.innerHTML='<label for="'+p+'-t">'+esc(L.toggle.label)+'</label><span class="md-out" id="out-'+p+'-t"></span>';
    ctl.appendChild(row);
    var t=el('input'); t.type='range'; t.id=p+'-t'; t.min=0; t.max=L.toggle.max; t.step=1; t.value=0; t.style.width='100%';
    ctl.appendChild(t);
  }
  var rd=el('div','md-rd'); rd.id='rd-'+p; card.appendChild(rd);
  return card;
}

function quizCard(items){
  var card=el('div','md-card');
  card.appendChild(el('h3','','Practice'));
  items.forEach(function(q,qi){
    var box=el('div','md-q');
    box.appendChild(el('p','',mh(q.q)));
    q.o.forEach(function(opt,oi){
      var b=el('button','md-o',mh(opt)); b.type='button';
      b.onclick=function(){
        if(box.classList.contains('done'))return;
        box.classList.add('done');
        [].forEach.call(box.querySelectorAll('.md-o'),function(x,xi){
          if(xi===q.a)x.classList.add('right'); else if(xi===oi)x.classList.add('wrong');
        });
        var ex=box.querySelector('.md-ex'); if(ex) ex.innerHTML='<b>Why:</b> '+mh(q.e);
      };
      box.appendChild(b);
    });
    var s=el('button','md-show','Show answer'); s.type='button';
    s.onclick=function(){ box.classList.add('done');
      [].forEach.call(box.querySelectorAll('.md-o'),function(x,xi){ if(xi===q.a)x.classList.add('right'); });
      var ex=box.querySelector('.md-ex'); if(ex) ex.innerHTML='<b>Why:</b> '+mh(q.e); };
    box.appendChild(s);
    box.appendChild(el('div','md-ex'));
    card.appendChild(box);
  });
  return card;
}

function cheatCard(list){
  var card=el('div','md-card');
  card.appendChild(el('h3','','Cheat sheet'));
  var rd=el('div','md-rd');
  list.forEach(function(r){ rd.appendChild(el('div','','<span>'+mh(r[0])+'</span><b>'+mh(r[1])+'</b>')); });
  card.appendChild(rd);
  return card;
}

/* ---------- labs ---------- */
var LABS={};
/* Paint one lab canvas. The backing store follows the element's real width, and
   a canvas with no layout yet keeps a usable default so the first paint is never blank. */
function paintLab(cv,force){
  if(!cv) return;
  var fn=LABS[cv.dataset.lab]; if(!fn) return;
  var w=Math.round(cv.clientWidth||0);
  if(w>0){
    var h=Math.round(w*0.58);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    else if(!force) return;               /* nothing changed: leave the pixels alone */
  } else if(!cv.width||!cv.height){
    cv.width=520; cv.height=300;          /* sane default before layout gives a size */
  }
  fn(cv, cv.dataset.prefix||'');
}
function allLabs(host){
  return [].slice.call((host||document).querySelectorAll('#me-dash canvas'));
}
function startLabs(host){
  (window.ME_DASH_LABS||[]).forEach(function(fn){});
  allLabs(host).forEach(function(cv){
    paintLab(cv,true);
    if(window.ResizeObserver&&!cv.__ro){
      try{ cv.__ro=new ResizeObserver(function(){ paintLab(cv,true); }); cv.__ro.observe(cv); }catch(err){}
    }
  });
}
function num(id){var e=document.getElementById(id);return e?+e.value:0;}
function out(id,v){var e=document.getElementById(id);if(e)e.textContent=v;}
function rows(id,list){
  var e=document.getElementById('rd-'+id); if(!e)return;
  e.innerHTML=list.map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';}).join('');
}
function axes(x,W,H,pad){
  x.clearRect(0,0,W,H); x.fillStyle='#160f03'; x.fillRect(0,0,W,H);
  x.strokeStyle='#f59e0b55'; x.lineWidth=1;
  for(var i=0;i<=4;i++){ var y=pad+(H-2*pad)*i/4; x.beginPath();x.moveTo(pad,y);x.lineTo(W-pad,y);x.stroke(); }
  for(var j=0;j<=4;j++){ var xx=pad+(W-2*pad)*j/4; x.beginPath();x.moveTo(xx,pad);x.lineTo(xx,H-pad);x.stroke(); }
  x.strokeStyle='#fbbf24'; x.lineWidth=2;
  x.beginPath();x.moveTo(pad,pad);x.lineTo(pad,H-pad);x.lineTo(W-pad,H-pad);x.stroke();
}
function txt(x,s,px,py,col,size){ x.fillStyle=col||'#f6e7cd'; x.font='700 '+(size||15)+'px "Segoe UI",Arial,sans-serif'; x.fillText(s,px,py); }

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
    x.fillStyle='#fbbf2422'; x.beginPath();
    x.moveTo(pad,Y(u)); x.lineTo(W-pad,Y(v)); x.lineTo(W-pad,Y(0)); x.lineTo(pad,Y(0)); x.closePath(); x.fill();
    x.strokeStyle='#fbbf24'; x.lineWidth=3; x.beginPath(); x.moveTo(pad,Y(u)); x.lineTo(W-pad,Y(v)); x.stroke();
    txt(x,'t (s)',W-pad-30,H-pad+18); txt(x,'v (m/s)',pad-30,pad+4);
    out('out-'+p+'-u',u+' m/s'); out('out-'+p+'-a',a+' m/s²'); out('out-'+p+'-t',t+' s');
    rows(p,[['final velocity, v = u + at',f(v,2)+' m/s'],
                  ['displacement, s = ut + &frac12;at<sup>2</sup>',f(s,2)+' m'],
                  ['check with v<sup>2</sup> = u<sup>2</sup> + 2as',f(Math.sqrt(Math.max(u*u+2*a*s,0)),2)+' m/s'],
                  ['average velocity, &frac12;(u + v)',f((u+v)/2,2)+' m/s']]);
  }
  [p+'-u',p+'-a',p+'-t'].forEach(function(id){ var e=document.getElementById(id); if(e) e.oninput=draw; });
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
    x.clearRect(0,0,W,H); x.fillStyle='#160f03'; x.fillRect(0,0,W,H);
    /* ground */
    x.strokeStyle='#f59e0b88'; x.lineWidth=2; x.beginPath(); x.moveTo(pad,H-pad); x.lineTo(W-pad,H-pad); x.stroke();
    /* guide line of the fall */
    var gx=Math.round(W*0.5);
    x.strokeStyle='#f59e0b44'; x.setLineDash([5,6]); x.lineWidth=1;
    x.beginPath(); x.moveTo(gx,Y(top)); x.lineTo(gx,H-pad); x.stroke(); x.setLineDash([]);
    /* the object at its starting height, and the top of its flight */
    x.fillStyle='#fbbf24'; x.beginPath(); x.arc(gx,Y(h),8,0,6.2832); x.fill();
    if(u>0){ x.strokeStyle='#fbbf2488'; x.lineWidth=1.5; x.beginPath(); x.moveTo(gx-14,Y(top)); x.lineTo(gx+14,Y(top)); x.stroke();
             txt(x,'highest point '+f(top,1)+' m',gx+20,Y(top)+5,'#c9b48f',13); }
    /* gravity arrow, always pointing down */
    var ax=Math.round(W*0.78), y0=Y(top*0.98), y1=Y(top*0.55);
    x.strokeStyle='#fbbf24'; x.lineWidth=3; x.beginPath(); x.moveTo(ax,y0); x.lineTo(ax,y1); x.stroke();
    x.beginPath(); x.moveTo(ax-8,y1-11); x.lineTo(ax,y1); x.lineTo(ax+8,y1-11); x.stroke();
    txt(x,'g = 9.8 m/s\u00b2',ax-30,y1+22,'#fbbf24',14);
    txt(x,'ground',W-pad-56,H-pad+18,'#c9b48f',13);
    txt(x,'start height '+h+' m',pad+2,Y(h)-14,'#f6e7cd',13);
    out('out-'+p+'-h',h+' m'); out('out-'+p+'-u',u+' m/s');
    out('out-'+p+'-t', upPos?'up positive':'down positive');
    rows(p,[['acceleration', (upPos?'-':'+')+'9.8 m/s\u00b2 ('+(upPos?'up':'down')+' positive)'],
                     ['time to reach the ground',f(tFall,2)+' s'],
                     ['impact velocity, with its sign',(upPos?'-':'+')+f(vImpact,2)+' m/s'],
                     ['highest point above the ground',f(top,2)+' m'],
                     ['acceleration on the way up', (upPos?'-':'+')+'9.8 m/s\u00b2, unchanged']]);
  }
  [p+'-h',p+'-u',p+'-t'].forEach(function(id){ var e=document.getElementById(id); if(e) e.oninput=draw; });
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
      x.strokeStyle='#fbbf24'; x.lineWidth=3; x.beginPath();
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
      x.fillStyle='#fbbf2430'; x.beginPath();
      x.moveTo(pad,H-pad); x.lineTo(pad,y0); x.lineTo(pad+(W-2*pad)*(t2/tMax),y1); x.lineTo(pad+(W-2*pad)*(t2/tMax),H-pad);
      x.closePath(); x.fill();
      x.strokeStyle='#fbbf24'; x.lineWidth=3; x.beginPath();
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
    var e=document.getElementById(id); if(e) e.oninput=draw;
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
    x.clearRect(0,0,W,H); x.fillStyle='#160f03'; x.fillRect(0,0,W,H);
    var mid=H/2;
    x.strokeStyle='#f59e0b55'; x.lineWidth=1; x.beginPath(); x.moveTo(20,mid); x.lineTo(W-20,mid); x.stroke();
    function arrow(y,v,col,label){
      var len=Math.min(180,Math.abs(v)*4), dir=v>=0?1:-1, x0=W/2;
      x.strokeStyle=col; x.lineWidth=4; x.beginPath(); x.moveTo(x0,y); x.lineTo(x0+dir*len,y); x.stroke();
      x.beginPath(); x.moveTo(x0+dir*len,y); x.lineTo(x0+dir*(len-12),y-8); x.lineTo(x0+dir*(len-12),y+8); x.closePath(); x.fillStyle=col; x.fill();
      txt(x,label,x0+dir*(len+8)-(dir<0?60:0),y+5,col,14);
    }
    arrow(mid-56, vA, '#fbbf24', 'A '+vA+' m/s');
    arrow(mid+56, same?vB:-vB, '#fde68a', 'B '+vB+' m/s');
    var rel = same ? vA-vB : vA+vB;
    txt(x,'east is positive',24,24,'#c9b48f',13);
    txt(x, same?'same direction':'opposite directions', W-150, 24, '#c9b48f',13);
    out('out-'+p+'-vA',vA+' m/s'); out('out-'+p+'-vB',vB+' m/s'); out('out-'+p+'-t',same?'same direction':'opposite');
    var dirAB = rel>0?'east':(rel<0?'west':'');
    rows(p,[['velocity of A relative to B', Math.abs(rel)<0.05?'zero':f(Math.abs(rel),1)+' m/s '+dirAB],
                   ['velocity of B relative to A', Math.abs(rel)<0.05?'zero':f(Math.abs(rel),1)+' m/s '+(rel>0?'west':'east')],
                   ['rule',same?'subtract the velocities, with signs':'add the velocities, with signs']]);
  }
  [p+'-vA',p+'-vB',p+'-t'].forEach(function(id){var e=document.getElementById(id); if(e) e.oninput=draw;});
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
    x.clearRect(0,0,W,H); x.fillStyle='#160f03'; x.fillRect(0,0,W,H);
    var ox=Math.round(W*0.18), oy=Math.round(H*0.78);
    var span=Math.max(A,B,R,1);
    var u=Math.min((W*0.76)/span,(H*0.66)/span);
    function P(px,py){ return [ox+px*u, oy-py*u]; }
    /* grid */
    x.strokeStyle='#f59e0b33'; x.lineWidth=1;
    for(var i=0;i<=4;i++){ var yy=oy-(H*0.66)*i/4; x.beginPath(); x.moveTo(ox,yy); x.lineTo(W-14,yy); x.stroke(); }
    x.strokeStyle='#f59e0b66'; x.beginPath(); x.moveTo(ox,14); x.lineTo(ox,oy); x.moveTo(ox,oy); x.lineTo(W-14,oy); x.stroke();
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
    x.strokeStyle='#f59e0b44'; x.setLineDash([5,5]); x.lineWidth=1.5;
    x.beginPath(); x.moveTo(pA[0],pA[1]); x.lineTo(pR[0],pR[1]); x.moveTo(pB[0],pB[1]); x.lineTo(pR[0],pR[1]); x.stroke(); x.setLineDash([]);
    vec(ax,ay,'#fbbf24',4); vec(bx,by,'#fde68a',4); vec(rx,ry,'#f97316',4);
    txt(x,'A',pA[0]+6,pA[1]-6,'#fbbf24',14); txt(x,'B',pB[0]+6,pB[1]-6,'#fde68a',14);
    txt(x,'R',pR[0]+6,pR[1]-6,'#f97316',14);
    txt(x,'x',W-22,oy+16,'#c9b48f',13); txt(x,'y',ox-16,20,'#c9b48f',13);
    out('out-'+p+'-A',A+' m'); out('out-'+p+'-aA',aA+' deg'); out('out-'+p+'-B',B+' m'); out('out-'+p+'-aB',aB+' deg');
    rows(p,[['components of A',f(ax,1)+', '+f(ay,1)],
                      ['components of B',f(bx,1)+', '+f(by,1)],
                      ['resultant components',f(rx,1)+', '+f(ry,1)],
                      ['magnitude of the resultant',f(R,2)+' m'],
                      ['angle of the resultant',f((Math.atan2(ry,rx)*180/Math.PI+360)%360,1)+' deg'],
                      ['check with the cosine rule',f(Math.sqrt(A*A+B*B+2*A*B*Math.cos(rA-rB)),2)+' m']]);
  }
  [p+'-A',p+'-aA',p+'-B',p+'-aB'].forEach(function(id){ var e=document.getElementById(id); if(e) e.oninput=draw; });
  draw();
};

/* 2-D vector components */
LABS['vec2d']=function(cv,p){
  var x=cv.getContext('2d');
  function draw(){
    var W=cv.width,H=cv.height;
    var mag=num(p+'-m'), ang=num(p+'-a');
    x.clearRect(0,0,W,H); x.fillStyle='#160f03'; x.fillRect(0,0,W,H);
    var ox=60, oy=H-40, u=Math.min((W-100)/Math.max(mag,1),(H-80)/Math.max(mag,1));
    x.strokeStyle='#f59e0b55'; x.lineWidth=1;
    for(var i=0;i<=4;i++){ x.beginPath(); x.moveTo(ox+ (W-100)*i/4, 20); x.lineTo(ox+(W-100)*i/4, oy); x.stroke(); }
    for(var j=0;j<=4;j++){ x.beginPath(); x.moveTo(ox, oy-(H-60)*j/4); x.lineTo(W-20, oy-(H-60)*j/4); x.stroke(); }
    var rad=ang*Math.PI/180, cx=ox+mag*Math.cos(rad)*u, cy=oy-mag*Math.sin(rad)*u;
    x.strokeStyle='#f59e0b66'; x.setLineDash([5,5]); x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx,oy); x.moveTo(cx,cy); x.lineTo(ox,cy); x.stroke(); x.setLineDash([]);
    x.strokeStyle='#fbbf24'; x.lineWidth=4; x.beginPath(); x.moveTo(ox,oy); x.lineTo(cx,cy); x.stroke();
    x.fillStyle='#fbbf24'; x.beginPath(); x.arc(cx,cy,6,0,Math.PI*2); x.fill();
    txt(x,'x component',(ox+cx)/2-30,oy+18,'#c9b48f',13);
    txt(x,'y',cx+8,(oy+cy)/2,'#c9b48f',13);
    out('out-'+p+'-m',mag+' m'); out('out-'+p+'-a',ang+' deg');
    var vx=mag*Math.cos(rad), vy=mag*Math.sin(rad);
    rows(p,[['x component, R cos theta',f(vx,2)],
                  ['y component, R sin theta',f(vy,2)],
                  ['magnitude check',f(Math.hypot(vx,vy),2)],
                  ['angle check',f(Math.atan2(vy,vx)*180/Math.PI,1)+' deg']]);
  }
  [p+'-m',p+'-a'].forEach(function(id){var e=document.getElementById(id); if(e) e.oninput=draw;});
  draw();
};

window.ME_DASH_BUILD=build;
var _rt=0;
function repaintAll(){ allLabs().forEach(function(cv){ paintLab(cv,true); }); }
window.addEventListener('resize',function(){ clearTimeout(_rt); _rt=setTimeout(repaintAll,200); });
window.addEventListener('load',function(){ setTimeout(repaintAll,60); });
document.addEventListener('visibilitychange',function(){ if(!document.hidden) setTimeout(repaintAll,60); });
document.addEventListener('DOMContentLoaded',function(){
  var host=document.getElementById('me-dash');
  if(host) build(host.dataset.lo||'me1');
});
})();
