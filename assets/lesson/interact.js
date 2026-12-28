/* Bộ tương tác dùng chung cho bài giảng từ Bài 8 (Tin học 6, 7, 8). Không cần mạng, không backend.
   Mỗi hoạt động là <div class="ix" data-ix="TÊN"><script type="application/json">{…}</script></div>.
   Hoạt động: quiz · tf · sort · match · order · fill · flip · arena. Phòng mô phỏng nằm trong sims.js.
   - Bấm trong vùng .ix KHÔNG làm chuyển slide. Phím mũi tên / bút trình chiếu vẫn chuyển slide bình thường.
   - Đúng ngay lần đầu được 1 sao (góc dưới). Phím M: tắt/bật âm thanh.
   - Mỗi hoạt động có hàm solve() để kiểm thử tự động (window.IX.all). */
(function () {
  "use strict";
  var IX = window.IX = { types: {}, all: [], stars: 0, sound: true };

  IX.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (tag === "button") e.type = "button";
    return e;
  };
  var el = IX.el;
  IX.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  IX.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  // xáo sao cho không trùng thứ tự gốc (dùng cho bài sắp thứ tự)
  function derange(a) {
    if (a.length < 2) return a.slice();
    for (var k = 0; k < 20; k++) { var b = IX.shuffle(a); if (b.some(function (x, i) { return x !== a[i]; })) return b; }
    return a.slice().reverse();
  }

  /* ---------- âm thanh ngắn ---------- */
  var ac;
  IX.beep = function (ok) {
    if (!IX.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      (ok ? [660, 880] : [220, 180]).forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
        o.frequency.value = f; o.type = ok ? "sine" : "triangle";
        g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* không có âm thanh cũng không sao */ }
  };
  IX.shake = function (n) { n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake"); IX.beep(false); };
  IX.confetti = function (host) {
    var c = el("div", "confetti");
    for (var i = 0; i < 26; i++) {
      var p = el("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = ["#e8963c", "#1f6f8b", "#3f8f6b", "#d9604f", "#6a4c9c"][i % 5];
      p.style.animationDelay = Math.random() * 0.4 + "s";
      c.appendChild(p);
    }
    host.appendChild(c);
    setTimeout(function () { c.remove(); }, 2200);
  };

  /* ---------- sao thưởng trên thanh dưới ---------- */
  var starEl;
  IX.star = function (n) { IX.stars += n || 1; if (starEl) starEl.textContent = "⭐ " + IX.stars; };
  // hoàn thành một hoạt động: clean = không sai lần nào
  IX.done = function (host, clean, msg) {
    if (host._done) return;
    host._done = true;
    host.classList.add("ix-done");
    if (clean) IX.star();
    IX.beep(true); IX.confetti(host);
    var b = host.querySelector(".ix-msg");
    if (b) { b.className = "ix-msg good"; b.innerHTML = (clean ? "🎉 Perfect! +1 ⭐ " : "✅ Done! ") + (msg || ""); }
  };

  /* ---------- câu hỏi chọn đáp án (dùng chung cho quiz và arena) ---------- */
  function question(box, d, onRight) {
    var oks = [].concat(d.ok), multi = oks.length > 1, wrong = 0, left = oks.length;
    var opts = IX.shuffle(oks.map(function (t) { return [t, 1]; }).concat((d.no || []).map(function (t) { return [t, 0]; })));
    box.appendChild(el("div", "ix-q", d.q + (multi ? ' <span class="ix-tag">Chọn ' + oks.length + " đáp án</span>" : "")));
    var long = opts.some(function (o) { return o[0].length > 62; });
    var g = el("div", "choices" + (long ? " stack" : "")), msg = el("div", "ix-msg", ""), btns = [];
    opts.forEach(function (o, i) {
      var b = el("button", "choice", '<span class="letter">' + "ABCDEFGH"[i] + '</span><span class="en">' + o[0] + "</span>");
      b._ok = o[1];
      b.addEventListener("click", function () {
        if (b.disabled) return;
        b.disabled = true;
        if (o[1]) {
          b.classList.add("correct"); left--;
          if (left) { IX.beep(true); return; }
          btns.forEach(function (x) { x.disabled = true; });
          g.classList.add("locked");
          msg.className = "ix-msg good"; msg.innerHTML = "✅ " + (d.why || "Chính xác!");
          onRight(wrong === 0, msg);
        } else {
          wrong++; b.classList.add("wrong"); IX.shake(b);
          msg.className = "ix-msg bad"; msg.innerHTML = "🤔 Chưa đúng — em đọc lại câu hỏi và thử lần nữa nhé!";
        }
      });
      btns.push(b); g.appendChild(b);
    });
    box.appendChild(g); box.appendChild(msg);
    return function () { btns.forEach(function (b) { if (b._ok) b.click(); }); };
  }

  IX.types.quiz = function (host, d) {
    return question(host, d, function (clean, msg) { var h = msg.innerHTML; IX.done(host, clean, ""); msg.innerHTML = h + (clean ? " <b>+1 ⭐</b>" : ""); });
  };

  /* ---------- đúng / sai: rows = [[câu, true|false, giải thích]] ---------- */
  IX.types.tf = function (host, d) {
    var left = d.rows.length, bad = 0, solve = [], lab = d.labels || ["Đúng", "Sai"];
    d.rows.forEach(function (r, i) {
      var row = el("div", "tf-row", '<span class="k">' + (i + 1) + '</span><span class="tx"><b>' + r[0] + '</b><i class="why" hidden>' + (r[2] || "") + "</i></span>");
      var by = [0, 1].map(function (j) {
        var b = el("button", "tf-b " + (j ? "f" : "t"), lab[j]);
        b.addEventListener("click", function () {
          if (row._d) return;
          row._d = 1; left--;
          var ok = (j === 0) === !!r[1];
          row.classList.add(ok ? "ok" : "no");
          by[r[1] ? 0 : 1].classList.add("on");
          if (r[2]) row.querySelector(".why").hidden = false;
          if (!ok) { bad++; IX.shake(row); } else IX.beep(true);
          if (!left) IX.done(host, !bad, "Đúng " + (d.rows.length - bad) + "/" + d.rows.length + " câu.");
        });
        row.appendChild(b);
        return b;
      });
      solve.push(by[r[1] ? 0 : 1]);
      host.appendChild(row);
    });
    host.appendChild(el("div", "ix-msg", ""));
    return function () { solve.forEach(function (b) { b.click(); }); };
  };

  /* ---------- phân loại: bins = [[tên, ghi chú]], items = [[chữ, số thứ tự nhóm]] ---------- */
  IX.types.sort = function (host, d) {
    var pool = el("div", "pool"), bins = el("div", "bins n" + d.bins.length), msg = el("div", "ix-msg", "👆 Chọn một thẻ rồi bấm vào nhóm phù hợp (hoặc kéo – thả).");
    var sel = null, left = d.items.length, bad = 0, chips = [], bx = [];
    function pick(c) { if (sel) sel.classList.remove("sel"); sel = c; if (c) c.classList.add("sel"); }
    function drop(i) {
      if (!sel) { msg.innerHTML = "👆 Em chọn một thẻ trước đã."; return; }
      var c = sel;
      if (c._b === i) {
        pick(null); c.classList.add("in"); c.draggable = false; c.disabled = true;
        bx[i].querySelector(".in-box").appendChild(c); left--; IX.beep(true);
        msg.className = "ix-msg"; msg.innerHTML = c._why ? "💡 " + c._why : "👍 Đúng rồi! Còn " + left + " thẻ.";
        if (!left) IX.done(host, !bad, bad ? "Sai " + bad + " lần – xem lại các thẻ vừa nhầm nhé." : "");
      } else { bad++; IX.shake(c); msg.className = "ix-msg bad"; msg.innerHTML = "🤔 Chưa đúng nhóm, thử lại nhé!"; }
    }
    IX.shuffle(d.items).forEach(function (it) {
      var c = el("button", "chip", it[0]);
      c._b = it[1]; c._why = it[2]; c.draggable = true;
      c.addEventListener("click", function (e) { if (!c.disabled) { e.stopPropagation(); pick(sel === c ? null : c); } });
      c.addEventListener("dragstart", function (e) { pick(c); try { e.dataTransfer.setData("text/plain", "x"); } catch (x) { /* */ } });
      chips.push(c); pool.appendChild(c);
    });
    d.bins.forEach(function (b, i) {
      var x = el("div", "bin c" + i, '<div class="bh"><b>' + b[0] + "</b>" + (b[1] ? "<i>" + b[1] + "</i>" : "") + '</div><div class="in-box"></div>');
      x.tabIndex = 0; x.setAttribute("role", "button");
      x.addEventListener("click", function () { drop(i); });
      x.addEventListener("dragover", function (e) { e.preventDefault(); });
      x.addEventListener("drop", function (e) { e.preventDefault(); drop(i); });
      bx.push(x); bins.appendChild(x);
    });
    host.appendChild(pool); host.appendChild(bins); host.appendChild(msg);
    return function () { chips.forEach(function (c) { c.click(); bx[c._b].click(); }); };
  };

  /* ---------- ghép đôi: pairs = [[trái, phải]] ---------- */
  IX.types.match = function (host, d) {
    var L = el("div", "mcol"), R = el("div", "mcol"), wrap = el("div", "mwrap"), sel = null, left = d.pairs.length, bad = 0, n = 0;
    var msg = el("div", "ix-msg", "👆 Bấm một ô bên trái, rồi bấm ô phù hợp bên phải."), ls = [], rs = [];
    d.pairs.forEach(function (p, i) {
      var a = el("button", "mi", p[0]); a._i = i; ls.push(a); L.appendChild(a);
      a.addEventListener("click", function () { if (a._d) return; if (sel) sel.classList.remove("sel"); sel = a; a.classList.add("sel"); });
    });
    derange(d.pairs.map(function (p, i) { return i; })).forEach(function (i) {
      var b = el("button", "mi r", d.pairs[i][1]); b._i = i; rs[i] = b; R.appendChild(b);
      b.addEventListener("click", function () {
        if (b._d) return;
        if (!sel) { msg.innerHTML = "👆 Chọn một ô bên trái trước đã."; return; }
        if (sel._i === i) {
          n++;
          [sel, b].forEach(function (x) { x._d = 1; x.classList.remove("sel"); x.classList.add("ok", "p" + (n % 6)); x.insertAdjacentHTML("beforeend", '<span class="pn">' + n + "</span>"); });
          sel = null; left--; IX.beep(true);
          if (!left) IX.done(host, !bad, "");
        } else { bad++; IX.shake(b); msg.className = "ix-msg bad"; msg.innerHTML = "🤔 Hai ô này chưa khớp, thử lại nhé!"; }
      });
    });
    wrap.appendChild(L); wrap.appendChild(R); host.appendChild(wrap); host.appendChild(msg);
    return function () { ls.forEach(function (a, i) { a.click(); rs[i].click(); }); };
  };

  /* ---------- sắp thứ tự: items theo đúng thứ tự; học sinh bấm lần lượt ---------- */
  IX.types.order = function (host, d) {
    var pool = el("div", "opool"), out = el("ol", "oout"), wrap = el("div", "owrap"), at = 0, bad = 0, bs = [];
    var msg = el("div", "ix-msg", "👆 Bấm lần lượt các bước theo đúng thứ tự.");
    derange(d.items.map(function (t, i) { return i; })).forEach(function (i) {
      var b = el("button", "oi", d.items[i]); bs[i] = b; pool.appendChild(b);
      b.addEventListener("click", function () {
        if (d.items[i] === d.items[at]) {
          var li = el("li", "", d.items[i]); out.appendChild(li); b.remove(); at++; IX.beep(true);
          msg.className = "ix-msg"; msg.innerHTML = "👍 Bước " + at + " đã đúng.";
          if (at === d.items.length) { wrap.classList.add("full"); IX.done(host, !bad, d.why || ""); }
        } else { bad++; IX.shake(b); msg.className = "ix-msg bad"; msg.innerHTML = "🤔 Chưa phải bước " + (at + 1) + ". Nếu làm bước này ngay thì thiếu điều gì?"; }
      });
    });
    wrap.appendChild(pool); wrap.appendChild(out); host.appendChild(wrap); host.appendChild(msg);
    return function () { bs.forEach(function (b) { b.click(); }); };
  };

  /* ---------- điền khuyết: lines có [[đáp án]], extra = từ gây nhiễu ---------- */
  IX.types.fill = function (host, d) {
    var bl = [], bad = 0, at = 0, body = el("div", "fill"), bank = el("div", "pool"), msg = el("div", "ix-msg", "👆 Chọn từ cho ô trống đang nhấp nháy.");
    d.lines.forEach(function (t) {
      body.appendChild(el("p", "", t.replace(/\[\[(.+?)\]\]/g, function (m, a) { bl.push(a); return '<span class="blank" data-n="' + (bl.length - 1) + '"><span class="n">(' + bl.length + ")</span></span>"; })));
    });
    var sp = body.querySelectorAll(".blank");
    function mark() { sp.forEach(function (s, i) { s.classList.toggle("cur", i === at); }); }
    var bs = IX.shuffle(bl.concat(d.extra || [])).map(function (w) {
      var b = el("button", "chip", w); b._w = w; bank.appendChild(b);
      b.addEventListener("click", function () {
        if (at >= bl.length || b.disabled) return;
        if (w === bl[at]) {
          sp[at].textContent = w; sp[at].classList.add("ok"); b.disabled = true; b.classList.add("used"); at++; IX.beep(true); mark();
          if (at === bl.length) IX.done(host, !bad, d.why || "");
        } else { bad++; IX.shake(b); msg.className = "ix-msg bad"; msg.innerHTML = "🤔 Chưa hợp với ô (" + (at + 1) + ")."; }
      });
      return b;
    });
    mark(); host.appendChild(body); host.appendChild(bank); host.appendChild(msg);
    return function () { bl.forEach(function (w) { bs.filter(function (b) { return b._w === w && !b.disabled; })[0].click(); }); };
  };

  /* ---------- lật thẻ: cards = [[biểu tượng, mặt trước, mặt sau]] ---------- */
  IX.types.flip = function (host, d) {
    var g = el("div", "flips n" + (d.cols || Math.min(d.cards.length, 4))), bs = d.cards.map(function (c) {
      var b = el("button", "flip", '<span class="fr"><span class="ic">' + c[0] + "</span><b>" + c[1] + '</b><small>👆 Bấm để lật</small></span><span class="bk">' + c[2] + "</span>");
      b.addEventListener("click", function () { b.classList.toggle("on"); });
      g.appendChild(b); return b;
    });
    host.appendChild(g);
    return function () { bs.forEach(function (b) { b.click(); }); };
  };

  /* ---------- đấu trường hai đội: qs = [{q, ok, no, why}] ---------- */
  IX.types.arena = function (host, d) {
    var sc = [0, 0], turn = 0, left = d.qs.length, solve = null, names = ["🔵 Đội Xanh", "🟠 Đội Cam"];
    var top = el("div", "ar-top"), grid = el("div", "ar-grid"), qbox = el("div", "ar-q");
    function paint() {
      top.innerHTML = [0, 1].map(function (i) { return '<span class="team t' + i + (turn === i && left ? " on" : "") + '">' + names[i] + " <b>" + sc[i] + "</b></span>"; })
        .join('<span class="vs">' + (left ? "Lượt: " + names[turn] : sc[0] === sc[1] ? "🤝 Hoà!" : "🏆 " + names[sc[0] > sc[1] ? 0 : 1] + " thắng!") + "</span>");
    }
    var doors = d.qs.map(function (q, i) {
      var b = el("button", "door", "<span>" + (i + 1) + "</span>");
      b.addEventListener("click", function () {
        if (b._d) return;
        grid.hidden = true; qbox.innerHTML = ""; qbox.hidden = false;
        solve = question(qbox, q, function (clean, msg) {
          var pts = clean ? 10 : 5; sc[turn] += pts; b._d = 1; b.disabled = true; b.className = "door open t" + turn; b.innerHTML = "<span>+" + pts + "</span>"; left--;
          IX.beep(true); if (clean) IX.star();
          var nx = el("button", "ix-btn", left ? "Mở ô tiếp ▸" : "Xem kết quả 🏆");
          nx.addEventListener("click", function () { qbox.hidden = true; grid.hidden = false; turn = 1 - turn; paint(); if (!left) { IX.confetti(host); host._done = true; host.classList.add("ix-done"); } });
          msg.insertAdjacentText("beforeend", " +" + pts + " điểm "); msg.appendChild(nx);
        });
      });
      grid.appendChild(b); return b;
    });
    qbox.hidden = true; paint();
    host.appendChild(top); host.appendChild(grid); host.appendChild(qbox);
    return function () { doors.forEach(function (b) { b.click(); solve(); qbox.querySelector(".ix-btn").click(); }); };
  };

  /* ---------- khởi tạo ---------- */
  IX.start = function () {
    var hud = document.getElementById("counter");
    if (hud) {
      starEl = el("span", "", "⭐ 0"); starEl.id = "stars"; hud.parentNode.insertBefore(starEl, hud);
      var snd = el("button", "", "🔊"); snd.id = "snd"; snd.title = "Tắt / bật âm thanh (M)";
      snd.addEventListener("click", function (e) { e.stopPropagation(); IX.sound = !IX.sound; snd.textContent = IX.sound ? "🔊" : "🔇"; snd.blur(); });
      hud.parentNode.insertBefore(snd, hud);
      document.addEventListener("keydown", function (e) {
        if ((e.key === "m" || e.key === "M") && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) snd.click();
      });
    }
    document.querySelectorAll(".ix").forEach(function (host) {
      var cfg = JSON.parse(host.querySelector("script").textContent), type = host.getAttribute("data-ix");
      function build() {
        host.innerHTML = ""; host._done = false; host.classList.remove("ix-done");
        var solve = IX.types[type](host, cfg);
        if (type !== "flip") {
          var r = el("button", "ix-reset", "↺"); r.title = "Làm lại";
          r.addEventListener("click", function () { rec.solve = build(); });
          host.appendChild(r);
        }
        return solve;
      }
      var rec = { host: host, type: type, cfg: cfg };
      rec.solve = build(); IX.all.push(rec);
      host.addEventListener("click", function (e) {
        e.stopPropagation();
        // bấm chuột xong thì nhả tiêu điểm để phím Space / bút trình chiếu vẫn chuyển slide
        var b = e.target.closest("button"); if (b && e.detail) b.blur();
      });
      host.addEventListener("keydown", function (e) {
        var t = e.target;
        if ((e.key === "Enter" || e.key === " ") && (t.tagName === "BUTTON" || t.tagName === "SELECT")) e.stopPropagation();
        if ((e.key === "Enter" || e.key === " ") && t.classList.contains("bin")) { e.preventDefault(); e.stopPropagation(); t.click(); }
        if (t.tagName === "SELECT" && /^Arrow/.test(e.key)) e.stopPropagation();
      });
    });
  };
})();
