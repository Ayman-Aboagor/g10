(function(){
  var V = {
    lo1:{code:"MA.1.01",name:"Right-Triangle Trigonometry",intro:{id:"qpf29AIZCAU",t:"LO1 Intro: Right-Triangle Trigonometry"},concepts:[{id:"efY2_4DIOmk",t:"LO1 Concept 1: The Six Trigonometric Ratios"},{id:"V6497dBmMQg",t:"LO1 Concept 2: Directed and Co-terminal Angles"},{id:"a_mCNl8c5XA",t:"LO1 Concept 3: The Unit Circle"},{id:"HmQaVuZuSm4",t:"LO1 Concept 4: Related Angles"},{id:"I86jfWwPNSY",t:"LO1 Concept 5: The Sine Law and Cosine Law"},{id:"_HY-IUg0f3k",t:"LO1 Concept 6: Angles of Elevation and Depression"},{id:"CuegSm9RUt8",t:"LO1 Concept 7: Inverses of the Trigonometric Functions"}]},
    lo2:{code:"MA.1.02",name:"Statistics",intro:{id:"xuIL6OMznXo",t:"LO2 Intro: Statistics"},concepts:[{id:"DmBGBKFeNHM",t:"LO2 Concept 1: What Statistics Describes"},{id:"6Vacf6R6rI8",t:"LO2 Concept 2: Mean, Median and Mode"},{id:"qI-36y_a-lc",t:"LO2 Concept 3: Range and Standard Deviation"},{id:"7fJ9bW6OPcg",t:"LO2 Concept 4: Tables, Stem-and-Leaf and Histograms"},{id:"fVFWVb7twPM",t:"LO2 Concept 5: Quartiles, IQR and Box Plots"},{id:"wJmA0Z8Gzlg",t:"LO2 Concept 6: Shapes of Distributions"},{id:"BPmipp43LSw",t:"LO2 Concept 7: Scatter Plots, Correlation and Line of Best Fit"}]},
    lo3:{code:"MA.1.03",name:"2-D and 3-D Objects",intro:{id:"lx1Aeo4AG0c",t:"LO3 Intro: 2-D and 3-D Objects"},concepts:[{id:"iaSCozLhONw",t:"LO3 Concept 1: Solids and Polyhedra"},{id:"jv44wGIPP_8",t:"LO3 Concept 2: Prisms and Pyramids"},{id:"0lU0VHpZTYw",t:"LO3 Concept 3: Cylinders, Cones and Spheres"},{id:"F16TXdTy2o0",t:"LO3 Concept 4: Solids of Revolution"},{id:"aAzwakRnocA",t:"LO3 Concept 5: Nets"},{id:"W2iN3kdyXs4",t:"LO3 Concept 6: Cross Sections"},{id:"Ldr6ch-sPB8",t:"LO3 Concept 7: Views"}]},
    lo4:{code:"MA.1.04",name:"Similarity and Scaling",intro:{id:"EvleJB0_cew",t:"LO4 Intro: Similarity and Scaling"},concepts:[{id:"usden6imQhE",t:"LO4 Concept 1: Similar Polygons and the Scale Factor"},{id:"1pYWALVn1xQ",t:"LO4 Concept 2: Reduction and Magnification"},{id:"wwTKZu1th-0",t:"LO4 Concept 3: Similar Triangles: AA, SSS, SAS"},{id:"lIzF2yzspSU",t:"LO4 Concept 4: Parallel Lines and Proportional Parts"},{id:"vVI0N-DSzwo",t:"LO4 Concept 5: The Angle Bisector Theorem"},{id:"sxCZBW96aN8",t:"LO4 Concept 6: Areas of Similar Figures"},{id:"iQstIf9paS4",t:"LO4 Concept 7: Volumes of Similar Solids"}]},
    lo5:{code:"MA.1.05",name:"Volume",intro:{id:"s7QAp6n4InE",t:"LO5 Intro: Volume"},concepts:[{id:"GcMJva2EAnM",t:"LO5 Concept 1: Area, the Base of Every Volume"},{id:"09mTrd_TFmM",t:"LO5 Concept 2: Prisms and Cylinders"},{id:"b2uwWr3FEbM",t:"LO5 Concept 3: Pyramids and Cones"},{id:"3pREJIeUh_0",t:"LO5 Concept 4: The Sphere"},{id:"PS0h7dDyHMI",t:"LO5 Concept 5: Frustums and Solids of Revolution"},{id:"rE109LgTEHk",t:"LO5 Concept 6: Composite Solids"}]},
    lo6:{code:"MA.1.06",name:"Linear, Piecewise and Step Functions",intro:{id:"VfKdScf7o0M",t:"LO6 Intro: Functions"},concepts:[{id:"sntLhiXgirU",t:"LO6 Concept 1: Linear functions"},{id:"ezHk2bFZ6LI",t:"LO6 Concept 2: Translating a linear function"},{id:"QbGX7zx0qEg",t:"LO6 Concept 3: Direct and inverse variation"},{id:"otvAcXzYGdI",t:"LO6 Concept 4: Absolute value functions"},{id:"yH5amQElquI",t:"LO6 Concept 5: Piecewise functions"},{id:"dXhrRjtGP3k",t:"LO6 Concept 6: Step functions"},{id:"gGa8PkHivYA",t:"LO6 Concept 7: Composition and inverse of functions"},{id:"OMV7wbFV9Dk",t:"LO6 Concept 8: Modelling data with a line"}]}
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
    lo.concepts.forEach(function(c,i){ html+=card(c.id,c.t,'Concept video'); });
    if(!html){ host.querySelector('.g10v-sub').textContent='Videos for this LO are being uploaded. The dashboard below is ready.'; }
    grid.innerHTML=html;
  });
})();
