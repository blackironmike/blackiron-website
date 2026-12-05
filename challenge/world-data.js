/* Around the World: route data and drawing shared by the member page and the gym screen.
   Exposes window.ATW. The legs and every total come from the database. The waypoints
   below are display only: place names along latitude 33.1507 N, in travel order. */
(function () {
  'use strict';
  var TOTAL = 33585847, LON0 = -96.8236, MILE = 1609.344, ROUTE_Y = 107.9;
  // [longitude, label], heading west from the gym.
  var WP = [[-96.82,"Black Iron Athletics, Frisco"],[-97.13,"Denton, Texas"],[-98.16,"Jacksboro, Texas"],[-99.73,"Haskell, Texas"],[-101.38,"Post, Texas"],[-102.27,"Brownfield, Texas"],[-103.06,"Texas and New Mexico state line"],[-104.52,"just south of Roswell, New Mexico"],[-107.25,"Truth or Consequences, New Mexico"],[-109.05,"New Mexico and Arizona state line"],[-111.9,"south edge of Phoenix, Arizona"],[-114.6,"Colorado River, California line"],[-115.8,"Salton Sea, California"],[-117.35,"Carlsbad, California. Pacific coast"],
[-130,"1,200 km off California"],[-145,"open Pacific"],[-158,"due north of Hawaii"],[-177.4,"north of Midway Atoll"],[180,"International Date Line"],[165,"open Pacific, heading for Japan"],[150,"1,500 km east of Japan"],[140,"south of Tokyo's latitude, closing on Shikoku"],
[133.18,"Kochi coast, Shikoku, Japan"],[132.47,"Ehime coast, Shikoku"],[131.85,"Usuki, Kyushu"],[130.9,"north of Mount Aso, Kyushu"],[130.29,"Ariake Sea shore"],[130.19,"Saga Prefecture"],[129.71,"Sasebo, Japan"],[126.5,"just south of Jeju Island"],[124,"East China Sea"],
[120.79,"Jiangsu coast, China"],[120.16,"near Yancheng, China"],[117.39,"near Bengbu, China"],[114.02,"Zhumadian, China"],[112.53,"Nanyang, China"],[107.03,"Hanzhong, China"],[103.92,"Jiuzhaigou, China"],[97,"Yushu, Tibetan Plateau"],[88,"northern Tibetan Plateau"],[79.7,"Rutog, western Tibet"],[77,"Ladakh, Himalaya"],[74.3,"Rajouri, Kashmir region"],[73.73,"near Jhelum, Pakistan"],[70.6,"Bannu, Pakistan"],[69.92,"Khost, Afghanistan"],[68.42,"near Ghazni, Afghanistan"],[62.14,"Shindand, Afghanistan"],[59.22,"near Birjand, Iran"],[56.92,"Tabas, Iran"],[51.5,"north of Isfahan, Iran"],[48.36,"Khorramabad, Iran"],[44.37,"Baghdad, Iraq"],[43.3,"Ramadi, Iraq"],[39,"Syrian Desert"],[36.29,"south of Damascus, Syria"],[35.15,"Mediterranean coast near Naqoura"],
[33,"south of Cyprus"],[25,"south of Crete"],[18,"central Mediterranean, off Libya"],[11.58,"Ras Ajdir, Tunisia"],[10.45,"Tataouine, Tunisia"],[6.07,"Touggourt, Algeria"],[2.9,"Algerian Sahara"],[-0.6,"Ain Sefra, Algeria"],[-4.7,"Midelt, Morocco"],[-5.67,"Khenifra, Morocco"],[-7.62,"Settat, Morocco"],[-8.63,"El Jadida, Morocco. Atlantic coast"],
[-16.34,"Porto Santo, Madeira"],[-30,"mid Atlantic"],[-45,"open Atlantic"],[-64.78,"just north of Bermuda"],[-72,"600 km off the Carolinas"],[-79.26,"South Carolina coast near McClellanville"],
[-80.4,"Lake Marion, South Carolina"],[-82,"near Augusta, Georgia"],[-83.23,"Milledgeville, Georgia"],[-84.26,"Griffin, Georgia"],[-85.03,"LaGrange, Georgia"],[-87.57,"Tuscaloosa, Alabama"],[-89.59,"Kosciusko, Mississippi"],[-91.1,"Mississippi River"],[-92.67,"El Dorado, Arkansas"],[-94.04,"Arkansas and Texas state line"],[-94.97,"Mount Pleasant, Texas"],[-95.6,"Sulphur Springs, Texas"],[-96.11,"Greenville, Texas"],[-96.64,"McKinney, Texas"]
];
  var POINTS = WP.map(function (w, i) {
    var m = i === 0 ? 0 : Math.round(((((LON0 - w[0]) % 360) + 360) % 360) * TOTAL / 360);
    return { m: m, label: w[1] };
  });
  POINTS.push({ m: TOTAL, label: 'Black Iron Athletics, Frisco' });

  function num(n) { return Math.round(n).toLocaleString('en-US'); }
  function miles(m) { var v = m / MILE; return (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('en-US'); }
  function km(m) { var v = m / 1000; return (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('en-US'); }
  function toMeters(value, unit) { return Math.round(value * (unit === 'mi' ? MILE : unit === 'km' ? 1000 : 1)); }
  function legAt(legs, m) { return legs.filter(function (g) { return m >= g.s && m < g.e; })[0] || legs[0]; }
  function nextLeg(legs, leg) { return legs.filter(function (g) { return g.no === leg.no + 1; })[0] || legs[0]; }
  // The last place we passed and the next one coming up.
  function around(m) {
    var last = POINTS[0], next = POINTS[POINTS.length - 1];
    for (var i = 0; i < POINTS.length; i++) {
      if (POINTS[i].m <= m) last = POINTS[i]; else { next = POINTS[i]; break; }
    }
    return { last: last, next: next };
  }
  function x(m) { return 1000 * (1 - m / TOTAL); }

  // The map. viewBox 0 0 1000 300. The world is drawn as a strip that repeats, and the strip
  // slides so our position is always in the middle. The trip reads right to left.
  // Land legs are a solid line, water legs are dotted, and the part we have covered is Forge.
  // Water legs are named above the line and land legs below it, on two rows, so names never collide.
  function map(legs, lapM) {
    var y = ROUTE_Y, here = x(lapM), t = '', row = 0;
    t += '<path class="atw-land" d="' + window.BIA_WORLD_LAND + '"/>';
    legs.forEach(function (g) {
      t += '<line class="' + (g.land ? 'atw-l' : 'atw-w') + '" x1="' + x(g.s).toFixed(1) + '" x2="' + x(g.e).toFixed(1) + '" y1="' + y + '" y2="' + y + '"/>';
      t += '<line class="atw-tick" x1="' + x(g.e).toFixed(1) + '" x2="' + x(g.e).toFixed(1) + '" y1="' + (y - 5) + '" y2="' + (y + 5) + '"/>';
      if (g.e - g.s > 1500000) {
        var ly = g.land ? y + 19 + (row++ % 2) * 11 : y - 11;
        t += '<text class="atw-lab" x="' + ((x(g.s) + x(g.e)) / 2).toFixed(1) + '" y="' + ly + '" text-anchor="middle">' + g.name.toUpperCase() + '</text>';
      }
    });
    if (lapM > 0) t += '<line class="atw-done" x1="1000" x2="' + here.toFixed(1) + '" y1="' + y + '" y2="' + y + '"/>';
    // The gym sits on the seam between two copies of the strip, so its marker is drawn on top of both.
    var home = [0, 1000].map(function (hx) {
      return '<line class="atw-home" x1="' + hx + '" x2="' + hx + '" y1="' + (y - 16) + '" y2="' + (y + 8) + '"/>' +
        '<text class="atw-lab atw-lab-w" x="' + hx + '" y="' + (y - 31) + '" text-anchor="middle">BLACK IRON ATHLETICS</text>' +
        '<text class="atw-lab" x="' + hx + '" y="' + (y - 21) + '" text-anchor="middle">FRISCO, TX</text>';
    }).join('');
    return '<svg class="atw-map" viewBox="0 0 1000 300" role="img" aria-label="World map centered on where we are, with our route along latitude 33 north">' +
      '<defs><g id="atw-tile">' + t + '</g></defs>' +
      '<g transform="translate(' + (500 - here).toFixed(1) + ')"><use href="#atw-tile" x="-1000"/><use href="#atw-tile"/><use href="#atw-tile" x="1000"/>' + home + '</g>' +
      '<circle class="atw-pulse" cx="500" cy="' + y + '" r="5"/><circle class="atw-dot" cx="500" cy="' + y + '" r="4.5"/></svg>';
  }

  // One segment per leg, sized by distance, with the covered part laid over it.
  function legBar(legs, lapM) {
    return '<div class="atw-bar" aria-hidden="true">' + legs.map(function (g) {
      var w = (g.e - g.s) / TOTAL * 100;
      var f = lapM >= g.e ? 100 : lapM <= g.s ? 0 : (lapM - g.s) / (g.e - g.s) * 100;
      return '<i class="' + (g.land ? 'l' : 'w') + '" style="width:' + w.toFixed(3) + '%"><b style="width:' + f.toFixed(1) + '%"></b></i>';
    }).join('') + '</div>';
  }

  window.ATW = { TOTAL: TOTAL, MILE: MILE, POINTS: POINTS, num: num, miles: miles, km: km, toMeters: toMeters,
    legAt: legAt, nextLeg: nextLeg, around: around, x: x, map: map, legBar: legBar };
})();
