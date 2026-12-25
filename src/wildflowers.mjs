// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {animated, block, clear, grid, mix, palette, shade, stamp} from './pixels.mjs'
import {bricks, chisel, panel, pillar, ramp, smooth, stone} from './stone.mjs'
import {bark, foliage, planks, rings, sapling} from './trees.mjs'

const put=block('botania')
const extra=(name,pixels,metadata)=>put('botania_extras/'+name,pixels,metadata)
const green=ramp('244538 569048 afd769')
const sun=palette('af6938 ebb95e ffedab fffbdc')
const empty=()=>grid(()=>clear)
const colors={
  white:'958d8c ece7e0 ffffff', orange:'9c4024 e67e2e ffd478', magenta:'843063 c74bab ffb8ec',
  light_blue:'316784 57b7e3 c7f9fa', yellow:'b87523 ebc541 fff7a2', lime:'417324 89c641 c5f995',
  pink:'994066 ec91b0 fff2d4', gray:'262733 515359 929495', light_gray:'555360 9d9c9c e4dfcd',
  cyan:'154b58 20979b 80dfce', purple:'472570 9144c2 d992f4', blue:'1c255b 4652af 8eb7fb',
  brown:'4c291f 895642 d98e5a', green:'2e4a27 62812b b1d048', red:'842032 c43232 f28454',
  black:'121522 2c2933 605d69'
}
const rainbow=['red','yellow','lime','cyan','blue','magenta'].map(k=>ramp(colors[k]))
function spectrum(f,count) {
  const step=f*rainbow.length/count, i=Math.floor(step)
  return rainbow[i].map((p,j)=>mix(p,rainbow[(i+1)%rainbow.length][j],step-i))
}

function daisy(c,bright=false) {
  const bloom=empty()
  stamp(bloom,green,3,6,'....32/....21/....21...4/4...21..43/342.21.341/.23121231/..121211/....21/....21/...121')
  const petals=bright ? c.map(p=>mix(p,sun[3],.28)) : c
  stamp(bloom,petals,4,1,'...54/..4543/45433354/34213243/.234432/..1221')
  stamp(bloom,sun,7,4,bright?'32/21':'21/10')
  return bloom
}

function double(c,upper) {
  const flower=empty()
  if (upper) {
    stamp(flower,green,3,6,'....32/..3.31/..2121..3/...121.32/4..32121/24..21..45/.31221342/..312221/....21/....21')
    stamp(flower,c,3,1,'....45/.4.4544.5/.44334343/4542342354/3243323431/.34434332/..123321/...1211')
    stamp(flower,sun,6,5,'.32/2211')
    stamp(flower,c,1,9,'45/343/21')
  } else {
    stamp(flower,green,1,0,'......21/....4.21...3/..4.4321..43/..342321.342/...13221221/....12321...4/4...3221..3432/34434221.34321/.23321212121/..11322111.34/4...2211.3432/344.12213432/.2321121211/..121211/.....121/.....121')
    stamp(flower,c,1,1,'4.54/3432/.21')
    stamp(flower,c,10,6,'.45/3543/231')
  }
  return flower
}

function mushroom(c) {
  const ivory=ramp('714e49 c39778 f9e9bf')
  const shroom=empty()
  stamp(shroom,ivory,5,9,'..32/..32/.432/.431/.431/4321/2111')
  stamp(shroom,c,2,6,'.....54/...45443/..4533343/.453432344/34333233221/.211222111')
  stamp(shroom,ivory,4,7,'....5/.54/.......4')
  stamp(shroom,c,10,12,'.54/4432/2111')
  stamp(shroom,ivory,11,15,'31')
  return shroom
}

function mystical() {
  for (const [name,tones] of Object.entries(colors)) {
    const c=ramp(tones)
    put(name+'_mystical_flower',daisy(c))
    put(name+'_shiny_flower',daisy(c,true))
    put(name+'_mushroom',mushroom(c))
    put(name+'_double_flower',double(c,false))
    put(name+'_double_flower_top',double(c,true))
    const wood=c.map(p=>mix(p,[30,26,32,255],.34))
    const outer=wood.map(p=>shade(p,-9))
    extra(name+'_iridescent_log_side',bark(outer))
    extra(name+'_iridescent_log_top',rings(wood,outer))
    extra(name+'_iridescent_planks',planks(wood))
  }
}

function blades(c,part) {
  const plant=empty()
  if (part==='bottom') {
    return stamp(plant,c,1,0,'..21.21.23.2/..21.21.21.2/..21.21.2132/.321.21.2121/4.21.21.2121/3.21.21.212.3/3.21.21.212.3/21.2121.212.3/.312121.21123/.212121.21321/..12121.2121/..12121.2113/..2122122113/..2112112111/..121211211/...1110111')
  }
  stamp(plant,c,1,2,'......4/....4.3/...4.33...4/..43.32..3/..32.21..3..4/4.32.21..3.43/3.21.21.32.32/31.31.2.32.2/21.21.2121.2/.3.21.212132/.2121.212121/..2112121212/..21.21.21.2/..21.21.23.2')
  if (part==='short') stamp(plant,c,1,9,'4..4...3.....4/31.21.21....43/.3121.21.3.321/.2121.2121321/..1212212111/..1112112111/...11011111')
  return plant
}

function bifrost() {
  const neutral=ramp('474747 919191 c9c9c9')
  const cut=ramp('636363 adadad e5e5e5')
  const leaves=foliage(neutral,2)
  extra('iridescent_leaves',leaves)
  // The 3.0.10 tinted model asks for this path, absent from its textures.
  extra('black_iridescent_leaves',leaves)
  extra('iridescent_dirt',stone(cut,'earth'))
  extra('iridescent_log_side',bark(cut))
  extra('iridescent_log_top',rings(cut,neutral))
  extra('iridescent_planks',planks(cut))
  extra('iridescent_sapling',sapling(ramp(colors.orange),ramp(colors.brown)))
  for (const [key,draw] of Object.entries({
    dirt:c=>stone(c,'earth',3), leaves:c=>foliage(c,2), log_top:c=>rings(c,c),
    log_side:c=>bark(c,3), planks, grass:c=>blades(c,'short'),
    tall_grass_bottom:c=>blades(c,'bottom'), tall_grass_top:c=>blades(c,'top'),
    mystical_bifrost_flower:daisy, tall_mystical_bifrost_flower_bottom:c=>double(c,false),
    tall_mystical_bifrost_flower_top:c=>double(c,true)
  })) {
    if (key.includes('grass')) extra('iridescent_'+key,draw(neutral))
    extra(key.includes('flower')?key:'bifrost_'+key,animated(18,f=>draw(spectrum(f,18))),
      {animation:{frametime:10,interpolate:true}})
  }
  put('shimmerwood_planks',animated(12,f=>planks(spectrum(f,12).map((p,i)=>mix(p,cut[i],.39)))),
    {animation:{frametime:15,interpolate:true}})
}

function stonework() {
  for (const name of ['black','blue','green','red','white','yellow']) {
    const muted=ramp(colors[name]).map(p=>mix(p,[134,125,117,255],.37))
    put(name+'_pavement',bricks(stone(muted,'ash',2),8,8))
  }
  function cut(c) {
    const face=smooth(stone(c,'frost',2),c)
    const column=pillar(face)
    return {side:panel(face,'tb'),top:panel(face),bottom:panel(face.map(p=>shade(p,-5))),
      pillar_end:column.end,pillar_side:column.side,chiseled_end:chisel(face),chiseled_side:chisel(face,2)}
  }
  const path=(kind,part)=>part.startsWith('chiseled_')?'chiseled_'+kind+'_quartz_'+part.slice(9):kind+'_quartz_'+part
  for (const [kind,tints] of Object.entries({
    blaze:'af603c f09b56 f9d993',dark:'161726 342e46 645469',elf:'934a67 df9da6 ffdaba',
    lavender:'6c547b b897ce edd8ee',mana:'40849c 84d9dc d6f7eb',
    red:'8e3530 d8604c fda884',sunny:'b89051 f7d083 fff7c5'
  })) {
    for (const [part,pixels] of Object.entries(cut(ramp(tints)))) put(path(kind,part),pixels)
  }
  const frames=Array.from({length:18},(_,i)=>cut(spectrum(i,18).map(p=>mix(p,sun[3],.4))))
  for (const part of Object.keys(frames[0])) {
    if (part!=='bottom') extra(path('shimmer',part),frames.flatMap(c=>c[part]),
      {animation:{frametime:10,interpolate:true}})
  }
}

function groves() {
  for (const [i,[name,log,wood,leaf]] of [
    ['dry','2e2525 514339 726051','55483f 877b6c b4a592','253015 515929 a79148'],
    ['golden','9f5633 d39643 efb95b','a66f36 e8c367 fff2a4','74401d b77b2e f8c755'],
    ['infused','316877 62b1aa a0d8bd','518889 8dd3c0 b8f8d5','154843 247b70 71b989'],
    ['mutated','211026 411937 682e5a','62365d 97628c c98caf','220f24 55213e 963873'],
    ['vivid','384026 686536 a78d4a','7a512e b58744 dfb35a','17462e 447e3d 8dc653'],
    ['sealing','b3b7c0 e3e5de fffdea','aeb4b8 e4e1d3 fff8e8','8993a4 b6bbc0 feeee0'],
    ['scorched','381425 742722 ae3e24','331322 601e1d 9c3922','370f1e 682122 972f1e'],
    ['infernal','512b27 8c4e29 c27833','734027 ce9040 f3c761','632220 b04921 ff9a35'],
    ['thunderous','382a5d 685f9d 9883c3','767587 c2bcd2 f0eaf6','461867 823597 c27de4']
  ].entries()) {
    const outer=ramp(log), inner=ramp(wood), crown=ramp(leaf)
    if (i>=5 && name!=='scorched') extra(name+'_oak_sapling',sapling(crown,outer))
    const pieces={leaves:foliage(crown,i), log_top:rings(inner,outer),
      log_side:bark(outer,i%4), planks:planks(inner)}
    for (const [part,texture] of Object.entries(pieces)) {
      const path=name+'_'+part
      if (name==='thunderous') {
        const count=part==='leaves'?6:8
        extra(path,animated(count,f=>texture.map((p,j)=>{
          if (p===clear) return p
          const flash=(j%16+Math.floor(j/32)+f*2)%16
          return flash===2?mix(p,sun[3],.35):shade(p,flash<5?7:0)
        })),{animation:{frametime:10,interpolate:true}})
      } else if (name==='infernal' && part==='leaves') {
        const frames=Array.from({length:32},(_,j)=>(j+16)%32)
        extra(path,animated(32,f=>texture.map((p,j)=>{
          if (p===clear) return p
          const heat=(1+Math.cos((f+j%16+2*(j>>4))*Math.PI/16))/2
          return mix(p,sun[1],heat*heat*.42)
        })),{animation:{frametime:4,interpolate:true,frames}})
      } else if (['scorched','infernal'].includes(name) && ['log_side','planks'].includes(part)) {
        const hot=name==='infernal'
        const pulse=animated(hot?6:2,f=>{
          const out=texture.slice()
          const c=hot ? [sun[0],sun[1],sun[2],sun[1],sun[0],outer[4]][f] : [outer[4],outer[5]][f]
          for (const j of part==='planks'?[54,55,125,192,193]:[50,66,140,157,158,203]) out[j]=c
          return out
        })
        extra(path,pulse,{animation:{frametime:hot?(part==='planks'?8:4):15}})
      } else extra(path,texture)
    }
  }
}

export function wildflowers() {
  mystical()
  bifrost()
  groves()
  stonework()
}
