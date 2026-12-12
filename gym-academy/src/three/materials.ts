import { Color, DoubleSide, MeshStandardMaterial } from 'three';

/** Paleta 3D (alinhada à identidade visual: anilhas olímpicas). */
export const C3 = {
  skin: '#c8bcae',
  skinDark: '#a89c8e',
  muscleRest: '#b0786c',
  primary: '#ff3b2f', // vermelho (anilha de 25 kg)
  secondary: '#ffb21a', // amarelo/âmbar (anilha de 15 kg)
  stabilizer: '#2f8cff', // azul (anilha de 20 kg)
  focus: '#ffffff',
  steel: '#2a2e34',
  steelLight: '#3a4049',
  chrome: '#c9ced6',
  pad: '#17191d',
  padSeam: '#2b2f36',
  accent: '#e2342a',
  shoe: '#24272d',
  sole: '#e8e4dc',
  ghost: '#3ee089',
  cable: '#111317',
  plateRed: '#d7263d',
  plateBlue: '#1f5fbf',
  plateYellow: '#f2c230',
  plateGreen: '#2e9e5b',
  plateBlack: '#1b1d21',
};

export const mats = {
  skin: new MeshStandardMaterial({ color: C3.skin, roughness: 0.62, metalness: 0.02 }),
  joint: new MeshStandardMaterial({ color: C3.skinDark, roughness: 0.6 }),
  shoe: new MeshStandardMaterial({ color: C3.shoe, roughness: 0.55 }),
  sole: new MeshStandardMaterial({ color: C3.sole, roughness: 0.8 }),
  eye: new MeshStandardMaterial({ color: '#16181c', roughness: 0.18, metalness: 0.6, side: DoubleSide, emissive: new Color('#c4302b'), emissiveIntensity: 0.12 }),
  steel: new MeshStandardMaterial({ color: C3.steel, roughness: 0.42, metalness: 0.65 }),
  steelLight: new MeshStandardMaterial({ color: C3.steelLight, roughness: 0.45, metalness: 0.55 }),
  chrome: new MeshStandardMaterial({ color: C3.chrome, roughness: 0.22, metalness: 0.95 }),
  pad: new MeshStandardMaterial({ color: C3.pad, roughness: 0.78 }),
  padSeam: new MeshStandardMaterial({ color: C3.padSeam, roughness: 0.7 }),
  accent: new MeshStandardMaterial({ color: C3.accent, roughness: 0.45, metalness: 0.2 }),
  cable: new MeshStandardMaterial({ color: C3.cable, roughness: 0.5, metalness: 0.4 }),
  rubber: new MeshStandardMaterial({ color: '#1b1d21', roughness: 0.9 }),
  stack: new MeshStandardMaterial({ color: '#3b3f46', roughness: 0.5, metalness: 0.5 }),
  rope: new MeshStandardMaterial({ color: '#2b2d31', roughness: 0.95 }),
  plateRed: new MeshStandardMaterial({ color: C3.plateRed, roughness: 0.55 }),
  plateBlue: new MeshStandardMaterial({ color: C3.plateBlue, roughness: 0.55 }),
  plateYellow: new MeshStandardMaterial({ color: C3.plateYellow, roughness: 0.55 }),
  plateGreen: new MeshStandardMaterial({ color: C3.plateGreen, roughness: 0.55 }),
  plateBlack: new MeshStandardMaterial({ color: C3.plateBlack, roughness: 0.6 }),
  ghost: new MeshStandardMaterial({
    color: C3.ghost,
    transparent: true,
    opacity: 0.28,
    roughness: 0.4,
    emissive: new Color(C3.ghost),
    emissiveIntensity: 0.35,
    depthWrite: false,
    side: DoubleSide,
  }),
};

export function plateMaterial(color: string) {
  return new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
}
