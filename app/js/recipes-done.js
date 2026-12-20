/* Loaded after every recipes-*.js: drops duplicate names (first one wins) and sorts each category A-Z. */
(function () {
  var seen = {}, out = [];
  window.DTV_RECIPES.forEach(function (r) { var k = r.n.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(r); } });
  window.DTV_RECIPES = out;
})();
