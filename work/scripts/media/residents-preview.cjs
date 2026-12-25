// node scripts/media/residents-preview.cjs
const fs=require('node:fs'),path=require('node:path')
const {buildSync}=require('esbuild')
const {output}=require('./common.cjs')
const code=buildSync({entryPoints:[path.resolve(__dirname,'../../src/media/residents-preview.js')],bundle:true,write:false,minify:true}).outputFiles[0].text
fs.mkdirSync(path.dirname(output('residents.html')),{recursive:true})
fs.writeFileSync(output('residents.html'),`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>居民动作练习 · 苔灯日和</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fffaf0;color:#58412f;font:15px "Microsoft YaHei UI",sans-serif;min-height:100vh;display:grid;place-items:center}
main{width:min(920px,100%);padding:14px 12px}
header,nav,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 10px}
header,footer{justify-content:space-between}
h1{font-size:24px;letter-spacing:1px;margin:0;color:#365f56}
#counter{font:14px Consolas,monospace;color:#856c54}
canvas{width:100%;display:block;margin:4px auto;touch-action:pan-y;cursor:grab}canvas:active{cursor:grabbing}
section{display:grid;grid-template-columns:auto minmax(100px,1fr) 50px;gap:18px;align-items:center;padding:0 12px;margin:3px 0 20px;color:#71573f}
section div{font-size:13px;display:flex;justify-content:space-between;color:#856c54}input{width:100%;accent-color:#397870;cursor:ew-resize;margin:4px 0 6px}#degrees{text-align:right;font:16px Consolas,monospace}
button,select{cursor:pointer;font:inherit;padding:8px 10px;border:1px solid #e0ccb2;border-radius:14px;color:inherit;background:#fffcf5}
button:hover,select:hover{border-color:#aa794f}
button[aria-pressed=true],#play{background:#39675c;border-color:#39675c;color:#fff}
footer{font-size:13px;margin-top:16px;color:#856c54}
#residents{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:12px}
#residents button{padding:7px 0;font-size:14px;white-space:nowrap}
#residents button::before{content:"";display:inline-block;width:9px;height:9px;background:var(--scarf);border-radius:50%;margin-right:6px;box-shadow:0 0 0 1px #ffffff88}
button:disabled{opacity:.55;cursor:not-allowed}
#all{margin-left:auto;font-size:14px;padding:6px 12px}
@media(max-width:790px){#residents{grid-template-columns:repeat(4,1fr)}nav{gap:6px}button,select{font-size:14px}}
@media(max-width:510px){#residents button::before{display:none}#residents button{font-size:12px}#residents{grid-template-columns:repeat(3,1fr)}main{padding:12px 0}h1{font-size:18px}#counter{font-size:12px}#all{font-size:12px;padding:6px}section{gap:8px;margin-bottom:10px}}
</style>
<main><header><h1>居民动作练习</h1><button id="all" aria-pressed="false">全员对比</button><output id="counter"></output></header>
<nav id="residents" aria-label="选择居民"></nav>
<canvas width="900" height="440" aria-label="居民行走动作预览"></canvas>
<section><label for="yaw">转身</label><aside><input id="yaw" type="range" min="-180" max="180" step="1" value="0"><div><span>背面</span><span>左侧</span><span>正面</span><span>右侧</span><span>背面</span></div></aside><output id="degrees"></output></section>
<nav><button id="play">暂停</button><button id="step">下一帧</button>
<select id="route" aria-label="行走方向"><option value="turn">绕一圈</option><option value="manual">固定角度</option>
<option value="0">向右走</option><option value="-20">右斜上 20°</option><option value="-45">右斜上 45°</option><option value="-90">背向走</option>
<option value="-135">左斜上 45°</option><option value="180">向左走</option><option value="45">右斜下 45°</option><option value="90">迎面走</option></select>
<select id="speed" aria-label="播放速度"><option value="1">正常速度</option><option value=".5">半速</option><option value=".25">四分之一速</option></select>
<select id="season" aria-label="季节"><option value="spring">春装</option><option value="summer">夏装</option><option value="autumn">秋装</option><option value="winter">冬装</option></select>
<select id="mood" aria-label="表情"><option value="auto">自然表情</option><option value="look">微笑</option><option value="happy">开怀笑</option><option value="blink">眨眼</option></select>
<button id="rain" aria-pressed="false">撑伞</button><select id="side" aria-label="握伞的手"><option value="1">左手</option><option value="-1">右手</option></select><button id="bones" aria-pressed="true">显示骨架</button><button id="run" aria-pressed="false" hidden>阿浪跑步</button></nav>
<footer><span>拖动画面或滑杆定格转身，空格键播放或暂停，按 → 前进一帧</span><span>苔灯日和</span></footer></main>
<script>${code}</script></html>`)
