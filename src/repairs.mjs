// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Pastoral 1.6.5 models adapted for the slots used by Minecraft 26.1.2.
// Keep the source meshes in one place. The pinned import is responsible for
// emitting the repaired models, and --check can repeat the comparison.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const metals=['','exposed_','weathered_','oxidized_']
const machines=['furnace','blast_furnace','smoker','jukebox']
const slots=['top','bottom'].flatMap(y=>['left','mid','right'].map(x=>y+'_'+x))
export const models=[
  ...metals.flatMap(m=>[m+'copper_chain',m+'copper_bars_side_alt']),
  'iron_chain','loom','barrel','barrel_open','furnace','blast_furnace','smoker',
  ...machines.flatMap(m=>['','_on'].map(state=>'detail/'+m+'/'+m+state)),
  ...Array.from({length:6},(_,i)=>'detail/bookshelf/bookshelf_'+(i+1)),
  ...slots.map(s=>'chiseled_bookshelf_empty_slot_'+s),
  ...['top_left','top_mid','bottom_mid','bottom_right'].map(s=>'template_chiseled_bookshelf_slot_'+s)
]
export const modelPath=id=>'assets/minecraft/models/block/'+id+'.json'

export function adapt(id,model) {
  assert(models.includes(id))
  // These empty slots were exported as zero-area boxes with six unbound
  // faces. Their occupied siblings already have the right book texture.
  if (id.includes('chiseled_bookshelf_empty_slot_')) {
    assert(model.elements.every(e=>e.from.every((v,i)=>v===e.to[i])))
    return {textures:{particle:'block/detail/chiseled_bookshelf/book_'+(id.includes('_top_')?1:2)},elements:[]}
  }
  const t=model.textures
  const bind=(key,index)=>t[key]??=t[index]
  if (id.startsWith('template_chiseled_bookshelf_slot_')) {
    t.particle=Object.values(t).find(v=>v.startsWith('block/detail/chiseled_bookshelf/'))
    assert(t.particle)
  }
  if (id.endsWith('_chain')) bind('texture',1)
  if (id==='loom') bind('top',4)
  if (id.includes('bookshelf/bookshelf_')) bind('end',2)
  if (id.includes('jukebox')) { bind('top',4); bind('side',5) }
  if (id.startsWith('barrel')) { bind('top',5); bind('side',2); bind('bottom',3) }
  if (id.includes('furnace')||id.includes('smoker')) {
    const blast=id.includes('blast_furnace')
    bind('front',blast?3:0)
    bind('side',blast?0:id.includes('smoker')?2:1)
    bind('top',blast?1:id.includes('smoker')?1:2)
    bind('bottom',id.includes('smoker')?3:'top')
  }
  // Match the cap on the other arm of a copper bar. The inner faces of
  // books, barrel staves and furnace supports use their own stock.
  for (const box of model.elements) {
    for (const face of Object.values(box.faces)) {
      if (face.texture!=='#missing') continue
      face.texture=id.includes('bookshelf/')?'#3':id.includes('copper_bars')?'#2':
        id.includes('barrel')?'#2':id.includes('smoker')?'#2':'#0'
    }
  }
  // Editor-only group trees refer to the same boxes and can be large.
  delete model.groups
  return model
}

export function checkRepairs(files) {
  for (const id of models) {
    const file=modelPath(id)
    const m=JSON.parse(readFileSync(file,'utf8'))
    assert(m.textures?.particle && !m.textures.particle.startsWith('block/book_'),file)
    for (const box of m.elements) for (const {texture} of Object.values(box.faces)) {
      if (texture.startsWith('#')) assert(m.textures[texture.slice(1)],file+' '+texture)
    }
    files.add(file)
  }
}
