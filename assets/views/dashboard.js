// Dashboard de pontos extras: resumo geral, por mês e por ponto extra.
import { listar } from '../api.js?v=20261209a';
import * as ui from '../ui.js?v=20261209a';
import { statusDoPontoExtra } from './pontos_extras.js?v=20261209a';

const mesDe = (data) => {
  if (!data) return 'Sem data';
  const [ano, mes] = String(data).slice(0, 10).split('-');
  const nomes = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nome = nomes[Number(mes) - 1] || mes;
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${ano}`;
};

export async function render(raiz, ctx) {
  ctx.setTitulo('Dashboard');

  const [pontosExtras, itens] = await Promise.all([
    listar('pontos_extras', { ordem: 'data_inicial', asc: false }),
    listar('pontos_extras_itens', { select: 'id, ponto_extra_id, estoques' }),
  ]);

  const itensPorPontoExtra = new Map();
  for (const i of itens) {
    const atual = itensPorPontoExtra.get(i.ponto_extra_id) || { itens: 0, estoque: 0 };
    atual.itens += 1;
    for (const v of Object.values(i.estoques || {})) {
      atual.estoque += Number(v) || 0;
    }
    itensPorPontoExtra.set(i.ponto_extra_id, atual);
  }

  let finalizados = 0;
  let emAndamento = 0;
  const porMes = new Map();

  for (const e of pontosExtras) {
    const st = statusDoPontoExtra(e);
    if (st.texto === 'Finalizado') finalizados += 1;
    else emAndamento += 1;

    const chave = mesDe(e.data_inicial);
    const dados = itensPorPontoExtra.get(e.id) || { itens: 0, estoque: 0 };
    const atual = porMes.get(chave) || { pontosExtras: 0, itens: 0, estoque: 0 };
    atual.pontosExtras += 1;
    atual.itens += dados.itens;
    atual.estoque += dados.estoque;
    porMes.set(chave, atual);
  }

  const totalItens = itens.length;
  const totalEstoque = [...itensPorPontoExtra.values()]
    .reduce((s, d) => s + d.estoque, 0);

  const linhasMes = [...porMes.entries()].map(([mes, d]) => `<tr>
    <td>${ui.esc(mes)}</td>
    <td class="num">${ui.num(d.pontosExtras, 0)}</td>
    <td class="num">${ui.num(d.itens, 0)}</td>
    <td class="num">${ui.num(d.estoque, 0)}</td>
  </tr>`).join('');

  const linhasPontoExtra = pontosExtras.map((e) => {
    const st = statusDoPontoExtra(e);
    const d = itensPorPontoExtra.get(e.id) || { itens: 0, estoque: 0 };
    return `<tr>
      <td class="mono">${ui.esc(e.codigo)}</td>
      <td>${ui.esc(e.nome)}</td>
      <td>${e.data_inicial ? ui.dataBR(e.data_inicial) : '—'}</td>
      <td>${e.data_final ? ui.dataBR(e.data_final) : '—'}</td>
      <td>${ui.badge(st.texto, st.cor)}</td>
      <td class="num">${ui.num(d.itens, 0)}</td>
      <td class="num">${ui.num(d.estoque, 0)}</td>
      <td class="acoes"><a class="botao-pequeno" href="#/ponto-extra/${encodeURIComponent(e.id)}">Abrir</a></td>
    </tr>`;
  }).join('');

  raiz.innerHTML = `
    <div class="kpis">
      <div class="kpi">
        <div class="rotulo">Pontos Extras</div>
        <div class="valor">${ui.num(pontosExtras.length, 0)}</div>
        <div class="detalhe">${finalizados} finalizado(s) · ${emAndamento} em andamento</div>
      </div>
      <div class="kpi">
        <div class="rotulo">Itens nos pontos extras</div>
        <div class="valor">${ui.num(totalItens, 0)}</div>
        <div class="detalhe">produtos vinculados</div>
      </div>
      <div class="kpi">
        <div class="rotulo">Estoque total</div>
        <div class="valor">${ui.num(totalEstoque, 0)}</div>
        <div class="detalhe">soma das lojas</div>
      </div>
      <div class="kpi">
        <div class="rotulo">Em andamento</div>
        <div class="valor">${ui.num(emAndamento, 0)}</div>
        <div class="detalhe">ainda dentro do período</div>
      </div>
    </div>

    <div class="cartao">
      <h2>Resumo por mês</h2>
      ${porMes.size ? `<div class="tabela-rolagem"><table>
        <thead><tr><th>Mês</th><th class="num">Pontos Extras</th>
          <th class="num">Itens</th><th class="num">Estoque</th></tr></thead>
        <tbody>${linhasMes}</tbody>
      </table></div>` : ui.vazio('Nenhum ponto extra cadastrado.')}
    </div>

    <div class="cartao">
      <h2>Resumo por ponto extra</h2>
      ${pontosExtras.length ? `<div class="tabela-rolagem"><table>
        <thead><tr><th>Código</th><th>Nome</th><th>Início</th><th>Fim</th>
          <th>Status</th><th class="num">Itens</th><th class="num">Estoque</th>
          <th></th></tr></thead>
        <tbody>${linhasPontoExtra}</tbody>
      </table></div>` : ui.vazio('Nenhum ponto extra cadastrado.')}
    </div>`;
}
