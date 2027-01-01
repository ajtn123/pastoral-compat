// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blocks,clamp,inlays,pngBytes,write} from './pixels.mjs'
import {finishes,ground} from './materials.mjs'
import {swatch} from './relief.mjs'

const flat=[128,128,255,255], empty=[0,0,0,0]

// DirectX tangent space: red points right, green points down. Keep parallax
// flat because the rock and the ore are separate quads at the same depth.
function normal(x,y,ao) {
  const scale=127.5/Math.hypot(x,y,1)
  return [clamp(127.5+x*scale),clamp(127.5+y*scale),clamp(ao),255]
}

export function surface(file,tones,width=16,dots,patch) {
  const size=width*width
  assert.equal(tones.length,size,file)
  if (dots) assert.equal(dots.length,size,file)
  const {host,insert,stone}=finishes(file)
  const levels=Array.from(tones,c=>c==='.'?-1:parseInt(c,32))
  const composite=dots || levels.some(v=>v>=16)
  const base=composite?stone:patch?.host??host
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
    } else if (v>=0) {
      heights[i]=base.relief*(v/15-.5)+(patch?.offset[i]??0)
    }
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
    const finish=f?insert:(patch?.moss?.[i]?ground('moss_block'):base)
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

// Build each tile in its own tangent space. Empty colour tiles must also
// be empty in both companions. Fusion skips them before numbering sprites.
// Alpha 255 on a non-emissive specular tile is the LabPBR "off" sentinel.
// Zero alpha on every pixel would cause Fusion to discard the entire tile.
export function sheetMaps(file,columns,rows,frames,animation) {
  const width=16*columns,height=16*rows*frames.length
  const normals=[],specular=[]
  for (const frame of frames) {
    assert.equal(frame.length,columns*rows)
    for (const [i,tile] of frame.entries()) {
      const present=tile.some(c=>c[3])
      assert.equal(present,frames[0][i].some(c=>c[3]),file+' moving empty tile '+i)
      if (!present) {
        normals.push(Array(256).fill(empty))
        specular.push(Array(256).fill(empty))
        continue
      }
      const pair=surface(file,swatch(tile))
      normals.push(pair.normals)
      specular.push(pair.specular.map(([r,g,b,a])=>[r,g,b,a||255]))
    }
  }
  for (const [suffix,source] of [['_n',normals],['_s',specular]]) {
    const name=file.slice(0,-4)+suffix+'.png'
    write(name,pngBytes(sheet(source,columns),width,height,name))
    if (animation) write(name+'.mcmeta',JSON.stringify({animation},null,2)+'\n')
  }
}

export function sheet(tiles,columns) {
  return Array.from({length:tiles.length*256},(_,i)=>{
    const x=i%(16*columns),y=Math.floor(i/(16*columns))
    return tiles[(y>>4)*columns+(x>>4)][(y&15)*16+(x&15)]
  })
}

function materialFrame(file,frame,dots,layer,source) {
  if (!layer) {
    const tones=swatch(frame,dots)
    return {tones,host:finishes(file).host,offset:new Float32Array(tones.length)}
  }
  // A dark crack must not change the normal range across the *whole*
  // wall. Inherit the parent's height field. Add only the relief of the
  // brush, keeping the same heights on the undisturbed plane.
  const {kind,mask}=layer
  const offset=source.offset.slice()
  const moss=kind==='mossy'?mask.map(c=>c[3]!==0):null
  for (let i=0;i<offset.length;i++) {
    const [r,,,a]=mask[i]
    const depth=kind==='mossy' ? .12 : kind==='cracked' ? .43 : kind==='chiseled' ? .51 : .35
    offset[i]+=(kind==='mossy'||r>128?1:-1)*a/255*depth
  }
  const host=kind==='polished'?{...source.host,smooth:Math.max(source.host.smooth,124),pores:Math.min(source.host.pores,16)}:source.host
  return {tones:source.tones,host,offset,moss}
}

export function materials() {
  write('assets/minecraft/optifine/texture.properties','format=lab-pbr/1.3\n')
  const stock=new Map()
  const pastoral=JSON.parse(readFileSync('src/pastoral-relief.json','utf8'))
  for (const [name,tones] of Object.entries(pastoral)) {
    assert.match(name,/^[a-z0-9_]+$/)
    assert.match(tones,/^[.0-9a-v]{256}$/,name)
    const file='assets/minecraft/textures/block/'+name+'.png'
    maps(file,16,[surface(file,tones)])
    stock.set(file,[{tones,host:ground(name),offset:new Float32Array(256)}])
  }
  for (const [file,{pixels,width,animation,layer}] of blocks) {
    const frames=[], relief=[], size=width*width
    const dots=inlays.get(pixels)
    for (let i=0;i<pixels.length;i+=size) {
      const parent=layer && stock.get(layer.parent)?.[i/size]
      assert(!layer||parent,'No material for '+layer?.parent)
      const data=materialFrame(file,pixels.slice(i,i+size),dots,layer,parent)
      relief.push(data)
      frames.push(surface(file,data.tones,width,dots,data))
    }
    stock.set(file,relief)
    maps(file,width,frames,animation)
  }
  console.log('LabPBR pairs for',blocks.size,'companion blocks and',Object.keys(pastoral).length,'Pastoral sprites')
}
