// Logo claro enquanto o topo está sobre um fundo escuro (secções com [data-escuro])
window.topoClaro = () => document.querySelectorAll("[data-escuro]").forEach((el) =>
  ScrollTrigger.create({ trigger: el, start: "top 40px", end: "bottom 40px",
    onToggle: (s) => document.body.classList.toggle("topo-claro", s.isActive) }));
