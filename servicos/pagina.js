// Comportamento comum às páginas de serviço
function iniciarPagina() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Nos serviços de fundo claro (Marca), o logótipo fica escuro sobre a abertura
  if (document.body.classList.contains("fundo-claro"))
    document.querySelectorAll(".hero-s[data-escuro], .painel-s[data-escuro]").forEach((e) => e.removeAttribute("data-escuro"));
  topoClaro();
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Chegada: a cor do cartão que se expandiu desvanece e revela a página
  if (!reduz) {
    const c = Object.assign(document.createElement("div"), { className: "chegada" });
    document.body.appendChild(c);
    gsap.to(c, { opacity: 0, duration: 0.7, delay: 0.05, ease: "power2.out", onComplete: () => c.remove() });
  }
  if (reduz) return;
  const h = document.querySelector(".hero-s .h-nome");
  if (h) {
    const n = SplitText.create(h, { type: "words,chars", mask: "chars" });
    gsap.from(n.chars, { yPercent: 110, stagger: 0.04, duration: 0.9, ease: "power3.out", delay: 0.2 });
    gsap.from(".hero-s .h-verbo, .hero-s .h-intro, .hero-s .migalha", { autoAlpha: 0, y: 20, stagger: 0.1, duration: 0.8, delay: 0.55 });
  }
  // Listas e cartões entram em cascata quando chegam ao ecrã
  const itens = ".lista-pontos li, .faz, .entregas li, .passo, .pergunta";
  gsap.set(itens, { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch(itens, {
    start: "top 90%", once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }),
  });
  gsap.from(".cta-s > *", { autoAlpha: 0, y: 30, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".cta-s", start: "top 75%" } });
}
