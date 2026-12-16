# Hueprint 照片配色工作台

**[在线体验](https://technology1521.github.io/hueprint/)** · [下载离线单文件](https://github.com/technology1521/hueprint/releases/latest/download/hueprint.html) · [English](README.md) · [MIT 许可证](LICENSE)

把一张照片变成**配色海报和 CSS 色板**。喜欢屋顶的砖红色？点一下锁定它，换一张照片，试试搭配不同的蓝绿。照片始终在浏览器内处理。

![Hueprint 中文界面，使用原创插画《暮色山湖》制作深色配色海报](docs/studio-zh.png)

## 做一张自己的色卡

1. 从三张原创插画中任选一张，或打开、拖入、粘贴自己的图片。
2. 选择 **3–8 个颜色**，试试 **均衡、鲜艳、主色** 三种模式。先选色块，再点图上喜欢的位置，取到的颜色会自动锁定。
3. 解锁色块后可以输入 HEX 色值或用颜色选择器调整。点左右箭头重新排序。切换图片、取色模式或色块数量时，会保留锁定的颜色。
4. 填写标题和题注，选择深浅纸张、是否显示色值、海报比例和裁剪位置。点 **显示全图** 可保留整张照片。
5. 点 **导出 PNG** 保存高清海报。可以单独复制色值，也可点 **复制色板** 获取每行一个的 HEX 列表，或点 **导出 CSS** 下载样式表。

![从 Hueprint 实际导出的三幅海报，分别为竖版、方形与长图](docs/prints.png)

| 海报 | PNG 尺寸 |
| --- | --- |
| 竖版 | 3000 × 3660 像素 |
| 方形 | 3000 × 3000 像素 |
| 长图 | 2700 × 4800 像素 |

CSS 变量按色块顺序编号。在网页中引入下载的样式表后，就可以使用这些变量。

```css
.gallery {
  color: var(--color-1);
  background: var(--color-5);
  border-top: 0.5rem solid var(--color-3);
}
```

## 本地处理和使用限制

下载离线单文件，或[下载源码 ZIP](https://github.com/technology1521/hueprint/archive/refs/heads/main.zip)，完整解压后用较新的浏览器打开 `index.html`。无需安装或构建。示例插画由本机绘制，页面不上传图片、不保存工程、不做使用统计。关闭标签页前请导出。

- 支持 JPEG、PNG、WebP、AVIF 和 BMP，实际可用格式取决于浏览器。单张图片上限为 40 MiB、5000 万像素。大图会缩放至最长边 4800 像素后进行编辑。
- 自动取色分析整张图片，包含海报裁剪范围以外的区域。程序将相近像素分组，在 Oklab 色彩空间中挑选有区分度的颜色，细化分组后选用采样图内的实际颜色。三种模式对高频色的重视程度不同。单色图片可能出现重复色块。
- 手动取色读取编辑用图片的像素，忽略透明区域。半透明像素取与纸张混合前的 RGB。海报使用本机字体，不同设备的字宽可能略有差异，过长的标题会缩短显示。
- 若浏览器限制剪贴板权限，编辑器会在对话框中选中文本，方便手动复制。

## 开发与验证

项目使用原生 HTML、CSS 和 JavaScript。`colors.js` 提取颜色，`art.js` 绘制原创示例，`poster.js` 负责预览和导出，`studio.js` 负责界面和操作。

用 Node.js 20 或更新版本运行核心测试。

```sh
node --test tests/colors.test.cjs
```

已安装 Playwright 和 Chromium 时，可运行 `node tests/browser.cjs` 做断网浏览器验收。命令后可传入独立 HTML 的文件路径，环境变量 `HUE_BROWSER=chrome` 可指定使用已有 Chrome。测试覆盖已知色值图片的导入、取色、锁定、重排、三种 PNG 尺寸、CSS 文件内容、中英布局和手动复制。

代码和三幅原创插画均采用 [MIT 许可证](LICENSE)。
