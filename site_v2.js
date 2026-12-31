/* Madhu & Pruthvi Raj: intuitive mobile invitation update. */
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const music = by('weddingSong');
  const curtain = by('tassel');
  const root = document.documentElement;

  /* Keep the original button on the curtain, and show a separate proxy
     at the upper right of EACH chapter, not fixed to the phone viewport. */
  const masterMusicButton = by('music');
  if (masterMusicButton) {
    const pageSections = document.querySelectorAll('#details > section.chapter');
    const pageMusicButtons = [];
    const syncMusicButtons = () => {
      pageMusicButtons.forEach(btn => {
        const muted = masterMusicButton.getAttribute('aria-label') === 'Unmute music';
        btn.setAttribute('aria-label', muted ? 'Unmute music' : 'Mute music');
        btn.setAttribute('title', muted ? 'Unmute music' : 'Mute music');
        btn.setAttribute('aria-pressed', String(!muted));
        btn.textContent = muted ? '♪' : '♫';
      });
    };
    pageSections.forEach(section => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-music-toggle';
      btn.addEventListener('click', () => masterMusicButton.click());
      const anchor = section.querySelector('.chapter-inner') || section;
      anchor.appendChild(btn);
      pageMusicButtons.push(btn);
    });
    new MutationObserver(syncMusicButtons).observe(masterMusicButton,{attributes:true,attributeFilter:['aria-label']});
    syncMusicButtons();
  }

  /* Restore the beginning on browser refresh, including iOS Safari. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', e => {
    if (e.persisted) { window.location.reload(); return; }
    requestAnimationFrame(() => window.scrollTo(0, 0));
  });
  if (window.location.hash) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  window.scrollTo(0, 0);

  const scrollCue = by('next');
  if (scrollCue) {
    scrollCue.textContent = 'SCROLL DOWN TO EXPLORE OUR INVITATION';
    scrollCue.setAttribute('aria-label', 'Scroll down to explore our invitation');
  }

  /* Prime audio in a genuine mobile user gesture (not muted autoplay).
     iOS can block delayed play() calls after a CSS animation. */
  if (curtain && music) {
    music.loop = true;
    music.playsInline = true;
    music.setAttribute('playsinline','');
    music.volume = .75;
    music.preload = 'auto';
    let primed = false;
    let pausedForBackground = false;
    let resumeOnReturn = false;
    const isVisible = () => !document.hidden && document.visibilityState !== 'hidden';
    const isUserMuted = () => music.dataset.userMuted === 'true' ||
      by('music')?.getAttribute('aria-label') === 'Unmute music';
    const begin = () => {
      // Never start or restart the soundtrack while another app/tab is foregrounded.
      if (!isVisible() || isUserMuted()) return;
      if (!music.paused && !music.ended) { primed = true; return; }
      const result = music.play();
      if (result && result.then) result.then(() => {
        primed = true;
        // Some mobile browsers resolve play() after the page has already been hidden.
        if (!isVisible()) music.pause();
      }).catch(() => { music.dataset.needsGesture='true'; });
    };
    const touchStart = () => { music.currentTime = music.currentTime > 0 ? music.currentTime : 0; begin(); };
    curtain.addEventListener('pointerdown',touchStart,{passive:true});
    curtain.addEventListener('touchstart',touchStart,{passive:true});
    curtain.addEventListener('click', () => {
      if (root.classList.contains('locked')) {
        curtain.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      }
      begin();
    });
    document.addEventListener('pointerdown',() => {
      if (!root.classList.contains('locked') && music.paused && !music.dataset.userMuted) begin();
    },{passive:true});
    const musicButton=by('music');
    musicButton?.addEventListener('click',()=>{
      music.dataset.userMuted=musicButton.getAttribute('aria-label')==='Unmute music'?'true':'';
    });
    // Pause promptly when visitors leave for another app, tab or the home screen.
    // Only resume playback if it was interrupted by leaving, never if manually muted.
    const pauseForLeaving = () => {
      if (!pausedForBackground) resumeOnReturn = !music.paused && !isUserMuted();
      pausedForBackground = true;
      if (!music.paused) music.pause();
    };
    const resumeAfterReturn = () => {
      if (!isVisible()) return;
      if (!pausedForBackground) return;
      pausedForBackground = false;
      const shouldResume = resumeOnReturn && !isUserMuted() && !root.classList.contains('locked');
      resumeOnReturn = false;
      if (shouldResume) begin();
    };
    document.addEventListener('visibilitychange', () => {
      if (!isVisible()) pauseForLeaving();
      else resumeAfterReturn();
    });
    window.addEventListener('pagehide', pauseForLeaving);
    window.addEventListener('blur', () => {
      // On iOS, leaving WhatsApp's webview may blur before visibilitychange.
      if (!document.hasFocus()) pauseForLeaving();
    });
    window.addEventListener('focus', resumeAfterReturn);
    window.addEventListener('pageshow', resumeAfterReturn);
  }

  /* Replace three opaque page turns with a visible January calendar. */
  const section = by('celebrations');
  if (section) {
    const venueD='Vidya Bharati Sabha Bhavan, Yalakki Shettar Colony, Dharwad, Karnataka 580004, India';
    const venueB='Sri Dharmasthala Manjunatha Swamy Kalyana Mantapa, Bull Temple Road, Basavanagudi, Bengaluru, Karnataka 560004, India';
    const maps = address=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address);
    const events = {
      '19':{name:'Sangeet',day:'Tuesday',time:'6:00 PM onwards',venue:'Vidya Bharati Sabha Bhavan',address:'Yalakki Shettar Colony, Dharwad, Karnataka 580004',url:maps(venueD),description:'An evening of music, dance & celebration'},
      '20':{name:'Wedding Ceremony',day:'Wednesday',time:'Muhurta at 12:40 PM',venue:'Vidya Bharati Sabha Bhavan',address:'Yalakki Shettar Colony, Dharwad, Karnataka 580004',url:maps(venueD),description:'The sacred celebration'},
      '22':{name:'Wedding Reception',day:'Friday',time:'6:30 PM onwards',venue:'Sri Dharmasthala Manjunatha Swamy Kalyana Mantapa',address:'Bull Temple Road, Basavanagudi, Bengaluru, Karnataka 560004',url:maps(venueB),description:'A joyful evening together'}
    };
    const shell = section.querySelector('.wedding-book-shell');
    if (shell) {
      const calendar = document.createElement('div');
      calendar.className='wedding-calendar';
      calendar.setAttribute('aria-label','January 2027 wedding celebration calendar');
      const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      /* Three small gold line-art motifs sit behind the readable date number.
         Keep the entire date cell clickable, including the decoration. */
      const motifs = {
        '19':'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M17 14v28a8 8 0 1 1-5-7V21l23-5v24a8 8 0 1 1-5-7V12z"/><path d="M43 9l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
        '20':'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M11 16c4 21 14 28 21 28s17-7 21-28"/><path d="M16 17c5 13 11 18 16 18s11-5 16-18"/><path d="M32 33l8 9-8 12-8-12z"/><circle cx="32" cy="44" r="3"/><circle cx="11" cy="16" r="3"/><circle cx="53" cy="16" r="3"/></svg>',
        '22':'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 53C23 45 10 35 10 24c0-8 10-14 18-7l4 4 4-4c8-7 18-1 18 7 0 11-13 21-22 29z"/><path d="M48 9v9M43.5 13.5h9"/></svg>'
      };
      const dates = [...Array.from({length:5},()=>'<span class="cal-cell" aria-hidden="true"></span>'),
          ...Array.from({length:31},(_,i)=>{
            const day=String(i+1);
            return '<div class="cal-cell">'+(events[day]
              ? '<button type="button" class="cal-date cal-date--'+day+'" data-day="'+day+'" aria-expanded="false" aria-controls="calDetail" aria-label="January '+day+': '+events[day].name+'"><span class="cal-motif">'+motifs[day]+'</span><span class="cal-number">'+day+'</span></button>'
              : '<span>'+day+'</span>')+'</div>';
          })].join('');
      calendar.innerHTML =
        '<div class="cal-month">January 2027</div>'+
        '<p class="cal-intro">TAP A GOLDEN DATE TO REVEAL OUR CELEBRATION</p>'+
        '<div class="cal-grid" role="group" aria-label="January 2027">'+
        weekdays.map(d=>'<span class="cal-weekday">'+d+'</span>').join('')+dates+'</div>'+
        '<p class="cal-note">A little magic awaits behind each golden date. Tap to peek ✨</p>'+
        '<div id="calDetail" class="cal-detail" hidden aria-live="polite"></div>';
      shell.insertAdjacentElement('beforebegin',calendar);
      let selected = null;
      const detail = by('calDetail');
      const controls = [...calendar.querySelectorAll('[data-day]')];
      const reset = () => {
        selected=null;detail.hidden=true;detail.innerHTML='';detail.className='cal-detail';
        controls.forEach(c=>{c.setAttribute('aria-expanded','false');c.setAttribute('aria-pressed','false')});
      };
      const pin='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';

      const select=day=>{
        if(selected===day){reset();return}
        const ev=events[day];if(!ev)return;
        selected=day;
        detail.className='cal-detail cal-detail--'+day;
        controls.forEach(c=>{
          const active=c.dataset.day===day;
          c.setAttribute('aria-expanded',String(active));
          c.setAttribute('aria-pressed',String(active));
        });
        detail.innerHTML=
          '<div class="cal-label">'+ev.day.toUpperCase()+' · '+day+' JANUARY 2027</div>'+
          '<h3>'+ev.name+'</h3><p><em>'+ev.description+'</em></p>'+
          '<p><strong>'+ev.time+'</strong></p>'+
          '<p class="cal-venue">'+ev.venue+'</p>'+
          '<p>'+ev.address+'</p>'+
          '<a class="cal-directions" href="'+ev.url+'" target="_blank" rel="noopener noreferrer" aria-label="Open Google Maps directions to '+ev.venue+'">'+pin+' VIEW DIRECTIONS ↗</a>'+
          '<button type="button" class="cal-close">↑ Back to calendar</button>';
        detail.hidden=false;
        detail.querySelector('.cal-close').addEventListener('click',()=>{
          reset();calendar.scrollIntoView({behavior:'smooth',block:'center'});
        });
      };
      calendar.addEventListener('click',e=>{
        const button=e.target.closest('button[data-day]');
        if(button)select(button.dataset.day);
      });
      /* Leaving this section restores the three highlighted dates. */
      if ('IntersectionObserver' in window) {
        const observer=new IntersectionObserver(entries=>{
          if(!entries[0].isIntersecting && selected!==null)reset();
        },{threshold:0});
        observer.observe(calendar);
      }
    }
  }

  /* Cinematic photo journey v3. Original image nodes, text nodes, and order are
     moved intact from the hidden legacy album. No assets or captions are replaced. */
  const memories = by('memories');
  const stage=by('memoryStage');
  const album=by('memoryAlbum');
  if (memories && stage && album) {
    const figures = [...stage.querySelectorAll('figure[data-memory-index]')]
      .sort((a,b)=>Number(a.dataset.memoryIndex)-Number(b.dataset.memoryIndex));
    if(figures.length===8){
      const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
      const revealIndices=new Set([0,2,6]); // Portraits with useful full-body space
      const collage=document.createElement('div');
      collage.className='memory-collage memory-story-v3';
      collage.setAttribute('aria-label','Our eight photographs and memories');
      const reveals=[];
      figures.forEach((fig,i)=>{
        fig.classList.remove('memory-slide','is-current','is-before','is-exiting','memory-revealing');
        fig.classList.add('memory-collage-item','story-panel');
        fig.classList.add(revealIndices.has(i)?'story-panel--reveal':'story-panel--integrated');
        if(i===3)fig.classList.add('story-panel--caption-top');
        if(i===7)fig.classList.add('story-panel--landscape');
        fig.removeAttribute('aria-hidden');
        fig.setAttribute('aria-label','Memory '+(i+1)+' of 8');
        const area=fig.querySelector('.memory-photo-area');
        const img=fig.querySelector('img.memory-photo');
        const caption=fig.querySelector('figcaption.memory-caption');
        if(!area||!img||!caption)return;
        // Only rearrange existing DOM. Existing heading, caption and image remain byte-for-byte.
        area.appendChild(caption);
        img.loading=i<2?'eager':'lazy';
        img.decoding='async';
        img.removeAttribute('style');
        if(!revealIndices.has(i)){
          // Match each static window to its ORIGINAL JPEG aspect ratio.
          // No vertical letterboxing, padding, stretching, or cropping.
          const setNaturalRatio=()=>{
            if(img.naturalWidth && img.naturalHeight)
              area.style.setProperty('--story-natural-ratio',img.naturalWidth+' / '+img.naturalHeight);
          };
          if(img.complete && img.naturalWidth) setNaturalRatio();
          else img.addEventListener('load',setNaturalRatio,{once:true});
          const knownRatios={1:'768 / 1024',3:'1200 / 1600',4:'1200 / 1600',5:'854 / 1280',7:'1200 / 801'};
          area.style.setProperty('--story-natural-ratio',knownRatios[i]);
        }
        if(revealIndices.has(i))reveals.push({fig,area,img,travel:0});
        collage.appendChild(fig);
      });
      album.insertAdjacentElement('afterend',collage);
      // Scroll measurements use the natural image aspect ratio. A clipped window
      // is always shorter than the rendered picture, so no empty strip appears.
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      const measure=()=>{
        for(const item of reveals){
          const w=item.area.clientWidth;
          if(!w||!item.img.naturalWidth||!item.img.naturalHeight)continue;
          const full=w*item.img.naturalHeight/item.img.naturalWidth;
          const windowH=Math.min(full,clamp(full*.62,250,570));
          item.travel=Math.max(0,full-windowH);
          item.area.style.setProperty('--story-window-height',windowH+'px');
          item.fig.classList.toggle('story-panel--can-travel',item.travel>16);
        }
        update();
      };
      let frame=0;
      const update=()=>{
        frame=0;
        for(const item of reveals){
          if(reduceMotion.matches||item.travel<=0){
            item.area.style.setProperty('--story-shift','0px');
            continue;
          }
          const rect=item.area.getBoundingClientRect();
          const vh=window.innerHeight||document.documentElement.clientHeight;
          const progress=clamp((vh-rect.top)/(vh+rect.height),0,1);
          item.area.style.setProperty('--story-shift',(-item.travel*progress).toFixed(2)+'px');
        }
      };
      const schedule=()=>{
        if(!frame)frame=requestAnimationFrame(update);
      };
      reveals.forEach(({img})=>{
        if(img.complete&&img.naturalWidth) return;
        img.addEventListener('load',measure,{once:true});
      });
      if('ResizeObserver' in window){
        const ro=new ResizeObserver(()=>measure());
        ro.observe(collage);
      }else window.addEventListener('resize',measure,{passive:true});
      window.addEventListener('resize',schedule,{passive:true});
      window.addEventListener('scroll',schedule,{passive:true});
      reduceMotion.addEventListener?.('change',()=>{measure();schedule()});
      if('IntersectionObserver' in window && !reduceMotion.matches){
        const observer=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{
            if(entry.isIntersecting){
              entry.target.classList.add('story-panel--visible');
              observer.unobserve(entry.target);
            }
          });
        },{rootMargin:'0px 0px 70px 0px',threshold:.03});
        collage.querySelectorAll('.story-panel').forEach(fig=>observer.observe(fig));
      }else collage.querySelectorAll('.story-panel').forEach(fig=>fig.classList.add('story-panel--visible'));
      requestAnimationFrame(measure);
    }
  }

})();