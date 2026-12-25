// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Run with Node 22.2+ from the pack root. No dependencies or source images.
import { readdirSync } from 'node:fs'
import { deepStrictEqual } from 'node:assert'
import { checking, files, png, sprites, block } from './src/pixels.mjs'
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

if (checking) {
  const disk = readdirSync('assets',{recursive:true,withFileTypes:true})
    .filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/'))
  deepStrictEqual(disk.sort(),[...files].sort())
}
console.log(checking ? 'Verified' : 'Drew',sprites.size,'block sprites and',files.size-sprites.size,'supporting files')
export { sprites, minerals }
