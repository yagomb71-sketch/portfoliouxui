/* Cine: motion de comercial para as páginas de projeto (YE Studios).
   Marque os elementos com data-cine-* e inclua este arquivo com defer. */
(function(){
  var d=document,de=d.documentElement,W=window;
  var reduce=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=W.matchMedia&&matchMedia('(pointer:fine)').matches;
  var $$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};

  /* começa quando o preloader da página sai (body.ready) */
  function whenReady(cb){
    var done=false,go=function(){if(!done){done=true;cb()}};
    if(!d.getElementById('pl')||d.body.classList.contains('ready'))return setTimeout(go,60);
    new MutationObserver(function(){if(d.body.classList.contains('ready'))go()}).observe(d.body,{attributes:true,attributeFilter:['class']});
    setTimeout(go,3500);
  }

  /* rolagem suave (só mouse/trackpad) */
  function smooth(){
    if(reduce||!W.Lenis||!fine)return;
    var l=new Lenis({lerp:.1,anchors:{offset:-80},autoRaf:true});
    W.__lenis=l;
    new MutationObserver(function(){de.classList.contains('pl-lock')?l.stop():l.start()}).observe(de,{attributes:true,attributeFilter:['class']});
  }

  function bars(){
    $$('[data-cine-bars]').forEach(function(s){
      if(getComputedStyle(s).position==='static')s.style.position='relative';
      var b=d.createElement('div');b.className='cine-bars';b.setAttribute('aria-hidden','true');
      if(s.dataset.cineBars)b.style.setProperty('--cine-bar',s.dataset.cineBars);
      s.appendChild(b);
      s.__bars=b;
    });
  }
  function grain(){
    $$('[data-cine-grain]').forEach(function(s){
      if(getComputedStyle(s).position==='static')s.style.position='relative';
      if(getComputedStyle(s).overflow==='visible')s.style.overflow='hidden';
      var g=d.createElement('div');g.className='cine-grain';g.setAttribute('aria-hidden','true');
      if(s.dataset.cineGrain)g.style.setProperty('--grain',s.dataset.cineGrain);
      s.appendChild(g);
    });
  }

  /* partículas: poeira dourada / bokeh subindo devagar */
  function dust(){
    $$('[data-cine-dust]').forEach(function(host){
      if(reduce)return;
      if(getComputedStyle(host).position==='static')host.style.position='relative';
      var c=d.createElement('canvas');c.className='cine-dust';c.setAttribute('aria-hidden','true');
      host.insertBefore(c,host.firstChild&&host.dataset.cineDustTop!==undefined?null:host.children[1]||null);
      var col=(host.dataset.cineDust||'230,190,120').split(',').map(Number),n=+(host.dataset.cineDustN||46);
      var x=c.getContext('2d'),w,h,dpr=Math.min(1.5,W.devicePixelRatio||1),P=[],vis=true,raf;
      function size(){w=host.clientWidth;h=host.clientHeight;c.width=w*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
      function mk(y0){var z=Math.random();return{x:Math.random()*w,y:y0==null?Math.random()*h:h+10,z:z,r:.6+z*2.4,vy:.12+z*.45,vx:(Math.random()-.5)*.15,a:.15+z*.55,t:Math.random()*6.28}}
      size();for(var i=0;i<n;i++)P.push(mk());
      function f(){x.clearRect(0,0,w,h);
        for(var i=0;i<P.length;i++){var p=P[i];p.t+=.012;p.y-=p.vy;p.x+=p.vx+Math.sin(p.t)*.18;if(p.y<-10)P[i]=mk(1);
          var a=p.a*(.6+.4*Math.sin(p.t*1.7));
          if(p.z>.78){var g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);g.addColorStop(0,'rgba('+col+','+a*.55+')');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r*4,0,6.283);x.fill()}
          else{x.fillStyle='rgba('+col+','+a+')';x.beginPath();x.arc(p.x,p.y,p.r*.7,0,6.283);x.fill()}}
        raf=vis?requestAnimationFrame(f):0}
      new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(f)}).observe(host);
      W.addEventListener('resize',size);
    });
  }

  function tilt(){
    if(!fine||reduce)return;
    $$('[data-cine-tilt]').forEach(function(el){
      var max=+(el.dataset.cineTilt||7),zone=el.closest('section')||el,base=el.style.transform||'';
      zone.addEventListener('pointermove',function(e){var r=zone.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
        el.style.transform=base+' perspective(1100px) rotateY('+(px*max)+'deg) rotateX('+(-py*max)+'deg)'});
      zone.addEventListener('pointerleave',function(){el.style.transform=base});
    });
  }

  /* rolagem: parallax do hero + foto que abre até a borda */
  function scrollFx(){
    if(reduce)return;
    var par=$$('[data-cine-par]'),ex=$$('[data-cine-expand]');
    ex.forEach(function(e){e.classList.add('cine-expand')});
    if(!par.length&&!ex.length)return;
    var tick=false;
    function run(){tick=false;var vh=innerHeight;
      par.forEach(function(e){var r=e.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
        e.style.translate='0 '+(-r.top*(+e.dataset.cinePar||.25)).toFixed(1)+'px'});
      ex.forEach(function(e){var r=e.getBoundingClientRect(),p=Math.min(1,Math.max(0,(vh-r.top)/(vh*.9)));
        var m=+(e.dataset.cineExpand||6);e.style.setProperty('--ex',(m*(1-p)).toFixed(2)+'%');e.style.setProperty('--exr',(22*(1-p)).toFixed(1)+'px')});
    }
    W.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(run)}},{passive:true});run();
  }

  function wipes(){
    var els=$$('[data-cine-wipe]');if(!els.length)return;
    els.forEach(function(e){e.classList.add('cine-wipe')});
    if(reduce||!('IntersectionObserver' in W)){els.forEach(function(e){e.classList.add('in')});return}
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -12% 0px'});
    els.forEach(function(e){io.observe(e)});
  }

  function init(){
    $$('[data-cine-kb]').forEach(function(e){e.classList.add('cine-kb');if(e.dataset.cineKb)e.style.setProperty('--kb-o',e.dataset.cineKb)});
    $$('[data-cine-sweep]').forEach(function(e){e.classList.add('cine-sweep');if(getComputedStyle(e).position==='static')e.style.position='relative'});
    $$('[data-cine-tilt]').forEach(function(e){e.classList.add('cine-tilt')});
    bars();grain();wipes();
    whenReady(function(){
      de.classList.add('cine-on');
      $$('.cine-bars').forEach(function(b){setTimeout(function(){b.classList.add('cine-bars-done')},1700)});
      dust();tilt();scrollFx();
    });
    smooth();
  }
  if(d.getElementById('root'))W.addEventListener('load',function(){setTimeout(init,120)});
  else d.readyState==='loading'?d.addEventListener('DOMContentLoaded',init):init();
})();
