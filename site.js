// ---- Medição: preencha os códigos da clínica. Vazio = não carrega nada.
// No GA4, desligue "cliques de saída" na medição otimizada: o link do WhatsApp leva o nome do tratamento.
// Nas campanhas, use nomes neutros (campanha-01), sem o tratamento: a Meta e o Google leem o endereço da página.
const MEDICAO = {
  meta: "",        // Pixel da Meta, só números
  ga4: "",         // Google Analytics, G-XXXXXXX
  ads: "",         // Google Ads, AW-XXXXXXXXX
  adsContato: "",  // Rótulo da conversão de contato no Google Ads
};

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const guarda = (onde, k, v) => { try { const o = window[onde]; if (v === undefined) return o.getItem(k); o.setItem(k, v); } catch { return null; } };
const calmo = matchMedia("(prefers-reduced-motion: reduce)");

// ---- Consentimento e pixels (LGPD): só carregam depois do "aceitar"
const temMedicao = Boolean(MEDICAO.meta || MEDICAO.ga4 || MEDICAO.ads), aviso = $(".cookies");
let ligado = false;
function carrega(src) { const s = document.createElement("script"); s.async = true; s.src = src; document.head.append(s); }
function liga() {
  if (ligado) return; ligado = true;
  if (MEDICAO.ga4 || MEDICAO.ads) {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date()); for (const id of [MEDICAO.ga4, MEDICAO.ads]) if (id) gtag("config", id);
    carrega("https://www.googletagmanager.com/gtag/js?id=" + (MEDICAO.ga4 || MEDICAO.ads));
  }
  if (MEDICAO.meta) {
    const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
    window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
    fbq("set", "autoConfig", false, MEDICAO.meta); fbq("init", MEDICAO.meta); fbq("track", "PageView");
    carrega("https://connect.facebook.net/en_US/fbevents.js");
  }
}
// O tratamento procurado é dado de saúde: nunca vai para a Meta nem para o Google, só o tipo de contato.
function mede(evento, dados) {
  if (!ligado) return;
  if (window.gtag) { gtag("event", evento, dados || {}); if (evento === "contato" && MEDICAO.ads && MEDICAO.adsContato) gtag("event", "conversion", { send_to: MEDICAO.ads + "/" + MEDICAO.adsContato }); }
  if (window.fbq) evento === "contato" ? fbq("track", "Contact") : fbq("trackCustom", "ViuContato");
}
if (temMedicao) {
  const escolha = guarda("localStorage", "aucar-cookies"), rever = $("[data-cookies]");
  if (escolha === "sim") liga(); else if (escolha !== "nao" && aviso) aviso.hidden = false;
  if (rever) { rever.hidden = false; rever.addEventListener("click", () => { aviso.hidden = false; $("button", aviso).focus(); }); }
  $$("[data-escolha]").forEach((b) => b.addEventListener("click", () => { const v = b.dataset.escolha; guarda("localStorage", "aucar-cookies", v); aviso.hidden = true; if (v === "sim") liga(); else if (ligado) location.reload(); }));
}

// ---- Origem do anúncio: vai junto na mensagem do WhatsApp
{
  const q = new URLSearchParams(location.search), limpo = (s) => (s || "").replace(/[^\w.-]/g, "").slice(0, 40);
  const nova = [limpo(q.get("utm_source")), limpo(q.get("utm_campaign"))].filter(Boolean).join("/");
  if (nova) guarda("sessionStorage", "aucar-origem", nova);
  const origem = nova || guarda("sessionStorage", "aucar-origem");
  if (origem) $$('[data-contato="whatsapp"]').forEach((a) => { const u = new URL(a.href); u.searchParams.set("text", u.searchParams.get("text") + ` (ref: ${origem})`); a.href = u.href.replace(/\+/g, "%20"); });
}
document.addEventListener("click", (e) => { const a = e.target.closest("[data-contato]"); if (a) mede("contato", { meio: a.dataset.contato }); });

// ---- Barra e botão fixo
const barra = $(".barra"), zap = $(".zap"), topo = $(".topo");
if (topo && barra) {
  const rola = () => barra.classList.toggle("rolou", scrollY > 8);
  addEventListener("scroll", rola, { passive: true }); rola();
  let noTopo = true, noContato = false; const poe = () => zap.classList.toggle("vem", !noTopo && !noContato);
  new IntersectionObserver(([e]) => { noTopo = e.isIntersecting; poe(); }, { rootMargin: "-35% 0px 0px" }).observe(topo);
  let viu = false;
  new IntersectionObserver(([e]) => { noContato = e.isIntersecting; poe(); if (noContato && !viu && ligado) { viu = true; mede("viu_contato"); } }, { threshold: .35 }).observe($("#contato"));
}

// ---- Etiqueta "Aberto agora" ao lado do WhatsApp. Só mostra o que é verdade: usa o horário de atendimento, no fuso do Rio.
// Em feriado (e 24 e 31/12) não dá para saber se abre, então ela só convida a deixar mensagem.
const pascoa = (ano) => { // cálculo da Páscoa no calendário gregoriano
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return Date.UTC(ano, Math.floor(n / 31) - 1, (n % 31) + 1);
};
const DIA = 864e5;
const FIXOS = "01-01 01-20 04-21 04-23 05-01 09-07 10-12 11-02 11-15 11-20 12-24 12-25 12-31".split(" ");
const MOVEIS = [-48, -47, -46, -2, 60]; // carnaval, cinzas, sexta-feira santa e Corpus Christi
const incerto = (dia) => FIXOS.includes(new Date(dia).toISOString().slice(5, 10))
  || MOVEIS.includes((dia - pascoa(new Date(dia).getUTCFullYear())) / DIA);
// semana: de domingo a sábado, [abre, fecha] em minutos, ou null quando não abre
const situacao = (semana, agora) => {
  const p = {};
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
    .formatToParts(agora).forEach((x) => { p[x.type] = +x.value; });
  const hoje = Date.UTC(p.year, p.month - 1, p.day), minuto = p.hour * 60 + p.minute;
  for (let k = 0; k < 8; k++) {
    const dia = hoje + k * DIA, faixa = semana[new Date(dia).getUTCDay()];
    if (!faixa || (!k && minuto >= faixa[1])) continue;
    if (incerto(dia)) return {};
    if (!k && minuto >= faixa[0]) return { fecha: faixa[1] };
    return { abre: faixa[0], em: k, semana: new Date(dia).getUTCDay() };
  }
  return {};
};
const selo = $("[data-selo]");
if (selo) {
  const semana = JSON.parse(selo.dataset.selo), nota = selo.dataset.nota.split("|"), lingua = document.documentElement.lang.slice(0, 2);
  const T = {
    pt: { dias: ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], hoje: "hoje", amanha: "amanhã", hora: (h) => h + "h", aberto: "Aberto agora", ate: (h) => "até as " + h, recado: "Deixe sua mensagem", abre: (d, h) => `abrimos ${d} às ${h}`, logo: "respondemos assim que der" },
    en: { dias: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], hoje: "today", amanha: "tomorrow", hora: (h) => (h % 12 || 12) + (h < 12 ? " am" : " pm"), aberto: "Open now", ate: (h) => "until " + h, recado: "Leave us a message", abre: (d, h) => `we open ${d} at ${h}`, logo: "we reply as soon as we can" },
    es: { dias: ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"], hoje: "hoy", amanha: "mañana", hora: (h) => h + " h", aberto: "Abierto ahora", ate: (h) => "hasta las " + h, recado: "Deja tu mensaje", abre: (d, h) => `abrimos ${d} a las ${h}`, logo: "respondemos lo antes posible" },
  }[lingua];
  let naNota = false;
  const escreve = () => {
    const s = situacao(semana, new Date()), aberto = s.fecha !== undefined, hora = (m) => T.hora(m / 60);
    const quando = s.em === 0 ? T.hoje : s.em === 1 ? T.amanha : T.dias[s.semana];
    const [a, b] = naNota ? nota : aberto ? [T.aberto, T.ate(hora(s.fecha))] : [T.recado, s.abre === undefined ? T.logo : T.abre(quando, hora(s.abre))];
    selo.innerHTML = `<em><b>${a}</b>${b}</em>`; selo.classList.toggle("aberto", aberto); selo.classList.toggle("do-google", naNota); selo.hidden = false;
  };
  escreve(); setInterval(escreve, 60000);
  // Alterna com a nota do Google. No celular recolhe depois de lida, para não cobrir o texto da página
  const troca = () => { selo.classList.add("troca"); setTimeout(() => { naNota = !naNota; escreve(); requestAnimationFrame(() => selo.classList.remove("troca")); }, 320); };
  const comeca = () => { if (!matchMedia("(prefers-reduced-motion:reduce)").matches) setInterval(troca, 6000); setTimeout(() => selo.classList.add("recolhido"), 11500); };
  const olho = new MutationObserver(() => { if (zap.classList.contains("vem")) { olho.disconnect(); comeca(); } });
  olho.observe(zap, { attributes: true, attributeFilter: ["class"] });
}

// ---- Menu do celular
{
  const abre = $(".menu-botao"), menu = $("#menu");
  if (abre && menu) {
    const poe = (sim) => { menu.classList.toggle("aberto", sim); abre.setAttribute("aria-expanded", sim); };
    const aberto = () => menu.classList.contains("aberto");
    abre.addEventListener("click", () => poe(!aberto()));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) poe(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && aberto()) { poe(false); abre.focus(); } });
    document.addEventListener("click", (e) => { if (aberto() && !e.target.closest(".barra")) poe(false); });
  }
}

// ---- Vídeos: carregam perto da tela, tocam só enquanto aparecem
const economia = navigator.connection && navigator.connection.saveData, videos = $$("video"), pausa = $("[data-pausa]");
let parado = Boolean(economia), recusado = false, imagens = false;
// imagens: o celular barrou os vídeos (economia de bateria) e as mesmas animações entram como imagens animadas, que ele não barra.
// recusado: nem as imagens vieram; sobra o botão "Tocar animações".
const visiveis = new Set();
function fonte(v) {
  if (v.dataset.ok) return; v.dataset.ok = 1;
  v.src = `/video/${v.dataset.filme}.mp4`;
  v.load();
}
function toca(v) {
  if (imagens) { if (visiveis.has(v) || copias.has(v)) copia(v); return; }
  if (v.dataset.foto) return; if (parado || !visiveis.has(v)) return v.pause(); fonte(v);
  v.play().then(() => v.classList.add("vivo")).catch((e) => { if (e.name === "NotAllowedError" && !recusado && !imagens) { imagens = true; videos.forEach(toca); } });
}
// Cópia de um vídeo como imagem animada. Cada volta usa um endereço novo do mesmo arquivo, para a animação recomeçar do início.
const copias = new Map();
function copia(v) {
  let c = copias.get(v);
  if (!c) {
    c = { img: Object.assign(new Image(), { alt: "", className: "copia", hidden: true }) };
    copias.set(v, c); v.after(c.img);
    c.pronto = fetch(`/video/${v.dataset.filme}.webp`).then((r) => (r.ok ? r.blob() : Promise.reject(new Error("sem imagem animada")))).then((b) => { c.blob = b; });
  }
  c.pronto.then(() => roda(v, c), () => { if (!imagens) return; semCopias(); recusado = true; mostra(); });
}
function roda(v, c) {
  const ativo = imagens && !parado && visiveis.has(v);
  if (ativo === c.ativo || copias.get(v) !== c) return;
  c.ativo = ativo; c.img.hidden = !ativo; clearTimeout(c.t);
  const caixa = v.closest(".filme"); if (caixa) caixa.classList.remove("virou");
  if (!ativo) return;
  (function volta() {
    URL.revokeObjectURL(c.img.src); c.img.src = URL.createObjectURL(c.blob);
    if (caixa) c.t = setTimeout(() => { caixa.classList.add("virou"); c.t = setTimeout(() => { caixa.classList.remove("virou"); c.t = setTimeout(volta, 1100); }, 5200); }, 3600);
  })();
}
function semCopias() { imagens = false; copias.forEach((c, v) => { clearTimeout(c.t); URL.revokeObjectURL(c.img.src); c.img.remove(); const caixa = v.closest(".filme"); if (caixa) caixa.classList.remove("virou"); }); copias.clear(); }
function mostra() { const q = parado || recusado; document.documentElement.classList.toggle("parado", parado); if (pausa) { pausa.hidden = false; pausa.classList.toggle("chama", q); pausa.textContent = q ? pausa.dataset.tocar : pausa.dataset.pausar; } }
// Dentro de um toque o celular libera cada vídeo; os que estão fora da tela tocam e pausam na hora
function libera() { semCopias(); recusado = false; mostra(); videos.forEach((v) => { if (visiveis.has(v)) return toca(v); fonte(v); v.play().then(() => { if (!visiveis.has(v)) v.pause(); else v.classList.add("vivo"); }).catch(() => {}); }); }
if (videos.length) {
  const olho = new IntersectionObserver((L) => L.forEach((e) => { e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target); toca(e.target); }), { rootMargin: "15% 0px" });
  const comeca = () => videos.forEach((v) => olho.observe(v));
  document.readyState === "complete" ? comeca() : addEventListener("load", comeca);
  if (pausa) pausa.addEventListener("click", () => {
    if (parado || recusado) { parado = false; libera(); } else { parado = true; mostra(); videos.forEach(toca); }
  });
  addEventListener("click", (e) => { if (recusado && !parado && !e.target.closest("[data-pausa]")) libera(); });
  mostra();
  // O 3D encaixa e vira foto real; atrás da foto o filme volta ao começo e recomeça
  $$(".filme").forEach((caixa) => {
    const v = $("video", caixa);
    v.addEventListener("timeupdate", () => {
      if (v.currentTime < 3.5 || v.dataset.foto) return;
      v.dataset.foto = 1; v.pause(); caixa.classList.add("virou");
      setTimeout(() => { v.currentTime = 0; }, 2000);
      setTimeout(() => { caixa.classList.remove("virou"); setTimeout(() => { delete v.dataset.foto; toca(v); }, 1100); }, 5200);
    });
  });
}

// ---- Respiração guiada
const sopro = $(".respira b");
if (sopro) { const c = $(".respira i"); let ant = ""; c.addEventListener("animationiteration", () => { ant = ""; }); setInterval(() => { const a = c.getAnimations()[0]; if (!a || parado) return; const f = (a.currentTime % 8000) < 4000 ? "inspira" : "expira"; if (f !== ant) { ant = f; sopro.textContent = sopro.dataset[f]; } }, 250); }

// ---- Comparador dos casos: ao chegar na foto, a linha passeia sozinha para mostrar que dá para arrastar.
// Vale também com "reduzir movimento": é curta, fica dentro da foto e explica como usar.
const PASSEIO = [50, 18, 82, 50], PASSEIO_MS = 3200, aoAparecer = new Map();
// Fotos que chegam juntas começam uma depois da outra
const olhoCasos = "IntersectionObserver" in window && new IntersectionObserver((L) => { L.filter((e) => e.isIntersecting).forEach((e, i) => aoAparecer.get(e.target)(true, i)); L.filter((e) => !e.isIntersecting).forEach((e) => aoAparecer.get(e.target)(false)); }, { rootMargin: "-30% 0px" });
$$(".compara").forEach((c) => {
  const entrada = $("input", c); let quadro = 0, espera = 0, toque = null, mexeu = false;
  const poe = (x) => { const v = Math.max(0, Math.min(100, x)); c.style.setProperty("--x", v + "%"); entrada.value = Math.round(v); c.classList.toggle("sem-inicio", v < 32); c.classList.toggle("sem-fim", v > 68); };
  const para = () => { clearTimeout(espera); cancelAnimationFrame(quadro); };
  const passeia = (atraso) => {
    para(); let inicio = 0;
    const anda = (t) => {
      inicio = inicio || t;
      const k = Math.min(1, (t - inicio) / PASSEIO_MS) * (PASSEIO.length - 1), i = Math.min(PASSEIO.length - 2, Math.floor(k)), f = k - i;
      poe(PASSEIO[i] + (PASSEIO[i + 1] - PASSEIO[i]) * (f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2));
      if (k < PASSEIO.length - 1) quadro = requestAnimationFrame(anda);
    };
    espera = setTimeout(() => { quadro = requestAnimationFrame(anda); }, atraso);
  };
  const pega = () => { mexeu = true; para(); };
  const segue = (e) => { const r = c.getBoundingClientRect(); poe((e.clientX - r.left) / r.width * 100); };
  const agarra = (e) => { toque.pegou = true; pega(); try { c.setPointerCapture(e.pointerId); } catch { /* navegador antigo */ } segue(e); };
  // Dedo que só rola a página por cima da foto não conta como arrastar: a demonstração continua
  c.addEventListener("pointerdown", (e) => { if (e.button || !e.isPrimary) return; toque = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (e.pointerType !== "touch") agarra(e); });
  c.addEventListener("pointermove", (e) => { if (!toque || e.pointerId !== toque.id) return; if (toque.pegou) return segue(e); const dx = Math.abs(e.clientX - toque.x); if (dx > 6 && dx > Math.abs(e.clientY - toque.y)) agarra(e); });
  c.addEventListener("pointerup", (e) => { if (!toque || e.pointerId !== toque.id) return; if (!toque.pegou) agarra(e); toque = null; });
  c.addEventListener("pointercancel", () => { toque = null; });
  entrada.addEventListener("input", () => { pega(); poe(+entrada.value); });
  entrada.addEventListener("focus", pega);
  c.classList.add("solto");
  aoAparecer.set(c, (chegou, i) => { if (mexeu) return; if (!chegou) { para(); poe(50); } else if (!parado || economia) passeia(500 + i * 350); });
  if (olhoCasos) olhoCasos.observe(c);
});

// ---- Desenhos que começam sozinhos quando aparecem (linha dos passos, foto da sala).
// Valem também com "reduzir movimento": são curtos e não deslocam a página.
{
  const entram = $$("[data-entra]");
  if ("IntersectionObserver" in window) {
    const olho = new IntersectionObserver((L) => L.filter((e) => e.isIntersecting).forEach((e) => { e.target.classList.add("visto"); olho.unobserve(e.target); }), { rootMargin: "0px 0px -10% 0px" });
    entram.forEach((a) => olho.observe(a));
  } else entram.forEach((a) => a.classList.add("visto"));
}

// ---- Entradas ao rolar e números
if (!calmo.matches && "IntersectionObserver" in window) {
  const alvos = $$(".motivos li, .palco > *, .plano > *, .calma .texto, .familia article, .cabeca, .grade figure, .dra .texto, .dizem li, .duvidas > *, .contato > *");
  const olho = new IntersectionObserver((L) => L.filter((e) => e.isIntersecting).forEach((e, i) => { e.target.style.transitionDelay = i * 70 + "ms"; e.target.classList.add("visto"); olho.unobserve(e.target); }), { rootMargin: "0px 0px -8% 0px" });
  alvos.forEach((a) => { if (a.getBoundingClientRect().top > innerHeight) { a.classList.add("surge"); olho.observe(a); } });
  const nums = new IntersectionObserver((L) => L.filter((e) => e.isIntersecting).forEach((e) => { nums.unobserve(e.target); const fim = +e.target.dataset.conta, t0 = performance.now(); (function anda(t) { const k = Math.min(1, Math.max(0, (t - t0) / 1400)); e.target.textContent = Math.round(fim * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(anda); })(t0); }), { threshold: 1 });
  $$("[data-conta]").forEach((n) => nums.observe(n));
}
