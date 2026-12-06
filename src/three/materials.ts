import { Color, DoubleSide, MeshStandardMaterial, type Material } from 'three'

// Shared architectural materials. Emissive/activated materials are created per island.

export const M = {
  stone: new MeshStandardMaterial({ color: '#e9e0cf', roughness: 0.78, metalness: 0.02 }),
  stoneWarm: new MeshStandardMaterial({ color: '#d2bf9f', roughness: 0.85, metalness: 0.02 }),
  stoneDark: new MeshStandardMaterial({ color: '#5f574f', roughness: 0.9 }),
  basalt: new MeshStandardMaterial({ color: '#2a2725', roughness: 0.7, metalness: 0.15 }),
  basaltRough: new MeshStandardMaterial({ color: '#3a3532', roughness: 0.95, flatShading: true }),
  metal: new MeshStandardMaterial({ color: '#d4cec3', roughness: 0.26, metalness: 0.88 }),
  metalDark: new MeshStandardMaterial({ color: '#3a3d41', roughness: 0.32, metalness: 0.85 }),
  gold: new MeshStandardMaterial({ color: '#dcae62', roughness: 0.22, metalness: 1 }),
  hull: new MeshStandardMaterial({ color: '#efe8db', roughness: 0.32, metalness: 0.45 }),
  glass: new MeshStandardMaterial({
    color: '#9ad2cb',
    roughness: 0.04,
    metalness: 0.92,
    transparent: true,
    opacity: 0.5,
    envMapIntensity: 1.8,
    side: DoubleSide,
    depthWrite: false,
  }),
  glassSolid: new MeshStandardMaterial({ color: '#4c6f70', roughness: 0.06, metalness: 0.95, envMapIntensity: 1.6 }),
  glassDark: new MeshStandardMaterial({ color: '#1d2b2e', roughness: 0.08, metalness: 0.9, envMapIntensity: 1.5 }),
  water: new MeshStandardMaterial({ color: '#4f98a3', roughness: 0.04, metalness: 0.92, envMapIntensity: 1.4 }),
  rope: new MeshStandardMaterial({ color: '#8a7357', roughness: 0.9 }),
  wood: new MeshStandardMaterial({ color: '#9b7a55', roughness: 0.85 }),
  terrainTop: new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }),
  terrainBody: new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, flatShading: true }),
  field: new MeshStandardMaterial({ color: '#1f2426', roughness: 0.35, metalness: 0.6 }),
}

export const isTransparent = (m: Material | Material[]) =>
  Array.isArray(m) ? m.some((x) => x.transparent) : m.transparent

export const WARM = new Color('#ffb45e')
export const TEAL = new Color('#6ff0dc')
