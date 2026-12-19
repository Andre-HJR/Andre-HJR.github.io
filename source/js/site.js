/* HJR 技术笔记 · 渐进增强脚本：不依赖任何第三方库或网络请求。 */
(function () {
  'use strict';

  function wrapDataTables() {
    document.querySelectorAll('.post-body table').forEach(function (table) {
      if (table.closest('figure.highlight') || table.parentElement.classList.contains('table-scroll')) {
        return;
      }
      var wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', '可横向滚动的数据表格');
      wrapper.tabIndex = 0;
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wrapDataTables);
  } else {
    wrapDataTables();
  }
})();
