# CP 营业模拟器

《CP 营业模拟器》是一个娱乐圈营业主题的网页端互动模拟游戏 MVP。玩家扮演营业 CP 中的一方，在八周内通过剧情选择控制热度、风险、粉丝结构、关系和真心值，并在每周结束后查看模拟微博热搜、CP 超话、唯粉广场、营销号爆料与经纪人周报。

项目为纯前端单页应用，不需要后端服务。游戏进度会自动保存到浏览器 `localStorage`。

## 技术栈

- React
- TypeScript
- Tailwind CSS
- Vite

## 本地运行

首次运行时安装依赖：

```bash
npm install
```

启动本地开发服务器：

```bash
npm run dev
```

默认访问地址：

```text
http://localhost:5173
```

## 本地检查

代码检查：

```bash
npm run lint
```

生产构建：

```bash
npm run build
```

构建产物会生成在 `dist` 目录。该目录已加入 `.gitignore`，无需提交到仓库。

## 部署到 Vercel

本项目可直接部署到 Vercel。仓库中已包含 `vercel.json`，用于支持单页应用的路由回退。

推荐流程：

1. 将项目提交到一个 Git 仓库。
2. 将仓库推送到你自己的远程仓库。
3. 在 Vercel 中导入该仓库。
4. Framework Preset 选择 `Vite`。
5. Build Command 使用 `npm run build`。
6. Output Directory 使用 `dist`。
7. 点击部署。

Vercel 通常可以自动识别 Vite 配置，无需额外设置环境变量。

## 常用命令

```bash
npm run dev
npm run lint
npm run build
```
