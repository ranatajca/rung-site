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

  /* ---------- plays: tabs + phone thread ---------- */
  var PLAYS = [
    { store: "Kettle & Oat", kind: "Food & drink", av: "#ffd8a8", msgs: [
      ["sys", "Checkout left 40 minutes ago"],
      ["out", "Hi Jordan, it’s Kettle & Oat. Your oat bundle is still in your cart. Anything I can help with before you check out?"],
      ["in", "Does the subscription lock me in?"],
      ["out", "Not at all. You can pause or cancel any time from your account. Want me to send your cart back over?"],
      ["in", "Yes please"],
      ["out", "Here it is, saved just as you left it. Tap to finish checking out."],
      ["evt", "<i>✓</i> Order placed through a Rung link"] ] },
    { store: "Lumen Skin", kind: "Beauty", av: "#ffc9de", msgs: [
      ["sys", "Day 26 since last order"],
      ["out", "Hi Priya, Lumen Skin here. Your vitamin C serum usually lasts about a month. Want me to set another one aside?"],
      ["in", "Oh good timing, I’m nearly out"],
      ["out", "This week there’s 10% off reorders. Here’s your link with the code already applied."],
      ["in", "Done, thank you!"],
      ["evt", "<i>✓</i> Reorder placed with a discount you approved"] ] },
    { store: "Northline Apparel", kind: "Apparel", av: "#cfe3ff", msgs: [
      ["in", "Do the trail pants run small? I’m usually a 32"],
      ["out", "They’re true to size with a slim leg, so a 32 is the one to go for. Want me to add them to your cart in black?"],
      ["in", "Grey actually. And how fast is shipping?"],
      ["out", "Grey it is. Orders ship in 1 to 2 business days. Here’s your cart with the 32 in grey ready to go."],
      ["evt", "<i>✓</i> Order placed through a Rung link"] ] },
    { store: "Tallgrass Pet Co.", kind: "Pets", av: "#d6f5c4", msgs: [
      ["in", "My dog got an upset stomach after the new chicken treats. What should I do?"],
      ["out", "I’m sorry to hear that. I’m passing this to our team right now so a person can help. If your dog seems unwell, please call your vet."],
      ["evt", "→ Handed to the Tallgrass team. Rung stays quiet on this thread."],
      ["in", "Thank you"] ] }
  ];
  var tabsEl = $("#tabs"), thread = $("#thread");
  if (tabsEl && thread) {
    var tabs = $$(".tab", tabsEl), cur = -1, token = 0, playsVisible = false, userPicked = false;
    var setHead = function (p) { $("#phStore").textContent = p.store; $("#phKind").textContent = p.kind + " · example store"; var a = $("#phAv"); a.textContent = p.store[0]; a.style.background = p.av; };
    var add = function (cls, html) { var d = document.createElement("div"); d.className = "b " + cls; d.innerHTML = html; thread.appendChild(d); while (thread.children.length > 9) thread.removeChild(thread.firstChild); return d; };
    var typing = function (dir) { var d = document.createElement("div"); d.className = "typing" + (dir === "in" ? " in" : ""); d.innerHTML = "<span></span><span></span><span></span>"; thread.appendChild(d); return d; };
    var duration = function (p) { return p.msgs.reduce(function (s, m) { return s + (m[0] === "out" || m[0] === "in" ? 1400 + m[1].length * 14 : 900); }, 0) + 2600; };
    async function play(i) {
      var my = ++token, p = PLAYS[i];
      cur = i;
      tabs.forEach(function (t, k) { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", k === i ? "true" : "false"); });
      tabs[i].style.setProperty("--dur", duration(p) + "ms");
      var pr = tabs[i].querySelector(".prog"); pr.style.animation = "none"; void pr.offsetWidth; pr.style.animation = "";
      setHead(p); thread.innerHTML = "";
      if (RM) { p.msgs.forEach(function (m) { add(m[0], m[1]); }); return; }
      for (var k = 0; k < p.msgs.length; k++) {
        var m = p.msgs[k];
        while (!playsVisible || document.hidden) { tabsEl.classList.add("paused"); await wait(300); if (my !== token) return; }
        tabsEl.classList.remove("paused");
        if (m[0] === "out" || m[0] === "in") {
          var ty = typing(m[0]); await wait(700 + m[1].length * 9); if (my !== token) return; ty.remove();
          add(m[0], m[1]); await wait(700 + m[1].length * 5);
        } else { add(m[0], m[1]); await wait(900); }
        if (my !== token) return;
      }
      await wait(2200);
      if (my === token && !userPicked) play((i + 1) % PLAYS.length);
      else if (my === token) { userPicked = false; play((i + 1) % PLAYS.length); }
    }
    tabs.forEach(function (t, k) { t.addEventListener("click", function () { userPicked = true; play(k); }); });
    whenVisible($("#plays"), function () { play(0); }, { threshold: 0.3 });
    new IntersectionObserver(function (es) { es.forEach(function (e) { playsVisible = e.isIntersecting; }); }, { threshold: 0.2 }).observe($("#plays"));
  }

  /* ---------- rules visuals ---------- */
  var stopv = $("#stopv");
  loopCard(stopv, async function (instant) {
    var b = $$(".b", stopv);
    if (instant) { b.forEach(function (x) { x.classList.add("show"); }); return; }
    b.forEach(function (x) { x.classList.remove("show"); });
    for (var i = 0; i < b.length; i++) { await wait(i ? 1100 : 500); b[i].classList.add("show"); }
    await wait(3000);
  });
  var meter = $("#meter");
  loopCard(meter, async function (instant) {
    var bar = $("i", meter), lab = $("#meterN"), steps = [1, 2, 3];
    if (instant) { bar.style.width = "100%"; lab.textContent = "3 of 3"; return; }
    bar.style.width = "0"; lab.textContent = "0 of 3"; await wait(600);
    for (var i = 0; i < steps.length; i++) { await wait(1000); bar.style.width = (steps[i] / 3 * 100) + "%"; lab.textContent = steps[i] + " of 3"; }
    await wait(700); $("#meterHold").textContent = "Next text waits until next week";
    await wait(2600); $("#meterHold").textContent = "Texts this week";
  });
  var chk = $("#chk");
  loopCard(chk, async function (instant) {
    var r = $$("div", chk);
    if (instant) { r.forEach(function (x) { x.classList.add("show"); }); return; }
    r.forEach(function (x) { x.classList.remove("show"); });
    for (var i = 0; i < r.length; i++) { await wait(700); r[i].classList.add("show"); }
    await wait(3000);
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
