// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Run with Node 22.2+ from the pack root. No dependencies or external images.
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
import { gallery } from './src/gallery.mjs'
import { materials } from './src/pbr.mjs'
import { buildings } from './src/buildings.mjs'
import { fusion } from './src/fusion.mjs'
import { checkRepairs } from './src/repairs.mjs'
import { checkMaterials } from './src/check-materials.mjs'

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
buildings()
fusion()
materials()
const logo=icon()
preview('preview.png',logo,minerals,samples)

if (checking) {
  checkRepairs(files)
  checkMaterials(samples)
  const disk = ['assets','fusion'].flatMap(root=>readdirSync(root,{recursive:true,withFileTypes:true}))
    .filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/'))
  assert.deepEqual([...disk,'pack.png','preview.png'].sort(),[...files].sort())
  const {pack}=JSON.parse(readFileSync('pack.mcmeta','utf8'))
  for (const key of ['min_format','max_format']) assert.deepEqual(pack[key],[84,0])
  assert.match(readFileSync('NOTICE.md','utf8'),/CC-BY-NC-SA-4\.0/)
  assert.match(readFileSync('LICENSE','utf8'),/^Attribution-NonCommercial-ShareAlike 4\.0 International/)
}
const items=[...sprites.keys()].filter(id=>id.includes(':item/')).length
console.log(checking ? 'Verified' : 'Drew',sprites.size-items,'block sprites,',items,'item sprites, pack icon and preview')
const args=process.argv.slice(2)
const catalog=args.includes('--catalog')?JSON.parse(readFileSync(0,'utf8')):null
for (const arg of args) {
  if (arg==='--check' || arg==='--catalog') continue
  if (arg.endsWith('.png')) preview(arg,logo,minerals,samples)
  else if (arg.endsWith('.html')) write(arg,gallery(samples,catalog))
  else throw new Error('Expected --check, --catalog or an output path ending in .png or .html')
}
