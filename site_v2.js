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

/* Wedding countdown: exactly 20 January 2027, 12:40 PM Asia/Kolkata. */
(()=>{
 const finale=document.getElementById('finale');
 const inner=finale?.querySelector('.finale-inner');
 const back=inner?.querySelector('.back-to-top');
 if(!finale||!inner||!back)return;
 const countryZones={"AD":["Europe/Andorra"],"AE":["Asia/Dubai"],"AF":["Asia/Kabul"],"AG":["America/Antigua"],"AI":["America/Anguilla"],"AL":["Europe/Tirane"],"AM":["Asia/Yerevan"],"AO":["Africa/Luanda"],"AQ":["Antarctica/McMurdo","Antarctica/Casey","Antarctica/Davis","Antarctica/DumontDUrville","Antarctica/Mawson","Antarctica/Palmer","Antarctica/Rothera","Antarctica/Syowa","Antarctica/Troll","Antarctica/Vostok"],"AR":["America/Argentina/Buenos_Aires","America/Argentina/Cordoba","America/Argentina/Salta","America/Argentina/Jujuy","America/Argentina/Tucuman","America/Argentina/Catamarca","America/Argentina/La_Rioja","America/Argentina/San_Juan","America/Argentina/Mendoza","America/Argentina/San_Luis","America/Argentina/Rio_Gallegos","America/Argentina/Ushuaia"],"AS":["Pacific/Pago_Pago"],"AT":["Europe/Vienna"],"AU":["Australia/Lord_Howe","Antarctica/Macquarie","Australia/Hobart","Australia/Melbourne","Australia/Sydney","Australia/Broken_Hill","Australia/Brisbane","Australia/Lindeman","Australia/Adelaide","Australia/Darwin","Australia/Perth","Australia/Eucla"],"AW":["America/Aruba"],"AX":["Europe/Mariehamn"],"AZ":["Asia/Baku"],"BA":["Europe/Sarajevo"],"BB":["America/Barbados"],"BD":["Asia/Dhaka"],"BE":["Europe/Brussels"],"BF":["Africa/Ouagadougou"],"BG":["Europe/Sofia"],"BH":["Asia/Bahrain"],"BI":["Africa/Bujumbura"],"BJ":["Africa/Porto-Novo"],"BL":["America/St_Barthelemy"],"BM":["Atlantic/Bermuda"],"BN":["Asia/Brunei"],"BO":["America/La_Paz"],"BQ":["America/Kralendijk"],"BR":["America/Noronha","America/Belem","America/Fortaleza","America/Recife","America/Araguaina","America/Maceio","America/Bahia","America/Sao_Paulo","America/Campo_Grande","America/Cuiaba","America/Santarem","America/Porto_Velho","America/Boa_Vista","America/Manaus","America/Eirunepe","America/Rio_Branco"],"BS":["America/Nassau"],"BT":["Asia/Thimphu"],"BW":["Africa/Gaborone"],"BY":["Europe/Minsk"],"BZ":["America/Belize"],"CA":["America/St_Johns","America/Halifax","America/Glace_Bay","America/Moncton","America/Goose_Bay","America/Blanc-Sablon","America/Toronto","America/Iqaluit","America/Atikokan","America/Winnipeg","America/Resolute","America/Rankin_Inlet","America/Regina","America/Swift_Current","America/Edmonton","America/Cambridge_Bay","America/Inuvik","America/Vancouver","America/Creston","America/Dawson_Creek","America/Fort_Nelson","America/Whitehorse","America/Dawson"],"CC":["Indian/Cocos"],"CD":["Africa/Kinshasa","Africa/Lubumbashi"],"CF":["Africa/Bangui"],"CG":["Africa/Brazzaville"],"CH":["Europe/Zurich"],"CI":["Africa/Abidjan"],"CK":["Pacific/Rarotonga"],"CL":["America/Santiago","America/Coyhaique","America/Punta_Arenas","Pacific/Easter"],"CM":["Africa/Douala"],"CN":["Asia/Shanghai","Asia/Urumqi"],"CO":["America/Bogota"],"CR":["America/Costa_Rica"],"CU":["America/Havana"],"CV":["Atlantic/Cape_Verde"],"CW":["America/Curacao"],"CX":["Indian/Christmas"],"CY":["Asia/Nicosia","Asia/Famagusta"],"CZ":["Europe/Prague"],"DE":["Europe/Berlin","Europe/Busingen"],"DJ":["Africa/Djibouti"],"DK":["Europe/Copenhagen"],"DM":["America/Dominica"],"DO":["America/Santo_Domingo"],"DZ":["Africa/Algiers"],"EC":["America/Guayaquil","Pacific/Galapagos"],"EE":["Europe/Tallinn"],"EG":["Africa/Cairo"],"EH":["Africa/El_Aaiun"],"ER":["Africa/Asmara"],"ES":["Europe/Madrid","Africa/Ceuta","Atlantic/Canary"],"ET":["Africa/Addis_Ababa"],"FI":["Europe/Helsinki"],"FJ":["Pacific/Fiji"],"FK":["Atlantic/Stanley"],"FM":["Pacific/Chuuk","Pacific/Pohnpei","Pacific/Kosrae"],"FO":["Atlantic/Faroe"],"FR":["Europe/Paris"],"GA":["Africa/Libreville"],"GB":["Europe/London"],"GD":["America/Grenada"],"GE":["Asia/Tbilisi"],"GF":["America/Cayenne"],"GG":["Europe/Guernsey"],"GH":["Africa/Accra"],"GI":["Europe/Gibraltar"],"GL":["America/Nuuk","America/Danmarkshavn","America/Scoresbysund","America/Thule"],"GM":["Africa/Banjul"],"GN":["Africa/Conakry"],"GP":["America/Guadeloupe"],"GQ":["Africa/Malabo"],"GR":["Europe/Athens"],"GS":["Atlantic/South_Georgia"],"GT":["America/Guatemala"],"GU":["Pacific/Guam"],"GW":["Africa/Bissau"],"GY":["America/Guyana"],"HK":["Asia/Hong_Kong"],"HN":["America/Tegucigalpa"],"HR":["Europe/Zagreb"],"HT":["America/Port-au-Prince"],"HU":["Europe/Budapest"],"ID":["Asia/Jakarta","Asia/Pontianak","Asia/Makassar","Asia/Jayapura"],"IE":["Europe/Dublin"],"IL":["Asia/Jerusalem"],"IM":["Europe/Isle_of_Man"],"IN":["Asia/Kolkata"],"IO":["Indian/Chagos"],"IQ":["Asia/Baghdad"],"IR":["Asia/Tehran"],"IS":["Atlantic/Reykjavik"],"IT":["Europe/Rome"],"JE":["Europe/Jersey"],"JM":["America/Jamaica"],"JO":["Asia/Amman"],"JP":["Asia/Tokyo"],"KE":["Africa/Nairobi"],"KG":["Asia/Bishkek"],"KH":["Asia/Phnom_Penh"],"KI":["Pacific/Tarawa","Pacific/Kanton","Pacific/Kiritimati"],"KM":["Indian/Comoro"],"KN":["America/St_Kitts"],"KP":["Asia/Pyongyang"],"KR":["Asia/Seoul"],"KW":["Asia/Kuwait"],"KY":["America/Cayman"],"KZ":["Asia/Almaty","Asia/Qyzylorda","Asia/Qostanay","Asia/Aqtobe","Asia/Aqtau","Asia/Atyrau","Asia/Oral"],"LA":["Asia/Vientiane"],"LB":["Asia/Beirut"],"LC":["America/St_Lucia"],"LI":["Europe/Vaduz"],"LK":["Asia/Colombo"],"LR":["Africa/Monrovia"],"LS":["Africa/Maseru"],"LT":["Europe/Vilnius"],"LU":["Europe/Luxembourg"],"LV":["Europe/Riga"],"LY":["Africa/Tripoli"],"MA":["Africa/Casablanca"],"MC":["Europe/Monaco"],"MD":["Europe/Chisinau"],"ME":["Europe/Podgorica"],"MF":["America/Marigot"],"MG":["Indian/Antananarivo"],"MH":["Pacific/Majuro","Pacific/Kwajalein"],"MK":["Europe/Skopje"],"ML":["Africa/Bamako"],"MM":["Asia/Yangon"],"MN":["Asia/Ulaanbaatar","Asia/Hovd"],"MO":["Asia/Macau"],"MP":["Pacific/Saipan"],"MQ":["America/Martinique"],"MR":["Africa/Nouakchott"],"MS":["America/Montserrat"],"MT":["Europe/Malta"],"MU":["Indian/Mauritius"],"MV":["Indian/Maldives"],"MW":["Africa/Blantyre"],"MX":["America/Mexico_City","America/Cancun","America/Merida","America/Monterrey","America/Matamoros","America/Chihuahua","America/Ciudad_Juarez","America/Ojinaga","America/Mazatlan","America/Bahia_Banderas","America/Hermosillo","America/Tijuana"],"MY":["Asia/Kuala_Lumpur","Asia/Kuching"],"MZ":["Africa/Maputo"],"NA":["Africa/Windhoek"],"NC":["Pacific/Noumea"],"NE":["Africa/Niamey"],"NF":["Pacific/Norfolk"],"NG":["Africa/Lagos"],"NI":["America/Managua"],"NL":["Europe/Amsterdam"],"NO":["Europe/Oslo"],"NP":["Asia/Kathmandu"],"NR":["Pacific/Nauru"],"NU":["Pacific/Niue"],"NZ":["Pacific/Auckland","Pacific/Chatham"],"OM":["Asia/Muscat"],"PA":["America/Panama"],"PE":["America/Lima"],"PF":["Pacific/Tahiti","Pacific/Marquesas","Pacific/Gambier"],"PG":["Pacific/Port_Moresby","Pacific/Bougainville"],"PH":["Asia/Manila"],"PK":["Asia/Karachi"],"PL":["Europe/Warsaw"],"PM":["America/Miquelon"],"PN":["Pacific/Pitcairn"],"PR":["America/Puerto_Rico"],"PS":["Asia/Gaza","Asia/Hebron"],"PT":["Europe/Lisbon","Atlantic/Madeira","Atlantic/Azores"],"PW":["Pacific/Palau"],"PY":["America/Asuncion"],"QA":["Asia/Qatar"],"RE":["Indian/Reunion"],"RO":["Europe/Bucharest"],"RS":["Europe/Belgrade"],"RU":["Europe/Kaliningrad","Europe/Moscow","Europe/Kirov","Europe/Volgograd","Europe/Astrakhan","Europe/Saratov","Europe/Ulyanovsk","Europe/Samara","Asia/Yekaterinburg","Asia/Omsk","Asia/Novosibirsk","Asia/Barnaul","Asia/Tomsk","Asia/Novokuznetsk","Asia/Krasnoyarsk","Asia/Irkutsk","Asia/Chita","Asia/Yakutsk","Asia/Khandyga","Asia/Vladivostok","Asia/Ust-Nera","Asia/Magadan","Asia/Sakhalin","Asia/Srednekolymsk","Asia/Kamchatka","Asia/Anadyr"],"RW":["Africa/Kigali"],"SA":["Asia/Riyadh"],"SB":["Pacific/Guadalcanal"],"SC":["Indian/Mahe"],"SD":["Africa/Khartoum"],"SE":["Europe/Stockholm"],"SG":["Asia/Singapore"],"SH":["Atlantic/St_Helena"],"SI":["Europe/Ljubljana"],"SJ":["Arctic/Longyearbyen"],"SK":["Europe/Bratislava"],"SL":["Africa/Freetown"],"SM":["Europe/San_Marino"],"SN":["Africa/Dakar"],"SO":["Africa/Mogadishu"],"SR":["America/Paramaribo"],"SS":["Africa/Juba"],"ST":["Africa/Sao_Tome"],"SV":["America/El_Salvador"],"SX":["America/Lower_Princes"],"SY":["Asia/Damascus"],"SZ":["Africa/Mbabane"],"TC":["America/Grand_Turk"],"TD":["Africa/Ndjamena"],"TF":["Indian/Kerguelen"],"TG":["Africa/Lome"],"TH":["Asia/Bangkok"],"TJ":["Asia/Dushanbe"],"TK":["Pacific/Fakaofo"],"TL":["Asia/Dili"],"TM":["Asia/Ashgabat"],"TN":["Africa/Tunis"],"TO":["Pacific/Tongatapu"],"TR":["Europe/Istanbul"],"TT":["America/Port_of_Spain"],"TV":["Pacific/Funafuti"],"TW":["Asia/Taipei"],"TZ":["Africa/Dar_es_Salaam"],"UA":["Europe/Simferopol","Europe/Kyiv"],"UG":["Africa/Kampala"],"UM":["Pacific/Midway","Pacific/Wake"],"US":["America/New_York","America/Detroit","America/Kentucky/Louisville","America/Kentucky/Monticello","America/Indiana/Indianapolis","America/Indiana/Vincennes","America/Indiana/Winamac","America/Indiana/Marengo","America/Indiana/Petersburg","America/Indiana/Vevay","America/Chicago","America/Indiana/Tell_City","America/Indiana/Knox","America/Menominee","America/North_Dakota/Center","America/North_Dakota/New_Salem","America/North_Dakota/Beulah","America/Denver","America/Boise","America/Phoenix","America/Los_Angeles","America/Anchorage","America/Juneau","America/Sitka","America/Metlakatla","America/Yakutat","America/Nome","America/Adak","Pacific/Honolulu"],"UY":["America/Montevideo"],"UZ":["Asia/Samarkand","Asia/Tashkent"],"VA":["Europe/Vatican"],"VC":["America/St_Vincent"],"VE":["America/Caracas"],"VG":["America/Tortola"],"VI":["America/St_Thomas"],"VN":["Asia/Ho_Chi_Minh"],"VU":["Pacific/Efate"],"WF":["Pacific/Wallis"],"WS":["Pacific/Apia"],"YE":["Asia/Aden"],"YT":["Indian/Mayotte"],"ZA":["Africa/Johannesburg"],"ZM":["Africa/Lusaka"],"ZW":["Africa/Harare"]};
 const instant=Date.UTC(2027,0,20,7,10,0);
 const names=new Intl.DisplayNames(['en'],{type:'region'});
 const countries=Object.keys(countryZones).map(code=>({code,label:names.of(code)||code,zones:countryZones[code]}));
 // India first; every other country in true A–Z order.
 countries.sort((a,b)=>a.code==='IN'?-1:b.code==='IN'?1:a.label.localeCompare(b.label,'en'));
 const flag=code=>[...code.toUpperCase()].map(x=>String.fromCodePoint(127397+x.charCodeAt(0))).join('');
 const zoneName=z=>z.split('/').slice(1).join(' · ').replaceAll('_',' ')||z;
 const section=document.createElement('section');
 section.id='wedding-timezone-countdown';
 section.className='wedding-countdown';
 section.setAttribute('aria-label','Countdown to our wedding');
 section.innerHTML=`
   <div class="wc-ornament" aria-hidden="true">✦ &nbsp; ❦ &nbsp; ✦</div>
   <div class="wc-kicker">THE MOMENT WE SAY FOREVER</div>
   <h3>Counting down to <em>our forever</em></h3>
   <div class="wc-event">Wednesday, 20 January 2027 · 12:40 PM IST</div>
   <div class="wc-loc-header"><span aria-hidden="true">🌐</span> Your time zone</div>
   <div class="wc-location-controls">
    <div class="wc-field wc-combobox">
      <span id="wc-country-label">Choose country</span>
      <button type="button" id="wc-country-trigger" class="wc-country-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="wc-country-options" aria-labelledby="wc-country-label wc-country-chosen">
        <span id="wc-country-chosen">🇮🇳 India</span><span class="wc-chevron" aria-hidden="true">⌄</span>
      </button>
      <div id="wc-country-panel" class="wc-country-panel" hidden>
        <input id="wc-country-search" type="search" placeholder="Search or scroll countries…" autocomplete="off" aria-label="Filter countries" aria-controls="wc-country-options">
        <div id="wc-country-options" class="wc-country-options" role="listbox" aria-label="Countries"></div>
        <p id="wc-country-empty" class="wc-country-empty" hidden>No matching countries</p>
      </div>
      <select id="wc-country" hidden tabindex="-1" aria-hidden="true"></select>
    </div>
    <label class="wc-field wc-city-wrap" id="wc-city-wrap" hidden><span>Choose city / time zone</span><select id="wc-city" aria-label="Choose city or time zone"></select></label>
   </div>
   <button id="wc-detect" class="wc-detect" type="button">⌖ Use my device’s time zone</button>
   <div class="wc-timers" role="timer" aria-label="Time remaining until our wedding">
     <div><strong id="wc-days">00</strong><small>DAYS</small></div>
     <div><strong id="wc-hours">00</strong><small>HOURS</small></div>
     <div><strong id="wc-minutes">00</strong><small>MINS</small></div>
     <div><strong id="wc-seconds">00</strong><small>SECS</small></div>
   </div>
   <div class="wc-local-label">Our wedding moment in <span id="wc-location">India</span></div>
   <div class="wc-local-time" id="wc-time">12:40 PM</div>
   <div class="wc-local-date" id="wc-date">Wednesday, 20 January 2027</div>
   <div class="wc-tip">A single beautiful moment, wherever you are in the world.</div>`;
 back.before(section);
 const el=id=>section.querySelector('#'+id),search=el('wc-country-search'),country=el('wc-country'),city=el('wc-city'),cityWrap=el('wc-city-wrap');
 const trigger=el('wc-country-trigger'),chosen=el('wc-country-chosen'),panel=el('wc-country-panel'),optionsList=el('wc-country-options'),empty=el('wc-country-empty');
 const localTime=el('wc-time'),localDate=el('wc-date'),locationText=el('wc-location');
 const pad=n=>String(n).padStart(2,'0');
 let selectedZone='Asia/Kolkata';
 const setZone=(zone,label)=>{
   try{
    const t=new Date(instant);
    const time=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'numeric',minute:'2-digit',hour12:true}).format(t);
    const date=new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(t);
    selectedZone=zone;locationText.textContent=label;localTime.textContent=time;localDate.textContent=date;
   }catch(e){selectedZone='Asia/Kolkata';locationText.textContent='India';localTime.textContent='12:40 PM';localDate.textContent='Wednesday, 20 January 2027';}
 };
 const updateCountry=()=>{
   const item=countries.find(x=>x.code===country.value);if(!item)return;
   city.replaceChildren();item.zones.forEach(tz=>city.add(new Option(zoneName(tz),tz)));
   cityWrap.hidden=item.zones.length<2;
   const z=item.code==='IN'?'Asia/Kolkata':(item.zones.includes(selectedZone)?selectedZone:item.zones[0]);
   city.value=z;setZone(z,item.label+(item.zones.length>1?' · '+zoneName(z):''));
 };
 // The searchable dropdown is one control: opening it always shows all countries.
 // The original hidden select remains the single source of truth for time-zone logic.
 let countryOpen=false;
 const closeCountry=()=>{
   countryOpen=false;panel.hidden=true;
   trigger.setAttribute('aria-expanded','false');
   search.value='';
 };
 const renderCountryOptions=(query='')=>{
   optionsList.replaceChildren();
   const q=query.trim().toLocaleLowerCase('en');
   const matches=countries.filter(x=>!q||x.label.toLocaleLowerCase('en').includes(q)||x.code.toLowerCase().includes(q));
   empty.hidden=matches.length>0;
   const fragment=document.createDocumentFragment();
   matches.forEach(item=>{
     const option=document.createElement('button');
     option.type='button';
     option.className='wc-country-option';
     option.setAttribute('role','option');
     option.setAttribute('aria-selected',String(item.code===country.value));
     option.dataset.code=item.code;
     option.textContent=flag(item.code)+' '+item.label;
     fragment.appendChild(option);
   });
   optionsList.appendChild(fragment);
   optionsList.scrollTop=0;
 };
 const chooseCountry=code=>{
   country.value=code;
   updateCountry();
   const item=countries.find(x=>x.code===code);
   if(item)chosen.textContent=flag(item.code)+' '+item.label;
   closeCountry();
   trigger.focus({preventScroll:true});
 };
 const openCountry=()=>{
   countryOpen=true;panel.hidden=false;
   trigger.setAttribute('aria-expanded','true');
   search.value='';
   renderCountryOptions('');
   search.focus({preventScroll:true});
 };
 trigger.addEventListener('click',()=>countryOpen?closeCountry():openCountry());
 search.addEventListener('input',()=>renderCountryOptions(search.value));
 search.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();closeCountry();trigger.focus({preventScroll:true})}
   if(e.key==='Enter'){
     const first=optionsList.querySelector('[data-code]');
     if(first){e.preventDefault();chooseCountry(first.dataset.code)}
   }
   if(e.key==='ArrowDown'){
     const first=optionsList.querySelector('[data-code]');
     if(first){e.preventDefault();first.focus()}
   }
 });
 optionsList.addEventListener('click',e=>{
   const target=e.target.closest('[data-code]');
   if(target)chooseCountry(target.dataset.code);
 });
 optionsList.addEventListener('keydown',e=>{
   const items=[...optionsList.querySelectorAll('[data-code]')];
   const i=items.indexOf(document.activeElement);
   if(e.key==='Escape'){closeCountry();trigger.focus({preventScroll:true})}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(i>=0)chooseCountry(items[i].dataset.code)}
   if(e.key==='ArrowDown'&&items[i+1]){e.preventDefault();items[i+1].focus()}
   if(e.key==='ArrowUp'){e.preventDefault();if(items[i-1])items[i-1].focus();else search.focus()}
 });
 document.addEventListener('pointerdown',e=>{if(countryOpen&&!section.querySelector('.wc-combobox').contains(e.target))closeCountry()});
 document.addEventListener('keydown',e=>{if(countryOpen&&e.key==='Escape'){closeCountry();trigger.focus({preventScroll:true})}});
 country.addEventListener('change',()=>{
   const item=countries.find(x=>x.code===country.value);
   if(item){updateCountry();chosen.textContent=flag(item.code)+' '+item.label}
   closeCountry();
 });
 city.addEventListener('change',()=>{const x=countries.find(x=>x.code===country.value);if(x)setZone(city.value,x.label+' · '+zoneName(city.value))});
 el('wc-detect').addEventListener('click',()=>{
   const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata';
   const item=countries.find(x=>x.zones.includes(zone))||(zone==='Asia/Calcutta'?countries.find(x=>x.code==='IN'):null);
   if(item){country.value=item.code;updateCountry();chosen.textContent=flag(item.code)+' '+item.label;closeCountry();if(item.zones.includes(zone)){city.value=zone;setZone(zone,item.label+(item.zones.length>1?' · '+zoneName(zone):''))}}
   else setZone(zone,zoneName(zone));
 });
 const tick=()=>{
   const delta=Math.max(0,instant-Date.now()),total=Math.floor(delta/1000);
   el('wc-days').textContent=String(Math.floor(total/86400));
   el('wc-hours').textContent=pad(Math.floor(total%86400/3600));
   el('wc-minutes').textContent=pad(Math.floor(total%3600/60));
   el('wc-seconds').textContent=pad(total%60);
   if(!delta)section.querySelector('.wc-kicker').textContent='OUR FOREVER HAS BEGUN';
 };
 countries.forEach(x=>country.add(new Option(flag(x.code)+' '+x.label,x.code)));
 country.value='IN';updateCountry();chosen.textContent='🇮🇳 India';tick();
 setInterval(tick,1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
})();

})();