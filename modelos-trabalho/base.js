// Dados dos 5 clientes e ajudas comuns aos 3 modelos
window.PROJ = [
  { id: "iphone", nome: "Almeida Imports", setor: "Loja de iPhone e tecnologia", local: "Minas Gerais", fundo: "#071427", claro: false, cor: "#3d8bff" },
  { id: "bike", nome: "Breno Bike Shop", setor: "Bicicletas elétricas e oficina", local: "Minas Gerais", fundo: "#efeae2", claro: true, cor: "#ff4d12" },
  { id: "voltagem", nome: "Voltagem", setor: "Agência de marketing", local: "Brasília", fundo: "#120a22", claro: false, cor: "#b58cff" },
  { id: "barbearia", nome: "Barbearia do Eddy", setor: "Barbearia", local: "Almada", fundo: "#14100c", claro: false, cor: "#c9a063" },
  { id: "suplemento", nome: "Lacerda Suplementos", setor: "Loja de suplementos", local: "Minas Gerais", fundo: "#0b1a0c", claro: false, cor: "#5fe33a" },
];

// Cria um "filme" com as 4 capturas de um projeto (no site final será um vídeo)
window.filme = (id, vista) => {
  const imgs = (vista === "pc" ? [0, 2] : [0, 1, 2]).map((k) => `<img src="img/${id}-${vista}-${k}.webp" alt="" ${k ? 'loading="lazy"' : ""} decoding="async">`).join("");
  return `<div class="filme" data-filme>${imgs}</div>`;
};

// Faixa de baixo com os 3 modelos
window.aviso = (n) => {
  const nomes = ["1 · Palco", "2 · Lista", "3 · Galeria"];
  const links = nomes.map((t, i) => `<a href="modelo-${i + 1}.html" ${i + 1 === n ? 'aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.insertAdjacentHTML("beforeend", `<nav class="aviso" aria-label="Modelos"><span>Maquete · no site final o ecrã é vídeo</span>${links}</nav>`);
};

// Passa as capturas em sequência só nos filmes visíveis
window.addEventListener("DOMContentLoaded", () => {
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const filmes = [...document.querySelectorAll("[data-filme]")];
  filmes.forEach((f) => f.children[0].classList.add("on"));
  if (parado) return;
  const vis = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))), { threshold: 0.2 });
  filmes.forEach((f) => io.observe(f));
  let passo = 0;
  setInterval(() => {
    passo++;
    vis.forEach((f) => {
      const imgs = f.children, k = passo % imgs.length;
      [...imgs].forEach((im, i) => im.classList.toggle("on", i === k));
    });
  }, 2600);
});
