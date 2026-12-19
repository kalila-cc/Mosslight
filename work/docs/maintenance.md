# 迭代说明

## 从改动定位文件

| 想改什么 | 先看哪里 | 推荐验证 |
| --- | --- | --- |
| 居民作息、相遇记忆、寻路 | `src/simulation/life.js` | `npm test`、`npm run test:stress` |
| 地图、互动点、实体占地 | `src/simulation/data.js`、`east.js`、`coast.js`、`footprints.js` | `npm test`、`npm run test:visual` |
| 贝壳湾海水、栈桥、船与沙滩 | `src/scenery/strand.js`、`surf.js`、`shoreLife.js`、`gull.js`、`seaBreeze.js`、`jetty.js`、`strandProps.js`、`shoreline.js` | `node --test tests/unit/beach.test.cjs`、`npm run media:bay` |
| 四季、季节盘、回家入睡 | `src/simulation/seasons.js`、`life.js`、`src/ui/season.jsx`、`src/render/bedroom.js` | `tests/unit/seasons.test.cjs`、`tests/e2e/season-test.cjs` |
| 天气、晨昏、农作物 | `src/simulation/weather.js`、`farm.js`，以及 `src/game.js` | `npm test`、`npm run test:ui` |
| 动物外观、坐姿、步态、牧场动物 | `src/actors/` 的 `cast.js`、`animalRig.js`、`animalHead.js`、`animalTail.js`、`paws.js`、`duckRig.js`、`dream.js`、`motion.js`、`pasture.js` | `npm run test:visual` |
| 花草树木、风车、建筑 | `src/scenery/` 各画稿和 `scenery.js` 的绘制与缓存 | `npm run test:visual` |
| 镜头、光照、遮挡、对话 | `src/render/` 的 `world.js`、`depth.js`、`season.js`、`social.js` | `npm run test:visual`、`npm run test:ui` |
| 时钟、地图、桌面互动按钮（右下角手指图标） | `src/ui/`、`src/game.js` | `npm run test:ui` |
| 托盘、壁纸层、桌面输入和存档 | `host/Host.cs`、`host/Desktop.cs` | `npm run test:host` |

## 行为约定

- `src/ui/index.html` 依次加载 `life.js`、`weather.js` 和打包后的 `town.js`。前两个脚本从 `src/simulation/` 直接复制，供实际页面和无界面模拟共用。
- 新地点保持已有居民 ID 和互动点 ID 稳定。检查 `footprints.js` 的实体边界，以及 `depth.js` 中绘制与点击时的前后关系。增加物件后也要检查树冠下的通行和视线。
- 只保存 `settings.season`（auto 或四个英文季节值）。`seasonPreview` 只控制画面。地面、精灵与深度遮罩使用同一个生效季节。坐标沿用天气服务，不发送额外请求。
- 住宅在 `data.js` 注册。居民用 `home` 门前点寻路，睡着后只在建筑图层绘制。改门口位置或碰撞时检查全员归家、清晨起床和读档恢复。
- 手动调时只在本次运行有效。农田按本地日期生长，离线跨日也能补算。天气刷新使用真实时间。不要用调时预览推进存档。
- 点击互动按钮展开互动菜单，游戏接管桌面空白处的拖动和滚轮。点击同一位置的 × 收起菜单，系统恢复框选和滚轮操作。窗口和桌面都要区分单击、拖动、取消和连续呼唤。
- 《苔灯日和》（Mosslight Days）的工程名为 `Mosslight`。「苔灯小镇」是第一张地图的名称。明信片保存在「图片／苔灯日和」。
- 桌面版在 `%LOCALAPPDATA%\Mosslight` 读写 `state.json` 和 `state.bak.json`。浏览器使用 `mosslight.play.1` 保存进度。
- 宿主测试在隔离目录里验证保存、异常恢复、桌面消息与离屏绘制。回归测试不要写入个人存档。

## 测试与打包

1. 用上表的命令快速验证改动。测试图片和日志在 `artifacts/tests/`。浏览器用例在 `tests/e2e/`，画面用例在 `tests/visual/`，统一入口在 `scripts/test.cjs`。
2. 发布前执行 `npm run verify` 和 `npm run test:production`。默认跳过需要访问真实服务的联网探测。修改天气接口后另跑 `npm run test:online`。
3. 版本号来自 `package.json`。升级版本可用 `npm version patch --no-git-tag-version` 同步锁文件，宿主和游玩指南随后在构建时使用新版本号。
4. 执行 `npm run package`。Windows 包只包含运行所需文件。源码包可解压后执行 `npm ci` 和 `npm run build:windows`。增添运行时文件时，同步更新 `scripts/package.ps1` 的文件清单。
5. 要更新本机常用版本，先从托盘保存并退出游戏，再将 `dist/Mosslight/` 的运行文件和两份 ZIP 更新到项目旁的 `outputs/`。预览与本机测试数据留在工程内。

## 音乐与试听

- `src/audio/player.js` 从当前小镇的季节与显示时间选择编曲，用日出日落计算时段。清晨和白天共用 day，切换这两个时段时保留同一个播放实例。极地或天文数据无效时按当地 5、10、17、20 点切换。设置保存 `music` 和 `musicLast`，0 表示关闭。静音时不请求音轨。桌面工具栏和窗口设置共用同一播放器。
- `src/audio/music/` 中的 12 个立体声 Opus 文件是游戏资源。普通构建会复制这些文件，不需要 Python 或 FFmpeg。调试音频请使用宿主或在本地通过 HTTP 提供开发页面。运行 `node tests/e2e/music-test.cjs` 前先构建开发版。
- 运行 `npm run media:music` 生成 `artifacts/media/music.html`，直接双击即可试听。这个页面相对引用工程音轨，保留目录结构。
- 三份基础乐谱在 `scripts/music/day.py`（春日）、`evening.py`（秋暮）和 `night.py`（夏夜）。前两首第 0 小节是弱起，夜曲从第 1 小节开始。`score.py` 负责另外九版的节奏、配器和声部变化，`room.py` 和 `instruments.py` 负责采样演奏和混响。曲目与单音库的署名在 `src/audio/CREDITS.txt`，构建时一并写入游戏的 `app/ThirdParty.txt`。
- 只有重新编曲才需要 Python 3.11、NumPy、SciPy 和带 libopus、libmp3lame 的 FFmpeg。可将环境变量 `FFMPEG` 指向可执行文件。首次运行 `python -B scripts/music/render.py --fetch`，根据 `samples.txt` 从固定版本的公开乐器库下载缺少的单音，校验 SHA-256 后缓存到 `.cache/bridge-instruments/`，再渲染 12 首。已有缓存时，离线运行 `python -B scripts/music/render.py`。可传 `winter-night` 等曲目名单独渲染，`--jobs 2` 控制并发数。
- 游戏音轨按乐句折回末尾余响。保留完整结尾的 320 kbps MP3 写入 `artifacts/music/seasons/`。12 首齐备时，`npm run media:music` 会另生成 `artifacts/music/四季小镇.html`。按 1–4 切季节对听，点曲名从头播放。

## 美术预览

运行 `npm run media:animals` 可以生成离线的 `animals.html`，逐只查看走路、转身、坐姿、进食和睡眠。走路时打开骨架，拖动方向滑杆可以检查近侧和远侧的关节。变更步幅或身形后，运行 `npm run test:visual` 检查支撑脚、脚踝接缝和姜饼坐姿。

`npm run media:gulls` 录制海鸥离岸、渐隐和降落的原速片段。`npm run media:lang` 录制阿浪与糯米的传球和海边日常，使用独立场景和固定随机种子。`npm run media:residents` 生成 `residents.html`，可逐帧检查八位居民的步态、握伞和转身。`npm run media:study` 生成分镜、图标、四格图和晚安小画。`npm run media:east` 生成菜园、牧场、昼夜全景和七天生长动图。`npm run media:folio`、`npm run media:reel` 分别生成四格动图和视频。素材统一写入 `artifacts/media/`。需要更换程序图标时，选定成品后更新 `host/app.ico` 并重新构建。

动图和视频使用 FFmpeg，可将环境变量 `FFMPEG` 设为本机可执行文件的绝对路径，也可以用 `python -m pip install --target .cache/fflib imageio-ffmpeg` 安装。游戏本身不依赖 FFmpeg。
