/**
 * effects.js — Efeito de inclinação 3D na carta (mouse tilt)
 * Expõe funções em window.PokeApp.effects
 */

window.PokeApp = window.PokeApp || {};

window.PokeApp.effects = (function () {
  function initTiltEffect(element, options) {
    if (!element) return;
    var maxDeg = (options && options.maxDeg) || 12;
    var scale  = (options && options.scale)  || 1.02;

    element.addEventListener('mousemove', function (e) {
      var rect    = element.getBoundingClientRect();
      var x       = e.clientX - rect.left - rect.width  / 2;
      var y       = e.clientY - rect.top  - rect.height / 2;
      var rotateX = -(y / rect.height) * maxDeg;
      var rotateY =  (x / rect.width)  * maxDeg;
      element.style.transform =
        'rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale(' + scale + ')';
    });

    element.addEventListener('mouseleave', function () {
      element.style.transform = 'rotateX(0) rotateY(0) scale(1)';
    });
  }

  return { initTiltEffect };
})();
