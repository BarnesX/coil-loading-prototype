# 重载仓储 · 产品原型库

面向前端与测试的静态原型集合。所有原型均为**单文件 HTML**，无需构建、无需依赖、无需后端接口。

## 仓库结构

```
prototype-site/
├── index.html          原型门户首页（入口，自动列出全部原型）
├── coil-loading.html   钢卷上料原型
├── inventory.html      钢卷库存 · 纵剪原型
└── assets/
    ├── prototypes.js   原型清单（唯一数据源）
    ├── nav.js          悬浮切换器
    └── nav.css         悬浮切换器样式
```

## 访问方式

### 方式一：GitHub Pages（推荐，前端直接打开链接）

仓库已配置好纯静态结构，开启 Pages 即可在线访问：

1. 打开仓库 → **Settings** → **Pages**
2. **Source** 选择 `Deploy from a branch`
3. **Branch** 选择 `main`，目录选 `/ (root)`，保存
4. 等待约 1 分钟，访问 `https://barnesx.github.io/coil-loading-prototype/`

之后每次 `git push`，页面会自动更新，前端拿到的始终是最新版本。

### 方式二：本地打开

```bash
git clone https://github.com/BarnesX/coil-loading-prototype.git
cd coil-loading-prototype
start index.html        # Windows
open index.html         # macOS
```

直接双击 `index.html` 也可以，不需要起本地服务器。

### 方式三：单文件分发

每个原型都是自包含的单文件 HTML，可单独拷贝发给前端，离线双击即可打开。
悬浮导航是**渐进增强**的——脱离 `assets/` 目录单独打开时，导航不显示，但原型本身功能完全不受影响。

## 原型间切换

- 门户首页点击卡片进入
- 原型页右下角悬浮「原型」按钮，或按 <kbd>Alt</kbd> + <kbd>P</kbd>
- 面板内标注「当前」的是正在浏览的原型

## 新增原型

1. 把新的 HTML 文件放到仓库根目录
2. 在 `assets/prototypes.js` 的 `PROTOTYPES` 数组中追加一条记录：

```js
{
  id: 'outbound',
  name: '出库管理',
  file: 'outbound.html',
  desc: '出库单创建、拣货与发运确认。',
  module: '出库管理',
  status: '规划中',
  updated: '2026-12-20',
  owner: '产品组'
}
```

3. 在新原型的 `</body>` 前引入公共导航（可选）：

```html
<link rel="stylesheet" href="assets/nav.css">
<script src="assets/prototypes.js"></script>
<script src="assets/nav.js" defer></script>
```

保存后，门户首页与所有原型页的悬浮导航会自动同步，无需改其它文件。

## 状态取值

`status` 字段支持以下取值，对应不同颜色的徽标：

| 取值 | 含义 |
|---|---|
| 已评审 | 需求已定稿，可作为开发依据 |
| 开发中 | 需求已确认，开发进行中 |
| 规划中 | 方案讨论阶段，可能变动 |
| 已归档 | 已下线或被替代 |

## 说明

- 所有交互均为前端模拟，数据写在页面内的 JS 数组中，刷新即重置
- 原型用于需求沟通与页面结构参考，最终以 PRD 和接口文档为准
