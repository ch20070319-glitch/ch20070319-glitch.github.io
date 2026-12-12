# Asker · 个人小站

用 React 19 和 Vite 8 构建的静态网站，收录漫画与轻小说、生活照片、游戏感想、音乐歌单和个人项目。首页、收藏、相册、游戏、音乐、探索、联系共用同一个播放器。切换页面、筛选歌单或搜索歌曲时，音乐会继续播放。

## 本地预览

**直接查看**　双击随源码包单独提供的 `Asker.html`，用浏览器打开即可。无需安装 Node.js 或 Python。断网时仍可查看站内插画、书评、相册和歌单曲目，点击播放可收听自带的背景音乐。

沈阳天气由 Open-Meteo 提供。实时天气、网易云远程封面和在线歌曲需要联网。歌单快照只保存曲目信息和链接，部分歌曲可能因版权、地区或会员限制无法播放。

**从源码运行**　解压源码包，安装 Node.js 24。Windows 下双击 `start-preview.cmd` 可安装缺少的依赖、构建并打开本地预览。首次安装依赖通常需要联网。要边改边看，在 `package.json` 所在目录运行以下命令。

```sh
npm ci
npm run dev
```

在浏览器打开终端显示的地址，按 `Ctrl+C` 停止服务。源码包不含 `node_modules/` 和 `dist/`。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查七个页面的渲染、本地素材、播放器默认配置、歌单分组及曲目数量。 |
| `npm run build` | 构建静态网站到 `dist/`。 |
| `npm run preview` | 在本机预览上一次构建的 `dist/`。修改代码后需要重新构建。 |
| `npm run standalone` | 重新构建，并生成可双击打开的单文件 `offline/Asker.html`。 |

也可以在构建后运行 `python preview.py`，从 [127.0.0.1:8765](http://127.0.0.1:8765/) 只读预览 `dist/`。源码目录的 `index.html` 需要由 Vite 处理。

## 修改网站

| 要改的内容 | 对应文件 |
| --- | --- |
| 页面标题、图标、启动时的主题 | `index.html` |
| React 入口、`#home` 等页面路由、页脚 | `src/main.jsx` |
| 导航、个人介绍、首页插画、时钟与天气 | `src/Shell.jsx`、`src/weather.js` |
| 首页默认主图 | `assets/oc/asker-cover.jpg` |
| 探索页的横版与竖版人设图 | `assets/oc/asker-landscape.jpg`、`assets/oc/asker-portrait.jpg` |
| 书评与封面、照片与游戏数据 | `books.js`、`src/archive.js` |
| 收藏、相册、游戏、项目与联系方式 | `src/Pages.jsx` |
| 播放器、歌单列表、加载与年份排序 | `src/Music.jsx`、`src/library.js`、`playlist-groups.js` |
| 颜色、明暗主题、桌面与手机布局 | `src/styles.css`、`src/pages.css`、`src/music.css` |
| 图片和本地背景音乐 | `assets/` |
| 构建与单文件打包 | `vite.config.js`、`scripts/standalone.mjs`、`src/media.js` |

更换主图或人设图时，可用同名 JPEG 文件替换。新增站内图片时，把 JPEG、PNG 或 WebP 放入 `assets/`，在组件中通过 `media("assets/oc/asker-cover.jpg")` 这样的路径引用。普通构建使用文件路径，单文件版内嵌原始图片。修改后重新运行 `npm run standalone`，已有的单文件不会自动更新。

## 管理网易云歌单

网站读取本地保存的公开歌单快照。网易云上的改动需要在本机重新同步。同步工具使用 Python 3 标准库，需要联网。

- Windows 下双击 `manage-playlists.cmd` 可以添加、移除或同步歌单。双击 `update-playlists.cmd` 可同步全部歌单。
- 也可编辑 `playlists.json` 的 `playlists` 数组，再运行 `python sync_playlists.py`。每条记录包含歌单 `id` 和可选的 `label` 备注，网页显示网易云返回的歌单名。
- 命令行可用 `python sync_playlists.py --add 歌单ID` 或 `python sync_playlists.py --remove 歌单ID`。把 `歌单ID` 换成实际数字。增删操作会随即同步全部歌单。

同步成功后，请把 `playlists.json`、`music-config.js` 和 `music-data/` 一起保留。若部分歌单同步失败，原索引会保留，但部分曲目文件可能已更新。请检查终端提示的失败 ID，重试成功后再运行 `npm test` 和构建命令。

歌单名如 `26 chapter1` 或 `2026 Chapter 1` 会归入 2026 年 1 月。列表按年月从新到旧排列，无法识别的歌单归入“其他”。每页展示 8 张歌单或 30 首歌曲。

## GitHub Pages

**本地构建和预览不会更新线上网站。** 仓库 `ch20070319-glitch/ch20070319-glitch.github.io` 的 `.github/workflows/pages.yml` 配置了自动发布。推送到 `main` 或手动运行该工作流，会安装依赖、构建并将 `dist/` 发布到 GitHub Pages。要保留线上版本，请将修改留在本地或独立分支。

站内收藏封面、游戏图片、插画与音乐归相应权利人所有，用于个人展示与分享。noter 项目图标使用 AI 辅助创作。
