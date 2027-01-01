// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// The surfaces from which the new families are cut. Give the existing
// storage blocks, end caps and smaller pieces the same source of colour.
import {at,block,grid,mix,palette,rgb,shade,stamp} from './pixels.mjs'
import {sample} from './samples.mjs'
import {ramp,stone,panel} from './stone.mjs'
import {courses,print,stoneLight,light,mean} from './finish.mjs'
import {planks} from './trees.mjs'
import {storage} from './storage.mjs'

function casting(color,form='iron_block') {
  const base=grid(()=>rgb(color))
  return print(base,form,.83)
}
function gem(color,form) {
  const body=casting(color,form)
  const cut=sample(form)
  const center=light(mean(cut))
  return grid((x,y,i)=>{
    const t=light(cut[i])-center
    return t>34 ? mix(body[i],[255,244,215,255],.17) :
      t< -24?mix(body[i],[36,29,55,255],.17):body[i]
  })
}

function foundry() {
  const gt=block('gtceu')
  gt('treated_wood_planks',planks(ramp('452831 755145 a77651')))
  gt('petrified_foam',stone(ramp('b6b1aa e3dfd9 fbf6ed'),'dune'))
  for (const [oven,tint] of [['primitive','ae8966'],['coke','925e48']]) {
    const fired=casting(tint,'bricks')
    gt('casings/solid/machine_'+oven+'_bricks',fired)
  }
  const extra=block('extrabotany')
  for (const [quartz,tones] of [['elementium','995579 d88fba f5cbde'],['gaia','50955c 88cf8b d8efaa']]) {
    const p=quartz+'_quartz_',s=stone(ramp(tones),'frost')
    const milky=print(s,'quartz_block_side',.86,.37)
    extra(p+'block_side',panel(milky,'tb'))
    extra(p+'block_top',panel(milky))
    extra(p+'block_bottom',milky)
    extra(p+'bricks',courses(milky,'quartz_bricks'))
  }
  const bot=block('botania')
  const star=block('stellaris')
  for (const [draw,metal,color,shape] of [
    [bot,'manasteel','4165a4','diamond_block'],[bot,'terrasteel','489656','emerald_block'],
    [bot,'elementium','c46c96','gold_block'],[block('masterfulbotany'),'alfsteel','c58e34','gold_block'],
    [extra,'aerialite','246183','iron_block'],[extra,'orichalcos','753f9b','emerald_block'],
    [extra,'photonium','dcd8d2','iron_block'],[extra,'shadowium','544d59','iron_block'],
    [star,'desh','b66847','gold_block'],[star,'novite','6e689d','copper_block']
  ]) draw(metal+'_block',casting(color,shape))
  for (const [metal,tint] of [['desh','b66847'],['iron','aaa6af'],['titanium','5c5b60']]) {
    star(metal+'_plating_block',casting(tint,'cut_copper'))
  }
  bot('mana_diamond_block',gem('62bece','diamond_block'))
  bot('dragonstone_block',gem('db6b96','amethyst_block'))
  block('extendedae')('entro_block',gem('419e86','emerald_block'))
  block('ars_nouveau')('source_gem_block',gem('9c59b4','emerald_block'))
  const body=stone(ramp('444d88 9094d2 d0d2fe'),'frost')
  bot('corporea_block',body)
  bot('corporea_brick',courses(body))
  const fluix=gem('6b508e','diamond_block')
  const lit=fluix.map((p,i)=>stoneLight(p,i%16+(i>>4)<12?19:6))
  block('ae2')('fluix_block',fluix.concat(lit),{animation:{
    interpolate:true,frames:[{index:0,time:32},{index:1,time:4}]
  }})
}

function rushes() {
  const farmer=block('farmersdelight')
  for (const [name,tones] of [['rice_bale','49552d 83884d e5cc72'],['straw_bale','6f432a b87c3f e5ba64']]) {
    const colors=ramp(tones)
    const fibre=stone(colors,'shale')
    const twine=palette('624234 946140 cca660')
    const side=grid((x,y)=>y===3||y===12?twine[1]:y===4||y===13?twine[0]:fibre[at(y,x)])
    farmer(name+'_side',side)
    const cap=stone(colors,'clast')
    if (name==='rice_bale') {
      farmer(name+'_top',cap.map(p=>mix(p,colors[5],.38)))
      farmer(name+'_bottom',cap)
    } else farmer(name+'_end',cap)
  }
  const straw=palette('ae784a c09764 d6ad77 dfbb80')
  farmer('tatami_mat_half',grid((x,y)=>straw[((x+y*3)&3)===0?0:1+((x>>2)+(y>>1))%3]))
}

function plating() {
  const gt=block('gtceu')
  for (const [color,tint] of Object.entries({
    white:'dfddd3',light_gray:'9d9995',gray:'53575b',black:'302d34',
    brown:'81583e',red:'a93e36',orange:'d1793a',yellow:'e8b547',
    lime:'8eae4d',green:'536e39',cyan:'397d84',light_blue:'5e9fba',
    blue:'485591',purple:'814a90',magenta:'af608b',pink:'d9939a'
  })) {
    const p='decoration/',ink=rgb(tint),blank=casting(tint)
    const studs=blank.map((v,i)=>mix(ink,v,.15))
    const tones=[-35,-16,11,25].map(d=>stoneLight(ink,d))
    for (let i=0;i<16;i+=4) for (let j=0;j<16;j+=4) stamp(studs,tones,i+1,j+1,'32/10')
    gt(p+'studs_'+color,studs)
    for (const [large,key] of [[false,'metalsheet_'],[true,'large_metalsheet_']]) {
      const metal=large?blank:casting(tint,'cut_copper')
      const pins=large?[2,13]:[1,6,9,14]
      for (const x of pins) for (const y of pins) metal[at(x,y)]=tones[(x+y)%2?1:2]
      gt(p+key+color,metal)
    }
  }
}

export function stock() {
  storage()
  foundry()
  rushes()
  plating()
}
