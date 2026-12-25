(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var small = function (src) { return String(src).replace(/^(\/img\/shots\/.+)\.jpg$/, "$1-s.jpg"); };

  /* ---------- the mark, from 07-eye-only.svg ---------- */
  var VOLT = "#e4ff1a", ROWS = 17, PITCH = 9.177;
  var HALF = [44.03, 75.42, 96.28, 112.62, 126.21, 137.86, 148.03, 157.01, 165, 157.01, 148.03, 137.86, 126.21, 112.62, 96.28, 75.42, 44.03];
  function bar(c, x, y, w, h) {
    if (w <= 0) return;
    var r = Math.min(h, w) / 2;
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y - h / 2, w, h, r); else c.rect(x, y - h / 2, w, h);
    c.fill();
  }
  // open: 0 closed, 1 fully drawn. ox/oy: where the iris looks. lid: 1 open, 0 shut.
  function drawEye(c, cx, cy, s, open, ox, oy, lid) {
    for (var i = 0; i < ROWS; i++) {
      var y = (i - 8) * PITCH, dy = y - oy, t = ease(clamp(open * 1.6 - Math.abs(i - 8) / 8 * .6));
      var hw = HALF[i] * t, py = cy + y * s * lid;
      var ir = Math.abs(dy) < 50 ? Math.sqrt(2704 - dy * dy) : 0;
      c.fillStyle = "#fff";
      if (ir) {
        var gap = Math.sqrt(3481 - dy * dy);
        bar(c, cx - hw * s, py, (hw + ox - gap) * s, 2.6 * s);
        bar(c, cx + (ox + gap) * s, py, (hw - ox - gap) * s, 2.6 * s);
        var w = Math.min(ir, hw);
        c.fillStyle = VOLT;
        bar(c, cx + (ox - w) * s, py, 2 * w * s, (5.3 - dy * .028) * s);
      } else bar(c, cx - hw * s, py, 2 * hw * s, 2.6 * s);
    }
  }
  function fit(cv) {
    var d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return true; }
    return false;
  }

  /* ---------- content ---------- */
  var gallery = [];
  function shot(p, sizes) {
    var i = gallery.push(p) - 1, src = esc(p.image), s = esc(small(p.image));
    var set = s !== src ? ' srcset="' + s + " 1200w, " + src + ' 2200w" sizes="' + sizes + '"' : "";
    return '<button class="shot slat" data-i="' + i + '" aria-label="View ' + esc(p.title) + ' larger"><span class="f"><img loading="lazy" src="' + src + '"' + set + ' alt="' + esc(p.title) + '"></span><span class="c">' + esc(p.title) + "<span>" + esc(p.project) + "</span></span></button>";
  }
  function fill(id, list, sizes) { $(id).innerHTML = (list || []).map(function (p) { return shot(p, sizes); }).join(""); }

  function build(d) {
    var c = d.contact || {}, hero = d.hero || [];
    $("caps").innerHTML = '<div class="cap"><h1>' + esc(d.name) + "</h1><p>" + esc(d.role) + ", " + esc(d.location) + "</p></div>" +
      hero.slice(1).map(function (p) { return '<div class="cap" aria-hidden="true"><p class="t">' + esc(p.title) + "</p><p>" + esc(p.project) + "</p></div>"; }).join("");
    fill("cars", d.cars, "(max-width:820px) 100vw, 90vw");
    fill("details", d.details, "(max-width:820px) 100vw, 90vw");
    fill("track", d.events, "84vw");
    fill("more", d.more, "(max-width:820px) 50vw, 25vw");
    if (d.photoArchive) { $("archive").href = d.photoArchive; $("archive").hidden = false; }
    if (d.youtubeChannel) { $("yt").href = d.youtubeChannel; $("yt").hidden = false; }

    var ids = (d.featuredVideos || []).map(function (u) { var m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m && m[1]; }).filter(Boolean);
    var frame = function (path) { return '<iframe loading="lazy" title="Film by ' + esc(d.name) + '" src="https://www.youtube-nocookie.com/embed/' + path + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; };
    $("videos").innerHTML = ids.length ? ids.slice(0, 4).map(frame).join("") : d.youtubePlaylist ? frame("videoseries?list=" + encodeURIComponent(d.youtubePlaylist)) : "";
    if (ids.length > 1) $("videos").className = "many";

    $("aboutText").textContent = d.about || "";
    $("facts").innerHTML = (d.facts || []).map(function (f) { return "<div><dt>" + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>"; }).join("");
    $("services").innerHTML = (d.services || []).map(function (s) { return "<li><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></li>"; }).join("");
    $("clients").innerHTML = (d.clients || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    if (c.headline) $("headline").textContent = c.headline;
    if (c.whatsapp) { $("wa").href = "https://wa.me/" + c.whatsapp.replace(/\D/g, ""); $("wa").textContent = "WhatsApp " + c.whatsapp; }
    var soc = [["Instagram", c.instagram], ["LinkedIn", c.linkedin], ["YouTube", d.youtubeChannel]].filter(function (x) { return x[1]; });
    $("social").innerHTML = (c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>" : "") + soc.map(function (x) { return '<a target="_blank" rel="noopener" href="' + esc(x[1]) + '">' + x[0] + "</a>"; }).join("");
    $("foot").textContent = "© " + new Date().getFullYear() + " " + d.name + ", " + d.location;

    stage(hero);
    reveal();
    lightbox();
    scrollers();
  }

  /* ---------- the stage: every photograph opens through the eye ---------- */
  function stage(list) {
    var sec = $("stage"), cv = $("view"), c = cv.getContext("2d"), caps = $("caps").children;
    var imgs = [], dead = false, slow = 0, cur = 0, to = -1, t0 = 0, held = 0, was = 0, paused = calm, intro = (scrollY > innerHeight * .5 || calm) ? 1 : 0, begun = 0, last = "", shown = -1;
    if (!list.length) return;
    function load(i) {
      if (i >= list.length) return;
      var im = new Image();
      im.onload = function () { imgs[i] = im; last = ""; if (i === 0) for (var k = 1; k < list.length; k++) load(k); };
      im.onerror = function () { if (i === 0) { dead = true; for (var k = 1; k < list.length; k++) load(k); } };
      im.src = innerWidth * Math.min(devicePixelRatio, 2) > 700 || innerHeight > innerWidth ? list[i].image : small(list[i].image);
    }
    load(0);
    function cover(i, zoom) {
      var im = imgs[i], W = cv.width, H = cv.height;
      if (!im) { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, W, H); return; }
      var f = String(list[i].focus || "50% 50%").split(" "), fx = parseFloat(f[0]) / 100, fy = parseFloat(f[1]) / 100;
      var k = Math.max(W / im.width, H / im.height) * zoom, w = im.width * k, h = im.height * k;
      var x = Math.min(0, Math.max(W - w, W / 2 - w * fx)), y = Math.min(0, Math.max(H - h, H / 2 - h * fy));
      c.drawImage(im, x, y, w, h);
    }
    function paint(a, b, p) {
      var W = cv.width, H = cv.height, i;
      if (a < 0) { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, W, H); } else cover(a, 1 + .05 * p);
      if (p <= 0) return;
      if (calm) { c.globalAlpha = p > .5 ? 1 : 0; cover(b, 1); c.globalAlpha = 1; return; }
      var draw = clamp(p / .4), e = clamp((p - .4) / .6);
      var s = Math.min(W * .74 / 330, H * .5 / 150), rh = H / ROWS;
      c.fillStyle = "rgba(10,10,10," + .6 * ease(draw) + ")"; c.fillRect(0, 0, W, H);
      if (e > 0) {
        c.save(); c.beginPath();
        for (i = 0; i < ROWS; i++) {
          var t = ease(clamp(e * 1.35 - Math.abs(i - 8) / 8 * .35));
          var y = mix(H / 2 + (i - 8) * PITCH * s, (i + .5) * rh, t), h = mix(2.6 * s, rh + 2, t), w = mix(HALF[i] * s, W / 2 + 2, t);
          c.rect(W / 2 - w, y - h / 2, 2 * w, h);
        }
        c.clip(); cover(b, 1.12 - .12 * ease(e)); c.restore();
      }
      if (e < .4) { c.globalAlpha = 1 - e / .4; drawEye(c, W / 2, H / 2, s * (1 + e * .5), draw, 0, 0, 1); c.globalAlpha = 1; }
    }
    function caption(n) {
      if (n === shown) return; shown = n;
      for (var i = 0; i < caps.length; i++) { caps[i].classList.toggle("on", i === n); if (i === n) caps[i].removeAttribute("aria-hidden"); else caps[i].setAttribute("aria-hidden", "true"); }
      if (n >= 0) cv.setAttribute("aria-label", list[n].title + ", " + list[n].project);
    }
    function tick(now) {
      requestAnimationFrame(tick);
      var r = sec.getBoundingClientRect();
      if (r.bottom < 0) return;
      if (fit(cv)) last = "";
      if (intro < 1) {
        if (!begun) begun = now;
        var g = (now - begun) / 2600;
        if (!imgs[0] && !dead && g > .4) { g = .4; begun = now - 1040; slow = slow || now; }
        intro = scrollY > innerHeight * .4 ? 1 : clamp(g);
        paint(-1, 0, intro); last = ""; caption(intro > .75 || slow && now - slow > 2500 ? 0 : -1); return;
      }
      // each photograph holds, then the eye opens the next one
      var dt = Math.min(100, now - was); was = now;
      if (to < 0) {
        if (!paused && !document.hidden) held += dt;
        var n = (cur + 1) % list.length;
        if (held > HOLD && imgs[n]) go(n);
        meter(cur, clamp(held / HOLD));
      }
      if (to >= 0) {
        if (!t0) t0 = now;
        var p = clamp((now - t0) / (calm ? 1 : TURN));
        paint(cur, to, p); caption(p > .72 ? to : p > .08 ? -1 : cur);
        if (p >= 1) { cur = to; to = -1; held = 0; last = ""; }
        return;
      }
      if (last === "" + cur) return;
      last = "" + cur; paint(cur, cur, 0); caption(cur);
    }
    var HOLD = 5500, TURN = 1900, bars = $("bars");
    function go(n) { if (to >= 0 || n === cur || !imgs[n] || intro < 1) return; to = n; t0 = 0; meter(n, 0); }
    function meter(n, v) {
      for (var i = 0; i < bars.children.length; i++) {
        var on = i === n; bars.children[i].firstChild.style.transform = "scaleX(" + (on ? (paused ? 1 : v) : 0) + ")";
        if (on) bars.children[i].setAttribute("aria-current", "true"); else bars.children[i].removeAttribute("aria-current");
      }
    }
    bars.innerHTML = list.map(function (p) { return '<button aria-label="Show ' + esc(p.title) + '"><i></i></button>'; }).join("");
    bars.onclick = function (e) { var b = e.target.closest("button"); if (b) go([].indexOf.call(bars.children, b)); };
    var pb = $("pause");
    pb.textContent = paused ? "Play" : "Pause";
    pb.onclick = function () { paused = !paused; pb.textContent = paused ? "Play" : "Pause"; };
    var sx = 0;
    sec.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    sec.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) go((cur + (dx < 0 ? 1 : -1) + list.length) % list.length);
    }, { passive: true });
    requestAnimationFrame(tick);
  }

  /* ---------- bars reveal once ---------- */
  function reveal() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var im = e.target.querySelector("img"), go = function () { e.target.classList.add("in"); setTimeout(function () { e.target.classList.add("done"); }, 1300); };
        if (im.complete) go(); else { im.onload = go; im.onerror = go; }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll(".slat").forEach(function (n) { io.observe(n); });
  }

  /* ---------- photo viewer ---------- */
  function lightbox() {
    var box = $("box"), im = $("boxImg"), at = 0;
    function show(i) {
      at = (i + gallery.length) % gallery.length; var p = gallery[at];
      im.classList.remove("go"); im.removeAttribute("src");
      im.onload = function () { im.classList.remove("go"); void im.offsetWidth; im.classList.add("go"); };
      im.src = p.image; im.alt = p.title; $("boxCap").textContent = p.title + ", " + p.project;
    }
    document.addEventListener("click", function (e) { var b = e.target.closest(".shot"); if (b) { show(+b.dataset.i); box.showModal(); document.documentElement.style.overflow = "hidden"; } });
    $("prev").onclick = function () { show(at - 1); };
    $("next").onclick = function () { show(at + 1); };
    $("close").onclick = function () { box.close(); };
    box.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
    box.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
    var x0 = 0; im.addEventListener("pointerdown", function (e) { x0 = e.clientX; e.preventDefault(); });
    im.addEventListener("pointerup", function (e) { var dx = e.clientX - x0; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); });
    im.style.touchAction = "pan-y pinch-zoom";
  }

  /* ---------- launches run sideways, the cinema screen becomes the page ---------- */
  function scrollers() {
    var ev = $("events"), tr = $("track"), film = $("film"), pic = $("cinema"), top = $("top"), lights = document.querySelectorAll("[data-light]");
    var run = false, dist = 0;
    function size() {
      run = innerWidth > 820 && innerHeight > 560 && !calm;
      ev.classList.toggle("run", run); tr.style.transform = ""; ev.style.height = "";
      if (run) { dist = Math.max(0, tr.scrollWidth - innerWidth); ev.style.height = innerHeight + dist + "px"; }
      place();
    }
    function place() {
      var H = innerHeight, r;
      if (run) { r = ev.getBoundingClientRect(); tr.style.transform = "translateX(" + -Math.min(dist, Math.max(0, -r.top)) + "px)"; }
      r = film.getBoundingClientRect();
      if (r.top < H && r.bottom > 0) {
        var pin = pic.parentNode, W = pin.clientWidth, PH = pin.clientHeight, t = clamp(-r.top / ((r.height - PH) * .62));
        var k = Math.max(W / 2200, PH / 1467), ox = (W - 2200 * k) * .4 + 2200 * k * .245, oy = (PH - 1467 * k) / 2 + 1467 * k * .46;
        var z = calm ? 1 : 1 + 7 * t * t * t, a = clamp((t - .62) / .3), v = clamp((t - .9) / .1);
        pic.style.transformOrigin = ox + "px " + oy + "px";
        pic.style.transform = "translate(" + (W / 2 - ox) * t * t + "px," + (PH / 2 - oy) * t * t + "px) scale(" + z + ")";
        $("white").style.opacity = a; $("filmin").style.opacity = v; $("filmin").style.visibility = v > 0 ? "visible" : "hidden";
        film.dataset.lit = a > .5 ? "1" : "";
      }
      var ink = false;
      lights.forEach(function (n) { var b = n.getBoundingClientRect(); if (b.top < 40 && b.bottom > 40 && (n !== film || film.dataset.lit)) ink = true; });
      top.classList.toggle("ink", ink && $("menu").hidden || !$("menu").hidden);
    }
    tr.addEventListener("focusin", function (e) {
      var b = e.target.closest(".shot"); if (!run || !b || !b.matches(":focus-visible")) return;
      ev.firstElementChild.scrollLeft = 0; scrollTo({ top: ev.offsetTop + Math.min(dist, b.offsetLeft), behavior: "instant" });
    });
    var was = scrollY;
    addEventListener("scroll", function () {
      if (Math.abs(scrollY - was) > 6) { top.classList.toggle("away", scrollY > was && scrollY > 120 && menu.hidden); was = scrollY; }
      place();
    }, { passive: true });
    top.addEventListener("focusin", function () { top.classList.remove("away"); });
    addEventListener("resize", size);
    document.fonts && document.fonts.ready.then(size);
    size();

    var burger = $("burger"), menu = $("menu");
    function toggle(open) { menu.hidden = !open; burger.setAttribute("aria-expanded", open); document.documentElement.style.overflow = open ? "hidden" : ""; place(); }
    burger.onclick = function () { toggle(menu.hidden); };
    menu.onclick = function (e) { if (e.target.closest("a")) toggle(false); };
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { toggle(false); burger.focus(); } });
    // "Film" should land on the player, not on the start of the zoom
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href="#film"]'); if (!a) return;
      e.preventDefault(); scrollTo({ top: film.offsetTop + (film.offsetHeight - innerHeight) * .8, behavior: "instant" });
    });
  }

  /* ---------- the contact eye watches the visitor ---------- */
  function watcher() {
    var cv = $("eye"), c = cv.getContext("2d"), on = false, x = 0, y = 0, tx = 0, ty = 0, open = 0, blink = 0, next = 0;
    addEventListener("pointermove", function (e) {
      if (!on) return; var r = cv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 420);
      tx = dx / l * 62 * k; ty = dy / l * 14 * k;
    }, { passive: true });
    function tick(now) {
      if (!on) return; requestAnimationFrame(tick);
      fit(cv); c.clearRect(0, 0, cv.width, cv.height);
      open = calm ? 1 : Math.min(1, open + .016);
      x += (tx - x) * .1; y += (ty - y) * .1;
      if (!next) next = now + 3200;
      if (now > next && !calm) { blink = now; next = now + 3500 + Math.random() * 3000; }
      var b = clamp((now - blink) / 260), lid = blink && b < 1 ? Math.abs(b * 2 - 1) * .94 + .06 : 1;
      drawEye(c, cv.width / 2, cv.height / 2, cv.width / 345, open, calm ? 0 : x, calm ? 0 : y, lid);
    }
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(cv);
  }

  fetch("/img/brand/03-watermark-color.svg").then(function (r) { return r.text(); }).then(function (t) {
    // header uses the brand's small-size mark (heavier lines), without its wordmark
    var g = new DOMParser().parseFromString(t, "image/svg+xml").querySelector("g"), s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "-165 -75 330 150"); s.setAttribute("aria-hidden", "true");
    [].slice.call(g.children).forEach(function (n) { if (n.getAttribute("fill") === "#FFFFFF") n.setAttribute("fill", "currentColor"); else { n.removeAttribute("fill"); n.setAttribute("class", "iris"); } s.appendChild(document.importNode(n, true)); });
    $("brandEye").appendChild(s);
  });
  watcher();
  fetch("/content/site.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(build)
    .catch(function (e) { console.error("content/site.json could not be loaded", e); document.documentElement.classList.remove("js"); });
})();
