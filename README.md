# AI效率工坊 · 年终述职网页 & 年会互动大屏（开源在线体验版）

> **30 秒把流水账变成高颜值交互式年终述职网页 / 把名单题库变成断网也能投屏的元旦年会大屏（支持 AI Skill + 零代码双击离线版）**

* **Online Preview (GitHub Pages)**: https://wlopblives.github.io/ai-efficiency-studio-lite/
* **Offline Usage**: 下载本仓库后直接双击 `index.html` 即可在浏览器离线运行，**零外部 CDN、零构建工具、零联网依赖**（本地 `file:` 协议已内置兜底配置）。

---

## ✨ 开源体验版包含什么？（Lite Preview）

1. **📊 年终述职网页版（体验版）**
   - 内置 2 套典型场景预设（销售/运营增长复盘、产品/技术研发述职）
   - 支持快速编辑主副标题、汇报人、最多 4 项核心 KPI 与 3 条年度亮点
   - 实时渲染高管仪表盘与 SVG 指标图，支持**一键导出带「体验版水印」的独立 HTML 网页**
2. **🎉 晚会 & 互动课堂大屏（体验版）**
   - **互动抽奖台**：体验版内置 12 位示例名单（支持自定义前 12 人、自动去重与中奖记录）
   - **小组积分 PK 榜**：支持多组 `+1 / -1` 实时计分与一键清零
   - **课堂 / 抢答倒计时**：支持 `30 秒 / 60 秒` 快速切换与离线提示音开关

---

## 🚀 升级完整买断版（¥9.90 / 套 · 支付宝 SkillPay 自动发货）

如果你需要无水印交付、AI Agent 命令行批量生成以及完整离线工作室，可通过 `config.json` 中配置的 **支付宝 SkillPay** 链接一键买断解锁：

| 功能维度 | 开源体验版 (Lite · ¥0) | SkillPay 完整买断版 (Pro · ¥9.90) |
|---|---|---|
| 交付形态 | 在线网页体验 | **AI Agent Skill (`SKILL.md`) + Python 3.12 标准库 CLI + 离线 Studio** |
| 年终述职网页 | 2 套预设 · 4 KPI · 水印导出 | **3 套高管主题 + 智能乱序文本提取 + 时间轴 + 演讲备注 + A4 PDF 打印 + 无水印导出** |
| 年会 / 课堂大屏 | 12 人示例抽奖 + 基础计分/计时 | **不限人数 CSV 导入 + 互动答题舞台 + 随机点名器 + 3 套全屏皮肤 + 纯净投屏导出** |
| 隐私与离线 | 本地/Pages 静态运行 | **100% 本地离线生成，数据不上云** |

### 两款 Pro 工具包清单（已上架 · 销售中）
1. **`year-end-report-html`（¥9.90）**：2026 年终述职 & 复盘可视化网页生成器 — 商品 ID：`P0806000217845353` · [立即前往 SkillPay 买断](https://skillpay.alipay.com/user/product?merchantId=2088432680567409&productId=P0806000217845353)
2. **`party-class-screen-html`（¥9.90）**：年会 / 元旦晚会 & 互动课堂大屏 HTML 生成器 — 商品 ID：`P0806000217850055` · [立即前往 SkillPay 买断](https://skillpay.alipay.com/user/product?merchantId=2088432680567409&productId=P0806000217850055)

> 商品 ID 与最新直达链接同步维护于本仓库根目录的 [`config.json`](./config.json) 中。

---

## 🛠️ 本地运行与部署（Quick Start）

```bash
# 方式一：本地静态服务预览
python -m http.server 8080

# 方式二：零命令运行
# 直接用任意现代浏览器双击打开 index.html（本地 file: 协议已内置兜底配置，无需服务端）
```

---

## English Overview

**AI Efficiency Studio (Lite Open-Source Preview)** is a zero-dependency static web funnel featuring two interactive browser tools:
- **Year-End Executive Report Lite**: Edit KPIs & highlights with live SVG chart preview and export a watermarked standalone HTML report.
- **Party & Interactive Classroom Screen Lite**: Includes a 12-name capped Lucky Draw, live Group Scoreboard (`+1 / -1`), and a `30s / 60s` Web Audio timer.

Full Pro buyout bundles (`¥9.90` each via Alipay SkillPay, see `config.json`) unlock AI Agent Skills (`SKILL.md`), Python 3.12 stdlib CLI generators, unlimited rosters, quiz stages, 3 themes, and watermark-free offline studio exports.
