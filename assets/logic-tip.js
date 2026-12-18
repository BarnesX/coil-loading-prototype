/* ===================================================================
   原型逻辑说明 —— 内容配置与挂载
   用法：
     <link rel="stylesheet" href="assets/logic-tip.css">
     <script src="assets/logic-tip.js" defer></script>
     给模块标题元素加 data-logic="模块ID"
   内容面向开发，只写「数据来源 / 状态流转 / 业务规则与拦截」。
   =================================================================== */
(function () {
  'use strict';

  var LOGIC = {

    /* ==================== 钢卷上料 ==================== */
    'cl-plan': {
      title: '计划列表',
      tag: '钢卷上料',
      source: [
        '计划主数据来自 <b>计划录入</b> 页，按 <b>计划号</b> 关联同步。',
        '<b>铸管重量</b> = 计划录入页的「焊管重量」，为产出焊管重量。',
        '<b>计划重量</b> = 投入钢卷重量计划值，与铸管重量的差额为生产损耗。',
        '<b>剩余重量</b> = 计划重量 − 已上料重量，实时计算。'
      ],
      flow: [
        { nodes: ['待上料', '上料中', '已完成'], cur: 0 },
        { nodes: ['点击「筛选」', '置为待上料'], cur: 1 }
      ],
      rule: [
        '同一时刻仅允许存在 <b>一个</b> 当前待上料计划，切换计划会替换上下文。',
        '未选择计划时，上料与产出模块不可操作。',
        '剩余重量为负时标红加粗，提示已超投。'
      ]
    },

    'cl-material': {
      title: '上料材料',
      tag: '钢卷上料',
      source: [
        '<b>材料列表</b>：取自在库库存，仅展示状态为「在库」的钢卷。',
        '<b>已上料</b>：取自当前计划的上料记录，含上料时间、上料重量、剩余重量。',
        '两个 Tab 共用同一套筛选条件。'
      ],
      flow: [
        { nodes: ['在库', '已上料'], cur: 1, label: '确认上料' },
        { nodes: ['已上料', '在库'], cur: 1, label: '撤销上料' }
      ],
      rule: [
        '<b>拦截</b>：本次上料总重量 &gt; 计划剩余重量时，弹窗标红并禁用「确认上料」。',
        '上料重量 = 钢卷重量 − 填写的剩余重量，剩余重量默认为 0（整卷上料）。',
        '撤销上料会将材料移回材料列表，并 <b>回滚计划剩余重量</b>。',
        '撤销上料当前不做限制；若已产生铸管产出，业务上应禁止撤销。'
      ]
    },

    'cl-output': {
      title: '铸管产出',
      tag: '钢卷上料',
      source: [
        '记录数按 <b>计划支数</b> 生成，计划编制后即存在全部记录。',
        '管号规则：<code>GG + 计划号 + - + 两位序号</code>。',
        '单支重量由焊管规格实时推算，非落库字段。'
      ],
      flow: [
        { nodes: ['在制', '已产出'], cur: 1, label: '上料后' },
        { nodes: ['已产出', '在制'], cur: 1, label: '撤销上料后' }
      ],
      rule: [
        '已产出支数 = <code>floor(已上料重量 / 单支重量)</code>，上限为计划支数。',
        '已产出记录按序号从前往后排列，产出时间取上料操作时间。',
        '撤销上料后重算已产出支数，超出部分回退为「在制」。'
      ]
    },

    /* ==================== 计划录入 ==================== */
    'pe-plan': {
      title: '计划录入',
      tag: '计划录入',
      source: [
        '焊管计划主数据，是 <b>钢卷上料</b> 计划列表的数据来源。',
        '<b>焊管重量</b> 由规格自动计算，不可手工编辑。',
        '录入人、录入日期用于追溯与筛选。'
      ],
      flow: [
        { nodes: ['新增', '可修改 / 可删除'], cur: 1 },
        { nodes: ['生成计划信息', '下发至上料环节'], cur: 1 }
      ],
      rule: [
        '焊管重量 = <code>π × (直径 − 壁厚) × 壁厚 × 长度 × 7.85e-6 × 支数</code>。',
        '行复制、修改需 <b>单选</b>；删除、生成计划信息需 <b>至少选中一条</b>。',
        '结束支数默认等于支数，可手工覆盖。',
        '「是否其它入库」为是的计划，走非标准入库流程。'
      ]
    },

    /* ==================== 钢卷库存 · 纵剪 ==================== */
    'iv-stock': {
      title: '在库列表',
      tag: '钢卷库存',
      source: [
        '钢卷库存主数据，含钢卷号、板坯号、钢种、规格、炉次、订单等。',
        '钢卷号为唯一标识，纵剪后作为子卷号的前缀。'
      ],
      flow: [
        { nodes: ['解封', '已纵剪'], cur: 1, label: '纵剪执行' }
      ],
      rule: [
        '纵剪仅支持 <b>单选</b>，未勾选或多选时按钮置灰。',
        '子卷 <b>继承母卷全部属性</b>（钢种、厚度、区域、库位、订单号、NC 编码），仅宽度、重量、卷号、入库时间不同。',
        '子卷号规则：<code>母卷号 + - + 两位序号</code>，从 01 开始。',
        '重量分摊基数 = 母卷实际重量 − 损耗重量，按宽度比例分摊，末条做尾差修正。',
        '<b>拦截</b>：子卷数少于 2、宽度合计超出母卷宽度、损耗未填原因时禁止提交。'
      ]
    },

    'iv-slit': {
      title: '已纵剪列表',
      tag: '钢卷库存',
      source: [
        '纵剪执行后的母卷记录，含拆分时间、子卷数量、损耗重量与子卷明细。',
        '子卷明细通过行展开查看，含库存状态与 NC 上传状态。'
      ],
      flow: [
        { nodes: ['已纵剪', '解封'], cur: 1, label: '撤销纵剪' }
      ],
      rule: [
        '操作列 <b>右侧冻结</b>，横向滚动时始终可见。',
        '<b>拦截</b>：任一子卷已出库时禁止撤销，需先对子卷做退库处理。',
        '子卷已上传 NC 时，撤销会自动发起 <b>NC 冲销</b>，冲销成功后方可撤销。',
        '撤销后删除全部子卷，母卷恢复为「解封」并回到在库列表。'
      ]
    }
  };

  /* ---------- 渲染 ---------- */
  function flowHTML(items) {
    return items.map(function (f) {
      var nodes = f.nodes.map(function (n, i) {
        var cls = i === f.cur ? 'ok' : (i === 0 ? 'off' : 'warn');
        return '<span class="lt-node ' + cls + '">' + n + '</span>';
      }).join('<span class="lt-arrow">→</span>');
      return '<div class="lt-flow">' + (f.label ? '<span style="color:#8A8F99;">' + f.label + '：</span>' : '') + nodes + '</div>';
    }).join('');
  }

  function buildHTML(cfg) {
    return '<div class="lt-pop-head">' + cfg.title + '<span class="lt-tag">' + cfg.tag + '</span></div>' +
      '<div class="lt-pop-body">' +
        '<div class="lt-sec"><div class="lt-sec-title">数据来源</div><ul class="lt-list">' +
          cfg.source.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' +
        '<div class="lt-sec flow"><div class="lt-sec-title">状态流转</div>' + flowHTML(cfg.flow) + '</div>' +
        '<div class="lt-sec rule"><div class="lt-sec-title">业务规则与拦截</div><ul class="lt-list">' +
          cfg.rule.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' +
      '</div>';
  }

  /* ---------- 挂载 ---------- */
  function init() {
    var pop = document.createElement('div');
    pop.className = 'lt-pop';
    document.body.appendChild(pop);

    var hideTimer = null;

    function show(icon, cfg) {
      clearTimeout(hideTimer);
      pop.innerHTML = buildHTML(cfg);
      pop.classList.add('is-open');
      var r = icon.getBoundingClientRect();
      var w = pop.offsetWidth;
      var left = Math.min(r.left + window.pageXOffset, window.pageXOffset + document.documentElement.clientWidth - w - 16);
      pop.style.left = Math.max(16, left) + 'px';
      pop.style.top = (r.bottom + window.pageYOffset + 8) + 'px';
    }
    function hide() {
      hideTimer = setTimeout(function () { pop.classList.remove('is-open'); }, 120);
    }

    document.querySelectorAll('[data-logic]').forEach(function (host) {
      var key = host.getAttribute('data-logic');
      var cfg = LOGIC[key];
      if (!cfg) return;

      var icon = document.createElement('span');
      icon.className = 'lt-icon';
      icon.textContent = '?';
      icon.setAttribute('aria-label', cfg.title + ' 逻辑说明');

      icon.addEventListener('mouseenter', function () { show(icon, cfg); });
      icon.addEventListener('mouseleave', hide);
      icon.addEventListener('click', function (e) {
        e.stopPropagation();
        pop.classList.contains('is-open') ? pop.classList.remove('is-open') : show(icon, cfg);
      });

      host.appendChild(icon);
    });

    pop.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
    pop.addEventListener('mouseleave', hide);
    document.addEventListener('click', function () { pop.classList.remove('is-open'); });
    window.addEventListener('scroll', function () { pop.classList.remove('is-open'); }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
