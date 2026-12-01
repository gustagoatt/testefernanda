/* ===== CONFIGURAÇÃO ===== */
var WHATSAPP = "5566996014364";   // (66) 99601-4364
var META_PIXEL_ID = "";           // preencher com o ID do Meta Pixel
var GA_ID = "";                   // preencher com o ID do Google Analytics (G-XXXXXXX)

/* Casos de resultados: trocar before/after pelos caminhos das fotos reais autorizadas */
var CASES = [
  { cat:"Full Face", title:"Rejuvenescimento Full Face", text:"Sustentação e identidade facial preservada.", before:"", after:"" },
  { cat:"Rejuvenescimento", title:"[Título do caso]", text:"[Uma linha sobre o caso]", before:"", after:"" },
  { cat:"Embelezamento", title:"[Título do caso]", text:"[Uma linha sobre o caso]", before:"", after:"" },
  { cat:"Masculino", title:"[Título do caso]", text:"[Uma linha sobre o caso]", before:"", after:"" }
];

(function(){
var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
var $ = function(s){ return document.querySelector(s); };
var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };

/* WhatsApp */
var selected = [];
var BASE = "Olá! Vim pelo site e gostaria de agendar minha experiência.";
function joinPt(a){ return a.length < 2 ? a.join("") : a.slice(0,-1).join(", ") + " e " + a[a.length-1]; }
function compose(){ return selected.length ? BASE + " Gostaria de realçar: " + joinPt(selected) + "." : BASE; }
function refresh(){
  $$(".js-wa").forEach(function(el){
    var m = el.getAttribute("data-msg") || compose();
    el.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(m);
    el.target = "_blank"; el.rel = "noopener";
  });
}
document.addEventListener("click", function(e){
  if (!e.target.closest(".js-wa")) return;
  if (window.fbq) fbq("track", "Contact");
  if (window.gtag) gtag("event", "whatsapp_click");
});


/* contato: monte sua mensagem */
var bd = $("#builder");
if (bd) (function(){
  var tabs = $$("#builder [role=tab]"), objs = $$("#builder .obj"), chips = $$("#builder .pchip");
  var nameEl = $("#pName"), doubt = $("#pDoubt"), txt = $("#pText"), cnt = $("#pCount"), send = $("#pSend");
  var mode = "rosto";
  function sel(t){
    tabs.forEach(function(b){ var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      $("#" + b.getAttribute("aria-controls")).hidden = !on; });
    mode = t.id.replace("tb-", ""); update();
  }
  tabs.forEach(function(b, i){
    b.addEventListener("click", function(){ sel(b); });
    b.addEventListener("keydown", function(e){
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus();
    });
  });
  function update(){
    var nm = (nameEl.value || "").trim();
    var hi = "Olá! " + (nm ? "Meu nome é " + nm + ". " : "");
    var t, label;
    if (mode === "duvida"){
      var q = (doubt.value || "").trim();
      t = hi + "Vim pelo site e tenho uma dúvida" + (q ? ": " + q : ".");
      label = "Dúvida";
      send.firstChild.nodeValue = "Enviar pelo WhatsApp ";
    } else {
      var items = [], unsure = false, k = 0;
      chips.forEach(function(c){ if (!c.hidden){ items.push(c.getAttribute("data-v")); k++; } });
      objs.forEach(function(o){
        if (o.getAttribute("aria-pressed") !== "true") return;
        var v = o.getAttribute("data-v"); k++;
        if (!v) unsure = true; else items.push(v.toLowerCase());
      });
      t = hi + "Vim pelo site e gostaria de agendar uma avaliação.";
      if (items.length) t += " Tenho interesse em: " + joinPt(items) + ".";
      if (unsure) t += (items.length ? " Também" : "") + " Gostaria de ajuda para saber por onde começar.";
      label = k ? k + (k > 1 ? " objetivos" : " objetivo") : "Nenhum objetivo";
      send.firstChild.nodeValue = "Agendar pelo WhatsApp ";
    }
    txt.textContent = t; cnt.textContent = label;
    send.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t);
  }
  objs.forEach(function(o){ o.addEventListener("click", function(){
    o.setAttribute("aria-pressed", o.getAttribute("aria-pressed") === "true" ? "false" : "true"); update(); }); });
  chips.forEach(function(c){ c.addEventListener("click", function(){ c.hidden = true; update(); }); });
  nameEl.addEventListener("input", update);
  doubt.addEventListener("input", update);
  send.addEventListener("click", function(){
    if (window.fbq) fbq("track", "Contact");
    if (window.gtag) gtag("event", mode === "duvida" ? "whatsapp_duvida" : "whatsapp_agendar");
  });
  /* vindo da página de um procedimento: já marca o procedimento */
  var proc = (location.search.match(/[?&]proc=([\w-]+)/) || [])[1];
  var chip = proc && $('#builder .pchip[data-proc="' + proc + '"]');
  if (chip){ chip.hidden = false; if (chip.getAttribute("data-tab") === "corpo"){ sel($("#tb-corpo")); return; } }
  update();
})();

/* fotos da clínica: clicar para ampliar */
(function(){
  var sets = [];
  var g = $$(".gal img, .gal video"); if (g.length) sets.push(g);
  var grp = $(".marquee .group"); if (grp) sets.push(Array.prototype.slice.call(grp.querySelectorAll(".card")));
  if (!sets.length) return;
  var box = document.createElement("div");
  box.className = "lb"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Fotos da clínica");
  box.innerHTML = '<div class="lb-stage"></div>' +
    '<button type="button" class="lb-x" aria-label="Fechar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3 3 17" stroke="currentColor" stroke-width="1.2"/></svg></button>' +
    '<button type="button" class="lb-p" aria-label="Foto anterior"><svg viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M9 1 1 9l8 8"/></svg></button>' +
    '<button type="button" class="lb-n" aria-label="Próxima foto"><svg viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1 1l8 8-8 8"/></svg></button>' +
    '<p class="lb-c" aria-live="polite"></p>';
  document.body.appendChild(box);
  var stage = $(".lb-stage", box), cap = $(".lb-c", box), list = [], idx = 0, back = null;
  function show(i){
    idx = (i + list.length) % list.length;
    var src = list[idx], el;
    if (src.tagName === "VIDEO"){
      el = document.createElement("video");
      el.src = (src.currentSrc || src.src).replace("tour.mp4", "tour-som.mp4"); el.controls = true; el.autoplay = true; el.loop = true; el.playsInline = true; el.muted = false;
      el.addEventListener("loadeddata", function(){ var pr = el.play(); if (pr && pr.catch) pr.catch(function(){ el.muted = true; el.play(); }); });
    } else {
      el = document.createElement("img"); el.src = src.currentSrc || src.src; el.alt = src.alt || "";
    }
    stage.innerHTML = ""; stage.appendChild(el);
    cap.textContent = (idx + 1) + " / " + list.length;
  }
  function open(set, i, from){
    list = set; back = from; box.hidden = false; document.documentElement.classList.add("lb-on");
    show(i); $(".lb-x", box).focus();
  }
  function close(){
    box.hidden = true; stage.innerHTML = ""; document.documentElement.classList.remove("lb-on");
    if (back) back.focus({preventScroll:true});
  }
  $(".lb-x", box).addEventListener("click", close);
  $(".lb-p", box).addEventListener("click", function(){ show(idx - 1); });
  $(".lb-n", box).addEventListener("click", function(){ show(idx + 1); });
  box.addEventListener("click", function(e){ if (e.target === box || e.target === stage) close(); });
  document.addEventListener("keydown", function(e){
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "Tab"){
      var f = $$("button", box), a = f.indexOf(document.activeElement);
      e.preventDefault(); f[(a + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  });
  var sx = 0;
  box.addEventListener("touchstart", function(e){ sx = e.touches[0].clientX; }, {passive:true});
  box.addEventListener("touchend", function(e){
    var d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1));
  }, {passive:true});
  /* liga os cliques (na faixa que corre, ignora quando a pessoa arrastou) */
  sets.forEach(function(set){
    var inMq = !!set[0].closest(".marquee");
    var targets = inMq ? $$(".marquee .card") : set;
    targets.forEach(function(t, k){
      var i = k % set.length, px = 0;
      t.setAttribute("tabindex", t.closest("[aria-hidden=true]") ? "-1" : "0");
      t.setAttribute("role", "button");
      if (!t.getAttribute("aria-label")) t.setAttribute("aria-label", "Ampliar: " + (t.alt || "vídeo da clínica"));
      t.addEventListener("pointerdown", function(e){ px = e.clientX; });
      t.addEventListener("click", function(e){ if (Math.abs(e.clientX - px) > 8) return; open(set, i, t); });
      t.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); open(set, i, t); } });
    });
  });
})();

requestAnimationFrame(function(){ document.body.classList.add("loaded"); });

/* menu */
var menuBtn = $("#menuBtn");
function setMenu(open){
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
}
if (menuBtn){
  menuBtn.addEventListener("click", function(){ setMenu(!document.body.classList.contains("menu-open")); });
  $$("#drawer a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
  var subBtn = $("#subBtn"), sub = $("#subList");
  if (subBtn) subBtn.addEventListener("click", function(){
    var open = subBtn.getAttribute("aria-expanded") !== "true";
    subBtn.setAttribute("aria-expanded", open);
    sub.classList.toggle("open", open);
  });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") setMenu(false); });
}

/* cabeçalho e botão fixo */
var header = $("#header"), dock = $("#dock"), first = $("[data-first]"), last = $("[data-last]") || $(".final");
function onScroll(){
  if (header) header.classList.toggle("solid", scrollY > 10);
  if (dock && first){
    var past = first.getBoundingClientRect().bottom < 80;
    var end = last && last.getBoundingClientRect().top < innerHeight * .85;
    dock.classList.toggle("show", past && !end);
  }
}
addEventListener("scroll", onScroll, {passive:true}); onScroll();

/* resultados */
var chips = $("#chips");
if (chips){
  var cats = CASES.map(function(c){ return c.cat; }).filter(function(c,i,a){ return a.indexOf(c) === i; });
  var ci = 0, ki = 0;
  var list = function(){ return CASES.filter(function(c){ return c.cat === cats[ci]; }); };
  var side = function(src, label){ return src ? '<img src="' + src + '" alt="' + label + '" loading="lazy" style="width:100%;height:100%;object-fit:cover">' : '<div class="ph"><span>Foto real · ' + label.toLowerCase() + '</span></div>'; };
  var render = function(){
    var l = list(), c = l[ki];
    $("#beforeSide").innerHTML = side(c.before, "Antes");
    $("#afterSide").innerHTML = side(c.after, "Depois");
    $("#caseTitle").textContent = c.title; $("#caseText").textContent = c.text;
    $("#prevCase").disabled = $("#nextCase").disabled = l.length < 2;
  };
  cats.forEach(function(cat, i){
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("role","tab"); b.setAttribute("aria-selected", i === 0); b.textContent = cat;
    b.addEventListener("click", function(){ ci = i; ki = 0; $$(".chip").forEach(function(x, j){ x.setAttribute("aria-selected", j === i); }); render(); });
    chips.appendChild(b);
  });
  $("#prevCase").addEventListener("click", function(){ var n = list().length; ki = (ki - 1 + n) % n; render(); });
  $("#nextCase").addEventListener("click", function(){ var n = list().length; ki = (ki + 1) % n; render(); });
  var cmp = $("#cmp"), box = $("#compare");
  cmp.addEventListener("input", function(){ box.style.setProperty("--pos", cmp.value + "%"); });
  render();
}

/* objetivos */
var msg = $("#msgText");
function renderGoals(){
  if (msg){
    msg.style.opacity = .3;
    setTimeout(function(){ msg.textContent = compose(); msg.style.opacity = 1; }, reduce ? 0 : 150);
  }
  $$(".goal").forEach(function(g){ g.setAttribute("aria-pressed", selected.indexOf(g.dataset.goal) > -1); });
  refresh();
}
$$(".goal").forEach(function(g){
  g.addEventListener("click", function(){
    var i = selected.indexOf(g.dataset.goal);
    if (i > -1) selected.splice(i, 1); else selected.push(g.dataset.goal);
    renderGoals();
  });
});

/* revelação */
/* a foto recortada não é "vista" pelo observador, então observamos o elemento pai */
var rvs = $$(".rv, .mask, .develop");
if (reduce || !("IntersectionObserver" in window)) rvs.forEach(function(el){ el.classList.add("in"); });
else {
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){
    if (!e.isIntersecting) return;
    var el = e.target._rv || e.target;
    el.classList.add("in"); io.unobserve(e.target);
  }); }, {rootMargin:"0px 0px -6% 0px", threshold:.05});
  rvs.forEach(function(el){
    if (el.classList.contains("mask") || el.classList.contains("develop")){ el.parentNode._rv = el; io.observe(el.parentNode); }
    else io.observe(el);
  });
}

/* formação, especializações, mentoria */
$$(".fi button").forEach(function(b){
  b.addEventListener("click", function(){ b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"); });
});

/* procedimentos: a foto ao lado troca com o mouse (computador) */
var chap = $(".chap");
if (chap){
  var items = $$(".chap-list a"), frames = $$(".chap-frame > *");
  var setOn = function(i){
    items.forEach(function(a, k){ a.classList.toggle("on", k === i); });
    frames.forEach(function(f, k){ f.classList.toggle("on", k === i); });
  };
  items.forEach(function(a, k){ a.addEventListener("mouseenter", function(){ setOn(k); }); a.addEventListener("focus", function(){ setOn(k); }); });
}

/* fotos da clínica no celular: correm sozinhas e dá para arrastar com o dedo */
var mq = $(".marquee");
if (mq){
  var hold = 0, lastT = 0, pos = 0, glide = null;
  var stop = function(ms){ hold = performance.now() + (ms || 2500); if (!glide) pos = mq.scrollLeft; };
  ["touchstart","pointerdown","wheel"].forEach(function(ev){ mq.addEventListener(ev, function(){ glide = null; stop(); }, {passive:true}); });
  mq.addEventListener("mouseenter", function(){ stop(1e9); });
  mq.addEventListener("mouseleave", function(){ stop(600); });
  mq.addEventListener("scroll", function(){ if (!glide && performance.now() < hold) pos = mq.scrollLeft; }, {passive:true});
  var half = function(){ var g = mq.querySelector(".group"); return g ? g.offsetWidth : 0; };
  var wrapPos = function(h){ if (pos >= h) pos -= h; if (pos < 0) pos += h; };
  $$(".mq-btn").forEach(function(b){
    b.addEventListener("click", function(){
      var c = mq.querySelector(".card"), h = half(); if (!c || !h) return;
      var d = (c.offsetWidth + 10) * (b.classList.contains("prev") ? -1 : 1);
      pos = mq.scrollLeft;
      if (d < 0 && pos + d < 0){ pos += h; mq.scrollLeft = pos; }
      glide = { from: pos, to: pos + d, t0: performance.now(), dur: reduce ? 1 : 650 };
      stop(4000);
    });
  });
  var step = function(t){
    var dt = lastT ? Math.min(64, t - lastT) : 16; lastT = t;
    var h = half();
    if (h){
      if (glide){
        var k = Math.min(1, (t - glide.t0) / glide.dur), e = 1 - Math.pow(1 - k, 3);
        pos = glide.from + (glide.to - glide.from) * e;
        if (k >= 1){ glide = null; }
        wrapPos(h); mq.scrollLeft = pos;
      } else if (t > hold && !reduce){
        pos += dt * 0.03; wrapPos(h); mq.scrollLeft = pos;
      } else if (mq.scrollLeft >= h){ mq.scrollLeft -= h; pos = mq.scrollLeft; }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* medição só com consentimento (LGPD) */
function track(){
  if (META_PIXEL_ID){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", META_PIXEL_ID); fbq("track", "PageView");
  }
  if (GA_ID){
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", GA_ID);
  }
}
var consent = $("#consent");
function getC(){ try { return localStorage.getItem("fa_consent"); } catch(e){ return null; } }
function setC(v){ try { localStorage.setItem("fa_consent", v); } catch(e){} }
if (consent){
  if (META_PIXEL_ID || GA_ID){ var c = getC(); if (c === "yes") track(); else if (!c) consent.classList.add("show"); }
  $("#cYes").addEventListener("click", function(){ setC("yes"); consent.classList.remove("show"); track(); });
  $("#cNo").addEventListener("click", function(){ setC("no"); consent.classList.remove("show"); });
  var pl = $("#privLink"); if (pl) pl.addEventListener("click", function(e){ e.preventDefault(); consent.classList.add("show"); });
}

renderGoals();
})();
