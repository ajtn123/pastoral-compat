// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {block, clear, grid, inlays, mix, rgb, shade, sprites, tile} from './pixels.mjs'
import {granite, marble, rock, stone as host, vein} from './minerals.mjs'
import {bricks, chisel, cobble, cracks, grain, moss, panel, ramp, smooth, stone} from './stone.mjs'

const put = block('gtceu')
const bloom = {ctm:{ctm_version:1, layer:'BLOOM', gtceu:true, extra:{light:15}}}
const samples = {dull:'dba374',rough:'b9c592',fine:'cf945e',powder:'d9c179',diamond:'69e0d0',
  quartz:'f5e8cf',lapis:'638adf',flint:'8897ac',lignite:'84685e',paper:'c0bcce'}

// Two tint masks per mineral, including the dormant small-deposit variants.
function overlay(name, small, glow) {
  const dots = vein(name)
  if (small) {
    // Keep the upper glints but thin out the deposit.
    for (let i=0;i<256;i++) {
      if (dots[i]===1 || (dots[i]===2 && i%3!==0) || (dots[i]===3 && i%4===1)) dots[i]=0
    }
  }
  const path = 'material_sets/'+name+'/ore'+(small?'_small':'')+(glow?'_emissive':'')
  const levels = glow ? [0,83,123,163,193,216,247] : [0,110,151,190,221,244,255]
  // A missing second material color can resolve to white. Keep every facet
  // in the cutout base, and use the translucent pass for glints and shade.
  const opacity = ['paper','rough'].includes(name) ? [83,150,239] :
    ['flint','powder'].includes(name) ? [52,130,159] : [42,85,128]
  const useBloom = glow && (small ? name==='dull' : ['dull','fine','paper','powder'].includes(name))
  for (const secondary of [false,true]) {
    const pixels = dots.map((v,i) => {
      if (v && !secondary) return [levels[v],levels[v],levels[v],255]
      if (secondary && v>=4) {
        const light=[214,241,255][v-4]
        return [light,light,light,opacity[v-4]]
      }
      if (!v && secondary && (dots[i+16] || (i%16 !== 15 && dots[i+1]))) return [30,30,30,64]
      return clear
    })
    inlays.set(pixels,dots)
    put(path+(secondary?'_layer2':''),pixels,useBloom && !secondary ? bloom : undefined)
  }
  const base=sprites.get('gtceu:block/'+path)
  const accent=sprites.get('gtceu:block/'+path+'_layer2')
  assert(base.every((p,i)=>p[3]===(dots[i]?255:0)),path+' incomplete first tint')
  assert(accent.every((p,i)=>p[3]<255 && (!p[3] || p[0]<=30 || dots[i])),path+' detached highlight')
}

function windmill(base, mirrored) {
  // Four L-shaped stones rotate around the middle of each tile.
  return grid((x,y,i)=>{
    let a=mirrored?15-x:x, b=y
    for (let k=0;k<4 && !(a<8 && b<8);k++) [a,b]=[15-b,a]
    const joint=(a===0 || (b===4 && a>=4) || (b<4 && a===7) || (a===4 && b>=4))
    const edge=(a===1 || (b===5 && a>=5) || (a===5 && b>4))
    return shade(base[i],joint?-25:edge?11:0)
  })
}

function masonry(material, colors, base, emblem) {
  const save = (name,data) => put('stones/'+material+'/'+name,data)
  const cut = smooth(base,colors)
  const broken = cobble(colors)
  const laid = bricks(cut)
  save('stone',base)
  save('smooth',cut)
  save('polished',panel(cut,'trbl',2))
  save('cobble',broken)
  save('cobble_mossy',moss(broken,'cobble'))
  save('bricks',laid)
  save('bricks_cracked',cracks(laid))
  save('bricks_mossy',moss(laid))
  save('bricks_small',bricks(cut,4,4))
  save('bricks_square',bricks(cut,8,8))
  save('chiseled',chisel(cut,emblem))
  save('tiled',bricks(cut,8,8,0))
  save('tiled_small',bricks(cut,4,4,0))
  save('windmill_a',windmill(cut,false))
  save('windmill_b',windmill(cut,true))
}

export function gregtech() {
  const preview = []
  for (const [name,color] of Object.entries(samples)) {
    for (const small of [false,true]) {
      overlay(name,small,false)
      if (!small || !['paper','powder'].includes(name)) overlay(name,small,true)
    }
    const tint = rgb(color)
    // Show the actual two masks, with sample tints. Only the game knows
    // the material and host for a particular block.
    let sample=host
    for (const suffix of ['','_layer2']) {
      const layer=sprites.get('gtceu:block/material_sets/'+name+'/ore'+suffix)
      const color=suffix?mix(tint,rgb('fff8de'),.42):tint
      sample=layer.map((p,i)=>{
        const shaded=color.map((v,k)=>k===3?255:Math.round(v*p[k]/255))
        return mix(sample[i],shaded,p[3]/255)
      })
    }
    preview.push(sample)
  }
  // The gravel lies flat under a handful of tinted 3D pebbles.
  put('stones/gravel',tile('554d4c 6b6261 79706b 89817b 99918b afa59a',`
................
................
.....43...3.....
....321..43.....
......2..21.54..
..54..43....32..
..32.321..2.....
...1....43..3...
.....2.321......
....43....53....
..2.21...321.2..
.......3..1.....
.....43.....43..
.....21..2......
................
................`))
  put('stones/surface_rock_stone',rock.map(p=>mix(p,rgb('ffffff'),.70)))
  put('stones/asphalt/asphalt',stone(ramp('18181b 28272b 454145'),'ash',4))
  const limestone=put('marble',grain(marble,28,.44))
  masonry('marble',ramp('a59e92 ddd6c9 fbf7ef'),limestone,0)
  const aggregate=stone(ramp('3d3b39 69665b 948b77'),'clast',6)
  put('reinforced_stone',panel(aggregate,'trbl',2))
  masonry('red_granite',ramp('673e3b a46052 d48a70'),grain(granite,39,.63),2)
  for (const [name,s,pattern,i] of [
    ['basalt','292731 47454b 605f65','shale',1],
    ['black_granite','242129 423d45 685f62','tuff',2],
    ['light_concrete','897f72 ada596 c5bfb3','dune',3],
    ['dark_concrete','423b36 645743 7a6e5b','dune',4]
  ]) {
    const colors=ramp(s)
    masonry(name,colors,stone(colors,pattern,i),i%3)
  }
  return preview
}
