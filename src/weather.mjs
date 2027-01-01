// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Strokes only. Core applies these to the active parent at stitch time.
// Preview and LabPBR must use the same integer blend, including on ice.
import {at,clear,clamp,grid,shade} from './pixels.mjs'
import {light,mean,carving} from './finish.mjs'
import {sample} from './samples.mjs'

export function paint(base,strokes) {
  return base.map((color,i)=>{
    const brush=strokes[i%256], weight=brush[3]
    return !weight ? color : color.map((v,k)=>k===3?v:
      Math.floor((v*(255-weight)+brush[k]*weight+127)/255))
  })
}

// Warm highlights and cool shadows are translucent even on the deepest
// crack. A slowly changing crystal can still shine through the stroke.
function stroke(step) {
  return Math.abs(step)<2?clear:step<0?
    [14,12,18,Math.min(145,clamp(-step*2.05))]:
    [255,249,230,Math.min(128,clamp(step*2.02))]
}
const fractures=new Map()
function fracture(name) {
  if (!fractures.has(name)) {
    const broken=sample('cracked_'+name)
    fractures.set(name,sample(name).map((p,i)=>{
      const line=light(broken[i])-light(p)
      return Math.abs(line)<6?0:line
    }))
  }
  return fractures.get(name)
}
export function cracksFor(base,name) {
  const small=/terracotta/.test(name)||/^cracked_(?:polished_)?bricks$/.test(name)
  const pattern=small?'nether_bricks':/tiles|small/.test(name)?'deepslate_tiles':
    /deepslate|blackstone|obsidian|gloomstone|chimestone/.test(name)?'deepslate_bricks':
    /sky_stone|livingrock|quartz|amethyst|fluix/.test(name)?'polished_blackstone_bricks':'stone_bricks'
  const cuts=fracture(pattern)
  const chips=small?fracture('stone_bricks'):null
  const mid=light(mean(base))
  // Shift by a full course, preserving the left-to-right lighting. A
  // polished and an untreated version of the same face share the damage.
  const shifted=/granite|basalt|dripstone|sandstone|mars|moon|corporea/.test(name)
  const dx=shifted?8:0, dy=shifted?8:0
  return grid((x,y,i)=>{
    let split=cuts[at(x+dx,y+dy)]
    // Nether brick's pinpricks disappear against the warm clay palette.
    // Break a few short lines into the bricks, stopping at the mortar.
    if (chips && !split && y%4!==3) split=Math.min(0,chips[i])*.82
    if (!split) return clear
    const inJoint=light(base[i])<mid-19
    const depth=Math.max(.79,Math.min(1.56,143/mid))
    const weather=split<0?Math.min(-11,split*1.19)*depth:Math.min(14,split*.52)
    return stroke(inJoint?Math.min(0,weather*.48):weather)
  })
}

// Move the tuft as one piece to a course with existing seams. Only score
// the roots and the darkest pixels. The longer tendrils stay free to hang
// down the face. Working on a torus keeps strokes crossing tile edges intact.
function roots(base,green) {
  const seam=grid((x,y,i)=>{
    const shade=light(base[i])
    const side=(a,b)=>light(base[at(x+a,y+b)])-shade
    return Math.min(40,Math.max(0,side(1,0),side(0,1),side(-1,0),side(0,-1)))
  })
  const anchors=[]
  for (const [i,p] of green.entries()) {
    if (p[3] && (light(p)<98 || !green[at(i%16,(i>>4)-1)][3])) anchors.push(i)
  }
  let best=-1, dx=0,dy=0
  for (let y=0;y<16;y++) for (let x=0;x<16;x++) {
    let score=0
    for (const i of anchors) score+=seam[at((i%16)+x,(i>>4)+y)]
    if (score>best) {
      best=score
      dx=x
      dy=y
    }
  }
  return [dx,dy]
}

export function mossFor(base,name) {
  const field=/cobble/.test(name)?'mossy_cobblestone':'mossy_stone_bricks'
  const green=sample(field).map(p=>p[1]>p[0]+1 && p[1]>p[2]+8?p:clear)
  const center=light(mean(base))
  const [dx,dy]=roots(base,green)
  return grid((x,y,i)=>{
    const p=green[at(x-dx,y-dy)]
    if (!p[3]) return clear
    const bed=light(base[i])-center
    const tone=Math.min(8,Math.max(-23,(center-120)*.19+bed*.27))
    const [r,g,b]=shade(p,tone)
    return [r,g,Math.min(b,108),bed<0?226:184]
  })
}

function honed(base) {
  const center=light(mean(base))
  const tone=(x,y)=>light(base[at(x,y)])
  return grid((x,y,i)=>{
    const v=light(base[i])
    const edge=(u,w)=>.5*tone(u,w)+.125*(tone(u-1,w)+tone(u+1,w)+tone(u,w-1)+tone(u,w+1))
    const rim=Math.min(edge(x-1,y),edge(x,y-1))
    const foot=Math.min(edge(x+1,y),edge(x,y+1))
    // Only catch the light just inside an existing course. The unbroken
    // centre takes a very small veil, leaving the grit of the parent intact.
    const bevel=Math.max(0,Math.min(20,(v-rim)*.69-5))
    const bevelShade=Math.max(0,Math.min(10,(v-foot)*.32-4))
    const joint=v<center-16 && Math.max(rim,foot)>v+4
    return stroke(joint?-6:7+(center-v)*.19+bevel-bevelShade)
  })
}

export function brush(kind,base,name) {
  if (kind==='mossy') return mossFor(base,name)
  if (kind==='cracked') return cracksFor(base,name)
  if (kind==='polished') return honed(base)
  if (kind==='chiseled') return carving(name).map(p=>stroke(light(p)-129))
  throw new Error('Unknown masonry finish '+kind)
}
