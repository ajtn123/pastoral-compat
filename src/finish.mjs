// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Carving, kilnwork and the colour of dressed stone. The texture of the
// quarry and the value pattern of a finished Pastoral face are independent.
import {at,clamp,grid,mix,rgb,shade} from './pixels.mjs'
import {sample} from './samples.mjs'

export const light=([r,g,b])=>(r*3+g*6+b)/10
export function mean(pixels) {
  const sum=[0,0,0,0]
  for (const p of pixels) for (let i=0;i<4;i++) sum[i]+=p[i]
  return sum.map(n=>clamp(n/pixels.length))
}
const limit=(v,low,high)=>Math.min(high,Math.max(low,v))

// Shadow steps stay visible in obsidian, reflected light stays warm in chalk.
export function stoneLight(p,step) {
  const gain=step<0 ? limit((light(p)+9)/92,.27,1) : limit((267-light(p))/80,.4,1)
  return p.map((v,i)=>i===3?v:clamp(v+step*gain*[1.02,1,.95][i]))
}

export function print(base,reference,strength=1,grain=.4) {
  const pattern=typeof reference==='string'?sample(reference):reference
  const center=mean(base), zero=light(mean(pattern)), y=light(center)
  return base.map((p,i)=>{
    // Retain each stone's veins and colour flecks even when reducing the
    // luma contrast. Never transfer opacity from an opaque brick to ice.
    const plane=mix(center,p,Math.min(1,grain+.2))
    const value=(light(p)-y)*grain+(light(pattern[i])-zero)*strength
    const laid=stoneLight(plane,y-light(plane)+value)
    laid[3]=p[3]
    return laid
  })
}

export function courses(base,profile='stone_bricks') {
  const cold=profile==='ice'
  const shape=cold?'stone_bricks':profile
  return print(base,shape,cold ? .74 : shape==='quartz_bricks' ? 1.25 : .95,cold ? .88 : .46)
}

// The same gentle, directionally lit planes are used on the miniature
// 4x4 tile sets. Their seams have to remain legible at the smaller scale.
export function joints(base,w,h,offset) {
  const ref=sample('stone_bricks')
  return grid((x,y,i)=>{
    const row=Math.floor(y/h), u=(x+row*offset)%w, v=y%h
    const grain=(light(ref[i])-125)*.13
    const glint=[2,0,-3,3,-1,1][(Math.floor((x+row*offset)/w)+3*row)%6]
    const lip=u===w-1||v===h-1?-26:u===0||v===0?13:v===h-2||u===w-2?-8:3
    return stoneLight(base[i],glint+grain+lip)
  })
}

export function polish(base,kind) {
  if (kind==='smooth') {
    // Filter across the edges as well. A smooth floor should not acquire a
    // second border at the edge of the parent mineral or metal block.
    const center=mean(base)
    return grid((x,y,i)=>{
      const local=mean([base[at(x-1,y)],base[at(x+1,y)],base[at(x,y-1)],base[at(x,y+1)]])
      const edge=x===0||y===0||x===15||y===15
      const p=mix(center,mix(base[i],local,.41),edge ? .28 : .59)
      const sheen=light(sample('smooth_stone')[at((x%12)+2,(y%12)+2)])-129
      return stoneLight(p,sheen*.35+2)
    })
  }
  const cut=kind==='cut'
  const ref=sample(cut?'cut_copper':'polished_andesite')
  const edge=grid((x,y,i)=>{
    const u=x%(cut?8:16),v=y%(cut?8:16),end=cut?7:15
    const wall=u===0||v===0||u===end||v===end
    const accent=wall ? (u===end||v===end?-6:5) : 0
    const ink=mix(meanColor,ref[i],wall ? .83 : .35)
    return shade(ink,accent)
  })
  return print(base,edge,1,cut ? .67 : .54)
}
const meanColor=rgb('818181')

// Half-rows mirror around the centre of a ten-pixel cartouche.
// Meteors, geodes, reeds, snow crystals and the other Core designs.
const motifs={
  ae2_sky_stone_block:'0h974f7910',amethyst:'013532libu',andesite:'01356adfvg',
  calcite:'09ld3779i0',chimestone:'013744ce31',corporea_block:'0r9f2179r0',
  diorite:'024m371h60',dripstone:'vf55a818g1',echo_slade:'0vghl51fv0',
  echo_tuff:'03cgjnab60',echolith:'04a9199a40',end_stone:'07cghv6310',
  fluix_block:'08t57d5t80',gloomstone:'0ggsml3510',granite:'017dhnlhf0',
  mars_stone:'01375jfgb0',obsidian:'0fvhhhlvv0',packed_ice:'19la5v5al9',
  prismarine:'0148jlp651',purpur:'07gvrnv870',resonant_gneiss:'04aklhla40',
  sculkstone:'0ggihlv730',siltstone_of_soul:'0f85b3cfi0',soulchalk:'03cll9b5b0',
  sourcestone:'01357d7310',bricks:'0f8nhnnv10',mud_bricks:'019d371910'
}
export function carving(name) {
  const design=motifs[name.replace(/^chiseled_/,'')]
  if (!design) throw new Error('No carving for '+name)
  function cut(x,y) {
    const u=Math.min(x,15-x)
    return u>=3 && y>=3 && y<=12 && !!(parseInt(design[y-3],32)&1<<(7-u))
  }
  const frame=sample('chiseled_stone_bricks')
  return grid((x,y,i)=>{
    const rim=Math.min(x,15-x,y,15-y)
    const level=rim<3 ? light(frame[i])-124 :
      cut(x,y) ? (cut(x,y-1)?-25:-40) : cut(x,y-1)||cut(x-1,y)?21:3
    return shade(meanColor,level)
  })
}

export function rubble(base,volcanic=false) {
  return print(base,volcanic?'cobbled_deepslate':'cobblestone',volcanic ? .9 : 1.13,.48)
}

// Glaze uses the warm clay, iron oxide and two shades of slip. Each
// quadrant continues the curved leaf across the next tile on rotation.
export function glaze(base) {
  const clay=mean(base), guide=sample('white_glazed_terracotta')
  const inks=[stoneLight(clay,-46),clay,stoneLight(clay,27),rgb('ddbc92'),rgb('73847a')]
  return grid((x,y,i)=>{
    const u=Math.min(x,15-x),v=Math.min(y,15-y)
    const leaf=u+v===7 || u+v===8
    const band=light(guide[i])
    const ink=u+v<4?0:leaf?4:u+v===9?3:band<120?0:band<171?1:band<207?2:3
    return stoneLight(inks[ink],(light(base[i])-light(clay))*.8+(x<y?3:-3))
  })
}
