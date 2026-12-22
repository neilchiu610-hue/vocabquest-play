/* Legacy entry shim — Unit 02 is now modularized across js/games/numAtlas.js,
   bidMatch.js, spellDoctor.js, auctionEar.js, priceBuilder.js, and fractionStudio.js. */
(function (VQ) {
  VQ.games = VQ.games || {};
  VQ.games.numbers = function (_, ctx) {
    if (ctx && ctx.go) ctx.go('numbers');
  };
})(window.VocabQuest);
