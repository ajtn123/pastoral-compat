// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blocks,block,grid,mix,pngBytes,rgb,sprites,write} from './pixels.mjs'
import {sample} from './samples.mjs'
import {carving,courses,glaze,polish,print,rubble} from './finish.mjs'
import {brush,paint} from './weather.mjs'
import {joinery,parquet,peeled} from './joinery.mjs'
import {stock} from './stock.mjs'

const fileOf=id=>'assets/'+id.replace(':','/textures/')+'.png'
const plan=JSON.parse(readFileSync('src/buildings.json','utf8'))
const prefix='gtoceum_core:block/building/'
const target=block('gtoceum_core')
function source(id) {
  if (id.startsWith('#')) return {pixels:grid(()=>rgb(id.slice(1)))}
  if (id.startsWith('minecraft:block/')) return {pixels:sample(id.split('/')[1])}
  const from=blocks.get(fileOf(id))
  assert(from && from.width===16,'No 16px stock for '+id)
  return from
}

function dress(name,kind,pixels) {
  switch (kind) {
    case 'mosaic': return parquet(pixels)
    case 'cobbled': return rubble(pixels,/blackstone|deepslate/.test(name))
    case 'chiseled': return print(pixels,carving(name),1,.34)
    case 'glazed': return glaze(pixels)
    case 'smooth_bricks': return print(sample('smooth_stone'),'stone_bricks',.58,.22)
    case 'bricks': {
      const shape=/terracotta/.test(name)?'bricks':
        /ice_bricks/.test(name)?'ice':
        /quartz|purpur/.test(name)?'quartz_bricks':
        /sandstone/.test(name)?'end_stone_bricks':
        /deepslate|obsidian|gloomstone|chimestone/.test(name)?'deepslate_bricks':
        /ash_stone|glacio|io_stone|mercury|saturn/.test(name)?'tuff_bricks':'stone_bricks'
      return courses(pixels,shape)
    }
    case 'cut': case 'smooth': case 'polished': return polish(pixels,kind)
    default: throw new Error(name+' has unknown finish '+kind)
  }
}

function frameList(source) {
  return Array.from({length:source.pixels.length/256},(_,f)=>source.pixels.slice(f*256,f*256+256))
}
function finish(name,kind,parent) {
  // Peeling reveals the inside of the tree. Keep it close to the matching
  // plank colour, even when the tree has completely different bark.
  const {pixels,animation}=source(kind==='stripped_log'?parent.replace(/_log(?:_side)?$/,'_planks'):parent)
  const frames=frameList({pixels})
  if (kind==='woodwork') return joinery(name,frames,animation)
  const put=(suffix,draw)=>target('building/'+name+suffix,frames.flatMap(draw),animation?{animation}:undefined)
  if (kind==='stripped_log') {
    put('',p=>peeled(p,false))
    put('_top',p=>peeled(p,true))
  } else if (name.endsWith('_prismarine') && !animation) {
    const sea=dress(name,kind,pixels)
    const tide=['427362','488287','516d82','486c63']
    target('building/'+name,tide.flatMap((color,f)=>sea.map(p=>mix(p,rgb(color),f ? .23 : 0))),
      {animation:{frametime:75,interpolate:true}})
  } else put('',p=>dress(name,kind,p))
}

function layer(name,kind,parent) {
  const {pixels,animation}=source(parent)
  const mask=brush(kind,pixels.slice(0,256),name)
  const result=paint(pixels,mask)
  let changes=0
  for (let i=0;i<pixels.length;i++) {
    assert.equal(pixels[i][3],result[i][3],name)
    if (pixels[i].some((v,j)=>v!==result[i][j])) changes++
  }
  assert(changes && (!['cracked','mossy'].includes(kind)||changes<=pixels.length/2),'Coverage for '+name)
  const path='assets/gtoceum_core/masonry/'+name+'.png'
  write(path,pngBytes(mask,16,16,path))
  // No colour PNG here. The preview and material maps see the same result
  // as MasonrySprites, including two successive passes on polished brick.
  const id=prefix+name
  assert(!blocks.has(fileOf(id)),name)
  blocks.set(fileOf(id),{pixels:result,width:16,animation,layer:{kind,parent:fileOf(parent),mask}})
  sprites.set(id,result.slice(0,256))
}

export function buildings() {
  stock()
  for (const [kind,rows] of Object.entries(plan)) {
    if (kind!=='layers') for (const [name,parent] of rows) finish(name,kind,parent)
  }
  for (const row of plan.layers) layer(...row)
  console.log(plan.layers.length,'live masonry finishes')
}
