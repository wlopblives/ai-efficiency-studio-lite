(function (global) {
  "use strict";

  global.LITE_PRESETS = {
    report: {
      ops: {
        id: "ops",
        label: "销售 / 运营增长复盘",
        title: "2026 年度增长运营述职报告",
        subtitle: "从流量冷启动到自动化留存闭环 · 核心业务复盘",
        presenter: "增长运营部 · 项目负责人",
        date: "2026 年 12 月",
        kpis: [
          { label: "年度营收达成", value: "1,280", unit: "万元", delta: "+38% YoY", score: 92 },
          { label: "核心转化率", value: "4.8", unit: "%", delta: "+1.4pt", score: 78 },
          { label: "自动化流程覆盖", value: "95", unit: "%", delta: "提效 3.2x", score: 95 },
          { label: "季度续费留存", value: "86.5", unit: "%", delta: "+9.1%", score: 86 }
        ],
        highlights: [
          "重构多渠道内容获客漏斗，单月自然咨询量提升 140%，获客成本下降 28%。",
          "上线标准化数字工具交付流，将人工重复整理耗时从 2 小时压缩至 5 分钟。",
          "完成 4 个重点季度节点大促与复盘体系沉淀，形成可跨团队复制的执行手册。"
        ]
      },
      product: {
        id: "product",
        label: "产品 / 技术研发述职",
        title: "2026 年度产品与工程效能汇报",
        subtitle: "高可用架构升级与轻量化工具矩阵交付总结",
        presenter: "效率工具研发组 · 产品技术负责人",
        date: "2026 年 12 月",
        kpis: [
          { label: "核心版本按期交付", value: "24", unit: "个", delta: "准点率 96%", score: 96 },
          { label: "系统可用性 SLA", value: "99.95", unit: "%", delta: "0 重大故障", score: 99 },
          { label: "平均构建耗时", value: "1.8", unit: "分钟", delta: "-62% 优化", score: 88 },
          { label: "内部工具满意度", value: "4.9", unit: "/ 5.0", delta: "团队全覆盖", score: 94 }
        ],
        highlights: [
          "推进零依赖离线工具链落地，实现断网环境下秒级打开、即时导出可用交付物。",
          "建立自动化质检与回归验证脚本，上线前拦截率提升至 98%，返工率降低 45%。",
          "联合业务方完成 6 场实战工作坊，推动核心项目周报与大屏展示全面可视化。"
        ]
      }
    },
    screen: {
      maxRosterCount: 12,
      sampleNames: [
        "林星河",
        "陈若愚",
        "苏清晏",
        "周子墨",
        "唐知微",
        "顾景行",
        "沈念安",
        "许明朗",
        "宋予怀",
        "陆云舒",
        "江亦辰",
        "叶南栀"
      ],
      defaultGroups: [
        { id: "g1", name: "第一组 · 破浪队", score: 12 },
        { id: "g2", name: "第二组 · 星火队", score: 15 },
        { id: "g3", name: "第三组 · 追光队", score: 9 }
      ],
      timerPresets: [30, 60]
    }
  };
})(window);
