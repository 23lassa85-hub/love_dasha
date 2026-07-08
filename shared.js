(function(){
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ============ Reveal on scroll ============ */
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:0.15});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ============ Cursor glow ============ */
  if(isFinePointer && !reduceMotion){
    var glow = document.getElementById('cursorGlow');
    if(glow){
      var gx=window.innerWidth/2, gy=window.innerHeight/2, tx=gx, ty=gy;
      window.addEventListener('mousemove', function(e){ tx = e.clientX; ty = e.clientY; });
      function glowLoop(){
        gx += (tx-gx)*0.12; gy += (ty-gy)*0.12;
        glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px) translate(-50%,-50%)';
        requestAnimationFrame(glowLoop);
      }
      requestAnimationFrame(glowLoop);
    }
  } else {
    var glowEl = document.getElementById('cursorGlow');
    if(glowEl) glowEl.style.display = 'none';
  }

  /* ============ 3D perspective starfield (shared across pages) ============ */
  var canvas = document.getElementById('sky-bg');
  if(canvas && canvas.getContext){
    var ctx = canvas.getContext('2d');
    var stars = [], W, H, DPR, cx, cy;
    var parX = 0, parY = 0, parTX = 0, parTY = 0, autoT = 0;

    if(isFinePointer && !reduceMotion){
      window.addEventListener('mousemove', function(e){
        parTX = (e.clientX / window.innerWidth - 0.5) * 2;
        parTY = (e.clientY / window.innerHeight - 0.5) * 2;
      });
    }

    function resize(){
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight; cx = W/2; cy = H/2;
      canvas.width = W*DPR; canvas.height = H*DPR;
      canvas.style.width = W+'px'; canvas.style.height = H+'px';
      ctx.setTransform(DPR,0,0,DPR,0,0);
      initStars();
    }
    function spawnStar(s, farAway){
      s.x = (Math.random()*2-1)*W; s.y = (Math.random()*2-1)*H;
      s.z = farAway ? W : Math.random()*W;
      s.speed = 0.35 + Math.random()*0.85;
      s.baseAlpha = Math.random()*0.5 + 0.35;
      s.phase = Math.random()*Math.PI*2;
      s.twinkle = Math.random()*0.02 + 0.006;
      s.core = Math.random() < 0.08;
    }
    function initStars(){
      var count = Math.floor((W*H)/9500);
      count = Math.max(70, Math.min(260, count));
      stars = [];
      for(var i=0;i<count;i++){ var s={}; spawnStar(s,false); stars.push(s); }
    }
    function draw(t){
      parX += (parTX-parX)*0.045; parY += (parTY-parY)*0.045;
      var driftX=0, driftY=0;
      if(!isFinePointer && !reduceMotion){
        autoT += 1;
        driftX = Math.sin(autoT*0.0016)*0.5;
        driftY = Math.cos(autoT*0.0012)*0.35;
      }
      var camX = (parX+driftX)*W*0.16, camY = (parY+driftY)*H*0.16;
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<stars.length;i++){
        var s = stars[i];
        if(!reduceMotion){ s.z -= s.speed; if(s.z <= 1){ spawnStar(s, true); continue; } }
        var depthFactor = 1 - s.z/W;
        var pz = Math.max(s.z, W*0.12);
        var sx = cx + ((s.x-camX)/pz)*cx;
        var sy = cy + ((s.y-camY)/pz)*cy;
        if(sx < -40 || sx > W+40 || sy < -40 || sy > H+40) continue;
        var r = reduceMotion ? (0.4+depthFactor*1.6) : (0.3+depthFactor*2.1);
        var tw = reduceMotion ? 0 : Math.sin(t*s.twinkle+s.phase)*0.22;
        var a = Math.max(0, Math.min(1, s.baseAlpha*(0.35+depthFactor*0.9)+tw));
        if(s.core && depthFactor>0.45){
          var glowR = r*4.2;
          var grad = ctx.createRadialGradient(sx,sy,0,sx,sy,glowR);
          grad.addColorStop(0,'rgba(232,183,93,'+(a*0.35)+')');
          grad.addColorStop(1,'rgba(232,183,93,0)');
          ctx.beginPath(); ctx.arc(sx,sy,glowR,0,Math.PI*2); ctx.fillStyle=grad; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2);
        ctx.fillStyle = 'rgba(245,241,232,'+a+')'; ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }

  /* ============ Whole-page subtle 3D tilt ============ */
  if(isFinePointer && !reduceMotion){
    var tiltWrap = document.querySelector('.content');
    if(tiltWrap){
      var ttx=0, tty=0, ctx_=0, cty=0;
      window.addEventListener('mousemove', function(e){
        ttx = (e.clientX/window.innerWidth - 0.5);
        tty = (e.clientY/window.innerHeight - 0.5);
      });
      function tiltLoop(){
        ctx_ += (ttx-ctx_)*0.045; cty += (tty-cty)*0.045;
        tiltWrap.style.transform = 'perspective(1800px) rotateY('+(ctx_*1.6)+'deg) rotateX('+(-cty*1.4)+'deg)';
        requestAnimationFrame(tiltLoop);
      }
      requestAnimationFrame(tiltLoop);
    }
  }
})();
