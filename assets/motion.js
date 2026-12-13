/* Rung site motion. Everything here is decoration: the page reads fine without it.
   Honours "reduce motion" by showing final states without animating. */
(function () {
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };

  function count(el, to, ms, fmt) {
    if (!el) return;
    fmt = fmt || function (n) { return Math.round(n).toLocaleString("en-US"); };
    var from = parseFloat(el.getAttribute("data-v") || "0");
    el.setAttribute("data-v", to);
    if (RM) { el.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  // run fn while el is on screen (fn gets a "still visible" check)
  function whenVisible(el, fn, opts) {
    if (!el) return;
    var vis = false, started = false;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        vis = e.isIntersecting;
        if (vis && !started) { started = true; fn(function () { return vis; }); }
        if (opts && opts.once && vis) io.disconnect();
      });
    }, { threshold: (opts && opts.threshold) || 0.25 });
    io.observe(el);
  }

  /* header turns solid after scrolling */
  var hdr = $(".hdr");
  if (hdr && hdr.classList.contains("on-sky")) {
    var onScroll = function () { hdr.classList.toggle("solid", window.scrollY > 40); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* reveal on scroll */
  if (RM) { $$(".reveal").forEach(function (e) { e.classList.add("in"); }); }
  else {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (e) { rio.observe(e); });
  }

  /* ---------- hero scene ---------- */
  var scene = $("#scene");
  if (scene) {
    var shoppers = $$(".who", scene), flows = $$(".flow", scene), out = $("#flowOut", scene), core = $(".core", scene);
    var val = $("#heroVal"), bars = $$(".bars i", scene), note = $("#heroNote");
    var NOTES = [
      ["Order recovered", "Checkout finished through a Rung link after one question about delivery."],
      ["Reorder placed", "Shopper reordered before running out, using a discount you approved."],
      ["Question answered", "Sizing question answered in seconds. The order went through the same evening."]
    ];
    var ADD = [164, 92, 128];
    if (RM) {
      bars.forEach(function (b) { b.style.transform = "scaleX(1)"; });
      val.textContent = money(ADD.reduce(function (a, b) { return a + b; }, 0));
      note.classList.add("show");
    } else {
      whenVisible(scene, async function (visible) {
        var total = 0, round = 0;
        while (true) {
          for (var i = 0; i < shoppers.length; i++) {
            while (!visible() || document.hidden) await wait(400);
            shoppers.forEach(function (s) { s.classList.remove("lit"); });
            shoppers[i].classList.add("lit");
            var f = flows[i]; f.classList.remove("go"); void f.getBoundingClientRect(); f.classList.add("go");
            await wait(1100);
            core.classList.add("hit"); setTimeout(function () { core.classList.remove("hit"); }, 400);
            out.classList.remove("go"); void out.getBoundingClientRect(); out.classList.add("go");
            await wait(700);
            note.classList.remove("show");
            await wait(250);
            $("#heroNoteT").textContent = NOTES[i][0];
            $("#heroNoteP").textContent = NOTES[i][1];
            note.classList.add("show");
            total += ADD[i]; count(val, total, 900, money);
            if (bars[i]) bars[i].style.transform = "scaleX(1)";
            if (i === shoppers.length - 1 && bars[3]) bars[3].style.transform = "scaleX(1)";
            await wait(1900);
          }
          round++;
          await wait(1200);
          total = 0; count(val, 0, 600, money);
          bars.forEach(function (b) { b.style.transform = "scaleX(0)"; });
          note.classList.remove("show");
          await wait(900);
        }
      }, { threshold: 0.1 });
    }
  }

  /* ---------- how it works cards ---------- */
  var c1 = $("#hw1"), c2 = $("#hw2"), c3 = $("#hw3");
  function loopCard(el, run) {
    if (!el) return;
    if (RM) { run(true); return; }
    whenVisible(el, async function (visible) { while (true) { while (!visible() || document.hidden) await wait(400); await run(false); } });
  }
  loopCard(c1, async function (instant) {
    var rows = $$(".rowi", c1);
    if (instant) { rows.forEach(function (r) { r.classList.add("done"); r.querySelector(".st").textContent = "Synced"; }); return; }
    rows.forEach(function (r) { r.classList.remove("done"); r.querySelector(".st").textContent = "Waiting"; });
    await wait(500);
    for (var i = 0; i < rows.length; i++) { await wait(650); rows[i].classList.add("done"); rows[i].querySelector(".st").textContent = "Synced"; }
    await wait(3200);
  });
  loopCard(c2, async function (instant) {
    var t = $$(".tg", c2), st = $$(".ost", c2);
    if (instant) { t.forEach(function (x, i) { if (i < 2) x.classList.add("on"); }); return; }
    t.forEach(function (x) { x.classList.remove("on"); }); st.forEach(function (s) { s.textContent = "Off"; });
    await wait(600);
    for (var i = 0; i < t.length - 1; i++) { await wait(900); t[i].classList.add("on"); st[i].textContent = "Approved"; }
    await wait(3400);
  });
  loopCard(c3, async function (instant) {
    var o = $$(".ord", c3), v = $("#hw3v"), n = $("#hw3n"), amts = [58, 96, 41];
    if (instant) { o.forEach(function (x) { x.classList.add("show"); }); v.textContent = money(195); n.textContent = "3"; return; }
    o.forEach(function (x) { x.classList.remove("show"); }); count(v, 0, 300, money); count(n, 0, 300);
    await wait(700);
    var sum = 0;
    for (var i = 0; i < o.length; i++) { await wait(900); o[i].classList.add("show"); sum += amts[i]; count(v, sum, 700, money); count(n, i + 1, 500); }
    await wait(3200);
  });

  /* ---------- how it talks: one example thread, typed out on a loop ---------- */
  var TALK = [
    ["sys", "Checkout left 30 minutes ago"],
    ["out", "Hi Priya, it’s Lumen Skin. Your vitamin C serum is still in your cart. Any questions before you check out?"],
    ["in", "How long does shipping take?"],
    ["out", "Orders ship in 1 to 2 business days. Here’s your cart, saved just as you left it."],
    ["in", "Perfect, ordering now"],
    ["evt", "<i>✓</i> Order placed through a Rung link"]
  ];
  var thread = $("#thread");
  if (thread) {
    var add = function (cls, html) { var d = document.createElement("div"); d.className = "b " + cls; d.innerHTML = html; thread.appendChild(d); return d; };
    if (RM) { TALK.forEach(function (m) { add(m[0], m[1]); }); }
    else whenVisible(thread, async function (visible) {
      while (true) {
        thread.innerHTML = "";
        for (var k = 0; k < TALK.length; k++) {
          var m = TALK[k];
          while (!visible() || document.hidden) await wait(300);
          if (m[0] === "out") {
            var ty = document.createElement("div"); ty.className = "typing"; ty.innerHTML = "<span></span><span></span><span></span>";
            thread.appendChild(ty); await wait(900 + m[1].length * 8); ty.remove();
            add("out", m[1]); await wait(1100 + m[1].length * 18);
          } else if (m[0] === "in") { await wait(500); add("in", m[1]); await wait(1300); }
          else { add(m[0], m[1]); await wait(1000); }
        }
        await wait(4200);
        thread.classList.add("fadeout"); await wait(600); thread.classList.remove("fadeout");
      }
    }, { threshold: 0.3 });
  }

  /* ---------- rules visuals ---------- */
  var stopv = $("#stopv");
  loopCard(stopv, async function (instant) {
    var b = $$(".b", stopv);
    if (instant) { b.forEach(function (x) { x.classList.add("show"); }); return; }
    b.forEach(function (x) { x.classList.remove("show"); });
    for (var i = 0; i < b.length; i++) { await wait(i ? 1300 : 700); b[i].classList.add("show"); }
    await wait(3600);
  });
  /* ---------- dashboard ---------- */
  var dash = $("#dash");
  if (dash) {
    var go = function () {
      count($("#t1"), 18240, 1600, money); count($("#t2"), 412, 1600); count($("#t3"), 156, 1600); count($("#t4"), 9, 1200);
      $(".chart", dash).classList.add("go");
    };
    if (RM) go(); else whenVisible(dash, go, { once: true, threshold: 0.3 });
    var FEED = [
      ["Maya R.", "Asked about refills, got her link", "Reorder", "", "#ffd8a8"],
      ["Dev P.", "Finished checkout after a shipping question", "Recovered", "g", "#cfe3ff"],
      ["Ana L.", "Wants to change her order address", "With team", "a", "#ffc9de"],
      ["Chris T.", "Thanks! Ordering the bigger bag now", "Recovered", "g", "#d6f5c4"],
      ["Sofia M.", "Which shade suits dry skin?", "Answering", "", "#e6dcff"],
      ["Sam K.", "Cart saved, coming back after payday", "Follow-up", "", "#ffe9a8"]
    ];
    var feed = $("#convs"), fi = 0;
    var push = function () {
      var f = FEED[fi++ % FEED.length], d = document.createElement("div"); d.className = "cv";
      d.innerHTML = '<span class="av" style="background:' + f[4] + '">' + f[0][0] + '</span><div><b>' + f[0] + '</b><span>' + f[1] + '</span></div><em class="st ' + f[3] + '">' + f[2] + '</em>';
      feed.insertBefore(d, feed.firstChild); while (feed.children.length > 5) feed.removeChild(feed.lastChild);
    };
    for (var k = 0; k < 4; k++) push();
    if (!RM) whenVisible(dash, async function (visible) { while (true) { await wait(2600); if (visible() && !document.hidden) push(); } }, { threshold: 0.2 });
  }
})();
