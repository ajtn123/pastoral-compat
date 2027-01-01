// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Pastoral's compact glass and overlay art, adapted to Fusion for NeoForge.
// All sheets live in the conditional Fusion pack overlay. Without Fusion
// ordinary square sprites, their own animations and PBR maps stay active.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {block,clamp,clear,grid,mix,palette,png,pngBytes,rgb,shade,write} from './pixels.mjs'
import {sample} from './samples.mjs'
import {light} from './finish.mjs'
import {sheet,sheetMaps} from './pbr.mjs'

const rules=JSON.parse(readFileSync('src/connections.json','utf8'))
const {panes:corePanes,landscape}=JSON.parse(readFileSync('src/targets.json','utf8'))
const root='fusion/assets/'
const extra=root+'pastoral_compat/'
const json=(file,obj)=>write(file,JSON.stringify(obj,null,2)+'\n')
const match=type=>({type:'fusion:'+type})
const visible=rule=>({...match('and'),predicates:[rule,match('is_face_visible')]})
const glassConnections=visible(match('is_same_block'))
const vanilla=name=>'minecraft:'+name

function connected(id,layout,frames,options,clock) {
  const [cols,rows]=layout==='pieced'?[5,1]:[6,3]
  const width=cols*16,height=rows*16
  assert.equal(!!clock,frames.length>1,id)
  const file=root+id.replace(':','/textures/')+'.png'
  const animation=clock?{...clock,width,height}:undefined
  const meta={fusion:{type:'fusion:connecting',layout,...options},animation}
  write(file,pngBytes(sheet(frames.flat(),cols),width,height*frames.length,file))
  json(file+'.mcmeta',meta)
  sheetMaps(file,cols,rows,frames,animation)
}

const hidden=grid(()=>clear)
// Tile positions in Fusion's 6x3 layout, viewed from the front. The
// unused middle sprite is also the invisible inventory representation.
const layout=[
   0, 1, 2,   3, 5, 4,
   7,-1, 9,  12, 8, 6,
  14,15,16,  10,13,11
]
const lower=new Set(['farmland','dirt_path'])
function ground(kind) {
  const {tiles,targets,neighbors}=rules[kind]
  const grass=kind==='grass'
  const contact=grass?{...match('match_state'),block:'minecraft:grass_block',properties:{snowy:'false'}}:
    {...match('match_block'),blocks:neighbors.map(vanilla)}
  const texture='pastoral_compat:block/edge/'+kind
  const cards=layout.map(i=>i<0?hidden:sample(tiles[i]))
  connected(texture,'overlay',[cards],{
    connections:visible(contact),render_type:'cutout',tinting:grass?'biome_grass':undefined
  })
  for (const short of [false,true]) {
    const name=kind+(short?'_lowered':'')
    const group=targets.filter(n=>lower.has(n)===short)
    const h=short?15:16
    // Do not replace the original model or random variants. Keep both
    // cutouts above the solid surface and grass slightly above earth.
    const gap=grass ? .024 : .012
    const tex={edge:texture,particle:texture}
    const elements=[]
    for (const face of grass?['up']:['down','up','north','south','west','east']) {
      const horizontal=face==='up'||face==='down'
      const data={texture:'#edge',uv:[0,horizontal?0:16-h,16,16]}
      if (!short || face!=='up') data.cullface=face
      // Offset along the face normal only. An expanded cube bleeds onto
      // the next block and makes a narrow fringe the largest face on maps.
      const axis=horizontal?1:(face==='north'||face==='south'?2:0)
      const from=[0,0,0],to=[16,h,16]
      const positive=face==='up'||face==='south'||face==='east'
      from[axis]=to[axis]=positive?to[axis]+gap:-gap
      elements.push({from,to,faces:{[face]:data}})
    }
    json(extra+'models/block/'+name+'.json',{
      parent:'minecraft:block/block',textures:tex,elements
    })
    const blocks=group.map(n=>n==='grass_block'?{block:vanilla(n),properties:{snowy:'false'}}:vanilla(n))
    if (!short) blocks.push(...landscape)
    json(extra+'fusion/model_modifiers/blocks/'+name+'.json',{
      targets:blocks,ignore_missing_targets:short?undefined:true,
      append_models:[{model:'pastoral_compat:block/'+name,show_breaking_overlay:false}]
    })
  }
}

// Draw a lead frame in each metal's own pigment. Keep the opaque glint
// in the outer corner, the empty centre and the return at an inside elbow.
const casings={
  'accelerator/accelerator_observation':'589198',chaos_shielding:'894969',
  electromagnetic_shielding:'4e6f89',electron_permeable_neutronium_coated:'776ba6',
  fermi_energy_gap_transition:'6b85bb',infinity:'b7b4b0',non_photonic_matter_exclusion:'505a68',
  omni_purpose_infinity_fused:'9f90c5',optical_dynamic_coating_instrument_protective_shield:'6eada3',
  plasma_field:'b77866',quantum:'5796c2',rhenium_reinforced_energy:'ab8e6a',
  'vacuum_chamber/vacuum_chamber_observation':'6777a1'
}
const chemistry={
  amprosium_borosilicate:'595277',borosilicate:'88a2af',chemical_grade:'79b48a',
  cosmic_neutronium_borosilicate:'464962',draconium_borosilicate:'8e55ad',enderium_borosilicate:'349a92',
  hsss_borosilicate:'728b8d',naquadah_borosilicate:'477468',quarks_borosilicate:'5a5aa4',
  taranium_borosilicate:'9f7652',titanium_borosilicate:'967cab',tritanium_borosilicate:'ae5268',
  tungsten_borosilicate:'5c6271'
}
function pane(ink,opacity) {
  return rules.glass.tiles.map(tile=>sample(tile).map((p,i)=>{
    if (!p[3]) return opacity?[...ink.slice(0,3),opacity]:clear
    if (light(p)>155) return mix(ink,p,.72)
    const x=i%16,y=i>>4
    const lip=x===0||y===0?7:x===15||y===15?-9:0
    const color=shade(ink,(light(p)-85)*.84+lip)
    if (opacity) color[3]=171
    return color
  }))
}
function windowSet(namespace,name,pigments,opacity=0,clock) {
  const frames=pigments.map(ink=>pane(ink,opacity))
  block(namespace)(name,frames.flatMap(f=>f[0]),clock?{animation:clock}:undefined)
  connected(namespace+':block/'+name,'pieced',frames,{
    connections:glassConnections,render_type:'translucent'
  },clock)
}

// Keep GT's isolated face and 2x2 connection texture for machines. Fusion
// loads explicit 5x1 colour and LabPBR strips in Core's usual order:
// isolated, centre, vertical, horizontal, corner.
function industrialGlass() {
  for (const [kind,tint,opacity] of [
    ['tempered','a7b9ae',94],['cleanroom','b7c5c5',0],
    ['laminated','605c55',0],['fusion','485160',0]
  ]) {
    const name='casings/transparent/'+kind+'_glass'
    const file='assets/gtceu/textures/block/'+name
    const tiles=pane(rgb(tint),opacity).map((tile,index)=>tile.map((p,i)=>{
      if (kind==='tempered' || index===1) return p
      const u=Math.min(i%16,15-i%16),v=Math.min(i>>4,15-(i>>4))
      const along=index===0?Math.min(u,v):index===2?u:index===3?v:Math.max(u,v)
      if (along>1) return p
      // Enamel lip, corner fasteners and the inset titanium rail respectively.
      if (kind==='cleanroom') return along===1?rgb('e2e5de'):shade(p,4)
      if (kind==='laminated') {
        if (u===1 && v===1 && (index===0 || index===4)) return rgb('c2c8b5')
        return along===1?rgb('77736b'):shade(p,-13)
      }
      return along===1?shade(rgb('939bac'),(i%16)-(i>>4)):shade(p,-16)
    }))
    block('gtceu')(name,tiles[0],{gtceu:{connection_texture:'gtceu:block/'+name+'_ctm'}})
    png(file+'_ctm.png',sheet(tiles.slice(1),2),32,32)
    // Iris asks the resource manager for the colour sheet's metadata.
    // Core's atlas-only conversion cannot supply that separate lookup.
    connected('gtceu:block/'+name,'pieced',[tiles],{
      connections:visible(match('is_same_state'))
    })
  }
}

export function fusion() {
  industrialGlass()
  const panes=[]
  let panesAndBlocks=0
  for (const [name,{targets,tiles}] of Object.entries(rules)) {
    if (name==='grass'||name==='dirt') {
      ground(name)
      continue
    }
    assert.equal(name,targets[0])
    // Isolated, centre, north/south, east/west, missing diagonals.
    const frames=[tiles.map(sample)]
    connected('minecraft:block/'+name,'pieced',frames,{
      connections:glassConnections,render_type:'translucent'
    })
    panesAndBlocks+=targets.length
    if (targets.length===2) panes.push(vanilla(targets[1]))
  }
  assert.equal(panesAndBlocks,35)
  assert.equal(panes.length,17)
  json(extra+'fusion/model_modifiers/blocks/panes.json',{
    targets:[...panes,...corePanes,'botania:mana_glass_pane','botania:elf_glass_pane','botania:bifrost_pane'],
    ignore_missing_targets:true,pane_culling_fix:true
  })
  // One neutral template is tinted by several GT materials. Connect by
  // actual block, never by sprite, so two materials keep separate frames.
  const glass=rules.glass.tiles.map(id=>sample(id).map(p=>{
    const v=clamp(188+light(p)*.35)
    return [v,v,v,p[3]]
  }))
  block('gtceu')('material_sets/glass/block',glass[0])
  connected('gtceu:block/material_sets/glass/block','pieced',[glass],{
    connections:glassConnections,render_type:'translucent'
  })
  const core='gtoceum_core'
  for (const [metal,ink] of Object.entries(casings)) windowSet(core,'casings/'+metal+'_glass',[rgb(ink)])
  for (const [metal,ink] of Object.entries(chemistry)) windowSet('gregtech_chemistry',metal+'_glass',[rgb(ink)])
  windowSet(core,'force_field_glass',[rgb('5c62b4')])
  windowSet(core,'chromatic_glass',palette('e86470 f2c95c 78d98c 5cd1de 8085e8 d67dbf'),0,
    {frametime:60,interpolate:true})
  windowSet('botania','elf_glass',[rgb('62a89d')],84)
  windowSet('botania','mana_glass',[rgb('7689b6')],78)
  const spectrum=palette('d46d66 efb964 93c976 60bda9 727fd7 c37eb3')
  const hues=Array.from({length:18},(_,i)=>mix(spectrum[Math.floor(i/3)],spectrum[(Math.floor(i/3)+1)%6],(i%3)/3))
  windowSet('botania','bifrost',hues,78,{frametime:10,interpolate:true})
}
