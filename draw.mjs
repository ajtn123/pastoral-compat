// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Run with Node 22.2+ from the pack root. No dependencies or source images.
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { checking, files, sprites, block, write } from './src/pixels.mjs'
import { icon } from './src/icon.mjs'
import { preview } from './src/preview.mjs'
import { gregtech } from './src/gregtech.mjs'
import { quartz } from './src/quartz.mjs'
import { space } from './src/stellaris.mjs'
import { coreStones } from './src/orbits.mjs'
import { rubber } from './src/trees.mjs'
import { ars } from './src/ars.mjs'
import { botany } from './src/botany.mjs'
import { silence } from './src/silence.mjs'
import { garden } from './src/garden.mjs'
import { wildflowers } from './src/wildflowers.mjs'
import { specimenItems } from './src/specimen-items.mjs'
import { deposits } from './src/mineralogy.mjs'

const minerals=gregtech()
rubber(block('gtceu'))
quartz()
space()
coreStones()
ars()
botany()
silence()
garden()
wildflowers()
specimenItems()
const samples=deposits()
const logo=icon()
preview('preview.png',logo,minerals,samples)

if (checking) {
  const disk = readdirSync('assets',{recursive:true,withFileTypes:true})
    .filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/'))
  assert.deepEqual([...disk,'pack.png','preview.png'].sort(),[...files].sort())
  const {pack}=JSON.parse(readFileSync('pack.mcmeta','utf8'))
  for (const key of ['min_format','max_format']) assert.deepEqual(pack[key],[84,0])
  assert.match(readFileSync('NOTICE.md','utf8'),/CC-BY-NC-SA-4\.0/)
  assert.match(readFileSync('LICENSE','utf8'),/^Attribution-NonCommercial-ShareAlike 4\.0 International/)
}
const items=[...sprites.keys()].filter(id=>id.includes(':item/')).length
console.log(checking ? 'Verified' : 'Drew',sprites.size-items,'block sprites,',items,'item sprites, pack icon and preview')
for (const arg of process.argv.slice(2)) {
  if (arg==='--check') continue
  if (arg.endsWith('.png')) preview(arg,logo,minerals,samples)
  else if (arg.endsWith('.html')) {
    const entries=[...sprites.keys()].sort().map(id=>{
      const path=id.replace(':','/textures/')
      const bytes=readFileSync('assets/'+path+'.png')
      const width=bytes.readUInt32BE(16), frames=bytes.readUInt32BE(20)/width
      assert(Number.isInteger(frames),id)
      return {id,width,frames,image:'data:image/png;base64,'+bytes.toString('base64')}
    })
    const template=readFileSync('src/gallery.html','utf8')
    write(arg,template.replace('/*SPRITES*/[]',JSON.stringify(entries)))
  } else throw new Error('Expected --check or an output path ending in .png or .html')
}
