# 苔灯日和 · Mosslight Days

《苔灯日和》是一款可以铺在 Windows 桌面上的手绘风格小游戏。跟着糯米在面包坡散步，去风车菜园陪阿葵收番茄，或者在贝壳湾看海鸥落回沙滩。关掉游戏再回来，居民还记得上次的相遇。

**[下载完整 ZIP](https://github.com/kalila-cc/Mosslight/archive/refs/heads/master.zip)** · [游玩指南](work/docs/guide.txt) · [开发说明](work/README.md)

## 下载后直接玩

1. 解压整个 ZIP，打开 `outputs\Mosslight`，双击 **`Mosslight.exe`**。
2. 点右上角的「铺到桌面」，画面就会出现在主屏幕图标下方。点右下角的手指图标可展开互动菜单。
3. 双击托盘小猫返回窗口。要退出，在托盘菜单中选择「保存并退出」。

运行需要 64 位 Windows、.NET Framework 4.8 和 [Microsoft Edge WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。可以单独保留整个 [`outputs/Mosslight/`](outputs/Mosslight/) 文件夹，其中的 `app` 和三个 DLL 需与程序放在一起。游玩无需安装 Node.js。

## 在小镇里走走

| 想做什么 | 窗口操作 |
| --- | --- |
| 跟着一位居民 | 点击人物或动物，按 `A` 选择主角，按 `F` 约朋友 |
| 四处看看 | 按住左键拖动，滚轮缩放，按 `Home` 回到主角 |
| 找到菜园和海边 | 按 `M` 打开地图，点选地点 |
| 看看冬夜或夏日黄昏 | 按 `Y` 换季，按 `T` 调整时间 |
| 打开四季配乐 | 按 `S` 打开设置，开启背景音乐 |
| 留张明信片 | 按 `P` 保存到「图片／苔灯日和」 |

小镇默认跟随现实时间和当地天气，也可改用随机天气。进度和设置保存在 `%LOCALAPPDATA%\Mosslight`，手动调过的时间会在重启时恢复为系统时间。

## 从源码构建

[工程目录](work/) 包含 Canvas 2D 场景与角色、居民模拟、React 界面、C# 桌面宿主、12 首四季音轨和构建脚本。在装有 Node.js 24 或更高版本的 Windows x64 环境中，从仓库根目录打开 PowerShell。

```powershell
Set-Location work
npm.cmd ci
npm.cmd run build:windows
.\dist\Mosslight\Mosslight.exe
```

首次构建会下载并校验 WebView2 SDK。运行 `npm.cmd test` 检查模拟逻辑，运行 `npm.cmd run package` 在 `work/dist/` 生成源码包与 Windows 版。构建产物和随仓库提供的可运行版分开存放。

更多细节见[迭代说明](work/docs/maintenance.md)、[音乐署名](work/src/audio/CREDITS.txt)和[第三方组件声明](outputs/Mosslight/app/ThirdParty.txt)。
