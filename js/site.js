/* =========================================================
   Altive Studio — interações do protótipo (GSAP + ScrollTrigger)
   Regra: todo o movimento respeita prefers-reduced-motion.
   ========================================================= */
gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nav = $("#nav");

/* ---------- Blocos do telemóvel: [left, top, width, height] em % ---------- */
const CORES = ["#432D25","#E3D8C9","#9C6B45","#777D59","#E3D8C9","#9C6B45","#432D25","#777D59","#E3D8C9","#9C6B45"];
const ESTADOS = {
  site: [[6,4,88,5],[6,12,88,30],[6,45,70,6],[6,53,50,4],[6,60,38,6],[6,70,27,14],[36.5,70,27,14],[67,70,27,14],[6,87,88,5],[6,94,88,2]],
  feed: [[6,4,18,9],[28,5,40,3],[28,10,30,2],[3,17,30.66,15],[34.66,17,30.66,15],[66.33,17,30.66,15],[3,33,30.66,15],[34.66,33,30.66,15],[66.33,33,30.66,15],[3,49,30.66,15]],
  anuncio: [[6,4,12,6],[21,5,40,2.5],[6,12,88,48],[6,63,80,3.5],[6,69,60,3.5],[6,77,88,8],[6,90,30,2],[40,90,30,2],[94,60,0,0],[94,60,0,0]]
};
const ecra = $("#ecra");
const blocos = CORES.map(c => { const b = document.createElement("div"); b.className = "bloco"; b.style.background = c; ecra.appendChild(b); return b; });
function montar(estado, dur = 0.8) {
  blocos.forEach((b, i) => {
    const [l, t, w, h] = ESTADOS[estado][i];
    gsap.to(b, {
      left: l + "%", top: t + "%", width: w + "%", height: h + "%",
      opacity: w === 0 ? 0 : 1,
      borderRadius: estado === "feed" && i === 0 ? "50%" : (estado === "feed" && i > 2 ? "2px" : "6px"),
      duration: dur, ease: "power3.inOut", delay: dur ? i * 0.025 : 0, overwrite: true
    });
  });
}
montar("site", 0);

/* ---------- Separadores de preços (funcionam sempre) ---------- */
const tabs = $$('[role="tab"]');
const marcador = $(".separadores .marcador");
function moverMarcador(tab) {
  marcador.style.width = tab.offsetWidth + "px";
  marcador.style.transform = `translateX(${tab.offsetLeft - 5}px)`;
}
function abrir(tab) {
  tabs.forEach(t => {
    const ativo = t === tab;
    t.setAttribute("aria-selected", ativo);
    t.tabIndex = ativo ? 0 : -1;
    $("#" + t.getAttribute("aria-controls")).hidden = !ativo;
  });
  moverMarcador(tab);
  const painel = $("#" + tab.getAttribute("aria-controls"));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.from(painel.children, { y: 30, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", overwrite: true });
  }
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => abrir(t));
  t.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const prox = tabs[(i + d + tabs.length) % tabs.length];
    prox.focus(); abrir(prox);
  });
});
document.fonts.ready.then(() => moverMarcador(tabs[0]));
addEventListener("resize", () => moverMarcador($('[role="tab"][aria-selected="true"]')));

/* ---------- Navegação: fundo ao rolar ---------- */
ScrollTrigger.create({ start: 40, end: "max", onToggle: s => nav.classList.toggle("solida", s.isActive) });

/* =========================================================
   Movimento (só sem prefers-reduced-motion)
   ========================================================= */
const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {

  /* ---------- 1. Abertura ---------- */
  // Entrada ao carregar: a palavra sobe e o ponto aparece por último.
  gsap.from(".abertura .marca", { yPercent: 40, opacity: 0, duration: 1.3, ease: "power4.out" });
  gsap.from("#ponto-hero", { opacity: 0, duration: 0.5, delay: 0.9, ease: "power2.out" });
  gsap.from(".abertura .linha-sub, .abertura .dica", { opacity: 0, y: 12, duration: 0.8, delay: 1.1, stagger: 0.1 });

  const ponto = $("#ponto-hero");
  const video = $(".abertura video");
  // Distância do ponto até ao centro do ecrã, sem contar a deslocação que o GSAP já aplicou.
  const centro = () => {
    const r = ponto.getBoundingClientRect();
    const a = $("#abertura").getBoundingClientRect();
    const gx = gsap.getProperty(ponto, "x"), gy = gsap.getProperty(ponto, "y");
    return {
      x: innerWidth / 2 - (r.left + r.width / 2 - gx),
      y: innerHeight / 2 - (r.top - a.top + r.height / 2 - gy)
    };
  };

  const hero = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: "#abertura", start: "top top", end: "+=220%", pin: true, scrub: 1, invalidateOnRefresh: true,
      onUpdate: s => {
        nav.classList.toggle("sobre-cafe", s.progress > 0.38 && s.isActive);
        if (s.progress > 0.4) video.play().catch(() => {}); else video.pause();
      },
      onLeave: () => nav.classList.remove("sobre-cafe"),
      onEnterBack: () => nav.classList.add("sobre-cafe")
    }
  });
  hero
    .to(".abertura .letra", { yPercent: -130, opacity: 0, stagger: 0.035, duration: 0.45, ease: "power2.in" }, 0)
    .to(".abertura .linha-sub, .abertura .dica", { opacity: 0, duration: 0.25 }, 0)
    .to(ponto, { x: () => centro().x, y: () => centro().y, scale: 3, duration: 0.5 }, 0.1)
    .fromTo("#revelacao", { clipPath: "circle(0px at 50% 50%)" }, { clipPath: "circle(150% at 50% 50%)", duration: 0.75, ease: "power2.in" }, 0.55)
    .from(".abertura h1 .mascara > *", { yPercent: 115, stagger: 0.07, duration: 0.4, ease: "power3.out" }, 1.15)
    .from(".abertura .sub-hero, .abertura .acoes", { opacity: 0, y: 24, stagger: 0.08, duration: 0.3, ease: "power2.out" }, 1.35)
    .from(".abertura .janela", { yPercent: 35, opacity: 0, scale: 0.92, duration: 0.5, ease: "power3.out" }, 1.2)
    .from(".abertura .telemovel", { xPercent: 50, yPercent: 15, rotate: 8, opacity: 0, duration: 0.5, ease: "power3.out" }, 1.35)
    .to({}, { duration: 0.35 });

  /* ---------- 2. Faixa: anda sozinha e acelera com o scroll ---------- */
  const faixa = gsap.to("#faixa", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    trigger: ".faixa", start: "top bottom", end: "bottom top",
    onUpdate: s => {
      const v = gsap.utils.clamp(-6, 6, s.getVelocity() / 300);
      gsap.to(faixa, { timeScale: (s.direction || 1) * (1 + Math.abs(v)), duration: 0.2, overwrite: true });
      gsap.to(faixa, { timeScale: s.direction || 1, duration: 1.2, delay: 0.2 });
    }
  });

  /* ---------- 3. Serviços: o telemóvel fica e os blocos mudam ---------- */
  const passos = $$(".passos li");
  const nomes = ["site", "feed", "anuncio"];
  let atual = 0;
  ScrollTrigger.create({
    trigger: ".servicos", start: "top top", end: "+=200%", pin: true,
    onUpdate: s => {
      const idx = Math.min(2, Math.floor(s.progress * 3));
      if (idx === atual) return;
      atual = idx;
      montar(nomes[idx]);
      passos.forEach((li, i) => li.classList.toggle("ativo", i === idx));
    }
  });

  /* ---------- 4. Vitrine: scroll horizontal ---------- */
  const trilho = $("#trilho");
  const distancia = () => Math.max(0, trilho.scrollWidth - innerWidth);
  const horizontal = gsap.to(trilho, {
    x: () => -distancia(), ease: "none",
    scrollTrigger: { trigger: ".vitrine", start: "top top", end: () => "+=" + distancia(), pin: true, scrub: 0.6, invalidateOnRefresh: true }
  });
  $$(".cartao").forEach(c => {
    const media = $(".imagem img, .imagem video", c);
    if (media) {
      gsap.fromTo(media, { xPercent: -6 }, { xPercent: 6, ease: "none",
        scrollTrigger: { trigger: c, containerAnimation: horizontal, start: "left right", end: "right left", scrub: true } });
    }
    gsap.from(c, { y: 60, rotate: 2, opacity: 0, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: c, containerAnimation: horizontal, start: "left 92%", toggleActions: "play none none reverse" } });
    const v = $("video", c);
    if (v) ScrollTrigger.create({ trigger: c, containerAnimation: horizontal, start: "left right", end: "right left",
      onToggle: s => s.isActive ? v.play().catch(() => {}) : v.pause() });
  });

  /* ---------- 5. História: a linha desenha-se e o ponto viaja ---------- */
  const marcos = $(".marcos");
  gsap.to(".linha-tempo .eixo i", { scaleY: 1, ease: "none",
    scrollTrigger: { trigger: marcos, start: "top 60%", end: "bottom 60%", scrub: true } });
  gsap.to(".linha-tempo .viajante", { y: () => marcos.offsetHeight - 14, ease: "none",
    scrollTrigger: { trigger: marcos, start: "top 60%", end: "bottom 60%", scrub: true, invalidateOnRefresh: true } });
  $$(".marco").forEach(m => ScrollTrigger.create({ trigger: m, start: "top 60%", toggleClass: "vivo" }));

  /* ---------- Navegação sobre secções café ---------- */
  $$(".faixa, .precos, footer").forEach(el => ScrollTrigger.create({
    trigger: el, start: "top 40px", end: "bottom 40px",
    onToggle: s => nav.classList.toggle("sobre-cafe", s.isActive)
  }));

  /* ---------- Títulos: as linhas sobem de trás de uma máscara ---------- */
  $$(".revela").forEach(el => {
    SplitText.create(el, {
      type: "lines", mask: "lines", autoSplit: true,
      onSplit: self => gsap.from(self.lines, {
        yPercent: 110, duration: 1.1, stagger: 0.09, ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      })
    });
  });

  /* ---------- Equipa e preços: entrada em cascata ---------- */
  ScrollTrigger.batch(".pessoa, #p-sites .plano", {
    start: "top 88%", once: true,
    onEnter: els => gsap.from(els, { y: 70, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out" })
  });

  /* ---------- Botão magnético e cursor-ponto (só rato) ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const mag = $(".magnetico");
    const mx = gsap.quickTo(mag, "x", { duration: 0.5, ease: "power3.out" });
    const my = gsap.quickTo(mag, "y", { duration: 0.5, ease: "power3.out" });
    mag.addEventListener("mousemove", e => {
      const r = mag.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.35);
      my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    mag.addEventListener("mouseleave", () => { mx(0); my(0); });

    const cursor = $("#cursor");
    const cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });
    addEventListener("mousemove", e => { cursor.style.opacity = 1; cx(e.clientX); cy(e.clientY); });
    $$("a, button").forEach(el => {
      el.addEventListener("mouseenter", () => cursor.classList.add("grande"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("grande"));
    });
  }

  return () => { /* o matchMedia reverte tudo sozinho */ };
});

/* Sem movimento: mostra os estados finais. */
mm.add("(prefers-reduced-motion: reduce)", () => {
  $$(".marco").forEach(m => m.classList.add("vivo"));
  $$(".passos li").forEach(li => li.classList.add("ativo"));
});

document.fonts.ready.then(() => ScrollTrigger.refresh());
