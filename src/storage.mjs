// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// GregTech tints both layers in the client. Keep the relief identical on
// both passes, with the second material strongest in the recesses.
import {block,clamp} from './pixels.mjs'
import {light} from './finish.mjs'
import {sample} from './samples.mjs'

// Pastoral mould, centre value, half-range, coverage of the second tint.
// Use the colourless templates for all materials sharing an icon set.
// Deliberately preserve the large difference between dust and polished quartz.
const ingots={
  dull:['iron_block',210,44,113],
  emerald:['emerald_block',170,70,103],
  fine:['clay',124,24,155],
  lapis:['lapis_block',191,41,147],
  lignite:['obsidian',163,32,152],
  netherstar:['amethyst_block',186,60,106],
  opal:['diamond_block',177,54,116],
  paper:['snow',181,24,0],
  powder:['sand',121,22,0],
  quartz:['quartz_block_side',242,13,74],
  rough:['tuff',207,37,138],
  sand:['sand',206,42,116],
  shiny:['gold_block',187,61,107],
  wood:['oak_planks',187,53,135]
}
const lumps={
  dull:['raw_iron_block',152,64,151],
  lignite:['raw_copper_block',126,64,118],
  metallic:['raw_gold_block',181,59,147],
  rough:['raw_copper_block',127,70,145],
  shiny:['raw_gold_block',190,62,147]
}

const put=block('gtceu')
function deposit(set,name,[reference,mid,span,alpha]) {
  const key='material_sets/'+set+'/'+name
  const values=sample(reference).map(light)
  const center=values.reduce((a,b)=>a+b,0)/values.length
  const range=Math.max(1,Math.max(...values)-center,center-Math.min(...values))
  const plane=values.map(v=>(v-center)/range)
  const shades=plane.map(t=>{
    const v=clamp(mid+span*t)
    return [v,v,v,255]
  })
  put(key,shades)
  if (!alpha) return
  put(key+'_secondary',shades.map(([v],i)=>[v,v,v,clamp(alpha-plane[i]*88)]))

  // The radioactive sets reuse these two exact bases. Keep their slow,
  // 16-frame secondary pulse at the original one tick per frame.
  if (name==='block'?set==='dull':set==='metallic') {
    const frames=Array.from({length:16},(_,f)=>plane.map(t=>{
      const v=clamp(228+t*23)
      const pulse=.5+.5*Math.cos(Math.PI*(f/8-t*.2))
      return [v,v,v,clamp((1+t)*17+pulse*(1.1+t)*62)]
    }))
    put('material_sets/radioactive/'+name+'_secondary',frames.flat(),{animation:{}})
  }
}

export function storage() {
  for (const [set,recipe] of Object.entries(ingots)) deposit(set,'block',recipe)
  for (const [set,recipe] of Object.entries(lumps)) deposit(set,'raw_ore_block',recipe)
}
