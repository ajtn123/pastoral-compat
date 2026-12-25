// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {palette, png} from './pixels.mjs'

// A mountain, a lake, and a cut through the vein under the grass.
export function icon() {
  const sky=palette('6c98a1 8eb2ae bbc8ac f0d295 ffdea0 fff1bc')
  const rock=palette('373344 585062 736671 908181 bca49a eaceb2 fdf3d8')
  const water=palette('336172 458587 72aba4 a9c6a9 f2cb85 ffeeac')
  const tree=palette('193635 245147 32705b 5f855b 92a954 cfc566')
  const earth=palette('342735 4b3541 704741 935743 b9744c dc9860')
  const crystal=palette('24576b 288e93 64d7c4 d5fff0')
  const art=[]
  const dot=(x,y,c)=>{ art[y*32+x]=c }
  function brush(colors,x,y,rows) {
    rows.split('/').forEach((row,j)=>[...row].forEach((ch,i)=>{
      if (ch!=='.') dot(x+i,y+j,colors[ch])
    }))
  }
  const ridge=[15,14,13,13,12,11,10,8,7,6,5,6,8,9,10,11,10,9,10,12,13,13,14,14,13,12,13,14,15,16,17,16]
  const coast=[21,21,22,22,22,22,23,23,23,22,22,22,23,23,23,24,24,24,24,24,23,23,22,22,23,23,23,22,22,22,21,21]
  for (let y=0;y<32;y++) for (let x=0;x<32;x++) {
    let c=sky[y<2?0:y<5?1:y<8?2:y<12?3:4]
    if ((x-23)**2+(y-8)**2<17) c=sky[5]
    if (y===4 && x>=2 && x<8 || y===3 && x>=4 && x<6 || y===7 && x>25 && x<30) c=sky[4]
    if (y>=ridge[x]) {
      const d=y-ridge[x], lit=x===10 || x>17 || (x>10 && x<16 && x-10>d%4)
      const snow=y<10 && d<2+(x%3)
      c=rock[snow?(lit?6:4):lit?(d<2?4:3):(d<3?2:1)]
    }
    if (y>=16-Math.floor(Math.abs(20-x)/5)+x%2) c=tree[3]
    if (y>=18-Math.floor(Math.abs(20-x)/5)) c=tree[2]
    if (y>=19) c=water[Math.abs(x-23)<(y%3+1) ? y%2?4:5 : 1+((x+3*y)%11<4?1:0)]
    const depth=y-coast[x]
    if (depth>=0) {
      const chip=(x*7+y*5+Math.floor(x/3))%13
      c=depth===0?tree[5]:depth===1?tree[4]:depth===2?tree[2]:
        depth<5?earth[chip<5?4:3]:rock[chip<3?2:chip<8?1:0]
    }
    dot(x,y,c)
  }
  for (const [x,y] of [[2,13],[10,15],[27,13],[30,11]]) {
    brush(tree,x-1,y,'.1/012/.1/012/012/010/.0')
  }
  brush(tree,1,6,'....1/....2/...012/...012/..00112/...012/..00122/.0011123/...012/..00112/.0001123/000111223/..00112/.0011112/000111123/....0/....0')
  brush(tree,24,10,'...1/...2/..012/..012/.00112/..012/.00112/0011123/.00112/0001123/...0/...0')
  brush(tree,9,18,'...2./..112/101112/00001')
  brush(earth,11,19,'...5/5')
  brush(crystal,3,27,'..3/.32/21/0')
  brush(crystal,9,26,'..3./.322/2110/10')
  brush(crystal,19,28,'.3/321/10')
  brush(crystal,26,26,'..3/.32/21/0')
  const pixels=Array.from({length:128*128},(_,i)=>art[Math.floor(i/512)*32+((i%128)>>2)])
  png('pack.png',pixels,128,128)
  return art
}
