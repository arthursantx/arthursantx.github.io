/* Cine Favela · demonstração. Nada é enviado para servidor nenhum. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const raiz = document.documentElement;

  // Tema claro/escuro (o site original do TCC já tinha modo escuro)
  const tema = $('[data-tema]');
  const aplicarTema = claro => {
    if (claro) raiz.setAttribute('data-tema', 'claro'); else raiz.removeAttribute('data-tema');
    tema.setAttribute('aria-pressed', String(claro));
    tema.querySelector('.tema-rotulo').textContent = claro ? 'Modo escuro' : 'Modo claro';
  };
  let salvo = null;
  try { salvo = localStorage.getItem('cf-tema'); } catch { /* sem armazenamento */ }
  aplicarTema(salvo === 'claro');
  tema.addEventListener('click', () => {
    const claro = !raiz.hasAttribute('data-tema');
    aplicarTema(claro);
    try { localStorage.setItem('cf-tema', claro ? 'claro' : 'escuro'); } catch { /* ok */ }
  });

  // Menu no celular
  const menu = $('[data-menu]'), botaoMenu = $('[data-menu-botao]');
  botaoMenu.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
  });
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) { menu.classList.remove('aberto'); botaoMenu.setAttribute('aria-expanded', 'false'); }
  });

  // Reserva de cadeiras (demonstração local)
  const caixa = $('[data-reserva]'), titulo = $('[data-reserva-titulo]'), grade = $('[data-assentos]');
  const status = $('[data-reserva-status]'), confirmar = $('[data-reserva-confirmar]');
  const FILAS = 'ABCDEF', POR_FILA = 10, MAX = 4;
  let escolhidos = new Set(), botaoSessao = null;

  // Ocupação estável por sessão (pseudoaleatória), só para ilustrar
  const ocupados = nome => {
    let h = 0; for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const s = new Set();
    for (let i = 0; i < 18; i++) { h = (h * 1103515245 + 12345) >>> 0; s.add(h % (FILAS.length * POR_FILA)); }
    return s;
  };
  const atualizar = () => {
    const n = escolhidos.size;
    status.textContent = n === 0 ? `Escolha até ${MAX} cadeiras.` : `${n} cadeira${n > 1 ? 's' : ''}: ${[...escolhidos].join(', ')}.`;
    confirmar.disabled = n === 0;
  };
  const abrir = btn => {
    if (botaoSessao) botaoSessao.setAttribute('aria-pressed', 'false');
    botaoSessao = btn; btn.setAttribute('aria-pressed', 'true');
    const nome = btn.dataset.sessao;
    titulo.textContent = nome;
    escolhidos = new Set(); grade.innerHTML = '';
    const occ = ocupados(nome);
    for (let f = 0; f < FILAS.length; f++) {
      for (let c = 1; c <= POR_FILA; c++) {
        const id = `${FILAS[f]}${c}`, idx = f * POR_FILA + c - 1;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'assento'; b.textContent = id;
        if (occ.has(idx)) { b.disabled = true; b.setAttribute('aria-label', `${id}, ocupada`); }
        else { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Cadeira ${id}`); }
        b.addEventListener('click', () => {
          if (escolhidos.has(id)) { escolhidos.delete(id); b.setAttribute('aria-pressed', 'false'); }
          else if (escolhidos.size < MAX) { escolhidos.add(id); b.setAttribute('aria-pressed', 'true'); }
          else { status.textContent = `Você já escolheu ${MAX} cadeiras. Desmarque uma para trocar.`; return; }
          atualizar();
        });
        grade.appendChild(b);
      }
    }
    caixa.hidden = false; atualizar(); titulo.focus();
  };
  document.querySelectorAll('[data-sessao]').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => abrir(b));
  });
  $('[data-reserva-fechar]').addEventListener('click', () => {
    caixa.hidden = true; if (botaoSessao) { botaoSessao.setAttribute('aria-pressed', 'false'); botaoSessao.focus(); }
  });
  confirmar.addEventListener('click', () => {
    status.textContent = `Reserva simulada para ${[...escolhidos].join(', ')}. Na versão real, a ONG receberia a lista de presença da sessão.`;
    confirmar.disabled = true;
  });

  // Formulário de voluntariado: só simula
  const form = $('[data-form]'), fs = $('[data-form-status]');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    if (!nome) { fs.textContent = 'Escreva seu nome para simular a inscrição.'; form.nome.focus(); return; }
    fs.textContent = `Obrigado, ${nome.split(' ')[0]}! Esta é só uma simulação: nenhum dado foi enviado.`;
    form.reset();
  });
})();
