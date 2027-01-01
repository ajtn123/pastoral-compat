// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {animated,at,block,flip,grid,mix,palette,rgb,shade,shift,stamp} from './pixels.mjs'
import {bricks,chisel,cobble,cracks,moss,ore,panel,ramp,smooth,stone} from './stone.mjs'
import {bark,foliage,grass,planks,rings} from './trees.mjs'

const put=block('botania'), master=block('masterfulbotany')
const glints=palette('fff9da a5ecce f9de94 fdb5a9 eab8ea afcaef')

function livingrock() {
  const colors=ramp('a49785 cfc7b8 e8e3cf')
  const base=stone(colors,'ledge',7)
  const timing={animation:{frametime:180,interpolate:true,frames:[0,1,2,3,4,5]}}
  const living=animated(6,f=>{
    const glow=glints[f]
    const surface=base.map(c=>mix(c,glow,.12))
    for (const [x,y] of [[2,2],[10,8],[5,12]]) {
      const spot=at(x,y)
      surface[spot]=mix(surface[spot],glow,.72)
      surface[at(x-1,y+1)]=mix(surface[at(x-1,y+1)],glow,.48)
    }
    return surface
  })
  put('livingrock',living,timing)
  // The deposits and their host follow the same clock. Only the mineral
  // and its narrow shadow interrupt the shifting limestone.
  const elementium=palette('813e60 a35177 cb709a df8fb5 f5abcb ffe1e2')
  const dragon=palette('933552 c54469 e65a7b f57b98 ffa8bc ffe6dd')
  for (const [name,color,shape] of [['elementium',elementium,'flint'],['dragonstone',dragon,'diamond'],['gold','gold','rough']]) {
    master(name+'_ore',animated(6,f=>ore(living.slice(f*256,(f+1)*256),color,shape)),timing)
  }
  master('raw_elementium_block',cobble(elementium))
  const cut=smooth(base,colors), laid=bricks(cut)
  put('polished_livingrock',panel(cut))
  put('polished_livingrock_slab',grid((x,y,i)=>shade(cut[i],y%8===7?-21:y%8===0?13:0)))
  put('livingrock_bricks',laid)
  put('mossy_livingrock_bricks',moss(laid))
  put('cracked_livingrock_bricks',cracks(laid))
  put('chiseled_livingrock_bricks',chisel(cut,0))
  put('livingrock_slate',bricks(cut,8,8,0))
  put('shimmerrock',animated(18,f=>{
    const i=Math.floor(f/3)
    const tone=mix(glints[i],glints[(i+1)%6],(f%3)/3)
    return base.map(p=>mix(p,tone,.62))
  }),{animation:{frametime:10,interpolate:true}})
}

function metamorphic() {
  for (const [kind,tints,grain,variants] of [
    ['desert','865031 b87e56 e8b583','shale',1],
    ['forest','29433b 507569 87a381','tuff',2],
    ['fungal','624d5d 987784 be9ba1','earth',2],
    ['mesa','a56e6a d8aaa3 f6cfa9','rift',1],
    ['mountain','58554e 85816f aaa492','clast',6],
    ['plains','b6c4ba e0e6d7 f3f6e7','ledge',1],
    ['swamp','423a37 665854 8f7b6c','earth',1],
    ['taiga','222439 414069 716898','shale',1]
  ]) {
    const c=ramp(tints), prefix='metamorphic_'+kind+'_'
    const raw=put(prefix+'stone',stone(c,grain,variants))
    const cut=smooth(raw,c)
    const broken=put(prefix+'cobblestone',cobble(c))
    const carved=put('chiseled_'+prefix+'bricks',chisel(cut,variants%3))
    const masonry=put(prefix+'bricks',bricks(cut))
    for (let i=1;i<variants;i++) {
      const worn=bricks(shift(cut,i*5,i*3))
      stamp(worn,c,2*i,4*(i%4)+1,'41/2')
      put(prefix+'bricks_'+i,worn)
    }
    if (kind==='taiga' || kind==='mountain') put(prefix+'stone_1',flip(shift(raw,3,5)))
    if (kind==='mesa') {
      put(prefix+'bricks_mirrored',flip(masonry))
      put('chiseled_'+prefix+'bricks_top',chisel(cut,2))
    }
    if (kind==='plains') put(prefix+'bricks_top',bricks(cut,8,8))
    if (kind==='swamp') {
      put(prefix+'cobblestone_1',moss(broken,'cobble'))
      for (const [stem,side] of [[prefix,masonry],['chiseled_'+prefix,carved]]) {
        put(stem+'bricks_bottom',side.map(p=>shade(p,-9)))
        put(stem+'bricks_top',moss(side))
        put(stem+'bricks_top_1',flip(moss(side)))
      }
    }
  }
}

function meadow() {
  const dirt=stone(ramp('684536 916747 b98b60'),'earth',4)
  for (const [key,tones] of [
    ['dry','565422 868042 b8a351'],['golden','88512a c68d2e ffe274'],
    ['infused','154b52 378571 85b987'],['mutated','452139 71345d aa5579'],
    ['scorched','532131 933c2c e17937'],['vivid','195326 439147 93cc51']
  ]) {
    const turf=grass(dirt,ramp(tones))
    put(key+'_grass_top',turf.top)
    put(key+'_grass_side',turf.side)
  }
  const turf=grass(dirt,ramp('395729 769b3c acc963'))
  const timing={animation:{frametime:80,interpolate:true,frames:[0,1,2,3,3,2,1]}}
  for (const [side,surface] of Object.entries(turf)) {
    put('enchanted_soil_'+side,animated(4,f=>surface.map((p,i)=>{
      if (p===dirt[i] || (side==='side' && i>=64)) return p
      const dot=[21,41,64,197,172].includes(i)
      return mix(p,dot?rgb('f9eda5'):rgb('8dd4b0'),(f+1)*(dot ? .23 : .095))
    })),timing)
  }
}

function woods() {
  for (const [species,outer,wood,variants] of [
    ['livingwood',ramp('211117 492620 723e28'),ramp('48241d 794431 b57847'),1],
    ['dreamwood',ramp('63757b 97aaa4 c6cdb4'),ramp('859b96 b2c7b5 e0e6d1'),6]
  ]) {
    const boards=put(species+'_planks',planks(wood))
    put('mossy_'+species+'_planks',moss(boards))
    put('framed_'+species,panel(boards,'trbl',2))
    put('pattern_framed_'+species,chisel(boards))
    put(species+'_log_top',rings(wood,outer))
    put('stripped_'+species+'_log_top',rings(wood))
    for (let i=0;i<variants;i++) {
      const suffix=i?'_'+i:''
      for (const peeled of [false,true]) {
        const path=(peeled?'stripped_':'')+species+'_log'+suffix
        const log=put(path,bark(peeled?wood:outer,i,peeled))
        const lit=log.slice()
        const spark=species==='livingwood'?palette('9a542c ef973a ffde76 fff3ba'):palette('417474 6ad8b0 d7ffcc f3fff0')
        stamp(lit,spark,2+i,4,'.1/232/.1')
        stamp(lit,spark,11-i,10,'2./.1')
        stamp(lit,spark,4+i,13,'2')
        put('glimmering_'+path,lit)
      }
    }
  }
  master('dreamwood_leaves',foliage(ramp('539d88 a2e7bd effdce'),3))
}

export function botany() {
  livingrock()
  metamorphic()
  meadow()
  woods()
}
