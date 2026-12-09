(function(){
  var V = {
    lo1:{code:"MA.1.01",name:"Right-Triangle Trigonometry",intro:{id:"qpf29AIZCAU",t:"LO1 Intro: Right-Triangle Trigonometry"},concepts:[]},
    lo2:{code:"MA.1.02",name:"Statistics",intro:{id:"xuIL6OMznXo",t:"LO2 Intro: Statistics"},concepts:[]},
    lo3:{code:"MA.1.03",name:"2-D and 3-D Objects",intro:{id:"lx1Aeo4AG0c",t:"LO3 Intro: 2-D and 3-D Objects"},concepts:[]},
    lo4:{code:"MA.1.04",name:"Similarity and Scaling",intro:{id:"EvleJB0_cew",t:"LO4 Intro: Similarity and Scaling"},concepts:[]},
    lo5:{code:"MA.1.05",name:"Volume",intro:null,concepts:[]},
    lo6:{code:"MA.1.06",name:"Linear, Piecewise and Step Functions",intro:null,concepts:[]}
  };
  window.G10_VIDEOS = V;
  function card(id,title,label){
    return '<a class="g10v-card" href="https://youtu.be/'+id+'" target="_blank" rel="noopener">'+
      '<span class="g10v-play">&#9654;</span><span><b>'+title+'</b><small>'+label+'</small></span></a>';
  }
  document.addEventListener('DOMContentLoaded',function(){
    var host=document.getElementById('g10v'); if(!host) return;
    var lo=V[host.getAttribute('data-lo')]; if(!lo) return;
    var grid=host.querySelector('.g10v-grid');
    var html='';
    if(lo.intro){ html+=card(lo.intro.id,lo.intro.t,'Intro video &middot; start here'); }
    lo.concepts.forEach(function(c,i){ html+=card(c.id,c.t,'Concept '+(i+1)); });
    if(!html){ host.querySelector('.g10v-sub').textContent='Videos for this LO are being uploaded. The dashboard below is ready.'; }
    grid.innerHTML=html;
  });
})();
