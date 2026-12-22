# ROADMAP -- AI 博主精选画廊 (ai-creators-vault)

## 当前阶段

- **当前版本**：v1.2（238 位跨平台 AI 信源 + 双轨 RSS/Muse 协议 + 完整文档与 GitHub 托管）
- **核心目标**：完成 GitHub 托管与 Cloudflare Pages 正式公网部署，打通 Meta Muse 每日高价值情报推送与回写闭环。

## 下一步计划

- [ ] 连接 GitHub 仓库至 Cloudflare Pages，获取正式公网域名并配置 `SITE_URL`
- [ ] 用公网 `/llms.txt` 与 `/api/creators.json` 跑通 Meta Muse 每日定时巡检与周日趋势推送
- [ ] 批量补齐核心开源博主与机构（Karpathy、Simon Willison、Vercel、Hugging Face、Qwen 等）的 `github` 地址
- [ ] 错峰补跑 `npm run sync:x` 补齐剩余 14 位新 X 信源的高清头像与头图
- [ ] 人工确认 `AI-013 黄叔` 与 `AI-080 AI产品黄叔 (视频/自动化)` 是否合并为同一档案
- [ ] （可选）配置 GitHub Actions 定时运行 `npm run sync:rss` 自动刷新近期动态索引

## 最近完成

- `2026-12-22 10:25` 新增抽屉「近期动态索引」纯标题模块、`npm run sync:rss` 合规免费拉取脚本，升级 `/llms.txt` 与 `AgentGuideModal`（FxTwitter RSS + 超额爆款/溯源 + 日周节奏），建立 `AGENTS.md`、`docs/product/AI博主精选画廊-产品需求文档.md` 与 `docs/guides/AI博主精选画廊-跨AI迁移与接手指南.md`，初始化 Git 并推送至 GitHub。
- `2026-12-22 00:05` 页脚精简为紧凑两行并将「版权与撤稿」改为居中轻量弹窗，全站策展人名称关联 `https://x.com/MrMervian`。
- `2026-12-21 23:32` 新增官方 GitHub Octocat SVG Logo、增强「稳定更新」胶囊照片背景对比度、清理公开页面后台巡检口吻文案。
- `2026-12-21 23:18` 新增 3 家英文一手源（AI News smol.ai、Hugging Face Daily Papers、The Batch）并合并补挂 3 家官网（Artificial Analysis、Arena、Latent Space），信源总数增至 238 位。
- `2026-12-21 22:01` 重构 `CreatorDrawer` 为 6 段清晰模块化结构（含「入选主题清单」反向跳转与「同领域相似信源」无缝切换），恢复顶部档案馆英文徽标并精简底栏。
- `2026-12-21 19:18` 将活跃度移至卡片顶栏右上角、统一各平台粉丝单位字重颜色、实现多平台主阵地动态展示与按当前平台粉丝排序，并在 `validate-data.mjs` 增加跨平台防重与相似主体碰撞预警。
- `2026-12-21 16:50` 从用户登录的 X (`@MrMervian`) 与即刻补充共 40 位高信号信源，全站结构升级为顶部三板块（博主画廊 / 高价值情报 / 主题清单）。

## 最近验证

- `2026-12-22 10:28` `npm run test` 15/15 通过；`npm run sync:rss` 实测拉通 13/16 条免费官方 RSS，实时入库 57 条纯标题近期动态索引并自动更新 8 位信源 `lastActiveAt`；`npm run build` 校验 238 位信源 + 57 条近期动态通过。
- `2026-12-22 00:07` `npm run test` 14/14 通过，`npm run build` 校验 238 位信源通过；内置浏览器浅色与暗夜双主题验收首页策展人外链、紧凑页脚与居中撤稿弹窗无报错。
- `2026-12-21 23:34` `npm run build` 通过；内置浏览器双主题验收 OpenAI 抽屉官方 GitHub Logo 与「稳定更新」天青蓝胶囊对比度清晰。
