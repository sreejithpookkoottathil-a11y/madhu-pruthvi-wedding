/* Madhu & Pruthvi Raj: intuitive mobile invitation update. */
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const music = by('weddingSong');
  const curtain = by('tassel');
  const root = document.documentElement;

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
        selected=null;detail.hidden=true;detail.innerHTML='';
        controls.forEach(c=>{c.setAttribute('aria-expanded','false');c.setAttribute('aria-pressed','false')});
      };
      const pin='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';

      // Restrained champagne-gold line drawings behind each occasion's details.
      // SVG paths are decorative only and never intercept clicks.
      const lineArt = {
        '19': `<g stroke="#b58e55" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="130" cy="68" r="19"/><path d="M115 52q15-18 30 0M115 88l-20 49 13 62 42 0 15-59-19-52M106 113Q80 88 59 69l-19 15M148 110q19-27 31-41l20 20M109 196l-15 58 20 8 27-61 16 61 21-8-16-62"/>
          <circle cx="248" cy="62" r="18"/><path d="M232 53q16-25 33 0l6 25M230 83l-25 47 17 30-39 47q73 34 142-4l-43-48 13-30-25-42M219 104q-20-23-35-30M282 106q30-16 37-43l-15-18M233 205l-14 60M272 207l17 58"/>
          <path d="M194 24l5 12 12 5-12 5-5 12-5-12-12-5 12-5M311 125l4 8 8 4-8 4-4 8-4-8-8-4 8-4"/>
          </g>`,
        '20': `<g stroke="#b58e55" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="129" cy="64" r="18"/><path d="M112 53q16-22 35 0M109 86q22 14 39 0l20 53-16 32-11 84h-43l-5-92 7-40 9-37M100 118l-16 37 20 21M160 118l18 22 21 2"/>
          <path d="M102 164q22 12 52 0M101 177q22 16 53 0M108 189l-2 65M131 191l13 64M110 255l-15 10M145 255l15 10"/>
          <circle cx="238" cy="64" r="19"/><path d="M220 48q18-23 36 0l3 45-11 20M220 86l-18 24 4 78-29 64q68 30 128-2l-31-77 2-67-24-21M210 124l-11 22 0 0M269 122l17 38"/>
          <path d="M206 130q25 16 63 0M218 129q-2 69-27 116M249 132q14 67 41 110M220 180q24 19 46 7M211 253l-8 15M274 253l12 15"/>
          <path d="M176 139q8 5 23 7M176 139l-14 16M199 146l8-18M236 82q5 18 0 33M228 80q10 12 20 0"/>
          </g>`,
        '22': `<g stroke="#b58e55" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="126" cy="67" r="18"/><path d="M110 54q14-17 32 0M106 85l-18 26 12 66h53l13-66-22-26M106 85l20 42 19-42M111 93l15 33-13 16 16 29 16-29-19-16M121 131l5 14"/>
          <path d="M100 170l-5 79 24 1 6-62 9 63 24-2-6-79M98 249l-12 13M156 249l14 13M90 120l-19 37 19 12M164 119l17 30 13-1"/>
          <circle cx="249" cy="68" r="18"/><path d="M234 51q18-20 33 5l4 45M231 84l-22 37-5 50-43 74q89 40 166-2l-45-76-10-49-17-33M217 124q31 15 61-1M217 138q-7 44-44 97M273 139q20 56 42 98"/>
          <path d="M213 111l-18 30-2 7M286 112l18 35M194 148l-14 2M180 150l-12-3M218 242q31 18 60 1"/>
          </g>`
      };
      const illustration = day => '<div class="cal-couple-art" aria-hidden="true"><svg viewBox="0 0 360 290" xmlns="http://www.w3.org/2000/svg" focusable="false">'+lineArt[day]+'</svg></div>';
      const select=day=>{
        if(selected===day){reset();return}
        const ev=events[day];if(!ev)return;
        selected=day;
        controls.forEach(c=>{
          const active=c.dataset.day===day;
          c.setAttribute('aria-expanded',String(active));
          c.setAttribute('aria-pressed',String(active));
        });
        detail.innerHTML=
          illustration(day)+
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

  /* Restore all eight original embedded photographs and captions in a
     scrollable, staggered layout, so no one must discover a hidden slider. */
  const memories = by('memories');
  const stage=by('memoryStage');
  const album=by('memoryAlbum');
  if (memories && stage && album) {
    const figures = [...stage.querySelectorAll('figure[data-memory-index]')]
      .sort((a,b)=>Number(a.dataset.memoryIndex)-Number(b.dataset.memoryIndex));
    if(figures.length===8){
      const collage=document.createElement('div');
      collage.className='memory-collage';
      collage.setAttribute('aria-label','Our eight photographs and memories');
      figures.forEach((fig,i)=>{
        fig.classList.remove('memory-slide','is-current','is-before','is-exiting','memory-revealing');
        fig.classList.add('memory-collage-item');
        fig.removeAttribute('aria-hidden');
        fig.setAttribute('aria-label','Memory '+(i+1)+' of 8');
        const img=fig.querySelector('img');
        if(img){img.loading=i<2?'eager':'lazy';img.removeAttribute('style')}
        collage.appendChild(fig);
      });
      album.insertAdjacentElement('afterend',collage);
    }
  }
})();