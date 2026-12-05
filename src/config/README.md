# 配置文件说明

本目录包含 Firefly 主题的所有配置文件，采用模块化设计，每个文件负责一个功能域。

## 📁 配置文件结构

```
src/config/
├── index.ts                  # 配置索引，统一导出
├── siteConfig.ts             # 站点基础配置 + 页面总开关 pagesConfig
├── navMenuConfig.ts          # 导航菜单树 + 派生导航栏配置
├── backgroundWallpaper.ts    # 背景壁纸配置
├── sidebarConfig.ts          # 侧边栏布局配置
├── profileConfig.ts          # 用户资料配置
├── fontConfig.ts             # 全局本地字体配置
├── analyticsConfig.ts        # 统计分析配置
├── announcementConfig.ts     # 公告与首访弹窗配置
├── commentConfig.ts          # 评论系统配置
├── coverImageConfig.ts       # 封面图配置
├── cursorConfig.ts           # 鼠标光标配置
├── effectsConfig.ts          # 动画特效配置
├── expressiveCodeConfig.ts   # 代码高亮配置
├── footerConfig.ts           # 页脚与文章许可证配置
├── musicConfig.ts            # 音乐播放器配置
├── pioConfig.ts              # 看板娘配置
├── plantumlConfig.ts         # PlantUML 图表配置
├── sponsorConfig.ts          # 打赏配置
├── weatherConfig.ts          # 天气组件配置
├── relationshipConfig.ts     # 恋爱计时器配置
├── circleConfig.ts           # 推文页面配置
├── accessConfig.ts           # 全站访问口令配置
├── FooterConfig.html         # 页脚自定义 HTML（备案号等）
└── README.md                 # 本文件
```

## 🚀 使用方式

### 推荐：使用配置索引（统一导入）

```typescript
import { siteConfig, profileConfig } from "@/config";
```

### 也支持直接导入单个配置

```typescript
import { siteConfig } from "@/config/siteConfig";
```

## 📋 合并说明

以下内容属于「同一功能或派生关系」，已合并到一个文件，不再单独拆文件：

- `pagesConfig`（页面总开关）合并进 `siteConfig.ts`，`siteConfig.pages` 由其派生；
- `navBarConfig` / `navBarSearchConfig` 合并进 `navMenuConfig.ts`，由菜单树自动生成；
- `licenseConfig`（文章许可证）合并进 `footerConfig.ts`，与页脚版权信息同属页脚区域。

## 📝 说明

- `siteConfig.ts` 中的 `pagesConfig` 是页面/功能开关的唯一入口，导航显隐、sitemap、预取和产物清理都随之联动；
- 所有配置文件均可通过 `index.ts` 统一导入；
- 每个配置文件对应 `src/types/` 目录下的类型定义。
