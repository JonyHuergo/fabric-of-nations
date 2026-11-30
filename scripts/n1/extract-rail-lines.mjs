#!/usr/bin/env node
/**
 * S1 §45.24 (N1, Q220 to Q222): railway route length by province from the licensed line datasets,
 * for lines in operation by 1900. The raw downloads stay out of the repository (in
 * `.cache-s1/rail/`, one folder per dataset); this script writes only the derived lengths, with
 * their sources, to `packages/data/data/historical/n1/rail_lines_1900.json`.
 *
 * Datasets (downloaded 2026-11-30):
 *  - United States: Jeremy Atack, "Historical Geographic Information Systems (GIS) database of
 *    U.S. Railroads" (May 2016; revised 31 Oct 2023), RR1826-1911Modified103123. No licence is
 *    stated; used with the author's suggested citation (Q220 (a)). Each segment carries its year
 *    in operation (InOpBy), its length in miles and its 1900 state, so no geometry is needed.
 *  - Italy: Ciccarelli and Groote, "GIS dataset of Italian railway development, 1839-1913"
 *    (Mendeley Data, DOI 10.17632/rjwccjgy7z.1, CC BY 4.0), layer ItalyRailways of the authors'
 *    ArcGIS feature service, in WGS 84. Lines with YearConstruction <= 1900.
 *  - Galicia and Austrian Silesia: Kaim, Taczanowski, Szwagrzyk and Ostafin, "Railway network of
 *    Galicia and Austrian Silesia 1847-1914" (Mendeley Data, DOI 10.17632/h2gzf2pggm.3, CC BY
 *    4.0), in ETRS89 / LAEA Europe (EPSG:3035). Lines with date <= 1900.
 *
 * Method for line geometry: each line is cut into pieces of at most 0.5 km (geodesic length in
 * WGS 84; planar metres in EPSG:3035), and each piece's length goes to the province of the
 * dataset's region whose polygon holds its midpoint (P1's polygons, 0.001 degrees). A midpoint in a
 * province outside the region is left out (the line runs on beyond the dataset's region); one in
 * no polygon at all goes to the nearest province label of the region (simplified coasts and
 * borders). Both lengths are reported.
 *
 * Usage: node scripts/n1/extract-rail-lines.mjs [--check]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bboxOf, inMulti, toMultiPolygon } from "../p2/province-geometry-lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RAW = join(ROOT, ".cache-s1/rail");
const OUT = join(ROOT, "packages/data/data/historical/n1/rail_lines_1900.json");
const CHECK = process.argv.includes("--check");
const YEAR = 1900;
const KM_PER_MILE = 1.609344;

const MAP_FILES = ["provinces_1900.json", "provinces_africa_1900.json", "provinces_asia_1900.json", "provinces_americas_1900.json", "provinces_oceania_1900.json"];
const mapProvinces = MAP_FILES.flatMap((file) => JSON.parse(readFileSync(join(ROOT, "packages/data/data/map", file), "utf8")).provinces);
const byKey = new Map(mapProvinces.map((province) => [province.key, province]));

/** The provinces of a dataset's region, with their polygons and bounding boxes. */
function region(keys) {
  return keys.map((key) => {
    const province = byKey.get(key);
    if (province === undefined) throw new Error(`unknown province ${key}`);
    const multi = toMultiPolygon(province);
    return { key, multi, bbox: bboxOf(multi), label: province.label };
  });
}

/** Every map province with its polygon and box, for telling a covered province from another. */
const allProvinces = mapProvinces.map((province) => {
  const multi = toMultiPolygon(province);
  return { key: province.key, multi, bbox: bboxOf(multi) };
});

/**
 * The province of the dataset's region holding a point. A point inside a province outside the
 * region is dropped (the line runs on beyond the dataset's region); a point in no polygon at all
 * (simplified coasts and borders) goes to the nearest province label of the region.
 */
function provinceOf(point, provinces) {
  const [x, y] = point;
  const covered = new Set(provinces.map((province) => province.key));
  for (const province of allProvinces) {
    const [x0, y0, x1, y1] = province.bbox;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    if (inMulti(point, province.multi)) return covered.has(province.key) ? { key: province.key, inside: true } : { key: null, inside: true };
  }
  let best = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const province of provinces) {
    const dx = (province.label[0] - x) * Math.cos((y * Math.PI) / 180);
    const dy = province.label[1] - y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = province.key;
    }
  }
  return { key: best, inside: false };
}

const R_EARTH_KM = 6371.0088;
function haversineKm([lon1, lat1], [lon2, lat2]) {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * R_EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Inverse of ETRS89 / LAEA Europe (EPSG:3035), Snyder (1987) pp. 187-190, GRS 80. */
function laeaInverse(easting, northing) {
  const a = 6378137;
  const f = 1 / 298.257222101;
  const e2 = f * (2 - f);
  const e = Math.sqrt(e2);
  const lat0 = (52 * Math.PI) / 180;
  const lon0 = (10 * Math.PI) / 180;
  const q = (phi) => {
    const s = Math.sin(phi);
    return (1 - e2) * (s / (1 - e2 * s * s) - (1 / (2 * e)) * Math.log((1 - e * s) / (1 + e * s)));
  };
  const qp = q(Math.PI / 2);
  const q1 = q(lat0);
  const beta1 = Math.asin(q1 / qp);
  const rq = a * Math.sqrt(qp / 2);
  const d = (a * Math.cos(lat0)) / Math.sqrt(1 - e2 * Math.sin(lat0) ** 2) / (rq * Math.cos(beta1));
  const x = easting - 4321000;
  const y = northing - 3210000;
  const rho = Math.sqrt((x / d) ** 2 + (d * y) ** 2);
  if (rho === 0) return [10, 52];
  const c = 2 * Math.asin(rho / (2 * rq));
  const betaPrime = Math.asin(Math.cos(c) * Math.sin(beta1) + (d * y * Math.sin(c) * Math.cos(beta1)) / rho);
  const lon = lon0 + Math.atan2(x * Math.sin(c), d * rho * Math.cos(beta1) * Math.cos(c) - d * d * y * Math.sin(beta1) * Math.sin(c));
  const lat =
    betaPrime +
    (e2 / 3 + (31 * e2 * e2) / 180 + (517 * e2 ** 3) / 5040) * Math.sin(2 * betaPrime) +
    ((23 * e2 * e2) / 360 + (251 * e2 ** 3) / 3780) * Math.sin(4 * betaPrime) +
    ((761 * e2 ** 3) / 45360) * Math.sin(6 * betaPrime);
  return [(lon * 180) / Math.PI, (lat * 180) / Math.PI];
}

/** dBASE III records as objects (fields trimmed; numbers left as strings). */
function readDbf(path) {
  const buffer = readFileSync(path);
  const count = buffer.readUInt32LE(4);
  const headerLength = buffer.readUInt16LE(8);
  const recordLength = buffer.readUInt16LE(10);
  const fields = [];
  let position = 1;
  for (let offset = 32; offset < headerLength - 1 && buffer[offset] !== 0x0d; offset += 32) {
    const name = buffer.toString("latin1", offset, offset + 11).replace(/\0.*$/, "");
    const length = buffer[offset + 16];
    fields.push({ name, length, position });
    position += length;
  }
  const records = [];
  for (let index = 0; index < count; index += 1) {
    const base = headerLength + index * recordLength;
    if (buffer[base] === 0x2a) continue; // deleted
    const record = {};
    for (const field of fields) record[field.name] = buffer.toString("latin1", base + field.position, base + field.position + field.length).trim();
    records.push(record);
  }
  return records;
}

/** Polyline shapes (types 3 and 13) of a shapefile, in record order: arrays of parts of [x, y]. */
function readPolylines(path) {
  const buffer = readFileSync(path);
  const shapes = [];
  let offset = 100;
  while (offset + 8 <= buffer.length) {
    const contentLength = buffer.readInt32BE(offset + 4) * 2;
    const start = offset + 8;
    const type = buffer.readInt32LE(start);
    if (type === 0) {
      shapes.push([]);
    } else if (type === 3 || type === 13 || type === 23) {
      const partCount = buffer.readInt32LE(start + 36);
      const pointCount = buffer.readInt32LE(start + 40);
      const parts = [];
      for (let part = 0; part < partCount; part += 1) parts.push(buffer.readInt32LE(start + 44 + part * 4));
      const pointsStart = start + 44 + partCount * 4;
      const lines = [];
      for (let part = 0; part < partCount; part += 1) {
        const from = parts[part];
        const to = part + 1 < partCount ? parts[part + 1] : pointCount;
        const line = [];
        for (let point = from; point < to; point += 1) {
          line.push([buffer.readDoubleLE(pointsStart + point * 16), buffer.readDoubleLE(pointsStart + point * 16 + 8)]);
        }
        lines.push(line);
      }
      shapes.push(lines);
    } else {
      throw new Error(`${path}: shape type ${type} is not a polyline`);
    }
    offset = start + contentLength;
  }
  return shapes;
}

/** Cut lines into pieces of at most `stepKm` and add each piece to its midpoint's province. */
function addLines(lines, toLonLat, lengthKm, provinces, totals, stepKm = 0.5) {
  let outside = 0;
  let dropped = 0;
  for (const line of lines) {
    for (let index = 1; index < line.length; index += 1) {
      const a = line[index - 1];
      const b = line[index];
      const length = lengthKm(a, b);
      if (!(length > 0)) continue;
      const pieces = Math.max(1, Math.ceil(length / stepKm));
      for (let piece = 0; piece < pieces; piece += 1) {
        const t = (piece + 0.5) / pieces;
        const mid = toLonLat([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        const hit = provinceOf(mid, provinces);
        if (hit.key === null) {
          dropped += length / pieces;
          continue;
        }
        totals.set(hit.key, (totals.get(hit.key) ?? 0) + length / pieces);
        if (!hit.inside) outside += length / pieces;
      }
    }
  }
  return { outside, dropped };
}

const round = (value) => Math.round(value * 1000) / 1000;
const sorted = (map) => Object.fromEntries([...map].sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => [key, round(value)]));

// United States: miles by 1900 state, from the attributes.
const STATE_PROVINCE = { "Indian Territory": "am-usa-oklahoma-territory-and-indian-territory", "Oklahoma Territory": "am-usa-oklahoma-territory-and-indian-territory" };
const usRecords = readDbf(join(RAW, "us-atack/RR1826-1911Modified103123.dbf"));
const usMiles = new Map();
let usUndated = 0;
for (const record of usRecords) {
  const year = Number(record.InOpBy);
  const miles = Number(record.Miles);
  if (!Number.isFinite(miles) || miles < 0) throw new Error(`US segment with invalid miles ${record.Miles}`);
  if (!(year > 0)) {
    usUndated += miles;
    continue;
  }
  if (year > YEAR) continue;
  const state = record.STATENAM;
  const key = STATE_PROVINCE[state] ?? `am-usa-${state.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  if (!byKey.has(key)) throw new Error(`no province for US state ${state} (${key})`);
  usMiles.set(key, (usMiles.get(key) ?? 0) + miles);
}

// Italy: WGS 84 lines from the feature service, cut by Italy's provinces.
const italyRegionKeys = mapProvinces.filter((province) => province.key.startsWith("ita-")).map((province) => province.key);
const italy = JSON.parse(readFileSync(join(RAW, "italy-ciccarelli/italy_railways_4326.geojson"), "utf8"));
const italyKm = new Map();
let italyOutside = 0;
let italyDropped = 0;
let italyLines = 0;
const italyProvinces = region(italyRegionKeys);
for (const feature of italy.features) {
  const year = Number(feature.properties.YearConstruction);
  if (!(year > 0) || year > YEAR) continue;
  italyLines += 1;
  const geometry = feature.geometry;
  const lines = geometry.type === "LineString" ? [geometry.coordinates] : geometry.coordinates;
  const result = addLines(lines, (point) => point, haversineKm, italyProvinces, italyKm);
  italyOutside += result.outside;
  italyDropped += result.dropped;
}

// Galicia and Austrian Silesia: EPSG:3035 lines, cut by the provinces the dataset covers.
const GALICIA_KEYS = ["aut-western-galicia", "aut-eastern-galicia", "aut-tarnopol", "aut-austrian-silesia", "aut-cieszyn-silesia"];
const galiciaRecords = readDbf(join(RAW, "galicia-kaim/Railways_GASID_1847_1914_v2.dbf"));
const galiciaShapes = readPolylines(join(RAW, "galicia-kaim/Railways_GASID_1847_1914_v2.shp"));
if (galiciaRecords.length !== galiciaShapes.length) throw new Error("Galicia: records and shapes differ in number");
const galiciaKm = new Map();
let galiciaOutside = 0;
let galiciaDropped = 0;
let galiciaLines = 0;
const galiciaProvinces = region(GALICIA_KEYS);
galiciaRecords.forEach((record, index) => {
  const year = Number(record.date);
  if (!(year > 0) || year > YEAR) return;
  galiciaLines += 1;
  const result = addLines(galiciaShapes[index], ([x, y]) => laeaInverse(x, y), (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / 1000, galiciaProvinces, galiciaKm);
  galiciaOutside += result.outside;
  galiciaDropped += result.dropped;
});

const output = {
  meta: {
    description: "S1 §45.24 (N1): railway route length by province from licensed line datasets, lines in operation by 1900. Derived from raw downloads kept outside the repository (.cache-s1/rail); see scripts/n1/extract-rail-lines.mjs for the method.",
    year: YEAR,
    kmPerMile: KM_PER_MILE,
  },
  sources: {
    "atack-2016": "Jeremy Atack, \"Historical Geographic Information Systems (GIS) database of U.S. Railroads for 1826-1911\" (May 2016; revised 31 Oct 2023), file RR1826-1911Modified103123, https://my.vanderbilt.edu/jeremyatack/data-downloads/. No licence stated; used with the author's suggested citation (designer, Q220 (a), 2026-11-30).",
    "ciccarelli-groote-2020": "Carlo Ciccarelli and Peter Groote, \"GIS dataset of Italian railway development, 1839-1913\", Mendeley Data V1, DOI 10.17632/rjwccjgy7z.1, CC BY 4.0; see Ciccarelli and Groote (2017), Rivista di Storia Economica, and (2018), Scienze Regionali. Layer ItalyRailways of the authors' ArcGIS Online feature service.",
    "kaim-2020": "Dominik Kaim, Jakub Taczanowski, Marcin Szwagrzyk and Krzysztof Ostafin, \"Railway network of Galicia and Austrian Silesia 1847-1914\", Mendeley Data V3, DOI 10.17632/h2gzf2pggm.3, CC BY 4.0; related article https://doi.org/10.1080/17445647.2020.1762774.",
  },
  unitedStates: {
    source: "atack-2016",
    milesByProvince: sorted(usMiles),
    totalMiles: round([...usMiles.values()].reduce((sum, value) => sum + value, 0)),
    undatedMilesLeftOut: round(usUndated),
  },
  italy: {
    source: "ciccarelli-groote-2020",
    lines: italyLines,
    kmByProvince: sorted(italyKm),
    totalKm: round([...italyKm.values()].reduce((sum, value) => sum + value, 0)),
    kmOutsideAnyPolygon: round(italyOutside),
    kmInOtherCountriesLeftOut: round(italyDropped),
  },
  galicia: {
    source: "kaim-2020",
    provinces: GALICIA_KEYS,
    lines: galiciaLines,
    kmByProvince: sorted(galiciaKm),
    totalKm: round([...galiciaKm.values()].reduce((sum, value) => sum + value, 0)),
    kmOutsideAnyPolygon: round(galiciaOutside),
    kmInOtherProvincesLeftOut: round(galiciaDropped),
  },
};
const text = `${JSON.stringify(output, null, 2)}\n`;
if (CHECK) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (current !== text) {
    console.error(`${OUT} is not current`);
    process.exit(1);
  }
  console.log("rail lines current");
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(JSON.stringify({ usMiles: output.unitedStates.totalMiles, usUndated: output.unitedStates.undatedMilesLeftOut, italyKm: output.italy.totalKm, italyOutside: output.italy.kmOutsideAnyPolygon, galiciaKm: output.galicia.totalKm, galiciaOutside: output.galicia.kmOutsideAnyPolygon, italyDropped: output.italy.kmInOtherCountriesLeftOut, galiciaDropped: output.galicia.kmInOtherProvincesLeftOut }));
}
