(function(){
  'use strict';
  const paths={
   pip:'<rect x="2.5" y="4" width="19" height="16" rx="2.4"/><rect x="10.8" y="11" width="8" height="6" rx=".8" stroke="none" fill="currentColor"/><path d="m5.4 7.3 3 3m-2.9 0h3v-3"/>',
   mark:'<path fill="#ffdea1" stroke="none" d="M20.3 6A16.6 16.6 0 0 0 7.8 32.9 17.5 17.5 0 0 1 31 9 16 16 0 0 0 20.3 6Z"/><path fill="#ffdda1" stroke="none" d="M2 15c7 2 13 5 17 8 5-6 10-10 21-12-6 4-11 9-13 14l-8 1-9 6 6-8A44 44 0 0 0 2 15Z"/><path d="M6 35c8 0 13-7 19-6 3 0 5 1 8 0m-18 7c9-5 12 1 20-4" stroke="#ffdea1" stroke-width="1.8"/><path d="m31 1 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#ffdea1" stroke="none"/>',
   duel:'<path d="m14.7 6.6 6.1-3.7-.8 4.5-10.2 10-3.3-3.3L12 9m-7.3 3.5 7 6.9m-4.1-2.8-4.3 4.3m-1-1 2.1 2.1"/><path d="M9.2 7 3 2.9l.8 4.5 4 3.9m6 2.6 2.7 2.7 4.1 4.2m-1.3 1.1 2.3-2.3m-9.1-.1 7.2-7.1"/>',
   koi:'<path d="M19.3 3.4C15.7 1 6.6 6.2 7.8 14.5l1.7 1.7c7.9 1.7 13.9-8 11.6-12.4L19.3 3.4Zm-7.5 2.9c.1 2.1 3.7 5.7 6.5 5.8M6.6 10.7l-3.4-.9 1.9-2.1 4.6-.6M14.1 17l.7 3.6 2.2-2.1.6-3.9M8 15c-2-1.1-4.1-.6-6 1.2 3 .1 5.4.3 5.1 5.7 2.1-1.5 3.3-4.2.9-6.9Z"/><circle cx="17.1" cy="6.9" r="1" fill="currentColor" stroke="none"/>',
   petal:'<path d="M12 1.6c2.9 0 4.6 4.2 3.1 7.1 3.2-2.5 7.3-1.1 7.3 1.6 0 2.2-2.3 4.2-6 3.9 3.5 1.9 3.8 6.3 1.2 7.1-2.1.7-4.7-.8-5.6-4.2-.9 3.4-3.5 4.9-5.6 4.2-2.6-.8-2.3-5.2 1.2-7.1-3.7.3-6-1.7-6-3.9 0-2.7 4.1-4.1 7.3-1.6C7.4 5.8 9.1 1.6 12 1.6Z"/><circle cx="12" cy="12.2" r="1.9"/>',
   lantern:'<path d="M8 3.3h8M5.3 5c3.8-1 9.6-1 13.4 0 1.6 3 1.3 7.7-1.5 11.4H6.8C4 12.7 3.7 8 5.3 5ZM8 19h8m-4 0v3M9.2 5c-.8 4.2-.5 7.8.6 11m5-11c.8 4.2.5 7.8-.6 11M5 8h14"/>',
   plus:'<path d="M5 12h14M12 5v14"/><circle cx="12" cy="12" r="9.6"/>',
   pause:'<path d="M8 5v14M16 5v14" stroke-width="3.25"/>',
   play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
   tune:'<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
   down:'<path d="m5 9 7 7 7-7"/>',
   up:'<path d="m5 15 7-7 7 7"/>',
   back:'<path d="m14 5-7 7 7 7"/>',
   next:'<path d="m10 6 6 6-6 6"/>',
   clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
   expand:'<path d="M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5"/>',
   shrink:'<path d="M4 9h5V4m11 5h-5V4m0 16v-5h5M9 20v-5H4"/>',
   layers:'<path d="m2 8 10-5 10 5-10 5L2 8Zm.4 4.6 9.6 4.7 9.6-4.7M2.4 17l9.6 4.7 9.6-4.7"/>',
   window:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M3 9h18M6.3 6.5h.1m2.7 0h.1"/>',
   scan:'<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3M2.5 12h19"/><path d="M7 8v1m10 6v1"/>',
   check:'<path d="m4 13 5 5L20 6"/>',
   close:'<path d="M6 6l12 12M6 18 18 6"/>',
   pen:'<path d="m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4M4 16l4 4"/>',
   lake:'<path d="M3 15 9 6l6 9H3Zm8-7 3-5 7 12h-6M3 19q2-2 5 0 3 2 6 0 3-2 7 0"/>',
   mirror:'<rect x="2.5" y="3.5" width="19" height="14" rx="2.5"/><path d="M12 18v3m-5 0h10M8 12l4-4 4 4M12 8v7"/>',
   copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
   undo:'<path d="m9 5-6 5 6 5M3 10h12a5 5 0 0 1 0 10h-4"/>',
   bin:'<path d="M3 6h18M9 6V3h6v3M5 7l1 13h12l1-13M10 10v7m4-7v7"/>',
   clear:'<path d="m2 12 10-6 10 6-10 6-10-6Z"/><path d="m3 16 9 5 9-5M12 6V2m-2 2 2-2 2 2"/>',
   eye:'<path d="M2 12c5.5-9 14.5-9 20 0-5.5 9-14.5 9-20 0Z"/><circle cx="12" cy="12" r="3"/>',
   off:'<path d="M3 3l18 18M10 5c4.4-.9 9 1.7 12 7a19 19 0 0 1-3.1 3.9M6.1 6.5C4 8 3 10 2 12c3.8 6.2 9.5 8.4 15 5.3M10 10a3 3 0 0 0 4 4"/>',
   home:'<path d="M3 10.5 12 3l9 7.5V20H3Z"/><path d="M10 20v-6h4v6"/>'
  };
  function svg(n){
    return '<svg aria-hidden="true" viewBox="0 0 '+(n==='mark'?'42 40':'24 24')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[n]+'</svg>';
  }
  function icons(root){
    root.querySelectorAll('[data-icon]').forEach(function(el){el.innerHTML=svg(el.dataset.icon)});
  }
  window.icons=icons;
  window.svgIcon=svg;
  icons(document);
})();
