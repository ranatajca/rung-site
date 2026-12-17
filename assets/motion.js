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
      ["Upsell added", "A shopper added the SPF that pairs with her serum, using an offer you approved."],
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
    var rows = $$(".rowi", c2);
    function fin(r) { r.classList.add("done"); r.querySelector(".st").textContent = r.getAttribute("data-done") || "Done"; }
    if (instant) { rows.forEach(fin); return; }
    rows.forEach(function (r) { r.classList.remove("done"); r.querySelector(".st").textContent = "Waiting"; });
    await wait(600);
    for (var i = 0; i < rows.length; i++) { await wait(800); fin(rows[i]); }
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

  /* ---------- story: ladder lights up as you scroll ---------- */
  var stepsEl = $$(".jstep"), rungs = $$("#ladder .rung"), totEl = $("#storyTot"), shown = 0;
  if (stepsEl.length) {
    var setStep = function (i) {
      stepsEl.forEach(function (s) { if (+s.dataset.i <= i) s.classList.add("on"); });
      rungs.forEach(function (r) { var k = +r.dataset.i; r.classList.toggle("lit", k <= i); r.classList.toggle("now", k === i); });
      var t = stepsEl.reduce(function (a, s) { return +s.dataset.i <= i ? a + (+s.dataset.v) : a; }, 0);
      if (totEl && t !== shown) { if (RM) totEl.textContent = money(t); else count(totEl, t, 900, money); shown = t; }
    };
    var best = -1;
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = +e.target.dataset.i; if (i > best) { best = i; setStep(i); } } });
    }, { rootMargin: "0px 0px -45% 0px", threshold: 0.2 });
    stepsEl.forEach(function (s) { sio.observe(s); });
    if (RM) setStep(3);
  }

  /* ---------- what it does: flow explorer ---------- */
  var FLOWS = [
    { store: "Lumen Skin", av: "#ffc9de", shopper: "Maya R.",
      steps: [["Trigger", "Checkout left"], ["Message", "Cart reminder, in your voice"], ["Wait", "For a reply"], ["Agent", "Answers the question"], ["Checkout link", "Cart saved, one tap to finish"]],
      msgs: [[1, "out", "Hi Maya, it’s Lumen Skin. Your vitamin C serum is still in your cart. Any questions before you check out?"], [2, "in", "How long does shipping take?"], [3, "out", "Orders ship in 1 to 2 business days. Here’s your cart, saved just as you left it."], [4, "in", "Perfect, ordering now"]],
      res: { t: "Order #4821", p: "Vitamin C serum", d: "Placed through a Rung link", v: "$58", status: "Order placed", cls: "ok" } },
    { store: "Northline", av: "#cfe3ff", shopper: "Dana K.",
      steps: [["Trigger", "Cart over $150 left"], ["Message", "Signed by the founder"], ["Wait", "For a reply"], ["Agent", "Answers the question"], ["Checkout link", "Cart saved, one tap to finish"]],
      msgs: [[1, "out", "Hi Dana, it’s Leah, founder of Northline. I saw the jacket and boots in your cart. Anything I can help with?"], [2, "in", "Do the boots run small?"], [3, "out", "They’re true to size with a roomy toe. Here’s your cart, just as you left it."], [4, "in", "Great, thanks Leah"]],
      res: { t: "Order #2207", p: "Jacket and boots", d: "Placed through a Rung link", v: "$212", status: "Order placed", cls: "ok" } },
    { store: "Kettle & Oat", av: "#ffd8a8", shopper: "Priya S.",
      steps: [["Trigger", "Before they run out"], ["Offer check", "Only offers you approved"], ["Message", "Reorder reminder"], ["Checkout link", "Code applied"]],
      msgs: [[2, "out", "Hi Priya, your oat bundle usually lasts about a month. Want your usual? There’s 10% off reorders this week."], [2, "in", "Yes please!"], [3, "out", "Here’s your link with the code applied."]],
      res: { t: "Order #1311", p: "Oat bundle", d: "Used the RESTOCK10 code you approved", v: "$52", status: "Coming soon", cls: "soon" }, soon: true },
    { store: "Lumen Skin", av: "#ffc9de", shopper: "Priya S.",
      steps: [["Trigger", "After an order"], ["Offer check", "Only offers you approved"], ["Message", "Suggests what pairs with it"], ["Checkout link", "One tap to add"]],
      msgs: [[2, "out", "Hi Priya, glad your serum arrived! It pairs well with our daily SPF. Want 10% off one?"], [2, "in", "Sure, send it"], [3, "out", "Here’s your link with the code applied."]],
      res: { t: "Order #4930", p: "Daily SPF", d: "Used an offer you approved", v: "$29", status: "Order placed", cls: "ok" } },
    { store: "Tallgrass Pet Co.", av: "#d6f5c4", shopper: "Sam K.",
      steps: [["Trigger", "Payment didn’t go through"], ["Message", "A quick heads-up"], ["Link", "Secure page to update payment"], ["Result", "Order paid"]],
      msgs: [[1, "out", "Hi Sam, the payment for your Tallgrass order didn’t go through. Here’s a secure link to update it."], [2, "in", "Oops, new card. Done!"], [3, "out", "All set, your order is on its way."]],
      res: { t: "Order #3390", p: "Chicken treats, 2 bags", d: "Paid through a Rung link", v: "$41", status: "Coming soon", cls: "soon" }, soon: true },
    { store: "Northline", av: "#cfe3ff", shopper: "Alex P.",
      steps: [["Trigger", "Shopper texts a question"], ["Agent", "Answers from your product pages"], ["Checkout link", "Cart ready to go"]],
      msgs: [[0, "in", "Do the trail pants run small? I’m usually a 32"], [1, "out", "They’re true to size, so a 32 is right. Want a cart link in grey?"], [1, "in", "Yes"], [2, "out", "Here you go, 32 in grey."]],
      res: { t: "Order #2231", p: "Trail pants, grey, 32", d: "Placed through a Rung link", v: "$96", status: "Order placed", cls: "ok" } },
    { store: "Tallgrass Pet Co.", av: "#d6f5c4", shopper: "Chris T.",
      steps: [["Trigger", "Shopper texts a question"], ["Check", "Health, refund or sensitive topic"], ["Hand-off", "Straight to your team"]],
      msgs: [[0, "in", "My dog got an upset stomach after the new treats. What should I do?"], [1, "out", "I’m sorry to hear that. I’m passing this to our team right now so a person can help."], [2, "evt", "→ Sent to the Tallgrass team"]],
      res: { t: "Handed to your team", p: "Health question", d: "A person on your team replies", v: "", status: "With your team", cls: "hand" } }
  ];
  var fx = $("#fx");
  if (fx) {
    var ftabs = $$(".ftab", fx), fth = $("#fxThread"), fst = $("#fxSteps"), fres = $("#fxRes"), ftok = 0, fxVis = false;
    var setStatus = function (txt, cls) { var e = $("#fxStatus"); e.className = "st " + cls; e.innerHTML = "<i></i>" + txt; };
    var renderSteps = function (f) { fst.innerHTML = f.steps.map(function (x) { return '<div class="fst"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join(""); return $$(".fst", fst); };
    var markStep = function (els, k) { els.forEach(function (e, j) { e.classList.toggle("done", j < k); e.classList.toggle("cur", j === k); }); };
    var showRes = function (f) {
      $("#fxResT").textContent = f.res.t; $("#fxResS").textContent = f.store; $("#fxResP").textContent = f.res.p; $("#fxResD").textContent = f.res.d; $("#fxResV").textContent = f.res.v;
      $("#fxSw").style.background = "linear-gradient(135deg," + f.av + ",#eef3ff)"; fres.classList.add("show"); setStatus(f.res.status, f.res.cls);
    };
    async function runFlow(i) {
      var my = ++ftok, f = FLOWS[i];
      ftabs.forEach(function (t, k) { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", k === i ? "true" : "false"); });
      $("#fxName").textContent = $("#fxFlow").textContent = ftabs[i].getAttribute("data-n") || ftabs[i].textContent;
      var fa = $("#fxAct"); if (fa) { fa.classList.toggle("soonact", !!f.soon); fa.innerHTML = "<i></i>" + (f.soon ? "Coming soon" : "Active"); }
      $("#fxStore").textContent = f.store; var av = $("#fxAv"); av.textContent = f.store[0]; av.style.background = f.av;
      $("#fxShopper").textContent = f.shopper; $("#fxReplies").textContent = "0"; setStatus(f.soon ? "Preview" : "Running", "run");
      fres.classList.remove("show"); fth.innerHTML = "";
      var els = renderSteps(f), replies = 0;
      var add = function (cls, txt) { var d = document.createElement("div"); d.className = "b " + cls; d.textContent = txt; fth.appendChild(d); };
      if (RM) { f.msgs.forEach(function (m) { add(m[1], m[2]); }); markStep(els, els.length); showRes(f); return; }
      markStep(els, 0); await wait(900); if (my !== ftok) return;
      for (var k = 0; k < f.msgs.length; k++) {
        var m = f.msgs[k];
        while (!fxVis || document.hidden) { await wait(300); if (my !== ftok) return; }
        markStep(els, m[0]);
        if (m[1] === "out") { var ty = document.createElement("div"); ty.className = "typing"; ty.innerHTML = "<span></span><span></span><span></span>"; fth.appendChild(ty); await wait(800 + m[2].length * 7); if (my !== ftok) return; ty.remove(); }
        else await wait(600);
        if (my !== ftok) return;
        add(m[1], m[2]); if (m[1] === "in") { replies++; $("#fxReplies").textContent = replies; }
        await wait(900 + m[2].length * 14); if (my !== ftok) return;
      }
      markStep(els, els.length); showRes(f);
      await wait(4200);
      if (my === ftok) runFlow((i + 1) % FLOWS.length);
    }
    ftabs.forEach(function (t, k) { t.addEventListener("click", function () { runFlow(k); }); });
    new IntersectionObserver(function (es) { es.forEach(function (e) { fxVis = e.isIntersecting; }); }, { threshold: 0.2 }).observe(fx);
    if (RM) runFlow(0); else whenVisible(fx, function () { runFlow(0); }, { threshold: 0.3 });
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
      ["Maya R.", "Asked what pairs with her serum, got her link", "Upsell", "", "#ffd8a8"],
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
