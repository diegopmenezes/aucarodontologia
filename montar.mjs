// Monta index.html (português), en/index.html (inglês) e es/index.html (espanhol) a partir de src/pagina.html e src/es.mjs.
// Mudou texto ou dado? Edite aqui ou em src/pagina.html e rode: node montar.mjs
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import ES from "./src/es.mjs";
import { ampulheta, icone, linhaTopo, logoCompleta, marca, simbolos } from "./src/traco.mjs";

const DADOS = {
  url: "https://aucarodontologia.com.br",
  whatsapp: "5521997399005",
  cro: "CRO-RJ 33559",        // CRO da Dra. Rafaela, ex.: "CRO-RJ 12345". Obrigatório pelo CFO antes de publicar.
  croClinica: "", // Inscrição da clínica no CRO, se houver.
};

const CASOS = [
  ["caso-1", "Implantes||Implants", 800, 400],
  ["caso-3", "Reabilitação||Rehabilitation", 400, 800],
  ["caso-4", "Design do sorriso||Smile design", 400, 800],
  ["caso-2", "Lentes de contato dental||Veneers", 800, 400],
];

const FAQ = [
  ["Como sei se posso colocar implante dentário?||Am I a candidate for a dental implant?",
   "Na avaliação, a dentista examina a boca, pede exames de imagem e verifica a quantidade de osso e a sua saúde geral. Com isso, define se o implante é indicado e quais são as etapas.||At the assessment, the dentist examines your mouth, requests imaging and checks bone volume and your general health. That shows whether an implant is right for you and which steps it involves."],
  ["Dá para ver como vai ficar antes do tratamento?||Can I see how it may look before treatment?",
   "Sim. Com o planejamento em 3D, a dentista prepara um mockup, que é uma prévia do formato e do tamanho dos dentes. Você avalia e pede ajustes antes de começar. É uma simulação, não uma promessa de resultado.||Yes. With 3D planning, the dentist prepares a mockup, a preview of the shape and size of the teeth. You review it and ask for changes before starting. It is a simulation, not a promise of results."],
  ["Qual a diferença entre lente de contato dental e faceta?||What is the difference between a contact lens veneer and a standard veneer?",
   "As duas são lâminas de porcelana coladas na frente do dente. A lente é mais fina e costuma exigir menos desgaste. A faceta é um pouco mais espessa e cobre melhor dentes escurecidos.||Both are porcelain shells bonded to the front of the tooth. The contact lens type is thinner and usually needs less tooth reduction. A standard veneer is slightly thicker and covers darker teeth better."],
  ["Como funciona a sedação com óxido nitroso?||How does nitrous oxide sedation work?",
   "Você respira uma mistura de óxido nitroso e oxigênio por uma máscara no nariz. O corpo relaxa, mas você continua acordado. O efeito passa pouco tempo depois que a máscara é retirada. A anestesia local continua sendo usada quando necessário.||You breathe a mix of nitrous oxide and oxygen through a nose mask. Your body relaxes, but you stay awake. The effect fades shortly after the mask is removed. Local anesthesia is still used when needed."],
  ["Adulto pode usar Invisalign?||Can adults use Invisalign?",
   "Pode. Os alinhadores são usados por adolescentes e adultos. O que define a indicação é o tipo de movimento que os dentes precisam fazer, e isso aparece no planejamento.||Yes. Aligners are used by teenagers and adults. What matters is the kind of movement your teeth need, which the planning shows."],
  ["Com que idade levar a criança ao dentista?||At what age should a child first see a dentist?",
   "A primeira consulta é recomendada quando nasce o primeiro dente, ou até completar um ano. Ela serve para orientar a higiene, a alimentação e acompanhar o crescimento.||The first visit is recommended when the first tooth appears, or by the first birthday. It covers hygiene, diet and growth."],
  ["Onde fica a Aucar Odontologia?||Where is Aucar Odontologia?",
   "No Fórum de Ipanema, Rua Visconde de Pirajá, 351, sala 1019, perto da Praça Nossa Senhora da Paz. O atendimento é de segunda a sexta, das 9h às 18h.||At Fórum de Ipanema, Rua Visconde de Pirajá, 351, suite 1019, near Praça Nossa Senhora da Paz. Open Monday to Friday, 9 am to 6 pm."],
];

const LINGUAS = [
  { lang: "pt-BR", base: "/", locale: "pt_BR", sigla: "PT", nome: "Português", saida: "index.html" },
  { lang: "en", base: "/en/", locale: "en_US", sigla: "EN", nome: "English", saida: "en/index.html" },
  { lang: "es", base: "/es/", locale: "es_LA", sigla: "ES", nome: "Español", saida: "es/index.html" },
];
const usados = new Set();
const lado = (s, i) => {
  const [pt, en] = s.split("||");
  if (i < 2) return i && en !== undefined ? en : pt;
  if (!(pt in ES)) throw new Error("falta traduzir para o espanhol em src/es.mjs: " + pt);
  usados.add(pt); return ES[pt];
};
const idiomas = (i) => LINGUAS.filter((_, k) => k !== i).map((l) => `<a href="${l.base}" hreflang="${l.lang}" lang="${l.lang}" aria-label="${l.sigla}, ${l.nome}">${l.sigla}</a>`).join("");
const cro = DADOS.cro ? `, ${DADOS.cro}` : "";

function schema(i) {
  const servicos = ["Implante dentário||Dental implant", "Lentes de contato dental e facetas||Veneers", "Clareamento dental||Teeth whitening", "Invisalign e ortodontia||Invisalign and orthodontics", "Sedação com óxido nitroso||Nitrous oxide sedation", "Odontologia para idosos||Senior dentistry", "Odontopediatria||Pediatric dentistry"];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "Dentist", "@id": DADOS.url + "/#clinica", name: "Aucar Odontologia & Saúde", url: DADOS.url + "/", image: DADOS.url + "/img/compartilhar.jpg", logo: DADOS.url + "/img/icone.png", telephone: "+" + DADOS.whatsapp,
      address: { "@type": "PostalAddress", streetAddress: "Rua Visconde de Pirajá, 351, sala 1019", addressLocality: "Rio de Janeiro", addressRegion: "RJ", postalCode: "22410-003", addressCountry: "BR" },
      geo: { "@type": "GeoCoordinates", latitude: -22.98449, longitude: -43.20564 },
      openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" }],
      areaServed: ["Ipanema", "Leblon", "Copacabana", "Gávea", "Jardim Botânico", "Lagoa"], sameAs: ["https://www.instagram.com/drarafaelaaucar"],
      employee: { "@type": "Person", name: "Rafaela Sant'Ana Aucar", alternateName: "Rafaela Aucar", honorificPrefix: "Dra.", jobTitle: lado("Cirurgiã-dentista||Dentist", i), ...(DADOS.cro && { identifier: DADOS.cro }) },
      makesOffer: servicos.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: lado(s, i) } })) },
    { "@type": "WebSite", "@id": DADOS.url + "/#site", url: DADOS.url + "/", name: "Aucar Odontologia", inLanguage: LINGUAS.map((l) => l.lang), publisher: { "@id": DADOS.url + "/#clinica" } },
    { "@type": "FAQPage", inLanguage: LINGUAS[i].lang, mainEntity: FAQ.map(([p, r]) => ({ "@type": "Question", name: lado(p, i), acceptedAnswer: { "@type": "Answer", text: lado(r, i) } })) },
  ] }).replace(/</g, "\\u003c");
}

const caso = ([id, nome, w, h], i) => { const n = lado(nome, i), a = lado("diagnóstico||diagnosis", i), b = lado("conclusão||completed", i);
  return `    <figure class="${w > h ? "largo" : "alto"}"><div class="compara" style="--x:50%"><img src="/img/${id}-conclusao.webp" width="${w}" height="${h}" loading="lazy" alt="${n}: ${b}"><img class="cima" src="/img/${id}-inicio.webp" width="${w}" height="${h}" loading="lazy" alt="${n}: ${a}"><input type="range" min="0" max="100" value="50" aria-label="${lado("Comparar o caso de||Compare the case:", i)} ${n.toLowerCase()}"><span aria-hidden="true">${a}</span><span aria-hidden="true">${b}</span></div><figcaption>${n}</figcaption></figure>`; };

// Frase que acende: cada palavra ganha a sua vez (--n) e as marcas <em> ficam por fora
const acende = (s) => { let n = 0; return s.split(/(<[^>]+>|\s+)/).map((p) => (!p || /^(<|\s)/.test(p) ? p : `<span style="--n:${n++}">${p}</span>`)).join(""); };
const PECAS = { SIMBOLOS: simbolos, MARCA: marca, LINHA_TOPO: linhaTopo, AMPULHETA: ampulheta, LOGO: logoCompleta, ZAP: icone("zap"), SETA: icone("seta") };

const fonte = fs.readFileSync("src/pagina.html", "utf8");
// versão no endereço: quem já visitou não fica com estilo antigo e página nova
const versao = createHash("sha256").update(fs.readFileSync("estilo.css")).update(fs.readFileSync("site.js")).digest("hex").slice(0, 8);
for (const [i, { lang, base, locale, saida }] of LINGUAS.entries()) {
  const html = fonte.replace(/\{\{([\s\S]*?)\}\}/g, (_, s) => lado(s, i))
    .replace(/\[\[ACENDE:([\s\S]*?)\]\]/g, (_, s) => acende(s))
    .replace(/\[\[([A-Z_]+)\]\]/g, (m, nome) => PECAS[nome] ?? m)
    .replace(/\[\[WA:(.*?)\]\]/g, (_, m) => `https://wa.me/${DADOS.whatsapp}?text=${encodeURIComponent(m)}`)
    .replaceAll("[[URL]]", DADOS.url).replaceAll("[[LANG]]", lang).replaceAll("[[BASE]]", base).replaceAll("[[LOCALE]]", locale).replace("[[IDIOMAS]]", idiomas(i)).replaceAll("[[V]]", versao).replaceAll("[[CRO]]", cro).replaceAll("[[CRO_CLINICA]]", DADOS.croClinica ? `, ${DADOS.croClinica}` : "")
    .replace("[[SCHEMA]]", () => schema(i)).replace("[[CASOS]]", () => CASOS.map((c) => caso(c, i)).join("\n"))
    .replace("[[FAQ]]", () => FAQ.map(([p, r]) => `    <details name="duvida"><summary>${lado(p, i)}</summary><p>${lado(r, i)}</p></details>`).join("\n"))
    .replace(/& (?=Saúde)/g, (m, pos, tudo) => (tudo.lastIndexOf("<script", pos) > tudo.lastIndexOf("</script>", pos) ? m : "&amp; "));
  if (/\[\[|\{\{/.test(html)) throw new Error("sobrou marcador em " + saida);
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, html);
}
const priv = "privacidade/index.html";
fs.writeFileSync(priv, fs.readFileSync(priv, "utf8").replace(/estilo\.css(\?v=\w+)?"/, `estilo.css?v=${versao}"`));
console.log("montado: " + LINGUAS.map((l) => l.saida).join(", "));
const sobra = Object.keys(ES).filter((k) => !usados.has(k));
if (sobra.length) console.log("traduções sem uso em src/es.mjs: " + sobra.join(" | "));
if (!DADOS.cro) console.log("PENDENTE: preencher o CRO em DADOS.cro antes de publicar");
