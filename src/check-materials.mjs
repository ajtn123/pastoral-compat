// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {firstFrame16,inlays} from './pixels.mjs'
import {facetMaps,relight} from './lighting.mjs'
import {surface} from './pbr.mjs'

// Check decoded material data as well as the byte-for-byte regeneration test.
export function checkMaterials(samples) {
  const glowing=new Set(['origin_core_crystal','remnant_spirit_stone','soul_jade_crystal','star_blood_crystal'])
  for (const {scope,id,masks} of samples.values()) {
    for (const [n,mask] of masks.entries()) {
      const channels=facetMaps(scope,mask,n)
      const label=scope+' layout '+(n+1)
      assert.equal(channels.some(p=>p[5]>0),glowing.has(id),label+' glow')
      assert(channels.some(p=>p[3] && p[0]<120) && channels.some(p=>p[3] && p[0]>135),label+' slope')
      const lit=angle=>channels.map(p=>relight([110,110,110],p,angle)[0])
      assert.notDeepEqual(lit(-42),lit(42),label+' light response')
      // Combine the masks and recalculate the same deposit as a single cutout.
      // No internal seam should depend on how the tint layers were divided.
      const file='assets/gregtech_mineralogy/textures/block/minerals/'+scope+'/ore.png'
      const joint=surface(file,channels.map(p=>p[3]?'a':'.').join(''),16,inlays.get(mask.primary))
      for (const [i,[x,y,ao,smooth,reflection,emission]] of channels.entries()) {
        if (!smooth) continue
        assert.deepEqual([x,y,ao,255],joint.normals[i],label+' normal '+i)
        assert.deepEqual([smooth,reflection,emission],
          [joint.specular[i][0],joint.specular[i][1],joint.specular[i][3]],label+' finish '+i)
      }
    }
  }

  const read=name=>firstFrame16('assets/minecraft/textures/block/'+name+'_s.png')
  const diamond=read('diamond_ore'),gold=read('gold_ore')
  const glossy=diamond.filter(p=>p[0]>160)
  assert(glossy.length>=12 && glossy.length<100)
  assert(glossy.every(p=>p[1]===39 && !p[3]))
  assert(gold.some(p=>p[1]===231) && gold.some(p=>p[1]===10))
  assert(read('copper_block').every(p=>p[1]===234))
  assert(read('oxidized_copper').every(p=>p[1]<230))
  assert(read('stone').every(p=>p[0]<60 && !p[3]))
  assert(read('glass').every(p=>!p[0] || p[0]>200))
  assert(read('light_gray_concrete').every(p=>p[0]<60))
  const swatches=JSON.parse(readFileSync('src/pastoral-relief.json','utf8'))
  for (const key of ['stone','deepslate','deepslate_top','netherrack','end_stone','blackstone','basalt_side','basalt_top'])
    assert(swatches[key],key+' host')
}
