/* Reflex Sénégal — moteur de rendu minimal (holes {{a.b}}, <sc-for>, <sc-if>, événements). */
(function () {
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function get(scope, path) {
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    var only = str.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/);
    if (only) return get(scope, only[1]);
    return str.replace(HOLE, function (_, p) { var v = get(scope, p); return v == null ? '' : String(v); });
  }
  function child(scope, name, val) { var s = Object.create(scope); s[name] = val; return s; }

  // Compile un fragment : renvoie une fonction qui crée une instance {nodes, update(scope)}.
  function compile(frag) {
    return function instantiate(scope) {
      var root = frag.cloneNode(true);
      var updaters = [];
      walk(root, updaters);
      var nodes = Array.prototype.slice.call(root.childNodes);
      var inst = { nodes: nodes, frag: root, update: function (s) { for (var i = 0; i < updaters.length; i++) updaters[i](s); } };
      inst.update(scope);
      return inst;
    };
  }

  function walk(node, updaters) {
    var kids = Array.prototype.slice.call(node.childNodes);
    for (var k = 0; k < kids.length; k++) {
      var n = kids[k];
      if (n.nodeType === 3) {
        if (n.data.indexOf('{{') >= 0) (function (t, src) {
          var last; updaters.push(function (s) { var v = interp(src, s); v = v == null ? '' : String(v); if (v !== last) { t.data = v; last = v; } });
        })(n, n.data);
        continue;
      }
      if (n.nodeType !== 1) continue;
      var tag = n.localName;
      if (tag === 'sc-for' || tag === 'sc-if') { block(n, tag, updaters); continue; }
      attrs(n, updaters);
      if (tag !== 'template' && tag !== 'style' && tag !== 'script') walk(n, updaters);
    }
  }

  function attrs(el, updaters) {
    var list = Array.prototype.slice.call(el.attributes);
    list.forEach(function (a) {
      if (a.value.indexOf('{{') < 0) return;
      var name = a.name, src = a.value;
      el.removeAttribute(name);
      if (/^on[a-z]+$/i.test(name)) {
        var type = name.slice(2).toLowerCase(), fn = null;
        el.addEventListener(type, function (e) { if (typeof fn === 'function') return fn(e); });
        updaters.push(function (s) { fn = interp(src, s); });
        return;
      }
      var last;
      updaters.push(function (s) {
        var v = interp(src, s);
        if (v === last) return; last = v;
        if (v === false || v == null) el.removeAttribute(name); else el.setAttribute(name, v === true ? '' : String(v));
      });
    });
  }

  function block(el, tag, updaters) {
    var anchor = document.createComment(tag);
    el.parentNode.replaceChild(anchor, el);
    var frag = el.ownerDocument.createDocumentFragment();
    while (el.firstChild) frag.appendChild(el.firstChild);
    var make = compile(frag);
    if (tag === 'sc-if') {
      var src = el.getAttribute('value'), inst = null;
      updaters.push(function (s) {
        var on = !!interp(src, s);
        if (on && !inst) { inst = make(s); anchor.parentNode.insertBefore(inst.frag, anchor); }
        else if (on) inst.update(s);
        else if (inst) { inst.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); inst = null; }
      });
      return;
    }
    var lsrc = el.getAttribute('list'), as = el.getAttribute('as') || 'item', insts = [];
    updaters.push(function (s) {
      var list = interp(lsrc, s) || [];
      for (var i = 0; i < list.length; i++) {
        var cs = child(child(s, as, list[i]), '$index', i);
        if (insts[i]) insts[i].update(cs);
        else {
          var inst = make(cs);
          var prev = i ? insts[i - 1].end : anchor.previousSibling;
          var end = document.createComment('');
          inst.frag.appendChild(end); inst.end = end; inst.nodes.push(end);
          anchor.parentNode.insertBefore(inst.frag, anchor);
          insts[i] = inst;
        }
      }
      while (insts.length > list.length) {
        insts.pop().nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      }
    });
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    var next = typeof p === 'function' ? p(this.state) : p;
    this.state = Object.assign({}, this.state, next);
    if (this._render) this._render();
  };
  window.DCLogic = DCLogic;

  window.mountDC = function (rootEl, Component, frag) {
    var c = new Component({});
    var inst = null, queued = false;
    c._render = function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; inst.update(c.renderVals()); });
    };
    inst = compile(frag)(c.renderVals());
    rootEl.appendChild(inst.frag);
    if (c.componentDidMount) c.componentDidMount();
  };
})();
