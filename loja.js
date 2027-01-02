/* Carrinho da loja. Fica só no navegador da pessoa. O preço que vale é sempre o
   do servidor: aqui guardamos a peça, a cor, a quantidade e a personalização.   */
window.Loja = (function () {
  "use strict";
  var CHAVE = "oomm_carrinho", MAX_ITENS = 20, MAX_QTD = 50;
  var CORES_PADRAO = ["branco", "azul", "preto", "vermelho"];

  function ler() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE) || "[]");
      return Array.isArray(v) ? v.filter(function (x) { return x && x.peca > 0 && x.qtd > 0; }) : [];
    } catch (e) { return []; }
  }
  function gravar(l) {
    try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch (e) { return false; }
  }
  function limitar(n) { return Math.max(1, Math.min(MAX_QTD, Math.floor(Number(n)) || 1)); }

  return {
    itens: ler,
    gravar: gravar,
    limpar: function () { gravar([]); },
    limitar: limitar,
    adicionar: function (peca, qtd, cor, obs) {
      var l = ler(), igual = l.find(function (x) { return x.peca === peca && x.cor === cor && x.obs === obs; });
      if (igual) igual.qtd = limitar(igual.qtd + limitar(qtd));
      else {
        if (l.length >= MAX_ITENS) return "O carrinho já tem " + MAX_ITENS + " itens diferentes.";
        l.push({ peca: peca, qtd: limitar(qtd), cor: cor, obs: obs });
      }
      return gravar(l) ? "" : "Seu navegador não deixou guardar o carrinho.";
    },
    // p é a peça como vem do catálogo; config é a configuração publicada
    aberta: function (config) { return !!(config && config.loja && typeof config.loja.frete === "number"); },
    aVenda: function (p) { return !!(p && p.v && p.pr > 0 && !p.o); },
    cores: function (p) {
      var l = Number(p.qc) > 1 && p.cb && p.cb.length ? p.cb : p.co;
      return l && l.length ? l : CORES_PADRAO;
    },
    nomeCor: function (c) { return String(c).replace(/-/g, " ").replace(/\+/g, " + "); },
    nome: function (p) { return (p.n && p.n.trim()) || "Peça OOMM-" + String(p.i).padStart(3, "0"); },
    foto: function (p) { return p.r ? "/fotos/t/p" + p.i + ".jpg" : "/img/catalogo/t/p" + String(p.i).padStart(2, "0") + ".jpg"; },
    moeda: function (v) { return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); },
    esc: function (t) {
      return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
  };
})();
