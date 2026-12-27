// Jana src/geo/world.json (bentuk negara, sumber: Natural Earth 1:50m melalui world-atlas, domain awam).
// Hanya perlu dijalankan semula jika unjuran berubah:
//   npm i --no-save world-atlas@2 topojson-client topojson-simplify d3-geo && node scripts/buat-peta.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import * as simp from 'topojson-simplify';
import { MAP_H, MAP_W, PROJ, project } from '../src/geo/project.js';

const topo = createRequire(import.meta.url)('world-atlas/countries-50m.json');
const pre = simp.presimplify(topo);
const small = simp.filter(simp.simplify(pre, 0.02), simp.filterWeight(pre, 0.02));
const proj = geoNaturalEarth1().rotate([PROJ.ROTATE, 0]).scale(PROJ.SCALE).translate(PROJ.CENTER).clipExtent([[-5, -5], [MAP_W + 5, MAP_H + 5]]);
for (const p of [[101.7, 3.1], [-74, 40.7], [151.2, -33.9], [-0.1, 51.5]]) {
  const a = proj(p), b = project(...p);
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01) throw new Error('unjuran tidak sepadan');
}
const path = geoPath(proj).digits(1);
const lands = feature(small, small.objects.countries).features
  .filter((f) => f.properties.name !== 'Antarctica')
  .map((f) => ({ id: f.id || '', n: f.properties.name, d: path(f) })).filter((f) => f.d);
writeFileSync(new URL('../src/geo/world.json', import.meta.url), JSON.stringify({ lands, borders: path(mesh(small, small.objects.countries, (a, b) => a !== b)) }));
console.log(lands.length, 'negara');
