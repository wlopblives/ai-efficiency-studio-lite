(function () {
  "use strict";

  var STORAGE_KEY = "ai_efficiency_lite_state_v1";

  var FALLBACK_CONFIG = {
    brandName: "AI效率工坊",
    products: {
      report: {
        title: "2026 年终述职 & 复盘可视化网页生成器",
        priceCny: 9.9,
        skillpayUrl: "https://skillpay.alipay.com/user/product?merchantId=2088432680567409&productId=P0806000217845353",
        skillId: "P0806000217845353",
        status: "selling"
      },
      screen: {
        title: "年会 / 元旦晚会 & 互动课堂大屏 HTML 生成器",
        priceCny: 9.9,
        skillpayUrl: "https://skillpay.alipay.com/user/product?merchantId=2088432680567409&productId=P0806000217850055",
        skillId: "P0806000217850055",
        status: "selling"
      }
    },
    bilibiliUrl: "https://space.bilibili.com/98444421",
    githubRepoUrl: "https://github.com/wlopblives/ai-efficiency-studio-lite"
  };

  var PRESETS = window.LITE_PRESETS || {};
  var MAX_ROSTER = (PRESETS.screen && PRESETS.screen.maxRosterCount) || 12;

  var appConfig = cloneJson(FALLBACK_CONFIG);
  var audioCtx = null;

  var state = {
    activeTab: "report",
    reportPresetId: "ops",
    report: cloneJson((PRESETS.report && PRESETS.report.ops) || getEmergencyReport()),
    screen: {
      roster: ((PRESETS.screen && PRESETS.screen.sampleNames) || []).slice(0, MAX_ROSTER),
      drawn: [],
      isRolling: false,
      rollTimer: null,
      groups: cloneJson((PRESETS.screen && PRESETS.screen.defaultGroups) || []),
      timerDuration: 30,
      timerRemaining: 30,
      timerRunning: false,
      timerInterval: null,
      muted: false
    }
  };

  function getEmergencyReport() {
    return {
      id: "ops",
      title: "2026 年度工作述职与核心复盘",
      subtitle: "重点项目交付与效率闭环总结",
      presenter: "业务团队 · 负责人",
      date: "2026 年 12 月",
      kpis: [
        { label: "年度目标达成", value: "118", unit: "%", delta: "+18%", score: 92 },
        { label: "核心项目交付", value: "16", unit: "项", delta: "准点率 95%", score: 90 },
        { label: "流程自动化率", value: "92", unit: "%", delta: "提效 3x", score: 88 },
        { label: "客户满意度", value: "4.9", unit: "/ 5", delta: "+0.3", score: 96 }
      ],
      highlights: [
        "完成年度核心业务指标超额达成。",
        "沉淀零依赖标准化工具流，显著缩短汇报准备耗时。",
        "形成可复制的季度复盘与目标拆解机制。"
      ]
    };
  }

  function cloneJson(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeScriptClose(str) {
    return String(str == null ? "" : str).replace(/<\/script/gi, "<\\/script");
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (_err) {
      // Ignore storage quota or private mode restrictions
    }
  }

  function persistState() {
    var payload = {
      activeTab: state.activeTab,
      reportPresetId: state.reportPresetId,
      report: state.report,
      muted: state.screen.muted
    };
    safeStorageSet(STORAGE_KEY, JSON.stringify(payload));
  }

  function restoreState() {
    var raw = safeStorageGet(STORAGE_KEY);
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (saved && (saved.activeTab === "report" || saved.activeTab === "screen")) {
        state.activeTab = saved.activeTab;
      }
      if (saved && saved.reportPresetId && PRESETS.report && PRESETS.report[saved.reportPresetId]) {
        state.reportPresetId = saved.reportPresetId;
      }
      if (saved && saved.report && Array.isArray(saved.report.kpis) && saved.report.kpis.length > 0) {
        state.report = saved.report;
      }
      if (saved && typeof saved.muted === "boolean") {
        state.screen.muted = saved.muted;
      }
    } catch (_err) {
      // Ignore corrupted local state
    }
  }

  function mergeConfig(remote) {
    if (!remote || typeof remote !== "object") return cloneJson(FALLBACK_CONFIG);
    var merged = cloneJson(FALLBACK_CONFIG);
    if (typeof remote.brandName === "string" && remote.brandName.trim()) {
      merged.brandName = remote.brandName.trim();
    }
    if (remote.products && typeof remote.products === "object") {
      ["report", "screen"].forEach(function (key) {
        var src = remote.products[key];
        if (src && typeof src === "object") {
          if (typeof src.title === "string" && src.title.trim()) merged.products[key].title = src.title.trim();
          if (typeof src.priceCny === "number" && !Number.isNaN(src.priceCny)) merged.products[key].priceCny = src.priceCny;
          if (typeof src.skillpayUrl === "string" && src.skillpayUrl.trim()) merged.products[key].skillpayUrl = src.skillpayUrl.trim();
          if (typeof src.skillId === "string" && src.skillId.trim()) merged.products[key].skillId = src.skillId.trim();
          if (typeof src.status === "string" && src.status.trim()) merged.products[key].status = src.status.trim();
        }
      });
    }
    if (typeof remote.bilibiliUrl === "string") merged.bilibiliUrl = remote.bilibiliUrl.trim();
    if (typeof remote.githubRepoUrl === "string") merged.githubRepoUrl = remote.githubRepoUrl.trim();
    return merged;
  }

  function loadConfig() {
    if (window.location && window.location.protocol === "file:") {
      appConfig = cloneJson(FALLBACK_CONFIG);
      applyConfig(appConfig);
      return;
    }
    try {
      fetch("./config.json", { cache: "no-store" })
        .then(function (resp) {
          if (!resp.ok) throw new Error("config HTTP " + resp.status);
          return resp.json();
        })
        .then(function (json) {
          appConfig = mergeConfig(json);
          applyConfig(appConfig);
        })
        .catch(function () {
          appConfig = cloneJson(FALLBACK_CONFIG);
          applyConfig(appConfig);
        });
    } catch (_err) {
      appConfig = cloneJson(FALLBACK_CONFIG);
      applyConfig(appConfig);
    }
  }

  function formatStatusLabel(status, skillId) {
    var s = String(status || "").toLowerCase();
    if (s === "live" || s === "launched" || s === "active" || s === "selling") {
      return { text: "销售中 · 自动发货", isLive: true };
    }
    if (skillId && skillId !== "PENDING") {
      return { text: "已上架 · ID " + skillId, isLive: true };
    }
    return { text: "即将上架 · ¥9.90 买断", isLive: false };
  }

  function applyConfig(cfg) {
    var brandEl = document.getElementById("brandName");
    var footerBrandEl = document.getElementById("footerBrand");
    if (brandEl) brandEl.textContent = cfg.brandName;
    if (footerBrandEl) footerBrandEl.textContent = cfg.brandName;

    var rpt = cfg.products.report;
    var scr = cfg.products.screen;

    var rptTitle = document.getElementById("reportProTitle");
    var rptPrice = document.getElementById("reportPrice");
    var rptPill = document.getElementById("reportStatusPill");
    if (rptTitle) rptTitle.textContent = rpt.title;
    if (rptPrice) rptPrice.textContent = Number(rpt.priceCny).toFixed(2);
    if (rptPill) {
      var rSt = formatStatusLabel(rpt.status, rpt.skillId);
      rptPill.textContent = rSt.text;
      rptPill.classList.toggle("live", rSt.isLive);
    }

    var scrTitle = document.getElementById("screenProTitle");
    var scrPrice = document.getElementById("screenPrice");
    var scrPill = document.getElementById("screenStatusPill");
    if (scrTitle) scrTitle.textContent = scr.title;
    if (scrPrice) scrPrice.textContent = Number(scr.priceCny).toFixed(2);
    if (scrPill) {
      var sSt = formatStatusLabel(scr.status, scr.skillId);
      scrPill.textContent = sSt.text;
      scrPill.classList.toggle("live", sSt.isLive);
    }

    var topRepo = document.getElementById("topRepoLink");
    var footRepo = document.getElementById("footerGithub");
    var footBili = document.getElementById("footerBilibili");
    if (cfg.githubRepoUrl) {
      if (topRepo) {
        topRepo.href = cfg.githubRepoUrl;
        topRepo.target = "_blank";
        topRepo.rel = "noopener noreferrer";
        topRepo.hidden = false;
      }
      if (footRepo) {
        footRepo.href = cfg.githubRepoUrl;
        footRepo.hidden = false;
      }
    }
    if (cfg.bilibiliUrl && footBili) {
      footBili.href = cfg.bilibiliUrl;
      footBili.hidden = false;
    }
  }

  /* Tabs */
  function switchTab(tabId) {
    state.activeTab = tabId === "screen" ? "screen" : "report";
    var btnR = document.getElementById("tabBtnReport");
    var btnS = document.getElementById("tabBtnScreen");
    var panR = document.getElementById("panelReport");
    var panS = document.getElementById("panelScreen");

    var isReport = state.activeTab === "report";
    if (btnR) {
      btnR.classList.toggle("active", isReport);
      btnR.setAttribute("aria-selected", String(isReport));
    }
    if (btnS) {
      btnS.classList.toggle("active", !isReport);
      btnS.setAttribute("aria-selected", String(!isReport));
    }
    if (panR) {
      panR.classList.toggle("active", isReport);
      panR.hidden = !isReport;
    }
    if (panS) {
      panS.classList.toggle("active", !isReport);
      panS.hidden = isReport;
    }
    persistState();
  }

  /* Tab 1: Report Lite Editor + Live Preview + Export */
  function syncReportInputsFromState() {
    var r = state.report;
    var titleEl = document.getElementById("rptTitle");
    var presEl = document.getElementById("rptPresenter");
    var subEl = document.getElementById("rptSubtitle");
    var dateEl = document.getElementById("rptDate");
    if (titleEl) titleEl.value = r.title || "";
    if (presEl) presEl.value = r.presenter || "";
    if (subEl) subEl.value = r.subtitle || "";
    if (dateEl) dateEl.value = r.date || "";

    document.querySelectorAll("[data-report-preset]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-report-preset") === state.reportPresetId);
    });

    var kpiList = document.getElementById("kpiEditorList");
    if (kpiList) {
      kpiList.innerHTML = "";
      (r.kpis || []).slice(0, 4).forEach(function (kpi, idx) {
        var row = document.createElement("div");
        row.className = "kpi-row";
        row.innerHTML =
          '<input type="text" maxlength="24" data-kpi-idx="' + idx + '" data-kpi-field="label" placeholder="指标名" value="' + escapeHtml(kpi.label) + '">' +
          '<input type="text" maxlength="16" data-kpi-idx="' + idx + '" data-kpi-field="value" placeholder="数值" value="' + escapeHtml(kpi.value) + '">' +
          '<input type="text" maxlength="10" data-kpi-idx="' + idx + '" data-kpi-field="unit" placeholder="单位" value="' + escapeHtml(kpi.unit) + '">' +
          '<input type="text" maxlength="18" data-kpi-idx="' + idx + '" data-kpi-field="delta" placeholder="同比/亮点" value="' + escapeHtml(kpi.delta) + '">';
        kpiList.appendChild(row);
      });
    }

    [0, 1, 2].forEach(function (i) {
      var hl = document.getElementById("hl" + i);
      if (hl) hl.value = (r.highlights && r.highlights[i]) || "";
    });
  }

  function parseNumericScore(valStr, fallbackScore) {
    var num = parseFloat(String(valStr || "").replace(/,/g, ""));
    if (Number.isNaN(num) || num <= 0) return fallbackScore || 65;
    if (num <= 5) return Math.min(100, Math.round((num / 5) * 100));
    if (num <= 100) return Math.max(18, Math.min(100, Math.round(num)));
    return Math.max(30, Math.min(100, Math.round(60 + (Math.log10(num) * 10))));
  }

  function buildChartSvg(kpis) {
    var items = (kpis || []).slice(0, 4);
    var width = 460;
    var height = 160;
    var padLeft = 18;
    var gap = 22;
    var barW = 80;
    var baseLine = 124;
    var maxBarH = 92;

    var bars = items.map(function (item, idx) {
      var score = typeof item.score === "number"
        ? item.score
        : parseNumericScore(item.value, 72 + idx * 5);
      score = Math.max(12, Math.min(100, score));
      var h = Math.round((score / 100) * maxBarH);
      var x = padLeft + idx * (barW + gap);
      var y = baseLine - h;
      var fill = idx % 2 === 0 ? "#22d3ee" : "#f59e0b";
      var label = escapeHtml((item.label || "指标" + (idx + 1)).slice(0, 7));
      var valTxt = escapeHtml((item.value || "-") + (item.unit || ""));
      return (
        '<g>' +
        '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="8" fill="' + fill + '" fill-opacity="0.88"></rect>' +
        '<text x="' + (x + barW / 2) + '" y="' + (y - 6) + '" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' + valTxt + "</text>" +
        '<text x="' + (x + barW / 2) + '" y="' + (baseLine + 18) + '" text-anchor="middle" fill="#94a3b8" font-size="11">' + label + "</text>" +
        "</g>"
      );
    }).join("");

    return (
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="核心指标达成概览图">' +
      '<line x1="12" y1="' + baseLine + '" x2="' + (width - 12) + '" y2="' + baseLine + '" stroke="rgba(148,163,184,0.28)" stroke-width="1"></line>' +
      bars +
      "</svg>"
    );
  }

  function renderReportPreview() {
    var r = state.report;
    var prevTitle = document.getElementById("prevTitle");
    var prevSub = document.getElementById("prevSubtitle");
    var prevPres = document.getElementById("prevPresenter");
    var prevDate = document.getElementById("prevDate");
    var prevKpis = document.getElementById("prevKpis");
    var prevChart = document.getElementById("prevChartWrap");
    var prevHl = document.getElementById("prevHighlights");

    if (prevTitle) prevTitle.textContent = r.title || "未命名述职报告";
    if (prevSub) prevSub.textContent = r.subtitle || "";
    if (prevPres) prevPres.textContent = r.presenter || "汇报人";
    if (prevDate) prevDate.textContent = r.date || "";

    if (prevKpis) {
      prevKpis.innerHTML = (r.kpis || []).slice(0, 4).map(function (k) {
        return (
          '<div class="prev-kpi">' +
          '<div class="prev-kpi-label">' + escapeHtml(k.label || "指标") + "</div>" +
          '<div class="prev-kpi-val">' + escapeHtml(k.value || "0") + "<small>" + escapeHtml(k.unit || "") + "</small></div>" +
          '<span class="prev-kpi-delta">' + escapeHtml(k.delta || "稳定推进") + "</span>" +
          "</div>"
        );
      }).join("");
    }

    if (prevChart) {
      prevChart.innerHTML = buildChartSvg(r.kpis);
    }

    if (prevHl) {
      var list = (r.highlights || []).filter(function (item) {
        return String(item || "").trim().length > 0;
      });
      if (list.length === 0) list = ["请填写年度亮点成果。"];
      prevHl.innerHTML = list.map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      }).join("");
    }
  }

  function buildExportedReportHtml() {
    var r = state.report;
    var kpiCards = (r.kpis || []).slice(0, 4).map(function (k) {
      return (
        '<div class="kpi">' +
        '<div class="kpi-l">' + escapeHtml(k.label) + "</div>" +
        '<div class="kpi-v">' + escapeHtml(k.value) + "<small>" + escapeHtml(k.unit) + "</small></div>" +
        '<span class="kpi-d">' + escapeHtml(k.delta) + "</span>" +
        "</div>"
      );
    }).join("");

    var hlItems = (r.highlights || []).filter(function (x) {
      return String(x || "").trim();
    }).map(function (x) {
      return "<li>" + escapeHtml(x) + "</li>";
    }).join("");

    var chartSvg = buildChartSvg(r.kpis);
    var safeTitle = escapeHtml(r.title || "年终述职报告");
    var safeBrand = escapeHtml(appConfig.brandName || "AI效率工坊");
    var reportJson = escapeScriptClose(JSON.stringify(r));

    var html = [
      "<!DOCTYPE html>",
      '<html lang="zh-CN">',
      "<head>",
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      "<title>" + safeTitle + " · 体验版导出</title>",
      '<link rel="icon" href="data:,">',
      "<style>",
      "body{margin:0;background:#080d18;color:#f8fafc;font-family:'PingFang SC','Microsoft YaHei',system-ui,sans-serif;line-height:1.6;}",
      ".wm-bar{background:rgba(245,158,11,.15);border-bottom:1px solid rgba(245,158,11,.4);color:#fde68a;padding:10px 16px;text-align:center;font-size:13px;font-weight:700;}",
      ".wrap{max-width:960px;margin:28px auto;padding:0 18px 40px;}",
      ".card{position:relative;background:#0f172a;border:1px solid rgba(148,163,184,.2);border-radius:18px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.45);overflow:hidden;}",
      ".wm-corner{position:absolute;top:18px;right:20px;font-size:12px;color:rgba(252,211,77,.7);border:1px dashed rgba(252,211,77,.4);padding:3px 10px;border-radius:999px;}",
      ".meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;font-size:13px;color:#94a3b8;}",
      ".badge{background:rgba(34,211,238,.15);color:#67e8f9;padding:3px 10px;border-radius:6px;font-weight:600;}",
      "h1{margin:0 0 8px;font-size:28px;line-height:1.3;}",
      ".sub{margin:0 0 22px;color:#94a3b8;font-size:15px;}",
      ".kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:20px;}",
      ".kpi{background:#16213a;border:1px solid rgba(148,163,184,.16);border-radius:12px;padding:14px;}",
      ".kpi-l{font-size:12px;color:#94a3b8;}",
      ".kpi-v{font-size:26px;font-weight:800;margin:4px 0;}",
      ".kpi-v small{font-size:13px;color:#cbd5e1;margin-left:4px;}",
      ".kpi-d{display:inline-block;font-size:12px;padding:2px 8px;border-radius:999px;background:rgba(52,211,153,.14);color:#6ee7b7;}",
      ".box{background:rgba(22,33,58,.6);border:1px solid rgba(148,163,184,.16);border-radius:14px;padding:16px;margin-bottom:16px;}",
      ".box h2{margin:0 0 10px;font-size:15px;color:#fcd34d;}",
      "ul{margin:0;padding-left:20px;display:grid;gap:8px;color:#e2e8f0;}",
      ".foot{margin-top:20px;text-align:center;font-size:12px;color:#94a3b8;}",
      "@media print{.wm-bar{display:none;}}",
      "</style>",
      "</head>",
      "<body>",
      '<div class="wm-bar">体验版水印 · 由 ' + safeBrand + ' 开源体验版导出（完整买断版支持无水印独立交付、3套主题与演讲备注）</div>',
      '<main class="wrap">',
      '<article class="card">',
      '<div class="wm-corner">体验版水印 · LITE</div>',
      '<div class="meta"><span class="badge">' + escapeHtml(r.presenter || "汇报人") + "</span><span>" + escapeHtml(r.date || "") + "</span></div>",
      "<h1>" + safeTitle + "</h1>",
      '<p class="sub">' + escapeHtml(r.subtitle || "") + "</p>",
      '<section class="kpis">' + kpiCards + "</section>",
      '<section class="box"><h2>指标达成概览</h2>' + chartSvg + "</section>",
      '<section class="box"><h2>年度关键成果</h2><ul>' + hlItems + "</ul></section>",
      "</article>",
      '<p class="foot">' + safeBrand + " · 体验版导出水印 · 本文件支持离线浏览器直接打开</p>",
      "</main>",
      "<script>",
      "window.__LITE_EXPORT_DATA__ = " + reportJson + ";",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");

    return html;
  }

  function exportReportHtml() {
    var html = buildExportedReportHtml();
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "year-end-report-lite-watermarked.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);

    var toast = document.getElementById("exportToast");
    if (toast) {
      toast.textContent = "已导出带体验版水印的独立 HTML 网页";
      setTimeout(function () {
        toast.textContent = "";
      }, 3200);
    }
  }

  function bindReportEvents() {
    document.querySelectorAll("[data-report-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pid = btn.getAttribute("data-report-preset");
        if (PRESETS.report && PRESETS.report[pid]) {
          state.reportPresetId = pid;
          state.report = cloneJson(PRESETS.report[pid]);
          syncReportInputsFromState();
          renderReportPreview();
          persistState();
        }
      });
    });

    [
      ["rptTitle", "title"],
      ["rptPresenter", "presenter"],
      ["rptSubtitle", "subtitle"],
      ["rptDate", "date"]
    ].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el) {
        el.addEventListener("input", function () {
          state.report[pair[1]] = el.value;
          renderReportPreview();
          persistState();
        });
      }
    });

    var kpiList = document.getElementById("kpiEditorList");
    if (kpiList) {
      kpiList.addEventListener("input", function (ev) {
        var target = ev.target;
        if (!target || !target.hasAttribute("data-kpi-idx")) return;
        var idx = parseInt(target.getAttribute("data-kpi-idx"), 10);
        var field = target.getAttribute("data-kpi-field");
        if (state.report.kpis[idx] && field) {
          state.report.kpis[idx][field] = target.value;
          if (field === "value") {
            state.report.kpis[idx].score = parseNumericScore(target.value, 75);
          }
          renderReportPreview();
          persistState();
        }
      });
    }

    [0, 1, 2].forEach(function (i) {
      var hl = document.getElementById("hl" + i);
      if (hl) {
        hl.addEventListener("input", function () {
          state.report.highlights[i] = hl.value;
          renderReportPreview();
          persistState();
        });
      }
    });

    var btnExport = document.getElementById("btnExportReport");
    if (btnExport) {
      btnExport.addEventListener("click", exportReportHtml);
    }

    var btnReset = document.getElementById("btnResetReport");
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        var pid = state.reportPresetId || "ops";
        if (PRESETS.report && PRESETS.report[pid]) {
          state.report = cloneJson(PRESETS.report[pid]);
          syncReportInputsFromState();
          renderReportPreview();
          persistState();
        }
      });
    }
  }

  /* Tab 2: Screen Lite (Lucky Draw + Scoreboard + Timer) */
  function playChime() {
    if (state.screen.muted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      var now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach(function (freq, idx) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.08, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.26);
      });
    } catch (_err) {
      // Audio unavailable; ignore safely
    }
  }

  function renderDrawPool() {
    var poolEl = document.getElementById("rosterPool");
    var capBadge = document.getElementById("rosterCapBadge");
    var winnersEl = document.getElementById("winnersList");
    var rosterInput = document.getElementById("rosterInput");

    if (capBadge) {
      capBadge.textContent = state.screen.roster.length + " / " + MAX_ROSTER + " 体验名单";
    }
    if (rosterInput && !rosterInput.value.trim()) {
      rosterInput.value = state.screen.roster.join("，");
    }
    if (poolEl) {
      poolEl.innerHTML = state.screen.roster.map(function (name) {
        var isDrawn = state.screen.drawn.indexOf(name) !== -1;
        return '<span class="roster-chip' + (isDrawn ? " drawn" : "") + '">' + escapeHtml(name) + "</span>";
      }).join("");
    }
    if (winnersEl) {
      winnersEl.textContent = state.screen.drawn.length
        ? state.screen.drawn.join(" · ")
        : "暂无";
    }
  }

  function stopRolling(pickWinner) {
    if (state.screen.rollTimer) {
      clearInterval(state.screen.rollTimer);
      state.screen.rollTimer = null;
    }
    state.screen.isRolling = false;
    var btn = document.getElementById("btnToggleDraw");
    var label = document.getElementById("drawStatusLabel");
    var spotlight = document.getElementById("drawSpotlight");

    var remaining = state.screen.roster.filter(function (n) {
      return state.screen.drawn.indexOf(n) === -1;
    });

    if (pickWinner && remaining.length > 0) {
      var winner = remaining[Math.floor(Math.random() * remaining.length)];
      state.screen.drawn.push(winner);
      if (spotlight) spotlight.textContent = winner;
      if (label) label.textContent = "恭喜中奖 · 已自动移出待抽池";
      playChime();
    } else if (remaining.length === 0) {
      if (label) label.textContent = "全部体验名单已抽完 · 请点击重置名单";
    }

    if (btn) btn.textContent = "开始抽奖";
    renderDrawPool();
  }

  function toggleDraw() {
    var label = document.getElementById("drawStatusLabel");
    var spotlight = document.getElementById("drawSpotlight");
    var btn = document.getElementById("btnToggleDraw");

    if (state.screen.isRolling) {
      stopRolling(true);
      return;
    }

    var remaining = state.screen.roster.filter(function (n) {
      return state.screen.drawn.indexOf(n) === -1;
    });
    if (remaining.length === 0) {
      if (label) label.textContent = "所有 12 位示例人员均已抽中，请重置名单后再试";
      return;
    }

    if (audioCtx && audioCtx.state === "suspended") {
      try { audioCtx.resume(); } catch (_e) {}
    }

    state.screen.isRolling = true;
    if (btn) btn.textContent = "停！锁定中奖者";
    if (label) label.textContent = "正在高速随机滚动...";
    state.screen.rollTimer = setInterval(function () {
      var rName = remaining[Math.floor(Math.random() * remaining.length)];
      if (spotlight) spotlight.textContent = rName;
    }, 65);
  }

  function applyCustomRoster() {
    var input = document.getElementById("rosterInput");
    if (!input) return;
    stopRolling(false);
    var parts = input.value
      .split(/[\n,，、;\s]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    var unique = [];
    parts.forEach(function (name) {
      if (unique.indexOf(name) === -1) unique.push(name);
    });
    if (unique.length === 0) {
      unique = ((PRESETS.screen && PRESETS.screen.sampleNames) || []).slice(0, MAX_ROSTER);
    }
    state.screen.roster = unique.slice(0, MAX_ROSTER);
    state.screen.drawn = [];
    input.value = state.screen.roster.join("，");
    var spotlight = document.getElementById("drawSpotlight");
    var label = document.getElementById("drawStatusLabel");
    if (spotlight) spotlight.textContent = "等待抽奖";
    if (label) {
      label.textContent = unique.length > MAX_ROSTER
        ? "已自动截取前 12 人（完整版不限人数）"
        : "名单已更新 · 点击开始抽奖";
    }
    renderDrawPool();
  }

  function renderScoreboard() {
    var container = document.getElementById("scoreboardList");
    if (!container) return;
    container.innerHTML = state.screen.groups.map(function (g, idx) {
      return (
        '<div class="score-row">' +
        '<span class="score-name">' + escapeHtml(g.name) + "</span>" +
        '<div class="score-ctrl">' +
        '<button type="button" class="mini-btn" data-score-idx="' + idx + '" data-score-delta="-1" aria-label="减1分">-1</button>' +
        '<span class="score-val">' + g.score + "</span>" +
        '<button type="button" class="mini-btn" data-score-idx="' + idx + '" data-score-delta="1" aria-label="加1分">+1</button>' +
        "</div>" +
        "</div>"
      );
    }).join("");
  }

  function formatSeconds(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function renderTimer() {
    var disp = document.getElementById("timerDisplay");
    var fill = document.getElementById("timerBarFill");
    var toggle = document.getElementById("btnTimerToggle");
    if (disp) disp.textContent = formatSeconds(state.screen.timerRemaining);
    if (fill) {
      var pct = state.screen.timerDuration > 0
        ? Math.round((state.screen.timerRemaining / state.screen.timerDuration) * 100)
        : 0;
      fill.style.width = pct + "%";
    }
    if (toggle) {
      toggle.textContent = state.screen.timerRunning ? "暂停计时" : "开始计时";
    }
    document.querySelectorAll("[data-timer-sec]").forEach(function (btn) {
      var sec = parseInt(btn.getAttribute("data-timer-sec"), 10);
      btn.classList.toggle("active", sec === state.screen.timerDuration);
    });
  }

  function stopTimer() {
    if (state.screen.timerInterval) {
      clearInterval(state.screen.timerInterval);
      state.screen.timerInterval = null;
    }
    state.screen.timerRunning = false;
    renderTimer();
  }

  function toggleTimer() {
    if (state.screen.timerRunning) {
      stopTimer();
      return;
    }
    if (state.screen.timerRemaining <= 0) {
      state.screen.timerRemaining = state.screen.timerDuration;
    }
    if (audioCtx && audioCtx.state === "suspended") {
      try { audioCtx.resume(); } catch (_e) {}
    }
    state.screen.timerRunning = true;
    renderTimer();
    state.screen.timerInterval = setInterval(function () {
      if (state.screen.timerRemaining > 0) {
        state.screen.timerRemaining -= 1;
        renderTimer();
      }
      if (state.screen.timerRemaining <= 0) {
        stopTimer();
        playChime();
      }
    }, 1000);
  }

  function renderMuteBtn() {
    var btn = document.getElementById("btnToggleMute");
    if (!btn) return;
    btn.textContent = state.screen.muted ? "🔇 提示音：关" : "🔔 提示音：开";
    btn.setAttribute("aria-pressed", String(state.screen.muted));
  }

  function bindScreenEvents() {
    var btnDraw = document.getElementById("btnToggleDraw");
    if (btnDraw) btnDraw.addEventListener("click", toggleDraw);

    var btnResetDraw = document.getElementById("btnResetDraw");
    if (btnResetDraw) {
      btnResetDraw.addEventListener("click", function () {
        stopRolling(false);
        state.screen.drawn = [];
        var spotlight = document.getElementById("drawSpotlight");
        var label = document.getElementById("drawStatusLabel");
        if (spotlight) spotlight.textContent = "等待抽奖";
        if (label) label.textContent = "名单已重置 · 准备就绪";
        renderDrawPool();
      });
    }

    var btnApplyRoster = document.getElementById("btnApplyRoster");
    if (btnApplyRoster) btnApplyRoster.addEventListener("click", applyCustomRoster);

    var board = document.getElementById("scoreboardList");
    if (board) {
      board.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-score-idx]");
        if (!btn) return;
        var idx = parseInt(btn.getAttribute("data-score-idx"), 10);
        var delta = parseInt(btn.getAttribute("data-score-delta"), 10);
        if (state.screen.groups[idx]) {
          state.screen.groups[idx].score = Math.max(0, state.screen.groups[idx].score + delta);
          renderScoreboard();
        }
      });
    }

    var btnResetScores = document.getElementById("btnResetScores");
    if (btnResetScores) {
      btnResetScores.addEventListener("click", function () {
        state.screen.groups.forEach(function (g) { g.score = 0; });
        renderScoreboard();
      });
    }

    document.querySelectorAll("[data-timer-sec]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopTimer();
        var sec = parseInt(btn.getAttribute("data-timer-sec"), 10) || 30;
        state.screen.timerDuration = sec;
        state.screen.timerRemaining = sec;
        renderTimer();
      });
    });

    var btnTimerToggle = document.getElementById("btnTimerToggle");
    if (btnTimerToggle) btnTimerToggle.addEventListener("click", toggleTimer);

    var btnTimerReset = document.getElementById("btnTimerReset");
    if (btnTimerReset) {
      btnTimerReset.addEventListener("click", function () {
        stopTimer();
        state.screen.timerRemaining = state.screen.timerDuration;
        renderTimer();
      });
    }

    var btnMute = document.getElementById("btnToggleMute");
    if (btnMute) {
      btnMute.addEventListener("click", function () {
        state.screen.muted = !state.screen.muted;
        renderMuteBtn();
        persistState();
        if (!state.screen.muted) playChime();
      });
    }
  }

  /* Modal & Global Navigation */
  function openProductModal(key) {
    var modal = document.getElementById("skillpayModal");
    var prod = appConfig.products[key] || appConfig.products.report;
    if (!modal || !prod) return;

    var titleEl = document.getElementById("modalTitle");
    var descEl = document.getElementById("modalDesc");
    var priceEl = document.getElementById("modalPrice");
    var idEl = document.getElementById("modalSkillId");
    var stEl = document.getElementById("modalStatus");
    var linkEl = document.getElementById("modalCheckoutLink");

    var stInfo = formatStatusLabel(prod.status, prod.skillId);
    if (titleEl) titleEl.textContent = prod.title;
    if (descEl) {
      descEl.textContent = key === "screen"
        ? "包含年会/元旦晚会与互动课堂双模式大屏离线工作室、不限人数导入、答题舞台与 Python CLI 自动生成脚本。"
        : "包含年终述职与个人复盘双模式离线工作室、3套高管主题、智能乱序文本提取与 Python CLI 自动生成脚本。";
    }
    if (priceEl) priceEl.textContent = "¥" + Number(prod.priceCny).toFixed(2);
    if (idEl) idEl.textContent = prod.skillId || "PENDING";
    if (stEl) stEl.textContent = stInfo.text;
    if (linkEl) {
      linkEl.href = prod.skillpayUrl || "https://skillpay.alipay.com";
      linkEl.textContent = stInfo.isLive ? "立即前往 SkillPay 买断" : "前往 SkillPay 商店主页";
    }

    modal.hidden = false;
  }

  function closeModal() {
    var modal = document.getElementById("skillpayModal");
    if (modal) modal.hidden = true;
  }

  function bindGlobalEvents() {
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    document.querySelectorAll("[data-jump-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tab = btn.getAttribute("data-jump-tab");
        switchTab(tab);
        var target = document.getElementById("studioSection");
        if (target && target.scrollIntoView) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    document.querySelectorAll("[data-open-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openProductModal(btn.getAttribute("data-open-modal"));
      });
    });

    var btnClose = document.getElementById("btnCloseModal");
    var btnCancel = document.getElementById("btnCancelModal");
    var backdrop = document.getElementById("skillpayModal");
    if (btnClose) btnClose.addEventListener("click", closeModal);
    if (btnCancel) btnCancel.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", function (ev) {
        if (ev.target === backdrop) closeModal();
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeModal();
    });
  }

  function init() {
    restoreState();
    loadConfig();
    bindGlobalEvents();
    bindReportEvents();
    bindScreenEvents();
    syncReportInputsFromState();
    renderReportPreview();
    renderDrawPool();
    renderScoreboard();
    renderTimer();
    renderMuteBtn();
    switchTab(state.activeTab);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
