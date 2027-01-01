// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {at,block,clear,grid,item,mix,palette,pngBytes,write} from './pixels.mjs'
import {sample} from './samples.mjs'
import {light,mean,print,stoneLight} from './finish.mjs'

const wood=block('gtoceum_core'), icon=item('gtoceum_core')
const hardware=palette('413b3b 776d62 b2a190')
const image=(w,h,draw)=>Array.from({length:w*h},(_,i)=>draw(i%w,Math.floor(i/w)))
const atlas=(path,width,height,frames,animation)=>{
  const file='assets/gtoceum_core/textures/'+path+'.png'
  write(file,pngBytes(frames.flat(),width,height*frames.length,file))
  if (animation) write(file+'.mcmeta',JSON.stringify({animation:{...animation,width,height}},null,2)+'\n')
}

// Lay an actual plank in each direction, borrowing the narrow strap and
// end grain from the bamboo mosaic. Do not stamp long horizontal seams
// onto the pieces running vertically.
export function parquet(base) {
  const pieces=grid((x,y)=>{
    // The top-left and bottom-right arms of Pastoral's basket weave run
    // vertically. Align the grain with the strip, including the plank joint.
    const across=(x<8)!==(y<8)
    const u=across?x:y,v=across?y:x
    return base[at(u+(v<8?1:5),v)]
  })
  return print(pieces,'bamboo_mosaic',.75,.38)
}
export function peeled(boards,cap) {
  const base=grid((x,y)=>boards[at(y,x)])
  const face=print(base,cap?'stripped_oak_log_top':'stripped_oak_log',.9,cap ? .13 : .22)
  return face.map(c=>stoneLight(c,7))
}

function joinStyle(name) {
  if (name.includes('iridescent')) return 'oak'
  if (/dry|scorched/.test(name)) return 'spruce'
  if (/infernal|thunderous/.test(name)) return 'crimson'
  if (/vivid|golden/.test(name)) return 'cherry'
  if (/bifrost/.test(name)) return 'birch'
  if (/sealing|infused/.test(name)) return 'dark_oak'
  return 'jungle'
}

function join(planks,style,part) {
  const panel=sample(style+'_'+part)
  const reference=mean(sample(style+'_planks')), tone=mean(planks)
  return panel.map((p,i)=>{
    if (!p[3]) return clear
    const handle=part==='door_bottom' && i%16>=11 && i<80 && p[0]>p[2]+50
    if (handle) return p
    const ink=stoneLight(tone,light(p)-light(reference))
    const lit=mix(ink,planks[i],.07)
    lit[3]=p[3]
    return lit
  })
}
function chain(x,y) {
  if (x<0 || x>2 || (y%3===1?x===1:x!==1)) return clear
  return hardware[x===2||y%3===0?0:y%3===1?2:1]
}
function sign(planks,hanging) {
  const y0=hanging?5:1
  return grid((x,y)=>{
    if (hanging && y<y0) return chain(Math.min(x,15-x)-2,y)
    if (y>=y0+10 && !hanging) return x===7||x===8?stoneLight(planks[at(y,x)],x===8?-33:-8):clear
    if (x<1||x>14||y<y0||y>=y0+10) return clear
    if (hanging && (x===2 || x===13) && (y===6||y===13)) return hardware[0]
    return stoneLight(planks[at(x,y-y0)],y===y0||x===1?14:y===y0+9||x===14?-21:0)
  })
}

function board(planks,hanging) {
  const middle=mean(planks)
  return image(64,32,(x,y)=>{
    if (hanging && y>=6 && y<12) {
      if (x<12) return chain(x%3,y)
      if (x<14||x>=38) return clear
      const u=(x-14)%12
      return chain(Math.min(u,11-u)-Math.floor((5-y%6)*4/5),y)
    }
    const front=hanging?y>=12:y<14
    if (!front) return stoneLight(planks[at(y,x)],-13)
    const v=y-(hanging?14:2),u=x%16
    const lip=v===0?10:v===(hanging?9:11)?-13:0
    // A quieter centre keeps dark sign lettering readable.
    return stoneLight(mix(planks[at(x,v)],middle,.32),lip+(hanging && (u===3||u===14)?-23:3))
  })
}

export function joinery(name,frames,animation) {
  const metadata=animation?{animation}:undefined
  if (name!=='archwood') {
    const style=joinStyle(name),parts={}
    for (const part of ['door_top','door_bottom','trapdoor']) {
      const sheets=frames.map(p=>join(p,style,part))
      wood('building/'+name+'_'+part,sheets.flat(),metadata)
      parts[part]=sheets
    }
    icon(name+'_door',frames.flatMap((_,f)=>grid((x,y)=>{
      if (x<3 || x>12) return clear
      const frame=y<8?parts.door_top[f]:parts.door_bottom[f]
      return frame[at(Math.floor((x-3)*15/9),Math.floor((y%8)*15/7))]
    })),metadata)
    icon(name+'_sign',frames.flatMap(p=>sign(p,false)),metadata)
    atlas('entity/signs/'+name,64,32,frames.map(p=>board(p,false)),animation)
  }
  const hanging=frames.map(p=>sign(p,true))
  icon(name+'_hanging_sign',hanging.flat(),metadata)
  atlas('gui/hanging_signs/'+name,16,16,[hanging[0]])
  atlas('entity/signs/hanging/'+name,64,32,frames.map(p=>board(p,true)),animation)
}
