const fs=require('node:fs')
const path=require('node:path')
const {buildSync}=require('esbuild')
const {output}=require('./common.cjs')

const code=buildSync({
 entryPoints:[path.resolve(__dirname,'../../src/media/animals-preview.js')],
 bundle:true,write:false,minify:true,charset:'utf8'
}).outputFiles[0].text
const file=output('animals.html')
fs.mkdirSync(path.dirname(file),{recursive:true})
fs.writeFileSync(file,`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>动物散步练习 · 苔灯日和</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fffbf1;color:#49392e;font:15px "Microsoft YaHei UI","PingFang SC",sans-serif;min-height:100dvh;display:grid;place-items:center}
main{width:min(1080px,100%);padding:24px;display:grid;grid-template-columns:minmax(0,1fr) 28%;gap:18px 32px}
header,nav,footer,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header,footer{grid-column:1/-1;justify-content:space-between}
header strong{display:flex;align-items:center;gap:10px;color:#487366;font-size:17px;letter-spacing:.12em}
h1{margin:0;font-size:24px;letter-spacing:.06em}
button,select{color:inherit;font:inherit;cursor:pointer;border:1px solid #ddcfb6;border-radius:12px;background:#fffdf8;padding:9px 14px;transition:background .15s,border-color .15s}
button:enabled:hover,select:hover{border-color:#528372;background:#f1f4e6}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #c79051;outline-offset:2px}
button[aria-pressed=true],#play,#play:hover{background:#39685a;border-color:#39685a;color:#fff}
button[aria-pressed=true]:hover,#play:hover{background:#305648}
button:disabled,input:disabled{opacity:.48;cursor:default}
#cast{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#cast button{padding:3px 0 6px;display:grid;place-items:center;align-content:center;gap:3px;font-size:14px;border-radius:18px}
#cast button[aria-pressed=true]{background:#e1edda;color:#2d584b;box-shadow:inset 0 0 0 1px #39685a;font-weight:bold}
#cast canvas{width:100%;max-width:73px}
figure{margin:0;position:relative;border-radius:24px;overflow:hidden;background:#eef2d8}
#scene{display:block;width:100%;touch-action:pan-y;cursor:grab}
#scene:active{cursor:grabbing}
#scene[data-static]{cursor:default}
figcaption{position:absolute;left:5%;top:7%;pointer-events:none;color:#3b604f}
#name{font-size:24px;letter-spacing:.08em;font-weight:700}
#species{display:block;margin-top:4px;font-size:14px}
#action{position:absolute;top:7%;right:4%;padding:4px;background:#fffdf4de;border-radius:14px;gap:1px}
#action button{font-size:14px;border:0;padding:7px 12px;border-radius:11px}
#action button[aria-pressed=false]:not(:hover){background:transparent}
#angle{display:grid;grid-template-columns:auto 1fr 52px;gap:15px;align-items:center;margin:17px 0}
input{width:100%;margin:0;accent-color:#406d5b;cursor:ew-resize}
#degrees{font:16px Consolas,monospace;text-align:right}
#ticks{display:flex;justify-content:space-between}
#ticks button{font-size:12px;background:none;border:0;padding:2px;color:#745e44}
#ticks button:hover{color:#285743;text-decoration:underline}
#bones{margin-left:auto}
footer{font-size:13px;color:#806c55;border-top:1px solid #e7ddca;padding-top:14px}
@media(max-width:940px){main{column-gap:16px;padding:16px}button,select{font-size:14px;padding:8px 10px}#cast{gap:5px}}
@media(max-width:760px){main{display:block;max-width:650px}header{margin-bottom:16px}#cast{margin:15px 0;grid-template-columns:repeat(6,1fr)}#cast canvas{max-width:68px}#cast button{border-radius:12px;font-size:13px}#angle{gap:9px;margin:12px 0}h1{font-size:20px}header strong{font-size:14px}}
@media(max-width:520px){main{padding:12px}#name{font-size:18px}#species{font-size:11px;margin-top:0}#action button{font-size:12px;padding:5px 7px}#action{top:4%;right:3%}button,select{font-size:13px;padding:8px 7px}.row{gap:5px}footer{font-size:12px}#angle{grid-template-columns:auto 1fr 42px}#degrees{font-size:13px}}
</style>
<main>
<header><h1>动物散步练习</h1><strong><svg width="29" height="26" viewBox="0 0 30 28" fill="currentColor" aria-hidden="true"><ellipse cx="5" cy="11" rx="3.1" ry="4.3" transform="rotate(-28 5 11)"/><ellipse cx="12" cy="6" rx="3.3" ry="4.5"/><ellipse cx="20" cy="6" rx="3.2" ry="4.5"/><ellipse cx="26" cy="12" rx="3" ry="4" transform="rotate(28 26 12)"/><path d="M6 20Q15 4 24 20Q28 29 17 25Q15 24 12 25Q2 29 6 20"/></svg>苔灯日和</strong></header>
<section>
<figure>
<canvas id="scene" width="1440" height="820" aria-label="动物动作预览"></canvas>
<figcaption><span id="name"></span><span id="species"></span></figcaption>
<nav id="action" aria-label="动作"><button value="walk">走路</button><button value="idle">坐下</button><button value="eat">进食</button><button value="sleep">睡眠</button></nav>
</figure>
<div id="angle"><button id="turn">自动转身</button>
<div><input aria-label="转身角度" type="range" id="yaw" min="-180" max="180" value="0">
<div id="ticks"><button value="-180">背面</button><button value="-90">左侧</button><button value="0">正面</button><button value="90">右侧</button><button value="180">背面</button></div></div><output id="degrees"></output></div>
<div class="row"><button id="play">暂停</button><button id="next">下一帧</button>
<select id="speed" aria-label="播放速度"><option value="1">正常速度</option><option value=".5">半速</option><option value=".25">四分之一速</option></select>
<select id="season" aria-label="季节装扮"><option value="spring">春装</option><option value="summer">夏装</option><option value="autumn">秋装</option><option value="winter" selected>冬装</option></select>
<button id="bones" aria-pressed="false">骨架</button></div>
</section>
<nav id="cast" aria-label="选择动物"></nav>
<footer><span id="help">左右拖动画面固定朝向，点击方向名称可精确定位</span><span>空格键播放或暂停，按 → 前进一帧</span></footer>
</main>
<script>${code}</script>
</html>`)
console.log(file)
