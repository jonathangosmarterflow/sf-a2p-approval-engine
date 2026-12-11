/* logo.js: THE ONE PLACE the Smarter Flow icon lives on the preview pages.
   Every page writes its lockup as
     <span class="sf-lockup" aria-label="Smarter Flow"><span class="sf-word"><b>Smarter</b><i>Flow</i></span></span>
   and this script puts the icon in front of the words, and sets the tab icon from the same drawing.
   To try another icon: change ICON below (a 64 by 64 drawing; "currentColor" is the text color, "ACCENT" the brand
   blue, MASKID is replaced by a unique id so several icons can sit on one page). Nothing else needs to change.
   The drawing below is the staged Setpoint Ring from our source file unchanged. */
(function () {
  var ICON =
    '<mask id="MASKID" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">' +
    '<circle cx="32" cy="32" r="21.5" fill="none" stroke="#fff" stroke-width="13"/>' +
    '<circle cx="47.2" cy="16.8" r="11.7" fill="#000"/></mask>' +
    '<rect width="64" height="64" fill="currentColor" mask="url(#MASKID)"/>' +
    '<circle cx="47.2" cy="16.8" r="7.5" fill="ACCENT"/>';
  var n = 0;
  function svg(color, accent, id) {
    return ICON.replace(/MASKID/g, id).replace(/currentColor/g, color).replace(/ACCENT/g, accent);
  }
  function fill() {
    var all = document.querySelectorAll('.sf-lockup');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.querySelector('.sf-icon')) continue;
      n++;
      var holder = document.createElement('span');
      holder.innerHTML = '<svg class="sf-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        svg('currentColor', 'var(--sf-accent)', 'sfm' + n) + '</svg>';
      el.insertBefore(holder.firstChild, el.firstChild);
    }
    /* the tab icon: the same drawing on the near-black tile */
    try {
      var NS = 'http://www.w3.org/2000/svg';
      var tile = '<svg xmlns="' + NS + '" viewBox="0 0 512 512"><rect width="512" height="512" rx="112.6" fill="#0A0B0D"/>' +
        '<g transform="translate(94.32 94.32) scale(5.0526)">' + svg('#FFFFFF', '#3B9DFF', 'm') + '</g></svg>';
      var link = document.querySelector('link[rel="icon"]') || document.createElement('link');
      link.rel = 'icon'; link.type = 'image/svg+xml';
      link.href = 'data:image/svg+xml,' + encodeURIComponent(tile);
      document.head.appendChild(link);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  window.sfLogoFill = fill;
})();
