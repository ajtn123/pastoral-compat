// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Relief study derived from Pastoral Beta 1.6.5 by FLower_Basket0721.
// Only refreshing the source swatches requires the original ZIP and a JDK.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {swatch} from './relief.mjs'
import {adapt,models,modelPath} from './repairs.mjs'

const file=process.argv[2]
assert(file,'Provide the original Pastoral Beta 1.6.5 ZIP')
const hash='2a71514aa6fc9c69cce1bead1af5428168fd05b6cee14f5a422805563bda175f58f25fd320a25aa06f3fc1c8638f36b52d5088d5f5da3d767008e99556999234'
assert.equal(createHash('sha512').update(readFileSync(file)).digest('hex'),hash,'Unexpected Pastoral version')
const input=execFileSync('java',['-XX:ActiveProcessorCount=1','-Xmx64m','-Djava.awt.headless=true',
  'src/Pastoral.java',file,...models],{encoding:'ascii',maxBuffer:8<<20})
const properties=new Map()
const lines=input.trim().split(/\r?\n/)
for (const line of lines) {
  const [path,key,...value]=line.split(' ')
  if (!path.endsWith('.properties')) continue
  if (!properties.has(path)) properties.set(path,{})
  properties.get(path)[key]=value.join(' ')
}
const sources=new Map(lines.filter(line=>!line.startsWith('@')&&!line.includes('.properties ')).map(line=>{
  const [name,colors]=line.split(' ')
  const pixels=colors.match(/.{8}/g)
  assert.equal(pixels.length,256,name)
  return [name,pixels]
}))

// Select actual 16px Pastoral tiles. Do not attach maps to unmodified game
// sprites, separate model parts, moving fluids, flames or animated sheets.
const includes=[
  /^(honeycomb_block|smooth_basalt|shroomlight|(?:nether|warped)_wart_block|dried_kelp_(?:side|top|bottom)|(?:ochre|verdant|pearlescent)_froglight_(?:top|side))$/,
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
  if (name.includes('/') || !includes.some(re=>re.test(name)) || /^(stonecutter_saw|attached_|pumpkin_stem|melon_stem)/.test(name)) continue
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
function save(name,json) {
  if (process.argv.includes('--check')) assert(readFileSync(name,'utf8')===json,'Refresh '+name)
  else {
    mkdirSync(dirname(name),{recursive:true})
    writeFileSync(name,json)
  }
}
const geometry=lines.filter(line=>line.startsWith('@'))
assert.equal(geometry.length,models.length)
for (const entry of geometry) {
  const [name,data]=entry.slice(1).split(' ')
  const model=JSON.parse(Buffer.from(data,'base64').toString('utf8'))
  save(modelPath(name),JSON.stringify(adapt(name,model))+'\n')
}
save('src/pastoral-relief.json',JSON.stringify(out,null,2)+'\n')

// A small indexed palette per tile keeps the paint sources legible offline.
// Do not copy the upstream ZIP into the companion or ship its standalone tiles.
const templates=new Set(('raw_copper_block raw_iron_block raw_gold_block sand sandstone_top clay gravel snow glass oak_planks '+
  'stone stone_bricks cracked_stone_bricks mossy_stone_bricks cobblestone mossy_cobblestone '+
  'polished_granite polished_andesite polished_diorite polished_tuff smooth_stone smooth_stone_slab_side '+
  'cracked_deepslate_bricks cracked_nether_bricks cracked_polished_blackstone_bricks cracked_deepslate_tiles '+
  'chiseled_stone_bricks chiseled_sandstone cut_copper cut_sandstone sandstone cut_red_sandstone '+
  'bamboo_mosaic oak_door_top oak_door_bottom oak_trapdoor oak_planks stripped_oak_log stripped_oak_log_top '+
  'oak_log_top spruce_planks iron_block gold_block diamond_block copper_block quartz_block_side '+
  'amethyst_block white_glazed_terracotta packed_ice blue_ice ice').split(' '))
for (const wood of ['spruce','cherry','dark_oak','crimson','jungle','birch']) {
  for (const face of ['planks','door_top','door_bottom','trapdoor']) templates.add(wood+'_'+face)
}
const families=JSON.parse(readFileSync('src/buildings.json','utf8'))
for (const row of Object.values(families).flat()) {
  const name=row.at(-1)
  if (name.startsWith('minecraft:block/')) templates.add(name.slice('minecraft:block/'.length))
}
const connections={}
for (const path of [...properties.keys()].sort()) {
  const rule=properties.get(path)
  assert(['ctm_compact','overlay'].includes(rule.method),path)
  const folder=path.slice(0,path.lastIndexOf('/')+1)
  const tiles=rule.tiles==='0-16'?Array.from({length:17},(_,i)=>i):
    rule.tiles==='0-4'?[0,1,2,3,4]:rule.tiles.split(' ')
  const key=folder.split('/').at(-2)
  const entry=connections[key]??={targets:[],tiles:tiles.map(i=>folder+i)}
  for (const tile of entry.tiles) templates.add(tile)
  entry.targets.push(...rule.matchBlocks.split(/\s+/))
  if (rule.method==='overlay') {
    if (rule.connectBlocks) entry.neighbors=rule.connectBlocks.split(/\s+/)
    if (rule.connectTiles) {
      assert.equal(rule.tintBlock,'grass_block')
      assert(rule.connectTiles.split(/\s+/).every(v=>/^grass_block_top_[123]$/.test(v)))
      entry.neighbors=[rule.tintBlock]
    }
    entry.targets=[...new Set(entry.targets.map(v=>v==='gstone_bricks'?'stone_bricks':v))]
  }
}
assert.equal(properties.size,37)
assert.equal(Object.keys(connections).length,20)
const ink=[]
for (const name of [...templates].sort()) {
  const pixels=sources.get(name)
  assert(pixels,'Missing reference '+name)
  const palette=[...new Set(pixels)]
  const indices=Buffer.from(pixels.map(p=>palette.indexOf(p))).toString('base64')
  ink.push('  '+JSON.stringify(name)+': '+JSON.stringify([palette.join(' '),indices]))
}
save('src/pastoral-tiles.json','{\n'+ink.join(',\n')+'\n}\n')
save('src/connections.json',JSON.stringify(connections,null,2)+'\n')
console.log(Object.keys(out).length,'relief swatches,',ink.length,'reference tiles,',properties.size,'connection rules')
