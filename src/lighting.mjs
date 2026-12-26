// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {firstFrame16,grid,sprites} from './pixels.mjs'
import {rockSprite} from './mineralogy.mjs'
import {surface} from './pbr.mjs'
import {swatch} from './relief.mjs'

function channels({normals,specular}) {
  return normals.map(([x,y,ambient],i)=>{
    const [gloss,reflectance,,emission]=specular[i]
    return [x,y,ambient,gloss,reflectance,emission]
  })
}
function read(stem) {
  return channels({normals:firstFrame16(stem+'_n.png'),specular:firstFrame16(stem+'_s.png')})
}

export function rockMaps(host,pixels) {
  const id=rockSprite(host)
  if (sprites.has(id)) return read('assets/'+id.replace(':','/textures/'))
  // The gallery uses illustrative vanilla rocks. Follow their own grain
  // here, leaving the maps that match Pastoral's actual pixels in the ZIP.
  return channels(surface(host+'.png',swatch(pixels)))
}

export function facetMaps(scope,masks,index) {
  const base='assets/gregtech_mineralogy/textures/block/minerals/'+scope+(index?'/ore_2':'/ore')
  const out=grid(()=>Array(6).fill(0))
  for (const [key,suffix] of [['primary',''],['secondary','_secondary'],['paint','_overlay']]) {
    const pixels=masks[key]
    if (!pixels.some(p=>p[3])) continue
    const values=read(base+suffix)
    pixels.forEach((p,i)=>{if (p[3]) out[i]=values[i]})
  }
  return out
}

// The offline gallery uses one white directional light and a fixed viewer.
// It omits world shadows, environmental reflections and post-processing.
export function relight(color,map,degrees,mode='light') {
  const [r,g,ambient,gloss,reflectance,emission]=map
  if (mode==='normal') return [r,g,ambient]
  if (mode==='gloss') return [gloss,gloss,gloss]
  if (mode==='emission') return color.map(c=>Math.round(c*emission/254))
  const x=r/127.5-1,y=g/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y))
  const angle=degrees*Math.PI/180
  const lx=Math.sin(angle)*.92,ly=-Math.sqrt(1-.92**2),lz=Math.cos(angle)*.92
  const incidence=Math.max(0,x*lx+y*ly+z*lz)
  const halfway=Math.max(0,(x*lx+y*ly+z*(lz+1))/Math.sqrt(2+2*lz))
  const roughness=(1-gloss/255)**2
  const peak=Math.min(256,2/Math.max(.005,roughness*roughness))
  const shine=(peak+2)/8*halfway**peak*incidence
  const metal=reflectance>=230
  const diffuse=(.19*ambient/255+.92*incidence)*(metal ? .58 : 1)+emission/254
  return color.map(c=>{
    const linear=(c/255)**2.2
    const f0=metal?linear:reflectance/255
    const light=linear*diffuse+shine*f0
    return Math.min(255,Math.round(255*light**(1/2.2)))
  })
}
