# DoH 查询工具

一个纯前端的 DNS-over-HTTPS (DoH) 查询工具，支持多种 DoH 服务器，提供 DNS 查询和测速功能。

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
