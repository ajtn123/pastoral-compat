// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Pixel grids are always row-major. Shading ramps run from shadow to light.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { crc32, deflateSync, inflateSync } from 'node:zlib'
import assert from 'node:assert/strict'

function u32(n) {
  const bytes = Buffer.alloc(4)
  bytes.writeUInt32BE(n)
  return bytes
}
function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([u32(data.length), bytes, u32(crc32(bytes))])
}

export const files = new Set()
export const sprites = new Map()
// The gallery needs a thumbnail. Material maps need the full, unscaled sheet.
export const blocks = new Map()
export const inlays = new WeakMap()
export const checking = process.argv.includes('--check')

// The writer emits exactly IHDR, IDAT, IEND. Node builds using a different
// zlib version may encode the same scanlines differently.
function scanlines(bytes) {
  const data=bytes.subarray(41,-16)
  assert(bytes.subarray(33,-12).equals(chunk('IDAT',data)), 'Invalid PNG image data')
  const width=bytes.readUInt32BE(16), height=bytes.readUInt32BE(20)
  return inflateSync(data,{maxOutputLength:height*(1+4*width)})
}
// Read the encoded channels directly. Decoding into a premultiplied canvas
// would erase reflectance and gloss wherever emission (alpha) is zero.
export function firstFrame16(path) {
  const bytes=readFileSync(path)
  assert.equal(bytes.readUInt32BE(16),16,path)
  const data=scanlines(bytes)
  return grid((x,y)=>{
    const i=y*65+x*4+1
    assert.equal(data[y*65],0,path)
    return Array.from(data.subarray(i,i+4))
  })
}
function sameFile(file,expected) {
  const disk=readFileSync(file)
  if (disk.equals(expected)) return true
  return file.endsWith('.png') && disk.subarray(0,33).equals(expected.subarray(0,33)) &&
    disk.subarray(-12).equals(expected.subarray(-12)) && scanlines(disk).equals(scanlines(expected))
}
export function write(file, bytes) {
  assert(!files.has(file), 'Duplicate output ' + file)
  files.add(file)
  if (checking && (file.startsWith('fusion/') || file.startsWith('assets/') || file==='pack.png' || file==='preview.png')) {
    assert(sameFile(file,Buffer.from(bytes)), 'Regenerate ' + file)
  } else {
    mkdirSync(dirname(file), {recursive:true})
    writeFileSync(file, bytes)
  }
}

export function pngBytes(pixels,width=16,height=16,file='preview') {
  assert.equal(pixels.length, width * height, file)
  const raw = Buffer.alloc(height * (1 + width * 4))
  pixels.forEach((p, i) => {
    assert(p?.length === 4 && p.every(n => Number.isInteger(n) && n >= 0 && n <= 255), file+' pixel '+i)
    raw.set(p, i * 4 + 1 + Math.floor(i / width))
  })
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(width), u32(height), Buffer.from([8,6,0,0,0])])),
    chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
  ])
}
export function png(file, pixels, width = 16, height = 16, animation) {
  const bytes=pngBytes(pixels,width,height,file)
  if (file.startsWith('assets/')) {
    assert(pixels.some(p=>p[3]), 'Empty texture '+file)
    const firstFrame = width===16 ? pixels.slice(0,256) :
      grid((x,y)=>pixels[Math.floor(y*width/16)*width+Math.floor(x*width/16)])
    const match = /^assets\/([a-z0-9_]+)\/textures\/((?:block|item)\/[a-z0-9_./-]+)\.png$/.exec(file)
    assert(match,'Unexpected texture path '+file)
    sprites.set(match[1]+':'+match[2],firstFrame)
    if (match[2].startsWith('block/')) blocks.set(file,{pixels,width,animation})
  }
  write(file, bytes)
}

export const clear = [0,0,0,0]
export function rgb(hex) {
  assert(/^[0-9a-f]{6}$/i.test(hex), 'Expected RRGGBB, got '+hex)
  return [...Buffer.from(hex,'hex'),255]
}
export const palette = text => text.trim().split(/\s+/).map(rgb)
export const clamp = n => Math.max(0,Math.min(255,Math.round(n)))
export const mix = (a,b,t) => a.map((v,i)=>clamp(v+(b[i]-v)*t))
export const shade = (color,delta) => color.map((c,i)=>i===3?c:clamp(c+delta))
export const grid = fn => Array.from({length:256},(_,i)=>fn(i%16,i>>4,i))
export const at = (x,y) => (x&15)+16*(y&15)
export const shift = (pixels,x,y) => grid((a,b)=>pixels[at(a+x,b+y)])
export const flip = pixels => grid((x,y)=>pixels[at(15-x,y)])
export const over = (base,top) => base.map((p,i)=>top[i][3]?top[i]:p)
export function stamp(dst, colors, x, y, rows) {
  for (const [j,row] of rows.split('/').entries()) {
    for (const [i,c] of [...row].entries()) {
      if (c==='.') continue
      assert(colors[c], 'Missing shade '+c+' in '+row)
      dst[at(x+i,y+j)] = colors[c]
    }
  }
  return dst
}
export function tile(colors, pattern) {
  const ramp = typeof colors === 'string' ? palette(colors) : colors
  const rows = pattern.trim().split(/\s+/)
  assert.equal(rows.length, 16)
  for (const row of rows) assert.equal(row.length, 16, row)
  return [...rows.join('')].map(ch => ch==='.' ? clear : ramp[+ch] ?? assert.fail(ch))
}
export const block = namespace => sprite(namespace, 'block')
export const item = namespace => sprite(namespace, 'item')
function sprite(namespace, kind) {
  return (name, pixels, metadata) => {
    const file = 'assets/'+namespace+'/textures/'+kind+'/'+name+'.png'
    const frames = pixels.length/256
    assert(Number.isInteger(frames) && frames>=1, file)
    assert.equal(Boolean(metadata?.animation), frames>1, 'Frame count for '+file)
    if (frames>1) {
      const {frametime=1,frames:order=[]}=metadata.animation
      assert(Number.isInteger(frametime) && frametime>=1,file)
      for (const frame of order) {
        const index=frame.index ?? frame, duration=frame.time ?? frametime
        assert(Number.isInteger(index) && index>=0 && index<frames,file)
        assert(Number.isInteger(duration) && duration>0,file)
      }
      for (let f=0;f<frames;f++) assert(pixels.slice(256*f,256*f+256).some(p=>p[3]),file+' blank frame '+f)
    }
    png(file,pixels,16,16*frames,metadata?.animation)
    if (metadata) write(file+'.mcmeta', JSON.stringify(metadata,null,2)+'\n')
    return pixels
  }
}
export function animated(count, draw) {
  const frames=Array.from({length:count},(_,frame)=>draw(frame))
  const sheet=frames.flat()
  if (inlays.has(frames[0])) {
    const shape=inlays.get(frames[0])
    for (const frame of frames) assert.deepEqual(inlays.get(frame),shape,'Moving mineral inlay')
    inlays.set(sheet,shape)
  }
  return sheet
}
