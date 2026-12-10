/* ===== dashboard engine: nav, sub-tabs, arena, test bank, mastery ===== */
(function(){
var KEY='g10trig.ma101.v1';
var panels=[].slice.call(document.querySelectorAll('section.panel'));
var nav=document.getElementById('nav');
var side=document.getElementById('side');
var burger=document.getElementById('burger');
var store={};
try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){store={};}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}}

/* ---- navigation ---- */
var groups=[],byGroup={};
panels.forEach(function(p){var g=p.dataset.group||'More';if(byGroup[g]===undefined){byGroup[g]=[];groups.push(g);}byGroup[g].push(p);});
if(nav){
  groups.forEach(function(g){
    var h=document.createElement('h4');h.textContent=g;nav.appendChild(h);
    byGroup[g].forEach(function(p){
      var b=document.createElement('button');
      b.type='button';b.dataset.p=p.id;
      b.innerHTML='<i>'+(p.dataset.icon||'\u2022')+'</i><span>'+p.dataset.title+'</span><span class="tick">\u2713</span>';
      b.addEventListener('click',function(){show(p.id);closeSide();});
      nav.appendChild(b);
    });
  });
}
function closeSide(){if(side)side.classList.remove('open');}
if(burger){burger.addEventListener('click',function(){side.classList.toggle('open');});}
function show(id,noHash){
  var found=false;
  panels.forEach(function(p){var on=(p.id===id);p.classList.toggle('on',on);if(on)found=true;});
  if(!found)return;
  [].forEach.call(document.querySelectorAll('#nav button'),function(b){b.classList.toggle('on',b.dataset.p===id);});
  window.scrollTo(0,0);
  if(!noHash&&history.replaceState)history.replaceState(null,'','#'+id);
  if(window.LABINIT&&!window.__labsDone){window.__labsDone=true;window.LABINIT();}
}
window.show=show;
function setSub(id){
  [].forEach.call(document.querySelectorAll('.sub'),function(d){d.classList.toggle('on',d.id===id);});
  [].forEach.call(document.querySelectorAll('.pills button'),function(b){b.classList.toggle('on',b.dataset.sub===id);});
}
window.setSub=setSub;
document.addEventListener('click',function(e){
  var go=e.target.closest?e.target.closest('[data-go]'):null;
  if(go){show(go.dataset.go);if(go.dataset.sub)setSub(go.dataset.sub);closeSide();return;}
  var pill=e.target.closest?e.target.closest('.pills button'):null;
  if(pill){setSub(pill.dataset.sub);return;}
  var rev=e.target.closest?e.target.closest('.answer-reveal'):null;
  if(rev){reveal(rev);return;}
  var opt=e.target.closest?e.target.closest('.opts button'):null;
  if(opt){pick(opt);return;}
  var fl=e.target.closest?e.target.closest('.flash'):null;
  if(fl){fl.classList.toggle('flip');return;}
});

/* ---- mastery + progress ---- */
var masters=[].slice.call(document.querySelectorAll('[data-master]'));
function paint(){
  var done=0;
  masters.forEach(function(m){var on=!!store[m.dataset.master];m.checked=on;if(on)done++;
    var nb=document.querySelector('#nav button[data-p="p-'+m.dataset.master+'"]');if(nb)nb.classList.toggle('done',on);});
  var pc=masters.length?Math.round(done/masters.length*100):0;
  var pct=document.getElementById('pct'),pcs=document.getElementById('pcs'),arc=document.getElementById('arc');
  if(pct)pct.textContent=pc+'%';
  if(pcs)pcs.textContent=done+' of '+masters.length+' concepts mastered';
  if(arc){var c=2*Math.PI*22;arc.setAttribute('stroke-dasharray',(c*pc/100)+' '+c);}
}
masters.forEach(function(m){m.addEventListener('change',function(){store[m.dataset.master]=m.checked;save();paint();});});
paint();

/* ---- practice arena and test bank ---- */
var QUIZ=window.QUIZ||[];
var arena=document.getElementById('arena'),bank=document.getElementById('bank');
var scoreEl=document.getElementById('qscore');
var order=QUIZ.map(function(q,i){return i;});
var picked={},revealed={};
function card(i,idx){
  var q=QUIZ[i];
  var d=document.createElement('div');
  d.className='q';d.dataset.i=i;
  var opts=q.o.map(function(t,k){
    return '<button type="button" data-opt="'+k+'">'+String.fromCharCode(65+k)+'. '+t+'</button>';
  }).join('');
  d.innerHTML='<div class="qh"><span class="qn">Q'+(idx+1)+'</span><span class="pg">'+q.t+'</span></div>'+
    '<div class="qq">'+q.q+'</div><div class="opts">'+opts+'</div>'+
    '<button type="button" class="answer-reveal" aria-expanded="false">\ud83d\udc41 Show answer</button>'+
    '<div class="expl"><b>Explanation.</b> '+q.e+'</div>';
  return d;
}
function renderArena(){
  if(!arena)return;
  arena.innerHTML='';
  order.forEach(function(i,idx){arena.appendChild(card(i,idx));});
  Object.keys(picked).forEach(function(k){var c=arena.querySelector('.q[data-i="'+k+'"]');if(!c)return;var b=c.querySelector('.opts button[data-opt="'+picked[k]+'"]');if(b)b.classList.add('sel');});
  Object.keys(revealed).forEach(function(k){var c=arena.querySelector('.q[data-i="'+k+'"]');if(c&&revealed[k])markDone(c,+k);});
  tally();
}
/* ---- his past-exam test bank ---- */
var EXAM=window.EXAM||[];
function exCard(x,i){
  var d=document.createElement('div');d.className='qe';d.dataset.i=i;d.dataset.ans=x.a;
  var meta='<span class="lochip">'+x.lo+'</span>';
  var fig=x.f?'<div class="qfigwrap"><img alt="figure from the paper" src="'+x.f+'"></div>':'';
  var opts=x.o.map(function(t,k){return '<button type="button" class="eo" data-opt="'+k+'">'+String.fromCharCode(65+k)+'. '+t+'</button>';}).join('');
  var optsWrap=x.o.length?'<div class="eopts">'+opts+'</div>':'';
  var ansLabel=x.a>=0?'Answer '+String.fromCharCode(65+x.a)+'.':'Answer.';
  d.innerHTML='<div class="qh">'+meta+'</div>'+
    '<div class="qq">'+x.q+'</div>'+fig+optsWrap+
    '<button type="button" class="ex-reveal" aria-expanded="false">\ud83d\udc41 Show answer</button>'+
    '<div class="expl"><b>'+ansLabel+'</b> '+x.w+'</div>';
  d.querySelector('.ex-reveal').addEventListener('click',function(){
    var on=!d.classList.contains('done');
    d.classList.toggle('done',on);
    this.textContent=on?'\ud83d\ude48 Hide answer':'\ud83d\udc41 Show answer';
    this.setAttribute('aria-expanded',on?'true':'false');
    [].forEach.call(d.querySelectorAll('.eopts button'),function(b){
      b.classList.toggle('right',+b.dataset.opt===+d.dataset.ans);
      if(on){b.setAttribute('disabled','');}else{b.removeAttribute('disabled');b.classList.remove('right');}
    });
  });
  [].forEach.call(d.querySelectorAll('.eopts button'),function(b){
    b.addEventListener('click',function(){
      if(d.classList.contains('done'))return;
      [].forEach.call(d.querySelectorAll('.eopts button'),function(o){o.classList.remove('sel');});
      b.classList.add('sel');
    });
  });
  return d;
}
function renderExamBank(){
  if(!bank)return;
  bank.innerHTML='';
  EXAM.forEach(function(x,i){bank.appendChild(exCard(x,i));});
  var cnt=document.getElementById('tbcount');if(cnt)cnt.textContent=EXAM.length+' questions';
}
function renderBank(){
  if(!bank)return;
  bank.innerHTML='';
  QUIZ.forEach(function(q,i){bank.appendChild(card(i,i));});
  Object.keys(picked).forEach(function(k){var c=bank.querySelector('.q[data-i="'+k+'"]');if(!c)return;var b=c.querySelector('.opts button[data-opt="'+picked[k]+'"]');if(b)b.classList.add('sel');});
  Object.keys(revealed).forEach(function(k){var c=bank.querySelector('.q[data-i="'+k+'"]');if(c&&revealed[k])markDone(c,+k);});
  var cnt=document.getElementById('tbcount');if(cnt)cnt.textContent=QUIZ.length+' questions';
}
function pick(btn){
  var c=btn.closest('.q');if(!c)return;
  var i=c.dataset.i;
  if(revealed[i])return;
  [].forEach.call(c.querySelectorAll('.opts button'),function(b){b.classList.remove('sel');});
  btn.classList.add('sel');picked[i]=+btn.dataset.opt;
  [].forEach.call(document.querySelectorAll('.q[data-i="'+i+'"]'),function(x){[].forEach.call(x.querySelectorAll('.opts button'),function(b){b.classList.toggle('sel',b.dataset.opt===btn.dataset.opt);});});
  tally();
}
function markDone(c,i){
  var q=QUIZ[i];c.classList.add('done');
  var rv=c.querySelector('.answer-reveal');
  if(rv){rv.textContent='\ud83d\ude48 Hide answer';rv.setAttribute('aria-expanded','true');}
  [].forEach.call(c.querySelectorAll('.opts button'),function(b){
    var k=+b.dataset.opt;
    if(k===q.a)b.classList.add('right');
    else if(picked[i]===k)b.classList.add('wrong');
    b.setAttribute('disabled','');
  });
}
function reveal(btn){
  var c=btn.closest('.q');var i=c.dataset.i;
  if(c.classList.contains('done')){
    c.classList.remove('done');revealed[i]=false;
    btn.textContent='\ud83d\udc41 Show answer';btn.setAttribute('aria-expanded','false');
    [].forEach.call(c.querySelectorAll('.opts button'),function(b){b.classList.remove('right','wrong');b.removeAttribute('disabled');});
  }else{
    revealed[i]=true;markDone(c,+i);
  }
  tally();
}
function tally(){
  var answered=0,right=0;
  Object.keys(revealed).forEach(function(k){if(revealed[k]){answered++;if(picked[k]===QUIZ[k].a)right++;}});
  var pickedN=Object.keys(picked).length;
  if(scoreEl)scoreEl.textContent=right+' correct of '+QUIZ.length+(pickedN?' \u00b7 '+pickedN+' answered':'');
}
renderArena();renderExamBank();
var shuf=document.getElementById('ashuf');
if(shuf)shuf.addEventListener('click',function(){order=order.slice().sort(function(){return Math.random()-0.5;});renderArena();});
var rest=document.getElementById('arest');
if(rest)rest.addEventListener('click',function(){picked={};revealed={};renderArena();renderExamBank();});
var search=document.getElementById('tbsearch');
if(search)search.addEventListener('input',function(){
  var v=search.value.toLowerCase().trim(),n=0;
  [].forEach.call(bank.querySelectorAll('.qe'),function(c){
    var x=EXAM[+c.dataset.i];if(!x)return;
    var hay=(x.t+' '+x.q+' '+x.o.join(' ')+' '+x.p+' Q'+x.n).toLowerCase().replace(/<[^>]*>/g,' ');
    var ok=!v||hay.indexOf(v)>-1;c.style.display=ok?'':'none';if(ok)n++;
  });
  var cnt=document.getElementById('tbcount');if(cnt)cnt.textContent=n+' questions';
});

/* ---- deep link ---- */
var h=(location.hash||'').replace('#','');
if(h&&document.getElementById(h)){show(h,true);}else{var first=document.querySelector('section.panel.on')||panels[0];if(first)show(first.id,true);}
})();
