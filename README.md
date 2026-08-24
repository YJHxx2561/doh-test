# DoH 查询工具

一个纯前端的 DNS-over-HTTPS (DoH) 查询工具，支持多种 DoH 服务器，提供 DNS 查询和测速功能。

## 一键部署到 Cloudflare Pages

将代码推送到 GitHub 仓库后，点击下方按钮一键部署：

[![Deploy to Cloudflare Pages](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/YOUR_USERNAME/YOUR_REPO)

> ⚠️ **注意**：请将上方链接中的 `YOUR_USERNAME/YOUR_REPO` 替换为你的实际 GitHub 仓库地址。

### 部署方式

#### 方式一：一键部署（推荐）
1. 将本项目推送到你的 GitHub 仓库
2. 点击上方 **Deploy to Cloudflare Pages** 按钮
3. 登录你的 Cloudflare 账号
4. 选择仓库并确认部署配置：
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. 点击 **Save and Deploy** 完成部署

#### 方式二：使用 Wrangler CLI 手动部署
```bash
# 1. 安装 wrangler
npm install -g wrangler

# 2. 登录 Cloudflare
wrangler login

# 3. 构建项目
npm run build

# 4. 部署到 Cloudflare Pages
wrangler pages deploy dist
```

#### 方式三：GitHub Actions 自动部署
1. 在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中添加以下 Secrets：
   - `CLOUDFLARE_API_TOKEN`：Cloudflare API Token（需包含 Pages 相关权限）
   - `CLOUDFLARE_ACCOUNT_ID`：Cloudflare Account ID

2. 推送代码到 `main` 或 `master` 分支，会自动触发 `.github/workflows/deploy-to-cloudflare-pages.yml` 工作流进行部署

## 功能特性

- **DNS 查询**：支持 29 个预设 DoH 服务器，可同时查询多个服务器对比结果
- **记录类型**：支持 A、AAAA、CNAME、MX、TXT、NS、SOA、PTR、SRV、CAA
- **自定义服务器**：支持添加自定义 DoH 服务器
- **测速检查**：自动测试所有 DoH 服务器的响应延迟，支持排序
- **历史记录**：测速历史本地存储，展示最近 8 次结果
- **纯前端实现**：所有查询在浏览器端完成，无需后端，不存储查询记录

## 技术栈

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 3
- Framer Motion（动画）
- Lucide React（图标）

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产包
npm run build

# 预览生产包
npm run preview

# 类型检查
npm run typecheck
```

## DoH 服务器列表

| 名称 | URL | 地区 |
|------|-----|------|
| 阿里云 223.5.5.5 | https://223.5.5.5/resolve | 国内 |
| 阿里云 223.6.6.6 | https://223.6.6.6/resolve | 国内 |
| DNSPod SM2 | https://sm2.doh.pub/dns-query | 国内 |
| 台湾 TWNIC | https://dns.twnic.tw/dns-query | 亚太 |
| Cloudflare | https://cloudflare-dns.com/dns-query | 国际 |
| Cloudflare Family | https://family.cloudflare-dns.com/dns-query | 国际 |
| Google 8.8.8.8 | https://8.8.8.8/resolve | 国际 |
| Google 8.8.4.4 | https://8.8.4.4/resolve | 国际 |
| v.recipes | https://v.recipes/dns-query | 国际 |
| DNS.SB | https://doh.sb/dns-query | 国际 |
| DNS.SB 全球各节点 | *.doh.sb/dns-query | 全球 |
| Seby.io | https://doh-2.seby.io/dns-query | 亚太 |

## 项目结构

```
src/
├── components/          # 通用组件
│   ├── Layout.tsx
│   ├── Header.tsx
│   └── Footer.tsx
├── data/
│   └── dohservers.ts    # DoH 服务器数据
├── lib/
│   ├── utils.ts         # 工具函数
│   └── doh.ts           # DoH 查询核心逻辑
├── pages/
│   ├── DoHQuery/
│   │   ├── DoHQueryPage.tsx
│   │   └── sections/
│   │       ├── DnsQuerySection.tsx
│   │       └── SpeedTestSection.tsx
│   └── NotFoundPage/
│       └── NotFoundPage.tsx
├── app.tsx              # 路由配置
├── index.tsx            # 应用入口
└── index.css            # 全局样式
```

## License

MIT
