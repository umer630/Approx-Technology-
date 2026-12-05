// Dot-matrix world map (no borders drawn). Land/Pakistan membership from Natural Earth via world-atlas (110m).
import fs from 'node:fs'; import { feature } from 'topojson-client'; import { geoContains } from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const countries = feature(topo, topo.objects.countries).features;
const pak = countries.find((c) => c.id === '586');
const land = feature(topo, topo.objects.land);
const step = 1.25, dots = [];
for (let lat = 78; lat >= -56; lat -= step) for (let lon = -180 + step / 2; lon < 180; lon += step) {
  const p = [lon, lat];
  if (geoContains(pak, p)) dots.push([+lon.toFixed(2), +lat.toFixed(2), 1]);
  else if (geoContains(land, p)) dots.push([+lon.toFixed(2), +lat.toFixed(2), 0]);
}
fs.writeFileSync('map.json', JSON.stringify(dots));
console.log('dots', dots.length, 'pakistan', dots.filter((d) => d[2]).length, pak.properties.name);
