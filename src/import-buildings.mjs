// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Refresh the independent drawing list from the public family definitions.
// No client assets, jars or generated textures are input to this step.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const root=process.argv[2]
assert(root,'Pass the path to GTOCEuM/core')
const rows=file=>readFileSync(join(root,'src',file),'utf8').split(/\r?\n/)
  .filter(line=>line && !line.startsWith('#')).map(line=>line.split('\t'))
const prefix='gtoceum_core:block/building/'
const surfaces=new Map(), sources=new Map(), layers=new Map()
// Match the full, rough stone equivalents of Pastoral's terrain targets.
// The base rule already handles vanilla. Do not wrap partial blocks, ores
// in storage form, decorated masonry or machined surfaces with soil.
const rocks=new Set((
  'granite andesite diorite tuff deepslate blackstone basalt calcite dripstone sandstone red_sandstone '+
  'marble red_granite livingrock ae2_sky_stone '+
  'gloomstone echolith chimestone echo_slade echo_tuff resonant_gneiss siltstone_of_soul soulchalk sculkstone sculk_stone '+
  'moon_stone moon_deepslate mars_stone ash_stone casus_astrum_stone ceres_stone enceladus_stone ganymede_stone '+
  'glacio_stone io_stone mercury_stone pluto_stone saturn_ring_stone sky_stone titan_stone venus_stone venus_sandstone'
).split(' '))
function natural(name) {
  const bare=name.replace(/^(cracked|mossy)_/,'').replace(/^cobbled_/,'').replace(/_(cobblestone|bricks?)$/,'')
  return rocks.has(bare) || /^metamorphic_[a-z]+_(stone|cobblestone|bricks)$/.test(name.replace(/^(cracked|mossy)_/,'')) ||
    ['mars_cobblestone','moon_cobblestone','moon_cracked_stone_bricks','dark_cobblestone'].includes(name)
}
const panes=[],landscape=new Set()
for (const [name,source,forms,surface] of rows('building/families.tsv')) {
  if (forms.split(',').includes('pane')) panes.push('gtoceum_core:'+name+'_pane')
  const full=forms.split(',').includes('block')
  const id=full?'gtoceum_core:'+name:source
  if (!id.startsWith('minecraft:') && natural(name)) landscape.add(id)
  if (!surfaces.has(id)) surfaces.set(id,surface.split(','))
  sources.set(name,source)
  if (!full || !surface.startsWith(prefix)) continue
  const kind=name.startsWith('cracked_')?'cracked':name.startsWith('mossy_')?'mossy':
    ['chiseled_bricks','chiseled_mud_bricks'].includes(name)?'chiseled':
    /^polished_.*bricks?$/.test(name)?'polished':null
  if (!kind) continue
  const originals=surfaces.get(source)
  const faces=surface.split(',')
  assert.equal(originals?.length,faces.length,name)
  for (const [i,face] of faces.entries()) {
    assert(face.startsWith(prefix),face)
    // Top and bottom may share a single tile. Keep the direct parent so
    // patina over polished brick is layered in precisely that order.
    if (!layers.has(face)) layers.set(face,[face.slice(prefix.length),kind,originals[i]])
  }
}
const drawings={}
for (const [name,kind,color] of rows('artwork/finishes.tsv')) {
  const source=sources.get(name) ?? sources.get(name+'_planks')
  const face=surfaces.get(source)?.[0]
  assert(face,name+' from '+source)
  ;(drawings[kind]??=[]).push([name,face==='material'?'#'+color:face])
}
const group=entries=>entries.map(row=>'    '+JSON.stringify(row)).join(',\n')
const json='{\n'+Object.entries({...drawings,layers:[...layers.values()]})
  .map(([kind,entries])=>'  "'+kind+'": [\n'+group(entries)+'\n  ]').join(',\n')+'\n}\n'
const targets=JSON.stringify({panes,landscape:[...landscape].sort()},null,2)+'\n'
for (const [file,text] of [['src/buildings.json',json],['src/targets.json',targets]]) {
  if (process.argv.includes('--check')) assert(readFileSync(file,'utf8')===text,'Refresh '+file)
  else writeFileSync(file,text)
}
console.log(Object.values(drawings).flat().length,'finishes,',layers.size,'layered sprites,',panes.length,
  'panes and',landscape.size,'landscape targets')
