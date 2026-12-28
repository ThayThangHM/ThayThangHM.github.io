/* Phòng mô phỏng cho bài giảng (chạy sau interact.js). Mọi thứ chỉ chạy trong trình duyệt:
   không gửi thư, không lưu mật khẩu, không tải dữ liệu ở đâu cả. */
(function () {
  "use strict";
  var IX = window.IX, el = IX.el, esc = IX.esc, T = IX.types;
  function goalList(host, goals) {
    var ul = el("ul", "goals"), lis = goals.map(function (g) { var li = el("li", "", "<span>" + g + "</span>"); ul.appendChild(li); return li; });
    return {
      el: ul,
      set: function (oks, msg) {
        lis.forEach(function (li, i) { if (oks[i] && !li.classList.contains("ok")) li.classList.add("ok"); else if (!oks[i]) li.classList.remove("ok"); });
        if (oks.length && oks.every(Boolean)) IX.done(host, true, msg || "");
      }
    };
  }
  function seg(label, opts, get, set) {
    var c = el("div", "ctl", '<span class="lb">' + label + "</span>"), bs = opts.map(function (o) {
      var b = el("button", "seg", o[1]); b.addEventListener("click", function () { set(o[0]); paint(); }); c.appendChild(b); return b;
    });
    function paint() { bs.forEach(function (b, i) { b.classList.toggle("on", get() === opts[i][0]); }); }
    paint(); c._paint = paint; return c;
  }
  function btn(t, f, cls) { var b = el("button", "ix-btn " + (cls || ""), t); b.addEventListener("click", f); return b; }
  function two(host, cls) { var s = el("div", "sim " + (cls || "")), a = el("div"), b = el("div", "pane"); s.appendChild(a); s.appendChild(b); host.appendChild(s); return [a, b]; }
  function msgBox(host) { var m = el("div", "ix-msg", ""); host.appendChild(m); return m; }

  /* ===== thư điện tử ===== */
  T.email = function (host, d) {
    var p = two(host), f = el("div", "pane"), at = false;
    f.innerHTML = '<h4>✉️ Thư mới <span class="simnote">(mô phỏng — không gửi đi đâu cả)</span></h4>' +
      '<div class="ctl"><span class="lb">Người nhận</span><input type="text" aria-label="Người nhận" placeholder="ten@maychu…"></div>' +
      '<div class="ctl"><span class="lb">Chủ đề</span><input type="text" aria-label="Chủ đề"></div><textarea rows="5" aria-label="Nội dung thư" placeholder="Lời chào – nội dung – lời cảm ơn – kí tên"></textarea>';
    f.querySelectorAll(".ctl input").forEach(function (i) { i.style.flex = "1"; i.style.width = "auto"; });
    var ip = f.querySelectorAll("input,textarea"), row = el("div", "ctl"); row.style.marginTop = "10px";
    var g = goalList(host, ["Địa chỉ đúng dạng <b>tên@máy chủ</b>", "Có <b>chủ đề</b> rõ ràng", "Nội dung có lời chào và đủ ý (từ 20 kí tự)", "Đính kèm tệp ảnh"]);
    var ab = btn("📎 Đính kèm anh-lop.jpg", function () { at = !at; ab.classList.toggle("on", at); }, "o");
    row.appendChild(ab);
    row.appendChild(btn("Gửi ➤", function () {
      var ok = [/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(ip[0].value.trim()), ip[1].value.trim().length > 3, ip[2].value.trim().length >= 20 && /chào|gửi|thân|kính/i.test(ip[2].value), at];
      g.set(ok, "Thư đã sẵn sàng. Nhớ <b>đăng xuất</b> khi dùng máy chung!");
      if (!ok.every(Boolean)) { m.className = "ix-msg bad"; m.innerHTML = "📮 Thư chưa gửi được — xem ô chưa đạt ở danh sách kiểm tra."; IX.beep(false); }
    }));
    f.appendChild(row); p[0].appendChild(f);
    p[1].innerHTML = "<h4>Danh sách kiểm tra</h4><p class='simnote'>" + (d.task || "") + "</p>"; p[1].appendChild(g.el);
    var m = msgBox(host);
    return function () { ip[0].value = "minh.6a@example.com"; ip[1].value = "Ảnh khai trường"; ip[2].value = "Chào Minh, mình gửi bạn ảnh lớp nhé!"; ab.click(); row.lastChild.click(); };
  };

  /* ===== mật khẩu mạnh ===== */
  T.pass = function (host) {
    var p = two(host, "even"), box = el("div", "pane", '<h4>🔐 Máy đo mật khẩu</h4><input type="text" autocomplete="off" aria-label="Mật khẩu thử" placeholder="Gõ mật khẩu bịa…"><div class="meter" style="height:20px;border-radius:10px;background:var(--paper-2);margin:12px 0 6px;overflow:hidden"><i style="display:block;height:100%;width:0;transition:.3s"></i></div><div class="big-n">—</div><p class="simnote">⚠️ Đừng gõ mật khẩu thật của em! Hãy bịa một mật khẩu để thử.</p>');
    p[0].appendChild(box);
    var g = goalList(host, ["Từ 10 kí tự trở lên", "Có chữ thường a–z", "Có chữ HOA A–Z", "Có chữ số 0–9", "Có kí tự đặc biệt ! @ # …", "Không dễ đoán (123456, password, abc…)"]);
    p[1].innerHTML = "<h4>Mật khẩu mạnh cần…</h4>"; p[1].appendChild(g.el); msgBox(host);
    var i = box.querySelector("input"), bar = box.querySelector("i"), n = box.querySelector(".big-n");
    i.addEventListener("input", function () {
      var v = i.value, ok = [v.length >= 10, /[a-z]/.test(v), /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9\s]/.test(v), v.length > 3 && !/12345|password|matkhau|abc|qwert|1111/i.test(v)];
      var k = v ? ok.filter(Boolean).length : 0;
      bar.style.width = k / 6 * 100 + "%"; bar.style.background = k < 4 ? "var(--coral)" : k < 6 ? "var(--amber)" : "var(--green)";
      n.textContent = !v ? "—" : k < 4 ? "😟 Yếu" : k < 6 ? "😐 Trung bình" : "💪 Mạnh";
      g.set(ok, "Mật khẩu này khó đoán. Nhớ giữ bí mật nhé!");
    });
    return function () { i.value = "Meo@Bay2026xanh"; i.dispatchEvent(new Event("input")); };
  };

  /* ===== sơ đồ tư duy: d.center, d.need = [số nhánh, số nhánh con], d.ideas ===== */
  T.mind = function (host, d) {
    var cols = ["#1f6f8b", "#d9604f", "#3f8f6b", "#6a4c9c", "#c77a00", "#2e6fd0"], br = [], sel = -1;
    var bar = el("div", "ctl"), inp = el("input", "m"), mm = el("div", "mm"), need = d.need || [4, 6];
    inp.type = "text"; inp.style.width = "300px"; inp.placeholder = "Từ khoá…"; inp.setAttribute("aria-label", "Từ khoá của nhánh");
    var ideas = el("div", "pool"); ideas.style.marginBottom = "8px";
    (d.ideas || []).forEach(function (t) { var c = el("button", "chip", t); c.style.fontSize = "18px"; c.style.padding = "3px 11px"; c.addEventListener("click", function () { inp.value = t; }); ideas.appendChild(c); });
    var b1 = btn("＋ Nhánh chính", function () { var v = inp.value.trim(); if (!v || br.length >= 6) return; br.push({ t: v, s: [] }); sel = br.length - 1; inp.value = ""; draw(); });
    var b2 = btn("＋ Nhánh con", function () { var v = inp.value.trim(); if (!v) return; if (sel < 0) { m.innerHTML = "👆 Chọn một nhánh chính trước."; return; } if (br[sel].s.length < 6) br[sel].s.push(v); inp.value = ""; draw(); }, "o");
    var b3 = btn("🗑 Xoá nhánh", function () { if (sel >= 0) { br.splice(sel, 1); sel = -1; draw(); } }, "o");
    [inp, b1, b2, b3].forEach(function (x) { bar.appendChild(x); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") (br.length < need[0] ? b1 : b2).click(); });
    host.appendChild(ideas); host.appendChild(bar); host.appendChild(mm);
    var m = msgBox(host);
    function draw() {
      mm.innerHTML = '<svg></svg><div class="sd"></div><div class="hub1">' + d.center + '</div><div class="sd"></div>';
      var sd = mm.querySelectorAll(".sd"), svg = mm.querySelector("svg"), hub = mm.querySelector(".hub1");
      br.forEach(function (b, i) {
        var e = el("button", "br" + (i === sel ? " sel" : ""), esc(b.t) + (b.s.length ? "<br>" : "") + b.s.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join(""));
        e.style.setProperty("--bc", cols[i]); e.addEventListener("click", function () { sel = i; draw(); }); sd[i % 2 ? 0 : 1].appendChild(e); b._e = e;
      });
      svg.innerHTML = br.map(function (b, i) {
        var r = i % 2 === 0, hx = hub.offsetLeft + (r ? hub.offsetWidth - 8 : 8), hy = hub.offsetTop + hub.offsetHeight / 2;
        var ex = b._e.parentNode.offsetLeft + (r ? 0 : b._e.offsetWidth), ey = b._e.parentNode.offsetTop + b._e.offsetTop + b._e.offsetHeight / 2, c = (hx + ex) / 2;
        return '<path d="M' + hx + " " + hy + " C" + c + " " + hy + " " + c + " " + ey + " " + ex + " " + ey + '" fill="none" stroke="' + cols[i] + '" stroke-width="6" stroke-linecap="round"/>';
      }).join("");
      var k = br.reduce(function (a, b) { return a + b.s.length; }, 0);
      if (!host._done) m.innerHTML = "🎯 Mục tiêu: <b>" + br.length + "/" + need[0] + "</b> nhánh chính · <b>" + k + "/" + need[1] + "</b> nhánh con" + (sel >= 0 ? " · đang chọn: <b>" + esc(br[sel].t) + "</b>" : "");
      if (br.length >= need[0] && k >= need[1]) IX.done(host, true, "Em có thể thêm tiếp – sơ đồ tư duy mở rộng về mọi phía.");
    }
    draw(); setTimeout(draw, 300);
    return function () { for (var i = 0; i < need[0]; i++) { inp.value = "Ý " + i; b1.click(); } for (i = 0; i < need[1]; i++) { sel = i % need[0]; inp.value = "c" + i; b2.click(); } };
  };

  /* ===== bảng điều khiển trang văn bản / trang chiếu: d.kind, d.ctl, d.goals=[[khoá, giá trị, lời]] ===== */
  var CT = {
    talign: ["Tiêu đề", [["left", "⬅ Trái"], ["center", "↔ Giữa"], ["right", "Phải ➡"]]],
    balign: ["Đoạn văn", [["left", "Trái"], ["center", "Giữa"], ["right", "Phải"], ["justify", "Đều hai bên"]]],
    indent: ["Thụt đầu dòng", [["0", "Không"], ["1", "Có"]]],
    space: ["Giãn dòng", [["1.0", "1.0"], ["1.35", "1.35"], ["2.0", "2.0"]]],
    orient: ["Hướng trang", [["port", "Đứng (Portrait)"], ["land", "Ngang (Landscape)"]]],
    margin: ["Lề trang", [["n", "Hẹp"], ["m", "Vừa"], ["w", "Rộng"]]],
    list: ["Danh sách", [["none", "Không"], ["bullet", "• Dấu đầu dòng"], ["num", "1. Có thứ tự"]]],
    pic: ["Hình ảnh", [["none", "Không"], ["line", "In Line"], ["square", "Square"], ["behind", "Behind Text"]]],
    header: ["Đầu trang", [["none", "Trống"], ["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]]],
    footer: ["Chân trang", [["none", "Trống"], ["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]]],
    pageno: ["Số trang", [["none", "Không"], ["top", "Đầu trang"], ["bot", "Chân trang"]]],
    bg: ["Màu nền", [["#ffffff", "Trắng"], ["#12455a", "Xanh đậm"], ["#ffe066", "Vàng"], ["#d9604f", "Đỏ"]]],
    fg: ["Màu chữ", [["#12233b", "Đen"], ["#ffffff", "Trắng"], ["#ffe066", "Vàng"], ["#3f8f6b", "Xanh lá"]]],
    size: ["Cỡ chữ", [["12", "12"], ["20", "20"], ["28", "28"]]],
    text: ["Nội dung", [["long", "Cả đoạn văn"], ["short", "Từ khoá"]]],
    level: ["Bố cục", [["flat", "Ngang cấp"], ["tree", "Phân cấp"]]],
    img: ["Hình ảnh", [["none", "Không"], ["off", "🎮 Lạc đề"], ["ok", "🌳 Đúng chủ đề"]]],
    foot: ["Chân trang", [["none", "Không"], ["yes", "Tên CLB + số trang"]]],
    anim: ["Hiệu ứng", [["none", "Không"], ["fade", "Fade"], ["fly", "Fly In"], ["zoom", "Zoom"], ["spin", "Xoay tít 🌀"]]],
    dur: ["Thời lượng", [["0.5s", "0,5 giây"], ["1s", "1 giây"], ["4s", "4 giây"]]]
  };
  function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  T.panel = function (host, d) {
    var st = {}, p = two(host), box = el("div", "stagebox"), segs = [];
    d.ctl.forEach(function (k) { st[k] = (d.init || {})[k] || CT[k][1][0][0]; });
    p[0].appendChild(box); p[1].innerHTML = "<h4>🎛 Công cụ</h4>";
    d.ctl.forEach(function (k) { var s = seg(CT[k][0], CT[k][1], function () { return st[k]; }, function (v) { st[k] = v; draw(k); }); segs.push(s); p[1].appendChild(s); });
    var g = goalList(host, d.goals.map(function (x) { return x[2]; }));
    p[1].insertAdjacentHTML("beforeend", "<h4>🎯 Nhiệm vụ</h4>"); p[1].appendChild(g.el);
    msgBox(host);
    function doc() {
      var pad = { n: 14, m: 30, w: 56 }[st.margin || "m"], P = d.paras, li = st.list && st.list !== "none", s = '<div class="paper' + (st.orient === "land" ? " land" : "") + '" style="padding:32px ' + pad + 'px;line-height:' + (st.space || 1.35) + '">';
      if (st.pic && st.pic !== "none") s += '<div class="pic ' + st.pic + '">' + (d.pic || "🖼️") + "</div>";
      s += '<div class="tt" style="text-align:' + (st.talign || "center") + '">' + d.title + "</div>";
      if (li) s += (st.list === "num" ? "<ol" : "<ul") + ' style="padding-left:22px">' + P.map(function (x) { return "<li>" + x + "</li>"; }).join("") + (st.list === "num" ? "</ol>" : "</ul>");
      else s += P.map(function (x) { return '<p style="text-align:' + (st.balign || "left") + ";text-indent:" + (st.indent === "1" ? 24 : 0) + 'px">' + x + "</p>"; }).join("");
      if (st.header && st.header !== "none") s += '<div class="hd" style="text-align:' + st.header + '">' + d.header + "</div>";
      if (st.footer && st.footer !== "none") s += '<div class="ft" style="text-align:' + st.footer + '">' + d.footer + "</div>";
      if (st.pageno && st.pageno !== "none") s += '<div class="' + (st.pageno === "top" ? "hd" : "ft") + '" style="text-align:center;font-style:normal;color:#222">1</div>';
      return s + "</div>";
    }
    function slide(k) {
      var fs = +(st.size || 20), a = st.anim && st.anim !== "none" ? ' class="an-' + st.anim + '" style="--d:' + (st.dur || "1s") + '"' : "", body;
      if (st.text === "long") body = "<p>" + d.long + "</p>";
      else body = "<ul>" + d.short.map(function (x) { return "<li>" + (st.level === "flat" ? x.join("</li><li>") : x[0] + (x.length > 1 ? "<ul style='font-size:.82em'><li>" + x.slice(1).join("</li><li>") + "</li></ul>" : "")) + "</li>"; }).join("") + "</ul>";
      return '<div class="sl" style="background:' + (st.bg || "#fff") + ";color:" + (st.fg || "#12233b") + '"><div class="tt" style="font-size:' + (fs + 8) + 'px">' + d.title + '</div><div' + a + '><div style="font-size:' + fs + "px;max-width:" + (st.img && st.img !== "none" ? 72 : 100) + '%">' + body + "</div></div>" +
        (st.img && st.img !== "none" ? '<div class="im">' + (st.img === "ok" ? d.imgOk || "🌳" : "🎮") + "</div>" : "") + (st.foot === "yes" ? '<div class="ft"><span>' + (d.foot || "") + "</span><span>2</span></div>" : "") + "</div>";
    }
    function draw() {
      box.innerHTML = d.kind === "doc" ? doc() : slide();
      var oks = d.goals.map(function (x) {
        if (x[0] === "contrast") { var a = lum(st.bg), b = lum(st.fg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5; }
        return [].concat(x[1]).indexOf(st[x[0]]) >= 0;
      });
      g.set(oks, d.why || "");
    }
    draw();
    return function () {
      d.goals.forEach(function (x) { if (x[0] === "contrast") { st.bg = "#ffffff"; st.fg = "#12233b"; } else st[x[0]] = [].concat(x[1])[0]; });
      segs.forEach(function (s) { s._paint(); }); draw();
    };
  };

  /* ===== tạo bảng trong Word ===== d.goal = {c, r, merge} ===== */
  T.table = function (host, d) {
    var p = two(host), box = el("div", "pane"), tb = null, cur = null, G = d.goal;
    box.style.minHeight = "330px"; box.innerHTML = '<p class="simnote">Bảng sẽ hiện ở đây…</p>'; p[0].appendChild(box);
    p[1].innerHTML = '<h4>Insert ▸ Table: <span class="sz">rê để chọn cỡ</span></h4>';
    var grid = el("div", "tgrid"), sz = p[1].querySelector(".sz"), cells = [];
    for (var r = 1; r <= 8; r++) for (var c = 1; c <= 10; c++) (function (r, c) {
      var i = el("i"); i.setAttribute("role", "button"); i.setAttribute("aria-label", c + " cột, " + r + " hàng"); cells.push([i, r, c]);
      i.addEventListener("mouseenter", function () { sz.textContent = c + " cột × " + r + " hàng"; cells.forEach(function (x) { x[0].classList.toggle("on", x[1] <= r && x[2] <= c); }); });
      i.addEventListener("click", function () { sz.textContent = c + " cột × " + r + " hàng"; tb = { r: r, c: c, merged: false }; cur = null; draw(); }); grid.appendChild(i);
    })(r, c);
    p[1].appendChild(grid);
    var row = el("div", "ctl"); row.style.marginTop = "10px";
    var B = [["＋ Hàng dưới", function () { tb.r++; }], ["＋ Cột phải", function () { tb.c++; }], ["− Hàng", function () { if (tb.r > 1) tb.r--; }], ["− Cột", function () { if (tb.c > 1) tb.c--; }], ["⧉ Gộp hàng đầu", function () { tb.merged = !tb.merged; }]].map(function (x) {
      var b = btn(x[0], function () { if (tb) { x[1](); draw(); } }, "o"); b.style.fontSize = "18px"; b.style.padding = "6px 11px"; row.appendChild(b); return b;
    });
    p[1].appendChild(row);
    var g = goalList(host, ["Bảng có <b>" + G.c + " cột</b>", "Bảng có <b>" + G.r + " hàng</b> (tính cả hàng tiêu đề)"].concat(G.merge ? ["Gộp hàng đầu tiên làm <b>tiêu đề</b> (Merge Cells)"] : []));
    p[1].appendChild(g.el); msgBox(host);
    function draw() {
      var s = '<table class="ttab">', k = 0;
      for (var r = 0; r < tb.r; r++) {
        s += "<tr>";
        if (r === 0 && tb.merged) s += '<td colspan="' + tb.c + '" style="text-align:center;font-weight:800;background:var(--sky)">' + (d.title || "") + "</td>";
        else for (var c = 0; c < tb.c; c++) { var h = r === (tb.merged ? 1 : 0); s += "<td" + (h ? ' style="font-weight:800;background:#fff3b0"' : "") + ">" + (h ? d.head[c] || "" : c === 0 ? ++k : "") + "</td>"; }
        s += "</tr>";
      }
      box.innerHTML = s + "</table>";
      g.set([tb.c === G.c, tb.r === G.r].concat(G.merge ? [tb.merged] : []), d.why || "");
    }
    return function () { cells.filter(function (x) { return x[1] === Math.min(8, G.r) && x[2] === G.c; })[0][0].click(); while (tb.r < G.r) B[0].click(); if (G.merge) B[4].click(); };
  };

  /* ===== tìm kiếm và thay thế ===== d.text, d.goals = [[tìm, thay, lời]] ===== */
  T.replace = function (host, d) {
    var p = two(host), txt = d.text, cur = 0, box = el("div", "pane txtbox"), done = d.goals.map(function () { return false; });
    p[0].appendChild(box);
    p[1].innerHTML = '<h4>🔎 Find and Replace</h4><div class="ctl"><span class="lb">Find what</span><input type="text" class="m" aria-label="Find what"></div><div class="ctl"><span class="lb">Replace with</span><input type="text" class="m" aria-label="Replace with"></div>';
    var ip = p[1].querySelectorAll("input"), row = el("div", "ctl"), mc = false, cb = btn("Aa Match case", function () { mc = !mc; cb.classList.toggle("on", mc); cur = 0; draw(); }, "o");
    function re(f) { return new RegExp(ip[0].value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f + (mc ? "" : "i")); }
    function count() { return ip[0].value ? (txt.match(re("g")) || []).length : 0; }
    var hist = [], G = goalList(host, d.goals.map(function (g) { return g[2]; }));
    function push() { hist.push(txt); }
    function after() { d.goals.forEach(function (g, i) { if (!done[i] && g[3] ? txt.indexOf(g[3]) >= 0 && txt.indexOf(g[0]) < 0 : txt.indexOf(g[0]) < 0) done[i] = true; }); G.set(done, d.why || ""); }
    var bs = [btn("Find Next", function () { var n = count(); if (n) cur = (cur + 1) % n; draw(); }, "o"),
      btn("Replace", function () { if (!count()) return; push(); var i = -1; txt = txt.replace(re("g"), function (m) { i++; return i === cur ? ip[1].value : m; }); if (cur >= count()) cur = 0; draw(); after(); }),
      btn("Replace All", function () { if (!count()) return; push(); var n = count(); txt = txt.replace(re("g"), function () { return ip[1].value; }); cur = 0; draw(); if (!host._done) m.innerHTML = "🔁 Đã thay thế " + n + " chỗ."; after(); }), cb,
      btn("↶ Undo", function () { if (hist.length) { txt = hist.pop(); draw(); } }, "o")];
    bs.forEach(function (b) { b.style.fontSize = "19px"; row.appendChild(b); }); p[1].appendChild(row);
    p[1].insertAdjacentHTML("beforeend", "<h4>🎯 Nhiệm vụ</h4>"); p[1].appendChild(G.el);
    var m = msgBox(host);
    function draw() {
      var i = -1;
      if (!ip[0].value) { box.innerHTML = esc(txt); return; }
      box.innerHTML = esc(txt).replace(new RegExp(esc(ip[0].value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g" + (mc ? "" : "i")), function (x) { i++; return '<span class="found' + (i === cur ? " cur" : "") + '">' + x + "</span>"; });
      if (!host._done) m.innerHTML = "Tìm thấy <b>" + count() + "</b> kết quả.";
    }
    ip[0].addEventListener("input", function () { cur = 0; draw(); }); draw();
    return function () { if (!mc) cb.click(); d.goals.forEach(function (g) { ip[0].value = g[0]; ip[1].value = g[1]; draw(); bs[2].click(); }); };
  };

  /* ===== bảng tính nhỏ ===== d.cells {A1:..}, d.cols, d.rows, d.tasks [{c, t, ans, fmt}] , d.tools ["fmt","border"] ===== */
  function cname(c) { return "ABCDEFGHIJKLMN"[c]; }
  function evalF(src, get) { // biểu thức số học + SUM, AVERAGE, MAX, MIN, COUNT
    var s = src.replace(/^=/, "").replace(/\$/g, "").toUpperCase(), i = 0;
    function ws() { while (s[i] === " ") i++; }
    function range(a, b) {
      var x = a.match(/([A-N])(\d+)/), y = b.match(/([A-N])(\d+)/), o = [], c1 = x[1].charCodeAt(0), c2 = y[1].charCodeAt(0);
      for (var r = Math.min(x[2], y[2]); r <= Math.max(x[2], y[2]); r++) for (var c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) o.push(get(String.fromCharCode(c) + r));
      return o;
    }
    function atom() {
      ws(); var m;
      if (s[i] === "(") { i++; var v = sum(); ws(); if (s[i] !== ")") throw 0; i++; return v; }
      if (s[i] === "-") { i++; return -atom(); }
      if ((m = /^(SUM|AVERAGE|MAX|MIN|COUNT)\s*\(/.exec(s.slice(i)))) {
        i += m[0].length; var a = [], q;
        for (;;) {
          ws();
          if ((q = /^([A-N]\d+)\s*:\s*([A-N]\d+)/.exec(s.slice(i)))) { a = a.concat(range(q[1], q[2])); i += q[0].length; }
          else if ((q = /^[A-N]\d+(?=\s*[,;)])/.exec(s.slice(i)))) { a.push(get(q[0])); i += q[0].length; } else a.push(sum());
          ws(); if (s[i] === "," || s[i] === ";") { i++; continue; } if (s[i] === ")") { i++; break; } throw 0;
        }
        a = a.filter(function (x) { return typeof x === "number"; });
        var t = a.reduce(function (x, y) { return x + y; }, 0);
        if (m[1] === "AVERAGE" && !a.length) throw "#DIV/0!";
        return { SUM: t, AVERAGE: t / a.length, COUNT: a.length, MAX: a.length ? Math.max.apply(0, a) : 0, MIN: a.length ? Math.min.apply(0, a) : 0 }[m[1]];
      }
      if ((m = /^[A-N]\d+/.exec(s.slice(i)))) { i += m[0].length; var g = get(m[0]); if (typeof g === "string" && g !== "") throw "#VALUE!"; return g || 0; }
      if ((m = /^\d+(\.\d+)?/.exec(s.slice(i)))) { i += m[0].length; var n = +m[0]; if (s[i] === "%") { i++; n /= 100; } return n; }
      if (/^[A-Z]+\s*\(/.test(s.slice(i))) throw "#NAME?";
      throw 0;
    }
    function pw() { var v = atom(); ws(); while (s[i] === "^") { i++; v = Math.pow(v, atom()); ws(); } return v; }
    function mul() { var v = pw(); ws(); while (s[i] === "*" || s[i] === "/") { var o = s[i++], w = pw(); if (o === "/" && w === 0) throw "#DIV/0!"; v = o === "*" ? v * w : v / w; ws(); } return v; }
    function sum() { var v = mul(); ws(); while (s[i] === "+" || s[i] === "-") { var o = s[i++], w = mul(); v = o === "+" ? v + w : v - w; ws(); } return v; }
    var v = sum(); ws(); if (i < s.length) throw 0; return v;
  }
  IX.evalF = evalF;
  T.sheet = function (host, d) {
    var cells = JSON.parse(JSON.stringify(d.cells)), fmt = {}, cur = d.start || "A1", bo = { in: 0, out: 0 }, prev = false, tools = d.tools || [], wrong = 0;
    var p = two(host), w = el("div", "xls sm"), side = p[1];
    w.innerHTML = '<div class="fx"><span class="nb"></span><span class="fi">fx</span><input type="text" aria-label="Thanh công thức" spellcheck="false"></div><div class="tw"></div>';
    if (tools.indexOf("fmt") >= 0) {
      var tb = el("div", "ctl"); [["pct", "%"], ["th", "1.000 (phân nhóm)"], ["d+", "thêm .0"], ["d-", "bớt .0"], ["vnd", "₫"], ["none", "Bỏ định dạng"]].forEach(function (x) {
        var b = el("button", "seg", x[1]); b.addEventListener("click", function () { var f = fmt[cur] = fmt[cur] || {}; if (x[0] === "d+") f.d = Math.min(4, (f.d == null ? 0 : f.d) + 1); else if (x[0] === "d-") f.d = Math.max(0, (f.d == null ? 3 : f.d) - 1); else if (x[0] === "none") fmt[cur] = {}; else f[x[0]] = !f[x[0]]; draw(); }); tb.appendChild(b); b._k = x[0];
      }); p[0].appendChild(tb);
    }
    if (tools.indexOf("border") >= 0) {
      var tb2 = el("div", "ctl"); [["None", function () { bo = { in: 0, out: 0 }; }], ["Outline", function () { bo.out = 1; }], ["Inside", function () { bo.in = 1; }], ["🖨 Xem trước khi in", function () { prev = !prev; }]].forEach(function (x) { var b = el("button", "seg", x[0]); b.addEventListener("click", function () { x[1](); b.classList.toggle("on", x[0][0] === "🖨" && prev); draw(); }); tb2.appendChild(b); }); p[0].appendChild(tb2);
    }
    p[0].appendChild(w);
    var ip = w.querySelector("input"), nb = w.querySelector(".nb"), tw = w.querySelector(".tw"), deep = 0;
    function val(a) {
      var v = cells[a]; if (v == null) return "";
      if (typeof v === "string" && v[0] === "=") {
        if (++deep > 40) { deep = 0; throw "#REF!"; }
        try { return evalF(v, val); } catch (e) { return typeof e === "string" ? e : "#NAME?"; } finally { deep--; }
      }
      return v;
    }
    function show(a) {
      var v; try { v = val(a); } catch (e) { return e; }
      if (typeof v !== "number") return esc(v);
      var f = fmt[a] || {}, dd = f.d, x = f.pct ? v * 100 : v;
      var s = dd == null ? String(Math.round(x * 1e6) / 1e6) : x.toFixed(dd);
      var q = s.split("."); if (f.th || f.vnd) q[0] = q[0].replace(/\B(?=(\d{3})+$)/g, ","); s = q.join(".");
      return s + (f.pct ? "%" : "") + (f.vnd ? " ₫" : "");
    }
    var ts = d.tasks || [], G = goalList(host, ts.map(function (t) { return t.t; }));
    function check() {
      G.set(ts.map(function (t) {
        if (t.border) return !!(bo.in && bo.out && prev);
        if (t.fmt) { var f = fmt[t.c] || {}; return Object.keys(t.fmt).every(function (k) { return k === "d" ? f.d === t.fmt.d : !!f[k] === t.fmt[k]; }); }
        var c = cells[t.c]; if (typeof c !== "string" || c[0] !== "=" || !/[A-N]\d/i.test(c)) return false;
        if (t.fn && c.toUpperCase().indexOf(t.fn) < 0) return false;
        var v = val(t.c); return typeof v === "number" && Math.abs(v - evalF(t.ans, val)) < 1e-6;
      }), d.why || "");
    }
    function draw() {
      var s = '<table><tr><th class="rh"></th>';
      for (var c = 0; c < d.cols; c++) s += "<th" + (cur[0] === cname(c) ? ' class="on"' : "") + ">" + cname(c) + "</th>";
      s += "</tr>";
      for (var r = 1; r <= d.rows; r++) {
        s += '<tr><th class="rh' + (+cur.slice(1) === r ? " on" : "") + '">' + r + "</th>";
        for (c = 0; c < d.cols; c++) { var a = cname(c) + r, v; try { v = val(a); } catch (e) { v = e; } s += '<td data-a="' + a + '" class="' + (a === cur && !prev ? "cur " : "") + (typeof v === "number" ? "n " : "") + ((d.bold || []).indexOf(r) >= 0 ? "h " : "") + (bo.in && inR(a) ? "bo-in" : "") + '">' + show(a) + "</td>"; }
        s += "</tr>";
      }
      tw.innerHTML = s + "</table>"; w.classList.toggle("nogrid", prev);
      tw.firstChild.classList.toggle("bo-out", !!bo.out);
      nb.textContent = cur; ip.value = cells[cur] == null ? "" : cells[cur];
      tw.querySelectorAll("td").forEach(function (t) { t.addEventListener("click", function () { cur = t.getAttribute("data-a"); draw(); }); });
      check();
    }
    function inR() { return true; }
    function commit() {
      var v = ip.value.trim(); if (v === "") delete cells[cur]; else cells[cur] = v[0] !== "=" && !isNaN(v.replace(",", ".")) ? +v.replace(",", ".") : v;
      draw(); var r = show(cur);
      if (/^#/.test(r)) { wrong++; m.className = "ix-msg bad"; m.innerHTML = "⚠️ " + r + " — kiểm tra lại dấu =, tên hàm, dấu ngoặc và địa chỉ ô."; IX.beep(false); } else if (!host._done) m.innerHTML = cur + " = <b>" + r + "</b>";
    }
    ip.addEventListener("keydown", function (e) { if (e.key === "Enter") { commit(); ip.blur(); } });
    var ok = btn("✓", commit); ok.title = "Nhập (Enter)"; w.querySelector(".fx").appendChild(ok);
    side.innerHTML = "<h4>🎯 Nhiệm vụ</h4>"; side.appendChild(G.el);
    side.insertAdjacentHTML("beforeend", '<p class="simnote">' + (d.tip || "Bấm chọn ô → gõ vào thanh công thức → Enter.") + "</p>");
    var m = msgBox(host); draw();
    return function () {
      ts.forEach(function (t) { cur = t.c || cur; if (t.border) { bo = { in: 1, out: 1 }; prev = true; draw(); } else if (t.fmt) { fmt[t.c] = t.fmt; draw(); } else { ip.value = t.ans; commit(); } });
    };
  };

  /* ===== quản lí trang tính ===== d.start, d.goal ===== */
  T.tabs = function (host, d) {
    var L = d.start.slice(), sel = 0, p = two(host), bar = el("div", "wtabs"), box = el("div", "pane"); box.style.minHeight = "200px";
    box.innerHTML = '<h4>📗 THXanh.xlsx</h4><p class="simnote">Bấm chọn một trang tính, rồi dùng các nút bên phải.</p>'; box.appendChild(bar); p[0].appendChild(box);
    p[1].innerHTML = "<h4>Nháy nút phải chuột ▸</h4>"; var row = el("div", "ctl"), ip = el("input", ""); ip.type = "text"; ip.setAttribute("aria-label", "Tên trang tính mới"); ip.placeholder = "Tên mới…"; p[1].appendChild(ip); row.style.marginTop = "9px";
    [["Rename", function () { if (ip.value.trim()) { L[sel] = ip.value.trim(); ip.value = ""; } else m.innerHTML = "✍️ Gõ tên mới vào ô phía trên trước."; }], ["Insert", function () { L.splice(sel, 0, "Sheet" + (L.length + 1)); }], ["Copy", function () { L.splice(sel + 1, 0, L[sel] + " (2)"); sel++; }], ["Delete", function () { if (L.length > 1) { L.splice(sel, 1); sel = Math.max(0, sel - 1); } }], ["◀ Move", function () { mv(-1); }], ["Move ▶", function () { mv(1); }]].forEach(function (x) { row.appendChild(btn(x[0], function () { if (L.length < 9 || x[0] === "Delete" || x[0] === "Rename") x[1](); draw(); }, "o")); });
    function mv(k) { var j = sel + k; if (j < 0 || j >= L.length) return; var t = L[sel]; L[sel] = L[j]; L[j] = t; sel = j; }
    p[1].appendChild(row);
    var G = goalList(host, d.goals.map(function (g) { return g[0]; })); p[1].appendChild(G.el); var m = msgBox(host);
    function draw() {
      bar.innerHTML = ""; L.forEach(function (t, i) { var b = el("button", i === sel ? "on" : "", esc(t)); b.addEventListener("click", function () { sel = i; draw(); }); bar.appendChild(b); });
      G.set(d.goals.map(function (g) { // [lời, "has"|"no"|"before", a, b]
        return g[1] === "has" ? L.indexOf(g[2]) >= 0 : g[1] === "no" ? L.indexOf(g[2]) < 0 : L.indexOf(g[2]) >= 0 && L.indexOf(g[2]) < L.indexOf(g[3]);
      }));
    }
    draw(); return function () { L = d.sol.slice(); sel = 0; draw(); };
  };

  /* ===== chạy thuật toán từng bước ===== */
  var fm = function (x) { return String(Math.round(x * 100) / 100).replace(".", ","); };
  var PROG = {
    sum: { in: [["a", 7], ["b", 5]], lines: [["Bắt đầu", "oval"], ["Nhập giá trị a, giá trị b", "io"], ["Tổng ← a + b", ""], ["Thông báo giá trị Tổng", "io"], ["Kết thúc", "oval"]],
      run: function (v, t) { t(0); t(1, { a: v.a, b: v.b }); v["Tổng"] = v.a + v.b; t(2, v); t(3, v, "Tổng là " + fm(v["Tổng"])); t(4, v); } },
    avg3: { in: [["Toán", 9], ["Văn", 8], ["Anh", 10]], lines: [["Bắt đầu", "oval"], ["Nhập điểm Toán, Văn, Anh", "io"], ["ĐTB ← (Toán + Văn + Anh) : 3", ""], ["ĐTB ≥ 8 ?", "if"], ["Đúng → Thông báo “Bạn được thưởng ngôi sao”", "io i1"], ["Sai → Thông báo “Bạn cố gắng lên nhé”", "io i1"], ["Kết thúc", "oval"]],
      run: function (v, t) { t(0); t(1, v); v["ĐTB"] = (v["Toán"] + v["Văn"] + v["Anh"]) / 3; t(2, v); t(3, v); if (v["ĐTB"] >= 8) t(4, v, "⭐ Bạn được thưởng ngôi sao"); else t(5, v, "💪 Bạn cố gắng lên nhé"); t(6, v); } },
    max: { in: [["a", 12], ["b", 20]], lines: [["Bắt đầu", "oval"], ["Nhập a, b", "io"], ["a > b ?", "if"], ["Đúng → Max ← a", "i1"], ["Sai → Max ← b", "i1"], ["Thông báo Max", "io"], ["Kết thúc", "oval"]],
      run: function (v, t) { t(0); t(1, v); t(2, v); if (v.a > v.b) { v.Max = v.a; t(3, v); } else { v.Max = v.b; t(4, v); } t(5, v, "Số lớn hơn là " + fm(v.Max)); t(6, v); } },
    cat: { in: [["Khoảng cách tới biên", 35]], lines: [["Bắt đầu", "oval"], ["Chưa chạm biên ?", "if"], ["Đúng → Di chuyển 10 bước, rồi quay lại kiểm tra", "i1"], ["Sai → Dừng lại", "i1"], ["Kết thúc", "oval"]],
      run: function (v, t) { var k = "Khoảng cách tới biên", n = 0; t(0, v); for (;;) { t(1, v); if (v[k] > 0 && n < 30) { v[k] = Math.max(0, v[k] - 10); n++; v["Số lần lặp"] = n; t(2, v, "🐱 Đi 10 bước (lần " + n + ")"); } else break; } t(3, v, "🛑 Chạm biên, dừng lại"); t(4, v); } },
    profit: { in: [["a", 250], ["b", 180]], lines: [["khi nhấn vào 🏁", "sc ev"], ["hỏi “Nhập số tiền bán:” và đợi → đặt a là trả lời", "sc se"], ["hỏi “Nhập số tiền mua vật liệu:” và đợi → đặt b là trả lời", "sc se"], ["nếu a > b hoặc a = b thì", "sc ct"], ["nói “Số tiền lãi là: ” và (a − b)", "sc lo i1"], ["còn không thì", "sc ct"], ["nói “Số tiền bị lỗ là: ” và (b − a)", "sc lo i1"]],
      run: function (v, t) { var a = v.a, b = v.b; t(0, {}); t(1, { a: a }); t(2, { a: a, b: b }); t(3, v); if (a >= b) t(4, v, "🐱 Số tiền lãi là: " + fm(a - b)); else { t(5, v); t(6, v, "🐱 Số tiền bị lỗ là: " + fm(b - a)); } } },
    circle: { in: [["R", 5]], lines: [["khi nhấn vào 🏁", "sc ev"], ["hỏi “Nhập bán kính:” và đợi → đặt R là trả lời", "sc se"], ["đặt C là 2 * 3.14 * R", "sc va"], ["đặt S là 3.14 * R * R", "sc va"], ["nói “Chu vi: ” và C", "sc lo"], ["nói “Diện tích: ” và S", "sc lo"]],
      run: function (v, t) { t(0, {}); t(1, v); v.C = 6.28 * v.R; t(2, v); v.S = 3.14 * v.R * v.R; t(3, v); t(4, v, "🐱 Chu vi: " + fm(v.C)); t(5, v, "🐱 Diện tích: " + fm(v.S)); } },
    gcd: { in: [["a", 18], ["b", 12]], lines: [["khi nhấn vào 🏁", "sc ev"], ["hỏi và đặt a, b", "sc se"], ["lặp lại cho đến khi a = b", "sc ct"], ["nếu a > b thì", "sc ct i1"], ["đặt a là a − b", "sc va i2"], ["còn không thì", "sc ct i1"], ["đặt b là b − a", "sc va i2"], ["nói “ƯCLN là ” và a", "sc lo"]],
      run: function (v, t) { v.a = Math.max(1, Math.floor(v.a)); v.b = Math.max(1, Math.floor(v.b)); t(0, {}); t(1, v); var n = 0; for (;;) { t(2, v); if (v.a === v.b || n++ > 200) break; t(3, v); if (v.a > v.b) { v.a -= v.b; t(4, v); } else { t(5, v); v.b -= v.a; t(6, v); } } t(7, v, "🐱 ƯCLN là " + v.a); } },
    bug: { fix: true, in: [["Số bí mật", 50], ["Đoán lần 1", 30], ["Đoán lần 2", 70], ["Đoán lần 3", 50]], lines: [["đặt số lần đoán là 0", "sc va"], ["hỏi “Em đoán số mấy?” và đợi", "sc se"], ["🔧 thay đổi số lần đoán một lượng 1", "sc va fixline"], ["lặp lại cho đến khi trả lời = số bí mật", "sc ct"], ["nói “Quá thấp” / “Quá cao”", "sc lo i1"], ["hỏi “Đoán lại nhé?” và đợi", "sc se i1"], ["thay đổi số lần đoán một lượng 1", "sc va i1"], ["nói “Hoan hô! Số lần đoán: ” và số lần đoán", "sc lo"]],
      run: function (v, t, fixed) { var g = [v["Đoán lần 1"], v["Đoán lần 2"], v["Đoán lần 3"]], s = v["Số bí mật"], c = 0, real = 1, i = 0; function V() { return { "trả lời": i < 3 && i >= 0 ? g[i] : "—", "số lần đoán (máy đếm)": c, "số lần đoán thật": real }; }
        t(0, { "số lần đoán (máy đếm)": 0 }); t(1, V()); if (fixed) { c++; t(2, V()); }
        for (;;) { t(3, V()); if (g[i] === s) break; t(4, V(), "🐱 " + (g[i] < s ? "Quá thấp" : "Quá cao")); i++; if (i > 2) { t(4, V(), "(hết dữ liệu thử — hãy cho một lần đoán bằng số bí mật)"); return; } real++; t(5, V()); c++; t(6, V()); }
        t(7, V(), "🐱 Hoan hô! Số lần đoán: " + c + (c === real ? " ✅ khớp thực tế" : " ❌ thực tế là " + real)); } }
  };
  IX.PROG = PROG;
  T.flow = function (host, d) {
    var P = PROG[d.prog], tr = [], at = -1, tm = null, fixed = false, p = two(host, "even"), pg = el("div", "prog"), side = p[1], runs = 0;
    p[0].appendChild(pg);
    var ls = P.lines.map(function (l) { var e = el("div", "pl " + l[1], l[0]); if (/fixline/.test(l[1])) e.style.display = "none"; pg.appendChild(e); return e; });
    side.innerHTML = "<h4>Đầu vào — em tự đổi số nhé</h4>"; var row = el("div", "ctl"), ips = P.in.map(function (x) {
      var l = el("label", "", esc(x[0]) + " "), i = el("input", "w"); i.type = "number"; i.value = (d.vals && d.vals[x[0]] != null) ? d.vals[x[0]] : x[1]; i.addEventListener("input", reset); l.appendChild(i); row.appendChild(l); return i;
    }); side.appendChild(row);
    var r2 = el("div", "ctl"), bS = btn("⏭ Từng bước", function () { stop(); step(); }), bR = btn("▶ Chạy hết", function () { stop(); if (at >= tr.length - 1) reset(); tm = setInterval(function () { if (!step()) stop(); }, 420); }, "o");
    r2.appendChild(bS); r2.appendChild(bR);
    if (P.fix) { var bF = btn("🔧 Sửa lỗi", function () { fixed = !fixed; bF.classList.toggle("on", fixed); ls.forEach(function (e, i) { if (/fixline/.test(P.lines[i][1])) e.style.display = fixed ? "" : "none"; }); reset(); }, "o"); r2.appendChild(bF); }
    side.appendChild(r2); var vt = el("table", "vars"), out = el("div", "outp"); out.style.marginTop = "10px"; side.appendChild(vt); side.appendChild(out); var m = msgBox(host); m.innerHTML = d.ask || "🎯 Đổi đầu vào, <b>dự đoán kết quả trước</b>, rồi chạy để kiểm tra (ít nhất 2 bộ số).";
    var seen = {};
    function stop() { clearInterval(tm); tm = null; }
    function reset() { stop(); at = -1; tr = []; var v = {}; P.in.forEach(function (x, i) { v[x[0]] = +ips[i].value || 0; }); P.run(v, function (l, vs, o) { tr.push([l, JSON.parse(JSON.stringify(vs || {})), o]); }, fixed); ls.forEach(function (e) { e.classList.remove("on"); }); vt.innerHTML = ""; out.textContent = "Kết quả hiện ở đây…"; }
    function step() {
      if (at >= tr.length - 1) return false; at++; var s = tr[at];
      ls.forEach(function (e, i) { e.classList.toggle("on", i === s[0]); });
      vt.innerHTML = Object.keys(s[1]).map(function (k) { return "<tr><td>" + esc(k) + "</td><td>" + (typeof s[1][k] === "number" ? fm(s[1][k]) : esc(s[1][k])) + "</td></tr>"; }).join("");
      out.textContent = tr.slice(0, at + 1).filter(function (x) { return x[2]; }).map(function (x) { return x[2]; }).join("\n") || "…"; out.scrollTop = 9999;
      if (at === tr.length - 1) { seen[ips.map(function (i) { return i.value; }).join() + fixed] = 1; runs = Object.keys(seen).length; if (runs >= 2) IX.done(host, true, d.why || "Em đã thử " + runs + " trường hợp."); }
      return at < tr.length - 1;
    }
    reset();
    return function () { while (step()) { /* */ } if (P.fix) bF.click(); else ips[0].value = +ips[0].value + 9; reset(); while (step()) { /* */ } };
  };

  /* ===== tìm kiếm tuần tự / nhị phân ===== d.mode, d.list, d.target ===== */
  T.search = function (host, d) {
    var L = d.list, bin = d.mode === "bin", lo, hi, n, over, bad, tg = d.target;
    var top = el("div", "ctl"), row = el("div", "crow"), m;
    top.innerHTML = "<span>Tìm:</span>"; var se = el("select"); se.setAttribute("aria-label", "Giá trị cần tìm"); se.style.cssText = "font-size:22px;font-weight:800;padding:5px 10px;border-radius:10px;border:2px solid var(--line);background:#fff";
    (d.targets || L).forEach(function (x) { var o = el("option", "", esc(x)); o.value = x; if (x === tg) o.selected = true; se.appendChild(o); }); top.appendChild(se);
    se.addEventListener("change", function () { tg = isNaN(se.value) ? se.value : +se.value; init(); });
    var cnt = el("span", "big-n", ""), log = el("div", "loglist"); top.appendChild(cnt); host.appendChild(top); host.appendChild(row); host.appendChild(log); log.style.maxHeight = "190px"; m = msgBox(host);
    var cs;
    function cmp(a, b) { return typeof a === "number" ? a - b : a.localeCompare(b, "vi"); }
    function init() {
      lo = 0; hi = L.length - 1; n = 0; over = false; bad = 0; row.innerHTML = ""; log.innerHTML = ""; cnt.textContent = "So sánh: 0";
      m.className = "ix-msg"; m.innerHTML = bin ? "👆 Bấm lật thẻ ở <b>vị trí giữa</b> của vùng còn sáng." : "👆 Lật lần lượt từng thẻ, bắt đầu từ thẻ số 1.";
      cs = L.map(function (x, i) { var b = el("button", "cd", "<small>" + (i + 1) + "</small>?"); b.addEventListener("click", function () { tap(i); }); row.appendChild(b); return b; });
    }
    function open(i, hit) { cs[i].classList.add("up"); if (hit) cs[i].classList.add("hit"); cs[i].innerHTML = "<small>" + (i + 1) + "</small>" + esc(L[i]); }
    function fin(found, i) { over = true; IX.done(host, !bad, found ? "Tìm thấy <b>" + esc(tg) + "</b> ở vị trí " + (i + 1) + " sau <b>" + n + "</b> lần so sánh." : "Không có <b>" + esc(tg) + "</b> trong danh sách — biết chắc sau <b>" + n + "</b> lần so sánh."); m.className = "ix-msg good"; m.innerHTML = (found ? "🎉 Tìm thấy <b>" + esc(tg) + "</b> ở vị trí " + (i + 1) : "🚫 Hết vùng tìm kiếm: không có <b>" + esc(tg) + "</b>") + " · " + n + " lần so sánh. Hãy đổi giá trị cần tìm và thử lại!"; }
    function tap(i) {
      if (over || cs[i].classList.contains("up") || cs[i].classList.contains("out")) return;
      var want = bin ? Math.floor((lo + hi) / 2) : lo;
      if (i !== want) { bad++; IX.shake(cs[i]); m.className = "ix-msg bad"; m.innerHTML = bin ? "🤔 Vị trí giữa = phần nguyên của (" + (lo + 1) + " + " + (hi + 1) + ") : 2 = <b>?</b>" : "🤔 Tìm <b>tuần tự</b> thì phải lật thẻ kế tiếp, không nhảy cóc."; return; }
      n++; cnt.textContent = "So sánh: " + n; var c = cmp(tg, L[i]); open(i, c === 0); IX.beep(true);
      log.insertAdjacentHTML("beforeend", "<div>Lần " + n + ": thẻ " + (i + 1) + " là <b>" + esc(L[i]) + "</b> → " + (c === 0 ? "đúng rồi! ✅" : bin ? (c < 0 ? esc(tg) + " đứng <b>trước</b> → tìm nửa trước" : esc(tg) + " đứng <b>sau</b> → tìm nửa sau") : "chưa đúng, còn thẻ thì tìm tiếp") + "</div>"); log.scrollTop = 9999;
      if (c === 0) return fin(true, i);
      if (bin) { if (c < 0) hi = i - 1; else lo = i + 1; cs.forEach(function (x, k) { if (k < lo || k > hi) x.classList.add("out"); }); } else lo++;
      if (lo > hi) return fin(false);
      m.className = "ix-msg"; m.innerHTML = bin ? "👉 Vùng còn lại: vị trí " + (lo + 1) + " → " + (hi + 1) + ". Thẻ giữa là thẻ nào?" : "👉 Lật thẻ tiếp theo.";
    }
    init(); return function () { while (!over) tap(bin ? Math.floor((lo + hi) / 2) : lo); };
  };

  /* ===== sắp xếp nổi bọt / chọn ===== d.mode, d.list ===== học sinh quyết định đổi chỗ hay giữ ===== */
  T.sorter = function (host, d) {
    var A, i, j, sw, cp, bad, over, sel = d.mode === "sel", p = two(host), bars = el("div", "bars"), row = el("div", "ctl"), ask = el("div", "ix-q"); ask.style.fontSize = "26px"; ask.style.margin = "10px 0";
    p[0].appendChild(bars); p[0].appendChild(ask); row.style.justifyContent = "center"; p[0].appendChild(row);
    var bY = btn("🔄 Đổi chỗ", function () { ans(true); }), bN = btn("✋ Giữ nguyên", function () { ans(false); }, "o"), rnd = btn("🎲 Dãy khác", function () { init(IX.shuffle(A)); }, "o");
    [bY, bN, rnd].forEach(function (b) { row.appendChild(b); });
    p[1].innerHTML = "<h4>Nhật kí sắp xếp <span class='simnote'>(tăng dần)</span></h4>"; var log = el("div", "loglist"), st = el("div", "simnote"); p[1].appendChild(log); p[1].appendChild(st); var m = msgBox(host);
    function init(a) { A = a.slice(); sw = cp = bad = 0; over = false; log.innerHTML = "<div>Bắt đầu: <b>" + A.join(" ") + "</b></div>"; if (sel) { i = 0; j = 1; } else { i = 0; j = A.length - 1; } m.className = "ix-msg"; m.innerHTML = sel ? "Xét vị trí 1: so sánh nó với <b>từng phần tử phía sau</b>." : "Xét từ <b>cuối dãy lên đầu</b>: so sánh hai phần tử liền kề, phần tử nhỏ “nổi” lên."; draw(); }
    function pr() { return sel ? [i, j] : [j - 1, j]; }
    function draw() {
      var q = pr(), mx = Math.max.apply(0, A); bars.innerHTML = "";
      A.forEach(function (v, k) { var b = el("div", "bar1" + (over || k < i ? " fin" : k === q[0] || k === q[1] ? " cmp" : ""), v); b.style.height = 50 + v / mx * 165 + "px"; bars.appendChild(b); });
      ask.innerHTML = over ? "✅ Dãy đã sắp xếp: " + A.join(" · ") : "So sánh <b>" + A[q[0]] + "</b> và <b>" + A[q[1]] + "</b>: cần làm gì?";
      bY.disabled = bN.disabled = over; st.textContent = "So sánh: " + cp + " · Đổi chỗ: " + sw;
    }
    function ans(y) {
      if (over) return; var q = pr(), need = A[q[0]] > A[q[1]];
      if (y !== need) { bad++; IX.shake(ask); m.className = "ix-msg bad"; m.innerHTML = "🤔 Sắp xếp <b>tăng dần</b>: số nhỏ phải đứng trước. Nhìn lại hai cột màu cam!"; return; }
      cp++; if (need) { var t = A[q[0]]; A[q[0]] = A[q[1]]; A[q[1]] = t; sw++; } IX.beep(true); m.className = "ix-msg"; m.innerHTML = "👍 Đúng! Tiếp tục nào.";
      var end = false; if (sel) { j++; if (j >= A.length) { i++; j = i + 1; end = true; } } else { j--; if (j <= i) { i++; j = A.length - 1; end = true; } }
      if (end) { log.insertAdjacentHTML("beforeend", "<div>Hết vòng " + i + ": <b>" + A.join(" ") + "</b></div>"); log.scrollTop = 9999; }
      if (i >= A.length - 1) { over = true; draw(); IX.done(host, !bad, cp + " lần so sánh, " + sw + " lần đổi chỗ."); return; }
      draw();
    }
    init(d.list); return function () { while (!over) { var q = pr(); ans(A[q[0]] > A[q[1]]); } };
  };

  /* ===== bọ rùa vẽ hình ===== d.fields: ["n","s","g"], d.goals [[n, lời]] ; d.auto: góc = 360/n ===== */
  T.turtle = function (host, d) {
    var p = two(host, "even"), cv = el("canvas", "tur"), v = { n: d.n || 3, s: d.s || 150, g: d.g || 120 }, tm; cv.width = 560; cv.height = 400; p[0].appendChild(cv);
    p[1].innerHTML = "<h4>🐞 Chương trình</h4>"; var pg = el("div", "prog"); p[1].appendChild(pg); var ip = {};
    function num(k) { var i = el("input", "w"); i.type = "number"; i.value = v[k]; i.style.cssText = "width:78px;padding:1px 8px;font-size:20px;color:#12233b;display:inline-block"; i.setAttribute("aria-label", { n: "số lần lặp", s: "số bước", g: "góc quay" }[k]); ip[k] = i; return i; }
    function line(c, a, k, b) { var e = el("div", "pl sc " + c, a); if (k) e.appendChild(num(k)); if (b) e.appendChild(document.createTextNode(b)); pg.appendChild(e); }
    line("ev", "khi nhấn vào 🏁"); line("pe", "đặt bút, xoá tất cả");
    if (d.auto) { line("se", "hỏi “Số cạnh?” → đặt số cạnh = ", "n"); line("va", "đặt độ dài = 900 / số cạnh"); line("va", "đặt góc = 360 / số cạnh"); line("ct", "lặp lại (số cạnh) lần"); line("", "di chuyển (độ dài) bước"); line("", "xoay ↺ (góc) độ"); }
    else { line("ct", "lặp lại ", "n", " lần"); line("", "di chuyển ", "s", " bước"); line("", "xoay ↺ ", "g", " độ"); line("ct", "đợi 1 giây"); }
    [].slice.call(pg.children).slice(d.auto ? 6 : 3).forEach(function (e) { e.classList.add("i1"); });
    var r = el("div", "ctl"); r.style.margin = "10px 0"; r.appendChild(btn("🏁 Chạy", function () { go(false); })); p[1].appendChild(r);
    var got = d.goals.map(function () { return false; }), G = goalList(host, d.goals.map(function (x) { return x[1]; })); p[1].appendChild(G.el); var m = msgBox(host), c = cv.getContext("2d");
    function go(fast) {
      clearInterval(tm); var n = Math.max(1, Math.min(60, Math.round(+ip.n.value || 0))), s = d.auto ? 900 / n : Math.min(400, +ip.s.value || 0), g = d.auto ? 360 / n : +ip.g.value || 0;
      var x = 0, y = 0, a = 0, P = [[0, 0]]; for (var i = 0; i < n; i++) { x += s * Math.cos(a); y -= s * Math.sin(a); a += g * Math.PI / 180; P.push([x, y]); }
      var X = P.map(function (q) { return q[0]; }), Y = P.map(function (q) { return q[1]; }), w = Math.max.apply(0, X) - Math.min.apply(0, X), h = Math.max.apply(0, Y) - Math.min.apply(0, Y), k = Math.min(1.15, 500 / (w || 1), 330 / (h || 1)), ox = 280 - k * (Math.max.apply(0, X) + Math.min.apply(0, X)) / 2, oy = 200 - k * (Math.max.apply(0, Y) + Math.min.apply(0, Y)) / 2;
      function dr(t) { c.clearRect(0, 0, 560, 400); c.lineWidth = 6; c.lineCap = c.lineJoin = "round"; c.strokeStyle = "#1f6f8b"; c.beginPath(); for (var i = 0; i <= t; i++) c[i ? "lineTo" : "moveTo"](ox + k * P[i][0], oy + k * P[i][1]); c.stroke(); c.font = "34px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("🐞", ox + k * P[t][0], oy + k * P[t][1]); }
      function fin() {
        var closed = Math.hypot(x, y) < 1.5 && Math.abs(Math.abs(n * g) - 360) < 0.5 && n >= 3 && s > 0, nm = { 3: "tam giác đều", 4: "hình vuông", 5: "ngũ giác đều", 6: "lục giác đều" }[n] || "đa giác đều " + n + " cạnh";
        m.className = "ix-msg" + (closed ? "" : " bad"); m.innerHTML = closed ? "🎉 Bọ rùa đã đi hết một <b>" + nm + "</b> (tổng góc quay " + n + " × " + fm(g) + "° = 360°)." : "🤔 Chưa thành đa giác đều. Gợi ý: đi hết một vòng thì tổng góc quay là 360°, nên góc = 360 : số cạnh.";
        d.goals.forEach(function (q, i) { if (closed && (q[0] === n || q[0] === "x" && n > 6)) got[i] = true; }); G.set(got, "Số lần lặp × góc quay = 360°.");
      }
      if (fast) { dr(n); fin(); return; } var t = 0; dr(0); tm = setInterval(function () { t++; dr(t); if (t >= n) { clearInterval(tm); fin(); } }, Math.max(60, 380 - n * 18));
    }
    c.font = "24px sans-serif"; c.textAlign = "center"; c.fillStyle = "#3d5573"; c.fillText("Bấm 🏁 Chạy để xem bọ rùa di chuyển", 280, 200);
    return function () { d.goals.forEach(function (q) { var n = q[0] === "x" ? 9 : q[0]; ip.n.value = n; if (ip.g) ip.g.value = 360 / n; go(true); }); };
  };

  /* ===== trò chơi đoán số ===== */
  T.guess = function (host, d) {
    var N = d.max || 100, sec, lo, hi, n, over, p = two(host, "even"), a = el("div", "pane");
    a.innerHTML = '<h4>🎲 Máy đã nghĩ một số từ 1 đến ' + N + '</h4><div class="ctl"><input type="number" class="m" aria-label="Số em đoán" placeholder="Em đoán…"></div><div class="big-n"></div>'; p[0].appendChild(a);
    var ip = a.querySelector("input"), say = a.querySelector(".big-n"); a.querySelector(".ctl").appendChild(btn("Đoán!", go)); a.querySelector(".ctl").appendChild(btn("Ván mới", init, "o"));
    p[1].innerHTML = "<h4>Vùng còn có thể</h4>"; var bar = el("div", "", ""), log = el("div", "loglist"); bar.style.cssText = "position:relative;height:30px;border-radius:12px;background:var(--paper-2);overflow:hidden;margin-bottom:10px"; p[1].appendChild(bar); p[1].appendChild(log); log.style.maxHeight = "230px"; var m = msgBox(host);
    ip.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    function init() { sec = 1 + Math.floor(Math.random() * N); lo = 1; hi = N; n = 0; over = false; log.innerHTML = ""; say.textContent = "🤔 ?"; if (!host._done) m.innerHTML = d.ask || "🎯 Đoán trúng trong <b>không quá 7 lần</b>. Có chiến thuật nào chắc chắn thắng không?"; paint(); }
    function paint() { bar.innerHTML = '<i style="position:absolute;top:0;bottom:0;background:var(--green);left:' + (lo - 1) / N * 100 + "%;width:" + (hi - lo + 1) / N * 100 + '%"></i>'; }
    function go() {
      var g = Math.round(+ip.value); if (over || !(g >= 1 && g <= N)) return; n++;
      if (g === sec) { over = true; say.textContent = "🎉 HOAN HÔ!"; lo = hi = g; log.insertAdjacentHTML("beforeend", "<div>Lần " + n + ": " + g + " → <b>đúng!</b></div>"); if (n <= 7) { IX.done(host, true, "Đoán trúng sau " + n + " lần. " + (d.why || "")); } else { m.innerHTML = "Trúng sau " + n + " lần. Thử ván mới với mẹo: luôn đoán <b>số ở giữa</b> vùng màu xanh!"; } }
      else { var low = g < sec; say.textContent = low ? "⬆️ Quá thấp!" : "⬇️ Quá cao!"; if (low) lo = Math.max(lo, g + 1); else hi = Math.min(hi, g - 1); log.insertAdjacentHTML("beforeend", "<div>Lần " + n + ": " + g + " → " + (low ? "quá thấp" : "quá cao") + " · còn " + lo + "–" + hi + "</div>"); IX.beep(true); }
      log.scrollTop = 9999; paint(); ip.value = "";
    }
    init(); return function () { while (!over) { ip.value = Math.floor((lo + hi) / 2); go(); } };
  };

  /* ===== biểu thức và kiểu dữ liệu ===== */
  T.expr = function (host) {
    var p = two(host, "even"), a = el("div", "pane", '<h4>Đổi giá trị của biến</h4><div class="ctl"><label>m <input class="w" type="number" value="23"></label><label>n <input class="w" type="number" value="45"></label></div><div class="ctl"><label>tên <input class="m" type="text" value="An"></label></div><p class="simnote">Biến đổi thì kết quả đổi. Số <b>2</b>, chữ <b>“Xin chào ”</b> là hằng — luôn giữ nguyên.</p>');
    p[0].appendChild(a); p[1].innerHTML = '<h4>Biểu thức → kết quả → kiểu</h4><table class="vars"></table>'; var ip = a.querySelectorAll("input"), t = p[1].querySelector("table"), m = msgBox(host), ch = {}; m.innerHTML = "🎯 Tìm m, n để <b>m &gt; n</b> cho kết quả <b>đúng</b>, rồi đổi để nó thành <b>sai</b>.";
    function go() {
      var x = +ip[0].value || 0, y = +ip[1].value || 0, s = ip[2].value; ch[x > y] = 1;
      t.innerHTML = [["m + n", x + y, "Số"], ["(m + n) * 2", (x + y) * 2, "Số"], ["kết hợp “Xin chào ” và tên", "“Xin chào " + esc(s) + "”", "Xâu kí tự"], ["độ dài của tên", s.length, "Số"], ["m &gt; n", x > y ? "đúng (true)" : "sai (false)", "Lôgic"], ["(m &gt; n) và (n &gt; 0)", x > y && y > 0 ? "đúng (true)" : "sai (false)", "Lôgic"]].map(function (r) { return "<tr><td style='width:46%'>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("");
      if (ch[true] && ch[false]) IX.done(host, true, "Phép so sánh luôn cho kết quả kiểu <b>lôgic</b>: đúng hoặc sai.");
    }
    ip.forEach(function (i) { i.addEventListener("input", go); }); go(); return function () { ip[0].value = 99; go(); };
  };

  /* ===== danh sách tự đánh số ===== */
  T.autolist = function (host, d) {
    var L = d.items.slice(), md = "num", ch = {}, p = two(host), a = el("div", "pane"); a.style.minHeight = "300px"; p[0].appendChild(a);
    p[1].innerHTML = "<h4>🎛 Công cụ</h4>"; var s = seg("Kiểu", [["bullet", "• Dấu đầu dòng"], ["num", "1. Thứ tự"], ["abc", "a) Thứ tự"]], function () { return md; }, function (v) { md = v; ch.k = 1; draw(); }); p[1].appendChild(s);
    var ip = el("input"); ip.type = "text"; ip.placeholder = "Mục mới…"; ip.setAttribute("aria-label", "Mục mới"); p[1].appendChild(ip); var r = el("div", "ctl"); r.style.margin = "9px 0"; var b = btn("＋ Chèn vào giữa", function () { L.splice(Math.floor(L.length / 2), 0, ip.value.trim() || "Mục mới"); ip.value = ""; ch.a = 1; draw(); }); r.appendChild(b); p[1].appendChild(r);
    var G = goalList(host, ["Đổi kiểu danh sách", "Chèn thêm một mục vào giữa", "Xoá một mục (bấm ✕)"]); p[1].appendChild(G.el); msgBox(host);
    function draw() { a.innerHTML = "<h4>" + d.title + "</h4>"; L.forEach(function (x, i) { var e = el("div", "ctl", '<span style="width:44px;color:var(--coral);font-weight:800;text-align:right">' + (md === "bullet" ? "•" : md === "num" ? i + 1 + "." : "abcdefghijklmnop"[i] + ")") + '</span><span style="flex:1">' + esc(x) + "</span>"), c = el("button", "seg", "✕"); c.setAttribute("aria-label", "Xoá mục " + (i + 1)); c.addEventListener("click", function () { L.splice(i, 1); ch.d = 1; draw(); }); e.appendChild(c); a.appendChild(e); }); G.set([ch.k, ch.a, ch.d], "Số thứ tự <b>tự cập nhật</b> — em không phải gõ lại số nào!"); }
    draw(); return function () { s.querySelectorAll("button")[0].click(); b.click(); a.querySelector("button").click(); };
  };

  IX.start();
})();
