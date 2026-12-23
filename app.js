/* 4Seasons, Entwurf von Leuchtseite. Keine Cookies, kein Tracking, nichts von fremden Servern. */
(function () {
  "use strict";
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function klemm(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* ---------- Kopfzeile ---------- */
  var kopf = $(".kopf"), nav = $(".nav"), men = $(".menue");
  function fest() { kopf.classList.toggle("fest", scrollY > 40); }
  addEventListener("scroll", fest, { passive: true }); fest();
  function menue(an) { nav.classList.toggle("offen", an); men.setAttribute("aria-expanded", an); men.textContent = an ? "Schließen" : "Menü"; }
  men.addEventListener("click", function () { menue(!nav.classList.contains("offen")); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("offen")) { menue(false); men.focus(); } });
  nav.addEventListener("click", function () { menue(false); });

  /* ---------- Effekte starten, sobald sie im Bild sind ---------- */
  if ("IntersectionObserver" in window && !ruhig) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("an"); io.unobserve(e.target); } }); }, { threshold: .25 });
    $$("[data-an]").forEach(function (e) { io.observe(e); });
  } else $$("[data-an]").forEach(function (e) { e.classList.add("an"); });

  /* ---------- Öffnungszeiten, immer nach deutscher Uhr ---------- */
  // Sonntag bis Samstag, Minuten seit Mitternacht. Quelle: Google-Profile, 23.12.2026
  var ZEIT = { satrup: [[], [540, 1110], [540, 1110], [540, 1110], [540, 1110], [510, 1110], [510, 930]], soerup: [[], [540, 1110], [540, 1110], [540, 1110], [540, 1110], [540, 1110], [510, 930]] };
  var TAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  function ostern(j) { var a = j % 19, b = j / 100 | 0, c = j % 100, d = b / 4 | 0, e = b % 4, g = (8 * b + 13) / 25 | 0, h = (19 * a + b - d - g + 15) % 30, i = c / 4 | 0, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(j, (n / 31 | 0) - 1, n % 31 + 1); }
  function feiertag(t) { // Schleswig-Holstein
    var d = new Date(t), k = d.getUTCDate() + "." + (d.getUTCMonth() + 1), r = Math.round((t - ostern(d.getUTCFullYear())) / 864e5);
    if (["1.1", "1.5", "3.10", "31.10", "25.12", "26.12"].indexOf(k) > -1 || [-2, 1, 39, 50].indexOf(r) > -1) return "zu";
    return k === "24.12" || k === "31.12" ? "frage" : "";
  }
  function jetzt() {
    var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { t: Date.UTC(p.year, p.month - 1, p.day), m: p.hour * 60 + p.minute };
  }
  function uhr(m) { return (m / 60 | 0) + ":" + ("0" + m % 60).slice(-2); }
  function stand(laden, n) {
    var Z = ZEIT[laden], f = feiertag(n.t), z = Z[new Date(n.t).getUTCDay()];
    if (f === "frage") return ["", "Heute bitte kurz anrufen, ob geöffnet ist"];
    if (!f && z.length && n.m >= z[0] && n.m < z[1]) return ["auf", "Jetzt geöffnet, bis " + uhr(z[1]) + " Uhr"];
    if (!f && z.length && n.m < z[0]) return ["", "Öffnet heute um " + uhr(z[0]) + " Uhr"];
    for (var i = 1; i < 9; i++) {
      var t = n.t + i * 864e5, w = new Date(t).getUTCDay(); f = feiertag(t);
      if (f === "frage") return ["", "Gerade geschlossen, " + (i === 1 ? "morgen" : TAG[w]) + " bitte vorher anrufen"];
      if (!f && Z[w].length) return ["", "Gerade geschlossen, öffnet " + (i === 1 ? "morgen" : TAG[w]) + " um " + uhr(Z[w][0]) + " Uhr"];
    }
    return ["", ""];
  }
  function zeiten() {
    var n = jetzt(), w = new Date(n.t).getUTCDay();
    $$("[data-status]").forEach(function (e) { var s = stand(e.dataset.status, n); e.className = "status " + s[0]; e.textContent = s[1]; });
    $$("tr[data-tage]").forEach(function (e) { e.classList.toggle("heute", e.dataset.tage.indexOf(w) > -1); });
  }
  zeiten(); setInterval(zeiten, 60000);
  window.__stand = stand;

  /* ---------- Der Raum: Wabenlampe aus dem Laden, perspektivisch weitergezeichnet ---------- */
  var raum = $(".raum");
  if (raum) (function () {
    var cv = $("canvas", raum), c = cv.getContext("2d"), knopf = $(".schalter", raum), rohr = [], W, H, P, d, mx = -999, my = -999, an = true, laeuft = false, start = 0;
    function bau() {
      d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
      cv.width = W * d; cv.height = H * d; P = H * 1.12; rohr = [];
      var vx = .297 * P, vy = .48 * P, s = .041, b = .0546, z0 = .985;
      function pkt(x, z) { return [vx + x * P / z, vy - .112 * P / z]; }
      function neu(x1, z1, x2, z2) {
        if (Math.min(z1, z2) < .19) return; var a = pkt(x1, z1), e = pkt(x2, z2); if (Math.max(a[0], e[0]) < P * .505 || Math.min(a[0], e[0]) > W + 40) return;
        var mxx = (a[0] + e[0]) / 2, z = (z1 + z2) / 2;
        rohr.push({ a: a, b: e, w: Math.max(1.1, .0021 * P / z), g: 1 - .72 * klemm((mxx - P * .5) / (W - P * .5), 0, 1), v: 0, x: mxx, y: (a[1] + e[1]) / 2, s: 250 + (mxx - P * .45) / W * 900 + Math.random() * 380, f: Math.random() });
      }
      for (var r = 0; r < 14; r++) for (var k = -1; k < 40; k++) {
        var z = .2 + r * s * 1.5, x = -.0068 + (k + (r % 2 ? .5 : 0)) * b; if (z + s > .97) continue;
        neu(x, z - s / 2, x, z + s / 2); neu(x, z + s / 2, x + b / 2, z + s); neu(x + b / 2, z + s, x + b, z + s / 2);
      }
      for (k = 0; k < 40; k++) neu(k * .04, z0, (k + 1) * .04, z0);
    }
    function male(t) {
      c.setTransform(d, 0, 0, d, 0, 0); var hell = an ? 1 : .18, y1 = .365 * P, y2 = .593 * P, g, warten = false;
      g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, "#2b231e"); g.addColorStop(1, "#3a302a"); c.fillStyle = g; c.fillRect(0, 0, W, y1 + 1);
      g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, "#3d342e"); g.addColorStop(1, "#2c2420"); c.fillStyle = g; c.fillRect(0, y1, W, y2 - y1 + 1);
      g = c.createLinearGradient(0, y2, 0, H); g.addColorStop(0, "#57473b"); g.addColorStop(.25, "#5f4f43"); g.addColorStop(1, "#372e28"); c.fillStyle = g; c.fillRect(0, y2, W, H - y2);
      g = c.createLinearGradient(P * .5, 0, W, 0); g.addColorStop(0, "rgba(18,16,15,0)"); g.addColorStop(.45, "rgba(18,16,15,.62)"); g.addColorStop(1, "rgba(18,16,15,.8)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (!an) { c.fillStyle = "rgba(8,7,7,.72)"; c.fillRect(0, 0, W, H); }
      c.lineCap = "butt"; c.globalCompositeOperation = "lighten";
      rohr.forEach(function (r) {
        var q = Math.hypot(r.x - mx, r.y - my), nah = klemm(1 - q / 300, 0, 1), z = an ? Math.min(1.15, r.g + nah * nah) : 0, e = t - start - r.s;
        if (an && e < 0) { z = 0; warten = true; } else if (an && e < 420 && !ruhig) { z *= Math.sin(e * .09 + r.f * 9) > -.1 ? 1 : .12; warten = true; r.v = z; }
        r.v += (z - r.v) * (ruhig ? 1 : .22); if (Math.abs(z - r.v) > .01) warten = true;
        if (r.v < .015) return;
        [[7, .045], [3, .12], [1, .95]].forEach(function (l) { c.globalAlpha = Math.min(1, r.v * l[1]); c.strokeStyle = l[0] === 1 ? "#fff0d9" : "#ffcf93"; c.lineWidth = r.w * l[0]; c.beginPath(); c.moveTo(r.a[0], r.a[1]); c.lineTo(r.b[0], r.b[1]); c.stroke(); });
      });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      return warten;
    }
    function takt(t) { if (!start) start = t; if (male(t)) requestAnimationFrame(takt); else laeuft = false; }
    function los() { if (!laeuft && W) { laeuft = true; requestAnimationFrame(takt); } }
    bau(); if (ruhig) start = -1e5; los();
    if ("ResizeObserver" in window) new ResizeObserver(function () { bau(); rohr.forEach(function (r) { r.s = -1e5; }); los(); }).observe(cv);
    raum.addEventListener("pointermove", function (e) { var b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; los(); });
    raum.addEventListener("pointerleave", function () { mx = my = -999; los(); });
    knopf.addEventListener("click", function () { an = !an; knopf.setAttribute("aria-pressed", an); document.documentElement.classList.toggle("dunkel", !an); start = performance.now(); rohr.forEach(function (r) { r.s = Math.random() * 350; }); los(); });
  })();

  /* ---------- Haarschnitte: Spiegelwand mit Filter und Großansicht ---------- */
  $$(".wand").forEach(function (wand) {
    var gross = wand.nextElementSibling, alle = $$(".spiegel", wand), filter = $$(".filter button", wand.parentNode), zahl = $(".treffer", wand.parentNode), i = 0, sx = null;
    function da() { return alle.filter(function (s) { return !s.hidden; }); }
    filter.forEach(function (f) {
      f.addEventListener("click", function () {
        filter.forEach(function (x) { x.setAttribute("aria-pressed", x === f); });
        alle.forEach(function (s) { s.hidden = !!f.dataset.art && s.dataset.art !== f.dataset.art; });
        wand.classList.toggle("gefiltert", !!f.dataset.art);
        zahl.textContent = da().length + " Bilder";
      });
    });
    function zeig(n) {
      var l = da(); i = (n + l.length) % l.length; var s = l[i], b = $(".glas", gross);
      b.textContent = ""; b.append($(".bild", s).cloneNode(true));
      $("h2", gross).textContent = s.dataset.titel; $(".stelle", gross).textContent = "Bild " + (i + 1) + " von " + l.length;
      $(".so-einen", gross).href = "termin.html?wunsch=" + encodeURIComponent(s.dataset.titel) + "&was=" + encodeURIComponent(s.dataset.art) + "#anfrage";
    }
    alle.forEach(function (s) { s.addEventListener("click", function () { zeig(da().indexOf(s)); gross.showModal(); }); });
    $(".vor", gross).addEventListener("click", function () { zeig(i + 1); });
    $(".zurueck", gross).addEventListener("click", function () { zeig(i - 1); });
    $(".zu", gross).addEventListener("click", function () { gross.close(); });
    $(".so-einen", gross).addEventListener("click", function () { gross.close(); });
    gross.addEventListener("click", function (e) { if (e.target === gross) gross.close(); });
    gross.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") zeig(i + 1); if (e.key === "ArrowLeft") zeig(i - 1); });
    gross.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    gross.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) zeig(i + (d < 0 ? 1 : -1)); });
  });

  // Hinweise und Mail-Vorschau gibt es nur, solange die Seite ein Entwurf ist
  if (!$("form[data-entwurf]")) $$(".nur-entwurf").forEach(function (x) { x.hidden = true; });

  /* ---------- Terminanfrage ---------- */
  var af = $("#anfrage");
  if (af) (function () {
    var e = af.elements, tage = $("#tage"), zeiten = $("#zeiten"), fertig = $("#fertig"), n = jetzt(), MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    function wert(name) { var x = $("[name=" + name + "]:checked", af); return x ? x.value : ""; }
    function iso(t) { return new Date(t).toISOString().slice(0, 10); }
    function lang(tag) { var d = new Date(tag + "T00:00Z"); return TAG[d.getUTCDay()] + ", " + d.getUTCDate() + ". " + MON[d.getUTCMonth()]; }
    function offen(tag) { // freie halbe Stunden laut Öffnungszeit, heute erst ab in einer Stunde
      var d = new Date(tag + "T00:00Z"), z = ZEIT[wert("laden") === "Sörup" ? "soerup" : "satrup"][d.getUTCDay()], l = [];
      if (z.length) for (var m = z[0]; m <= z[1] - 30; m += 30) if (d.getTime() > n.t || m >= n.m + 60) l.push(uhr(m));
      return l;
    }
    function knopf(name, w, inhalt) {
      var l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
      i.type = "radio"; i.name = name; i.value = w; i.id = name + "-" + w.replace(":", "-"); s.innerHTML = inhalt; l.append(i, s); return l;
    }
    // Kalender von Montag bis Samstag, gut acht Wochen. Zuerst sind fünf zu sehen, der Rest klappt auf
    (function () {
      var TAGMS = 864e5, ende = n.t + 59 * TAGMS, start = n.t - (new Date(n.t).getUTCDay() + 6) % 7 * TAGMS, anruf = [], zeile = 0;
      function frei(t) { return t >= n.t && t <= ende && !feiertag(t) && offen(iso(t)).length; }
      for (var i = 0, da = false; i < 6; i++) da = da || frei(start + i * TAGMS);
      if (!da) start += 7 * TAGMS;
      for (var w = start; w <= ende; w += 7 * TAGMS, zeile++) for (var j = 0; j < 6; j++) {
        var t = w + j * TAGMS, d = new Date(t), html = "<b>" + d.getUTCDate() + ".</b><small>" + (t === n.t ? "heute" : MON[d.getUTCMonth()].slice(0, 3)) + "</small>", x;
        if (t >= n.t && t <= ende && feiertag(t) === "frage") anruf.push(d.getUTCDate() + ". " + MON[d.getUTCMonth()]);
        if (frei(t)) { x = knopf("tag", iso(t), html); x.firstChild.setAttribute("aria-label", lang(iso(t))); }
        else { x = document.createElement("span"); x.className = "zu"; x.setAttribute("aria-hidden", "true"); x.innerHTML = html; }
        if (zeile > 4) x.hidden = true; tage.append(x);
      }
      $("#mehr-tage").hidden = zeile < 6;
      $("#mehr-tage").addEventListener("click", function () { var h = $$("[hidden]", tage); h.forEach(function (x) { x.hidden = false; }); this.hidden = true; var f = h.filter(function (x) { return x.tagName === "LABEL"; })[0]; if (f) f.firstChild.focus({ preventScroll: true }); });
      if (anruf.length) $("#tage-hinweis").textContent += " Am " + anruf.join(" und ") + " rufen Sie bitte kurz an.";
    })();
    function zeigZeiten() {
      var alt = wert("zeit"), tag = wert("tag"); zeiten.textContent = "";
      $("#zeiten-leer").hidden = !!tag; if (!tag) return;
      offen(tag).forEach(function (z) { var x = knopf("zeit", z, z); if (z === alt) x.firstChild.checked = true; zeiten.append(x); });
    }
    function zettel() {
      var w = { laden: wert("laden"), was: wert("was"), tag: wert("tag"), zeit: wert("zeit") };
      $("#z-laden").textContent = w.laden || "–"; $("#z-was").textContent = w.was || "–"; $("#z-tag").textContent = w.tag ? lang(w.tag) : "–"; $("#z-zeit").textContent = w.zeit ? w.zeit + " Uhr" : "–"; return w;
    }
    function wunsch(q) {
      var p = new URLSearchParams(q); if (p.get("wunsch")) e.nachricht.value = "So wie auf dem Bild „" + p.get("wunsch").slice(0, 80) + "“";
      $$("[name=was]", af).forEach(function (x) { if (x.value === p.get("was")) x.checked = true; }); zettel();
    }
    af.addEventListener("change", function (ev) { if (ev.target.name === "laden" || ev.target.name === "tag") zeigZeiten(); zettel(); var p = $("#f-" + ev.target.name); if (p) fehler(ev.target.name, ""); });
    af.addEventListener("input", function (ev) { if (ev.target.getAttribute("aria-invalid")) fehler(ev.target.name, ""); });
    addEventListener("wunsch", function (ev) { wunsch(ev.detail); }); wunsch(location.search);
    function fehler(name, text) {
      var p = $("#f-" + name), feld = e[name]; p.textContent = text; p.hidden = !text;
      if (feld && feld.nodeType) { if (text) feld.setAttribute("aria-invalid", "true"); else feld.removeAttribute("aria-invalid"); } return text ? name : "";
    }
    function pruefen(w) {
      return [fehler("laden", w.laden ? "" : "Bitte wählen Sie einen Laden."), fehler("was", w.was ? "" : "Bitte wählen Sie eine Leistung."), fehler("tag", w.tag ? "" : "Bitte wählen Sie einen Tag."), fehler("zeit", !w.tag || w.zeit ? "" : "Bitte wählen Sie eine Uhrzeit."),
        fehler("name", e.name.value.trim().length > 1 ? "" : "Bitte geben Sie Ihren Namen ein."), fehler("email", /^\S+@\S+\.\S{2,}$/.test(e.email.value.trim()) ? "" : "Bitte geben Sie eine gültige E-Mail-Adresse ein, dorthin schicken wir die Bestätigung.")].filter(Boolean)[0];
    }
    function danke(w) {
      $("#d-name").textContent = e.name.value.trim(); $("#d-mail").textContent = e.email.value.trim(); $("#d-termin").textContent = lang(w.tag) + " um " + w.zeit + " Uhr"; $("#d-rest").textContent = w.was + " in " + w.laden;
      if (af.hasAttribute("data-entwurf")) mails(w);
      af.hidden = true; fertig.hidden = false; fertig.focus({ preventScroll: true }); fertig.scrollIntoView({ behavior: "instant", block: "start" });
    }
    // Nur im Entwurf: zeigt die drei Mails, die der Server später verschickt
    function mails(w) {
      var name = e.name.value.trim(), termin = lang(w.tag) + " um " + w.zeit + " Uhr", ort = $("[name=laden]:checked", af).dataset.adresse;
      function brief(id, an, betreff, titel, text, zeilen) {
        var b = $(id); $(".b-an", b).textContent = an; $(".b-betreff", b).textContent = betreff; $("h4", b).textContent = titel; $(".b-text", b).textContent = text;
        var dl = $("dl", b); dl.textContent = ""; zeilen.forEach(function (z) { if (!z[1]) return; var a = document.createElement("dt"), c = document.createElement("dd"); a.textContent = z[0]; c.textContent = z[1]; dl.append(a, c); });
      }
      var basis = [["Laden", w.laden + ", " + ort], ["Leistung", w.was], ["Termin", termin]];
      brief("#m1", e.email.value.trim(), "Ihre Terminanfrage bei 4Seasons " + w.laden, "Ihre Anfrage ist da", "Guten Tag " + name + ", vielen Dank für Ihre Anfrage. Der Termin ist noch nicht fest. Wir prüfen, ob er frei ist, und schicken Ihnen dann eine Terminbestätigung.", basis);
      brief("#m2", "4Seasons " + w.laden, "Terminanfrage " + w.laden + ": " + termin, "Neue Terminanfrage", "Bitte bestätigen oder eine andere Zeit vorschlagen. Der Kunde bekommt dann automatisch eine Mail.", [["Kunde", name], ["Telefon", e.telefon.value.trim()], ["Leistung", w.was], ["Termin", termin], ["Nachricht", e.nachricht.value.trim()]]);
      brief("#m3", e.email.value.trim(), "Termin bestätigt: " + termin, "Ihr Termin steht", "Guten Tag " + name + ", wir haben Ihren Termin eingetragen und freuen uns auf Sie. Falls etwas dazwischenkommt, rufen Sie bitte kurz an.", basis);
      $("#m3").classList.add("wartet"); $("#bestaetigen").disabled = false; $("#bestaetigen").textContent = "Termin bestätigen";
    }
    $("#bestaetigen").addEventListener("click", function () { this.disabled = true; this.textContent = "Bestätigt"; $("#m3").classList.remove("wartet"); $("#m3").scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "nearest" }); });
    $("#neue").addEventListener("click", function () { af.reset(); zeigZeiten(); zettel(); fertig.hidden = true; af.hidden = false; af.scrollIntoView({ behavior: "instant", block: "start" }); });
    af.addEventListener("submit", function (ev) {
      ev.preventDefault(); if (e.website.value) return;
      var w = zettel(), falsch = pruefen(w), melde = $("#meldung"), ab = $("#absenden"); melde.textContent = "";
      if (falsch) { var ziel = $("[name=" + falsch + "]", af) || tage; ziel.focus({ preventScroll: true }); ziel.closest(".schritt").scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" }); return; }
      if (af.hasAttribute("data-entwurf")) return danke(w);
      ab.disabled = true; melde.textContent = "Wird gesendet.";
      fetch(af.action, { method: "POST", body: new FormData(af) }).then(function (r) { return r.json(); }).then(function (r) { melde.textContent = ""; if (r.ok) danke(w); else melde.textContent = r.text; })
        .catch(function () { melde.textContent = "Das hat leider nicht geklappt. Bitte rufen Sie uns kurz an."; }).then(function () { ab.disabled = false; });
    });
  })();

  /* ---------- Bewertungen ---------- */
  var bf = $("#bewerten form");
  if (bf) (function () {
    var e = bf.elements, melde = $("#b-meldung"), danke = $("#b-danke"), liste = $("#stimmen"), WORT = ["", "Schlecht", "Nicht so gut", "In Ordnung", "Gut", "Sehr gut"];
    function sterne() { var x = $("[name=sterne]:checked", bf), n = x ? +x.value : 0; $$(".stern", bf).forEach(function (l, i) { l.classList.toggle("voll", i < n); }); $("#b-wort").textContent = WORT[n]; return n; }
    function ladenAus(q) { var l = new URLSearchParams(q).get("laden"); $$("[name=laden]", bf).forEach(function (x) { if (x.value === l) x.checked = true; }); }
    function karte(b) {
      var li = document.createElement("li"), s = document.createElement("span"), p = document.createElement("p"), k = document.createElement("p");
      s.className = "sterne"; s.style.setProperty("--w", b.sterne * 20 + "%"); s.setAttribute("role", "img"); s.setAttribute("aria-label", b.sterne + " von 5 Sternen");
      p.textContent = b.text; k.className = "leise klein"; k.textContent = b.name + ", " + b.laden + ", " + b.datum.split("-").reverse().join("."); li.append(s); if (b.text) li.append(p); li.append(k); return li;
    }
    function fehler(name, text) { var p = $("#bf-" + name); p.textContent = text; p.hidden = !text; if (name === "name") { if (text) e.name.setAttribute("aria-invalid", "true"); else e.name.removeAttribute("aria-invalid"); } return text ? name : ""; }
    ladenAus(location.search); addEventListener("wunsch", function (ev) { ladenAus(ev.detail); });
    bf.addEventListener("change", function (ev) { if (ev.target.name === "sterne") sterne(); if ($("#bf-" + ev.target.name)) fehler(ev.target.name, ""); });
    bf.addEventListener("submit", function (ev) {
      ev.preventDefault(); if (e.website.value) return;
      var l = $("[name=laden]:checked", bf), n = sterne(), b = { laden: l && l.value, sterne: n, name: e.name.value.trim(), text: e.text.value.trim(), datum: new Date(jetzt().t).toISOString().slice(0, 10) };
      var falsch = [fehler("laden", l ? "" : "Bitte wählen Sie einen Laden."), fehler("sterne", n ? "" : "Bitte tippen Sie auf die Sterne."), fehler("name", b.name.length > 1 ? "" : "Bitte geben Sie einen Namen ein.")].filter(Boolean)[0];
      melde.textContent = ""; if (falsch) { $("[name=" + falsch + "]", bf).focus(); return; }
      function fertig() { bf.hidden = true; danke.hidden = false; if (bf.hasAttribute("data-entwurf")) { $("#b-vorschau").textContent = ""; $("#b-vorschau").append(karte(b)); } danke.focus({ preventScroll: true }); danke.scrollIntoView({ behavior: "instant", block: "start" }); }
      if (bf.hasAttribute("data-entwurf")) return fertig();
      var ab = $("button[type=submit]", bf); ab.disabled = true; melde.textContent = "Wird gesendet.";
      fetch(bf.action, { method: "POST", body: new FormData(bf) }).then(function (r) { return r.json(); }).then(function (r) { melde.textContent = ""; if (r.ok) fertig(); else melde.textContent = r.text; })
        .catch(function () { melde.textContent = "Das hat leider nicht geklappt. Bitte versuchen Sie es später noch einmal."; }).then(function () { ab.disabled = false; });
    });
    if (!bf.hasAttribute("data-entwurf")) fetch(bf.action).then(function (r) { return r.json(); }).then(function (l) { if (!l.length) return; l.forEach(function (b) { liste.append(karte(b)); }); $("#stimmen-block").hidden = false; }).catch(function () {});
  })();
})();
