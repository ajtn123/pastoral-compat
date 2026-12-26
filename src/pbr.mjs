// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blocks,clamp,inlays,pngBytes,write} from './pixels.mjs'
import {finishes} from './materials.mjs'
import {swatch} from './relief.mjs'

const flat=[128,128,255,255], empty=[0,0,0,0]

// DirectX tangent space: red points right, green points down. Keep parallax
// flat because the rock and the ore are separate quads at the same depth.
function normal(x,y,ao) {
  const scale=127.5/Math.hypot(x,y,1)
  return [clamp(127.5+x*scale),clamp(127.5+y*scale),clamp(ao),255]
}

export function surface(file,tones,width=16,dots) {
  const size=width*width
  assert.equal(tones.length,size,file)
  if (dots) assert.equal(dots.length,size,file)
  const {host,insert,stone}=finishes(file)
  const levels=Array.from(tones,c=>c==='.'?-1:parseInt(c,32))
  const composite=dots || levels.some(v=>v>=16)
  const base=composite?stone:host
  const heights=new Float32Array(size)
  const facets=new Float32Array(size)
  for (let i=0;i<size;i++) {
    const v=levels[i]
    // Build the full facet before cutting it into primary, secondary and
    // painted masks. At their shared edge no layer should introduce a bevel.
    const step=dots?.[i] || (v>=16?1+(v-16)/3:0)
    if (step) {
      const t=(step-1)/5
      facets[i]=step
      heights[i]=insert.relief*(.63+t*.88)
    } else if (v>=0) heights[i]=base.relief*(v/15-.5)
  }

  const normals=[],specular=[]
  for (let i=0;i<size;i++) {
    const v=levels[i]
    if (v<0) {
      normals.push(flat)
      specular.push(empty)
      continue
    }
    const x=i%width, y=Math.floor(i/width)
    const l=heights[x?i-1:i+width-1], r=heights[x===width-1?i-width+1:i+1]
    const u=heights[y?i-width:i+size-width], d=heights[y===width-1?i-size+width:i+width]
    const f=facets[i], t=f?(f-1)/5:v/15
    const finish=f?insert:base
    // A small bias keeps single-pixel chips angled, even between two empty
    // neighbors. A dark facet faces away from the painted upper-left glint.
    const edge=f?(.5-t)*finish.relief*.7:0
    const cavity=Math.max(0,(l+r+u+d)/4-heights[i])
    const ao=255-Math.min(54,cavity*106)
    normals.push(normal((l-r)*.59+edge,(u-d)*.59+edge,ao))
    const shine=clamp(finish.smooth+(t-.5)*(f?62:24))
    const emit=finish.emission && t>=.6?clamp(finish.emission*t):0
    specular.push([shine,finish.reflection,finish.pores,emit])
  }
  return {normals,specular}
}

function maps(file,width,frames,animation) {
  const height=width*frames.length
  assert.equal(frames.length>1,Boolean(animation),file)
  for (const [suffix,channel] of [['_n','normals'],['_s','specular']]) {
    const path=file.slice(0,-4)+suffix+'.png'
    const pixels=frames.flatMap(f=>f[channel])
    if (channel==='normals') {
      assert(pixels.every(([r,g,b,a])=>a===255 && b>=192 && (r*2-255)**2+(g*2-255)**2<=255**2),
        'Invalid LabPBR normal '+path)
    } else {
      assert(pixels.every(([r,g,b,a])=>a<255 && (g<230 || !b)),'Invalid LabPBR finish '+path)
    }
    // Alpha is data. In particular, specular pixels with alpha zero must
    // keep all three RGB channels. Never route them through color compositing.
    write(path,pngBytes(pixels,width,height,path))
    if (animation) write(path+'.mcmeta',JSON.stringify({animation},null,2)+'\n')
  }
}

export function materials() {
  write('assets/minecraft/optifine/texture.properties','format=lab-pbr/1.3\n')
  for (const [file,{pixels,width,animation}] of blocks) {
    const frames=[], size=width*width
    const dots=inlays.get(pixels)
    for (let i=0;i<pixels.length;i+=size) {
      const tones=swatch(pixels.slice(i,i+size),dots)
      frames.push(surface(file,tones,width,dots))
    }
    maps(file,width,frames,animation)
  }
  const pastoral=JSON.parse(readFileSync('src/pastoral-relief.json','utf8'))
  for (const [name,tones] of Object.entries(pastoral)) {
    assert.match(name,/^[a-z0-9_]+$/)
    assert.match(tones,/^[.0-9a-v]{256}$/,name)
    const file='assets/minecraft/textures/block/'+name+'.png'
    maps(file,16,[surface(file,tones)])
  }
  console.log('LabPBR pairs for',blocks.size,'companion blocks and',Object.keys(pastoral).length,'Pastoral sprites')
}
