#!/usr/bin/env python3
"""Small, repeatable deployment enhancements for the approved wedding site."""
from pathlib import Path
import re

site = Path("index.html")
html = site.read_text(encoding="utf-8")
original_size = len(html.encode("utf-8"))
old = '<p class="memory-kicker">MADHU &amp; PRUTHVI RAJ · OUR LITTLE STORY</p>'
new = '<p class="memory-kicker"><span>MADHU &amp; PRUTHVI RAJ</span><span>OUR LITTLE STORY</span></p>'
if old in html:
    html = html.replace(old, new, 1)
elif new not in html:
    raise RuntimeError("Gallery heading not found; update the patch")

old = 'id="wbDirections" rel="noopener noreferrer" target="_blank">VIEW DIRECTIONS <span aria-hidden="true">↗</span>'
new = 'id="wbDirections" rel="noopener noreferrer" target="_blank"><svg class="wb-pin-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>VIEW DIRECTIONS <span aria-hidden="true">↗</span>'
if old in html:
    html = html.replace(old, new, 1)
elif new not in html:
    raise RuntimeError("Directions anchor not found; update the patch")

style = """
/* Approved enhancement set 1-4, 20 Dec 2026. */
.wb-directions .wb-pin-icon{width:18px;height:18px;flex:none;color:currentColor;vertical-align:middle}
.memory-kicker span{display:block}
.memory-kicker span+span{margin-top:5px}
.story .chapter-text p:not(.kicker),
.moment .chapter-inner p:not(.kicker),
.memories .memory-intro,
.memories .memory-guide,
.memories .memory-outro,
.finale .chapter-inner p:not(.kicker),
.memories .memory-kicker,
.story .kicker,
.finale .kicker{color:#fff1dd!important;opacity:1!important;text-shadow:0 1px 3px rgba(20,4,9,.35)}
.memories .memory-kicker{color:#f7dfb2!important}
@media(max-width:650px){
  #theatre .invite .couple-stage{
    width:min(96vw,480px);
    height:clamp(280px,63svh,650px);
    max-height:calc(100svh - 250px);
    margin-top:8px;
  }
  #theatre .invite .date{
    font-size:clamp(12px,3.25vw,15px);
    letter-spacing:.11em;
    line-height:1.3;
    margin-top:8px;
  }
  #theatre .next{bottom:12px}
}
@media(max-height:700px) and (max-width:650px){
  #theatre .invite .couple-stage{height:56svh;max-height:calc(100svh - 230px)}
}

/* Critical parent-container fix: the legacy #details has 20px horizontal
   padding, leaving the entire cream and burgundy sections boxed in. */
@media (max-width:650px){
  #details{
    box-sizing:border-box!important;
    width:100%!important;
    max-width:100%!important;
    padding-left:0!important;
    padding-right:0!important;
  }
}
/* Responsive width correction: remove excessive nested margins on phones.
   Keep the existing gold frame SVGs, decorative typography and content intact. */
@media (max-width:650px){
  .chapter.introduction,
  .chapter.story,
  .chapter.moment,
  .chapter.events,
  .chapter.memories,
  .chapter.finale{
    padding-left:6px!important;
    padding-right:6px!important;
  }
  .introduction .chapter-inner,
  .story .chapter-inner,
  .moment .chapter-inner,
  .events .chapter-inner,
  .memories .chapter-inner,
  .finale .chapter-inner{
    width:100%!important;
    max-width:100%!important;
    padding-left:clamp(26px,6.5vw,34px)!important;
    padding-right:clamp(26px,6.5vw,34px)!important;
  }
  .introduction .chapter-inner::before,
  .story .chapter-inner::before,
  .moment .chapter-inner::before,
  .events .chapter-inner::before,
  .memories .chapter-inner::before,
  .finale .chapter-inner::before{
    inset:7px!important;
  }
  .introduction .chapter-inner::after,
  .story .chapter-inner::after,
  .moment .chapter-inner::after,
  .events .chapter-inner::after,
  .memories .chapter-inner::after,
  .finale .chapter-inner::after{
    inset:3px!important;
  }
}
"""
marker = "/* Approved enhancement set 1-4, 20 Dec 2026. */"
if marker not in html:
    if html.count("</style>") != 1:
        raise RuntimeError("Expected one closing style tag")
    html = html.replace("</style>", style + "\n</style>", 1)

assert html.count('class="wb-pin-icon"') == 1
assert 'MADHU &amp; PRUTHVI RAJ</span><span>OUR LITTLE STORY' in html
assert html.count("data:image/") >= 10
assert 'src="music.mp3"' in html

# Gallery enhancements: applied during GitHub Pages build, not to source media.
gallery_marker = "/* Story Gallery V2: varied cinematic reveals and photo-specific framing."
if gallery_marker not in html:
    gallery_css = r'''
/* Story Gallery V2: varied cinematic reveals and photo-specific framing.
   All eight original embedded image sources are preserved unchanged. */
#memoryStage{isolation:isolate}
#memoryStage .memory-slide.is-exiting{
  opacity:1!important;visibility:visible!important;transform:none!important;
  pointer-events:none!important;z-index:1!important;transition:none!important;
}
#memoryStage .memory-slide.is-current.memory-revealing{
  opacity:1!important;visibility:visible!important;transform:none!important;
  z-index:3!important;transition:none!important;
  animation-duration:1050ms;animation-timing-function:cubic-bezier(.2,.68,.16,1);
  animation-fill-mode:both;
}
#memoryStage .memory-slide.memory-revealing.reveal-heart{animation-name:memRevealHeart}
#memoryStage .memory-slide.memory-revealing.reveal-hands{animation-name:memRevealHands}
#memoryStage .memory-slide.memory-revealing.reveal-petals{animation-name:memRevealPetals}
#memoryStage .memory-slide.memory-revealing.reveal-journey{animation-name:memRevealJourney}
#memoryStage .memory-slide.memory-revealing.reveal-rings{animation-name:memRevealRings}
#memoryStage .memory-slide.memory-revealing.reveal-ribbon{animation-name:memRevealRibbon}
#memoryStage .memory-slide.memory-revealing.reveal-stardust{animation-name:memRevealStardust}
@keyframes memRevealHeart{
  0%{clip-path:circle(0% at 50% 50%);opacity:.65;filter:brightness(1.12)}
  55%{clip-path:circle(39% at 50% 50%);opacity:1}
  100%{clip-path:circle(78% at 50% 50%);opacity:1;filter:none}
}
@keyframes memRevealHands{
  0%{clip-path:inset(0 50% 0 50% round 18%);opacity:.5}
  50%{clip-path:inset(0 20% 0 20% round 12%);opacity:1}
  100%{clip-path:inset(0 0 0 0);opacity:1}
}
@keyframes memRevealPetals{
  0%{clip-path:ellipse(5% 8% at 50% 50%);opacity:.7}
  65%{clip-path:ellipse(58% 65% at 50% 50%);opacity:1}
  100%{clip-path:ellipse(80% 85% at 50% 50%);opacity:1}
}
@keyframes memRevealJourney{
  0%{clip-path:polygon(0 100%,0 100%,0 100%,0 100%);opacity:.6}
  56%{clip-path:polygon(0 48%,55% 0,100% 52%,45% 100%);opacity:1}
  100%{clip-path:polygon(0 0,100% 0,100% 100%,0 100%);opacity:1}
}
@keyframes memRevealRings{
  0%{clip-path:circle(0% at 48% 50%);opacity:.65}
  48%{clip-path:circle(37% at 48% 50%);opacity:1}
  100%{clip-path:circle(80% at 48% 50%);opacity:1}
}
@keyframes memRevealRibbon{
  0%{clip-path:inset(0 100% 0 0);opacity:.7}
  50%{clip-path:inset(0 46% 0 0);opacity:1}
  100%{clip-path:inset(0 0 0 0);opacity:1}
}
@keyframes memRevealStardust{
  0%{opacity:0;filter:brightness(1.7) blur(5px);transform:scale(.96)}
  55%{opacity:.84;filter:brightness(1.15) blur(1px)}
  100%{opacity:1;filter:none;transform:scale(1)}
}
#memoryStage .memory-magic{
  position:absolute;left:0;top:0;width:100%;height:70%;z-index:8;
  display:grid;place-items:center;pointer-events:none;
  overflow:hidden;opacity:0;animation:memMagicFlicker 1050ms ease-out both;
}
#memoryStage .memory-magic svg{
  width:clamp(110px,50%,230px);height:auto;
  overflow:visible;filter:drop-shadow(0 2px 11px rgba(255,220,142,.5));
}
#memoryStage .memory-magic path,#memoryStage .memory-magic circle,#memoryStage .memory-magic ellipse{
  fill:none;stroke:#f7d58c;stroke-width:2.5;stroke-linecap:round;
  stroke-linejoin:round;stroke-dasharray:650;stroke-dashoffset:650;
  animation:memGoldTrace 1050ms cubic-bezier(.18,.7,.2,1) both;
}
#memoryStage .memory-magic circle,#memoryStage .memory-magic ellipse{stroke-width:2}
@keyframes memGoldTrace{
  0%{stroke-dashoffset:650;opacity:0}
  25%{opacity:1}
  70%{stroke-dashoffset:0;opacity:1}
  100%{stroke-dashoffset:-70;opacity:0}
}
@keyframes memMagicFlicker{
  0%,100%{opacity:0;transform:scale(.9)}
  32%,68%{opacity:1;transform:scale(1)}
}
@media(prefers-reduced-motion:reduce){
  #memoryStage .memory-slide.is-current.memory-revealing,
  #memoryStage .memory-magic,
  #memoryStage .memory-magic *{animation:none!important}
  #memoryStage .memory-slide.is-current.memory-revealing{clip-path:none!important}
}
/* 04 / 08: keep both faces within the visible frame while prioritizing the couple.
   No scale transforms: object-position chooses a lower region of the original portrait. */
#memoryStage [data-memory-index="3"] .memory-photo{
  object-fit:cover!important;
  object-position:center 82%!important;
  transform:none!important;
  transform-origin:center center!important;
}
/* 05 / 08: fit the portrait naturally, rather than cropping tightly into faces. */
#memoryStage [data-memory-index="4"] .memory-photo{
  object-fit:contain!important;object-position:center center!important;
  transform:none!important;max-height:100%!important;
}
'''
    html = html.replace("</style>", gallery_css + "\n</style>", 1)
gallery_old = "/* Eight-photo story gallery: pointer-based swiping while preserving natural vertical scroll. */"
gallery_new = "/* Eight-photo story gallery: cinematic reveals, with seven distinct transitions. */"
if gallery_old in html:
    start = html.index(gallery_old)
    end = html.index("\n})();", start) + len("\n})();")
    gallery_js = r'''/* Eight-photo story gallery: cinematic reveals, with seven distinct transitions. */
(()=>{
  const stage=document.getElementById('memoryStage');
  if(!stage)return;
  const cards=Array.from(stage.querySelectorAll('.memory-slide'));
  const dots=Array.from(document.querySelectorAll('[data-memory-dot]'));
  const prev=document.getElementById('memoryPrev'),next=document.getElementById('memoryNext');
  const counter=document.getElementById('memoryCounter');
  const progress=document.getElementById('memoryProgress');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const names=['heart','hands','petals','journey','rings','ribbon','stardust'];
  const artwork={
    heart:'<path d="M180 187 C155 164 93 118 93 81 C93 40 148 27 180 69 C212 27 267 40 267 81 C267 118 205 164 180 187Z"/>',
    hands:'<path d="M28 146 Q70 123 102 139 L132 121 Q148 111 157 125 L169 142 L187 134 Q198 131 204 142 L190 159 L159 174 Q142 181 122 173 L89 159 L36 169"/><path d="M332 146 Q291 123 260 139 L227 121 Q211 111 202 125 L191 142 L172 136 Q162 133 156 144 L176 160 L203 174 Q221 181 240 173 L271 159 L323 169"/>',
    petals:'<path d="M180 52 Q120 112 180 194 Q240 112 180 52Z"/><path d="M180 122 Q100 64 73 139 Q119 186 180 122Z"/><path d="M180 122 Q260 64 287 139 Q241 186 180 122Z"/>',
    journey:'<path d="M38 185 Q89 61 156 136 T322 56"/><circle cx="38" cy="185" r="8"/><circle cx="322" cy="56" r="8"/>',
    rings:'<circle cx="148" cy="117" r="58"/><circle cx="212" cy="117" r="58"/><path d="M148 51 L160 38 L172 51 L160 64Z"/>',
    ribbon:'<path d="M20 150 Q95 20 173 121 T338 76"/><path d="M20 174 Q95 44 173 145 T338 100"/>',
    stardust:'<path d="M180 36 L191 102 L255 114 L191 127 L180 193 L169 127 L105 114 L169 102Z"/><circle cx="88" cy="65" r="5"/><circle cx="285" cy="72" r="5"/><circle cx="290" cy="163" r="4"/>'
  };
  let current=0,start=null,busy=false,finishTimer=null;
  function settle(oldCard,newCard,index,magic){
    clearTimeout(finishTimer);
    oldCard.classList.remove('is-current','is-exiting');
    newCard.classList.remove('memory-revealing',...names.map(n=>'reveal-'+n));
    newCard.style.removeProperty('clip-path');
    if(magic&&magic.parentNode)magic.remove();
    cards.forEach((card,i)=>{card.classList.toggle('is-current',i===index);card.classList.toggle('is-before',i<index);card.setAttribute('aria-hidden',i===index?'false':'true')});
    busy=false;
  }
  function show(index){
    index=Math.max(0,Math.min(cards.length-1,index));
    if(index===current||busy)return;
    const previous=current,oldCard=cards[previous],newCard=cards[index];
    const theme=names[Math.min(previous,index)%names.length];
    current=index;
    dots.forEach((dot,i)=>{dot.classList.toggle('is-active',i===current);if(i===current)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current')});
    counter.textContent=String(current+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    progress.setAttribute('aria-label','Photograph '+(current+1)+' of '+cards.length);
    prev.disabled=current===0;next.disabled=current===cards.length-1;
    if(reduced.matches){settle(oldCard,newCard,index,null);return}
    busy=true;
    oldCard.classList.add('is-exiting');
    newCard.classList.add('is-current','memory-revealing','reveal-'+theme);
    newCard.setAttribute('aria-hidden','false');
    oldCard.setAttribute('aria-hidden','true');
    const magic=document.createElement('div');
    magic.className='memory-magic memory-magic--'+theme;
    magic.setAttribute('aria-hidden','true');
    magic.innerHTML='<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg">'+artwork[theme]+'</svg>';
    const photo=newCard.querySelector('.memory-photo-area');
    magic.style.height=photo.offsetHeight+'px';
    stage.appendChild(magic);
    finishTimer=setTimeout(()=>settle(oldCard,newCard,index,magic),1090);
  }
  prev.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>show(current+1));
  dots.forEach(dot=>dot.addEventListener('click',()=>show(Number(dot.dataset.memoryDot))));
  stage.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    const rect=stage.getBoundingClientRect();
    if(e.clientX<rect.left+20||e.clientX>rect.right-20)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  stage.addEventListener('pointerup',e=>{
    if(!start||e.pointerId!==start.id)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.15)show(current+(dx<0?1:-1));
  });
  stage.addEventListener('pointercancel',()=>{start=null});
  stage.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}
    if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}
  });
})();
'''
    html = html[:start] + gallery_js + html[end:]
elif gallery_new not in html:
    raise RuntimeError("Could not identify the photo gallery script")

assert html.count("memory-magic--") >= 1
assert html.count('data-memory-index="3"') >= 1
assert html.count('data-memory-index="4"') >= 1

# Include lightweight UX enhancements after the approved base markup/scripts.
# Separate files preserve the original embedded media and simplify future updates.
# Stamp each asset URL with a content-based version. This prevents mobile browsers
# and WhatsApp's in-app browser from reusing stale CSS and JavaScript after deploy.
# The original asset files and base GitHub Pages URL remain unchanged.
import hashlib
def asset_version(filename):
    return hashlib.sha256(Path(filename).read_bytes()).hexdigest()[:12]

css_version = asset_version("site_v2.css")
js_version = asset_version("site_v2.js")
css_url = f"site_v2.css?v={css_version}"
js_url = f"site_v2.js?v={js_version}"
if 'href="site_v2.css"' not in html and 'href="site_v2.css?v=' not in html:
    if html.count("</head>") != 1:
        raise RuntimeError("Unexpected document head")
    html = html.replace("</head>", f'<link rel="stylesheet" href="{css_url}"/>\n<script>if("scrollRestoration" in history){{history.scrollRestoration="manual"}};window.scrollTo(0,0)</script>\n</head>', 1)
if 'src="site_v2.js"' not in html and 'src="site_v2.js?v=' not in html:
    if html.count("</body>") != 1:
        raise RuntimeError("Unexpected document body")
    html = html.replace("</body>", f'<script src="{js_url}" defer></script>\n</body>', 1)

site.write_text(html, encoding="utf-8")
print(f"Enhanced website: {original_size:,} to {site.stat().st_size:,} bytes; media unmodified.")
