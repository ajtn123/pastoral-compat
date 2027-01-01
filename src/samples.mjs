// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Palette and pixel studies of Pastoral Beta 1.6.5 by FLower_Basket0721.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const tiles=JSON.parse(readFileSync('src/pastoral-tiles.json','utf8'))
const cache=new Map()
export function sample(name) {
  if (!cache.has(name)) {
    assert(tiles[name],'No Pastoral swatch for '+name)
    const [table,indices]=tiles[name]
    const rgba=table.split(' ').map(code=>{
      const [a,r,g,b]=Buffer.from(code,'hex')
      return [r,g,b,a]
    })
    const pixels=Array.from(Buffer.from(indices,'base64'),index=>rgba[index])
    assert(pixels.length===256 && pixels.every(Boolean),name)
    cache.set(name,pixels)
  }
  return cache.get(name)
}
