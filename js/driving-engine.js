/* ==========================================================================
   Canada Quiz — driving-engine.js
   THE QUIZ BRAIN FOR EVERY PROVINCE. Written once, never changed per province.

   A page loads three files, in this order:
       js/driving/signs.js      <- the shared road-sign drawings (all provinces)
       js/driving/on.js         <- ONE province: its test format + questions
       js/driving-engine.js     <- this file

   Then the page calls ONE of:
       CQDrive.mock("#mount")             the full timed practice test
       CQDrive.studySigns("#mount")       study the signs, by category
       CQDrive.studyRules("#mount")       study the rules, by chapter

   Everything the visitor reads is stored in BOTH languages inside the data
   files, so a French page is never half English. The engine picks the language
   from the web address: /fr/anything.html is French, everything else English.
   ========================================================================== */
(function () {
  "use strict";

  var LANG = /(^|\/)fr\//.test(location.pathname) ? "fr" : "en";
  var P = window.CQ_PROVINCE || null;
  var SIGNS = window.CQ_SIGNS || {};
  var META = window.CQ_SIGN_META || {};
  /* A province's own version of a shared sign ("stop-qc", which reads ARRÊT) has no entry of
     its own, so the sign lists do not show it twice; it borrows the shared sign's name. */
  function metaOf(id) { return META[id] || META[String(id).replace(/-[a-z]+$/, "")]; }

  /* ---------------------------------------------------------------
     Words the engine itself prints. Both languages, side by side.
     --------------------------------------------------------------- */
  var S = {
    startTest:    { en: "Start the practice test",     fr: "Commencer le test pratique" },
    hitRoad:      { en: "Let's hit the road!",         fr: "En route !" },
    startPrac:    { en: "Start practising",            fr: "Commencer la pratique" },
    closeQuiz:    { en: "Close",                       fr: "Fermer" },
    keepTrip:     { en: "Continue the trip",           fr: "Continuer le voyage" },
    noLimit:      { en: "No time limit",               fr: "Aucune limite de temps" },
    practiceTimer:{ en: "Use a %1-minute practice timer", fr: "Utiliser une minuterie de pratique de %1 minutes" },
    tryAgain:     { en: "Try again",                   fr: "Réessayer" },
    next:         { en: "Next question →",             fr: "Question suivante →" },
    seeResult:    { en: "See my result →",             fr: "Voir mon résultat →" },
    questionOf:   { en: "Question %1 of %2",           fr: "Question %1 sur %2" },
    goToQ:        { en: "Go to question %1 →",         fr: "Aller à la question %1 →" },
    goBack:       { en: "Previous question",           fr: "Question précédente" },
    goOn:         { en: "Next question",               fr: "Question suivante" },
    numbers:      { en: "Your questions",              fr: "Vos questions" },
    numRight:     { en: "Question %1, right",          fr: "Question %1, bonne réponse" },
    numWrong:     { en: "Question %1, wrong",          fr: "Question %1, mauvaise réponse" },
    numNow:       { en: "Question %1",                 fr: "Question %1" },
    streak:       { en: "%1 streak",                   fr: "série de %1" },
    tryAnother:   { en: "Try another 10",              fr: "Essayer 10 autres" },
    challenge:    { en: "Challenge a friend",          fr: "Défier un ami" },
    copied:       { en: "Copied. Paste it to a friend.",
                    fr: "Copié. Collez-le à un ami." },
    shareMsg:     { en: "I scored %1 out of %2 on the free Canada Quiz driving practice. Can you beat it?",
                    fr: "J'ai obtenu %1 sur %2 à la pratique de conduite gratuite de Canada Quiz. Pouvez-vous faire mieux ?" },
    pass:         { en: "PASS",                        fr: "RÉUSSI" },
    fail:         { en: "TRY AGAIN",                   fr: "À REPRENDRE" },
    scored:       { en: "You scored %1 out of %2",     fr: "Vous avez obtenu %1 sur %2" },
    passMsg:      { en: "Well done. Keep practising until you pass every time.",
                    fr: "Bravo. Continuez à pratiquer jusqu'à réussir chaque fois." },
    failMsg:      { en: "Not this time. Look at the questions you missed below, then try again.",
                    fr: "Pas cette fois. Regardez ci-dessous les questions manquées, puis réessayez." },
    sectionRule:  { en: "You must get %1 of %2 right in this section.",
                    fr: "Vous devez obtenir %1 bonnes réponses sur %2 dans cette section." },
    bothNeeded:   { en: "You must pass BOTH sections. Doing well in one does not make up for the other.",
                    fr: "Vous devez réussir LES DEUX sections. Une bonne note dans l'une ne compense pas l'autre." },
    overallRule:  { en: "You must get %1 of the %2 questions right to pass.",
                    fr: "Vous devez répondre correctement à %1 des %2 questions pour réussir." },
    sectionInfo:  { en: "You must get %1 of %2 right in this section.",
                    fr: "Vous devez obtenir %1 bonnes réponses sur %2 dans cette section." },
    timeUp:       { en: "Time is up — here is your result.",
                    fr: "Le temps est écoulé — voici votre résultat." },
    review:       { en: "The questions you missed",    fr: "Les questions manquées" },
    allRight:     { en: "You did not miss a single question. Excellent.",
                    fr: "Vous n'avez manqué aucune question. Excellent." },
    yourAnswer:   { en: "Your answer:",                fr: "Votre réponse :" },
    correct:      { en: "Correct answer:",             fr: "Bonne réponse :" },
    correctMark:  { en: "Correct",                     fr: "Bonne réponse" },
    wrongMark:    { en: "Not quite",                   fr: "Pas tout à fait" },
    theAnswer:    { en: "The answer is: %1.",          fr: "La bonne réponse : %1." },
    quit:         { en: "Leave the test",              fr: "Quitter le test" },
    quitAsk:      { en: "Leave the test? Your answers will be lost.",
                    fr: "Quitter le test ? Vos réponses seront perdues." },
    allSigns:     { en: "All signs",                   fr: "Tous les panneaux" },
    allTopics:    { en: "All chapters",                fr: "Tous les chapitres" },
    showAnswer:   { en: "Show the answer",             fr: "Afficher la réponse" },
    practiceThis: { en: "Practise this section",       fr: "Pratiquer cette section" },
    practiseChap: { en: "▶ Practise this chapter (%1 questions)", fr: "▶ Pratiquer ce chapitre (%1 questions)" },
    testSize:     { en: "%1 questions, %2 to pass", fr: "%1 questions, %2 pour réussir" },
    howSigns:     { en: "Take the test for this part, or pick a group of signs below to study first.",
                    fr: "Faites le test de cette partie, ou choisissez d'abord un groupe de panneaux à étudier ci-dessous." },
    howRules:     { en: "Take the test for this part, or pick a chapter below to study first.",
                    fr: "Faites le test de cette partie, ou choisissez d'abord un chapitre à étudier ci-dessous." },
    studyBelow:   { en: "Tap a question below to see its answer, or start the practice quiz.",
                    fr: "Touchez une question ci-dessous pour voir sa réponse, ou commencez le quiz de pratique." },
    studyHead:    { en: "All %1 questions, with their answers", fr: "Les %1 questions, avec leurs réponses" },
    studyTap:     { en: "Tap a question to see its answer and why.", fr: "Touchez une question pour voir sa réponse et pourquoi." },
    signsHead:    { en: "The signs in this group", fr: "Les panneaux de ce groupe" },
    stopPractice: { en: "Back to studying",            fr: "Retour à l'étude" },
    noTimer:      { en: "No timer — take your time.",  fr: "Sans chronomètre — prenez votre temps." },
    of:           { en: "of",                          fr: "sur" },
    signsCount:   { en: "%1 signs",                    fr: "%1 panneaux" },
    qCount:       { en: "%1 questions",                fr: "%1 questions" },
    startOver:    { en: "Start over",                  fr: "Recommencer" },
    missTitle:    { en: "Your mistakes",               fr: "Vos erreurs" },
    missMany:     { en: "%1 questions to try again",
                    fr: "%1 questions à reprendre" },
    missOne:      { en: "1 question to try again",
                    fr: "1 question à reprendre" },
    missGo:       { en: "Practise my mistakes",        fr: "Pratiquer mes erreurs" },
    missClear:    { en: "Clear the list",              fr: "Effacer la liste" },
    missClearAsk: { en: "Clear your saved mistakes?",  fr: "Effacer vos erreurs enregistrées ?" },
    missDone:     { en: "Back",                        fr: "Retour" },
    missEmpty:    { en: "Nothing left to put right. Well done.",
                    fr: "Plus rien à corriger. Bravo." },
    missNote:     { en: "Saved on this device. Nothing is sent anywhere. A question leaves the list as soon as you get it right.",
                    fr: "Enregistré sur cet appareil. Rien n'est envoyé nulle part. Une question quitte la liste dès que vous y répondez correctement." },
    cat: {
      regulatory:  { en: "Regulatory signs",   fr: "Panneaux de prescription" },
      warning:     { en: "Warning signs",      fr: "Panneaux d'avertissement" },
      temporary:   { en: "Construction signs", fr: "Panneaux de chantier" },
      information: { en: "Information signs",  fr: "Panneaux d'information" },
      lights:      { en: "Traffic lights",     fr: "Feux de circulation" },
      markings:    { en: "Road markings",      fr: "Marques sur la chaussée" }
    },
    catNote: {
      regulatory:  { en: "These tell you the law. You must obey them.",
                     fr: "Ils indiquent la loi. Vous devez les respecter." },
      warning:     { en: "Mostly yellow diamonds, and they warn you about what is ahead. Watch for the exceptions: school signs are green pentagons, a slow-moving vehicle is an orange triangle, and the crossbuck at a railway is a white X.",
                     fr: "Surtout des losanges jaunes, qui annoncent ce qui vient devant vous. Attention aux exceptions : les panneaux scolaires sont des pentagones verts, le véhicule lent est un triangle orange, et la croix de Saint-André au passage à niveau est un X blanc." },
      temporary:   { en: "Orange signs. Road work, workers and lower speed limits.",
                     fr: "Panneaux orange. Travaux, ouvriers et limites de vitesse réduites." },
      information: { en: "Green and blue signs. Directions, services and distances.",
                     fr: "Panneaux verts et bleus. Directions, services et distances." },
      lights:      { en: "What each light and arrow means at an intersection.",
                     fr: "Ce que signifie chaque feu et chaque flèche à une intersection." },
      markings:    { en: "The painted lines on the road are signs too.",
                     fr: "Les lignes peintes sur la chaussée sont aussi des signaux." }
    }
  };

  function T(key, a, b) {
    var e = S[key];
    var s = e ? (e[LANG] || e.en) : key;
    if (a !== undefined) s = s.replace("%1", a);
    if (b !== undefined) s = s.replace("%2", b);
    return s;
  }
  function L(obj) {                       /* {en:…, fr:…} -> the right one */
    if (!obj) return "";
    return typeof obj === "string" ? obj : (obj[LANG] || obj.en || "");
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function el(sel) {
    return typeof sel === "string" ? document.querySelector(sel) : sel;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* The road trip (31 December 2026): js/ride.js plays the questions on a
     highway from Vancouver to Halifax, the sign standing at the roadside. The
     engine still picks the questions, keeps the mistakes book and shows the
     result. Without js/ride.js the plain full-screen quiz below is used. */
  function roadTrip(list, opt) {
    if (!window.CQRide || !Element.prototype.attachShadow) return false;
    window.CQRide.open({
      car: true, world: window.CQRoads ? window.CQRoads(P.code) : null, title: document.title, clock: opt.clock, start: opt.start, at: opt.at,
      questions: list.map(function (it) {
        var q = it.q, a = qOpts(q), ids = a.map(function (_, i) { return i; });
        var front = [q.c].concat(ids.filter(function (i) { return i !== q.c; }));
        it.front = front;
        return { q: qText(q), a: front.map(function (i) { return a[i]; }),
                 order: ids.map(function (i) { return front.indexOf(i); }), e: qExpl(q),
                 sign: q.sign ? SIGNS[q.sign] || "" : "", sub: it.sub || "" };
      }),
      hit: function (k, right) { missMark(list[k].q, right); if (opt.hit) opt.hit(k, right); },
      seen: function (first) {
        list.forEach(function (it, k) { it.given = first[k] === undefined ? -1 : it.front[first[k]]; });
      },
      done: opt.done, leave: opt.leave
    });
    return true;
  }

  /* Next goes to the next question that has no answer yet, so questions skipped
     with the numbers are not forgotten. -1 = all answered. */
  function nextOpen(cur, n, given) {
    for (var i = 1; i < n; i++) { var k = (cur + i) % n; if (given(k) < 0) return k; }
    return -1;
  }
  function nextLabel(cur, n, given) {
    var k = nextOpen(cur, n, given);
    return k < 0 ? T("seeResult") : (k === cur + 1 ? T("next") : T("goToQ", k + 1));
  }
  function pick(list, n) { return shuffle(list).slice(0, n); }

  /* the province's own road with one big Start button. The button inside is
     what shows if the scene cannot be drawn. */
  function sceneStart(host, o) {
    if (!host) return;
    host.innerHTML = '<div class="dq-poster"><p><strong>' + esc(o.title) + "</strong></p><p>" + esc(o.text) +
      '</p><button type="button" class="btn btn-lg dq-gold">' + esc(o.button) + "</button></div>";
    var d = host.firstChild;
    d.querySelector("button").onclick = o.go;
    function draw() {
      if (d.shadowRoot || !d.isConnected || !window.CQRide || !window.CQRoads) return;
      d.classList.add("on");
      window.CQRide.poster(d, { car: true, world: window.CQRoads(P.code), pos: o.pos, title: o.title,
                                text: o.text, button: o.button, go: o.go });
    }
    if (window.CQRide) draw(); else window.addEventListener("load", draw, { once: true });
  }
  function partStart(id, pos) {
    var sec = P.sections.filter(function (s) { return s.id === id; })[0];
    if (!sec) return;
    sceneStart(el("#dq-all"), { pos: pos, title: L(sec.name), text: T("testSize", sec.ask, sec.pass),
      button: T("startTest"), go: function () { runTest(id); } });
  }
  function runTest(id) {
    var cat = el("#dq-cat");
    Array.prototype.forEach.call(document.querySelectorAll(".dq-tab"), function (b) {
      b.classList.remove("on");
    });
    cat.innerHTML = '<div id="dq-test"></div>';
    mock("#dq-test", id);
    if (cat.scrollIntoView) cat.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =========================================================================
     THE MISTAKES BOOK
     Every question in every bank already carries an id ("sa1", "r42"), unique
     inside its province, so a wrong answer is remembered as four characters and
     nothing else. No name, no score, no history, no account - which is the same
     promise the teachers page makes about student data, and it has to stay true
     here too.

     A question goes in when it is answered wrong and comes straight back out
     when it is answered right, so the list is a shrinking to-do rather than a
     record of failure.

     localStorage throws outright in some privacy modes rather than returning
     null, so every call is wrapped: if it is unavailable the feature simply
     does not appear and the tests work exactly as before.
     ========================================================================= */
  var MISS_KEY = "cq.miss." + (P && P.code ? P.code : "x");
  var MISS_CAP = 300;

  function missRead() {
    try {
      var raw = window.localStorage.getItem(MISS_KEY);
      if (!raw) return [];
      var a = JSON.parse(raw);
      return Object.prototype.toString.call(a) === "[object Array]" ? a : [];
    } catch (e) { return []; }
  }
  function missWrite(a) {
    try { window.localStorage.setItem(MISS_KEY, JSON.stringify(a.slice(-MISS_CAP))); }
    catch (e) {}
  }
  function missMark(q, right) {
    if (!q || !q.id) return;
    var a = missRead(), i = a.indexOf(q.id);
    if (right) { if (i >= 0) { a.splice(i, 1); missWrite(a); } }
    else if (i < 0) { a.push(q.id); missWrite(a); }
    missCount();
  }
  /* saved ids -> the actual questions. A bank edit can retire a question, so
     ids that no longer exist are dropped here rather than crashing a run. */
  function missList() {
    var want = missRead();
    if (!want.length || !P) return [];
    var byId = {};
    P.questions.forEach(function (q) { byId[q.id] = q; });
    var out = [], keep = [];
    want.forEach(function (id) { if (byId[id]) { out.push(byId[id]); keep.push(id); } });
    if (keep.length !== want.length) missWrite(keep);
    return out;
  }

  /* the one line that says how many are left, kept in step while you play */
  function missCount() {
    var n = document.getElementById("dq-miss-n");
    if (!n) return;
    var c = missRead().length;
    n.textContent = c === 0 ? T("missEmpty") : (c === 1 ? T("missOne") : T("missMany", c));
    var go = document.getElementById("dq-miss-go");
    if (go) go.style.display = c ? "" : "none";
  }

  /* One quiet line, not a box (30 Dec 2026). under = true puts it below the
     mount, so nothing stands between the title and the first question.
     It is never inside the mount: mock() and the
     study screens rewrite their own innerHTML on every screen and would wipe
     anything living in there. One element, one id, so a page that starts two
     mounts gets one strip. */
  function missStrip(mount, under) {
    var host = el(mount);
    if (!host || !host.parentNode) return;
    if (!missList().length) {
      var old = document.getElementById("dq-miss");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    var box = document.getElementById("dq-miss");
    if (!box) {
      box = document.createElement("section");
      box.id = "dq-miss";
      box.setAttribute("data-no-i18n", "");
      host.parentNode.insertBefore(box, under ? host.nextSibling : host);
    }
    paintStrip(box);
  }

  function paintStrip(box) {
    box.innerHTML =
      '<div id="dq-miss-head" title="' + esc(T("missNote")) + '">' +
        '<p id="dq-miss-n"></p>' +
        '<button type="button" id="dq-miss-go">' + esc(T("missGo")) + "</button>" +
        '<button type="button" id="dq-miss-clr">' + esc(T("missClear")) + "</button>" +
      "</div>" +
      '<div id="dq-miss-box"></div>';
    missCount();
    box.querySelector("#dq-miss-go").onclick = function () {
      var list = missList();
      if (!list.length) { missCount(); return; }
      box.querySelector("#dq-miss-head").style.display = "none";
      var run = box.querySelector("#dq-miss-box");
      run.innerHTML = '<div id="dq-miss-run"></div>' +
        '<p class="center" style="margin:12px 0 0">' +
          '<button class="btn btn-ghost" id="dq-miss-back">' + esc(T("missDone")) + "</button></p>";
      box.querySelector("#dq-miss-back").onclick = function () { paintStrip(box); };
      practice(box.querySelector("#dq-miss-run"), list, true, list, true);
    };
    box.querySelector("#dq-miss-clr").onclick = function () {
      if (!window.confirm(T("missClearAsk"))) return;
      missWrite([]);
      if (box.parentNode) box.parentNode.removeChild(box);
    };
  }

  function signHTML(id, big) {
    var art = SIGNS[id];
    if (!art) return "";
    return '<div class="dq-sign' + (big ? " dq-sign-lg" : "") + '">' + art + "</div>";
  }
  function qText(q)  { return (q[LANG] || q.en).q; }
  function qOpts(q)  { return (q[LANG] || q.en).a; }
  function qExpl(q)  { return (q[LANG] || q.en).e; }

  function bySec(id)   { return P.questions.filter(function (q) { return q.sec === id; }); }
  function byTopic(t)  { return P.questions.filter(function (q) { return q.topic === t; }); }
  function signsInCat(c) {
    return Object.keys(META).filter(function (k) { return META[k].cat === c; });
  }

  /* =========================================================================
     1. THE MOCK TEST — exactly the real format the province declares
     ========================================================================= */
  function mock(mount, only) {
    var host = el(mount);
    if (!host || !P) return;
    host.setAttribute("data-no-i18n", "");   /* already in the right language */
    /* only = "signs" or "rules": a test of that one part, marked with that
       part's own pass mark (29 Nov 2026) */
    var SECS = only ? P.sections.filter(function (s) { return s.id === only; }) : P.sections;
    var ALLQ = P.sections.reduce(function (n, s) { return n + s.ask; }, 0);
    var MINUTES = only ? Math.max(10, Math.round(P.minutes * SECS[0].ask / ALLQ)) : P.minutes;
    var OVERALL = only ? 0 : P.overallPass;
    /* P.untimed: the real test has no time limit (Ontario: DriveTest, "not
       timed"). The practice timer is then a choice, off unless ticked, and the
       clock counts the time taken instead of counting down (31 Dec 2026). */
    var UNTIMED = !!P.untimed, timed = !UNTIMED, used = 0;

    var qs = [], cur = 0, answered = false, picked = -1, left = 0, tick = null;

    function build() {
      qs = [];
      SECS.forEach(function (sec) {
        pick(bySec(sec.id), sec.ask).forEach(function (q) {
          qs.push({ q: q, sec: sec.id, given: -1 });
        });
      });
    }

    function total() {
      return SECS.reduce(function (n, s) { return n + s.ask; }, 0);
    }

    function screenStart() {
      var rows = SECS.map(function (s) {
        return '<span class="pill">' + esc(L(s.name)) + " — " + s.ask + " " +
               esc(T("qCount", "").trim() || "questions") + "</span>";
      }).join(" ");
      host.innerHTML =
        '<section class="panel center">' +
          '<div id="dq-road"></div>' +
          "<h2>" + esc(L(P.name)) + " " + esc(P.licence) + " — " +
             esc(LANG === "fr" ? "test pratique" : "practice test") + "</h2>" +
          "<p>" + SECS.map(function (s) {
              return '<span class="pill">' + esc(L(s.name)) + ": " + s.ask + "</span>";
            }).join(" &nbsp; ") +
            ' &nbsp; <span class="pill">' + (UNTIMED ? esc(T("noLimit")) : MINUTES + " min") + "</span></p>" +
          '<p class="muted" style="max-width:620px;margin:8px auto 0">' +
            esc(OVERALL ? T("overallRule", OVERALL, total())
                              : (only ? T("sectionRule", SECS[0].pass, SECS[0].ask) : T("bothNeeded"))) + "</p>" +
          (UNTIMED ? '<p style="margin:12px 0 0"><label style="display:inline-flex;align-items:center;gap:8px;' +
              'cursor:pointer;font-weight:700"><input type="checkbox" id="dq-tmr" style="width:20px;height:20px">' +
              "⏱️ " + esc(T("practiceTimer", MINUTES)) + "</label></p>" : "") +
          '<p style="margin-top:18px"><button class="btn btn-lg dq-gold" id="dq-go">' +
            esc(T("startTest")) + "</button></p>" +
        "</section>";
      host.querySelector("#dq-go").onclick = start;
      roadPicture();
    }

    /* the province's own road across the top of the start card */
    function roadPicture() {
      var d = host.querySelector("#dq-road");
      if (!d) return;
      if (!window.CQRide) { window.addEventListener("load", roadPicture, { once: true }); return; }
      if (d.shadowRoot || !window.CQRoads) return;
      d.className = "dq-road";
      window.CQRide.poster(d, { car: true, world: window.CQRoads(P.code), pos: 6, title: L(P.name) });
    }

    function start() {
  /* the written-out answers are hidden while a test is in progress —
     otherwise you could scroll past the question and read the key */
  document.body.classList.add("quiz-live");
      build(); cur = 0; answered = false;
      var tb = host.querySelector("#dq-tmr");
      timed = !UNTIMED || !!(tb && tb.checked);
      left = MINUTES * 60; used = 0;
      host.innerHTML =
        '<section class="panel">' +
          '<div class="quiz-meta">' +
            '<span class="pill" id="dq-count"></span>' +
            '<span class="pill" id="dq-sec"></span>' +
            '<span class="timer" id="dq-timer"></span>' +
          "</div>" +
          '<div class="progress"><span id="dq-bar"></span></div>' +
          '<div id="dq-art"></div>' +
          '<h3 id="dq-q" style="margin-top:10px"></h3>' +
          '<div class="options" id="dq-opts"></div>' +
          '<div id="dq-exp" class="explain" style="display:none"></div>' +
          '<div class="center" style="margin-top:18px">' +
            '<button class="btn" id="dq-next" style="display:none"></button></div>' +
          '<div class="center" style="margin-top:10px">' +
            '<button class="btn btn-ghost" id="dq-quit">' + esc(T("quit")) + "</button></div>" +
        "</section>";
      host.querySelector("#dq-next").onclick = next;
      var quit = function () {
        if (confirm(T("quitAsk"))) {
          stopClock();
          focusOff();
          /* quitting ends the test too, so the answers come back */
          document.body.classList.remove("quiz-live");
          screenStart();
        }
      };
      host.querySelector("#dq-quit").onclick = quit;
      startClock();
      show();
      qs.forEach(function (it) {
        it.sub = SECS.length > 1 ? L(SECS.filter(function (s) { return s.id === it.sec; })[0].name) : "";
      });
      if (roadTrip(qs, {
        clock: function () { var t = host.querySelector("#dq-timer"); return t ? t.textContent : ""; },
        done: function () { stopClock(); finish(false); },
        leave: function () {
          stopClock();
          document.body.classList.remove("quiz-live");
          screenStart();
        }
      })) return;
      focusOn(host.querySelector("section"), "dq-next", quit, function (dir) {
        var k = beside(cur, qs.length, dir, givenAt);
        if (k < 0) { stopClock(); finish(false); return; }
        cur = k; show();
      });
    }

    function startClock() {
      stopClock();
      paintClock();
      tick = setInterval(function () {
        if (!timed) { used++; paintClock(); return; }
        left--;
        paintClock();
        if (left <= 0) { stopClock(); if (window.CQRide) window.CQRide.close(); finish(true); }
      }, 1000);
    }
    function stopClock() { if (tick) { clearInterval(tick); tick = null; } }
    function paintClock() {
      var t = host.querySelector("#dq-timer");
      if (!t) return;
      var v = timed ? left : used;
      var m = Math.floor(v / 60), s = v % 60;
      t.textContent = (timed ? "" : "⏱️ ") + m + ":" + (s < 10 ? "0" : "") + s;
      t.style.color = (timed && left <= 60) ? "var(--red-dark)" : (timed ? "" : "var(--muted)");
    }

    function show() {
      var item = qs[cur], q = item.q;
      var sec = SECS.filter(function (s) { return s.id === item.sec; })[0];
      answered = false; picked = -1;
      host.querySelector("#dq-count").textContent = T("questionOf", cur + 1, qs.length);
      host.querySelector("#dq-sec").textContent = L(sec.name);
      host.querySelector("#dq-bar").style.width = ((cur / qs.length) * 100) + "%";
      host.querySelector("#dq-art").innerHTML = q.sign ? signHTML(q.sign, true) : "";
      host.querySelector("#dq-q").textContent = qText(q);
      var box = host.querySelector("#dq-opts");
      box.innerHTML = qOpts(q).map(function (a, i) {
        return '<button class="option" data-i="' + i + '">' + esc(a) + "</button>";
      }).join("");
      Array.prototype.forEach.call(box.children, function (b) {
        b.onclick = function () { answer(parseInt(b.getAttribute("data-i"), 10)); };
      });
      host.querySelector("#dq-exp").style.display = "none";
      var nb = host.querySelector("#dq-next");
      nb.style.display = "none";
      nb.textContent = nextLabel(cur, qs.length, givenAt);
      nums();
      if (item.given >= 0) reveal(item.given);
      focusTop(host.querySelector("section"));
    }

    function givenAt(k) { return qs[k].given; }
    function nums() {
      numbers(host.querySelector("section"), qs.length, cur, givenAt,
        function (k) { return qs[k].given === qs[k].q.c; },
        function (k) { cur = k; show(); });
    }

    function answer(i) {
      if (answered) return;
      qs[cur].given = i;
      missMark(qs[cur].q, i === qs[cur].q.c);
      reveal(i);
      nums();
      focusShow(host.querySelector("section"), host.querySelector("#dq-exp"));
    }

    function reveal(i) {
      answered = true; picked = i;
      var q = qs[cur].q;
      var box = host.querySelector("#dq-opts");
      Array.prototype.forEach.call(box.children, function (b, k) {
        b.disabled = true; b.classList.add("disabled");
        if (k === q.c) b.classList.add("correct");
        else if (k === i) b.classList.add("wrong");
      });
      var exp = host.querySelector("#dq-exp");
      exp.innerHTML = "<strong>" + esc(i === q.c ? T("correctMark") : T("wrongMark")) +
                      ".</strong> " + (i === q.c ? "" : "<strong>" + esc(T("theAnswer", qOpts(q)[q.c])) + "</strong> ") +
                      esc(qExpl(q));
      exp.style.display = "";
      host.querySelector("#dq-next").style.display = "";
    }

    function next() {
      if (!answered) return;
      var k = nextOpen(cur, qs.length, givenAt);
      if (k < 0) { stopClock(); finish(false); return; }
      cur = k; show();
    }

    function finish(ranOut) {
  document.body.classList.remove("quiz-live");
      focusOff();
      var per = {}, all = 0;
      SECS.forEach(function (s) { per[s.id] = 0; });
      qs.forEach(function (it) {
        if (it.given === it.q.c) { per[it.sec]++; all++; }
      });
      var passed = OVERALL
        ? (all >= OVERALL)
        : SECS.every(function (s) { return per[s.id] >= s.pass; });

      var lines = SECS.map(function (s) {
        var got = per[s.id], ok = got >= s.pass;
        var mark = OVERALL ? "•" : (ok ? "✅" : "❌");
        var note = OVERALL ? "" :
          " <span class=\"muted\">(" + esc(T("sectionRule", s.pass, s.ask)) + ")</span>";
        return '<p class="score" style="margin:4px 0">' +
          mark + " " + esc(L(s.name)) + " — <strong>" + got + " / " + s.ask +
          "</strong>" + note + "</p>";
      }).join("");

      var missed = qs.filter(function (it) { return it.given !== it.q.c; });
      var rev = missed.length
        ? missed.map(function (it) {
            var q = it.q, opts = qOpts(q);
            return '<div class="panel" style="margin:12px 0">' +
              (q.sign ? signHTML(q.sign) : "") +
              "<p><strong>" + esc(qText(q)) + "</strong></p>" +
              '<p class="muted">' + esc(T("yourAnswer")) + " " +
                 esc(it.given >= 0 ? opts[it.given] : "—") + "</p>" +
              "<p>" + esc(T("correct")) + " <strong>" + esc(opts[q.c]) + "</strong></p>" +
              '<div class="explain">' + esc(qExpl(q)) + "</div></div>";
          }).join("")
        : '<p class="muted">' + esc(T("allRight")) + "</p>";

      host.innerHTML =
        '<section class="panel center">' +
          (ranOut ? '<p class="muted">' + esc(T("timeUp")) + "</p>" : "") +
          '<div class="result-big">' + (passed ? "✅" : "❌") + "</div>" +
          '<div class="result-big ' + (passed ? "pass" : "fail") + '">' +
             esc(passed ? T("pass") : T("fail")) + "</div>" +
          '<p class="score">' + esc(T("scored", all, qs.length)) + "</p>" +
          '<div style="margin:14px 0">' + lines + "</div>" +
          '<p class="muted">' + esc(passed ? T("passMsg") : T("failMsg")) + "</p>" +
          '<p style="margin:20px 0"><button class="btn btn-lg" id="dq-again">' +
             esc(T("tryAgain")) + "</button></p>" +
          '<h3 style="margin-top:26px">' + esc(T("review")) + "</h3>" +
          '<div style="text-align:left">' + rev + "</div>" +
        "</section>";
      host.querySelector("#dq-again").onclick = function () {
        start();
        if (only && host.scrollIntoView) host.scrollIntoView({ block: "start" });
      };
      /* inside a study page the test sits far down: show its result, not the top */
      if (only && host.scrollIntoView) host.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    }

    if (only) { start(); return; }
    missStrip(host, true);
    screenStart();
  }

  /* =========================================================================
     2. STUDY THE SIGNS — every sign, grouped, with its name and a practice run
     ========================================================================= */
  function studySigns(mount) {
    var host = el(mount);
    if (!host || !P) return;
    host.setAttribute("data-no-i18n", "");
    missStrip(host);
    var cats = ["regulatory", "warning", "temporary", "information", "lights", "markings"];

    var nav = cats.map(function (c) {
      return '<button class="btn btn-ghost dq-tab" data-c="' + c + '">' +
             esc(L(S.cat[c])) + "</button>";
    }).join(" ");

    /* 28 Nov 2026: practice started only from a button under the whole
       gallery. Now the group's button sits above its pictures as well as below
       them, and (29 Nov) one big button runs this part's own test. */
    host.innerHTML =
      '<p class="center muted" style="margin:0 0 10px">' + esc(T("howSigns")) + "</p>" +
      '<div id="dq-all"></div>' +
      '<div class="center dq-tabs" style="margin-bottom:14px">' + nav + "</div>" +
      '<div id="dq-cat"></div>';

    function jump() {
      var b = el("#dq-prac-box");
      if (b && b.scrollIntoView) b.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function paint(c) {
      Array.prototype.forEach.call(host.querySelectorAll(".dq-tab"), function (b) {
        b.classList.toggle("on", b.getAttribute("data-c") === c);
      });
      var ids = signsInCat(c);
      var cards = ids.map(function (id) {
        return '<div class="dq-card">' + signHTML(id) +
               "<p>" + esc(L(META[id])) + "</p></div>";
      }).join("");
      var qcount = bySec("signs").filter(function (q) {
        return q.sign && metaOf(q.sign) && metaOf(q.sign).cat === c;
      }).length;
      el("#dq-cat").innerHTML =
        '<section class="panel">' +
          "<h2>" + esc(L(S.cat[c])) + "</h2>" +
          '<p class="muted">' + esc(L(S.catNote[c])) + " " +
             esc(T("signsCount", ids.length)) + ".</p>" +
          (qcount ? '<p><button class="btn btn-green dq-prac">' + esc(T("practiceThis")) +
             " (" + esc(T("qCount", qcount)) + ")</button></p>" : "") +
          /* 30 Nov 2026: the quiz opens here, under the button, not below the pictures */
          '<div id="dq-prac-box"></div>' +
          '<h3 style="margin:18px 0 6px">' + esc(T("signsHead")) + "</h3>" +
          '<div class="dq-gallery">' + cards + "</div>" +
          (qcount ? '<p class="center" style="margin-top:18px">' +
             '<button class="btn btn-green dq-prac" id="dq-prac">' + esc(T("practiceThis")) +
             " (" + esc(T("qCount", qcount)) + ")</button></p>" : "") +
        "</section>";
      Array.prototype.forEach.call(host.querySelectorAll(".dq-prac"), function (pb) {
        pb.onclick = function () {
          practice(el("#dq-prac-box"), bySec("signs").filter(function (q) {
            return q.sign && metaOf(q.sign) && metaOf(q.sign).cat === c;
          }));
          jump();
        };
      });
      window.scrollTo(0, 0);
    }

    partStart("signs", 2);
    Array.prototype.forEach.call(host.querySelectorAll(".dq-tab"), function (b) {
      b.onclick = function () { paint(b.getAttribute("data-c")); };
    });
    paint("regulatory");
  }

  /* =========================================================================
     3. STUDY THE RULES — chapter by chapter, no timer
     ========================================================================= */
  function studyRules(mount) {
    var host = el(mount);
    if (!host || !P) return;
    host.setAttribute("data-no-i18n", "");
    missStrip(host);
    var topics = P.topics || [];

    /* 28 Nov 2026: a visitor could not find where practice starts -- the quiz
       sat below a chapter's closed questions with nothing at the top to say so.
       Now: a practise button at the top of each chapter that jumps straight to
       its quiz, and (29 Nov) one big button for this part's own test, so nobody has
       to choose a chapter before they can start. */
    host.innerHTML =
      '<p class="center muted" style="margin:0 0 10px">' + esc(T("howRules")) + "</p>" +
      '<div id="dq-all"></div>' +
      '<div class="center dq-tabs" style="margin-bottom:14px">' +
        topics.map(function (t) {
          return '<button class="btn btn-ghost dq-tab" data-t="' + t.id + '">' +
                 esc(L(t)) + "</button>";
        }).join(" ") +
      "</div><div id=\"dq-cat\"></div>";

    function paint(id) {
      Array.prototype.forEach.call(host.querySelectorAll(".dq-tab"), function (b) {
        b.classList.toggle("on", b.getAttribute("data-t") === id);
      });
      var t = topics.filter(function (x) { return x.id === id; })[0];
      var list = byTopic(id);
      /* 30 Nov 2026: the chapter's quiz comes first, right under its name, and
         the questions to study come after it. It used to sit under all sixteen
         closed questions, so a visitor had to scroll past the whole list to
         find it. */
      el("#dq-cat").innerHTML =
        '<section class="panel dq-chap-h">' +
          "<h2>" + esc(L(t)) + "</h2>" +
          '<p class="muted" style="margin:0">' + esc(T("qCount", list.length)) + " · " + esc(T("noTimer")) + "</p>" +
        "</section>" +
        '<div id="dq-prac-box"></div>' +
        '<section class="panel">' +
          "<h3>" + esc(T("studyHead", list.length)) + "</h3>" +
          '<p class="muted" style="font-size:14px">' + esc(T("studyTap")) + "</p>" +
          '<div id="dq-learn"></div>' +
        "</section>";
      el("#dq-learn").innerHTML = list.map(function (q, i) {
        var opts = qOpts(q);
        return "<details class=\"dq-learn\"><summary>" + (i + 1) + ". " + esc(qText(q)) +
          "</summary><p><strong>" + esc(T("correct")) + " " + esc(opts[q.c]) +
          "</strong></p><div class=\"explain\">" + esc(qExpl(q)) + "</div></details>";
      }).join("");
      practice(el("#dq-prac-box"), list, true);
      window.scrollTo(0, 0);
    }

    function jump() {
      var b = el("#dq-prac-box");
      if (b && b.scrollIntoView) b.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    partStart("rules", 7);
    Array.prototype.forEach.call(host.querySelectorAll(".dq-tab"), function (b) {
      b.onclick = function () { paint(b.getAttribute("data-t")); };
    });
    if (topics.length) paint(topics[0].id);
  }

  /* =========================================================================
     FOCUS MODE (30 December 2026)
     Once a test or a practice run is under way, the question box fills the
     screen and nothing else on the page can move it: a thin bar at the top
     (close, question count, progress), the question, the four answers, the
     explanation once you have answered, and one wide Next button pinned to the
     bottom. The Next button is always in the same place, greyed out until you
     answer. A new question starts at the top. Close (or Esc) puts the page back.

     Explicit starts (the full test, a part test, "practise this group", the
     mistakes run) open it straight away, on any screen. The warm-up ten at the
     top of a practice page opens it on the first answer (on computers too:
     30 December 2026), so nobody lands on a page that is already a pop-up.

     The styles are injected here rather than in css/style.css because only the
     driving pages need them.
     ========================================================================= */
  var FCSS =
    "html.dq-focus-on,html.dq-focus-on body{overflow:hidden}" +
    "html.dq-focus-on .tv-btn,html.dq-focus-on .fs-btn{display:none!important}" +
    ".dqf-x{display:none}" +
    ".dq-focus{position:fixed!important;top:0;right:0;bottom:0;left:0;z-index:2000;margin:0!important;" +
      "border:0!important;border-radius:0!important;box-shadow:none!important;background:var(--card)!important;" +
      "overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 16px 132px!important}" +
    ".dqf-open{background:none;border:1px solid #d5d9df;border-radius:999px;color:#23263a;font:700 14px/1 inherit;" +
      "font-family:inherit;padding:9px 14px;min-height:38px;cursor:pointer}.dqf-open:hover{background:#f4f5f7}" +
    ".dq-focus .qz-segs{display:none!important}" +
    ".dq-focus .dqf-open,.dq-focus #dq-quit{display:none}" +
    ".dqf-nums{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px;margin:0 0 10px;scrollbar-width:thin}" +
    ".dqf-nums button{flex:0 0 38px;width:38px;height:38px;border-radius:10px;border:2px solid #d5d9df;background:#fff;" +
      "color:#23263a;font-family:inherit;font-weight:800;font-size:15px;line-height:1;padding:0;cursor:pointer}" +
    ".dqf-nums button:hover{border-color:#4a5160}" +
    ".dqf-nums .ok{background:#e6f7f4;border-color:#2a9d8f;color:#14695f}" +
    ".dqf-nums .no{background:#fdecee;border-color:#e32231;color:#a3151f}" +
    ".dqf-nums .now{box-shadow:0 0 0 3px #0f3b3a}" +
    /* on the page itself the numbers wait for the first answer, so the question sits higher */
    ".panel:not(.dq-focus)>.dqf-nums:not(:has(.ok,.no)){display:none}" +
    "html[data-theme=dark] .dqf-nums button,html[data-theme=dark] .dqf-open{background:#232a38;border-color:#3d4658;color:#e8eaf0}" +
    "html[data-theme=dark] .dqf-nums .ok{background:#17403b;border-color:#2a9d8f;color:#a9eee4}" +
    "html[data-theme=dark] .dqf-nums .no{background:#4a1c22;border-color:#e63946;color:#ffc9ce}" +
    "html[data-theme=dark] .dqf-nums .now{box-shadow:0 0 0 3px #e8eaf0}" +
    "html[data-theme=dark] .dqf-open:hover,html[data-theme=dark] .dq-focus .dqf-x:hover{background:#2e374a}" +
    ".dq-focus>*:not(.dqf-head):not(.dqf-foot){max-width:var(--dqw,640px);margin-left:auto!important;margin-right:auto!important}" +
    ".dq-focus .dqf-head{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:12px;" +
      "margin:0 -16px 16px;padding:10px 16px;background:var(--card);border-bottom:1px solid var(--line)}" +
    ".dq-focus .dqf-hin{flex:1;min-width:0;max-width:var(--dqw,640px);margin:0 auto}" +
    ".dq-focus .dqf-x{display:inline-flex;align-items:center;justify-content:center;gap:8px;" +
      "min-width:42px;height:42px;padding:0 14px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);" +
      "font-family:inherit;font-weight:800;font-size:15px;line-height:1;cursor:pointer}" +
    ".dq-focus .dqf-x:hover{border-color:#4a5160;background:#f4f5f7}" +
    "@media (max-width:700px){.dq-focus .dqf-x span{display:none}.dq-focus .dqf-x{padding:0}}" +
    ".dq-focus .quiz-meta{margin:0 0 7px;gap:6px}.dq-focus .quiz-meta .pill{margin:0}" +
    ".dq-focus .progress{margin:0;height:10px}" +
    ".dq-focus h3{font-size:20px;line-height:1.35}" +
    ".dq-focus .dqf-foot{position:fixed!important;left:0;right:0;bottom:0;top:auto!important;z-index:3;" +
      "margin:0!important;padding:12px 16px calc(12px + env(safe-area-inset-bottom))!important;" +
      "background:var(--card)!important;box-shadow:0 -6px 18px rgba(43,45,66,.12)!important;text-align:center}" +
    ".dq-focus .dqf-foot button{display:block;width:100%;max-width:var(--dqw,640px);margin:0 auto;min-height:56px;" +
      "font-size:18px;border-radius:14px;background:#0f3b3a;color:#fff;box-shadow:none}" +
    ".dq-focus .dqf-foot button:hover{background:#0b2d2c}" +
    ".dq-focus .dqf-foot button[style*='none']{display:block!important;background:#e9ebee!important;" +
      "color:var(--muted)!important;pointer-events:none}" +
    /* the two arrows: beside the question on a wide screen; on a phone the back
       arrow sits next to the Next button, which is the forward one */
    ".dqf-arr{display:none}" +
    ".dq-focus .dqf-arr{display:flex;align-items:center;justify-content:center;position:fixed;z-index:4;padding:0 0 5px;" +
      "font-family:inherit;font-weight:700;font-size:34px;line-height:1;color:#0f3b3a;background:#fff;" +
      "border:2px solid #d5d9df;cursor:pointer;touch-action:manipulation}" +
    ".dq-focus .dqf-arr:hover{border-color:#0f3b3a}" +
    ".dq-focus .dqf-arr:disabled{color:#c3c8d0;border-color:#e9ebee;cursor:default}" +
    "@media (max-width:899px){.dq-focus .dqf-fwd{display:none}" +
      ".dq-focus .dqf-prev{left:max(16px,calc(50vw - 320px));bottom:calc(12px + env(safe-area-inset-bottom));width:56px;height:56px;border-radius:14px}" +
      ".dq-focus .dqf-foot{padding-left:max(82px,calc(50vw - 254px))!important;padding-right:max(16px,calc(50vw - 320px))!important}" +
      ".dq-focus .dqf-foot button{max-width:none}}" +
    "@media (min-width:900px){.dq-focus .dqf-arr{top:50%;width:48px;height:72px;border-radius:14px}" +
      ".dq-focus .dqf-prev{left:calc(50vw - var(--dqw,640px)/2 - 58px)}" +
      ".dq-focus .dqf-fwd{left:calc(50vw + var(--dqw,640px)/2 + 10px)}}" +
    "html[data-theme=dark] .dq-focus .dqf-arr{background:#232a38;border-color:#3d4658;color:#e8eaf0}" +
    "html[data-theme=dark] .dq-focus .dqf-arr:disabled{color:#596377;border-color:#2c3444}" +
    /* bigger screens get a bigger quiz: a 640px column was lost on a 27-inch monitor */
    "@media (min-width:1100px) and (min-height:760px){.dq-focus{--dqw:860px}.dq-focus h3{font-size:27px}" +
      ".dq-focus>.dqf-head+*{margin-top:26px!important}" +
      ".dq-focus .option{font-size:19px;min-height:64px}.dq-focus .explain{font-size:19px}}" +
    "@media (min-width:1240px) and (min-height:640px){.dq-focus .dqf-nums{position:fixed;left:18px;top:92px;" +
      "display:grid;grid-template-columns:repeat(2,42px);gap:8px;overflow:visible;margin:0!important;padding:0}" +
      ".dq-focus .dqf-nums.many{grid-template-columns:repeat(4,38px);gap:7px}" +
      ".dq-focus .dqf-nums button{width:auto;height:42px}.dq-focus .dqf-nums.many button{height:38px}" +
      ".dq-focus>.dqf-nums+*{margin-top:26px!important}}" +
    "@media (min-width:1240px) and (max-width:1365px){.dq-focus{--dqw:640px}}" +
    "@media (min-width:1900px) and (min-height:1000px){.dq-focus{--dqw:1100px}.dq-focus h3{font-size:36px}" +
      ".dq-focus .quiz-meta{font-size:20px}.dq-focus .quiz-meta .pill,.dq-focus .timer{font-size:19px}" +
      ".dq-focus .dq-sign-lg svg{width:220px;height:220px}" +
      ".dq-focus .options{gap:16px;margin:26px 0}.dq-focus .option{font-size:23px;min-height:82px;padding-left:84px}" +
      ".dq-focus .option::before{width:46px;height:46px;font-size:20px;left:20px}" +
      ".dq-focus .dqf-nums{left:calc(50vw - 860px);top:120px;grid-template-columns:repeat(2,58px);gap:12px}" +
      ".dq-focus .dqf-nums.many{grid-template-columns:repeat(4,52px);gap:10px}" +
      ".dq-focus .dqf-nums button{height:58px;font-size:20px}.dq-focus .dqf-nums.many button{height:52px}" +
      ".dq-focus .explain{font-size:22px}.dq-focus .dqf-foot button{min-height:68px;font-size:22px}}";

  var focused = null;
  function focusStyle() {
    if (document.getElementById("dqf-css")) return;
    var st = document.createElement("style");
    st.id = "dqf-css";
    st.textContent = FCSS;
    document.head.appendChild(st);
  }
  function focusOn(sec, nextId, onClose, onStep) {
    if (!sec || sec.classList.contains("dq-focus")) return;
    focusStyle();
    var head = sec.querySelector(".dqf-head");
    if (!head) {
      head = document.createElement("div");
      head.className = "dqf-head";
      var x = document.createElement("button");
      x.type = "button";
      x.className = "dqf-x";
      x.setAttribute("aria-label", T("closeQuiz"));
      x.innerHTML = '✕<span>' + esc(T("closeQuiz")) + "</span>";
      head.appendChild(x);
      var inner = document.createElement("div");
      inner.className = "dqf-hin";
      var meta = sec.querySelector(".quiz-meta"), prog = sec.querySelector(".progress");
      if (meta) inner.appendChild(meta);
      if (prog) inner.appendChild(prog);
      head.appendChild(inner);
      sec.insertBefore(head, sec.firstChild);
      var nums = sec.querySelector(".dqf-nums");
      if (nums) sec.insertBefore(nums, head.nextSibling);
    }
    head.querySelector(".dqf-x").onclick = function () { if (onClose) onClose(); else focusOff(); };
    var nb = sec.querySelector("#" + nextId);
    if (nb && nb.parentNode) nb.parentNode.classList.add("dqf-foot");
    if (onStep && !sec.dqfStep) turning(sec, onStep);
    sec.classList.add("dq-focus");
    sec.setAttribute("role", "dialog");
    sec.setAttribute("aria-modal", "true");
    document.documentElement.classList.add("dq-focus-on");
    focused = sec;
    sec.scrollTop = 0;
    focused.dqfClose = head.querySelector(".dqf-x").onclick;
  }
  /* Turning the page (31 December 2026). After an answer, a tap on the right
     half of the screen goes on and a tap on the left half goes back, the same as
     the two arrows, the arrow keys and a swipe. Before an answer only going back
     works, so a stray tap never skips a question. A tap never ends the test:
     that takes the Next button or the arrow. */
  function turning(sec, onStep) {
    sec.dqfStep = function (dir, soft) {
      var can = sec.dqfCan || {};
      if (dir < 0 ? !can.back : !can.on) return;
      if (dir > 0 && soft && (can.end || Date.now() - (can.at || 0) < 500)) return;
      onStep(dir);
    };
    [[-1, "dqf-prev", "‹", "goBack"], [1, "dqf-fwd", "›", "goOn"]].forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dqf-arr " + d[1];
      b.textContent = d[2];
      b.setAttribute("aria-label", T(d[3]));
      b.onclick = function () { sec.dqfStep(d[0]); };
      sec.appendChild(b);
    });
    sec.addEventListener("click", function (e) {
      if (!sec.classList.contains("dq-focus")) return;
      if (e.target.closest("button,a,input,label,audio,.dqf-head,.dqf-foot,.dqf-nums")) return;
      if (String(window.getSelection ? window.getSelection() : "")) return;   /* selecting text */
      sec.dqfStep(e.clientX > window.innerWidth / 2 ? 1 : -1, true);
    });
    var x0 = null, y0 = 0;
    sec.addEventListener("touchstart", function (e) {
      var t = e.touches[0];
      x0 = (e.touches.length > 1 || t.clientX < 25 || e.target.closest(".dqf-nums")) ? null : t.clientX;
      y0 = t.clientY;
    }, { passive: true });
    sec.addEventListener("touchend", function (e) {
      if (x0 === null || !sec.classList.contains("dq-focus")) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) sec.dqfStep(dx < 0 ? 1 : -1, true);
    }, { passive: true });
    arrows(sec);
  }
  function arrows(sec) {
    var can = sec.dqfCan || {}, a = sec.querySelector(".dqf-prev"), b = sec.querySelector(".dqf-fwd");
    if (a) a.disabled = !can.back;
    if (b) b.disabled = !can.on;
  }
  /* where an arrow leads: the page beside this one; past the last question, the
     next one still open. -1 = nothing left, show the result. */
  function beside(cur, n, dir, given) {
    if (dir < 0) return Math.max(0, cur - 1);
    return cur < n - 1 ? cur + 1 : nextOpen(cur, n, given);
  }
  function focusOff() {
    document.documentElement.classList.remove("dq-focus-on");
    if (focused) {
      focused.classList.remove("dq-focus");
      focused.removeAttribute("role");
      focused.removeAttribute("aria-modal");
    }
    focused = null;
  }
  /* The question numbers (30 December 2026): down the side on a computer, one row
     under the bar on a phone, and they work like page numbers: any of them can be
     pressed. A number turns green or red once answered, and pressing it shows
     that question again with the answer and the reason.
     given(k) is -1 until question k is answered. */
  function numbers(sec, n, cur, given, right, go) {
    var nav = sec.querySelector(".dqf-nums");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "dqf-nums";
      nav.setAttribute("aria-label", T("numbers"));
      var after = sec.querySelector(".dqf-head") || sec.querySelector(".progress");
      after.parentNode.insertBefore(nav, after.nextSibling);
    }
    var h = "";
    for (var k = 0; k < n; k++) {
      var done = given(k) >= 0, ok = done && right(k);
      h += '<button type="button" data-k="' + k + '" class="' + (done ? (ok ? "ok" : "no") : "") +
           (k === cur ? " now" : "") + '"' + (k === cur ? ' aria-current="step"' : "") +
           ' aria-label="' +
           esc(T(done ? (ok ? "numRight" : "numWrong") : "numNow", k + 1)) + '">' + (k + 1) + "</button>";
    }
    nav.innerHTML = h;
    nav.classList.toggle("many", n > 16);
    Array.prototype.forEach.call(nav.children, function (b) {
      b.onclick = function () { go(parseInt(b.getAttribute("data-k"), 10)); };
    });
    var was = sec.dqfCan || {}, on = given(cur) >= 0;
    sec.dqfCan = { back: cur > 0, on: on, end: on && beside(cur, n, 1, given) < 0,
                   at: on && !(was.on && was.cur === cur) ? Date.now() : was.at, cur: cur };
    arrows(sec);
    var now = nav.children[cur];
    if (now && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = now.offsetLeft - nav.clientWidth / 2 + 20;
  }
  function focusTop(sec) {
    if (sec && sec.classList.contains("dq-focus")) sec.scrollTop = 0;
  }
  /* after an answer: bring the explanation up above the Next bar, without
     pushing the question out of sight */
  function focusShow(sec, el) {
    if (!sec || !el || !sec.classList.contains("dq-focus")) return;
    var foot = sec.querySelector(".dqf-foot"), head = sec.querySelector(".dqf-head");
    var floor = window.innerHeight - (foot ? foot.getBoundingClientRect().height : 0) - 10;
    var r = el.getBoundingClientRect();
    if (r.bottom <= floor) return;
    /* never scroll the question itself out of sight */
    var q = sec.querySelector("h3");
    var room = (q ? q.getBoundingClientRect().top : r.top) - (head ? head.getBoundingClientRect().bottom : 0) - 10;
    var dy = Math.min(r.bottom - floor, room);
    if (dy <= 0) return;
    try { sec.scrollBy({ top: dy, behavior: "smooth" }); } catch (e) { sec.scrollTop += dy; }
  }
  document.addEventListener("keydown", function (e) {
    if (!focused) return;
    if ((e.key === "Escape" || e.key === "Esc") && focused.dqfClose) focused.dqfClose();
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && focused.dqfStep && !e.repeat &&
        !e.altKey && !e.ctrlKey && !e.metaKey) focused.dqfStep(e.key === "ArrowRight" ? 1 : -1, true);
  });

  /* =========================================================================
     Shared: an untimed practice run over any list of questions
     ========================================================================= */
  function practice(box, list, autoOpen, pool, focusNow, scene) {
    if (!box || !list || !list.length) return;
    /* pool is the whole bank this ten was drawn from. Without it "try another"
       can only reshuffle the same ten, which is what it used to do. */
    var size = list.length;
    var qs = shuffle(list), cur = 0, gave = [], score = 0, streak = 0, best = 0, done = false;

    function frame() {
      box.innerHTML =
        '<section class="panel" id="dq-p">' +
          '<div class="quiz-meta"><span class="pill" id="dq-pc"></span>' +
          '<span class="pill" id="dq-ps"></span>' +
          '<span class="pill" id="dq-pk" style="display:none"></span>' +
          '<button type="button" class="dqf-open" id="dq-pf">🚗 ' + esc(T("keepTrip")) + "</button></div>" +
          '<div class="progress"><span id="dq-pb"></span></div>' +
          '<div id="dq-part"></div>' +
          '<h3 id="dq-pq" style="margin-top:10px"></h3>' +
          '<div class="options" id="dq-po"></div>' +
          '<div id="dq-pe" class="explain" style="display:none"></div>' +
          '<div class="center" style="margin-top:16px">' +
            '<button class="btn" id="dq-pn" style="display:none"></button></div>' +
        "</section>";
      box.querySelector("#dq-pn").onclick = function () {
        if (!done) return;
        var k = nextOpen(cur, qs.length, givenAt);
        if (k < 0) { end(); return; }
        cur = k; show();
      };
      box.querySelector("#dq-pf").onclick = openFocus;
      focusStyle();
      show();
      if (focusNow || !autoOpen) openFocus();
    }

    function openFocus() {
      var list = qs.map(function (q, k) { return { q: q, given: gave[k] === undefined ? -1 : gave[k] }; });
      var start = [];
      list.forEach(function (it, k) {
        if (it.given < 0) return;
        start[k] = it.given === it.q.c ? 0 : 1 + [0, 1, 2, 3, 4, 5].filter(function (i) { return i !== it.q.c; }).indexOf(it.given);
      });
      function keep() {
        gave = []; score = 0; streak = 0; best = 0;
        list.forEach(function (it, k) {
          if (it.given < 0) { streak = 0; return; }
          gave[k] = it.given;
          if (it.given === it.q.c) { score++; streak++; if (streak > best) best = streak; } else streak = 0;
        });
      }
      if (roadTrip(list, {
        start: start, at: cur,
        done: function () { keep(); end(); },
        leave: function () { keep(); box.setAttribute("data-dqf-no", "1"); show(); }
      })) return;
      focusOn(box.querySelector("#dq-p"), "dq-pn", function () {
        focusOff();
        box.setAttribute("data-dqf-no", "1");     /* closed on purpose: stay on the page */
      }, function (dir) {
        var k = beside(cur, qs.length, dir, givenAt);
        if (k < 0) { end(); return; }
        cur = k; show();
      });
    }

    function show() {
      done = false;
      var q = qs[cur];
      box.querySelector("#dq-pc").textContent = T("questionOf", cur + 1, qs.length);
      box.querySelector("#dq-ps").textContent = score + " / " + qs.length;
      box.querySelector("#dq-pb").style.width = ((cur / qs.length) * 100) + "%";
      box.querySelector("#dq-part").innerHTML = q.sign ? signHTML(q.sign, true) : "";
      box.querySelector("#dq-pq").textContent = qText(q);
      var o = box.querySelector("#dq-po");
      o.innerHTML = qOpts(q).map(function (a, i) {
        return '<button class="option" data-i="' + i + '">' + esc(a) + "</button>";
      }).join("");
      Array.prototype.forEach.call(o.children, function (b) {
        b.onclick = function () { hit(parseInt(b.getAttribute("data-i"), 10)); };
      });
      box.querySelector("#dq-pe").style.display = "none";
      var k = box.querySelector("#dq-pk");
      k.textContent = T("streak", streak);
      k.style.display = streak > 1 ? "" : "none";
      var n = box.querySelector("#dq-pn");
      n.style.display = "none";
      n.textContent = nextLabel(cur, qs.length, givenAt);
      nums();
      if (gave[cur] !== undefined) reveal(gave[cur]);
      focusTop(box.querySelector("#dq-p"));
    }

    function givenAt(k) { return gave[k] === undefined ? -1 : gave[k]; }
    function nums() {
      numbers(box.querySelector("#dq-p"), qs.length, cur, givenAt,
        function (k) { return gave[k] === qs[k].c; },
        function (k) { cur = k; show(); });
    }

    function hit(i) {
      if (done) return;
      gave[cur] = i;
      var q = qs[cur];
      missMark(q, i === q.c);
      if (i === q.c) { score++; streak++; if (streak > best) best = streak; }
      else streak = 0;
      var k = box.querySelector("#dq-pk");
      k.textContent = T("streak", streak);
      k.style.display = streak > 1 ? "" : "none";
      box.querySelector("#dq-ps").textContent = score + " / " + qs.length;
      reveal(i);
      nums();
      var sec = box.querySelector("#dq-p");
      if (!sec.classList.contains("dq-focus") && !box.getAttribute("data-dqf-no")) openFocus();
      focusShow(sec, box.querySelector("#dq-pe"));
    }

    function reveal(i) {
      done = true;
      var q = qs[cur];
      var o = box.querySelector("#dq-po");
      Array.prototype.forEach.call(o.children, function (b, k) {
        b.disabled = true; b.classList.add("disabled");
        if (k === q.c) b.classList.add("correct");
        else if (k === i) b.classList.add("wrong");
      });
      var e = box.querySelector("#dq-pe");
      e.innerHTML = "<strong>" + esc(i === q.c ? T("correctMark") : T("wrongMark")) +
                    ".</strong> " + (i === q.c ? "" : "<strong>" + esc(T("theAnswer", qOpts(q)[q.c])) + "</strong> ") +
                    esc(qExpl(q));
      e.style.display = "";
      box.querySelector("#dq-pn").style.display = "";
    }

    function end() {
      focusOff();
      var pct = Math.round((score / qs.length) * 100);
      box.innerHTML =
        '<section class="panel center">' +
          '<div class="result-big">' + (pct >= 80 ? "✅" : "📘") + "</div>" +
          '<p class="score">' + esc(T("scored", score, qs.length)) + " — " + pct + "%</p>" +
          (best > 1 ? '<p class="muted">' + esc(T("streak", best)) + "</p>" : "") +
          '<p style="margin-top:16px">' +
            '<button class="btn" id="dq-pr">' + esc(T("tryAnother")) + "</button> " +
            '<button class="btn btn-ghost" id="dq-pshare">' + esc(T("challenge")) + "</button></p>" +
          '<p class="muted" id="dq-pmsg" style="min-height:20px"></p>' +
        "</section>";

      /* A NEW ten, not the same ten shuffled.
         pool is the whole bank; without it this could only reorder the ten the
         player had just answered, which is why nobody played a second round. */
      box.querySelector("#dq-pr").onclick = function () {
        var src = (pool && pool.length > size) ? shuffle(pool).slice(0, size) : list;
        list = src;
        qs = shuffle(src);
        cur = 0; gave = []; score = 0; streak = 0; best = 0;
        frame();
        if (scene) openFocus();
      };

      /* No account, no social login, nothing sent anywhere. The score becomes a
         line of text on the player's own clipboard and they decide who sees it. */
      box.querySelector("#dq-pshare").onclick = function () {
        var msg = T("shareMsg", score, qs.length) + " " + location.href;
        var said = function () { box.querySelector("#dq-pmsg").textContent = T("copied"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(said, function () { fallback(msg, said); });
        } else { fallback(msg, said); }
      };

      window.scrollTo(0, box.getBoundingClientRect().top + window.pageYOffset - 80);
    }

    /* Older browsers, and any page not served over https, have no clipboard API.
       A hidden textarea and execCommand still work everywhere. */
    function fallback(msg, said) {
      var ta = document.createElement("textarea");
      ta.value = msg;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:absolute;left:-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); said(); } catch (e) {}
      document.body.removeChild(ta);
    }

    if (scene) {
      sceneStart(box, { pos: 4, title: T("hitRoad"), text: T("qCount", size) + ". " + T("noTimer"),
        button: T("startPrac"), go: function () { frame(); openFocus(); } });
    }
    else if (autoOpen) frame();
    else { frame(); window.scrollTo(0, box.getBoundingClientRect().top + window.pageYOffset - 80); }
  }

  /* ------------------------------------------------------------------ API */
  window.CQDrive = {
    lang: LANG,
    province: P,
    text: T,
    pickLang: L,
    signHTML: signHTML,
    mock: mock,
    studySigns: studySigns,
    studyRules: studyRules,

    /* A short untimed warm-up, drawn from the whole bank, at the top of the
       *-practice-test pages. It waits behind the province's road scene; one
       tap on Start and the trip begins. */
    quickPractice: function (sel, n) {
      var box = document.querySelector(sel);
      if (!box || !window.CQ_DRIVE_Q) return;
      var all = window.CQ_DRIVE_Q;
      box.setAttribute("data-no-i18n", "");   /* already in the right language */
      missStrip(box, true);
      practice(box, shuffle(all).slice(0, n || 10), true, all, false, true);
    }
  };
})();
