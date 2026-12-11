/* est.js: the estimate form on the preview pages.
   The same steps, the same words and the same checks as the live form, with every send taken out:
   nothing here posts, tracks, stores or carries what is typed anywhere. The last step opens the
   thank-you page of the preview with an empty address. ?step=0..7 jumps to a step for review. */
(function () {
  var COUNTRIES = [
    ["United States", "+1", 1], ["Canada", "+1", 1], ["United Kingdom", "+44", 1], ["Australia", "+61", 1],
    ["New Zealand", "+64", 1], ["Ireland", "+353", 1], ["Germany", "+49", 1], ["Netherlands", "+31", 1],
    ["Switzerland", "+41", 1], ["Austria", "+43", 1], ["Belgium", "+32", 1], ["Luxembourg", "+352", 1],
    ["France", "+33", 1], ["Sweden", "+46", 1], ["Norway", "+47", 1], ["Denmark", "+45", 1],
    ["Finland", "+358", 1], ["Iceland", "+354", 1], ["Spain", "+34", 1], ["Italy", "+39", 1], ["Portugal", "+351", 1],
    ["Singapore", "+65", 2], ["United Arab Emirates", "+971", 2], ["Hong Kong", "+852", 2], ["Japan", "+81", 2],
    ["South Korea", "+82", 2], ["Taiwan", "+886", 2], ["Israel", "+972", 2], ["Saudi Arabia", "+966", 2],
    ["Qatar", "+974", 2], ["Kuwait", "+965", 2], ["Bahrain", "+973", 2], ["Poland", "+48", 2], ["Czechia", "+420", 2],
    ["Chile", "+56", 2], ["Uruguay", "+598", 2], ["Mexico", "+52", 2], ["South Africa", "+27", 2],
    ["Philippines", "+63", 2], ["Bangladesh", "+880", 2], ["Indonesia", "+62", 2], ["Vietnam", "+84", 2],
    ["Thailand", "+66", 2], ["Malaysia", "+60", 2], ["Nigeria", "+234", 2], ["Kenya", "+254", 2], ["Ghana", "+233", 2],
    ["Egypt", "+20", 2], ["Morocco", "+212", 2], ["Brazil", "+55", 2], ["Argentina", "+54", 2], ["Colombia", "+57", 2],
    ["Peru", "+51", 2], ["Ecuador", "+593", 2], ["Guatemala", "+502", 2], ["Costa Rica", "+506", 2], ["Panama", "+507", 2],
    ["Turkey", "+90", 2], ["Greece", "+30", 2], ["Romania", "+40", 2], ["Hungary", "+36", 2], ["Ukraine", "+380", 2],
    ["Nepal", "+977", 2], ["Sri Lanka", "+94", 2], ["China", "+86", 2], ["India", "+91", 3], ["Pakistan", "+92", 3]
  ];
  var TIMES = [{ label: "ASAP" }, { label: "Within 2 weeks" }, { label: "2 to 4 weeks" }, { label: "1 to 2 months" }, { label: "Flexible / not sure" }, { label: "I have a specific launch date", date: true }];
  var INDUSTRIES = [{ label: "Agency / Marketing" }, { label: "Real Estate" }, { label: "Home &amp; Trade Services" }, { label: "Health / Wellness / Med Spa" }, { label: "Fitness &amp; Gyms" }, { label: "Coaching / Consulting" }, { label: "E-commerce / Retail" }, { label: "Professional Services" }, { label: "Automotive" }, { label: "Education / Courses" }, { label: "SaaS / Tech" }, { label: "Other", other: true }];
  var TEAMS = [{ label: "Just me" }, { label: "2-10" }, { label: "11-50" }, { label: "51-200" }, { label: "200+" }];
  var NEEDS = [
    { label: "Sales funnel or landing pages" }, { label: "Automations &amp; follow-up workflows" },
    { label: "Full HighLevel build, from scratch" }, { label: "AI chatbot or voice AI" },
    { label: "CRM, pipelines &amp; opportunities" }, { label: "Integrations &amp; API connections" },
    { label: "Fix or troubleshoot an issue", fix: true }, { label: "Migrate me into HighLevel" },
    { label: "Not sure yet, I need guidance", exclusive: true }, { label: "Something else, I&#39;ll specify", other: true }
  ];
  var ACCOUNTS = [{ label: "Fresh or empty" }, { label: "Some setup done" }, { label: "A full system is running" }, { label: "No account yet" }];

  function $(id) { return document.getElementById(id); }
  var convo = $("convo"); if (!convo) return;
  var screens = convo.querySelectorAll(".screen"), snum = convo.querySelector(".snum"), bar = $("pbar");
  var est = { wait: $("ewait"), accbar: $("accbar"), accpct: $("accpct") };
  var state = { needs: [], industry: null, team: null, account: null, time: null };
  var stepPct = [6, 18, 30, 42, 58, 76, 90, 100], cur = 0, soft0 = false, softTime = false, softDate = false;
  var selCountry = COUNTRIES[0];

  function show(i) {
    for (var j = 0; j < screens.length; j++) screens[j].classList.toggle("on", j === i);
    snum.textContent = Math.min(i + 1, 7);
    bar.style.width = stepPct[i] + "%";
    cur = i;
  }
  function updateEstimate(acc, msg) {
    est.accbar.style.width = acc + "%"; est.accpct.textContent = acc + "%";
    if (msg) est.wait.innerHTML = msg;
  }
  function mark(el, cls) { el.classList.remove("bad", "soft"); if (cls) el.classList.add(cls); }
  function err(id, on, text) { var e = $(id); if (text) e.textContent = text; e.style.display = on ? "block" : "none"; }

  /* the country code button */
  var ccbtn = $("ccbtn"), ccpop = $("cc-pop"), ccsearch = $("cc-search"), cclist = $("cc-list"), ccdial = $("cc-dialsel");
  function renderCC(filter) {
    cclist.innerHTML = ""; filter = (filter || "").toLowerCase();
    var last = 0;
    COUNTRIES.forEach(function (c) {
      if (filter && c[0].toLowerCase().indexOf(filter) < 0 && c[1].indexOf(filter) < 0) return;
      if (!filter && c[2] !== last) {
        var gl = document.createElement("div"); gl.className = "cc-grouplabel";
        gl.textContent = c[2] === 1 ? "Most common" : (c[2] === 2 ? "More countries" : "All other countries");
        cclist.appendChild(gl); last = c[2];
      }
      var b = document.createElement("button"); b.type = "button"; b.className = "cc-opt";
      b.innerHTML = "<span>" + c[0] + "</span><span class='cc-dial'>" + c[1] + "</span>";
      b.addEventListener("click", function () { selCountry = c; ccdial.textContent = c[1]; syncChannel(); closeCC(); });
      cclist.appendChild(b);
    });
  }
  function openCC() { ccpop.classList.add("open"); ccbtn.setAttribute("aria-expanded", "true"); ccsearch.value = ""; renderCC(""); setTimeout(function () { ccsearch.focus(); }, 30); }
  function closeCC() { ccpop.classList.remove("open"); ccbtn.setAttribute("aria-expanded", "false"); }
  ccbtn.addEventListener("click", function (e) { e.stopPropagation(); if (ccpop.classList.contains("open")) closeCC(); else openCC(); });
  ccsearch.addEventListener("input", function () { renderCC(ccsearch.value); });
  document.addEventListener("click", function (e) { if (!ccpop.contains(e.target) && !ccbtn.contains(e.target)) closeCC(); });
  renderCC("");
  /* a text answer is offered only with the +1 code, as on the live form */
  function syncChannel() {
    var o = $("f-channel-sms"), sel = $("f-channel"); if (!o || !sel) return;
    var us = selCountry[1] === "+1";
    o.hidden = !us; o.disabled = !us;
    if (!us && sel.value === "sms") sel.value = "";
  }

  function chips(sel, items, onpick, multi) {
    var box = convo.querySelector(sel);
    items.forEach(function (it, idx) {
      var b = document.createElement("button"); b.className = "chip"; b.type = "button";
      b.innerHTML = "<span>" + it.label + "</span><span class='" + (multi ? "tick'>&#10003;" : "arr'>&rarr;") + "</span>";
      b.addEventListener("click", function () {
        if (multi) { onpick(idx, b); return; }
        var all = box.querySelectorAll(".chip"); for (var k = 0; k < all.length; k++) all[k].classList.remove("picked");
        b.classList.add("picked");
        setTimeout(function () { onpick(idx); }, 260);
      });
      box.appendChild(b);
    });
  }

  /* step 0: where the estimate goes. The email must look right; name and phone get one soft nudge. */
  $("go1").addEventListener("click", function () {
    var name = $("f-name"), email = $("f-email"), phone = $("f-phone");
    var emailBad = !email.value.trim() || !/.+@.+\..+/.test(email.value);
    mark(email, emailBad ? "bad" : "");
    if (emailBad) { err("err0", true, "Please add a valid email so we can send your estimate."); return; }
    if ((!name.value.trim() || !phone.value.trim()) && !soft0) {
      soft0 = true;
      mark(name, name.value.trim() ? "" : "soft"); mark(phone, phone.value.trim() ? "" : "soft");
      err("err0", true, "Your name and phone help us tailor your estimate. Tap again to continue anyway."); return;
    }
    mark(name, ""); mark(phone, ""); err("err0", false);
    updateEstimate(12); show(1);
  });
  /* step 1: the business */
  $("f-noweb").addEventListener("change", function () {
    var web = $("f-web");
    if (this.checked) { web.value = ""; web.disabled = true; mark(web, ""); web.style.opacity = ".5"; err("err1", false); }
    else { web.disabled = false; web.style.opacity = ""; }
  });
  $("go2").addEventListener("click", function () {
    var biz = $("f-biz"), web = $("f-web"), noweb = $("f-noweb").checked;
    var bad1 = !biz.value.trim(); mark(biz, bad1 ? "bad" : "");
    var w = web.value.trim(), bad2 = !noweb && (!w || w.indexOf(".") < 0); mark(web, bad2 ? "bad" : "");
    err("err1", bad1 || bad2);
    if (bad1 || bad2) return;
    updateEstimate(24); show(2);
  });
  /* step 2: industry ("Other" asks for it in words) */
  chips(".chips-industry", INDUSTRIES, function (i) {
    var oth = $("indother");
    if (INDUSTRIES[i].other) { state.industry = null; oth.hidden = false; try { $("f-industry-other").focus(); } catch (_) {} return; }
    state.industry = INDUSTRIES[i].label; oth.hidden = true; updateEstimate(36); show(3);
  });
  $("goInd").addEventListener("click", function () {
    var f = $("f-industry-other");
    if (!f.value.trim()) { mark(f, "bad"); err("err2", true); return; }
    mark(f, ""); err("err2", false);
    state.industry = "Other"; updateEstimate(36); show(3);
  });
  /* step 3: team size */
  chips(".chips-team", TEAMS, function (i) { state.team = i; updateEstimate(47); show(4); });
  /* step 4: what they need (pick several; "Not sure yet" stands alone) */
  function detailPrompt() {
    var isFix = state.needs.some(function (j) { return NEEDS[j].fix; });
    var lab = convo.querySelector('label[for="f-details"]'), ta = $("f-details");
    if (isFix) {
      lab.innerHTML = 'What&rsquo;s broken? <span class="opt">(the more detail, the sharper and often cheaper your quote &middot; tip: tap your keyboard mic and just talk)</span>';
      ta.placeholder = "What's breaking, where you notice it (a missed lead, a text that never sends), when it started, and what changed right before...";
    } else {
      lab.innerHTML = 'Anything else about your project? <span class="opt">(the more detail the sharper your estimate &middot; tip: tap your keyboard mic and just talk)</span>';
      ta.placeholder = "e.g. we get 40 calls a week and miss half of them, want an AI receptionist + CRM";
    }
  }
  chips(".chips-needs", NEEDS, function (i, btn) {
    var all = convo.querySelectorAll(".chips-needs .chip");
    if (NEEDS[i].exclusive) {
      var on = !btn.classList.contains("picked");
      for (var k = 0; k < all.length; k++) all[k].classList.remove("picked");
      state.needs = [];
      if (on) { btn.classList.add("picked"); state.needs = [i]; }
    } else {
      NEEDS.forEach(function (n, j) { if (n.exclusive && all[j].classList.contains("picked")) { all[j].classList.remove("picked"); var k0 = state.needs.indexOf(j); if (k0 > -1) state.needs.splice(k0, 1); } });
      btn.classList.toggle("picked");
      var k2 = state.needs.indexOf(i);
      if (k2 > -1) state.needs.splice(k2, 1); else state.needs.push(i);
    }
    err("err4", false);
    $("needother").hidden = !state.needs.some(function (j) { return NEEDS[j].other; });
    detailPrompt();
  }, true);
  function needsValid() {
    if (!state.needs.length) return false;
    var o = $("f-need-other");
    return state.needs.some(function (j) { return NEEDS[j].other ? !!(o.value || "").trim() : true; });
  }
  $("goNeeds").addEventListener("click", function () {
    if (!needsValid()) { err("err4", true); return; }
    updateEstimate(58, "Calculating your range from real project data&hellip; the full breakdown (hours + price) goes to your inbox.");
    show(5);
  });
  /* step 5: the account */
  chips(".chips-account", ACCOUNTS, function (i) { state.account = i; updateEstimate(76, "Almost there&hellip; your estimate is taking shape."); show(6); });
  /* step 6: timeline and the project in their words, then the explicit button */
  chips(".chips-time", TIMES, function (i) {
    state.time = i; err("errtime", false);
    $("datepick").hidden = !TIMES[i].date;
    if (TIMES[i].date) { try { $("f-launchdate").focus(); } catch (_) {} }
  });
  function detailsValid() { return !!($("f-details").value || "").trim(); }
  $("f-details").addEventListener("input", function () { if ((this.value || "").trim()) { mark(this, ""); err("errdetails", false); } });
  function finish() {
    updateEstimate(100, "&#10003; Estimate locked. It&#39;s on the way to your inbox now.");
    $("dsub").textContent = "Taking you to your next step…";
    $("dbtn").style.display = "none";
    show(7);
    setTimeout(function () { location.href = "thanks.html"; }, 900);
  }
  $("goFinish").addEventListener("click", function () {
    if (!detailsValid()) { mark($("f-details"), "bad"); err("errdetails", true); try { $("f-details").focus(); } catch (_) {} return; }
    mark($("f-details"), ""); err("errdetails", false);
    if (state.time === null) {
      if (!softTime) { softTime = true; err("errtime", true, "Pick a timeline for a sharper estimate, or tap again to skip."); return; }
      err("errtime", false); finish(); return;
    }
    err("errtime", false);
    if (TIMES[state.time].date) {
      if (!$("f-launchdate").value && !softDate) { softDate = true; err("errdate", true); return; }
      err("errdate", false);
    }
    finish();
  });
  /* back, on every screen after the first */
  var backs = convo.querySelectorAll(".backl");
  for (var b = 0; b < backs.length; b++) backs[b].addEventListener("click", function () { show(Math.max(0, cur - 1)); });
  /* the optional extra detail under a step */
  var xt = convo.querySelectorAll(".xtoggle");
  for (var x = 0; x < xt.length; x++) xt[x].addEventListener("click", function () {
    var box = $("xbox-" + this.getAttribute("data-x")); if (!box) return;
    var open = !box.hidden;
    box.hidden = open;
    this.textContent = open ? "+ Add extra detail (optional)" : "– Hide extra detail";
    if (!open) { try { box.querySelector("textarea").focus(); } catch (_) {} }
  });

  /* the layouts: on the two-door page the form opens when the first door is tapped */
  var reveal = $("formReveal");
  function openForm(focus) {
    if (reveal) reveal.hidden = false;
    try { (reveal || convo).scrollIntoView({ behavior: "smooth", block: "start" }); } catch (_) {}
    if (focus) setTimeout(function () { try { $("f-name").focus({ preventScroll: true }); } catch (_) {} }, 450);
  }
  ["doorEstimate", "jumpEstimate"].forEach(function (id) {
    var el = $(id); if (el) el.addEventListener("click", function (e) { e.preventDefault(); openForm(true); });
  });
  /* review shortcut: ?step=N */
  try {
    var pv = new URLSearchParams(location.search).get("step");
    if (pv !== null && pv !== "") { if (reveal) reveal.hidden = false; show(Math.min(7, Math.max(0, parseInt(pv, 10) || 0))); }
  } catch (_) {}
  window.__estPreview = { show: show };
})();
