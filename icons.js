'use strict';
// Playbank icon set: original line icons on a 24x24 grid, 1.8 stroke, round caps and joins.
// Each value is a complete inline SVG string. The root sets fill="none"; closed shapes can be
// tinted from CSS (svg{fill:...}), while open strokes carry their own fill="none".
(function () {
  var open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var N = ' fill="none"';
  var paths = {
    home: '<path d="M4.5 10.2V19a1.5 1.5 0 0 0 1.5 1.5h3.5v-5.5h5v5.5H18a1.5 1.5 0 0 0 1.5-1.5v-8.8"/><path d="M2.5 11.5 12 3.5l9.5 8"' + N + '/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6.5 15h4"' + N + '/>',
    chart: '<path d="M3.5 3.5v15.5a1.5 1.5 0 0 0 1.5 1.5h15.5"' + N + '/><path d="m7.5 15 3.5-4 3 2.5 5-6"' + N + '/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"' + N + '/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    transfer: '<path d="M7.5 3.5 4 7l3.5 3.5M4 7h16M16.5 13.5 20 17l-3.5 3.5M20 17H4"' + N + '/>',
    send: '<path d="M20.5 3.5 3.5 10l7 3.5 3.5 7z"/><path d="m20.5 3.5-10 10"' + N + '/>',
    deposit: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5"' + N + '/><path d="M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15"' + N + '/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M10.2 5.7A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.5M6.5 6.6C4 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5a9.3 9.3 0 0 0 5.4-1.7M9.9 9.9a3 3 0 0 0 4.2 4.2M3.5 3.5l17 17"' + N + '/>',
    plus: '<path d="M12 5v14M5 12h14"' + N + '/>',
    chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"' + N + '/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"' + N + '/>',
    bag: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10.5v-4a3 3 0 0 1 6 0v4"' + N + '/>',
    food: '<path d="M7 3.5v17.5M4.5 3.5V8a2.5 2.5 0 0 0 5 0V3.5M17.5 21V3.5C15.3 3.5 14 6 14 9.5V14h3.5"' + N + '/>',
    car: '<path d="M5 16.5H3.5V12l2-5.5h13l2 5.5v4.5H19M9 16.5h6M3.5 12h17"' + N + '/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/>',
    paycheck: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"' + N + '/>',
    bank: '<path d="M3 9.5 12 4l9 5.5z"/><path d="M5.5 12.5v5M10 12.5v5M14 12.5v5M18.5 12.5v5M3 20.5h18"' + N + '/>',
    piggy: '<path d="M5 12.5c0-3.6 3.4-6.5 7.5-6.5 2.8 0 5.2 1.3 6.5 3.3h1.5v4.4h-1.6a6.6 6.6 0 0 1-2.4 2.9v2.9h-3v-1.6a9 9 0 0 1-2 0v1.6h-3v-2.9a6.2 6.2 0 0 1-3.5-4.1z"/><path d="M10.5 9h3M5 12.5H3.5"' + N + '/>',
    plane: '<path d="M21 3.5c-1-.6-2.4-.3-3.4.6L14 7.5 5.5 5 3.8 6.6l6.7 4.2-3.2 3.4-3-.6L3 14.9l3.6 2.5 2.5 3.6 1.3-1.3-.6-3 3.4-3.2 4.2 6.7 1.6-1.7L16.5 10l3.4-3.6c.9-1 1.2-2.4.6-3.4z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"' + N + '/>',
    photo: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m3.5 17.5 5-4.5 3.5 3 3-2.5 5.5 4.5"' + N + '/>',
    // Extras beyond the shared list (safe to ignore): success tick, back chevron, minus.
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"' + N + '/>',
    back: '<path d="M15 5.5 8.5 12l6.5 6.5"' + N + '/>',
    minus: '<path d="M5 12h14"' + N + '/>'
  };
  var out = {};
  Object.keys(paths).forEach(function (k) { out[k] = open + paths[k] + '</svg>'; });
  window.ICONS = Object.freeze(out);
})();
