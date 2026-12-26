'use strict';
/* Painel acadêmico da Turma 1 · Gino Terentim.
   Código público. Nomes e notas ficam só no repositório privado de dados (mba-turma1/notas.json),
   lidos e gravados pela API do GitHub com o token guardado neste navegador (o mesmo da página de condução). */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const f1 = v => v === null || v === undefined ? '·' : v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const ARQ = 'mba-turma1/notas.json', CFGK = 'conducao.cfg.v1';
const SIT = {
  refazer: { r: 'A refazer', l: 'Precisa refazer a disciplina', c: 'var(--refazer)', x: 2, ic: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5' },
  decidir: { r: 'Decisão pendente', l: 'Depende de decisão da coordenação', c: 'var(--decidir)', x: 3, ic: 'M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z' },
  correcao: { r: 'Em correção', l: 'Recuperação entregue, em correção', c: 'var(--correcao)', x: 4, ic: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' },
  recuperacao: { r: 'Em recuperação', l: 'Com direito à recuperação', c: 'var(--recuperacao)', x: 5, ic: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18' },
  conferir: { r: 'A conferir', l: 'Nota abaixo de 7 sem marcação', c: 'var(--conferir)', x: 6, ic: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M21 21l-5-5' },
  especial: { r: 'Caso especial', l: 'Percurso definido pela coordenação', c: 'var(--especial)', x: 6, ic: 'M6 3v18M6 5h11l-3 4 3 4H6' },
  ok: { r: 'Sem pendência', l: 'Sem pendência', c: 'var(--ok)', ic: 'M5 12l5 5L20 7' },
};
const ORD = ['refazer', 'decidir', 'correcao', 'recuperacao', 'conferir', 'especial'];
const MOT = { insuficiente: 'Fez a recuperação e não alcançou 7', nao_entregue: 'Não entregou a recuperação', direta: 'Reprovação direta', ingresso: 'Ingressou depois do início', transferido: 'Transferido para a Turma 2', sem_certificado: 'Cursa sem o certificado' };
let D = null, SHA = null, F = { q: '', mod: '', sit: '', disc: '', mot: '', faixa: '', ord: 'nome' }, porDisc = false, imp = null;
const cfg = () => { try { return JSON.parse(localStorage.getItem(CFGK)) || {}; } catch (e) { return {}; } };
const repo = () => cfg().repo || 'ginoterentimjr/conducao-dados';
function aviso(t, erro) { const a = $('#aviso'); a.textContent = t; a.className = 'aviso' + (erro ? ' erro' : ''); a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { a.hidden = true; }, erro ? 9000 : 4000); }

/* dados */
const url = () => `https://api.github.com/repos/${repo()}/contents/${ARQ}`;
const hdr = () => ({ Authorization: `Bearer ${cfg().token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
const b64d = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
const b64e = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(r); };
function erroGH(s) { return new Error({ 401: 'O acesso guardado neste navegador expirou. Atualize o token em Conexões.', 403: 'O acesso não permite esta ação no repositório de dados.', 404: 'Os dados da Turma 1 não foram encontrados com o acesso deste navegador.', 409: 'Os dados mudaram em outro lugar. Recarregue a página e repita a alteração.' }[s] || `O GitHub respondeu ${s}.`); }
async function carregar() { const r = await fetch(url(), { headers: hdr(), cache: 'no-store' }); if (!r.ok) throw erroGH(r.status); const j = await r.json(); D = JSON.parse(b64d(j.content)); SHA = j.sha; }
async function gravar(novo, msg) {
  novo.atualizado = new Date().toISOString(); novo.historico = [{ data: novo.atualizado, origem: msg }, ...(novo.historico || [])].slice(0, 200);
  const r = await fetch(url(), { method: 'PUT', headers: { ...hdr(), 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Turma 1: atualização pelo painel', content: b64e(JSON.stringify(novo, null, 1)), sha: SHA }) });
  if (!r.ok) throw erroGH(r.status); SHA = (await r.json()).content.sha; D = novo;
}
const media = a => { const v = a.notas.filter(x => x !== null && x !== undefined); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0; };
const pends = a => Object.entries(a.pend).map(([d, p]) => ({ d: +d, nota: a.notas[d - 1], ...p })).sort((x, y) => x.d - y.d);
const princ = a => ORD.find(s => pends(a).some(p => p.sit === s)) || 'ok';
const disc = n => D.disciplinas[n - 1];
const inis = n => { const p = n.split(' ').filter(x => x.length > 2); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const FAIXAS = [['abaixo de 7', 0, 7], ['7,0 a 7,9', 7, 8], ['8,0 a 8,9', 8, 9], ['9,0 a 9,4', 9, 9.5], ['9,5 a 10', 9.5, 11]];
const bate = p => (!F.sit || F.sit === 'pend' || p.sit === F.sit) && (!F.disc || p.d === +F.disc) && (!F.mot || p.motivo === F.mot);
function filtra(so) {
  const l = D.alunos.filter(a => {
    if (F.q && !norm(a.nome + ' ' + a.email).includes(norm(F.q))) return false;
    if (F.mod && a.modalidade !== F.mod) return false;
    if (F.faixa !== '') { const [, x, y] = FAIXAS[F.faixa], m = Math.round(media(a) * 10) / 10; if (m < x || m >= y) return false; }
    const s = so || F.sit;
    if (s === 'ok') return !pends(a).length;
    if (s || F.disc || F.mot) return pends(a).some(p => bate(p) && (!so || p.sit === so));
    return true;
  });
  const k = { nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'), menor: (a, b) => media(a) - media(b), maior: (a, b) => media(b) - media(a), pend: (a, b) => pends(b).length - pends(a).length || a.nome.localeCompare(b.nome, 'pt-BR') }[F.ord];
  return l.sort(k);
}
const quando = iso => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dia = iso => iso.split('-').reverse().join('/');

/* componentes */
const leg = l => `<div class="leg">${l.map(s => `<span style="--c:${SIT[s].c}"><i></i>${SIT[s].r}</span>`).join('')}</div>`;
const fita = a => `<div class="fita" role="img" aria-label="Notas de M1 a M${a.notas.length}">${a.notas.map((n, i) => `<i style="height:${(n || 0) * 10}%;--c:${a.pend[i + 1] ? SIT[a.pend[i + 1].sit].c : '#CDBFAE'}" data-dica="M${i + 1} · ${esc(disc(i + 1).nome)}: ${f1(n)}"></i>`).join('')}</div>`;
function cartao(a) { const s = princ(a); return `<button class="card" data-aluno="${a.id}" style="--c:${SIT[s].c}"><div class="quem"><span class="ini">${inis(a.nome)}</span><span><h3>${esc(a.nome)}</h3><small>${a.modalidade}</small></span><span><span class="media">${f1(media(a))}</span><br><small>média</small></span></div>${fita(a)}<div class="chips">${pends(a).map(p => `<span class="chip" style="--c:${SIT[p.sit].c}">${esc(disc(p.d).nome)} <b>${f1(p.nota)}</b></span>`).join('') || `<span class="chip cl" style="--c:var(--ok)">Sem pendência</span>`}</div></button>`; }
const faixaTopo = (img, sob, h, p) => `<section class="faixa" style="--img:url(img/${img}.jpg)"><div><p class="sobr">${sob}</p><h1>${h}</h1><p>${p}</p></div></section>`;
const op = (v, t, s) => `<option value="${esc(v)}"${String(s) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
function filtros(q, extra = '') {
  const c = { busca: `<label class="busca">Aluno<input type="search" data-f="q" value="${esc(F.q)}" placeholder="Nome ou e-mail"></label>`, mod: `<label>Modalidade<select data-f="mod">${op('', 'Todas', F.mod)}${[...new Set(D.alunos.map(a => a.modalidade))].sort().map(m => op(m, m, F.mod)).join('')}</select></label>`, sit: `<label>Situação<select data-f="sit">${op('', 'Todas', F.sit)}${op('pend', 'Com qualquer pendência', F.sit)}${[...ORD, 'ok'].map(s => op(s, SIT[s].r, F.sit)).join('')}</select></label>`, disc: `<label>Disciplina com pendência<select data-f="disc">${op('', 'Todas', F.disc)}${D.disciplinas.map(d => op(d.n, `M${d.n} · ${d.nome}`, F.disc)).join('')}</select></label>`, mot: `<label>Motivo<select data-f="mot">${op('', 'Todos', F.mot)}${Object.entries(MOT).map(([k, v]) => op(k, v, F.mot)).join('')}</select></label>`, faixa: `<label>Média geral<select data-f="faixa">${op('', 'Todas', F.faixa)}${FAIXAS.map((x, i) => op(i, x[0], F.faixa)).join('')}</select></label>`, ord: `<label>Ordem<select data-f="ord">${op('nome', 'Nome', F.ord)}${op('pend', 'Mais pendências', F.ord)}${op('menor', 'Menor média', F.ord)}${op('maior', 'Maior média', F.ord)}</select></label>` };
  return `<div class="filtros">${q.map(k => c[k]).join('')}${extra}<button class="limpar" data-limpar>Limpar filtros</button><span class="cont" id="cont" aria-live="polite"></span></div>`;
}

/* telas */
const T = {
  geral() {
    const A = D.alunos, com = s => A.filter(a => pends(a).some(p => p.sit === s)).length, nd = s => A.reduce((t, a) => t + pends(a).filter(p => p.sit === s).length, 0), n = A.filter(a => !pends(a).length).length;
    const kpi = (v, t, s, h, c, i, x = '') => `<a class="kpi ${x}" href="${h}" style="--c:${c}"><b>${v}</b><strong>${t}</strong><small>${s}</small><i>${ico(i)}</i></a>`;
    const maxD = Math.max(...D.disciplinas.map(d => A.filter(a => a.pend[d.n]).length), 1);
    const cont = [...ORD, 'ok'].map(s => [s, A.filter(a => princ(a) === s).length]).filter(x => x[1]);
    let ang = 0; const C = 2 * Math.PI * 70;
    const arcos = cont.map(([s, v]) => { const L = v / A.length * C, o = `<circle r="70" cx="100" cy="100" fill="none" stroke="${SIT[s].c}" stroke-width="30" stroke-dasharray="${Math.max(L - 2.5, 1)} ${C}" stroke-dashoffset="${-ang}" transform="rotate(-90 100 100)" data-dica="${SIT[s].r}: ${pl(v, 'aluno', 'alunos')}"/>`; ang += L; return o; }).join('');
    const hs = FAIXAS.map(([, x, y]) => A.filter(a => { const m = Math.round(media(a) * 10) / 10; return m >= x && m < y; }).length), mh = Math.max(...hs);
    const mt = Object.keys(MOT).map(k => [k, A.reduce((t, a) => t + pends(a).filter(p => p.sit === 'refazer' && p.motivo === k).length, 0)]), mm = Math.max(...mt.map(x => x[1]), 1);
    const rec = A.reduce((t, a) => t + Object.keys(a.rec || {}).length, 0);
    return `<section class="capa"><div><img class="mba" src="img/logo-mba.png" alt="Gino Terentim, MBA Gestão Estratégica de Valor"><p class="sobr">${esc(D.curso)} · ${esc(D.turma)}</p><h1>Situação acadêmica <em>de toda a turma</em></h1><p>Notas de ${D.disciplinas.length} disciplinas, resultado das recuperações e quem precisa refazer cada disciplina. Notas de ${dia(D.baseNotas)}, atualizado em ${quando(D.atualizado)}.</p><div class="kpis">
    ${kpi(A.length, 'alunos com notas', `${D.disciplinas.length} disciplinas lançadas`, '#/alunos', '#6D625B', 'M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8')}
    ${kpi(n, 'sem pendência', `${Math.round(n / A.length * 100)}% da turma`, '#/alunos?sit=ok', SIT.ok.c, SIT.ok.ic)}
    ${kpi(com('refazer'), 'precisam refazer', pl(nd('refazer'), 'disciplina no total', 'disciplinas no total'), '#/refazer', '#1B1512', SIT.refazer.ic, 'forte')}
    ${kpi(com('correcao'), 'aguardam correção', pl(nd('correcao'), 'entrega de recuperação', 'entregas de recuperação'), '#/alunos?sit=correcao', SIT.correcao.c, SIT.correcao.ic)}
    ${kpi(com('recuperacao'), 'em recuperação', pl(nd('recuperacao'), 'disciplina sem entrega', 'disciplinas sem entrega'), '#/alunos?sit=recuperacao', SIT.recuperacao.c, SIT.recuperacao.ic)}
    ${kpi(nd('decidir') + nd('conferir'), 'notas a definir', `${nd('decidir')} dependem de decisão e ${nd('conferir')} de conferência`, '#/atualizar', SIT.conferir.c, SIT.conferir.ic)}
    </div></div></section><div class="miolo"><div class="grade">
    <div class="col"><section class="bloco"><h2>Pendências <em>por disciplina</em></h2><p class="sub">Quantidade de alunos em cada situação. Clique em uma disciplina para ver os nomes.</p>${leg(ORD)}<div class="barras">${D.disciplinas.map(d => { const t = A.filter(a => a.pend[d.n]).length; return `<button class="lin" data-disc="${d.n}"><span>M${d.n} · ${esc(d.nome)}</span><span class="tri">${t ? ORD.map(s => { const v = A.filter(a => a.pend[d.n]?.sit === s).length; return v ? `<i style="width:${v / maxD * 100}%;--c:${SIT[s].c}" data-dica="${SIT[s].r}: ${v}"></i>` : ''; }).join('') : '<span class="zero">sem pendência</span>'}</span><b>${t || ''}</b></button>`; }).join('')}</div></section><section class="bloco"><h2>Média geral <em>dos alunos</em></h2><p class="sub">Média simples das ${D.disciplinas.length} notas, em quantidade de alunos.</p><div class="hist">${hs.map((v, i) => `<button data-ir="#/alunos?faixa=${i}" aria-label="Média ${FAIXAS[i][0]}: ${v} alunos">${v}<i style="height:${v / mh * 82}%;--c:${i ? '#C98A5E' : 'var(--refazer)'}"></i></button>`).join('')}</div><div class="eixo">${FAIXAS.map(x => `<span>${x[0]}</span>`).join('')}</div></section></div>
    <div class="col"><section class="bloco"><h2>Situação <em>principal</em></h2><p class="sub">Cada aluno conta uma vez, pela pendência de maior peso.</p><div class="rosca"><svg viewBox="0 0 200 200" role="img" aria-label="Alunos por situação principal">${arcos}<text x="100" y="104" text-anchor="middle" font-size="38" font-weight="700" fill="#2A211C">${A.length}</text><text x="100" y="124" text-anchor="middle" font-size="13" fill="#6D625B">alunos</text></svg><div class="itens">${cont.map(([s, v]) => `<button class="item" data-ir="#/alunos?sit=${s}" style="--c:${SIT[s].c}"><i></i>${SIT[s].r}<b>${v}</b></button>`).join('')}</div></div></section>
    <section class="bloco"><h2>Por que <em>refazer</em></h2><p class="sub">Motivo das ${nd('refazer')} disciplinas a refazer.</p><div class="barras">${mt.filter(x => x[1]).map(([k, v]) => `<button class="lin" data-ir="#/refazer?mot=${k}"><span>${MOT[k]}</span><span class="tri"><i style="width:${v / mm * 100}%;--c:var(--refazer)"></i></span><b>${v}</b></button>`).join('')}</div></section>
    <section class="bloco"><h2>Situação <em>por modalidade</em></h2><p class="sub">Alunos de cada modalidade, pela situação principal.</p><div class="barras">${[...new Set(A.map(a => a.modalidade))].sort().map(m => { const l = A.filter(a => a.modalidade === m); return `<button class="lin alta" data-ir="#/alunos?mod=${encodeURIComponent(m)}"><span>${esc(m)}<br><small>${l.filter(a => pends(a).length).length} com pendência</small></span><span class="tri">${[...ORD, 'ok'].map(s => { const v = l.filter(a => princ(a) === s).length; return v ? `<i style="width:${v / l.length * 100}%;--c:${SIT[s].c}" data-dica="${m}, ${SIT[s].r}: ${v}"></i>` : ''; }).join('')}</span><b>${l.length}</b></button>`; }).join('')}</div></section></div></div>
    <section class="bloco" style="margin-top:22px"><h2>A recuperação <em>em números</em></h2><p class="sub">${rec} disciplinas foram recuperadas com aprovação nos três primeiros lotes.</p><div class="chips">${A.flatMap(a => Object.entries(a.rec || {}).map(([d, r]) => [a, +d, r])).sort((x, y) => (x[2].lote || 9) - (y[2].lote || 9)).map(([a, d, r]) => `<button class="chip cl" style="--c:var(--ok);background:none" data-aluno="${a.id}">${esc(a.nome.split(' ')[0] + ' ' + a.nome.split(' ').pop())} · ${esc(disc(d).nome)} <b>${r.antes !== null && r.antes !== undefined ? f1(r.antes) + ' → ' : ''}${f1(a.notas[d - 1])}</b></button>`).join('')}</div></section>${rodape()}</div>`;
  },
  refazer() { return faixaTopo('refazer', 'Disciplinas a refazer', 'Quem precisa <em>refazer</em>', 'Alunos que não passaram na recuperação, não a entregaram ou foram reprovados diretamente. A disciplina é refeita ao término do MBA, previsto para outubro de 2027, em até 90 dias e mediante taxa a definir.') + `<div class="miolo">${filtros(['busca', 'mod', 'disc', 'mot'], `<div class="seg" role="group" aria-label="Agrupar"><button data-ag="0" aria-pressed="${!porDisc}">Por aluno</button><button data-ag="1" aria-pressed="${porDisc}">Por disciplina</button></div>`)}<div id="lista"></div>${rodape()}</div>`; },
  alunos() { return faixaTopo('alunos', 'Alunos', 'Cada aluno, <em>nota a nota</em>', 'As barras mostram as notas de todas as disciplinas; as coloridas são as que têm pendência. Clique em um cartão para abrir a ficha.') + `<div class="miolo">${filtros(['busca', 'mod', 'sit', 'disc', 'faixa', 'ord'])}${leg(ORD)}<div id="lista"></div>${rodape()}</div>`; },
  disciplinas() { return faixaTopo('disciplinas', 'Disciplinas', 'Desempenho <em>por disciplina</em>', 'Média da turma, menor nota e alunos com pendência em cada disciplina, na ordem do curso.') + `<div class="miolo">${leg([...ORD, 'ok'])}<div class="cards">${D.disciplinas.map(d => { const v = D.alunos.map(a => a.notas[d.n - 1]).filter(x => x !== null && x !== undefined), t = D.alunos.filter(a => a.pend[d.n]).length; return `<button class="card dc" data-disc="${d.n}"><span class="num">M${d.n}</span><h3>${esc(d.nome)}</h3><div class="linha"><span><span class="media">${f1(v.reduce((s, x) => s + x, 0) / v.length)}</span> média</span><span>menor nota <b>${f1(Math.min(...v))}</b></span></div><div class="mini">${[...ORD, 'ok'].map(s => { const q = D.alunos.filter(a => (a.pend[d.n]?.sit || 'ok') === s).length; return q ? `<i style="flex:${q};--c:${SIT[s].c}" data-dica="${s === 'ok' ? 'Aprovados' : SIT[s].r}: ${q}"></i>` : ''; }).join('')}</div><span>${t ? pl(t, 'aluno com pendência', 'alunos com pendência') : 'Toda a turma aprovada'}</span></button>`; }).join('')}</div>${rodape()}</div>`; },
  matriz() { return faixaTopo('matriz', 'Matriz de notas', 'Todas as notas <em>em uma só tela</em>', 'Uma linha por aluno, uma coluna por disciplina. A cor indica a situação de cada nota abaixo de 7. Clique em uma linha para abrir a ficha.') + `<div class="miolo">${filtros(['busca', 'mod', 'sit', 'disc', 'faixa', 'ord'])}${leg(ORD)}<div id="lista"></div>${rodape()}</div>`; },
  atualizar() {
    const cj = s => D.alunos.flatMap(a => pends(a).filter(p => p.sit === s).map(p => [a, p])), tb = l => `<table class="simples"><thead><tr><th>Aluno</th><th>Disciplina</th><th>Nota</th><th>O que falta</th></tr></thead><tbody>${l.map(([a, p]) => `<tr><td><button class="lapis" data-aluno="${a.id}">${esc(a.nome)}</button></td><td>${esc(disc(p.d).nome)}</td><td>${f1(p.nota)}</td><td>${esc(p.detalhe)}</td></tr>`).join('')}</tbody></table>`;
    const obs = D.alunos.filter(a => a.obs);
    return faixaTopo('atualizar', 'Atualizar', 'Manter o painel <em>em dia</em>', 'Traga a planilha de notas exportada da Pionira ou corrija uma nota diretamente na ficha do aluno. As alterações ficam registradas no histórico.') + `<div class="miolo"><div class="grade"><div class="col">
    <section class="bloco"><h2>Trazer a planilha <em>de notas</em></h2><p class="sub">Aceita o relatório de notas em Excel, com as colunas “M1 … Nota”, “M2 … Nota”. O painel mostra tudo o que mudou antes de gravar.</p><div class="solta" id="solta"><p style="margin:0 0 12px">Arraste o arquivo para cá ou</p><label class="btn p">Escolher arquivo<input type="file" id="arq" accept=".xlsx" hidden></label></div><div id="previa"></div></section>
    ${cj('decidir').length ? `<section class="bloco"><h2>Notas que dependem <em>de decisão</em></h2><p class="sub">Aguardam a coordenação do MBA, com o que falta definir em cada caso.</p><div style="overflow:auto">${tb(cj('decidir'))}</div></section>` : ''}
    ${cj('conferir').length ? `<section class="bloco"><h2>Notas a conferir <em>na Pionira</em></h2><p class="sub">Estão abaixo de 7, mas a planilha de origem não informa a situação.</p><div style="overflow:auto">${tb(cj('conferir'))}</div></section>` : ''}</div>
    <div class="col">${obs.length ? `<section class="bloco"><h2>Observações <em>sobre alunos</em></h2><ul class="lista">${obs.map(a => `<li><b>${esc(a.nome)}:</b> ${esc(a.obs)}</li>`).join('')}</ul></section>` : ''}
    <section class="bloco"><h2>Fora <em>desta lista</em></h2><p class="sub">Matrículas trancadas ou transferidas, sem notas neste painel.</p><ul class="lista">${(D.fora || []).map(x => `<li>${esc(x.nome)}: ${esc(x.situacao)}</li>`).join('')}</ul></section>
    <section class="bloco"><h2>Fontes</h2><ul class="lista">${D.fontes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
    <section class="bloco"><h2>Histórico</h2><ul class="lista">${D.historico.slice(0, 15).map(h => `<li>${quando(h.data)}: ${esc(h.origem)}</li>`).join('')}</ul></section></div></div>${rodape()}</div>`;
  },
};
const rodape = () => `<p class="roda"><b>MBA Gestão Estratégica de Valor</b> · Turma 1. Nota mínima para aprovação: ${f1(D.minimo)}. Média geral: média simples das disciplinas, calculada neste painel. Dados acadêmicos de uso interno, sujeitos à LGPD.</p>`;
function lista() {
  const el = $('#lista'); if (!el) return; const r = rota().v;
  if (r === 'refazer') {
    const l = filtra('refazer'), ok = p => p.sit === 'refazer' && (!F.disc || p.d === +F.disc) && (!F.mot || p.motivo === F.mot), tot = l.reduce((t, a) => t + pends(a).filter(ok).length, 0);
    $('#cont').textContent = `${pl(l.length, 'aluno', 'alunos')}, ${pl(tot, 'disciplina', 'disciplinas')}`;
    const bl = (t, p) => `<div class="pdisc" style="--c:var(--refazer)"><strong>${t}</strong><b class="n">${f1(p.nota)}</b><small>${MOT[p.motivo] || ''}</small></div>`;
    el.innerHTML = !l.length ? vazio : porDisc ? `<div class="cards solto">${D.disciplinas.map(d => [d, l.map(a => [a, pends(a).find(p => p.d === d.n && ok(p))]).filter(x => x[1])]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length).map(([d, x]) => `<button class="card" data-disc="${d.n}" style="--c:var(--refazer)"><div class="quem"><span class="ini">M${d.n}</span><span><h3>${esc(d.nome)}</h3><small>${pl(x.length, 'aluno', 'alunos')}</small></span></div>${x.map(([a, p]) => bl(esc(a.nome), p)).join('')}</button>`).join('')}</div>`
      : `<div class="cards solto">${l.sort((a, b) => pends(b).filter(ok).length - pends(a).filter(ok).length || a.nome.localeCompare(b.nome, 'pt-BR')).map(a => `<button class="card" data-aluno="${a.id}" style="--c:var(--refazer)"><div class="quem"><span class="ini">${inis(a.nome)}</span><span><h3>${esc(a.nome)}</h3><small>${a.modalidade}</small></span><span><span class="media">${pends(a).filter(ok).length}</span><br><small class="nw">a refazer</small></span></div>${pends(a).filter(ok).map(p => bl(`M${p.d} · ${esc(disc(p.d).nome)}`, p)).join('')}</button>`).join('')}</div>`;
    return;
  }
  const l = filtra(); $('#cont').textContent = `${l.length} de ${pl(D.alunos.length, 'aluno', 'alunos')}`;
  if (!l.length) { el.innerHTML = vazio; return; }
  if (r === 'alunos') el.innerHTML = `<div class="cards">${l.map(cartao).join('')}</div>`;
  else el.innerHTML = `<div class="tab"><table class="mat"><thead><tr><th>Aluno</th>${D.disciplinas.map(d => `<th scope="col">M${d.n}<br>${esc(d.nome)}</th>`).join('')}<th>Média</th></tr></thead><tbody>${l.map(a => `<tr><td><button data-aluno="${a.id}">${esc(a.nome)}</button></td>${D.disciplinas.map((d, i) => { const n = a.notas[i], p = a.pend[d.n]; return p ? `<td class="n pn" data-aluno="${a.id}" style="--c:${SIT[p.sit].c}" data-dica="${SIT[p.sit].r}. ${esc(p.detalhe)}">${f1(n)}</td>` : `<td class="n" data-aluno="${a.id}" style="background:rgba(94,125,82,${n ? Math.max(0, (n - 6.6) / 3.4 * .34).toFixed(2) : 0})">${f1(n)}</td>`; }).join('')}<td class="n"><b>${f1(media(a))}</b></td></tr>`).join('')}</tbody></table></div>`;
}
const vazio = '<p class="vazio">Nenhum aluno corresponde aos filtros. Use “Limpar filtros” para ver todos.</p>';

/* gaveta */
let volta = null;
function abrir(html) { const g = $('#gaveta'); if (g.hidden) volta = document.activeElement; const s = $('aside', g); s.innerHTML = html; g.hidden = false; document.body.style.overflow = 'hidden'; s.scrollTop = 0; s.focus(); }
function fechar() { $('#gaveta').hidden = true; document.body.style.overflow = ''; volta?.focus?.(); }
function ficha(id, ed) {
  const a = D.alunos.find(x => x.id === id), P = pends(a), s = princ(a);
  abrir(`<div class="gcab" data-ficha="${id}"><span class="ini" style="--c:${SIT[s].c}">${inis(a.nome)}</span><div><h2>${esc(a.nome)}</h2><p>${a.modalidade} · ${esc(a.email)}</p></div><button class="x" data-fechar aria-label="Fechar">✕</button></div><div class="gcorpo"><div class="trio"><div><b>${f1(media(a))}</b>média geral</div><div><b>${a.notas.filter((n, i) => n !== null && !a.pend[i + 1]).length} de ${a.notas.length}</b>disciplinas aprovadas</div><div><b>${P.length}</b>${P.length === 1 ? 'pendência' : 'pendências'}</div></div>${a.obs ? `<div class="obs">${esc(a.obs)}</div>` : ''}${fita(a)}<div style="display:grid;gap:8px">${a.notas.map((n, i) => {
    const m = i + 1, p = a.pend[m], r = a.rec?.[m], c = p ? SIT[p.sit].c : 'inherit';
    return `<div class="ln${p ? ' p' : ''}" style="--c:${c}"><div class="t"><span>M${m}</span><h3>${esc(disc(m).nome)}</h3><b>${f1(n)}</b><button class="lapis" data-ed="${m}">Editar</button></div>${p ? `<p><span class="chip">${SIT[p.sit].r}</span> ${p.motivo ? `<b>${MOT[p.motivo]}.</b> ` : ''}${esc(p.detalhe)}<small>${esc(p.fonte)}</small></p>` : r ? `<p>Aprovado na recuperação${r.lote ? `, Lote ${r.lote}` : ''}${r.antes !== null && r.antes !== undefined ? ` (nota anterior: ${f1(r.antes)})` : ''}.</p>` : a.dispensaVMO && disc(m).nome === 'VMO' ? '<p>Dispensa de VMO registrada.</p>' : ''}${ed === m ? `<form class="ed" data-form="${m}"><label>Nota<input name="nota" type="number" min="0" max="10" step="0.1" value="${n ?? ''}" required></label><label>Situação, se abaixo de 7<select name="sit">${ORD.map(k => op(k, SIT[k].r, p?.sit)).join('')}</select></label><label class="tudo">Motivo, se precisa refazer<select name="motivo">${op('', 'Não se aplica', p?.motivo || '')}${Object.entries(MOT).map(([k, v]) => op(k, v, p?.motivo)).join('')}</select></label><label class="tudo">Observação<textarea name="detalhe" rows="2">${esc(p?.detalhe || '')}</textarea></label><div class="tudo"><button class="btn p">Gravar</button> <button type="button" class="btn" data-cancela>Cancelar</button></div></form>` : ''}</div>`; }).join('')}</div></div>`);
  if (ed) $(`[data-form="${ed}"]`)?.scrollIntoView({ block: 'center' });
}
function abreDisc(n) {
  const d = disc(n), l = D.alunos.filter(a => a.pend[n]).sort((a, b) => ORD.indexOf(a.pend[n].sit) - ORD.indexOf(b.pend[n].sit) || a.nome.localeCompare(b.nome, 'pt-BR')), v = D.alunos.map(a => a.notas[n - 1]).filter(x => x !== null);
  abrir(`<div class="gcab"><span class="ini" style="--c:var(--terra)">M${n}</span><div><h2>${esc(d.nome)}</h2><p>${pl(l.length, 'aluno com pendência', 'alunos com pendência')}</p></div><button class="x" data-fechar aria-label="Fechar">✕</button></div><div class="gcorpo"><div class="trio"><div><b>${f1(v.reduce((s, x) => s + x, 0) / v.length)}</b>média da turma</div><div><b>${v.length - l.length} de ${v.length}</b>aprovados</div><div><b>${f1(Math.min(...v))}</b>menor nota</div></div>${l.length ? l.map(a => { const p = a.pend[n]; return `<div class="ln p" style="--c:${SIT[p.sit].c}"><div class="t"><span></span><h3>${esc(a.nome)}</h3><b>${f1(a.notas[n - 1])}</b><button class="lapis" data-aluno="${a.id}">Ficha</button></div><p><span class="chip">${SIT[p.sit].r}</span> ${p.motivo ? `<b>${MOT[p.motivo]}.</b> ` : ''}${esc(p.detalhe)}</p></div>`; }).join('') : '<p>Toda a turma aprovada nesta disciplina.</p>'}</div>`);
}
async function salvaNota(id, m, fd) {
  const nota = Number(fd.get('nota')); if (!(nota >= 0 && nota <= 10)) { aviso('A nota precisa estar entre 0 e 10.', 1); return; }
  const N = structuredClone(D), a = N.alunos.find(x => x.id === id), antes = a.notas[m - 1]; a.notas[m - 1] = nota;
  if (nota >= N.minimo) { if (a.pend[m]) { (a.rec ||= {})[m] = { lote: null, antes }; delete a.pend[m]; } }
  else { const sit = fd.get('sit'); a.pend[m] = { sit, motivo: sit === 'refazer' ? fd.get('motivo') || 'direta' : null, detalhe: fd.get('detalhe').trim() || 'Atualizado pelo painel.', fonte: `Painel, ${new Date().toLocaleDateString('pt-BR')}` }; if (a.rec) delete a.rec[m]; }
  try { await gravar(N, `${a.nome}, ${disc(m).nome}: ${f1(antes)} para ${f1(nota)}`); aviso('Nota gravada.'); render(1); ficha(id); } catch (e) { aviso(e.message, 1); }
}

/* importação */
function comparar(abas) {
  let hl = null, L = null, cols = {};
  for (const ab of abas) { for (let i = 0; i < Math.min(ab.linhas.length, 12); i++) { const c = {}; ab.linhas[i].forEach((x, j) => { const t = String(x?.v ?? '').replace(/\s+/g, ' ').trim(), m = t.match(/^M(\d+)\b/); if (m && /\bnota$/i.test(t)) c[+m[1]] = { j, nome: t.replace(/^M\d+\s*[-—–·]?\s*/, '').replace(/\s*[-—–·]?\s*nota$/i, '').trim() }; }); if (Object.keys(c).length) { hl = i; L = ab.linhas; cols = c; break; } } if (L) break; }
  if (!L) throw new Error('Não encontrei colunas de nota (“M1 … Nota”) nesta planilha.');
  const cab = L[hl].map(x => norm(x?.v)), jn = Math.max(cab.findIndex(x => x === 'nome' || x === 'aluno'), 0), je = cab.findIndex(x => /^e-?mail$/.test(x));
  const N = structuredClone(D), mud = [], novos = [], vistos = new Set();
  Object.keys(cols).map(Number).sort((a, b) => a - b).forEach(m => { while (N.disciplinas.length < m) { const k = N.disciplinas.length + 1; N.disciplinas.push({ n: k, nome: cols[k]?.nome || `Disciplina ${k}`, lote: null }); N.alunos.forEach(a => a.notas.push(null)); } });
  for (const l of L.slice(hl + 1)) {
    const nome = String(l[jn]?.v ?? '').trim(), mail = norm(je >= 0 ? l[je]?.v : ''); if (!nome) continue;
    const a = N.alunos.find(x => (mail && x.email === mail) || norm(x.nome) === norm(nome)); if (!a) { novos.push(nome); continue; } vistos.add(a.id);
    for (const [m0, c] of Object.entries(cols)) {
      const m = +m0, cel = l[c.j]; if (typeof cel?.v !== 'number' || !isFinite(cel.v)) continue; const v = Math.round(cel.v * 10) / 10, antes = a.notas[m - 1]; if (v < 0 || v > 10 || (antes !== null && Math.abs(v - antes) < .05)) continue;
      a.notas[m - 1] = v; let s = 'ok';
      if (v >= N.minimo) { if (a.pend[m]) { (a.rec ||= {})[m] = { lote: null, antes }; delete a.pend[m]; } }
      else { s = cel.cor === 'vermelho' ? 'refazer' : cel.cor === 'amarelo' ? 'recuperacao' : a.pend[m]?.sit || 'conferir'; a.pend[m] = { sit: s, motivo: s === 'refazer' ? a.pend[m]?.motivo || 'direta' : null, detalhe: 'Situação trazida pela planilha de notas.', fonte: `Planilha importada em ${new Date().toLocaleDateString('pt-BR')}` }; if (a.rec) delete a.rec[m]; }
      mud.push({ nome: a.nome, d: N.disciplinas[m - 1].nome, antes, v, s });
    }
  }
  return { N, mud, novos, faltam: N.alunos.filter(a => !vistos.has(a.id)).map(a => a.nome) };
}
async function importar(f) {
  const el = $('#previa'); el.innerHTML = '<p>Lendo a planilha…</p>';
  try {
    imp = { ...comparar(await Planilha.ler(await f.arrayBuffer())), arq: f.name };
    el.innerHTML = `<h2 style="margin-top:24px">${imp.mud.length ? pl(imp.mud.length, 'nota mudou', 'notas mudaram') : 'Nenhuma nota mudou'}</h2><p class="sub">${esc(f.name)}</p>${imp.mud.length ? `<div style="overflow:auto;max-height:420px"><table class="simples"><thead><tr><th>Aluno</th><th>Disciplina</th><th>Antes</th><th>Agora</th><th>Situação</th></tr></thead><tbody>${imp.mud.map(m => `<tr><td>${esc(m.nome)}</td><td>${esc(m.d)}</td><td>${f1(m.antes)}</td><td><b>${f1(m.v)}</b></td><td>${m.s === 'ok' ? 'Aprovado' : SIT[m.s].r}</td></tr>`).join('')}</tbody></table></div><p><button class="btn p" id="gravaImp">Gravar as alterações</button> <button class="btn" id="descarta">Descartar</button></p>` : ''}${imp.novos.length ? `<p class="obs">Na planilha e fora do painel (não serão incluídos): ${esc(imp.novos.join(', '))}.</p>` : ''}${imp.faltam.length ? `<p class="obs">No painel e fora da planilha (permanecem como estão): ${esc(imp.faltam.join(', '))}.</p>` : ''}`;
  } catch (e) { imp = null; el.innerHTML = `<p class="obs">${esc(e.message || 'Não foi possível ler este arquivo.')}</p>`; }
}

/* exportação */
const baixa = (b, n) => { const u = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
const nomeArq = x => `Turma1_Notas_${new Date().toLocaleDateString('sv-SE')}.${x}`;
const recorte = () => { const v = rota().v; return v === 'refazer' ? filtra('refazer') : v === 'alunos' || v === 'matriz' ? filtra() : [...D.alunos]; };
const EXP = {
  async xlsx() {
    const A = recorte(), lp = A.flatMap(a => pends(a).map(p => [a, p])), linha = ([a, p]) => [a.nome, a.modalidade, `M${p.d} · ${disc(p.d).nome}`, { v: p.nota, c: SIT[p.sit].x }, SIT[p.sit].r, p.motivo ? MOT[p.motivo] : '', p.detalhe, p.fonte], cb = ['Aluno', 'Modalidade', 'Disciplina', 'Nota', 'Situação', 'Motivo', 'Detalhe', 'Fonte'], lg = [36, 14, 32, 9, 18, 36, 60, 40];
    baixa(await Planilha.gravar([
      { nome: 'Notas', fixa: 1, larguras: [36, 32, 14, 18, 10, ...D.disciplinas.map(() => 13)], linhas: [['Aluno', 'E-mail', 'Modalidade', 'Situação', 'Média', ...D.disciplinas.map(d => `M${d.n} ${d.nome}`)], ...A.map(a => [a.nome, a.email, a.modalidade, SIT[princ(a)].r, Math.round(media(a) * 10) / 10, ...a.notas.map((n, i) => a.pend[i + 1] ? { v: n, c: SIT[a.pend[i + 1].sit].x } : n)])] },
      { nome: 'A refazer', larguras: lg, linhas: [cb, ...lp.filter(x => x[1].sit === 'refazer').map(linha)] },
      { nome: 'Todas as pendências', larguras: lg, linhas: [cb, ...lp.map(linha)] },
      { nome: 'Disciplinas', larguras: [36, 10, 12, ...ORD.map(() => 18)], linhas: [['Disciplina', 'Média', 'Menor nota', ...ORD.map(s => SIT[s].r)], ...(A.length ? D.disciplinas.map(d => { const v = A.map(a => a.notas[d.n - 1]).filter(x => x !== null); return [`M${d.n} · ${d.nome}`, v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length * 10) / 10 : null, v.length ? Math.min(...v) : null, ...ORD.map(s => String(A.filter(a => a.pend[d.n]?.sit === s).length))]; }) : [])] },
    ]), nomeArq('xlsx'));
  },
  csv() { const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`; const L = [['Aluno', 'E-mail', 'Modalidade', 'Situação', 'Média', ...D.disciplinas.map(d => `M${d.n} ${d.nome}`), 'Disciplinas a refazer'], ...recorte().map(a => [a.nome, a.email, a.modalidade, SIT[princ(a)].r, f1(media(a)), ...a.notas.map(n => n === null ? '' : f1(n)), pends(a).filter(p => p.sit === 'refazer').map(p => disc(p.d).nome).join('; ')])]; baixa(new Blob(['\ufeff' + L.map(l => l.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), nomeArq('csv')); },
  pdf() { document.body.classList.toggle('ficha', !$('#gaveta').hidden); setTimeout(() => window.print(), 60); },
  json() { baixa(new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' }), nomeArq('json')); },
};

/* navegação */
function rota() { const [p, q] = location.hash.replace(/^#\/?/, '').split('?'); return { v: T[p] ? p : 'geral', q: new URLSearchParams(q || '') }; }
function render(manter) {
  const r = rota(); if (!manter) { F = { q: '', mod: '', sit: '', disc: '', mot: '', faixa: '', ord: 'nome' }; for (const [k, v] of r.q) if (k in F) F[k] = v; }
  $$('.nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + (r.v === 'geral' ? '' : r.v)));
  $('#app').innerHTML = T[r.v](); lista(); if (!manter) scrollTo(0, 0);
}
function conecta(msg) { $('#app').innerHTML = `<div class="conecta bloco"><p class="sobr">Acesso restrito</p><h2>As notas da turma <em>são protegidas</em></h2><p>${esc(msg || 'Este navegador ainda não tem acesso aos dados. O painel usa a mesma conexão da página de condução.')}</p><p><a class="btn p" href="../#/config">Abrir Conexões</a> <button class="btn" onclick="location.reload()">Tentar de novo</button></p></div>`; $('.exp').hidden = true; }
document.addEventListener('click', async e => {
  const t = e.target, c = s => t.closest(s); let x;
  if (c('#btExp')) { const m = $('#menuExp'); m.innerHTML = `<button data-x="xlsx">Excel<span>Notas, disciplinas a refazer e pendências, com cores</span></button><button data-x="pdf">PDF<span>${$('#gaveta').hidden ? 'Esta tela, com os filtros aplicados' : 'A ficha aberta'}</span></button><button data-x="csv">CSV<span>Tabela simples para outros sistemas</span></button><button data-x="json">Cópia dos dados<span>Arquivo completo do painel</span></button>`; m.hidden = !m.hidden; c('#btExp').setAttribute('aria-expanded', !m.hidden); return; }
  $('#menuExp').hidden = true; $('#btExp').setAttribute('aria-expanded', 'false');
  if ((x = c('[data-x]'))) { try { await EXP[x.dataset.x](); } catch (er) { aviso('Não foi possível exportar: ' + er.message, 1); } return; }
  if (c('[data-fechar]')) return fechar();
  if ((x = c('[data-ed]'))) return ficha($('[data-ficha]').dataset.ficha, +x.dataset.ed);
  if (c('[data-cancela]')) return ficha($('[data-ficha]').dataset.ficha);
  if ((x = c('[data-aluno]'))) return ficha(x.dataset.aluno);
  if ((x = c('[data-disc]'))) return abreDisc(+x.dataset.disc);
  if ((x = c('[data-ir]'))) { location.hash = x.dataset.ir; return; }
  if ((x = c('[data-ag]'))) { porDisc = x.dataset.ag === '1'; $$('[data-ag]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ag === '1') === porDisc)); return lista(); }
  if (c('[data-limpar]')) { F = { q: '', mod: '', sit: '', disc: '', mot: '', faixa: '', ord: 'nome' }; return render(1); }
  if (c('#descarta')) { imp = null; $('#previa').innerHTML = ''; return; }
  if ((x = c('#gravaImp')) && imp) { x.disabled = true; try { const n = imp.mud.length; imp.N.baseNotas = new Date().toLocaleDateString('sv-SE'); await gravar(imp.N, `Planilha ${imp.arq}: ${pl(n, 'nota atualizada', 'notas atualizadas')}`); imp = null; aviso('Painel atualizado.'); location.hash = '#/'; } catch (er) { x.disabled = false; aviso(er.message, 1); } }
});
document.addEventListener('input', e => { const k = e.target.dataset?.f; if (k) { F[k] = e.target.value; lista(); } });
document.addEventListener('change', e => { if (e.target.id === 'arq' && e.target.files[0]) importar(e.target.files[0]); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); salvaNota($('[data-ficha]').dataset.ficha, +f.dataset.form, new FormData(f)); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#menuExp').hidden = true; if (!$('#gaveta').hidden) fechar(); } });
document.addEventListener('mousemove', e => { const d = $('#dica'), t = e.target.closest?.('[data-dica]'); if (!t) { d.hidden = true; return; } d.textContent = t.dataset.dica; d.hidden = false; d.style.left = Math.min(e.clientX + 14, innerWidth - d.offsetWidth - 8) + 'px'; d.style.top = Math.min(e.clientY + 16, innerHeight - d.offsetHeight - 8) + 'px'; });
['dragover', 'dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { const s = e.target.closest?.('#solta'); if (!s) return; e.preventDefault(); s.classList.toggle('sobre', ev === 'dragover'); if (ev === 'drop' && e.dataTransfer.files[0]) importar(e.dataTransfer.files[0]); }));
addEventListener('hashchange', () => { if (D) { if (!$('#gaveta').hidden) fechar(); render(); } });
addEventListener('afterprint', () => document.body.classList.remove('ficha'));
(async () => { if (!cfg().token) return conecta(); $('#app').innerHTML = '<p class="vazio">Carregando as notas da turma…</p>'; try { await carregar(); render(); } catch (e) { conecta(e.message); } })();
