/**
 * Conteúdo do compêndio de Atores "Etmos: Bestiário":
 *  - Fichas Base de Antagonista e Oradores Genéricos (livro de ETMOS);
 *  - Módulo "Bestiário: Mesoamérica" V1, de Rafa Reis e Cassio Junior
 *    (material indie, não publicado pela Editora Balde Galáctico):
 *    https://mestrerafareis.substack.com/p/modulo-bestiario-mesoamerica-etmos
 *    Os textos ficam em bestiario-mesoamerica.json.
 */
import fs from "node:fs";
import { aptidoes } from "./pack-data.mjs";

const MESOAMERICA = JSON.parse(
  fs.readFileSync(new URL("./bestiario-mesoamerica.json", import.meta.url), "utf8")
);

const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ps = linhas => linhas.map(l => `<p>${esc(l)}</p>`).join("");

/* ------------------------------ Pastas ------------------------------ */
const folders = [
  { _id: "etmosfolbstbase0", name: "Fichas Base", sort: 100000 },
  { _id: "etmosfolbstorad0", name: "Oradores Genéricos", sort: 200000 },
  { _id: "etmosfolbstexem0", name: "Exemplos do Livro", sort: 250000 },
  { _id: "etmosfolbstmeso0", name: "Mesoamérica", sort: 300000 },
  { _id: "etmosfolbstbaixa", name: "Ameaça Baixa", sort: 100000, folder: "etmosfolbstmeso0" },
  { _id: "etmosfolbstmedia", name: "Ameaça Mediana", sort: 200000, folder: "etmosfolbstmeso0" },
  { _id: "etmosfolbstalta0", name: "Ameaça Alta", sort: 300000, folder: "etmosfolbstmeso0" },
  { _id: "etmosfolbstextr0", name: "Ameaça Extrema", sort: 400000, folder: "etmosfolbstmeso0" }
];
const PASTA_AMEACA = {
  Baixa: "etmosfolbstbaixa", Mediana: "etmosfolbstmedia",
  Alta: "etmosfolbstalta0", Extrema: "etmosfolbstextr0"
};

/* --------------------------- Montagem ------------------------------- */
let nAtor = 0;
let nItem = 0;
const id = (prefixo, n) => prefixo + String(n).padStart(16 - prefixo.length, "0");

function aptidao(nome, linhas, ehAtaque = false) {
  const texto = linhas.join(" ");
  const dano = ehAtaque ? texto.match(/(?:[Cc]ausa|sofrem) (\d+)(?: de)? Ferimentos?/) : null;
  return {
    _id: id("etmosbai", ++nItem),
    name: nome,
    type: "aptidao",
    img: ehAtaque ? "icons/svg/combat.svg" : "icons/svg/aura.svg",
    system: { description: ps(linhas), ehAtaque, ferimentos: dano ? dano[1] : "" }
  };
}

function criatura({ nome, folder, img, fichaBase, ferimentos, estresse, movimentacao, comunicacao,
  corpo, mente, alma, biografia = "", itens = [] }) {
  return {
    _id: id("etmosbst", ++nAtor),
    name: nome,
    folder,
    img,
    system: {
      attributes: { corpo: { value: corpo }, mente: { value: mente }, alma: { value: alma } },
      resources: {
        ferimentos: { value: 0, max: ferimentos, ajuste: 0 },
        estresse: { value: 0, max: estresse, ajuste: 0 }
      },
      biography: biografia,
      notes: "",
      details: { fichaBase, movimentacao, comunicacao, limitesAutomaticos: false }
    },
    items: itens
  };
}

/* --------------------------- Fichas Base ---------------------------- */
// nome, grau, ferimentos, estresse, movimentação, comunica?, corpo, mente, alma, ícone
const BASES = [
  ["Morto-Vivo Simples", "Simples", 5, 4, "6m", false, 1, 0, 0, "skull"],
  ["Morto-Vivo Intermediário", "Intermediária", 7, 4, "7m", false, 3, 1, 0, "skull"],
  ["Morto-Vivo Avançado", "Avançada", 9, 4, "8m", true, 5, 2, 0, "skull"],
  ["Planta Predatória Simples", "Simples", 6, 4, "0m", false, 2, 0, 0, "acid"],
  ["Planta Predatória Intermediária", "Intermediária", 8, 4, "0m", false, 4, 0, 0, "acid"],
  ["Planta Predatória Avançada", "Avançada", 10, 4, "0m", false, 6, 0, 0, "acid"],
  ["Fera Simples", "Simples", 6, 5, "8m", false, 2, 1, 1, "pawprint"],
  ["Fera Intermediária", "Intermediária", 7, 6, "9m", false, 3, 2, 2, "pawprint"],
  ["Fera Avançada", "Avançada", 8, 7, "10m", false, 4, 2, 3, "pawprint"],
  ["Elemental Simples", "Simples", 6, 6, "8m", true, 2, 2, 2, "fire"],
  ["Elemental Intermediário", "Intermediária", 8, 8, "9m", true, 4, 3, 4, "fire"],
  ["Elemental Avançado", "Avançada", 8, 10, "10m", true, 4, 4, 6, "fire"],
  ["Humanoide Fantástico Simples", "Simples", 5, 6, "6m", true, 1, 3, 2, "mystery-man"],
  ["Humanoide Fantástico Intermediário", "Intermediária", 6, 8, "6m", true, 2, 5, 4, "mystery-man"],
  ["Humanoide Fantástico Avançado", "Avançada", 6, 8, "6m", true, 2, 6, 4, "mystery-man"]
];
const fichasBase = BASES.map(([nome, fichaBase, ferimentos, estresse, movimentacao, comunicacao,
  corpo, mente, alma, icone]) => criatura({
  nome, fichaBase, ferimentos, estresse, movimentacao, comunicacao, corpo, mente, alma,
  folder: "etmosfolbstbase0", img: `icons/svg/${icone}.svg`
}));

/* ------------------------ Oradores Genéricos ------------------------ */
const ORADORES = [
  ["Elementalista", "Invocar/Criar (Ev)", "Elemento (Eli), Vegetação / Flora (Ora)",
    "Água (Quan), Fogo (Ig), Pedra (Roc)"],
  ["Guerreiro Mágico", "Empoderar (Em)", "Pessoa (Ivi), Inanimado (Exa)",
    "Armas (Impe), Força (Vib), Corpo (Phys)"],
  ["Necromante", "Enfraquecer (In)", "Pessoa (Ivi), Cadáver (Eva)",
    "Corpo (Phys), Emoção (Bhas), Necrótico (Necro)"],
  ["Encantriz", "Controlar (Et)", "Abstrato (Ala), Informação (Azi)",
    "Mente / Pensamento (Med), Emoção (Bhas), Visão (Ocul)"]
];
const oradores = ORADORES.map(([tipo, funcoes, objetos, caracteristicas]) => {
  const grimorio = [
    "A criatura possui conhecimentos sobre Etmos e sabe conjurar magias. " +
      "Ela possui um Grimório com 1 Função, 2 Objetos e 3 Características.",
    `Funções: ${funcoes}`,
    `Objetos: ${objetos}`,
    `Características: ${caracteristicas}`
  ];
  return criatura({
    nome: `Orador Genérico ${tipo}`,
    folder: "etmosfolbstorad0", img: "icons/svg/book.svg", fichaBase: "Orador",
    ferimentos: 5, estresse: 6, movimentacao: "6m", comunicacao: true, corpo: 1, mente: 3, alma: 2,
    biografia: "<p><em>Humanoide Fantástico Simples.</em></p>" + ps(grimorio),
    itens: [aptidao("Orador", grimorio)]
  });
});

/* ------------------------- Exemplos do livro ------------------------ */
/** Cópia de uma Aptidão da lista do livro, para embutir numa criatura. */
function doLivro(nome, renomear = nome) {
  const base = aptidoes.items.find(i => i.name === nome);
  if (!base) throw new Error(`Aptidão inexistente: ${nome}`);
  return {
    _id: id("etmosbai", ++nItem),
    name: renomear,
    type: "aptidao",
    img: base.img,
    system: { ...base.system }
  };
}

const IMUNIDADE = "Imunidade ígnea/gélida/elétrica/ácida/venenosa";
const exemplos = [
  criatura({
    nome: "Corpo Seco", folder: "etmosfolbstexem0", img: "icons/svg/skull.svg",
    fichaBase: "Avançada", ferimentos: 9, estresse: 4, movimentacao: "8m", comunicacao: true,
    corpo: 5, mente: 2, alma: 0,
    biografia: "<p><em>Morto-Vivo Avançado.</em></p>",
    itens: [
      "Ser Fantástico", "Resistência Fantástica", "Combatente", [IMUNIDADE, "Imunidade Venenosa"],
      "Morto Vivo", "Toque Amaldiçoado", "Maldição do Morto Vivo", "Presença Aterradora",
      "Pancada Pesada (Ataque)", "Grito Fúnebre (Ataque)", "Toque Arrepiante (Ataque)"
    ].map(n => doLivro(...[n].flat()))
  }),
  criatura({
    nome: "Curupira", folder: "etmosfolbstexem0", img: "icons/svg/pawprint.svg",
    fichaBase: "Intermediária", ferimentos: 7, estresse: 6, movimentacao: "9m", comunicacao: false,
    corpo: 3, mente: 2, alma: 2,
    biografia: "<p><em>Fera Intermediária. Habitat Natural: florestas.</em></p>",
    itens: [
      "Ser Fantástico", "Comunicação de Intenção", "Bruto", "Escalador",
      ["Habitat Natural", "Habitat Natural (florestas)"], "Pés Virados", "Combatente", "Ninho",
      [IMUNIDADE, "Imunidade Ígnea"], "Fogo Intenso",
      "Pancada Pesada (Ataque)", "Constringir (Ataque)", "Explosão Elemental (Ataque)"
    ].map(n => doLivro(...[n].flat()))
  })
];

/* --------------------------- Mesoamérica ---------------------------- */
const secao = (titulo, linhas) => (linhas.length ? `<h2>${titulo}</h2>${ps(linhas)}` : "");

const mesoamerica = MESOAMERICA.map(c => criatura({
  nome: c.nome,
  folder: PASTA_AMEACA[c.ameaca],
  img: "icons/svg/terror.svg",
  fichaBase: "Bestiário",
  ferimentos: c.ferimentos, estresse: c.estresse, movimentacao: c.movimentacao,
  comunicacao: c.comunicacao, corpo: c.corpo, mente: c.mente, alma: c.alma,
  biografia:
    `<p><strong>Arquétipos:</strong> ${c.arquetipos} — <strong>Ameaça ${c.ameaca}</strong></p>` +
    secao("Mitologia", c.mitologia) +
    secao("Em Etmos", c.emEtmos) +
    secao("Relatos", c.relatos) +
    "<hr><p><em>Módulo “Bestiário: Mesoamérica”, de Rafa Reis e Cassio Junior. " +
    "Material indie, não publicado pela Editora Balde Galáctico.</em></p>",
  itens: [
    ...c.tracos.map(a => aptidao(a.nome, a.texto)),
    ...c.ataques.map(a => aptidao(a.nome, a.texto, true)),
    // Variantes são opcionais: apague da ficha as que não for usar.
    ...c.variantes.map(a => aptidao(
      `[Variante] ${a.nome}`, a.texto, /\(Ataque\)|[Rr]ealiza um ataque/.test(a.nome + a.texto.join(" "))
    ))
  ]
}));

export const bestiario = { folders, actors: [...fichasBase, ...oradores, ...exemplos, ...mesoamerica] };
