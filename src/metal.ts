import * as T from "three";

// Virtual softboxes in an equirectangular HDR studio. Long narrow flags create
// moving streaks along the polished sides of the extrusions.
export function studio() {
  const w = 1024,
    h = 512,
    pixels = new Float32Array(w * h * 4);
  const panels = [
    [0.22, 0.56, 0.036, 0.26, 3.5, -0.18],
    [0.294, 0.62, 0.011, 0.42, 7.1, 0.22],
    [0.38, 0.54, 0.055, 0.42, 1.9, -0.22],
    [0.565, 0.62, 0.041, 0.38, 2, 0.2],
    [0.68, 0.54, 0.024, 0.21, 7, -0.11],
    [0.786, 0.55, 0.042, 0.32, 4, 0.12],
    [0.965, 0.46, 0.009, 0.35, 11, 0.09],
    [0.862, 0.7, 0.18, 0.035, 3.9, -0.24],
    [0.04, 0.28, 0.052, 0.45, 2.2, 0.05],
    [0.91, 0.33, 0.22, 0.018, 6, 0.12],
    [0.47, 0.155, 0.086, 0.21, 5, 0],
    [0.185, 0.74, 0.18, 0.012, 9, 0.04],
    [0.61, 0.87, 0.23, 0.057, 4.4, 0],
    [0.345, 0.36, 0.09, 0.016, 5, 0.17],
  ];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h;
      let c =
        0.003 + 0.006 * (1 + Math.sin(v * 20 + u * 8)) + 0.025 * Math.pow(v, 5);
      for (const [a, b, sx, sy, p, skew] of panels) {
        const dx = Math.abs(u - a + (v - b) * skew);
        const k = Math.max(
          Math.min(dx, 1 - dx) / (sx * 0.68),
          Math.abs(v - b) / (sy * 0.78),
        );
        if (k < 1.1)
          c += p * Math.min(1, (1.1 - k) * 4) * (0.15 + 0.85 * (1 - k));
      }
      const j = (x + y * w) * 4;
      pixels[j] = pixels[j + 1] = pixels[j + 2] = c;
      pixels[j + 3] = 1;
    }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

export function materials() {
  const pixels = new Uint8Array(512 * 512);
  let seed = 577;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let y = 0; y < 512; y++) {
    let intensity = 100 + random() * 90;
    for (let x = 0; x < 512; x++)
      pixels[y * 512 + x] = intensity + random() * 60;
  }
  const brushed = new T.DataTexture(pixels, 512, 512, T.RedFormat);
  brushed.format = T.RedFormat;
  brushed.wrapS = brushed.wrapT = T.RepeatWrapping;
  brushed.magFilter = brushed.minFilter = T.LinearFilter;
  brushed.repeat.set(0.3, 0.53);
  brushed.needsUpdate = true;
  const make = (color: number, roughness: number, metalness = 1) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const titanium = make(0xa9a9a9, 0.217, 0.96);
  titanium.bumpMap = brushed;
  titanium.bumpScale = 0.038;
  const chrome = make(0xfafafa, 0.105);
  const smoked = make(0x555555, 0.25);
  const dark = make(0x181818, 0.28, 0.92);
  const black = make(0x080808, 0.4, 0.55);
  return { titanium, chrome, smoked, dark, black };
}
