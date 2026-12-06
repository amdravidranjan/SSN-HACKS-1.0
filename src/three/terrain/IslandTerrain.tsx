import { M } from '../materials'
import type { Terrain } from './terrain'

export function IslandTerrain({ terrain, rugged = false }: { terrain: Terrain; rugged?: boolean }) {
  return (
    <group>
      <mesh geometry={terrain.top} material={M.terrainTop} receiveShadow />
      <mesh geometry={terrain.body} material={rugged ? M.terrainBody : M.terrainBody} />
    </group>
  )
}
