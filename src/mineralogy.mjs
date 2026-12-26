// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {block,clear,grid,inlays,rgb,sprites} from './pixels.mjs'
import {facets} from './facets.mjs'
import {ramp,stone} from './stone.mjs'
import {stone as grey} from './minerals.mjs'

const put=block('gregtech_mineralogy')
const levels=[82,115,155,196,232,255].map(v=>[v,v,v,255])

// Only the preview needs a rock. The transparent PNGs in the ZIP work over
// any host, even if another pack changes it. Vanilla samples use our own grids.
const rocks={
  stone:grey,
  deepslate:stone(ramp('353535 494949 5e5e5e'),'shale',3),
  netherrack:stone(ramp('3a1f1e 502d30 68434d'),'tuff',4),
  blackstone:stone(ramp('1b1717 2d2b2c 454146'),'tuff',0),
  basalt:stone(ramp('39393e 565960 75767f'),'rift',3),
  endstone:stone(ramp('a8927e bca88f d2c0a9'),'clast',1)
}
export function rockSprite(host) {
  if (host==='living_rock') return 'botania:block/livingrock'
  if (host==='echo_slade') return 'world_of_silence:block/echo_slade'
  if (host==='sculkstone') return 'world_of_silence:block/x-ray'
  const namespace=['moon_stone','mars_stone'].includes(host)?'stellaris':'stellaris_far_orbits'
  return namespace+':block/'+host
}
function sampleHost(host) {
  if (rocks[host]) return rocks[host]
  return sprites.get(rockSprite(host))
}

function place(path,shapes,points) {
  assert.equal(points.length,shapes.length,path)
  const face=Array(256).fill('.')
  for (const [part,[x,y]] of points.entries()) {
    const rows=shapes[part].split('/')
    for (const [dy,row] of rows.entries()) {
      for (const [dx,key] of [...row].entries()) {
        if (key==='.') continue
        const i=16*(y+dy)+x+dx
        assert(x>=0 && y>=0 && x+dx<16 && y+dy<16 && face[i]==='.',path+' misplaced facet '+part)
        assert(/^[1-6a-f*+]$/.test(key),path+' unknown shade '+key)
        face[i]=key
      }
    }
  }
  return face
}

function layers(path,face,accents) {
  // Opaque facets are disjoint. Drawing a color never depends on which of
  // two coplanar cutouts is rendered last, or on a translucent render pass.
  const primary=face.map(key=>levels['123456'.indexOf(key)]??clear)
  const secondary=face.map(key=>levels['abcdef'.indexOf(key)]??clear)
  const paint=face.map(key=>{
    if (key!=='*' && key!=='+') return clear
    const color=accents[key==='*'?0:1]
    assert(color,path+' lacks an accent for '+key)
    return rgb(color)
  })
  // All three cutouts belong to one surface, including the painted edge pixels.
  const relief=face.map(c=>c==='.'?0:c==='*'?6:c==='+'?2:1+'123456abcdef'.indexOf(c)%6)
  for (const pixels of [primary,secondary,paint]) inlays.set(pixels,relief)
  put(path,primary)
  if (secondary.some(p=>p[3])) put(path+'_secondary',secondary)
  if (paint.some(p=>p[3])) put(path+'_overlay',paint)
  return {primary,secondary,paint}
}

function tint(color,p) {
  return color.map((v,k)=>Math.round(v*p[k]/255))
}

function sample({primary,secondary,paint},rock,base,rim) {
  return grid((x,y,i)=>{
    if (primary[i][3]) return tint(base,primary[i])
    if (secondary[i][3]) return tint(rim,secondary[i])
    return paint[i][3] ? paint[i] : rock[i]
  })
}

export function illustrate(masks,host,colors) {
  const rock=sampleHost(host)
  assert(rock,'Missing sample rock '+host)
  const [base,second=base]=colors.map(rgb)
  return {rock,layouts:masks.map(layers=>sample(layers,rock,base,second))}
}

export function deposits() {
  const silhouettes=new Set()
  const samples=new Map()
  for (const [scope,[example,shapes,...positions]] of Object.entries(facets)) {
    const [id,host,color,second,...accents]=example
    if (scope.includes('/hosts/')) assert(scope.endsWith('/hosts/'+host),scope)
    assert(!samples.has(id),scope+' duplicate sample '+id)
    assert.equal(positions.length,2,scope)
    let first
    const masks=positions.map((points,n)=>{
      const path='minerals/'+scope+(n?'/ore_2':'/ore')
      const face=place(path,shapes,points)
      const occupied=face.map(c=>c!=='.')
      const area=occupied.filter(Boolean).length
      assert(area>=25 && area<=52,path+' has '+area+' pixels of ore')
      const shape=occupied.map(Number).join('')
      assert(!silhouettes.has(shape),path+' repeats a silhouette')
      silhouettes.add(shape)
      if (first) {
        const moved=occupied.filter((v,i)=>v && !first[i]).length
        assert(moved>=area/2,path+' repeats too much of its first layout')
      } else first=occupied
      return layers(path,face,accents)
    })
    const colors=second?[color,second]:[color]
    samples.set(id,{id,host,scope,colors,masks,...illustrate(masks,host,colors)})
  }
  return samples
}
