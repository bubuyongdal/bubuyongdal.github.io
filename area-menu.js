// 서비스 지역 메뉴: 서울/경기 → 시·구 → 동 순서로 눌러 들어가는 메뉴 (PC는 옆으로 펼침, 모바일은 한 단계씩)
(function () {
  var R = window.REGIONS;
  var base = window.AREA_BASE || '';
  var btn = document.querySelector('.area-toggle');
  var panel = document.getElementById('area-panel');
  if (!R || !btn || !panel) return;

  var sel = []; // 선택된 노드(서울 → 송파구 ...)

  function href(names) {
    return base + '/' + names.map(encodeURIComponent).join('/') + '/';
  }
  function names() { return sel.map(function (n) { return n.n; }); }
  function itemsOf(list, d) {
    var out = (list || []).map(function (c) { return { label: c.n, node: c }; });
    (d || []).forEach(function (x) { out.push({ label: x, leaf: true }); });
    return out;
  }

  function render() {
    var cols = [{ items: R.map(function (s) { return { label: s.n, node: s }; }), depth: 0 }];
    sel.forEach(function (n, i) { cols.push({ items: itemsOf(n.c, n.d), depth: i + 1, node: n }); });
    panel.innerHTML = '';
    cols.forEach(function (col, ci) {
      var box = document.createElement('div');
      box.className = 'col';
      if (col.node) {
        var head = document.createElement('div');
        head.className = 'col-head';
        var back = document.createElement('button');
        back.type = 'button'; back.className = 'back'; back.textContent = '‹ 뒤로';
        back.onclick = function () { sel = sel.slice(0, ci - 1); render(); };
        var all = document.createElement('a');
        all.href = href(sel.slice(0, ci).map(function (n) { return n.n; }));
        all.textContent = col.node.n + ' 전체 보기';
        head.appendChild(back); head.appendChild(all);
        box.appendChild(head);
      }
      var ul = document.createElement('ul');
      col.items.forEach(function (it) {
        var li = document.createElement('li');
        if (it.leaf) {
          var a = document.createElement('a');
          a.href = href(names().slice(0, ci).concat(it.label));
          a.textContent = it.label;
          if (window.AREA_HERE && window.AREA_HERE[ci] === it.label) a.className = 'cur';
          li.appendChild(a);
        } else {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = it.label;
          if (sel[ci] === it.node) b.className = 'on';
          var pick = function () {
            if (sel[ci] === it.node) return;
            sel = sel.slice(0, ci).concat(it.node); render();
          };
          b.onclick = pick;
          if (window.matchMedia('(hover:hover) and (min-width:901px)').matches) b.onmouseenter = pick;
          li.appendChild(b);
        }
        ul.appendChild(li);
      });
      box.appendChild(ul);
      panel.appendChild(box);
    });
  }

  function open() {
    if (!sel.length && window.AREA_HERE) { // 지금 보는 지역까지 미리 펼쳐 둠
      var list = R;
      for (var i = 0; i < window.AREA_HERE.length; i++) {
        var f = list.filter(function (n) { return n.n === window.AREA_HERE[i]; })[0];
        if (!f || !(f.c || f.d)) break;
        sel.push(f); list = f.c || [];
      }
    }
    render();
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }
  function close() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !e.target.closest('.area-nav')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
