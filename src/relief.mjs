// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// A height swatch contains no RGB colors. '.' is empty, 0–f is the ground
// and g–v is the insert, each with its own sixteen steps of relief.
export function swatch(pixels,ore) {
  const ranges=[[255,0],[255,0]]
  const values=pixels.map(([r,g,b,a],i)=>{
    if (!a) return -1
    const value=(r*3+g*6+b)/10
    const range=ranges[ore?.[i]?1:0]
    range[0]=Math.min(range[0],value)
    range[1]=Math.max(range[1],value)
    return value
  })
  return values.map((value,i)=>{
    if (value<0) return '.'
    const layer=ore?.[i]?1:0
    const [min,max]=ranges[layer]
    // A very quiet palette (concrete, ice, snow) should stay nearly level.
    const level=Math.round(7.5+15*(value-(max+min)/2)/Math.max(50,max-min))
    return (level+16*layer).toString(32)
  }).join('')
}
