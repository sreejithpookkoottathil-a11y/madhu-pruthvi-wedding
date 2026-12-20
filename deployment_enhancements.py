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
site.write_text(html, encoding="utf-8")
print(f"Enhanced website: {original_size:,} to {site.stat().st_size:,} bytes; media unmodified.")
