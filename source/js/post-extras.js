/* onceblog 文章交互：截图 tab 切换（无依赖） */
(function () {
  'use strict';

  function initTabs(root) {
    var btnList = root.querySelectorAll('[data-shot]');
    var panelList = root.querySelectorAll('[data-shot-panel]');
    if (!btnList.length || !panelList.length) return;

    function activate(name) {
      Array.prototype.forEach.call(btnList, function (btn) {
        var on = btn.getAttribute('data-shot') === name;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.setAttribute('tabindex', on ? '0' : '-1');
      });
      Array.prototype.forEach.call(panelList, function (panel) {
        var on = panel.getAttribute('data-shot-panel') === name;
        panel.classList.toggle('is-active', on);
        if (on) panel.removeAttribute('hidden');
        else panel.setAttribute('hidden', '');
      });
    }

    Array.prototype.forEach.call(btnList, function (btn) {
      btn.addEventListener('click', function () {
        activate(btn.getAttribute('data-shot'));
      });
    });

    root.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      var current = root.querySelector('.shot-tabs__btn.is-active');
      if (!current) return;
      var index = Array.prototype.indexOf.call(btnList, current);
      var next = ev.key === 'ArrowRight' ? index + 1 : index - 1;
      if (next < 0) next = btnList.length - 1;
      if (next >= btnList.length) next = 0;
      ev.preventDefault();
      activate(btnList[next].getAttribute('data-shot'));
      btnList[next].focus();
    });

    var active = root.querySelector('.shot-tabs__btn.is-active') || btnList[0];
    activate(active.getAttribute('data-shot'));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-shot-tabs]'), initTabs);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
