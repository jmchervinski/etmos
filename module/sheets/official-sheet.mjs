import { EtmosCharacterSheet } from "./character-sheet.mjs";

const PARTS = "systems/etmos/templates/actors/parts";
/** Posição x do n-ésimo quadrado de uma trilha da folha. */
const x = (inicio, i) => Math.round(inicio + i * 49.4);

/**
 * "Ficha Oficial": mesmos dados e ações da ficha de personagem, desenhada
 * como as duas páginas do PDF oficial. As coordenadas seguem uma folha de
 * 1600 x 2263 (ver styles/ficha-oficial.css).
 */
export class EtmosOfficialSheet extends EtmosCharacterSheet {
  static DEFAULT_OPTIONS = {
    classes: ["etmos-ficha-papel"],
    position: { width: 840, height: 920 }
  };

  static PARTS = {
    tabs: { template: "templates/generic/tab-navigation.hbs", classes: ["sheet-tabs"] },
    ficha: { template: `${PARTS}/oficial-ficha.html`, scrollable: [""] },
    conceito: { template: `${PARTS}/oficial-conceito.html`, scrollable: [""] },
    extras: { template: `${PARTS}/oficial-extras.html`, scrollable: [""] },
    progressao: EtmosCharacterSheet.PARTS.progressao,
    encantamento: EtmosCharacterSheet.PARTS.encantamento,
    configuracoes: EtmosCharacterSheet.PARTS.configuracoes,
    footer: EtmosCharacterSheet.PARTS.footer
  };

  static TABS = {
    primary: {
      tabs: [
        { id: "ficha", label: "Ficha" },
        { id: "conceito", label: "Conceito e Grimório" },
        { id: "extras", label: "Extras" },
        { id: "progressao", label: "Progressão" },
        { id: "encantamento", label: "Encantamento" },
        { id: "configuracoes", label: "Configurações" }
      ],
      initial: "ficha"
    }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.actor.system;

    const linhasAtributo = [[683, 729], [773, 819], [860, 904]];
    context.atributosView = context.atributosView.map((a, n) => ({
      ...a,
      yRotulo: linhasAtributo[n][0],
      y: linhasAtributo[n][1],
      pips: a.pips.map((p, i) => ({ ...p, x: x(220, i) }))
    }));

    context.fadigaView = context.fadigaView.map((f, i) => ({
      ...f,
      x: x(766, i),
      valor: sys.resources.estresse.max + f.n
    }));

    // Regular/Difícil/Complexo/Milagre ocupam 6 quadrados: um por ponto de Mente
    const mente = Math.max(1, sys.attributes.mente.value);
    context.complexPips = Array.fromRange(6).map(i => ({ x: x(788, i), filled: mente > i }));

    const inicioMarcos = [221, 647, 1085];
    context.marcosView = context.marcosView.map((m, n) => ({
      ...m,
      x: inicioMarcos[n],
      pips: m.pips.map((p, i) => ({ ...p, x: x(inicioMarcos[n], i) }))
    }));

    const tipos = context.itemsByType;
    context.quadros = [
      { titulo: "Origens", tipo: "origem", itens: tipos.origem, x: 178, y: 1550 },
      { titulo: "Habilidades Praticas", tipo: "habilidade", categoria: "Prática", itens: context.habilidadesPraticas, x: 849, y: 1550 },
      { titulo: "Habilidades Teóricas", tipo: "habilidade", categoria: "Teórica", itens: context.habilidadesTeoricas, x: 178, y: 1862 },
      { titulo: "Inventário", tipo: "equipamento", itens: tipos.equipamento, x: 849, y: 1862 }
    ].map(q => ({ ...q, yRotulo: q.y - 50, xMais: q.x + 575 }));

    const c = sys.conceito;
    context.eixos = [1, 2].map(n => ({
      n,
      esq: c[`eixo${n}esq`],
      dir: c[`eixo${n}dir`],
      pos: c[`eixo${n}pos`],
      y: n === 1 ? 762 : 810,
      yPos: n === 1 ? 772 : 818
    }));

    const coluna = (titulo, lista, px, y0) => ({
      titulo,
      x: px,
      itens: lista.map((p, i) => ({ ...p, y: Math.round(y0 + i * 34.5) }))
    });
    const g = context.grimorio;
    context.colunas = [
      coluna("Funções", g.funcoes, 173, 1050),
      coluna("Objetos", g.objetos, 489, 1050),
      coluna("Características", g.caracteristicas.slice(0, 19), 865, 1051),
      coluna("", g.caracteristicas.slice(19), 1152, 1050)
    ];
    const xNivel = [224, 751, 968, 1253];
    context.niveis = g.complementosPorNivel.map((n, i) => ({ ...n, x: xNivel[i] }));

    return context;
  }

  /** @override */
  async _preparePartContext(partId, context) {
    context = await super._preparePartContext(partId, context);
    if (partId === "extras") {
      context.enrichedNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
        this.actor.system.notes,
        { secrets: this.document.isOwner, rollData: this.actor.getRollData(), relativeTo: this.actor }
      );
    }
    return context;
  }
}
