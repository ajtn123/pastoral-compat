// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blocks,pngBytes,sprites} from './pixels.mjs'
import {illustrate} from './mineralogy.mjs'
import {facetMaps,relight,rockMaps} from './lighting.mjs'

const url=bytes=>'data:image/png;base64,'+bytes.toString('base64')

function entry(id) {
  // Live finishes have no standalone colour file. Use every frame of the
  // composite that the generator already built for the material maps.
  const file='assets/'+id.replace(':','/textures/')+'.png'
  const block=blocks.get(file)
  const bytes=block?.layer?pngBytes(block.pixels,block.width,block.pixels.length/block.width,file):readFileSync(file)
  const width=bytes.readUInt32BE(16),frames=bytes.readUInt32BE(20)/width
  assert(Number.isInteger(frames),id)
  return {id,width,frames,image:url(bytes)}
}

// A standalone checkout has a hand-picked example for each drawing. The pack
// can pass all resolved material/host pairs and their GT colors on stdin.
function specimens(samples,catalog) {
  const examples=[...samples.values()]
  const masks=new Map(examples.map(e=>[e.scope,e.masks]))
  const rocks={},rows=[],seen=new Set()
  const lighting={hosts:{},facets:{}}
  const encode=values=>Buffer.from(values.flat()).toString('base64')
  const missing=new Set(samples.keys())
  for (const {id,host,scope,colors,name,relatives} of catalog??examples) {
    const key=id+'/'+host
    assert(!seen.has(key),'Duplicate example '+key)
    seen.add(key)
    const example=samples.get(id)
    if (example?.host===host) {
      assert.equal(scope,example.scope,'Wrong pattern for '+key)
      assert.deepEqual(colors,example.colors,'Tint changed for '+key)
      missing.delete(id)
    }
    assert(masks.has(scope),'Unknown drawing '+scope)
    const {rock,layouts}=illustrate(masks.get(scope),host,colors)
    if (!rocks[host]) {
      rocks[host]=url(pngBytes(rock))
      lighting.hosts[host]=encode(rockMaps(host,rock))
    }
    if (!lighting.facets[scope]) {
      lighting.facets[scope]=masks.get(scope).map((set,i)=>encode(facetMaps(scope,set,i)))
    }
    rows.push({id,host,scope,name,relatives,views:layouts.map(image=>url(pngBytes(image)))})
  }
  assert.deepEqual([...missing],[],'Gallery samples missing from catalog')
  const index=new Map(examples.map((e,i)=>[e.id+'/'+e.host,i]))
  const rank=e=>index.get(e.id+'/'+e.host)??examples.length
  rows.sort((a,b)=>rank(a)-rank(b))
  console.log('Illustrated',rows.length,'ore blocks for',new Set(rows.map(r=>r.id)).size,'minerals')
  return {rows,rocks,lighting}
}

export function gallery(samples,catalog) {
  const data={entries:[...sprites.keys()].sort().map(entry),...specimens(samples,catalog)}
  const template=readFileSync('src/gallery.html','utf8')
  return template.replace('/*CATALOG*/{}',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('/*LIGHTING*/',()=>relight.toString())
}
