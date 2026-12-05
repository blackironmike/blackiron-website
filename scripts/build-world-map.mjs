// Builds /challenge/world-map.js: the land outline for the Around the World map.
// Run once, by hand, when the map needs to change. Nothing here ships to the browser
// except the file it writes.
//
//   mkdir /tmp/atw && cd /tmp/atw && npm init -y && npm i world-atlas topojson-client d3-geo
//   node /path/to/repo/scripts/build-world-map.mjs /path/to/repo/challenge/world-map.js
//
// The map is equirectangular, cut at the gym's meridian, so the trip reads right to left.
// viewBox 0 0 1000 300. The route sits at y = 107.9. x = 1000 * (1 - meters / TOTAL).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(process.cwd() + '/');
const { feature } = require('topojson-client');
const { geoEquirectangular, geoPath } = require('d3-geo');
const land = feature(require('world-atlas/land-110m.json'), require('world-atlas/land-110m.json').objects.land);

const LON0 = -96.8236, sc = 1000 / (2 * Math.PI);
const proj = geoEquirectangular().rotate([-(LON0 + 180), 0]).scale(sc)
  .translate([500, sc * 72 * Math.PI / 180]).clipExtent([[0, 0], [1000, 300]]).precision(0.3);
const d = geoPath(proj).digits(1)(land);
const out = process.argv[2];
writeFileSync(out, '/* Land outline for the Around the World map. Built by scripts/build-world-map.mjs. Do not edit by hand. */\n' +
  'window.BIA_WORLD_LAND = ' + JSON.stringify(d) + ';\n');
console.log(out, d.length, 'chars', 'route y', (sc * (72 - 33.1507) * Math.PI / 180).toFixed(1));
