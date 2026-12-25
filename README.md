# 苔灯日和 · Mosslight Days

《苔灯日和》是一款可以铺在 Windows 桌面上的手绘风格小游戏。跟着糯米在面包坡散步，搭渡船去潮汐岛捡贝壳，或坐蒸汽火车到雾松山谷泡温泉。关掉游戏再回来，居民还记得上次的相遇。

**[下载 Windows x64 版](https://github.com/kalila-cc/Mosslight/releases/latest/download/Mosslight-Windows-x64.zip)** · [更新说明](https://github.com/kalila-cc/Mosslight/releases/latest) · [游玩指南](work/docs/guide.txt) · [开发说明](work/README.md)

## 下载后直接玩

1. 完整解压 `Mosslight-Windows-x64.zip`，打开 `Mosslight` 文件夹，双击 **`Mosslight.exe`**。GitHub 上的「Code → Download ZIP」和「Source code」提供开发用的源码。
2. 点右上角的「铺到桌面」，画面就会出现在主屏幕图标下方。点右下角的手指图标展开互动菜单，左上角可看时间、天气和季节，右上角能查看主角近况、打开设置。点 × 收起。
3. 双击托盘小猫返回窗口。要退出，在托盘菜单中选择「保存并退出」。

运行需要 64 位 Windows、.NET Framework 4.8 和 [Microsoft Edge WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。请将 `app` 和三个 DLL 与程序放在一起。游玩无需安装 Node.js。更新前请先从托盘保存并退出，解压到新文件夹后再启动，原有存档会自动读取。

## 出发去海边和山里

- **苔灯小镇**连着两条线路。贝壳湾的白帆号往返潮汐岛的贝壳港，北边的林间火车站有开往雾松山谷的松林号。岛和山谷之间会在小镇换乘。
- **潮汐岛**的浅滩随潮水露出，留意小汐捡回的贝壳。日落后去看灯塔，在夏夜的星砂湾找一串会发光的脚印。
- **雾松山谷**的竹林里住着小熊猫枫糖。雨停放晴后，去鹿鸣湖的瀑布下找彩虹。山顶的野猪幼崽会跟着妈妈翻找橡果，湖边有驼鹿吃草。跟随一位居民，点暖石温泉的水面就能下水。池子里有两个位置，再点水面可提前上岸。

跟随一位居民或小动物，点长椅坐一会儿。换一位主角再点空位，就能并排坐。潮汐岛的秋千、阳伞下的躺椅和鹿鸣湖边的钓鱼凳也能坐。再点一次就会起身。跟随居民时，点灯塔岬或云杉山顶的望远镜，等居民走过去凑近目镜，就能看到远景。拖动看四周，滚轮调远近，点黑边退出。

按 **`W`** 打开世界地图，单击地名或陆地选目的地。双击另一个地区，或点「先去看看」，就会跟随当地角色，原来的主角继续自己的活动。选择乘车或坐船可以带主角出发，也能邀请一位伙伴同行。桌面上先展开互动菜单，再点「地图」和「世界地图」。

等船时，倒计时显示白帆号还有多久靠岸。上一趟的乘客先下船，等在栈桥两旁的伙伴再沿跳板上船。大家坐稳后，镜头会跟着船驶出港湾，约 52 秒后靠上对岸的栈桥。途中也可以点「直接抵达」。

## 常用操作

| 想做什么 | 窗口操作 |
| --- | --- |
| 跟着一位居民 | 点击人物或动物，按 `A` 选择主角，按 `F` 约同一地区的朋友 |
| 四处看看 | 按住左键拖动，滚轮缩放，按 `Home` 回到主角 |
| 游览当地 | 按 `M` 打开本地地图，点选地点 |
| 看看冬夜或夏日黄昏 | 按 `Y` 换季，按 `T` 调整时间 |
| 打开四季配乐 | 按 `S` 打开设置，点「背景音乐」，选择「下载并播放」 |
| 留张明信片 | 按 `P` 保存到「图片／苔灯日和」 |

Windows 游戏包不内置音乐。第一次选「下载并播放」会从 GitHub 下载全部 12 首四季配乐，约 20.1 MB。可以暂停或在后台继续，下载完成后离线也能听。选「暂不下载」可以照常游玩。想腾出空间，在设置里点「移除配乐」。

三地共享现实时间和当地天气，也可改用随机天气。潮汐与班次由游戏模拟。手记、旅行进度和三地的栽种都会保留。进度和设置保存在 `%LOCALAPPDATA%\Mosslight`，手动调过的时间会在重启时恢复为系统时间。

## 从源码构建

开发前先按[开发自检清单](work/docs/development-checklist.md)选查相关场景。

[工程目录](work/) 包含 Canvas 2D 场景与角色、居民模拟、React 界面、C# 桌面宿主、12 首四季音轨和构建脚本。在装有 Node.js 24 或更高版本的 Windows x64 环境中，从仓库根目录打开 PowerShell。

```powershell
Set-Location work
npm.cmd ci
npm.cmd run build:windows
.\dist\Mosslight\Mosslight.exe
```

首次构建会下载并校验 WebView2 SDK。运行 `npm.cmd test` 检查模拟逻辑，运行 `npm.cmd run package` 在 `work/dist/` 生成 Windows 压缩包。推送与工程版本匹配的 `vX.Y.Z` 标签时，[GitHub Actions](.github/workflows/release.yml) 会在 Windows 上构建、测试并发布通过检查的压缩包。

更多细节见[迭代说明](work/docs/maintenance.md#测试与打包)和[音乐署名](work/src/audio/CREDITS.txt)。第三方组件声明随游戏提供，见 `Mosslight/app/ThirdParty.txt` 及程序旁的 WebView2 许可文件。
