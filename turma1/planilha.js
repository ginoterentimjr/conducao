'use strict';
/* Leitura e escrita de .xlsx sem servidor: a planilha nunca sai do navegador. */
const Planilha = (() => {
  const xe = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  const idx = ref => { let n = 0; for (const c of ref.replace(/\d/g, '')) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
  const doc = t => new DOMParser().parseFromString(t, 'application/xml');
  const els = (n, t) => [...n.getElementsByTagNameNS('*', t)];
  async function ler(buf) {
    const z = await JSZip.loadAsync(buf); const txt = async p => z.file(p) ? z.file(p).async('string') : '';
    const wb = doc(await txt('xl/workbook.xml')); const rels = {}; els(doc(await txt('xl/_rels/workbook.xml.rels')), 'Relationship').forEach(r => { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const ss = (await txt('xl/sharedStrings.xml')); const strs = ss ? els(doc(ss), 'si').map(si => els(si, 't').map(t => t.textContent).join('')) : [];
    const st = await txt('xl/styles.xml'); let cor = [];
    if (st) { const d = doc(st); const fills = els(d, 'fill').map(f => { const g = els(f, 'fgColor')[0], p = els(f, 'patternFill')[0]; if (!g || !p || p.getAttribute('patternType') !== 'solid') return ''; if (/FFFF00$/i.test(g.getAttribute('rgb') || '')) return 'amarelo'; if (g.getAttribute('theme') === '9' || /^(FF)?(FF0000|C00000|EE0000)$/i.test(g.getAttribute('rgb') || '')) return 'vermelho'; return ''; }); const xfs = els(d, 'cellXfs')[0]; cor = xfs ? els(xfs, 'xf').map(x => fills[+x.getAttribute('fillId')] || '') : []; }
    const abas = [];
    for (const s of els(wb, 'sheet')) {
      const alvo = rels[s.getAttribute('r:id')] || ''; const d = doc(await txt(alvo.startsWith('/') ? alvo.slice(1) : 'xl/' + alvo));
      const linhas = els(d, 'row').map(r => { const l = []; for (const c of els(r, 'c')) { const t = c.getAttribute('t'), v = els(c, 'v')[0]; let x = null; if (t === 's') x = strs[+v?.textContent] ?? null; else if (t === 'inlineStr') x = els(c, 't').map(k => k.textContent).join(''); else if (v) x = t === 'str' ? v.textContent : Number(v.textContent); l[idx(c.getAttribute('r'))] = { v: x, cor: cor[+c.getAttribute('s')] || '' }; } return l; });
      abas.push({ nome: s.getAttribute('name'), linhas });
    }
    return abas;
  }
  /* abas: [{nome, larguras, linhas: [[valor | {v, c}]]}], c = índice do estilo */
  const FILLS = ['1B1512', 'B04A1C', '7A4E6D', 'A87A1E', '2F6B6F', '4E6E8E', 'F6F2EC'];
  async function gravar(abas) {
    const z = new JSZip(); const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', rn = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    z.file('[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + abas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>');
    z.file('_rels/.rels', H + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rn}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    z.file('xl/workbook.xml', H + `<workbook xmlns="${ns}" xmlns:r="${rn}"><sheets>${abas.map((a, i) => `<sheet name="${xe(a.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', H + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rn}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rIdS" Type="${rn}/styles" Target="styles.xml"/></Relationships>`);
    const fonte = (c, b) => `<font>${b ? '<b/>' : ''}<sz val="11"/><color rgb="FF${c}"/><name val="Poppins"/></font>`, bd = '<left/><right/><top/><bottom style="thin"><color rgb="FFE2D9CD"/></bottom><diagonal/>';
    z.file('xl/styles.xml', H + `<styleSheet xmlns="${ns}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><fonts count="3">${fonte('2A211C')}${fonte('FFFFFF', 1)}${fonte('2A211C', 1)}</fonts><fills count="${FILLS.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${FILLS.map(f => `<fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/></patternFill></fill>`).join('')}</fills><borders count="2"><border/><border>${bd}</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8"><xf fontId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>${[2, 3, 4, 5, 6, 7].map(f => `<xf numFmtId="164" fontId="1" fillId="${f}" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="${f === 2 ? 'left' : 'center'}" vertical="center" wrapText="1"/></xf>`).join('')}<xf numFmtId="164" fontId="0" borderId="1" applyNumberFormat="1" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf></cellXfs></styleSheet>`);
    abas.forEach((a, i) => {
      const L = a.linhas.map((l, r) => `<row r="${r + 1}">${l.map((x, c) => { const o = x !== null && typeof x === 'object' ? x : { v: x }; const s = o.c ?? (r === 0 ? 1 : typeof o.v === 'number' ? 7 : 0); const ref = col(c) + (r + 1); return o.v === null || o.v === undefined || o.v === '' ? `<c r="${ref}" s="${s}"/>` : typeof o.v === 'number' ? `<c r="${ref}" s="${s}"><v>${o.v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`; }).join('')}</row>`).join('');
      z.file(`xl/worksheets/sheet${i + 1}.xml`, H + `<worksheet xmlns="${ns}"><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ${a.fixa ? `xSplit="${a.fixa}" topLeftCell="${col(a.fixa)}2" activePane="bottomRight"` : 'topLeftCell="A2" activePane="bottomLeft"'} ySplit="1" state="frozen"/></sheetView></sheetViews><cols>${a.larguras.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${L}</sheetData><autoFilter ref="A1:${col(a.larguras.length - 1)}${a.linhas.length}"/></worksheet>`);
    });
    return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  return { ler, gravar };
})();
