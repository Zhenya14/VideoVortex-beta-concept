(function (global) {
  'use strict';

  const memory = navigator.deviceMemory;
const platform = navigator.userAgentData?.platform || navigator.userAgent || '';
  const isWindows = /win/i.test(platform);
  const enoughRAM =
    typeof memory === 'number' && memory >= 4;

  const supportsBlur =
    typeof CSS !== 'undefined' &&
    (
      CSS.supports('backdrop-filter', 'blur(10px)') ||
      CSS.supports('-webkit-backdrop-filter', 'blur(10px)')
    );

  const supported = enoughRAM && supportsBlur && !isWindows;

  const liquidGlass = {
    supported,
    enoughRAM,
    supportsBlur
  };

  global.VV = global.VV || {};
  global.VV.LiquidGlass = liquidGlass;
  global.VVLiquidGlass = liquidGlass;

  document.body.classList.toggle(
    'no-liquid-glass',
    !supported ||
    localStorage.getItem('vv_liquid-glass') === 'false'
  );

  console.table({
    RAM: memory ?? 'невідомо',
    enoughRAM,
    isWindows,
    supportsBlur,
    supported
  });

})(window);