'use client';

import { useEffect } from 'react';
import gsap from 'gsap';

/*
 * Literal Next.js port of the approved HTML portfolio.
 * Markup, copy, class names and CSS are copied 1:1 from the HTML version;
 * behaviour (star canvas, typing, scroll-spy, reveal, GSAP tilt/hover)
 * is the same code running inside useEffect.
 * Only change: the contact form has a single "Send Message" button and
 * posts directly from the browser to FormSubmit, which emails the
 * query to Muhammad (hmuhammadosman@gmail.com).
 */
export default function Home() {
  useEffect(() => {
    if (document.body.dataset.portfolioInit) return;
    document.body.dataset.portfolioInit = '1';
    document.getElementById('year').textContent = new Date().getFullYear();
    var cv = document.getElementById('stars'), ctx = cv.getContext('2d'), stars = [];
    function size(){cv.width=innerWidth;cv.height=innerHeight;stars=[];
      var n=Math.min(220,Math.floor(innerWidth*innerHeight/9000));
      for(var i=0;i<n;i++)stars.push({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.6+.4,p:Math.random()*Math.PI*2,s:.008+Math.random()*.02});}
    size();addEventListener('resize',size);
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(){ctx.clearRect(0,0,cv.width,cv.height);
      for(var i=0;i<stars.length;i++){var s=stars[i];s.p+=s.s;
        ctx.globalAlpha=.35+.55*Math.abs(Math.sin(s.p));ctx.fillStyle='#c084fc';
        ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();}
      ctx.globalAlpha=1;if(!reduced)requestAnimationFrame(draw);}
    draw();
    var roles=['Amazon Product Researcher','Product Hunting Expert','Keyword Research Specialist','Competitor Analysis Expert','Listing Optimization Specialist'];
    var el=document.getElementById('typed');
    if(!reduced){var ri=0,ci=roles[0].length,del=false;
      (function tick(){var word=roles[ri];el.textContent=word.slice(0,ci);
        var wait=del?38:78;
        if(!del&&ci===word.length){wait=1900;del=true;}
        else if(del&&ci===0){del=false;ri=(ri+1)%roles.length;wait=350;}
        else ci+=del?-1:1;
        setTimeout(tick,wait);})();}
    var burger=document.getElementById('burger'),links=document.getElementById('navlinks');
    burger.addEventListener('click',function(){
      var open=links.classList.toggle('open');
      burger.setAttribute('aria-expanded',open);burger.textContent=open?'✕':'☰';});
    links.addEventListener('click',function(e){
      if(e.target.tagName==='A'){links.classList.remove('open');burger.textContent='☰';burger.setAttribute('aria-expanded','false');}});
    var secs=[].slice.call(document.querySelectorAll('section[id]'));
    var navA=[].slice.call(links.querySelectorAll('a'));
    function spy(){var y=scrollY+innerHeight*0.35,cur=secs[0];
      secs.forEach(function(s){if(s.offsetTop<=y)cur=s;});
      navA.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+cur.id);});}
    addEventListener('scroll',spy,{passive:true});spy();
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
        e.target.querySelectorAll('.fill').forEach(function(f){f.style.width=f.dataset.w+'%';});
        io.unobserve(e.target);}});},{threshold:.15});
    document.querySelectorAll('.reveal').forEach(function(n){io.observe(n);});
    /* ---- Contact form: validation + email delivery via FormSubmit ----
       The browser posts DIRECTLY to FormSubmit's AJAX endpoint, so the
       request carries the live site's real Referer/Origin (FormSubmit
       rejects submissions without them, and serverless hosts like
       Netlify can have their server-side requests blocked). To change
       the recipient email, replace hmuhammadosman@gmail.com below. */
    var form=document.getElementById('contactForm'),
        sendBtn=document.getElementById('sendBtn'),
        successBox=document.getElementById('formSuccess'),
        successText=document.getElementById('formSuccessText'),
        errorBox=document.getElementById('formError'),
        errorText=document.getElementById('formErrorText'),
        sending=false;
    var fields=[
      {el:document.getElementById('fName'),err:document.getElementById('errName'),
       check:function(v){return v?'':'Please enter your name.';}},
      {el:document.getElementById('fEmail'),err:document.getElementById('errEmail'),
       check:function(v){
         if(!v)return 'Please enter your email address.';
         if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return 'Please enter a valid email address (e.g. name@example.com).';
         return '';}},
      {el:document.getElementById('fPhone'),err:document.getElementById('errPhone'),
       check:function(v){
         if(v&&v.replace(/\D/g,'').length<7)return 'Please enter a valid phone number, or leave this field empty.';
         return '';}},
      {el:document.getElementById('fSubject'),err:document.getElementById('errSubject'),
       check:function(v){return v?'':'Please select a subject / service.';}},
      {el:document.getElementById('fMsg'),err:document.getElementById('errMsg'),
       check:function(v){
         if(!v)return 'Please write a short message about your product or project.';
         if(v.length<10)return 'Please add a little more detail (at least 10 characters).';
         return '';}}
    ];
    function validateField(f){
      var problem=f.check(f.el.value.trim());
      f.err.textContent=problem;
      f.el.closest('.field').classList.toggle('invalid',!!problem);
      f.el.setAttribute('aria-invalid',problem?'true':'false');
      return !problem;
    }
    function validateForm(){
      var firstBad=null;
      fields.forEach(function(f){if(!validateField(f)&&!firstBad)firstBad=f.el;});
      if(firstBad)firstBad.focus();
      return !firstBad;
    }
    fields.forEach(function(f){
      f.el.addEventListener('blur',function(){validateField(f);});
      f.el.addEventListener('input',function(){
        successBox.classList.remove('show');
        errorBox.classList.remove('show');
        if(f.el.closest('.field').classList.contains('invalid'))validateField(f);
      });
      f.el.addEventListener('change',function(){validateField(f);});
    });
    function esc(s){return s.replace(/[&<>"']/g,function(c){
      return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
    form.addEventListener('submit',async function(ev){
      ev.preventDefault();
      if(sending)return;
      successBox.classList.remove('show');
      errorBox.classList.remove('show');
      if(!validateForm())return;
      sending=true;
      var d={
        name:document.getElementById('fName').value.trim(),
        email:document.getElementById('fEmail').value.trim(),
        phone:document.getElementById('fPhone').value.trim(),
        subject:document.getElementById('fSubject').value,
        message:document.getElementById('fMsg').value.trim(),
        company:document.getElementById('fCompany').value
      };
      sendBtn.disabled=true;
      sendBtn.innerHTML='<span class="spinner" aria-hidden="true"></span>Sending…';
      try{
        if(d.company){
          /* Honeypot filled by a bot — pretend success, send nothing. */
          form.reset();
          successText.innerHTML='Thank you, <b>'+esc(d.name)+'</b>! Your message has been sent to Muhammad\'s email. He will get back to you soon.';
          successBox.classList.add('show');
          return;
        }
        var res=await fetch('https://formsubmit.co/ajax/hmuhammadosman@gmail.com',{
          method:'POST',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify({
            name:d.name,
            email:d.email,
            phone:d.phone||'Not provided',
            subject:d.subject,
            message:d.message,
            _subject:'Amazon Product Research Inquiry — '+d.subject,
            _template:'table',
            _replyto:d.email,
            _captcha:'false',
            _url:window.location.href
          })
        });
        var data=await res.json().catch(function(){return{};});
        /* FormSubmit reports success as the STRING "true"/"false" and
           can return HTTP 200 even when it rejected the submission —
           never treat res.ok alone as success. */
        var succeeded=data.success===true||String(data.success).toLowerCase()==='true';
        var fsMessage=String(data.message||'').toLowerCase();
        var activationRequired=fsMessage.indexOf('activat')!==-1||
          fsMessage.indexOf('confirm your email')!==-1||
          fsMessage.indexOf('verify your email')!==-1;
        if(!activationRequired&&(!res.ok||!succeeded)){
          throw new Error('Your message could not be sent right now. Please try again, or email hmuhammadosman@gmail.com directly.');
        }
        /* Best-effort backup copy on the server; email above is the
           real delivery, so ignore any failure here. */
        fetch('/api/contact',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(d)
        }).catch(function(){});
        form.reset();
        fields.forEach(function(f){
          f.err.textContent='';
          f.el.closest('.field').classList.remove('invalid');
          f.el.removeAttribute('aria-invalid');
        });
        successText.innerHTML=activationRequired
          ? 'Thank you, <b>'+esc(d.name)+'</b>! Your message has been received. One last step: Muhammad needs to confirm the one-time activation email sent to his inbox, after which your query will be delivered to his email.'
          : 'Thank you, <b>'+esc(d.name)+'</b>! Your message has been sent to Muhammad\'s email. He will get back to you soon.';
        successBox.classList.add('show');
      }catch(err){
        errorText.textContent=err.message||'Your message could not be sent. Please try again, or email hmuhammadosman@gmail.com directly.';
        errorBox.classList.add('show');
      }finally{
        sending=false;
        sendBtn.disabled=false;
        sendBtn.textContent='Send Message';
      }
    });
    document.getElementById('topBtn').addEventListener('click',function(){
      window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});});

    /* ---- GSAP hover effects (same code/values as the HTML version) ---- */

    /* GSAP hover effects — tilt/glow on cards, magnetic buttons,
       photo parallax, skill animations. Falls back to the CSS
       hovers if GSAP fails to load. */
    if(reduced) return;
    var finePointer=matchMedia('(hover: hover) and (pointer: fine)').matches;
    document.body.classList.add('gsap-on');

    /* ---------- 3D tilt hover: rotate toward the cursor with
       perspective, glare/spotlight following the pointer, smooth
       reset on leave. Shared by cards, photo frames, stat circles
       and skill rings so the effect is consistent everywhere.
       Disabled on touch (no fine pointer); reduced-motion users
       already returned above. ---------- */
    function addTilt(el,opts){
      if(!el)return;
      opts=opts||{};
      var glare=null,spot=null;
      if(opts.glare!==false){
        glare=document.createElement('span');
        glare.className='tilt-glare';glare.setAttribute('aria-hidden','true');
        el.appendChild(glare);
      }
      if(opts.spot){
        spot=document.createElement('span');
        spot.className='spot';spot.setAttribute('aria-hidden','true');
        el.appendChild(spot);
      }
      if(!finePointer)return; /* touch: keep the CSS lift/glow only */
      gsap.set(el,{transformPerspective:opts.perspective||750});
      var maxX=opts.maxX||opts.max||8, maxY=opts.maxY||opts.max||8;
      var lift=opts.lift==null?9:opts.lift;
      var rX=gsap.quickTo(el,'rotationX',{duration:.45,ease:'power3.out'});
      var rY=gsap.quickTo(el,'rotationY',{duration:.45,ease:'power3.out'});
      var mY=gsap.quickTo(el,'y',{duration:.5,ease:'power3.out'});
      var sX=spot?gsap.quickTo(spot,'x',{duration:.35,ease:'power3.out'}):null;
      var sY=spot?gsap.quickTo(spot,'y',{duration:.35,ease:'power3.out'}):null;
      var target=opts.listen||el;
      target.addEventListener('mouseenter',function(){
        if(opts.clearTransition)el.style.transition='border-color .35s ease';
        mY(-lift);
        var enter={scale:opts.scale||1.035,duration:.5,ease:'power3.out',overwrite:'auto'};
        if(opts.shadow!==null)enter.boxShadow=opts.shadow||
          '0 24px 50px rgba(124,58,237,.45),0 0 42px rgba(168,85,247,.6)';
        gsap.to(el,enter);
        if(glare)gsap.to(glare,{opacity:1,duration:.35,overwrite:'auto'});
        if(spot)gsap.to(spot,{opacity:1,duration:.35,overwrite:'auto'});
        if(opts.onEnter)opts.onEnter();
      });
      target.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect();
        var px=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
        var py=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
        rY((px-.5)*2*maxY); rX((.5-py)*2*maxX); mY(-lift);
        el.style.setProperty('--mx',(px*100)+'%');
        el.style.setProperty('--my',(py*100)+'%');
        if(spot){sX(e.clientX-r.left);sY(e.clientY-r.top);}
        if(opts.onMove)opts.onMove(px-.5,py-.5);
      });
      target.addEventListener('mouseleave',function(){
        rX(0);rY(0);mY(0);
        var leave={scale:1,duration:.75,ease:'elastic.out(1,.55)',overwrite:'auto'};
        if(opts.shadow!==null)leave.boxShadow=opts.restShadow||'0 0 26px rgba(168,85,247,.35)';
        gsap.to(el,leave);
        if(glare)gsap.to(glare,{opacity:0,duration:.45,overwrite:'auto'});
        if(spot)gsap.to(spot,{opacity:0,duration:.45,overwrite:'auto'});
        if(opts.onLeave)opts.onLeave();
      });
    }

    /* Cards: services, process, tools, experience */
    document.querySelectorAll('.svc,.proc,.tool-card,.t-card').forEach(function(card){
      var icon=card.querySelector('.icon,.badge,.visual svg');
      var tags=card.querySelectorAll('li');
      addTilt(card,{max:8,lift:10,scale:1.035,spot:true,clearTransition:true,
        onEnter:function(){
          if(icon)gsap.to(icon,{scale:1.12,rotation:-6,y:-3,duration:.55,ease:'back.out(2.2)',overwrite:'auto'});
          if(tags.length)gsap.to(tags,{y:-3,duration:.45,ease:'power3.out',stagger:.045,overwrite:'auto'});
        },
        onLeave:function(){
          if(icon)gsap.to(icon,{scale:1,rotation:0,y:0,duration:.6,ease:'elastic.out(1,.5)',overwrite:'auto'});
          if(tags.length)gsap.to(tags,{y:0,duration:.5,ease:'power3.out',stagger:.03,overwrite:'auto'});
        }});
    });

    /* ---------- Magnetic buttons + arrow nudge ---------- */
    document.querySelectorAll('.btn').forEach(function(btn){
      var arrow=btn.querySelector('svg');
      btn.addEventListener('mouseenter',function(){
        gsap.to(btn,{scale:1.045,duration:.4,ease:'back.out(2.4)',overwrite:'auto'});
        if(arrow)gsap.to(arrow,{x:4,duration:.35,ease:'power3.out',overwrite:'auto'});
      });
      if(finePointer){
        var bX=gsap.quickTo(btn,'x',{duration:.45,ease:'power3.out'});
        var bY=gsap.quickTo(btn,'y',{duration:.45,ease:'power3.out'});
        btn.addEventListener('mousemove',function(e){
          var r=btn.getBoundingClientRect();
          bX((e.clientX-r.left-r.width/2)*.22);
          bY((e.clientY-r.top-r.height/2)*.32-2);
        });
      }
      btn.addEventListener('mouseleave',function(){
        gsap.to(btn,{x:0,y:0,scale:1,duration:.75,ease:'elastic.out(1,.45)',overwrite:'auto'});
        if(arrow)gsap.to(arrow,{x:0,duration:.4,ease:'power3.out',overwrite:'auto'});
      });
    });

    /* ---------- Nav links: gentle lift (underline is CSS) ---------- */
    document.querySelectorAll('.navlinks a,.logo').forEach(function(link){
      link.addEventListener('mouseenter',function(){
        gsap.to(link,{y:-2,scale:1.05,duration:.35,ease:'back.out(2.5)',overwrite:'auto'});});
      link.addEventListener('mouseleave',function(){
        gsap.to(link,{y:0,scale:1,duration:.55,ease:'elastic.out(1,.5)',overwrite:'auto'});});
    });

    /* ---------- Hero / about photo frames: tilt + inner parallax ---------- */
    function photoTilt(wrap,frame,img,max){
      if(!wrap||!frame)return;
      var iX=img?gsap.quickTo(img,'x',{duration:.8,ease:'power3.out'}):null;
      var iY=img?gsap.quickTo(img,'y',{duration:.8,ease:'power3.out'}):null;
      addTilt(frame,{listen:wrap,max:max,lift:8,scale:1.02,perspective:750,
        shadow:'0 26px 58px rgba(124,58,237,.5),0 0 62px rgba(168,85,247,.65)',
        restShadow:'0 0 42px rgba(168,85,247,.48)',
        onEnter:function(){
          if(img)gsap.to(img,{scale:1.08,duration:.8,ease:'power3.out',overwrite:'auto'});
        },
        onMove:function(px,py){ if(iX){iX(-px*18);iY(-py*18);} },
        onLeave:function(){
          if(img)gsap.to(img,{scale:1,x:0,y:0,duration:.8,ease:'power3.out',overwrite:'auto'});
        }});
    }
    photoTilt(document.querySelector('.blob-wrap'),
              document.querySelector('.blob'),
              document.querySelector('.blob img'),7.5);
    photoTilt(document.querySelector('.about-photo'),
              document.querySelector('.about-photo .frame'),
              document.querySelector('.about-photo .frame img'),7);

    /* ---------- About stat circles: stronger tilt (small elements) ---------- */
    document.querySelectorAll('.about-photo .stat').forEach(function(stat){
      addTilt(stat,{max:12,lift:8,scale:1.1,perspective:550,
        shadow:'0 18px 38px rgba(124,58,237,.5),0 0 36px rgba(168,85,247,.7)',
        restShadow:'0 0 24px rgba(168,85,247,.5)'});
    });

    /* ---------- Hero chips tilt ---------- */
    document.querySelectorAll('.chip').forEach(function(chip){
      addTilt(chip,{max:10,lift:4,scale:1.07,perspective:500,glare:false,shadow:null});
    });

    /* ---------- Skills: bars tilt + glow, rings tilt, tool chips tilt ---------- */
    document.querySelectorAll('.bar').forEach(function(bar){
      var fill=bar.querySelector('.fill'),lbl=bar.querySelector('.lbl');
      addTilt(bar,{maxX:6,maxY:4,lift:3,scale:1.015,perspective:700,glare:false,shadow:null,
        onEnter:function(){
          if(fill)gsap.to(fill,{scaleY:1.55,filter:'brightness(1.35)',duration:.45,ease:'power3.out',overwrite:'auto'});
          if(lbl)gsap.to(lbl,{x:5,duration:.45,ease:'power3.out',overwrite:'auto'});
        },
        onLeave:function(){
          if(fill)gsap.to(fill,{scaleY:1,filter:'brightness(1)',duration:.55,ease:'power3.out',overwrite:'auto'});
          if(lbl)gsap.to(lbl,{x:0,duration:.5,ease:'power3.out',overwrite:'auto'});
        }});
    });
    document.querySelectorAll('.circle').forEach(function(circle){
      var ring=circle.querySelector('.ring'),svg=circle.querySelector('svg'),txt=circle.querySelector('p');
      addTilt(ring,{listen:circle,max:12,lift:6,scale:1.09,perspective:550,
        shadow:'0 18px 38px rgba(124,58,237,.5),0 0 38px rgba(168,85,247,.7)',
        restShadow:'0 0 24px rgba(168,85,247,.5)',
        onEnter:function(){
          if(svg)gsap.to(svg,{scale:1.18,duration:.6,ease:'back.out(2.4)',overwrite:'auto'});
          if(txt)gsap.to(txt,{y:-2,color:'#e9b8ff',duration:.4,overwrite:'auto'});
        },
        onLeave:function(){
          if(svg)gsap.to(svg,{scale:1,duration:.6,ease:'elastic.out(1,.5)',overwrite:'auto'});
          if(txt)gsap.to(txt,{y:0,color:'#f3efff',duration:.45,overwrite:'auto'});
        }});
    });
    document.querySelectorAll('.tool-chip').forEach(function(chip){
      addTilt(chip,{max:10.5,lift:6,scale:1.09,perspective:500,glare:false,
        shadow:'0 12px 26px rgba(124,58,237,.45),0 0 24px rgba(168,85,247,.65)',
        restShadow:'0 0 14px rgba(168,85,247,.25)'});
    });

    /* ---------- Contact cards tilt + floating buttons ---------- */
    document.querySelectorAll('.c-card').forEach(function(card){
      var icon=card.querySelector('.icon');
      addTilt(card,{max:7.5,lift:6,scale:1.025,spot:true,clearTransition:true,
        restShadow:'0 0 20px rgba(168,85,247,.28)',
        onEnter:function(){
          if(icon)gsap.to(icon,{scale:1.14,rotation:-8,duration:.55,ease:'back.out(2.4)',overwrite:'auto'});
        },
        onLeave:function(){
          if(icon)gsap.to(icon,{scale:1,rotation:0,duration:.6,ease:'elastic.out(1,.5)',overwrite:'auto'});
        }});
    });
    document.querySelectorAll('.wa-float,.top-btn').forEach(function(el){
      el.addEventListener('mouseenter',function(){
        gsap.to(el,{scale:1.13,rotation:-5,duration:.45,ease:'back.out(2.6)',overwrite:'auto'});});
      el.addEventListener('mouseleave',function(){
        gsap.to(el,{scale:1,rotation:0,duration:.65,ease:'elastic.out(1,.45)',overwrite:'auto'});});
    });

  }, []);

  return (
    <>
<canvas id="stars" aria-hidden="true"></canvas>
<header>
  <nav className="nav" aria-label="Main navigation">
    <a className="logo" href="#home"><span>MUHAMMAD</span> USMAN</a>
    <button className="burger" id="burger" aria-label="Open menu" aria-expanded="false">☰</button>
    <div className="navlinks" id="navlinks">
      <a href="#home" className="active">Home</a><a href="#about">About</a><a href="#experience">Experience</a>
      <a href="#services">Services</a><a href="#skills">Skills</a><a href="#process">Process</a>
      <a href="#tools">Tools</a><a href="#contact">Contact</a>
    </div>
  </nav>
</header>
<main>
<section className="hero" id="home">
  <div className="wrap hero-grid">
    <div>
      <h1>Hi! I'm Muhammad Usman</h1>
      <div className="role">And I'm <span className="typed" id="typed">Amazon Product Researcher</span><span className="cursor" aria-hidden="true"></span></div>
      <p>I help Amazon sellers find winning products with data — not guesswork. From product hunting and competitor analysis to keyword research, supplier sourcing, and listing optimization, I turn market data into clear, confident launch decisions.</p>
      <div className="hero-cta">
        <a className="btn" href="#contact">Hire Me <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a className="btn ghost" href="https://www.upwork.com/freelancers/~0115f672813f06d2b0" target="_blank" rel="noopener">View Upwork Profile</a>
      </div>
      <div className="hero-meta">
        <span className="chip"><b>4+</b> Years Experience</span>
        <span className="chip">Sargodha, Pakistan</span>
        <span className="chip">Available for Remote Work</span>
      </div>
    </div>
    <div className="blob-wrap"><div className="blob"><img src="/muhammad-usman.jpg" alt="Portrait of Muhammad Usman, Amazon Product Researcher"/></div></div>
  </div>
</section>

<section className="alt" id="about">
  <div className="wrap about-grid">
    <div className="about-photo reveal">
      <div className="frame"><img src="/muhammad-usman.jpg" alt="Muhammad Usman portrait"/></div>
      <div className="stat s1"><b>4+</b><small>Years of Experience</small></div>
      <div className="stat s2"><b>5</b><small>Core Research Services</small></div>
      <div className="stat s3"><b>5</b><small>Professional Research Tools</small></div>
    </div>
    <div className="about-txt reveal">
      <div className="kicker">Let Me Introduce Myself</div>
      <h2>Hi, I'm Muhammad Usman</h2>
      <p>Every successful Amazon launch begins with one question: <em>"Is this the right product?"</em> For the past 4+ years, my work has been answering that question with real market data instead of opinions.</p>
      <p>I am an Amazon Product Researcher based in Sargodha, Pakistan, working with sellers remotely. I study demand, competition, keywords, and sourcing before a single unit is ordered — so you invest in products that have a genuine chance to sell and rank.</p>
      <p>My strength isn't just finding products — <em>it's validating them:</em> checking the numbers, reading the competition, and presenting research in a clear report you can act on with confidence.</p>
      <div className="facts">
        <div><b>Name:</b> Muhammad Usman</div><div><b>Location:</b> Sargodha, Pakistan</div>
        <div><b>Experience:</b> 4+ Years</div><div><b>Focus:</b> Amazon FBA Product Research</div>
        <div><b>Email:</b> hmuhammadosman@gmail.com</div><div><b>WhatsApp:</b> 0302 9842147</div>
      </div>
      <a className="btn" href="#services">Explore My Services</a>
    </div>
  </div>
</section>

<section id="experience">
  <div className="wrap">
    <div className="kicker">My Journey</div>
    <h2 className="title">Work Experience</h2>
    <p className="sub">Four-plus years focused on one thing: researching Amazon products thoroughly, so sellers launch with evidence behind every decision.</p>
    <div className="timeline">
      <div className="t-item reveal"><div className="t-card">
        <h3>Amazon Product Researcher</h3>
        <div className="where">Freelance — Working with Amazon Sellers Remotely</div>
        <div className="when"><span>▣ 4+ Years Experience</span><span>◉ Sargodha, Pakistan · Remote</span></div>
        <p>Product hunting and validation for Amazon FBA sellers — analysing market demand, competition levels, pricing, and profitability potential before recommending a product for launch.</p>
      </div></div>
      <div className="t-item reveal"><div className="t-card">
        <h3>Competitor &amp; Keyword Analysis</h3>
        <div className="where">Market Research Specialist</div>
        <div className="when"><span>▣ Core Expertise</span><span>◉ Helium 10 · DataDive · Viral Launch</span></div>
        <p>Deep competitor teardowns and keyword research — mapping the search terms that drive sales in a niche, studying top listings, and finding the gaps a new product can win on.</p>
      </div></div>
      <div className="t-item reveal"><div className="t-card">
        <h3>Supplier Sourcing &amp; Listing Optimization</h3>
        <div className="where">Launch Support</div>
        <div className="when"><span>▣ Core Expertise</span><span>◉ Jungle Scout · Keepa</span></div>
        <p>Supporting the full launch path — sourcing reliable suppliers, comparing quotations, and optimizing titles, bullet points, and backend keywords so listings are built to rank and convert.</p>
      </div></div>
    </div>
  </div>
</section>

<section className="alt" id="services">
  <div className="wrap">
    <div className="kicker">What I Do</div>
    <h2 className="title">Our Services</h2>
    <p className="sub">Complete Amazon product research services — from the first product idea to a listing that's ready to launch.</p>
    <div className="svc-grid">
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg></div>
        <h3>Product Hunting</h3>
        <p>Finding profitable, low-competition product opportunities with proven demand — screened against sales data, reviews, pricing, and seasonality before they reach you.</p>
        <ul><li>Demand Validation</li><li>Competition Check</li><li>Profit Potential</li></ul>
      </article>
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/></svg></div>
        <h3>Competitor Analysis</h3>
        <p>A complete teardown of the top sellers in your niche — their pricing, reviews, keywords, and weaknesses — so you know exactly what it takes to compete and win.</p>
        <ul><li>Top Seller Teardown</li><li>Review Analysis</li><li>Market Gaps</li></ul>
      </article>
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M17 6l3 3M14.5 8.5l2.5 2.5"/></svg></div>
        <h3>Keyword Research</h3>
        <p>High-volume, relevant keywords mapped by search demand and competition — the foundation for ranking your listing where buyers are actually searching.</p>
        <ul><li>Search Volume</li><li>Keyword Mapping</li><li>Backend Terms</li></ul>
      </article>
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg></div>
        <h3>Supplier Sourcing</h3>
        <p>Reliable supplier sourcing with quotation comparison — checking pricing, MOQs, and product quality options so your margins survive from day one.</p>
        <ul><li>Supplier Shortlist</li><li>Price Comparison</li><li>MOQ Support</li></ul>
      </article>
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/></svg></div>
        <h3>Listing Optimization</h3>
        <p>Keyword-rich titles, persuasive bullet points, and optimized backend search terms — listings written to rank on Amazon and convert visitors into buyers.</p>
        <ul><li>SEO Title</li><li>Bullet Points</li><li>Backend Keywords</li></ul>
      </article>
      <article className="svc reveal">
        <div className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 6v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-4Z"/><path d="m9 12 2 2 4-4"/></svg></div>
        <h3>Complete Launch Research</h3>
        <p>The full package in one report: product validation, competitor and keyword analysis, sourcing options, and listing direction — everything you need before you invest.</p>
        <ul><li>Full Research Report</li><li>Clear Recommendations</li><li>Launch Ready</li></ul>
      </article>
    </div>
  </div>
</section>

<section id="skills">
  <div className="wrap">
    <div className="kicker">What I'm Good At</div>
    <h2 className="title">My Skills</h2>
    <p className="sub">Research skills built over 4+ years of studying Amazon markets, listings, and buyer behaviour.</p>
    <div className="skills-grid">
      <div className="reveal">
        <h3>Research Skills</h3>
        <div className="bar"><div className="lbl"><span>Product Hunting</span><span>Core Expertise</span></div><div className="track"><div className="fill" data-w="96"></div></div></div>
        <div className="bar"><div className="lbl"><span>Competitor Analysis</span><span>Core Expertise</span></div><div className="track"><div className="fill" data-w="93"></div></div></div>
        <div className="bar"><div className="lbl"><span>Keyword Research</span><span>Core Expertise</span></div><div className="track"><div className="fill" data-w="94"></div></div></div>
        <div className="bar"><div className="lbl"><span>Supplier Sourcing</span><span>Core Expertise</span></div><div className="track"><div className="fill" data-w="90"></div></div></div>
        <div className="bar"><div className="lbl"><span>Listing Optimization</span><span>Core Expertise</span></div><div className="track"><div className="fill" data-w="92"></div></div></div>
        <div style={{textAlign: 'center', marginTop: '8px'}}><a className="btn" href="#tools">See My Tools</a></div>
      </div>
      <div className="reveal">
        <h3>Professional Skills</h3>
        <div className="circles">
          <div className="circle"><div className="ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg></div><p>Data-Driven Decisions</p></div>
          <div className="circle"><div className="ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg></div><p>Market Analysis</p></div>
          <div className="circle"><div className="ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg></div><p>Detail-Oriented</p></div>
          <div className="circle"><div className="ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/></svg></div><p>Clear Reporting</p></div>
        </div>
      </div>
    </div>
    <div className="tools-row reveal">
      <span className="tool-chip">Helium 10</span><span className="tool-chip">Jungle Scout</span><span className="tool-chip">Keepa</span>
      <span className="tool-chip">Viral Launch</span><span className="tool-chip">DataDive</span>
    </div>
  </div>
</section>

<section className="alt" id="process">
  <div className="wrap">
    <div className="kicker">How I Work</div>
    <h2 className="title">My Research Process</h2>
    <p className="sub">A clear, step-by-step process for every project — so you always know what was checked, what the data says, and what to do next.</p>
    <div className="proc-grid">
      <article className="proc reveal"><div className="visual"><span className="num">01</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <div className="mini-lines"><i></i><i></i><i></i></div></div>
        <h3>Niche &amp; Product Discovery</h3><p>Scanning categories for products with healthy demand, manageable competition, and room for a new seller to enter.</p></article>
      <article className="proc reveal"><div className="visual"><span className="num">02</span>
        <div className="mini-bars"><i style={{height: '16px'}}></i><i style={{height: '26px'}}></i><i style={{height: '20px'}}></i><i style={{height: '36px'}}></i><i style={{height: '44px'}}></i></div>
        <div className="mini-lines"><i></i><i></i></div></div>
        <h3>Demand Validation</h3><p>Checking sales history, price stability, and seasonality with tools like Keepa and Jungle Scout before shortlisting.</p></article>
      <article className="proc reveal"><div className="visual"><span className="num">03</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>
        <div className="mini-lines"><i></i><i></i><i></i></div></div>
        <h3>Competitor Teardown</h3><p>Studying top listings — reviews, pricing, images, and keyword coverage — to find the angle your product can win on.</p></article>
      <article className="proc reveal"><div className="visual"><span className="num">04</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M17 6l3 3M14.5 8.5l2.5 2.5"/></svg>
        <div className="mini-lines"><i></i><i></i></div></div>
        <h3>Keyword Mapping</h3><p>Building the keyword set that matters — primary, secondary, and backend terms — using Helium 10, DataDive, and Viral Launch.</p></article>
      <article className="proc reveal"><div className="visual"><span className="num">05</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>
        <div className="mini-lines"><i></i><i></i><i></i></div></div>
        <h3>Supplier Sourcing</h3><p>Shortlisting suppliers, comparing quotations and MOQs, and checking that landed costs leave a healthy margin.</p></article>
      <article className="proc reveal"><div className="visual"><span className="num">06</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/></svg>
        <div className="mini-lines"><i></i><i></i></div></div>
        <h3>Listing Optimization</h3><p>Turning the research into a launch-ready listing: SEO title, benefit-driven bullets, and complete backend keywords.</p></article>
    </div>
    <div style={{textAlign: 'center', marginTop: '48px'}} className="reveal"><a className="btn" href="#contact">Start Your Research</a></div>
  </div>
</section>

<section id="tools">
  <div className="wrap">
    <div className="kicker">My Toolkit</div>
    <h2 className="title">Tools I Work With</h2>
    <p className="sub">Professional Amazon research tools behind every report — each one used where it gives the clearest picture of the market.</p>
    <div className="tool-grid">
      <article className="tool-card reveal"><div className="badge">H10</div><h3>Helium 10</h3><p>Keyword research, reverse ASIN lookups, and listing analysis to see exactly which search terms drive competitor sales.</p></article>
      <article className="tool-card reveal"><div className="badge">JS</div><h3>Jungle Scout</h3><p>Product discovery and sales estimation — screening niches for demand, revenue potential, and competition level.</p></article>
      <article className="tool-card reveal"><div className="badge">K</div><h3>Keepa</h3><p>Price and sales-rank history to check stability, seasonality, and whether a product's demand is real or temporary.</p></article>
      <article className="tool-card reveal"><div className="badge">VL</div><h3>Viral Launch</h3><p>Market intelligence and keyword data for validating product ideas and understanding niche competitiveness.</p></article>
      <article className="tool-card reveal"><div className="badge">DD</div><h3>DataDive</h3><p>Deep keyword and competitor dives — mapping the full keyword landscape of a niche before building a listing.</p></article>
      <article className="tool-card wide reveal"><h3>Plus hands-on market study</h3><p>Tools give the data — experience reads it. Every report combines tool output with manual listing and review analysis.</p></article>
    </div>
  </div>
</section>

<section className="alt" id="contact">
  <div className="wrap">
    <div className="kicker">Get In Touch</div>
    <h2 className="title">Contact Me</h2>
    <p className="sub">Planning a product launch, or want a second opinion before you invest? Send a message — I'll get back to you with honest, data-backed advice.</p>
    <div className="contact-grid">
      <div className="reveal">
        <a className="c-card" href="mailto:hmuhammadosman@gmail.com">
          <span className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg></span>
          <span><small>Email</small><div>hmuhammadosman@gmail.com</div></span></a>
        <a className="c-card" href="https://wa.me/923029842147" target="_blank" rel="noopener">
          <span className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.5 8.5 0 1 1 21 11.5Z"/></svg></span>
          <span><small>WhatsApp</small><div>0302 9842147</div></span></a>
        <a className="c-card" href="https://www.upwork.com/freelancers/~0115f672813f06d2b0" target="_blank" rel="noopener">
          <span className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg></span>
          <span><small>Upwork</small><div>Hire me on Upwork</div></span></a>
        <div className="c-card">
          <span className="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></span>
          <span><small>Location</small><div>Sargodha, Pakistan · Working Remotely</div></span></div>
      </div>
      <form id="contactForm" className="reveal" noValidate>
        <div className="field">
          <input type="text" id="fName" placeholder="Enter Your Name *" autoComplete="name" required aria-required={true} aria-label="Your name" aria-describedby="errName"/>
          <p className="err" id="errName" role="alert"></p>
        </div>
        <div className="field">
          <input type="email" id="fEmail" placeholder="Enter Your Email *" autoComplete="email" required aria-required={true} aria-label="Your email" aria-describedby="errEmail"/>
          <p className="err" id="errEmail" role="alert"></p>
        </div>
        <div className="field">
          <input type="tel" id="fPhone" placeholder="Enter Your Phone Number (Optional)" autoComplete="tel" aria-label="Your phone number (optional)" aria-describedby="errPhone"/>
          <p className="err" id="errPhone" role="alert"></p>
        </div>
        <div className="field">
          <select id="fSubject" defaultValue="" required aria-required={true} aria-label="Subject or service" aria-describedby="errSubject">
            <option value="" disabled>Select a Subject / Service *</option>
            <option>Product Hunting</option>
            <option>Competitor Analysis</option>
            <option>Keyword Research</option>
            <option>Supplier Sourcing</option>
            <option>Listing Optimization</option>
            <option>Complete Launch Research</option>
            <option>Other / General Inquiry</option>
          </select>
          <p className="err" id="errSubject" role="alert"></p>
        </div>
        <div className="field">
          <textarea id="fMsg" rows="5" placeholder="Tell me about your product or project... *" required aria-required={true} aria-label="Your message" aria-describedby="errMsg"></textarea>
          <p className="err" id="errMsg" role="alert"></p>
        </div>
        <input type="text" id="fCompany" name="company" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
        <div className="form-btns">
          <button type="submit" className="btn" id="sendBtn">Send Message</button>
        </div>
        <div className="form-success" id="formSuccess" role="status" aria-live="polite">
          <span className="tick" aria-hidden="true">✓</span>
          <span id="formSuccessText"></span>
        </div>
        <div className="form-error" id="formError" role="alert" aria-live="polite">
          <span className="tick" aria-hidden="true">!</span>
          <span id="formErrorText"></span>
        </div>
      </form>
    </div>
  </div>
</section>
</main>

<footer>
  <div className="wrap foot">
    <p>Copyright © <span id="year">2026</span> <b>Muhammad Usman</b>. All Rights Reserved.</p>
    <button className="top-btn" id="topBtn" aria-label="Back to top">↑</button>
  </div>
</footer>

<a className="wa-float" href="https://wa.me/923029842147" target="_blank" rel="noopener" aria-label="Chat with Muhammad Usman on WhatsApp">
  <svg viewBox="0 0 448 512" aria-hidden="true"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.4 29.6 111L0 480l118.7-30.9c32.4 17.7 68.9 27 105.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.2-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
</a>
    </>
  );
}
