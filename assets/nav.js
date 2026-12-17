/* ===================================================================
   原型悬浮切换器
   用法：在任意原型页 </body> 前引入即可
     <link rel="stylesheet" href="assets/nav.css">
     <script src="assets/prototypes.js"></script>
     <script src="assets/nav.js" defer></script>
   页面本身不依赖它，脚本加载失败也不影响原型使用。
   =================================================================== */
(function () {
  'use strict';

  function init() {
    var list = window.PROTOTYPES || [];
    if (!list.length) return;

    var statusMap = window.PROTO_STATUS_CLASS || {};
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    /* ---------- 悬浮按钮 ---------- */
    var btn = document.createElement('button');
    btn.className = 'proto-nav-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', '打开原型导航');
    btn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/>' +
      '<rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>' +
      '</svg><span>原型</span>';

    /* ---------- 面板 ---------- */
    var panel = document.createElement('div');
    panel.className = 'proto-nav-panel';

    var items = list.map(function (p) {
      var isCur = p.file.toLowerCase() === here;
      var cls = statusMap[p.status] || 'info';
      return (
        '<a class="proto-nav-item' + (isCur ? ' is-current' : '') + '" href="' + p.file + '"' +
        (isCur ? ' aria-current="page"' : '') + '>' +
          '<div class="pn-row">' +
            '<span class="pn-name">' + p.name + '</span>' +
            (isCur ? '<span class="pn-cur">当前</span>' : '') +
          '</div>' +
          '<div class="pn-desc">' + p.desc + '</div>' +
          '<div class="pn-meta">' +
            '<span class="proto-nav-badge ' + cls + '">' + p.status + '</span>' +
            '<span>' + p.module + '</span>' +
            '<span>更新于 ' + p.updated + '</span>' +
          '</div>' +
        '</a>'
      );
    }).join('');

    panel.innerHTML =
      '<div class="proto-nav-head"><span>原型列表</span><a href="index.html">原型首页 →</a></div>' +
      '<div class="proto-nav-list">' + items + '</div>' +
      '<div class="proto-nav-foot">按 <b>Alt + P</b> 快速唤起 · 共 ' + list.length + ' 个原型</div>';

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    /* ---------- 交互 ---------- */
    function toggle(force) {
      var open = typeof force === 'boolean'
        ? force
        : !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle();
    });

    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== btn) toggle(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'Escape') toggle(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
