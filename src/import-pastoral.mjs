// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Relief study derived from Pastoral Beta 1.6.4 by FLower_Basket0721.
// Only refreshing the source swatches requires the original ZIP and a JDK.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {swatch} from './relief.mjs'

const file=process.argv[2]
assert(file,'Provide the original Pastoral Beta 1.6.4 ZIP')
const hash='87c1cff981bcd4ea17d7331c98fd9eecbdfe069ba5c5275d32d22a096815300cd893de1db5d8d98946832de932c88832967febbc0c2e849abd999033b8102c02'
assert.equal(createHash('sha512').update(readFileSync(file)).digest('hex'),hash,'Unexpected Pastoral version')
const input=execFileSync('java',['-XX:ActiveProcessorCount=1','-Xmx64m','-Djava.awt.headless=true',
  'src/Pastoral.java',file],{encoding:'ascii',maxBuffer:4<<20})
const sources=new Map(input.trim().split(/\r?\n/).map(line=>{
  const [name,colors]=line.split(' ')
  const pixels=colors.match(/.{8}/g)
  assert.equal(pixels.length,256,name)
  return [name,pixels]
}))

// Select actual 16px Pastoral tiles. Do not attach maps to unmodified game
// sprites, separate model parts, moving fluids, flames or animated sheets.
const includes=[
  /^(stone|deepslate|blackstone|basalt|tuff|granite|diorite|andesite|cobblestone|cobbled_deepslate|calcite|dripstone_block|bedrock|netherrack|end_stone|obsidian|crying_obsidian|gilded_blackstone|ancient_debris|reinforced_deepslate|lodestone|cinnabar|sulfur|potent_sulfur)(_|$)/,
  /(^|_)(ore|bricks|tiles|sandstone|sand|gravel|terracotta|concrete|wool|nylium|ice|dirt|mud|moss_block|obsidian|prismarine|glowstone|quartz|amethyst|resin|purpur)(_|$)/,
  /^(polished_|smooth_stone|cut_|chiseled_|cracked_|mossy_|grass_block|snow$|clay$|packed_mud|soul_soil|podzol|mycelium|farmland|dirt_path|magma$|pale_moss|sea_lantern|budding_amethyst|bricks$|bone_block|hay_block)/,
  /(^|_)(planks|log|leaves|shelf|trapdoor|door|fence|stem|glass)(_|$)/,
  /^(bamboo_(mosaic|block)|stripped_bamboo_block|warped_stem|crimson_stem|bookshelf|barrel|ladder$|crafting_table|jukebox|noteblock|note_block|composter|beehive|bee_nest)/,
  /(^|_)(copper|iron|gold|diamond|netherite|emerald|lapis|lightning_rod|rail|hopper|cauldron|anvil)(_|$)/,
  /^(redstone_(lamp|block)|furnace|blast_furnace|smoker|dispenser|dropper|piston|observer|crafter|smithing_table|stonecutter|grindstone)/
]
const out={}
for (const name of [...sources.keys()].sort()) {
  if (!includes.some(re=>re.test(name)) || /^(stonecutter_saw|attached_|pumpkin_stem|melon_stem)/.test(name)) continue
  const colors=sources.get(name)
  const pixels=colors.map(pixel=>{
    const [a,r,g,b]=Buffer.from(pixel,'hex')
    return [r,g,b,a]
  })
  if (!pixels.some(p=>p[3])) continue
  let ore
  if (name.endsWith('_ore') || name==='gilded_blackstone') {
    // The overworld rocks use grays, including their shadow rims. The Nether
    // deposits use the exact netherrack and blackstone palettes beneath them.
    const host=name.startsWith('nether_')?'netherrack':name==='gilded_blackstone'?'blackstone':null
    const ground=host && new Set(sources.get(host))
    ore=pixels.map(([r,g,b,a],i)=>a && (ground?!ground.has(colors[i]):r!==g || g!==b))
    const area=ore.filter(Boolean).length
    assert(area>=12 && area<100,name+' mineral area '+area)
  }
  out[name]=swatch(pixels,ore)
}
const json=JSON.stringify(out,null,2)+'\n'
const target='src/pastoral-relief.json'
if (process.argv.includes('--check')) assert(readFileSync(target,'utf8')===json,'Refresh '+target)
else writeFileSync(target,json)
console.log(Object.keys(out).length,'Pastoral swatches')
