(function(){
  'use strict';
  if (/iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)) {
    document.documentElement.classList.add('ios');
    document.getElementById('apple').hidden=false;
  }
})();
