/* Protótipo navegável · sistema interno. Vanilla JS, rotas por hash, dados no localStorage. */
(function () {
  'use strict';

  const KEY = 'proto-sistema-interno-v2';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignora */ }
    return clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  // ---------- utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const HOJE = S.hoje;
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const DIAS_C = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const ddmm = (s) => { const [, m, d] = s.split('-'); return `${d}/${m}`; };

  const user = () => S.usuarios.find((u) => u.id === S.usuarioAtual) || S.usuarios[0];
  const perfil = () => user().perfil;
  const pode = (sec) => window.ACESSO[perfil()].includes(sec);
  const pessoa = (id) => S.pessoas[id] || { nome: id, ini: id.slice(0, 2).toUpperCase(), papel: '' };
  const area = (id) => S.areas.find((a) => a.id === id);
  const nextId = () => Math.max(0, ...S.demandas.map((d) => d.id)) + 1;

  const STATUS = { afazer: 'A fazer', andamento: 'Em andamento', validacao: 'Validação de Richardson', feito: 'Feito' };
  const EQUIPE_IDS = ['interpretes', 'social', 'suporte', 'edicao'];

  // Cada pessoa vê só as próprias demandas (fundador e assistente veem todas)
  function demandasVisiveis() {
    const p = perfil();
    if (p === 'fundador' || p === 'assistente') return S.demandas;
    if (p === 'equipe') return S.demandas.filter((d) => EQUIPE_IDS.includes(d.resp));
    return S.demandas.filter((d) => d.resp === user().id);
  }

  function prazoTag(d) {
    if (d.status === 'feito') return '<span class="tag green">Feito</span>';
    if (d.status === 'validacao') return `<span class="tag yellow pill mono">${esc(d.janela || '12h')}</span>`;
    if (d.prazo === HOJE) return '<span class="tag red">Hoje</span>';
    if (d.prazo < HOJE) return `<span class="tag red mono">${ddmm(d.prazo)}</span>`;
    return `<span class="mono dim">${ddmm(d.prazo)}</span>`;
  }
  function statusTag(st) {
    const map = { 'Funcionando': 'green', 'Em implantação': 'blue', 'Em andamento': 'blue', 'Feito': 'green', 'Hoje': 'orange', 'A confirmar': 'yellow', 'A definir': 'gray', 'Ativo': 'green', 'Suspenso': 'red', 'Confirmado': 'green', 'Inscrição enviada': 'yellow', 'A fazer': 'gray' };
    return `<span class="tag pill ${map[st] || 'gray'}">${st === 'Funcionando' ? '● ' : ''}${esc(st)}</span>`;
  }
  const av = (id, cls = '') => { const p = pessoa(id); return `<span class="av ${cls} ${id === 'richardson' || id === 'pessoaA' ? 'on' : ''}">${esc(p.ini)}</span>`; };

  // ---------- toasts / modal ----------
  function toast(msg, type = '') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 3200);
    setTimeout(() => el.remove(), 3600);
  }
  let onModalClose = null;
  function openModal(html, opts = {}) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}">${html}</div>`;
    m.classList.add('open');
    onModalClose = opts.onClose || null;
    $$('[data-close]', m).forEach((b) => b.addEventListener('click', closeModal));
    const first = $('input, textarea, select', m);
    // no celular não abre o teclado sozinho (cobriria metade do modal)
    if (first && opts.focus !== false && !window.matchMedia('(max-width: 600px)').matches) setTimeout(() => first.focus(), 50);
    return m;
  }
  function closeModal() {
    $('#modal').classList.remove('open');
    $('#modal').innerHTML = '';
    if (onModalClose) { const f = onModalClose; onModalClose = null; f(); }
  }
  $('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modal').classList.contains('open')) closeModal(); });

  // ---------- ícones ----------
  const I = {
    visao: '<circle cx="12" cy="12" r="2"/><path d="M12 2v6M12 16v6M4.9 4.9l4.2 4.2M14.9 14.9l4.2 4.2M2 12h6M16 12h6M4.9 19.1l4.2-4.2M14.9 9.1l4.2-4.2"/>',
    inicio: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
    reunioes: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.2c3 .1 6 1.9 6 5.8"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    demandas: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    validacoes: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    eventos: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>',
    aulas: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    espaco: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    equipe: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16c.8-1.6 2.3-2.5 4-2.5s3.2.9 4 2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const ico = (k, s = 15) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

  const NAV = [
    ['visao', 'Visão geral'], ['inicio', 'Início'], ['reunioes', 'Reuniões'], ['calendario', 'Calendário'],
    ['demandas', 'Demandas'], ['validacoes', 'Validações'], ['eventos', 'Eventos e palestras'],
    ['aulas', 'Aulas e convidados'], ['espaco', 'Espaço do Richardson'], ['equipe', 'Equipe e acessos'],
  ];

  function renderNav(sec) {
    $('#nav').innerHTML = NAV.filter(([k]) => pode(k)).map(([k, t]) =>
      `<a href="#/${k}" class="${k === sec ? 'active' : ''}" title="${t}">${ico(k)}<span>${t}</span></a>`).join('');
  }

  function renderUser() {
    const u = user();
    $('#userBtn').innerHTML = `<span class="av on">${esc(u.ini)}</span><span class="ulabel">Vendo como: ${esc(u.nome.split(' ')[0])} · ${esc(S.perfis[u.perfil].rotulo)}</span><span class="dim">▾</span>`;
    $('#userMenu').innerHTML = `<div class="dd-h">Ver o sistema como…</div>` + S.usuarios.filter((x) => x.status === 'Ativo').map((x) =>
      `<button class="dd-item ${x.id === u.id ? 'sel' : ''}" data-user="${x.id}"><span class="av ${x.id === u.id ? 'on' : ''}">${esc(x.ini)}</span><span>${esc(x.nome)}<small>${esc(x.cargo)}</small></span></button>`).join('') +
      `<div class="dim" style="font-size:11px;padding:8px 8px 4px">Cada perfil vê só as áreas liberadas em Equipe e acessos.</div>`;
    $$('#userMenu [data-user]').forEach((b) => b.addEventListener('click', () => {
      S.usuarioAtual = b.dataset.user; save();
      $('#userMenu').classList.remove('open');
      toast(`Agora você está vendo o sistema como <b>${esc(user().nome)}</b>.`, 'info');
      route();
    }));
  }

  function renderNotif() {
    const n = S.notificacoes.filter((x) => !x.lida).length;
    $('#bellCount').textContent = n;
    $('#bellCount').classList.toggle('hide', n === 0);
    $('#notifMenu').innerHTML = `<div class="dd-h">Notificações <button id="readAll">Marcar todas como lidas</button></div>` +
      S.notificacoes.map((x) => `<button class="dd-item ${x.lida ? 'read' : 'unread'}" data-n="${x.id}"><span>${esc(x.t)}<small>${esc(x.s)}</small></span></button>`).join('');
    $$('#notifMenu [data-n]').forEach((b) => b.addEventListener('click', () => {
      const x = S.notificacoes.find((k) => k.id === b.dataset.n); x.lida = true; save();
      $('#notifMenu').classList.remove('open'); renderNotif(); location.hash = x.link;
    }));
    $('#readAll').addEventListener('click', (e) => { e.stopPropagation(); S.notificacoes.forEach((x) => (x.lida = true)); save(); renderNotif(); });
  }
  function notify(t, s, link) {
    S.notificacoes.unshift({ id: 'n' + Date.now(), t, s, link, lida: false }); save(); renderNotif();
  }

  // dropdowns
  $('#bellBtn').addEventListener('click', (e) => { e.stopPropagation(); $('#userMenu').classList.remove('open'); $('#notifMenu').classList.toggle('open'); });
  $('#userBtn').addEventListener('click', (e) => { e.stopPropagation(); $('#notifMenu').classList.remove('open'); $('#userMenu').classList.toggle('open'); });
  // gaveta do menu (celular e tablet retrato): overlay escuro atrás, fecha ao tocar fora ou com Esc
  function setDrawer(open) {
    $('#sidebar').classList.toggle('open', open);
    document.body.classList.toggle('drawer-open', open);
    $('#menuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown')) $$('.dropdown').forEach((d) => d.classList.remove('open'));
    if (!e.target.closest('#sidebar') && !e.target.closest('#menuBtn')) setDrawer(false);
  });
  $('#menuBtn').addEventListener('click', () => setDrawer(!$('#sidebar').classList.contains('open')));
  $('#scrim').addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#sidebar').classList.contains('open')) setDrawer(false); });

  // celular: algumas telas mudam a marcação (mapa, calendário), então redesenham ao cruzar o limite
  const MQ_SM = window.matchMedia('(max-width: 600px)');
  const isSm = () => MQ_SM.matches;
  MQ_SM.addEventListener('change', () => { if (!$('#modal').classList.contains('open')) route(); });
  $('#reset').addEventListener('click', () => {
    openModal(`<div class="modal-h"><div><span class="label">Protótipo</span><h2>Restaurar dados de exemplo?</h2></div><button class="close-x" data-close>✕</button></div>
      <p class="muted">Tudo que foi criado ou movido nesta demonstração volta ao estado inicial.</p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="doReset">Restaurar</button></div>`);
    $('#doReset').addEventListener('click', () => { localStorage.removeItem(KEY); S = clone(window.SEED); closeModal(); location.hash = '#/visao'; route(); toast('Dados de exemplo restaurados.'); });
  });

  // ---------- topo ----------
  const setTop = (html) => { $('#topbarLeft').innerHTML = html; };
  const title = (t, extra = '') => `<h1 class="page-title">${t}${extra}</h1>`;

  // ======================================================================
  // TELA 1 · VISÃO GERAL
  // ======================================================================
  const POS = {
    conteudo: [450, 112], aulas: [235, 215], convidados: [665, 215],
    suporte: [235, 420], eventos: [665, 420], curso: [345, 540], unidade: [555, 540],
  };
  let areaSel = 'aulas';

  function isoBox(cx, cy, s, h, c) {
    const k = 0.866;
    const T = [cx, cy - s * 0.5], R = [cx + s * k, cy], B = [cx, cy + s * 0.5], L = [cx - s * k, cy];
    const up = (p) => [p[0], p[1] - h];
    const pts = (a) => a.map((p) => p.join(',')).join(' ');
    return `<polygon points="${pts([L, B, up(B), up(L)])}" fill="${c[1]}"/>
      <polygon points="${pts([B, R, up(R), up(B)])}" fill="${c[2]}"/>
      <polygon points="${pts([up(T), up(R), up(B), up(L)])}" fill="${c[0]}"/>`;
  }
  function hex(cx, cy, rx, ry) {
    return [0, 60, 120, 180, 240, 300].map((a) => { const r = (a * Math.PI) / 180; return `${(cx + rx * Math.cos(r)).toFixed(1)},${(cy + ry * Math.sin(r)).toFixed(1)}`; }).join(' ');
  }
  function platform(cx, cy, rx, ry, t, impl) {
    if (impl) {
      return `<polygon points="${hex(cx, cy + t, rx, ry)}" fill="rgba(40,80,150,.25)" stroke="#3b6fc4" stroke-dasharray="4 3"/>
        <polygon class="plat" points="${hex(cx, cy, rx, ry)}" fill="rgba(45,90,170,.3)" stroke="#5aa2ff" stroke-dasharray="4 3"/>
        <g opacity=".55" stroke="#5aa2ff" stroke-dasharray="3 3" fill="none">${isoBox(cx, cy + 2, 16, 18, ['none', 'none', 'none'])}</g>`;
    }
    return `<polygon points="${hex(cx, cy + t, rx, ry)}" fill="#8a93a3"/>
      <rect x="${cx - rx}" y="${cy}" width="${rx * 2}" height="${t}" fill="#8a93a3"/>
      <polygon class="plat" points="${hex(cx, cy, rx, ry)}" fill="#e9edf3"/>`;
  }
  const WHITE = ['#f4f6f9', '#c9d0db', '#aab3c1'];

  function nodeSVG(a) {
    const [x, y] = POS[a.id];
    const ds = S.demandas.filter((d) => d.area === a.id && d.status !== 'feito').length;
    const sel = areaSel === a.id;
    const dotColor = { aulas: '#1a1f29', conteudo: '#ec5b2b', convidados: '#34d27b', suporte: '#f5b83d', eventos: '#ec5b2b' }[a.id] || '#ec5b2b';
    const label = a.implantacao ? [a.nome.toUpperCase(), 'Em implantação'] : [a.nome.toUpperCase(), `${a.equipe.length} pessoas · ${ds} demandas`];
    const k = isSm() ? 1.35 : 1; // no celular o mapa encolhe, então o texto cresce
    const fs = 9.5 * k;
    const w = (Math.max(label[0].length * 6.2, label[1].length * 5.6) + 22) * k;
    const lh = 32 * k;
    const ly = y + 42;
    return `<g class="map-node ${sel ? 'sel' : ''}" data-area="${a.id}" tabindex="0" role="button" aria-label="${esc(a.nome)}">
      <ellipse class="ring" cx="${x}" cy="${y + 6}" rx="74" ry="40" fill="rgba(236,91,43,.22)" stroke="#ec5b2b" stroke-width="1.5"/>
      ${platform(x, y, 56, 30, 10, a.implantacao)}
      ${a.implantacao ? '' : `<g>${isoBox(x - 4, y - 2, 20, 22, WHITE)}${isoBox(x + 18, y + 6, 12, 14, WHITE)}</g>
      <circle cx="${x - 22}" cy="${y + 6}" r="4" fill="${dotColor}" stroke="#fff" stroke-width="1"/>`}
      <g class="map-label"><rect x="${x - w / 2}" y="${ly}" width="${w}" height="${lh}" rx="6"/>
        <text x="${x}" y="${ly + 13 * k}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${a.implantacao ? '#7fb6ff' : '#e8ecf2'}" letter-spacing=".5">${esc(label[0])}</text>
        <text x="${x}" y="${ly + 25 * k}" text-anchor="middle" font-size="${fs}" fill="#8b96a8">${esc(label[1])}</text></g>
    </g>`;
  }

  function viewVisao() {
    const vis = demandasVisiveis();
    const abertas = S.demandas.filter((d) => d.status !== 'feito').length;
    const impl = S.areas.filter((a) => a.implantacao).length;
    setTop(`<h1 class="page-title show-sm">Visão geral</h1><div class="stat-chips"><span class="chip"><b>${S.areas.length + 1}</b> Áreas</span><span class="chip"><b>14</b> Pessoas na equipe</span><span class="chip orange"><b>${abertas}</b> Demandas abertas</span><span class="chip blue"><b>${impl}</b> Áreas em implantação</span></div>`);
    const [cx, cy] = [450, 320];
    const lines = S.areas.map((a) => { const [x, y] = POS[a.id]; return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${a.implantacao ? '#3b6fc4' : '#ec5b2b'}" stroke-opacity=".55" stroke-dasharray="4 4" stroke-width="1.2"/>`; }).join('');
    const empresaSel = areaSel === 'empresa';
    // no celular o recorte é mais fechado, para o mapa ocupar a largura toda
    const svg = `<svg viewBox="${isSm() ? '135 48 630 590' : '40 40 820 590'}" role="img" aria-label="Mapa das áreas da empresa">
      <defs><radialGradient id="glow"><stop offset="0" stop-color="#ec5b2b" stop-opacity=".45"/><stop offset="1" stop-color="#ec5b2b" stop-opacity="0"/></radialGradient></defs>
      ${lines}
      <g class="map-node ${empresaSel ? 'sel' : ''}" data-area="empresa" tabindex="0" role="button" aria-label="Empresa">
        <ellipse cx="${cx}" cy="${cy + 14}" rx="140" ry="62" fill="url(#glow)"/>
        <ellipse class="ring" cx="${cx}" cy="${cy + 10}" rx="118" ry="56" fill="none" stroke="#ec5b2b" stroke-width="1.5"/>
        ${platform(cx, cy, 96, 48, 14, false)}
        ${isoBox(cx - 24, cy - 6, 26, 36, WHITE)}${isoBox(cx + 22, cy - 2, 30, 50, WHITE)}${isoBox(cx - 56, cy + 10, 14, 14, WHITE)}
        <circle cx="${cx - 34}" cy="${cy + 26}" r="4" fill="#ec5b2b" stroke="#fff"/><text x="${cx - 34}" y="${cy + 18}" text-anchor="middle" font-size="8" font-weight="600" fill="#1a1f29">Richardson</text>
        <circle cx="${cx + 26}" cy="${cy + 30}" r="4" fill="#1a1f29" stroke="#fff"/><text x="${cx + 26}" y="${cy + 22}" text-anchor="middle" font-size="8" font-weight="600" fill="#1a1f29">Felipe</text>
        <rect x="${cx - 38}" y="${cy - 110}" width="76" height="18" rx="4" fill="#ec5b2b"/><text x="${cx}" y="${cy - 98}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" letter-spacing="1">EMPRESA</text>
        <line x1="${cx}" y1="${cy - 92}" x2="${cx}" y2="${cy - 50}" stroke="#ec5b2b" stroke-dasharray="3 3"/>
      </g>
      ${S.areas.map(nodeSVG).join('')}
    </svg>`;
    const abertasDe = (id) => S.demandas.filter((d) => d.area === id && d.status !== 'feito').length;
    const pills = [{ id: 'empresa', nome: 'Empresa', cor: '#ec5b2b', n: null }, ...S.areas.map((a) => ({ id: a.id, nome: a.nome, cor: a.implantacao ? '#5aa2ff' : '#34d27b', n: a.implantacao ? null : abertasDe(a.id) }))];
    $('#view').innerHTML = `<div class="overview">
      <div class="map-wrap">${svg}<div class="map-hint"><span class="hide-touch">Clique</span><span class="only-touch">Toque</span> numa área para ver a equipe e as demandas abertas.</div></div>
      <div class="area-pills" role="list" aria-label="Áreas">${pills.map((x) => `<button role="listitem" class="area-pill ${areaSel === x.id ? 'on' : ''}" data-pick="${x.id}"><span class="dot" style="background:${x.cor}"></span>${esc(x.nome)}${x.n !== null ? `<b>${x.n}</b>` : ''}</button>`).join('')}</div>
      <div class="card area-panel" id="areaPanel"></div></div>`;
    $$('.area-pills [data-pick]').forEach((b) => b.addEventListener('click', () => { areaSel = b.dataset.pick; viewVisao(); }));
    $('.area-pill.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    renderAreaPanel();
    $$('.map-node').forEach((g) => {
      const pick = () => { areaSel = g.dataset.area; viewVisao(); };
      g.addEventListener('click', pick);
      g.addEventListener('dblclick', () => { if (g.dataset.area !== 'empresa') location.hash = `#/area/${g.dataset.area}`; });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(); });
    });
    void vis;
  }

  function renderAreaPanel() {
    const p = $('#areaPanel');
    if (areaSel === 'empresa') {
      const pend = S.validacoes.filter((v) => v.status === 'pendente').length;
      p.innerHTML = `<div class="head"><div><h2>Empresa · Direção</h2><div class="muted" style="font-size:12px;margin-top:2px">2 pessoas · ${pend} validações pendentes</div></div>${statusTag('Funcionando')}</div>
        <div class="label" style="margin:18px 0 8px">Direção</div>
        <div class="row-item">${av('richardson', 'lg')}<div class="person"><div>Richardson<small>Fundador e CEO</small></div></div></div>
        <div class="row-item">${av('felipe', 'lg')}<div class="person"><div>Felipe<small>Assistente executivo</small></div></div></div>
        <div class="label" style="margin:18px 0 8px">Áreas</div>
        ${S.areas.map((a) => `<div class="row-item click" data-pick="${a.id}"><span class="dot" style="background:${a.implantacao ? '#5aa2ff' : '#34d27b'}"></span>${esc(a.nome)}<span class="dim" style="margin-left:auto;font-size:11px">${S.demandas.filter((d) => d.area === a.id && d.status !== 'feito').length} abertas</span></div>`).join('')}
        <a class="btn primary block" style="margin-top:16px" href="#/inicio">Ir para o Início →</a>`;
      $$('[data-pick]', p).forEach((r) => r.addEventListener('click', () => { areaSel = r.dataset.pick; viewVisao(); }));
      return;
    }
    const a = area(areaSel);
    const ds = S.demandas.filter((d) => d.area === a.id);
    const abertas = ds.filter((d) => d.status !== 'feito');
    const lista = [...abertas, ...ds.filter((d) => d.status === 'feito')].slice(0, 4);
    p.innerHTML = `<div class="head"><div><h2>${esc(a.nome)}</h2><div class="muted" style="font-size:12px;margin-top:2px">${a.equipe.length} pessoas · ${abertas.length} demandas</div></div>${statusTag(a.status)}</div>
      <div class="label" style="margin:18px 0 8px">Equipe</div>
      ${a.equipe.map((id) => { const pp = pessoa(id); return `<div class="row-item">${av(id, 'lg')}<div class="person"><div>${esc(pp.nome)}<small>${esc(pp.papel)}</small></div></div></div>`; }).join('')}
      <div class="label" style="margin:18px 0 8px">Demandas abertas</div>
      ${lista.length ? lista.map((d) => `<div class="row-item click" data-dem="${d.id}"><span style="flex:1">${esc(d.titulo)}</span>${d.status === 'andamento' ? '<span class="tag blue">Em andamento</span>' : prazoTag(d)}</div>`).join('') : '<div class="empty">Nenhuma demanda ainda.</div>'}
      <a class="btn primary block" style="margin-top:16px" href="#/area/${a.id}">Abrir área →</a>`;
    $$('[data-dem]', p).forEach((r) => r.addEventListener('click', () => openDemanda(+r.dataset.dem, viewVisao)));
  }

  // ======================================================================
  // TELA 2 · ÁREA ABERTA
  // ======================================================================
  function viewArea(id) {
    const a = area(id);
    if (!a) { location.hash = '#/visao'; return; }
    setTop(`<div><div class="crumbs"><a href="#/visao">Visão geral</a> › <b>${esc(a.nome)}</b></div>${title(esc(a.nome), ' ' + statusTag(a.status))}</div>`);
    const ds = S.demandas.filter((d) => d.area === id);
    const total = ds.length, feitas = ds.filter((d) => d.status === 'feito').length;
    const atrasadas = ds.filter((d) => d.status !== 'feito' && d.prazo < HOJE).length;
    const emDia = total ? Math.round(((total - atrasadas) / total) * 100) : 100;
    $('#view').innerHTML = `
      <div class="grid area-stats" style="margin-bottom:16px">
        <div class="card team-card"><span class="label">Equipe da área</span>
          <span style="display:flex;gap:12px;flex-wrap:wrap">${a.equipe.map((pid) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px">${av(pid)}${esc(pessoa(pid).nome)}</span>`).join('')}</span></div>
        <div class="card stat"><b style="color:var(--accent2)">${total - feitas}</b><span>Demandas</span></div>
        <div class="card stat"><b>${a.aulasSem || feitas}</b><span>${a.aulasSem ? 'Aulas / sem' : 'Concluídas'}</span></div>
        <div class="card stat"><b style="color:var(--green)">${emDia}%</b><span>Em dia</span></div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button class="btn primary sm" id="novaDem">+ Nova demanda</button></div>
      <div class="board" style="--cols:3" id="board"></div>
      <div class="dim board-tip only-touch">Deslize para ver as outras colunas. Toque num cartão para mudar o status.</div>`;
    renderBoard($('#board'), ds, ['afazer', 'andamento', 'feito'], () => viewArea(id), true);
    $('#novaDem').addEventListener('click', () => novaDemanda({ area: id }, () => viewArea(id)));
  }

  // ---------- quadro kanban (usado na área e em Demandas) ----------
  function renderBoard(el, ds, cols, rerender, mergeValid) {
    el.innerHTML = cols.map((st) => {
      const items = ds.filter((d) => d.status === st || (mergeValid && st === 'andamento' && d.status === 'validacao'));
      const nome = st === 'validacao' ? `Validação de Richardson` : STATUS[st];
      return `<div class="col ${st}" data-col="${st}"><div class="col-h"><span>${nome}</span><span class="n">${items.length}</span></div>
        ${items.map(cardHTML).join('') || '<div class="empty"><span class="hide-touch">Arraste uma demanda para cá</span><span class="only-touch">Nenhuma demanda aqui</span></div>'}</div>`;
    }).join('');
    $$('.kcard', el).forEach((c) => {
      c.addEventListener('click', () => openDemanda(+c.dataset.id, rerender));
      c.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('dragging'); });
      c.addEventListener('dragend', () => c.classList.remove('dragging'));
    });
    $$('.col', el).forEach((col) => {
      col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', () => col.classList.remove('over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault(); col.classList.remove('over');
        const d = S.demandas.find((x) => x.id === +e.dataTransfer.getData('text/plain'));
        if (!d || d.status === col.dataset.col) return;
        moverDemanda(d, col.dataset.col);
        rerender();
      });
    });
  }
  function moverDemanda(d, st) {
    const antes = d.status;
    d.status = st;
    if (st === 'validacao') {
      d.janela = new Date().getHours() < 12 ? '12h' : '17h';
      if (!S.validacoes.find((v) => v.demanda === d.id && v.status === 'pendente')) {
        S.validacoes.push({ id: 'v' + Date.now(), demanda: d.id, janela: d.janela, titulo: d.titulo, de: d.resp, area: area(d.area)?.nome || '', link: 'https://drive.empresa.com.br/' + d.titulo.toLowerCase().normalize('NFD').replace(/[^\w ]/g, '').replace(/ +/g, '-'), obs: 'Enviado pelo quadro de demandas.', slides: [d.titulo], status: 'pendente' });
      }
      notify(`Nova validação: ${d.titulo}`, `Janela das ${d.janela}`, '#/validacoes');
    }
    if (antes === 'validacao' && st !== 'validacao') {
      S.validacoes.filter((v) => v.demanda === d.id && v.status === 'pendente').forEach((v) => (v.status = st === 'feito' ? 'aprovado' : 'ajuste'));
    }
    save();
    toast(`“${esc(d.titulo)}” movida para <b>${STATUS[st]}</b>.`);
  }
  function cardHTML(d) {
    const a = area(d.area);
    const nc = d.comentarios?.length || 0;
    return `<div class="kcard ${d.status === 'feito' ? 'done' : ''}" draggable="true" data-id="${d.id}">
      <div class="top"><span>${esc(a ? a.nome : d.area)}</span>${prazoTag(d)}</div>
      <div class="t">${esc(d.titulo)}</div>
      <div class="who">${av(d.resp)}${esc(pessoa(d.resp).nome)}<span class="meta">${nc ? `💬 ${nc}` : ''}${d.reuniao ? `<span title="Saiu da reunião de ${ddmm(d.reuniao)}">◷ ${ddmm(d.reuniao)}</span>` : ''}</span></div></div>`;
  }

  // ---------- modal de demanda ----------
  function openDemanda(id, rerender) {
    const d = S.demandas.find((x) => x.id === id);
    if (!d) return;
    const draw = () => {
      const m = openModal(`<div class="modal-h"><div><span class="label">${esc(area(d.area)?.nome || '')}</span><h2>${esc(d.titulo)}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="grid g3" style="margin-bottom:14px">
          <div class="field"><label>Status</label><select class="input" id="dStatus">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === d.status ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
          <div class="field"><label>Responsável</label><select class="input" id="dResp">${Object.entries(S.pessoas).map(([k, p]) => `<option value="${k}" ${k === d.resp ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></div>
          <div class="field"><label>Prazo</label><input type="date" class="input" id="dPrazo" value="${d.prazo}"></div>
        </div>
        ${d.reuniao ? `<div class="row-item" style="margin-bottom:14px">◷ Saiu da reunião de <a href="#/reunioes/${d.reuniao}" data-close style="color:var(--accent2)">${ddmm(d.reuniao)}</a></div>` : ''}
        <div class="label" style="margin-bottom:8px">Comentários</div>
        <div id="dComs">${(d.comentarios || []).map((c) => `<div class="row-item" style="align-items:flex-start"><span class="av">${esc(c.autor.slice(0, 2).toUpperCase())}</span><div><b style="font-size:12px">${esc(c.autor)}</b> <span class="dim" style="font-size:11px">${esc(c.quando)}</span><div>${esc(c.texto)}</div></div></div>`).join('') || '<div class="empty">Sem comentários ainda.</div>'}</div>
        <div style="display:flex;gap:8px;margin-top:10px"><input class="input" id="dCom" placeholder="Escreva um comentário…"><button class="btn" id="dComBtn">Enviar</button></div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:18px">
          <button class="btn ghost" id="dDel" style="color:var(--red)">Excluir</button>
          <div style="display:flex;gap:8px"><button class="btn" data-close>Fechar</button><button class="btn primary" id="dSave">Salvar</button></div></div>`, { onClose: rerender, focus: false });
      $('#dComBtn', m).addEventListener('click', addCom);
      $('#dCom', m).addEventListener('keydown', (e) => { if (e.key === 'Enter') addCom(); });
      $('#dSave', m).addEventListener('click', () => {
        const st = $('#dStatus').value;
        d.resp = $('#dResp').value; d.prazo = $('#dPrazo').value || d.prazo;
        if (st !== d.status) moverDemanda(d, st); else { save(); toast('Demanda salva.'); }
        closeModal();
      });
      $('#dDel', m).addEventListener('click', () => {
        S.demandas = S.demandas.filter((x) => x.id !== d.id); save(); closeModal(); toast('Demanda excluída.', 'warn');
      });
    };
    const addCom = () => {
      const v = $('#dCom').value.trim(); if (!v) return;
      const now = new Date();
      d.comentarios = d.comentarios || [];
      d.comentarios.push({ autor: user().nome.split(' ')[0], texto: v, quando: `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')} ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}` });
      save(); onModalClose = null; draw();
      toast(`${esc(pessoa(d.resp).nome)} foi avisado(a) do comentário.`, 'info');
    };
    draw();
  }

  function novaDemanda(pre, rerender) {
    const m = openModal(`<div class="modal-h"><div><span class="label">Demandas</span><h2>Nova demanda</h2></div><button class="close-x" data-close>✕</button></div>
      <div class="field"><label>O que precisa ser feito</label><input class="input" id="nTit" placeholder="Ex.: Roteiro da aula de Previdência"></div>
      <div class="grid g3">
        <div class="field"><label>Área</label><select class="input" id="nArea">${S.areas.map((a) => `<option value="${a.id}" ${a.id === pre.area ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select></div>
        <div class="field"><label>Responsável</label><select class="input" id="nResp">${Object.entries(S.pessoas).map(([k, p]) => `<option value="${k}" ${k === (pre.resp || 'felipe') ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></div>
        <div class="field"><label>Prazo</label><input type="date" class="input" id="nPrazo" value="${pre.prazo || '2026-12-15'}"></div>
      </div>
      <div class="field"><label>Status</label><select class="input" id="nSt">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="nOk">Criar demanda</button></div>`);
    $('#nOk', m).addEventListener('click', () => {
      const t = $('#nTit').value.trim();
      if (!t) { $('#nTit').focus(); $('#nTit').style.borderColor = 'var(--red)'; return; }
      const d = { id: nextId(), titulo: t, area: $('#nArea').value, resp: $('#nResp').value, status: 'afazer', prazo: $('#nPrazo').value || HOJE, reuniao: pre.reuniao || null, comentarios: [] };
      S.demandas.push(d);
      const st = $('#nSt').value;
      if (st !== 'afazer') moverDemanda(d, st); else save();
      closeModal(); rerender();
      toast(`Demanda criada e ${esc(pessoa(d.resp).nome)} foi avisado(a).`);
    });
  }

  // ======================================================================
  // TELA 3 · INÍCIO
  // ======================================================================
  function viewInicio() {
    setTop('');
    const u = user();
    const vis = demandasVisiveis();
    const hojeDs = vis.filter((d) => d.status !== 'feito' && d.status !== 'validacao' && d.prazo <= HOJE);
    const pend = S.validacoes.filter((v) => v.status === 'pendente');
    const isDir = perfil() === 'fundador';
    const itens = [];
    if (isDir) {
      pend.filter((v) => v.janela === '12h').slice(0, 2).forEach((v) => itens.push({ tag: v.area, cor: v.area.startsWith('Conte') ? 'orange' : 'blue', t: `Validar ${v.titulo} (${pessoa(v.de).nome})`, h: v.janela, go: '#/validacoes' }));
    }
    hojeDs.slice(0, isDir ? 0 : 4).forEach((d) => itens.push({ tag: area(d.area)?.nome, cor: 'orange', t: d.titulo, h: 'Hoje', go: '#/demandas' }));
    if (pode('reunioes')) itens.push({ tag: 'Reuniões', cor: 'green', t: 'Alinhamento semanal com Felipe e Pessoa A', h: '14h', go: '#/reunioes/2026-12-11' });
    itens.push({ tag: 'Aulas ao vivo', cor: 'purple', t: 'Aula ao vivo · Zoom + Meet com intérpretes', h: '20h', go: '#/aulas' });
    const n = itens.length;
    const resumo = [isDir && pend.filter((v) => v.janela === '12h').length ? `${pend.filter((v) => v.janela === '12h').length} validações às 12h` : null, pode('reunioes') ? 'Reunião às 14h' : null, 'Aula às 20h'].filter(Boolean).join(' · ');
    const abertasEquipe = S.demandas.filter((d) => d.status !== 'feito').length;
    const dt = parse(HOJE);
    $('#view').innerHTML = `
      <div class="card hero"><div><div class="eyebrow">${DIAS[dt.getDay()]}, ${ddmm(HOJE)}</div><h1>Bom dia, ${esc(u.nome.split(' ')[0])}! Hoje você tem ${n} coisas para resolver</h1><div class="muted">${resumo}</div></div>
        ${isDir ? '<a class="btn primary" href="#/validacoes">Abrir validações</a>' : '<a class="btn primary" href="#/demandas">Minhas demandas</a>'}</div>
      <div class="grid g4" style="margin:14px 0">
        <a class="card stat" href="#/demandas"><b style="color:var(--accent2)">${n}</b><span>Para hoje</span></a>
        ${isDir ? `<a class="card stat" href="#/validacoes"><b style="color:var(--yellow)">${pend.length}</b><span>Esperando sua validação</span></a>` : `<a class="card stat" href="#/demandas"><b style="color:var(--yellow)">${vis.filter((d) => d.status === 'andamento').length}</b><span>Em andamento</span></a>`}
        <a class="card stat" href="#/demandas"><b>${isDir || perfil() === 'assistente' ? abertasEquipe : vis.filter((d) => d.status !== 'feito').length}</b><span>${isDir || perfil() === 'assistente' ? 'Demandas abertas da equipe' : 'Suas demandas abertas'}</span></a>
        <a class="card stat" href="${pode('eventos') ? '#/eventos' : '#/calendario'}"><b style="color:var(--blue)">${pode('eventos') ? 5 : 3}</b><span>${pode('eventos') ? 'Eventos novos no radar' : 'Aulas nesta semana'}</span></a>
      </div>
      <div class="grid split" style="margin-bottom:14px">
        <div class="card"><div class="card-h"><h3>Para resolver hoje</h3><span class="muted" style="font-size:11px">${n} itens</span></div>
          ${itens.map((i) => `<a class="row-item click" href="${i.go}"><span class="tag ${i.cor}">${esc(i.tag)}</span><span class="todo-text">${esc(i.t)}</span><span class="time tag ${i.h === 'Hoje' || i.h === '14h' ? 'red' : i.h === '20h' ? 'orange' : 'yellow'}">${i.h}</span></a>`).join('')}
        </div>
        ${pode('reunioes') ? `<div class="card" style="display:flex;flex-direction:column"><div class="card-h"><h3>Próxima reunião</h3><span class="tag green pill">Hoje · 14h</span></div>
          <div class="row-item" style="display:block"><b>Alinhamento semanal de operação</b><div class="muted" style="font-size:12px;margin:4px 0">Google Meet · Richardson, Felipe, Pessoa A e Pessoa B</div><div style="color:var(--green);font-size:11px">● Pauta pronta gerada pela IA</div></div>
          <a class="btn block" style="margin-top:14px" href="#/reunioes/2026-12-11">Ver pauta</a></div>` : `<div class="card" style="display:flex;flex-direction:column"><div class="card-h"><h3>Próxima aula</h3><span class="tag orange pill">Hoje · 20h</span></div>
          <div class="row-item" style="display:block"><b>Aula ao vivo · Renda Fixa</b><div class="muted" style="font-size:12px;margin:4px 0">Zoom + Meet com intérpretes · Pessoa B e Pessoa A</div><div style="color:var(--green);font-size:11px">● Escala de intérpretes confirmada</div></div>
          <a class="btn block" style="margin-top:14px" href="#/aulas">Ver aulas</a></div>`}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Esta semana</h3><span class="mono muted" style="font-size:11px">07 – 13 Dez</span></div>
          <div class="week">
            <a class="day" href="#/aulas"><span class="d muted">Terça · 08/12</span><strong>Aula · Casas</strong><span style="color:var(--green)">Pessoa C · Feita</span></a>
            <a class="day today" href="#/aulas"><span class="d">Quinta · 10/12</span><strong>Aula ao vivo</strong><span class="muted">20h · Pessoa B + Intérpretes</span></a>
            <a class="day" href="#/calendario"><span class="d muted">Sexta · 11/12</span><strong>Revisão de metas</strong><span class="muted">Richardson e Felipe</span></a>
          </div></div>
        <div class="card"><div class="card-h"><h3>Metas 2027</h3><span class="tag orange pill">Foco estratégico</span></div>
          ${S.metas.map((m, i) => `<div class="row-item click" data-meta="${i}"><span style="flex:1">${esc(m.t)}</span>${statusTag(m.st)}</div>`).join('')}</div>
      </div>`;
    $$('[data-meta]').forEach((r) => r.addEventListener('click', () => {
      const m = S.metas[+r.dataset.meta];
      const ops = ['Em andamento', 'Em implantação', 'Feito'];
      m.st = ops[(ops.indexOf(m.st) + 1) % ops.length]; save(); viewInicio();
      toast(`Meta “${esc(m.t)}” agora está <b>${m.st}</b>.`);
    }));
  }

  // ======================================================================
  // TELA 4 · REUNIÕES
  // ======================================================================
  function viewReunioes(id) {
    setTop(title('Reuniões'));
    const sel = S.reunioes.find((r) => r.id === id) || S.reunioes.find((r) => r.id === '2026-12-10') || S.reunioes[0];
    $('#view').innerHTML = `<div class="meet-layout">
      <div class="meet-list">${S.reunioes.map((r) => `<button data-r="${r.id}" class="${r.id === sel.id ? 'on' : ''}"><span>${r.data} · ${r.hora}</span>${r.status === 'Hoje' ? '<span class="tag orange">Hoje</span>' : '<span class="tag green">Feito</span>'}</button>`).join('')}
        <button id="novaReu" style="justify-content:center;font-family:Inter;color:var(--accent2);border-style:dashed">+ Nova reunião</button></div>
      <div id="meetDetail"></div></div>`;
    $$('[data-r]').forEach((b) => b.addEventListener('click', () => { location.hash = `#/reunioes/${b.dataset.r}`; }));
    $('#novaReu').addEventListener('click', novaReuniao);
    renderMeet(sel);
  }

  function renderMeet(r) {
    const el = $('#meetDetail');
    if (r.status === 'Hoje') {
      el.innerHTML = `<div class="card-h" style="margin-bottom:14px"><h2 style="margin:0;font-size:17px">${esc(r.titulo)} · ${r.data} · ${r.hora}</h2><span class="tag orange">Hoje</span></div>
        <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Pauta</h3><span style="color:var(--green);font-size:11px">● Gerada pela IA a partir da reunião anterior</span></div>
          <div class="muted" style="font-size:12px;margin-bottom:8px">${esc(r.local)} · ${esc(r.participantes)}</div>
          ${r.pauta.map((p, i) => `<div class="decision"><span class="mono dim">${i + 1}.</span>${esc(p)}</div>`).join('')}</div>
        <div class="card"><div class="card-h"><h3>Transcrição</h3><span class="muted" style="font-size:11px">Cole aqui depois da reunião</span></div>
          <textarea class="input" id="trans" rows="6" placeholder="Cole a transcrição do Google Meet. O sistema tira as decisões e as tarefas sozinho.">${esc(r.transcricao)}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap">
            <button class="btn ghost sm" id="exTrans">Usar transcrição de exemplo</button>
            <button class="btn primary" id="procTrans">Processar transcrição</button></div></div>`;
      $('#exTrans').addEventListener('click', () => { $('#trans').value = 'Richardson: Fechado, aula em 2027 fica terça e quinta, sem exceção.\nFelipe: As 3 frentes do curso novo são: iniciantes, renda fixa e acessibilidade.\nRichardson: Ótimo. Felipe, manda a lista de parceiros até sexta.\nPessoa A: Eu monto o roteiro da primeira aula de janeiro.\nRichardson: E a vaga do comercial sai na segunda.'; });
      $('#procTrans').addEventListener('click', () => {
        const txt = $('#trans').value.trim();
        if (!txt) { toast('Cole a transcrição antes de processar.', 'warn'); return; }
        const btn = $('#procTrans'); btn.disabled = true; btn.textContent = 'Lendo a transcrição…';
        setTimeout(() => {
          r.transcricao = txt; r.status = 'Feito';
          r.decisoes = ['Aulas de 2027 às terças e quintas', 'Curso novo: iniciantes, renda fixa e acessibilidade', 'Vaga do comercial abre na segunda'];
          r.tarefas = [
            { t: 'Enviar lista de parceiros', resp: 'felipe', status: 'afazer' },
            { t: 'Roteiro da primeira aula de janeiro', resp: 'pessoaA', status: 'afazer' },
            { t: 'Publicar vaga do comercial', resp: 'felipe', status: 'afazer' },
          ];
          r.tarefas.forEach((t) => S.demandas.push({ id: nextId(), titulo: t.t, area: t.resp === 'pessoaA' ? 'aulas' : 'convidados', resp: t.resp, status: 'afazer', prazo: '2026-12-18', reuniao: r.id, comentarios: [] }));
          const nova = { id: '2026-12-18', data: '18/12', hora: '14h', status: 'Hoje', titulo: 'Alinhamento semanal de operação', local: 'Google Meet', participantes: 'Richardson, Felipe, Pessoa A e Pessoa B', pauta: ['Status das 3 tarefas da reunião de 11/12', 'Lista de parceiros', 'Roteiro da primeira aula de janeiro', 'Vaga do comercial: candidatos'], decisoes: [], tarefas: [], transcricao: '' };
          if (!S.reunioes.find((x) => x.id === nova.id)) S.reunioes.unshift(nova);
          save();
          toast('3 decisões e 3 tarefas extraídas. As tarefas já estão em Demandas e a pauta de 18/12 foi gerada.');
          viewReunioes(r.id);
        }, 1100);
      });
      return;
    }
    const feitas = r.tarefas.filter((t) => t.status === 'feito').length;
    const pct = r.tarefas.length ? Math.round((feitas / r.tarefas.length) * 100) : 0;
    el.innerHTML = `<div class="card-h" style="margin-bottom:14px"><h2 style="margin:0;font-size:17px">Reunião de ${r.data} · ${r.hora}</h2><span class="tag green">Feito</span></div>
      <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Decisões</h3></div>
        ${r.decisoes.map((d) => `<div class="decision"><span class="ok">✓</span>${esc(d)}</div>`).join('')}</div>
      <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Tarefas que saíram</h3><span class="muted" style="font-size:11px"><span class="hide-touch">Clique</span><span class="only-touch">Toque</span> no status para mudar</span></div>
        <table class="table stack"><thead><tr><th style="width:130px">Status</th><th>Tarefa</th><th style="width:160px">Responsável</th></tr></thead>
        <tbody>${r.tarefas.map((t, i) => `<tr><td data-label="Status"><button class="status-btn ${t.status}" data-t="${i}">${STATUS[t.status]}</button></td><td class="main-cell">${esc(t.t)}</td><td data-label="Responsável"><span style="display:flex;align-items:center;gap:8px">${av(t.resp)}${esc(pessoa(t.resp).nome)}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Execução</h3><span class="mono muted" style="font-size:11px">${feitas} de ${r.tarefas.length} concluídas</span></div>
        <div class="progress"><i style="width:${pct}%"></i></div></div>
      <div class="card"><div class="card-h"><h3>Transcrição</h3><button class="btn sm" id="togTrans">Mostrar</button></div>
        <div class="transcript" id="transBox" hidden>${esc(r.transcricao || 'Sem transcrição.')}</div></div>`;
    $$('[data-t]', el).forEach((b) => b.addEventListener('click', () => {
      const t = r.tarefas[+b.dataset.t];
      const ord = ['afazer', 'andamento', 'feito'];
      t.status = ord[(ord.indexOf(t.status) + 1) % 3];
      const d = S.demandas.find((x) => x.titulo === t.t); if (d) d.status = t.status;
      save(); renderMeet(r);
    }));
    $('#togTrans').addEventListener('click', (e) => { const b = $('#transBox'); b.hidden = !b.hidden; e.target.textContent = b.hidden ? 'Mostrar' : 'Ocultar'; });
  }

  function novaReuniao() {
    const m = openModal(`<div class="modal-h"><div><span class="label">Reuniões</span><h2>Agendar reunião</h2></div><button class="close-x" data-close>✕</button></div>
      <div class="field"><label>Assunto</label><input class="input" id="rT" value="Revisão de metas"></div>
      <div class="grid g2"><div class="field"><label>Data</label><input type="date" class="input" id="rD" value="2026-12-14"></div><div class="field"><label>Hora</label><input type="time" class="input" id="rH" value="14:00"></div></div>
      <label class="check" style="margin-bottom:14px"><input type="checkbox" checked> Criar no Google Agenda e enviar convite</label>
      <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="rOk">Agendar</button></div>`);
    $('#rOk', m).addEventListener('click', () => {
      const d = $('#rD').value || '2026-12-14'; const h = ($('#rH').value || '14:00').split(':')[0] + 'h';
      S.reunioes.unshift({ id: d + '-' + Date.now(), data: ddmm(d), hora: h, status: 'Hoje', titulo: $('#rT').value || 'Reunião', local: 'Google Meet', participantes: 'Richardson e Felipe', pauta: ['Pauta será gerada pela IA a partir das demandas abertas'], decisoes: [], tarefas: [], transcricao: '' });
      S.eventosCal.push({ d, t: `${$('#rT').value || 'Reunião'} ${h}`, tipo: 'reunioes' });
      save(); closeModal(); viewReunioes(S.reunioes[0].id);
      toast('Reunião agendada e convite enviado pelo Google Agenda.');
    });
  }

  // ======================================================================
  // TELA 5 · CALENDÁRIO
  // ======================================================================
  let calMes = '2026-12';
  const calOff = new Set();
  const TIPOS = [['aulas', 'Aulas', '#5aa2ff'], ['prazos', 'Prazos', '#ec5b2b'], ['eventos', 'Eventos e palestras', '#a77bff'], ['reunioes', 'Reuniões', '#34d27b'], ['lancamentos', 'Lançamentos', '#f5b83d']];

  function eventosDoDia(dia) {
    const evs = S.eventosCal.filter((e) => e.d === dia);
    // tarefas com prazo entram sozinhas
    demandasVisiveis().filter((d) => d.prazo === dia && d.status !== 'feito' && d.status !== 'validacao').forEach((d) => evs.push({ d: dia, t: d.titulo, tipo: 'prazos', dem: d.id }));
    return evs.filter((e) => !calOff.has(e.tipo));
  }

  function viewCalendario() {
    setTop(title('Calendário'));
    const [y, m] = calMes.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const start = new Date(first); start.setDate(1 - first.getDay());
    const last = new Date(y, m, 0);
    const weeks = Math.ceil((first.getDay() + last.getDate()) / 7);
    let cells = '';
    const lista = [];
    for (let i = 0; i < weeks * 7; i++) {
      const dt = new Date(start); dt.setDate(start.getDate() + i);
      const di = iso(dt); const out = dt.getMonth() !== m - 1;
      const evs = eventosDoDia(di);
      cells += `<div class="cal-cell ${out ? 'out' : ''} ${di === HOJE ? 'today' : ''}" data-day="${di}">
        <div class="n"><span>${String(dt.getDate()).padStart(2, '0')}</span>${di === HOJE ? '<span class="tag orange" style="padding:0 6px">Hoje</span>' : ''}</div>
        ${evs.slice(0, 3).map((e) => `<span class="ev ${e.tipo}">${esc(e.t)}</span>`).join('')}${evs.length > 3 ? `<span class="dim ev-more">+${evs.length - 3} mais</span>` : ''}
        ${evs.length ? `<span class="ev-dots" aria-label="${evs.length} eventos">${evs.slice(0, 4).map((e) => `<i class="${e.tipo}"></i>`).join('')}${evs.length > 4 ? '<em>+</em>' : ''}</span>` : ''}</div>`;
      if (!out && evs.length) lista.push([di, dt, evs]);
    }
    const listaHTML = lista.length ? lista.map(([di, dt, evs]) => `<button class="cal-day-row ${di === HOJE ? 'today' : ''}" data-day="${di}">
        <span class="cd"><b>${String(dt.getDate()).padStart(2, '0')}</b><small>${DIAS_C[dt.getDay()]}</small></span>
        <span class="cl">${evs.map((e) => `<span class="ev ${e.tipo}">${esc(e.t)}</span>`).join('')}</span></button>`).join('') : '<div class="empty">Nada marcado neste mês.</div>';
    $('#view').innerHTML = `
      <div class="cal-top"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="month-nav"><button id="cPrev">‹</button><span>${MESES[m - 1]} ${y}</span><button id="cNext">›</button></div>
        <button class="btn sm ghost" id="cHoje">Hoje</button><button class="gcal btn sm ghost" id="gcal">● Google Agenda sincronizado</button></div>
        <div class="legend">${TIPOS.map(([k, t, c]) => `<button data-tipo="${k}" class="${calOff.has(k) ? 'off' : ''}"><span class="dot" style="background:${c}"></span>${t}</button>`).join('')}</div></div>
      <div class="cal"><div class="cal-head">${DIAS_C.map((d) => `<div>${d}</div>`).join('')}</div><div class="cal-grid">${cells}</div></div>
      <div class="cal-list"><div class="label" style="margin:16px 0 8px">Agenda de ${MESES[m - 1].toLowerCase()}</div>${listaHTML}</div>
      <div class="card" style="margin-top:14px"><div class="label" style="margin-bottom:10px">Marcos de 2027</div>
        <div class="milestones">${S.marcos.map((x, i) => `<div class="ms ${x.hl ? 'hl' : ''} ${x.goal ? 'goal' : ''}" data-ms="${i}"><b>${x.m}</b><span style="color:${x.cor === 'blue' ? 'var(--blue)' : x.cor === 'yellow' ? 'var(--yellow)' : 'var(--muted)'}">${esc(x.t)}</span></div>`).join('')}</div></div>`;
    const shift = (k) => { const d = new Date(y, m - 1 + k, 1); calMes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; viewCalendario(); };
    $('#cPrev').addEventListener('click', () => shift(-1));
    $('#cNext').addEventListener('click', () => shift(1));
    $('#cHoje').addEventListener('click', () => { calMes = HOJE.slice(0, 7); viewCalendario(); });
    $('#gcal').addEventListener('click', () => toast('Agenda sincronizada com o Google Agenda agora há pouco.', 'info'));
    $$('[data-tipo]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.tipo; calOff.has(k) ? calOff.delete(k) : calOff.add(k); viewCalendario(); }));
    $$('[data-day]').forEach((c) => c.addEventListener('click', () => abrirDia(c.dataset.day)));
    $$('[data-ms]').forEach((c) => c.addEventListener('click', () => {
      const x = S.marcos[+c.dataset.ms];
      openModal(`<div class="modal-h"><div><span class="label">Marco de 2027</span><h2>${x.m} · ${esc(x.t)}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="field"><label>Nome do marco</label><input class="input" id="msT" value="${esc(x.t)}"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Fechar</button><button class="btn primary" id="msOk">Salvar</button></div>`);
      $('#msOk').addEventListener('click', () => { x.t = $('#msT').value || x.t; save(); closeModal(); viewCalendario(); });
    }));
  }

  function abrirDia(di) {
    const dt = parse(di);
    const evs = eventosDoDia(di);
    const m = openModal(`<div class="modal-h"><div><span class="label">${DIAS[dt.getDay()]}</span><h2>${ddmm(di)}/${dt.getFullYear()}</h2></div><button class="close-x" data-close>✕</button></div>
      ${evs.length ? evs.map((e) => `<div class="row-item ${e.dem ? 'click' : ''}" ${e.dem ? `data-dem="${e.dem}"` : ''}><span class="ev ${e.tipo}" style="margin:0">${TIPOS.find((t) => t[0] === e.tipo)[1]}</span><span style="flex:1">${esc(e.t)}</span>${e.dem ? '<span class="dim" style="font-size:11px">abrir ›</span>' : ''}</div>`).join('') : '<div class="empty">Nada marcado neste dia.</div>'}
      <div class="label" style="margin:18px 0 8px">Adicionar ao dia</div>
      <div class="add-row"><input class="input" id="eT" placeholder="Ex.: Gravação do curso 10h"><select class="input" id="eTipo">${TIPOS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select><button class="btn primary" id="eOk">Adicionar</button></div>`, { onClose: viewCalendario });
    $('#eOk', m).addEventListener('click', () => {
      const t = $('#eT').value.trim(); if (!t) return;
      S.eventosCal.push({ d: di, t, tipo: $('#eTipo').value }); save(); onModalClose = null; abrirDia(di);
      toast('Adicionado ao calendário e ao Google Agenda.');
    });
    $$('[data-dem]', m).forEach((r) => r.addEventListener('click', () => { onModalClose = null; openDemanda(+r.dataset.dem, viewCalendario); }));
  }

  // ======================================================================
  // TELA 6 · DEMANDAS
  // ======================================================================
  let demFiltro = 'todas';
  let demReu = '';
  function viewDemandas() {
    setTop(title('Demandas') + '<span style="flex:1"></span><button class="btn primary sm" id="novaDemTop" aria-label="Nova demanda">+ Nova<span class="hide-sm">demanda</span></button>');
    let ds = demandasVisiveis();
    if (demFiltro !== 'todas') ds = ds.filter((d) => d.area === demFiltro);
    if (demReu) ds = ds.filter((d) => d.reuniao === demReu);
    const restrito = !['fundador', 'assistente'].includes(perfil());
    $('#view').innerHTML = `
      <div class="ai-bar">${ico('spark', 14)}Aqui entra tudo o que sai das reuniões e as outras demandas.${restrito ? ` <b style="color:var(--text)">Você está vendo só as suas.</b>` : ''}</div>
      <div class="dem-tools">
        <div class="filters"><button data-f="todas" class="${demFiltro === 'todas' ? 'on' : ''}">Todas</button>${S.areas.filter((a) => !a.implantacao).map((a) => `<button data-f="${a.id}" class="${demFiltro === a.id ? 'on' : ''}">${esc(a.nome)}</button>`).join('')}</div>
        <select class="input reu-select" id="fReu"><option value="">Todas as reuniões</option>${S.reunioes.filter((r) => r.status === 'Feito').map((r) => `<option value="${r.id}" ${demReu === r.id ? 'selected' : ''}>Saíram da reunião de ${r.data}</option>`).join('')}</select>
      </div>
      <div class="board" id="board"></div>
      <div class="dim board-tip"><span class="hide-touch">Dica: arraste os cartões entre as colunas. Clique num cartão para comentar, mudar o responsável ou o prazo.</span><span class="only-touch">Dica: deslize para ver as outras colunas. Toque num cartão para mudar o status, o responsável ou o prazo e comentar.</span></div>`;
    renderBoard($('#board'), ds, ['afazer', 'andamento', 'validacao', 'feito'], viewDemandas, false);
    $$('[data-f]').forEach((b) => b.addEventListener('click', () => { demFiltro = b.dataset.f; viewDemandas(); }));
    $('#fReu').addEventListener('change', (e) => { demReu = e.target.value; viewDemandas(); });
    $('#novaDemTop').addEventListener('click', () => novaDemanda({ area: demFiltro !== 'todas' ? demFiltro : 'aulas', resp: restrito ? (S.pessoas[user().id] ? user().id : 'suporte') : undefined }, viewDemandas));
  }

  // ======================================================================
  // TELA 7 · VALIDAÇÕES
  // ======================================================================
  const slideIdx = {};
  function viewValidacoes(abrir = true) {
    setTop(title('Validações'));
    const pend = S.validacoes.filter((v) => v.status === 'pendente');
    const j12 = pend.filter((v) => v.janela === '12h'), j17 = pend.filter((v) => v.janela === '17h');
    const ok = S.validacoes.filter((v) => v.status === 'aprovado'), aj = S.validacoes.filter((v) => v.status === 'ajuste');
    $('#view').innerHTML = `
      <div class="windows" style="margin-bottom:14px">
        <div class="card win now" data-win="12h"><div class="card-h"><h3>Janela das 12h</h3><span class="tag yellow pill mono">12h</span></div><div class="muted">${j12.length ? `${j12.length} itens pendentes` : 'Tudo validado ✓'}</div></div>
        <div class="card win" data-win="17h"><div class="card-h"><h3>Janela das 17h</h3><span class="tag gray pill mono">17h</span></div><div class="muted">${j17.length ? `${j17.length} itens pendentes` : 'Nada por enquanto'}</div></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Histórico de hoje</h3></div>
          ${[...ok, ...aj].map((v) => `<div class="row-item">${av(v.de)}<span style="flex:1">${esc(v.titulo)}</span>${v.status === 'aprovado' ? '<span class="tag green">Aprovado</span>' : '<span class="tag yellow">Ajuste pedido</span>'}</div>`).join('') || '<div class="empty">Nada validado ainda hoje.</div>'}</div>
        <div class="card close-day"><div class="card-h"><h3>Fechamento do dia</h3><button class="btn sm" id="fech">Gerar fechamento</button></div>
          <div class="k"><span class="ok">✓</span><span style="flex:1">Feito</span><b class="mono">${S.demandas.filter((d) => d.status === 'feito').length}</b></div>
          <div class="k"><span class="ok" style="background:var(--yellow)">→</span><span style="flex:1">Adiado</span><b class="mono">${aj.length + S.demandas.filter((d) => d.status !== 'feito' && d.prazo < HOJE).length}</b></div>
          <div class="k"><span class="ok" style="background:var(--red);color:#fff">!</span><span style="flex:1">Travou</span><b class="mono">${S.demandas.filter((d) => (d.comentarios || []).length && d.status === 'andamento').length}</b></div></div>
      </div>`;
    $$('[data-win]').forEach((w) => w.addEventListener('click', () => abrirJanela(w.dataset.win)));
    $('#fech').addEventListener('click', fechamento);
    if (abrir && j12.length) abrirJanela('12h');
  }

  function abrirJanela(j) {
    const itens = S.validacoes.filter((v) => v.janela === j && v.status === 'pendente');
    const html = `<div class="modal-h"><div><span class="tag yellow pill mono">${j}</span> <span class="muted" style="font-size:11px">${itens.length} itens pendentes</span><h2>Validações das ${j}</h2></div><button class="close-x" data-close>✕</button></div>
      ${itens.length ? itens.map((v, i) => {
        const si = slideIdx[v.id] || 0;
        return `<div class="val-item" data-v="${v.id}">
        <div class="vh">${av(v.de)}<div class="info"><b>${esc(v.titulo)}</b><small>Enviado por ${esc(pessoa(v.de).nome)} · ${esc(v.area)}</small></div>
          <button class="btn sm" data-act="ver">${i === 0 ? 'Ocultar' : 'Ver material'}</button><button class="btn sm green" data-act="ok">Aprovar</button><button class="btn sm" data-act="ajuste">Pedir ajuste</button></div>
        <div class="val-body" ${i === 0 ? '' : 'hidden'}>
          <div class="slide-prev"><div class="s-top"><span class="tag orange" style="padding:1px 6px">EM</span><span>Slide ${si + 1} / ${v.slides.length}</span></div><h4>${esc(v.slides[si])}</h4><small>Guia visual com janela</small>
            ${v.slides.length > 1 ? '<div class="slide-nav"><button data-act="prev">‹</button><button data-act="next">›</button></div>' : ''}</div>
          <div><div class="label" style="margin-bottom:6px">Link do material</div><div class="link-row"><input class="input" readonly value="${esc(v.link)}"><button class="btn sm" data-act="link" title="Abrir">${ico('ext', 13)}</button></div>
            <div class="obs">Observação: ${esc(v.obs)}</div></div></div>
        <div class="ajuste-box" hidden style="margin-top:10px"><textarea class="input" rows="2" placeholder="O que precisa mudar?"></textarea><div style="display:flex;justify-content:flex-end;gap:6px;margin-top:6px"><button class="btn sm" data-act="cancel">Cancelar</button><button class="btn sm primary" data-act="send">Enviar pedido de ajuste</button></div></div>
      </div>`;
      }).join('') : '<div class="empty">Nenhum item pendente nesta janela. Bom trabalho!</div>'}`;
    const m = openModal(html, { wide: true, focus: false, onClose: () => viewValidacoes(false) });
    $$('.val-item', m).forEach((box) => {
      const v = S.validacoes.find((x) => x.id === box.dataset.v);
      const d = S.demandas.find((x) => x.id === v.demanda);
      box.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
        if (act === 'ver') { const b = $('.val-body', box); b.hidden = !b.hidden; e.target.textContent = b.hidden ? 'Ver material' : 'Ocultar'; }
        if (act === 'prev' || act === 'next') { slideIdx[v.id] = ((slideIdx[v.id] || 0) + (act === 'next' ? 1 : -1) + v.slides.length) % v.slides.length; onModalClose = null; abrirJanela(j); }
        if (act === 'link') toast('No sistema real, o material abre numa nova aba.', 'info');
        if (act === 'ok') {
          v.status = 'aprovado'; if (d) d.status = 'feito'; save();
          toast(`Aprovado. ${esc(pessoa(v.de).nome)} foi avisado(a).`);
          onModalClose = null; abrirJanela(j);
        }
        if (act === 'ajuste') { $('.ajuste-box', box).hidden = false; $('.ajuste-box textarea', box).focus(); }
        if (act === 'cancel') $('.ajuste-box', box).hidden = true;
        if (act === 'send') {
          const txt = $('.ajuste-box textarea', box).value.trim() || 'Ajustar antes de publicar.';
          v.status = 'ajuste';
          if (d) { d.status = 'andamento'; d.comentarios = d.comentarios || []; d.comentarios.push({ autor: 'Richardson', texto: 'Ajuste: ' + txt, quando: ddmm(HOJE) + ' 12:05' }); }
          save(); toast(`Pedido de ajuste enviado para ${esc(pessoa(v.de).nome)}.`, 'warn');
          onModalClose = null; abrirJanela(j);
        }
      });
    });
  }

  function fechamento() {
    const feito = S.demandas.filter((d) => d.status === 'feito');
    const adiado = S.demandas.filter((d) => d.status !== 'feito' && d.prazo < HOJE).concat(S.validacoes.filter((v) => v.status === 'ajuste').map((v) => ({ titulo: v.titulo })));
    const travou = S.demandas.filter((d) => (d.comentarios || []).length && d.status === 'andamento');
    const bloco = (t, cor, arr) => `<div class="label" style="margin:14px 0 8px;color:${cor}">${t} · ${arr.length}</div>${arr.map((d) => `<div class="row-item">${esc(d.titulo)}</div>`).join('') || '<div class="empty">Nenhum.</div>'}`;
    openModal(`<div class="modal-h"><div><span class="label">${DIAS[parse(HOJE).getDay()]}, ${ddmm(HOJE)}</span><h2>Fechamento do dia</h2></div><button class="close-x" data-close>✕</button></div>
      ${bloco('Feito', 'var(--green)', feito)}${bloco('Adiado', 'var(--yellow)', adiado)}${bloco('Travou', 'var(--red)', travou)}
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn" data-close>Fechar</button><button class="btn primary" id="envF">Enviar para a equipe</button></div>`, { wide: true });
    $('#envF').addEventListener('click', () => { closeModal(); toast('Fechamento enviado para toda a equipe.'); });
  }

  // ======================================================================
  // TELA 8 · EVENTOS E PALESTRAS
  // ======================================================================
  function viewEventos() {
    setTop(title('Eventos e palestras'));
    const cor = { Alta: 'var(--green)', 'Média': 'var(--yellow)', Baixa: 'var(--blue)' };
    $('#view').innerHTML = `
      <div class="grid g2" style="margin-bottom:14px">
        <div class="card"><div class="card-h"><h3>Palestras do Richardson</h3><button class="btn sm" id="novaPal">+ Palestra</button></div>
          ${S.palestras.map((p, i) => `<div class="row-item click" data-pal="${i}"><div style="flex:1"><b>${esc(p.t)}</b><div class="mono muted" style="font-size:10.5px">${esc(p.d)}</div></div><span class="tag pill ${p.cor}">${esc(p.st)}</span></div>`).join('')}</div>
        <div class="card"><div class="card-h"><h3>Pessoas e instituições monitoradas</h3></div>
          <div class="grid g2" style="gap:8px">${S.monitorados.map((p, i) => `<div class="row-item click" style="margin:0" data-mon="${i}"><span style="flex:1;${p.st === 'Ativo' ? 'font-weight:500' : 'color:var(--muted)'}">${esc(p.t)}</span>${p.st === 'Ativo' ? '<span class="tag green">Ativo</span>' : '<span class="dim" style="font-size:11px">A definir</span>'}</div>`).join('')}</div></div>
      </div>
      <div class="card"><div class="card-h"><div style="display:flex;gap:10px;align-items:center"><span class="radar-icon">${ico('radar', 16)}</span><div><h3>Radar de eventos · Jan–fev 2027</h3><div class="muted" style="font-size:11.5px">Varredura automática de oportunidades compatíveis com inclusão financeira</div></div></div><button class="tag blue pill" id="refresh" style="cursor:pointer">● Atualização diária</button></div>
        ${S.radar.map((r, i) => `<div class="radar-row"><div><strong>${esc(r.t)}</strong><span class="loc">${esc(r.d)} · ${esc(r.local)}</span></div><div class="muted" style="font-size:12px">${esc(r.desc)}</div>
          <div class="prob"><div style="display:flex;justify-content:space-between"><span>Probabilidade</span><span style="color:${cor[r.prob]}">${r.prob}</span></div><div class="bar"><i style="width:${r.p}%;background:${cor[r.prob]}"></i></div></div>
          <button class="btn sm" data-radar="${i}">Ver ↗</button></div>`).join('')}</div>`;
    $$('[data-radar]').forEach((b) => b.addEventListener('click', () => {
      const r = S.radar[+b.dataset.radar];
      openModal(`<div class="modal-h"><div><span class="label">Radar de eventos</span><h2>${esc(r.t)}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="grid g3" style="margin-bottom:14px"><div class="row-item" style="margin:0;display:block"><span class="label">Data</span><div class="mono">${esc(r.d)}</div></div><div class="row-item" style="margin:0;display:block"><span class="label">Local</span><div>${esc(r.local)}</div></div><div class="row-item" style="margin:0;display:block"><span class="label">Chance de entrar</span><div style="color:${cor[r.prob]}">${r.prob} · ${r.p}%</div></div></div>
        <p class="muted">${esc(r.desc)} Encontrado na varredura de hoje cruzando o tema com o histórico de palestras do Richardson.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Descartar</button><button class="btn primary" id="rIns">Criar demanda de inscrição</button></div>`);
      $('#rIns').addEventListener('click', () => {
        S.demandas.push({ id: nextId(), titulo: `Inscrição: ${r.t}`, area: 'eventos', resp: 'felipe', status: 'afazer', prazo: '2026-12-20', reuniao: null, comentarios: [] });
        save(); closeModal(); toast('Demanda criada para o Felipe em Eventos e palestras.');
      });
    }));
    $$('[data-mon]').forEach((b) => b.addEventListener('click', () => {
      const p = S.monitorados[+b.dataset.mon];
      openModal(`<div class="modal-h"><div><span class="label">Monitoramento</span><h2>${p.st === 'Ativo' ? esc(p.t) : 'Definir quem monitorar'}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="field"><label>Pessoa ou instituição</label><input class="input" id="mT" value="${p.st === 'Ativo' ? esc(p.t) : ''}" placeholder="Ex.: Associação de Educação Financeira"></div>
        <div style="display:flex;justify-content:space-between;gap:8px">${p.st === 'Ativo' ? '<button class="btn ghost" id="mOff" style="color:var(--red)">Parar de monitorar</button>' : '<span></span>'}<div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="mOk">Salvar</button></div></div>`);
      $('#mOk').addEventListener('click', () => { const v = $('#mT').value.trim(); if (!v) return; p.t = v; p.st = 'Ativo'; save(); closeModal(); viewEventos(); toast('Monitoramento ativo. Novidades entram no radar.'); });
      $('#mOff')?.addEventListener('click', () => { p.t = 'Slot monitorado'; p.st = 'A definir'; save(); closeModal(); viewEventos(); });
    }));
    $$('[data-pal]').forEach((b) => b.addEventListener('click', () => {
      const p = S.palestras[+b.dataset.pal];
      const ops = [['Inscrição enviada', 'yellow'], ['Confirmado', 'green'], ['Realizada', 'blue']];
      const i = ops.findIndex((o) => o[0] === p.st); const n = ops[(i + 1) % ops.length];
      p.st = n[0]; p.cor = n[1]; save(); viewEventos(); toast(`“${esc(p.t)}” agora está <b>${p.st}</b>.`);
    }));
    $('#novaPal').addEventListener('click', () => {
      openModal(`<div class="modal-h"><div><span class="label">Palestras</span><h2>Nova palestra</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="grid g2"><div class="field"><label>Evento</label><input class="input" id="pT" placeholder="Ex.: evento C"></div><div class="field"><label>Data</label><input class="input" id="pD" placeholder="dd/mm/aa" value="12/05/27"></div></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="pOk">Adicionar</button></div>`);
      $('#pOk').addEventListener('click', () => { const t = $('#pT').value.trim(); if (!t) return; S.palestras.push({ t, d: $('#pD').value, st: 'Inscrição enviada', cor: 'yellow' }); save(); closeModal(); viewEventos(); });
    });
    $('#refresh').addEventListener('click', () => toast('Radar atualizado hoje às 06:00. Próxima varredura amanhã.', 'info'));
  }

  // ======================================================================
  // TELA 9 · AULAS E CONVIDADOS
  // ======================================================================
  let aulaMes = '2026-12';
  function viewAulas() {
    setTop(title('Aulas e convidados'));
    const [y, m] = aulaMes.split('-').map(Number);
    const rows = S.aulasMes[aulaMes] || (S.aulasMes[aulaMes] = [0, 1, 2, 3].map((i) => ({ d: `${String(1 + i * 7).padStart(2, '0')}/${String(m).padStart(2, '0')}`, tema: 'A definir', conv: 'A definir', st: 'A definir' })));
    $('#view').innerHTML = `
      <div class="grid g3" style="margin-bottom:14px">
        <div class="card"><div class="label" style="color:var(--accent2);margin-bottom:6px">Ao vivo</div><b style="font-size:14px">Terças e quintas · 20h</b><div class="muted" style="font-size:12px">Zoom + Meet com intérpretes</div></div>
        <div class="card"><div class="label" style="color:var(--blue);margin-bottom:6px">Professores</div><div style="display:flex;gap:12px;align-items:center;margin-bottom:4px">${av('pessoaA')}<b>Pessoa A</b>${av('pessoaB')}<b>Pessoa B</b></div><div class="muted" style="font-size:12px">Condução das turmas regulares</div></div>
        <div class="card"><div class="label" style="color:var(--green);margin-bottom:6px">Meta</div><b style="font-size:14px">Richardson sem dar aula à noite</b><div class="muted" style="font-size:12px">Transição assistida com Pessoa A e Pessoa B</div></div>
      </div>
      <div class="card" style="padding:0;margin-bottom:14px"><div class="card-h wrap" style="padding:14px 16px 0"><h3>Aula de terça · convidados do mês</h3><div class="month-nav"><button id="aPrev">‹</button><span>${MESES[m - 1]} ${y}</span><button id="aNext">›</button></div></div>
        <table class="table stack"><thead><tr><th>Data</th><th>Tema</th><th>Convidado(a)</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr data-aula="${i}" style="cursor:pointer"><td class="mono lead-cell">${r.d}</td><td class="main-cell" style="${r.tema === 'A definir' ? 'color:var(--muted)' : 'font-weight:600'}">${esc(r.tema)}</td><td data-label="Convidado(a)" class="${r.conv === 'A definir' ? 'muted' : ''}">${esc(r.conv)}</td><td data-label="Status">${statusTag(r.st)}</td><td class="dim edit-cell" style="text-align:right">editar ›</td></tr>`).join('')}</tbody></table></div>
      <div class="card"><div class="card-h"><span class="label">Parceiros interessados</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${S.parceiros.map((p, i) => `<button class="chip" data-parc="${i}" style="color:var(--text);font-weight:600">${esc(p)}</button>`).join('')}<button class="chip" id="addParc" style="border-style:dashed;color:var(--accent2)">+ Parceiro</button></div></div>`;
    const shift = (k) => { const d = new Date(y, m - 1 + k, 1); aulaMes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; viewAulas(); };
    $('#aPrev').addEventListener('click', () => shift(-1));
    $('#aNext').addEventListener('click', () => shift(1));
    $$('[data-aula]').forEach((tr) => tr.addEventListener('click', () => {
      const r = rows[+tr.dataset.aula];
      openModal(`<div class="modal-h"><div><span class="label">Aula de terça · ${r.d}</span><h2>Editar aula</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="grid g2"><div class="field"><label>Tema</label><input class="input" id="aT" value="${r.tema === 'A definir' ? '' : esc(r.tema)}" placeholder="A definir"></div>
        <div class="field"><label>Convidado(a)</label><input class="input" id="aC" value="${r.conv === 'A definir' ? '' : esc(r.conv)}" placeholder="A definir"></div></div>
        <div class="field"><label>Status</label><select class="input" id="aS">${['A definir', 'A confirmar', 'Feito'].map((s) => `<option ${s === r.st ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <label class="check" style="margin-bottom:14px"><input type="checkbox" id="aDem" checked> Criar demanda “Confirmar pauta com convidado” para o Felipe</label>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="aOk">Salvar</button></div>`);
      $('#aOk').addEventListener('click', () => {
        r.tema = $('#aT').value.trim() || 'A definir'; r.conv = $('#aC').value.trim() || 'A definir'; r.st = $('#aS').value;
        if ($('#aDem').checked && r.conv !== 'A definir' && r.st !== 'Feito') S.demandas.push({ id: nextId(), titulo: `Confirmar pauta com ${r.conv} (${r.d})`, area: 'convidados', resp: 'felipe', status: 'afazer', prazo: '2026-12-18', reuniao: null, comentarios: [] });
        save(); closeModal(); viewAulas(); toast('Aula atualizada.');
      });
    }));
    $$('[data-parc]').forEach((b) => b.addEventListener('click', () => {
      const p = S.parceiros[+b.dataset.parc];
      openModal(`<div class="modal-h"><div><span class="label">Parceiro interessado</span><h2>${esc(p)}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="row-item"><span class="tag green">✓</span>Reclame Aqui conferido · nota boa</div>
        <div class="row-item"><span class="tag blue">i</span>Interesse em patrocinar a aula de terça</div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn" data-close>Fechar</button><button class="btn primary" id="pDem">Criar demanda de proposta</button></div>`);
      $('#pDem').addEventListener('click', () => { S.demandas.push({ id: nextId(), titulo: `Proposta para parceiro ${p}`, area: 'convidados', resp: 'comercial', status: 'afazer', prazo: '2026-12-21', reuniao: null, comentarios: [] }); save(); closeModal(); toast('Demanda criada para o Comercial.'); });
    }));
    $('#addParc').addEventListener('click', () => {
      openModal(`<div class="modal-h"><div><span class="label">Parceiros</span><h2>Novo parceiro interessado</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="field"><label>Nome</label><input class="input" id="npT" placeholder="Ex.: Empresa 6"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="npOk">Adicionar</button></div>`);
      $('#npOk').addEventListener('click', () => { const v = $('#npT').value.trim(); if (!v) return; S.parceiros.push(v); save(); closeModal(); viewAulas(); });
    });
  }

  // ======================================================================
  // TELA 10 · ESPAÇO DO RICHARDSON
  // ======================================================================
  function viewEspaco() {
    setTop(`<span class="lock-ic">${ico('lock', 15)}</span><div><h1 class="page-title">Espaço do Richardson</h1><div class="muted" style="font-size:11px">Área privada · Visível apenas para você</div></div>`);
    $('#view').innerHTML = `<div class="grid split" style="align-items:stretch">
      <div class="card"><div class="card-h" style="border-bottom:1px solid var(--line);padding-bottom:10px"><h3>Bloco de notas</h3><span class="muted" id="saved" style="font-size:11px">Salvo automaticamente</span></div>
        <textarea class="notes" id="notes" placeholder="Escreva ideias, roteiros de palestras ou anotações pessoais...">${esc(S.notas)}</textarea></div>
      <div class="card"><div class="card-h" style="border-bottom:1px solid var(--line);padding-bottom:10px"><h3>To-do</h3><span class="mono muted" style="font-size:11px">${S.todos.length} itens</span></div>
        <div id="todos">${S.todos.map((t, i) => `<div class="todo ${t.ok ? 'done' : ''}" data-td="${i}"><span class="box">${t.ok ? '✓' : ''}</span><span>${esc(t.t)}</span><button class="del" data-del="${i}" title="Remover">✕</button></div>`).join('')}</div>
        <div style="display:flex;gap:8px;margin-top:8px"><input class="input" id="newTd" placeholder="Nova tarefa e Enter"><button class="btn" id="addTd">+</button></div></div></div>`;
    let tm;
    $('#notes').addEventListener('input', (e) => {
      $('#saved').textContent = 'Salvando…';
      clearTimeout(tm); tm = setTimeout(() => { S.notas = e.target.value; save(); $('#saved').textContent = 'Salvo automaticamente'; }, 500);
    });
    $$('[data-td]').forEach((r) => r.addEventListener('click', (e) => {
      if (e.target.dataset.del) { S.todos.splice(+e.target.dataset.del, 1); save(); viewEspaco(); return; }
      const t = S.todos[+r.dataset.td]; t.ok = !t.ok; save(); viewEspaco();
    }));
    const add = () => { const v = $('#newTd').value.trim(); if (!v) return; S.todos.push({ t: v, ok: false }); save(); viewEspaco(); $('#newTd').focus(); };
    $('#addTd').addEventListener('click', add);
    $('#newTd').addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
  }

  // ======================================================================
  // TELA 11 · EQUIPE E ACESSOS
  // ======================================================================
  let painelNovo = true;
  function viewEquipe() {
    setTop(title('Equipe e acessos'));
    const linhas = [
      ['Visão geral & Demandas', 'demandas'], ['Início & Calendário', 'calendario'], ['Aulas e convidados', 'aulas'],
      ['Validações & Reuniões', 'validacoes'], ['Eventos e palestras', 'eventos'], ['Espaço do Richardson', 'espaco'], ['Equipe e acessos', 'equipe'],
    ];
    const ps = Object.keys(S.perfis);
    $('#view').innerHTML = `<div class="grid ${painelNovo ? 'split' : ''}" style="align-items:start">
      <div>
        <div class="card" style="padding:0;margin-bottom:14px"><div class="card-h" style="padding:16px 16px 4px"><h3>Pessoas com acesso</h3><button class="btn primary sm" id="novoAc">+ Novo acesso</button></div>
          <table class="table stack"><thead><tr><th>Pessoa</th><th>Perfil</th><th>Status</th><th></th></tr></thead>
          <tbody>${S.usuarios.map((u, i) => `<tr data-u="${i}" style="cursor:pointer"><td class="main-cell"><b>${esc(u.nome)}</b><div class="dim" style="font-size:11px;overflow-wrap:anywhere">${esc(u.email)}</div></td><td data-label="Perfil" class="muted">${esc(u.cargo)}</td><td data-label="Status">${statusTag(u.status)}</td><td class="dim edit-cell" style="text-align:right">editar ›</td></tr>`).join('')}</tbody></table></div>
        <div class="card" style="padding:0"><div class="card-h wrap" style="padding:16px 16px 4px"><h3>Quem vê o quê</h3><span class="muted" style="font-size:11px">Troque o perfil em “Vendo como” para testar</span></div>
          <div class="table-wrap"><table class="table matrix"><thead><tr><th>Área</th>${ps.map((p) => `<th class="c">${S.perfis[p].nome}</th>`).join('')}</tr></thead>
          <tbody>${linhas.map(([t, k]) => `<tr><td>${t}</td>${ps.map((p) => `<td class="c">${window.ACESSO[p].includes(k) ? '<span style="color:var(--green)">✓</span>' : '<span class="dim">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      </div>
      ${painelNovo ? `<div class="card" style="border-color:rgba(236,91,43,.35)"><div class="card-h" style="border-bottom:1px solid var(--line);padding-bottom:10px"><h3>Novo acesso</h3><button class="close-x" id="fecharNovo">✕</button></div>
        <div class="field"><label>Nome</label><input class="input" id="naN" placeholder="Ex.: Pessoa A"></div>
        <div class="field"><label>E-mail</label><input class="input" id="naE" placeholder="nome@empresa.com.br"></div>
        <div class="field"><label>Perfil</label><select class="input" id="naP">${ps.map((p) => `<option value="${p}" ${p === 'professor' ? 'selected' : ''}>${S.perfis[p].nome}</option>`).join('')}</select></div>
        <div class="field"><label>Áreas liberadas</label><div class="grid g2" style="gap:8px">${S.areas.filter((a) => !a.implantacao).map((a, i) => `<label class="check"><input type="checkbox" ${i === 0 ? 'checked' : ''} data-ar="${a.id}"> ${esc(a.nome)}</label>`).join('')}<label class="check"><input type="checkbox" checked> Demandas</label></div></div>
        <button class="btn primary block" id="naOk">Conceder acesso</button></div>` : ''}</div>`;
    $('#novoAc').addEventListener('click', () => { painelNovo = true; viewEquipe(); $('#naN').focus(); });
    $('#fecharNovo')?.addEventListener('click', () => { painelNovo = false; viewEquipe(); });
    $('#naOk')?.addEventListener('click', () => {
      const n = $('#naN').value.trim(), e = $('#naE').value.trim();
      if (!n) { $('#naN').style.borderColor = 'var(--red)'; $('#naN').focus(); return; }
      const p = $('#naP').value;
      const id = n.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + Date.now().toString().slice(-4);
      S.usuarios.push({ id, nome: n, ini: n.slice(0, 2).toUpperCase(), perfil: p, cargo: S.perfis[p].nome, email: e || `${n.toLowerCase().split(' ')[0]}@empresa.com.br`, status: 'Ativo' });
      S.pessoas[id] = { nome: n, ini: n.slice(0, 2).toUpperCase(), papel: S.perfis[p].nome };
      save(); viewEquipe(); renderUser();
      toast(`Acesso concedido. ${esc(n)} recebeu o convite por e-mail.`);
    });
    $$('[data-u]').forEach((tr) => tr.addEventListener('click', () => {
      const u = S.usuarios[+tr.dataset.u];
      openModal(`<div class="modal-h"><div><span class="label">Acesso</span><h2>${esc(u.nome)}</h2></div><button class="close-x" data-close>✕</button></div>
        <div class="field"><label>Perfil</label><select class="input" id="uP" ${u.id === 'richardson' ? 'disabled' : ''}>${ps.map((p) => `<option value="${p}" ${p === u.perfil ? 'selected' : ''}>${S.perfis[p].nome}</option>`).join('')}</select></div>
        <div class="field"><label>Status</label><select class="input" id="uS" ${u.id === 'richardson' ? 'disabled' : ''}><option ${u.status === 'Ativo' ? 'selected' : ''}>Ativo</option><option ${u.status === 'Suspenso' ? 'selected' : ''}>Suspenso</option></select></div>
        ${u.id === 'richardson' ? '<div class="muted" style="font-size:12px;margin-bottom:12px">O fundador sempre tem acesso total.</div>' : ''}
        <div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="uOk">Salvar</button></div>`);
      $('#uOk').addEventListener('click', () => {
        if (u.id !== 'richardson') { u.perfil = $('#uP').value; u.cargo = S.perfis[u.perfil].nome === 'Equipe' ? 'Equipe' : (u.perfil === 'fundador' ? 'Fundador e CEO' : S.perfis[u.perfil].nome); u.status = $('#uS').value; }
        save(); closeModal(); viewEquipe(); renderUser(); toast('Acesso atualizado.');
      });
    }));
  }

  // ---------- sem acesso ----------
  function viewNegado(sec) {
    setTop('');
    const nome = (NAV.find((n) => n[0] === sec) || [, 'esta área'])[1];
    $('#view').innerHTML = `<div class="card denied"><div class="lock-ic">${ico('lock', 22)}</div><h2 style="margin:0 0 6px">Sem acesso a ${esc(nome)}</h2>
      <p class="muted">O perfil <b>${esc(S.perfis[perfil()].nome)}</b> não vê esta área. Quem libera é o fundador, em Equipe e acessos.</p>
      <a class="btn primary" href="#/inicio">Voltar ao Início</a></div>`;
  }

  // ---------- roteador ----------
  function route() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'visao').split('/');
    const sec = parts[0] === 'area' ? 'visao' : parts[0];
    renderNav(sec); renderUser(); renderNotif();
    setDrawer(false);
    if (!$('#modal').classList.contains('keep')) { onModalClose = null; closeModal(); }
    window.scrollTo(0, 0);
    if (!NAV.find((n) => n[0] === sec)) { location.hash = '#/visao'; return; }
    if (!pode(sec)) return viewNegado(sec);
    ({
      visao: () => (parts[0] === 'area' ? viewArea(parts[1]) : viewVisao()),
      inicio: viewInicio, reunioes: () => viewReunioes(parts[1]), calendario: viewCalendario, demandas: viewDemandas,
      validacoes: () => viewValidacoes(true), eventos: viewEventos, aulas: viewAulas, espaco: viewEspaco, equipe: viewEquipe,
    })[sec]();
  }
  window.addEventListener('hashchange', route);
  route();
})();
