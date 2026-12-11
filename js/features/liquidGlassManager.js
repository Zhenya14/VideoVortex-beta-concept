(function (global) {
  'use strict';

  const memory = navigator.deviceMemory;

  const enoughRAM =
    typeof memory === 'number' && memory >= 4;

  const supportsBlur =
    typeof CSS !== 'undefined' &&
    (
      CSS.supports('backdrop-filter', 'blur(10px)') ||
      CSS.supports('-webkit-backdrop-filter', 'blur(10px)')
    );

  const supported = enoughRAM && supportsBlur;

  global.VVLiquidGlass = {
    supported,
    enoughRAM,
    supportsBlur
  };

  document.body.classList.toggle(
    'no-liquid-glass',
    !supported ||
    localStorage.getItem('vv_liquid-glass') === 'false'
  );

  console.table({
    RAM: memory ?? 'невідомо',
    enoughRAM,
    supportsBlur,
    supported
  });

})(window);