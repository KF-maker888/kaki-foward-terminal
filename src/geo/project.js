// Unjuran Natural Earth, sama untuk bentuk negara (scripts/buat-peta.mjs) dan titik portal.
export const MAP_W = 1000;
export const MAP_H = 480;
const ROTATE = -11;            // potong di Lautan Pasifik supaya Rusia tidak terbelah
const SCALE = 183;
const CENTER = [500, 292];
export function project(lon, lat) {
  let l = lon + ROTATE;
  if (l > 180) l -= 360; else if (l < -180) l += 360;
  const x = (l * Math.PI) / 180, p = (lat * Math.PI) / 180, p2 = p * p, p4 = p2 * p2;
  return [
    CENTER[0] + SCALE * x * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    CENTER[1] - SCALE * p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
  ];
}
export const PROJ = { ROTATE, SCALE, CENTER };
