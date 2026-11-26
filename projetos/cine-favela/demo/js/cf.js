/* Cine Favela · redesenho 2026 do TCC (ETEC Heliópolis, equipe AVERY).
   Substitui jQuery, Waypoints, Owl Carousel, CountTo e Magnific Popup do site
   original por JavaScript puro, mantendo os mesmos efeitos.
   Demonstração de portfólio: nada digitado aqui é enviado ou guardado. */
document.documentElement.classList.add('js');

(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu do celular (offcanvas do template original)
  const menuCelular = () => {
    const page = $('#page');
    if (!page || !$('.menu-1')) return;
    const painel = document.createElement('nav');
    painel.id = 'gtco-offcanvas';
    painel.setAttribute('aria-label', 'Menu');
    painel.append($('.menu-1 > ul').cloneNode(true));
    const m2 = $('.menu-2 > ul');
    if (m2) painel.append(m2.cloneNode(true));
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'js-gtco-nav-toggle gtco-nav-toggle gtco-nav-white';
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-controls', 'gtco-offcanvas');
    botao.innerHTML = '<i aria-hidden="true"></i><span class="sr-only">Abrir menu</span>';
    page.prepend(painel);
    page.prepend(botao);
    const fechar = () => {
      document.body.classList.remove('offcanvas', 'overflow');
      botao.classList.remove('active');
      botao.setAttribute('aria-expanded', 'false');
    };
    botao.addEventListener('click', e => {
      e.stopPropagation();
      const abrir = !document.body.classList.contains('offcanvas');
      document.body.classList.toggle('offcanvas', abrir);
      document.body.classList.toggle('overflow', abrir);
      botao.classList.toggle('active', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    });
    document.addEventListener('click', e => {
      if (document.body.classList.contains('offcanvas') && !painel.contains(e.target)) fechar();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
    addEventListener('resize', fechar);
  };

  // Animações de entrada (antes: Waypoints)
  const entradas = () => {
    const caixas = $$('.animate-box');
    const mostrar = (el, atraso) => setTimeout(() => {
      const efeito = el.dataset.animateEffect || 'fadeInUp';
      el.classList.add(efeito, 'animated-fast');
    }, atraso);
    if (calmo || !('IntersectionObserver' in window)) { caixas.forEach(el => el.classList.add('animated-fast', 'sem-movimento')); return; }
    let fila = 0, timer = null;
    const io = new IntersectionObserver(itens => {
      itens.forEach(it => {
        if (!it.isIntersecting) return;
        io.unobserve(it.target);
        mostrar(it.target, fila++ * 160);
        clearTimeout(timer); timer = setTimeout(() => { fila = 0; }, 200);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    caixas.forEach(el => io.observe(el));
  };

  // Contadores (antes: jQuery CountTo, que não rodava no site original)
  const contadores = () => {
    const nums = $$('.js-counter');
    if (!nums.length) return;
    const fmt = new Intl.NumberFormat('pt-BR');
    const rodar = el => {
      const fim = Number(el.dataset.to), dur = Number(el.dataset.speed) || 2500;
      if (calmo) { el.textContent = fmt.format(fim); return; }
      const t0 = performance.now();
      const passo = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(fim * e));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver(itens => itens.forEach(it => {
      if (it.isIntersecting) { io.unobserve(it.target); rodar(it.target); }
    }), { threshold: 0.6 });
    nums.forEach(el => { el.textContent = '0'; io.observe(el); });
  };

  // Depoimentos (antes: Owl Carousel)
  const carrossel = () => {
    const raiz = $('.owl-carousel-fullwidth');
    if (!raiz) return;
    const itens = $$('.item', raiz);
    raiz.classList.add('cf-carrossel');
    const trilho = document.createElement('div');
    trilho.className = 'cf-trilho';
    itens.forEach(i => trilho.append(i));
    raiz.append(trilho);
    const controles = document.createElement('div');
    controles.className = 'owl-controls';
    const pontos = document.createElement('div');
    pontos.className = 'owl-dots';
    controles.append(pontos);
    raiz.append(controles);
    let atual = 0, timer = null;
    const ir = n => {
      atual = (n + itens.length) % itens.length;
      trilho.style.transform = `translateX(${-100 * atual}%)`;
      itens.forEach((it, k) => { it.setAttribute('aria-hidden', String(k !== atual)); });
      $$('.owl-dot', pontos).forEach((d, k) => { d.classList.toggle('active', k === atual); d.setAttribute('aria-current', k === atual ? 'true' : 'false'); });
    };
    itens.forEach((_, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'owl-dot';
      b.innerHTML = `<span></span><b class="sr-only">Depoimento ${k + 1}</b>`;
      b.addEventListener('click', () => { ir(k); parar(); });
      pontos.append(b);
    });
    const tocar = () => { if (!calmo) timer = setInterval(() => ir(atual + 1), 7000); };
    const parar = () => { clearInterval(timer); timer = null; };
    raiz.addEventListener('mouseenter', parar);
    raiz.addEventListener('mouseleave', () => { if (!timer) tocar(); });
    raiz.addEventListener('focusin', parar);
    // deslizar no celular
    let x0 = null;
    raiz.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; parar(); }, { passive: true });
    raiz.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) ir(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    ir(0); tocar();
  };

  // Abas da seção Novidades
  const abas = () => {
    const caixa = $('.gtco-tabs');
    if (!caixa) return;
    const links = $$('.gtco-tab-nav a', caixa);
    const lista = $('.gtco-tab-nav', caixa);
    lista.setAttribute('role', 'tablist');
    const ativar = (a, foco) => {
      const n = a.dataset.tab;
      links.forEach(l => {
        const sim = l === a;
        l.closest('li').classList.toggle('active', sim);
        l.setAttribute('aria-selected', String(sim));
        l.tabIndex = sim ? 0 : -1;
      });
      $$('.tab-content', caixa).forEach(c => {
        const sim = c.dataset.tabContent === n;
        c.classList.toggle('active', sim);
        c.hidden = !sim;
        if (sim && !calmo) { c.classList.remove('fadeIn'); void c.offsetWidth; c.classList.add('animated-fast', 'fadeIn'); }
      });
      if (foco) a.focus();
    };
    links.forEach((a, k) => {
      a.setAttribute('role', 'tab');
      a.id = 'aba-' + a.dataset.tab;
      const painel = $(`.tab-content[data-tab-content="${a.dataset.tab}"]`, caixa);
      painel.setAttribute('role', 'tabpanel');
      painel.setAttribute('aria-labelledby', a.id);
      a.addEventListener('click', e => { e.preventDefault(); ativar(a); });
      a.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); ativar(links[(k + d + links.length) % links.length], true); }
      });
    });
    ativar(links.find(l => l.closest('li').classList.contains('active')) || links[0]);
  };

  // Voltar ao topo
  const topo = () => {
    const caixa = $('.js-top');
    if (!caixa) return;
    $('.js-gotop', caixa).addEventListener('click', e => {
      e.preventDefault();
      scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' });
      const alvo = $('#conteudo') || document.body;
      alvo.focus({ preventScroll: true });
    });
    const ver = () => caixa.classList.toggle('active', scrollY > 200);
    addEventListener('scroll', ver, { passive: true }); ver();
  };

  // Reserva de cadeiras (Eventos): a funcionalidade principal pedida pela ONG
  const reservas = () => {
    const dialogo = $('#reserva');
    if (!dialogo) return;
    const titulo = $('[data-reserva-titulo]', dialogo), grade = $('[data-assentos]', dialogo);
    const status = $('[data-reserva-status]', dialogo), confirmar = $('[data-reserva-confirmar]', dialogo);
    const FILAS = 'ABCDEF', POR_FILA = 10, MAX = 4;
    let escolhidos = new Set(), origem = null;
    const ocupados = nome => {
      let h = 0; for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const s = new Set();
      for (let i = 0; i < 18; i++) { h = (h * 1103515245 + 12345) >>> 0; s.add(h % (FILAS.length * POR_FILA)); }
      return s;
    };
    const atualizar = () => {
      const n = escolhidos.size;
      status.textContent = n === 0 ? `Escolha até ${MAX} cadeiras.` : `${n} cadeira${n > 1 ? 's' : ''} escolhida${n > 1 ? 's' : ''}: ${[...escolhidos].join(', ')}.`;
      confirmar.disabled = n === 0;
    };
    const abrir = botao => {
      origem = botao;
      const nome = botao.dataset.sessao;
      titulo.textContent = nome;
      escolhidos = new Set(); grade.innerHTML = '';
      const occ = ocupados(nome);
      for (let f = 0; f < FILAS.length; f++) {
        for (let c = 1; c <= POR_FILA; c++) {
          const id = `${FILAS[f]}${c}`, b = document.createElement('button');
          b.type = 'button'; b.className = 'assento'; b.textContent = id;
          if (occ.has(f * POR_FILA + c - 1)) { b.disabled = true; b.setAttribute('aria-label', `${id}, ocupada`); }
          else { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Cadeira ${id}`); }
          b.addEventListener('click', () => {
            if (escolhidos.has(id)) { escolhidos.delete(id); b.setAttribute('aria-pressed', 'false'); }
            else if (escolhidos.size < MAX) { escolhidos.add(id); b.setAttribute('aria-pressed', 'true'); }
            else { status.textContent = `Você já escolheu ${MAX} cadeiras. Desmarque uma para trocar.`; return; }
            atualizar();
          });
          grade.append(b);
        }
      }
      atualizar();
      dialogo.showModal();
    };
    $$('[data-sessao]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); abrir(b); }));
    $$('[data-reserva-fechar]', dialogo).forEach(b => b.addEventListener('click', () => dialogo.close()));
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
    dialogo.addEventListener('close', () => { if (origem) origem.focus(); });
    confirmar.addEventListener('click', () => {
      status.textContent = `Reserva simulada: ${[...escolhidos].join(', ')}. No site real, a ONG receberia a lista de presença da sessão.`;
      confirmar.disabled = true;
      $$('.assento', grade).forEach(b => { if (b.getAttribute('aria-pressed') === 'true') { b.disabled = true; b.classList.add('reservado'); } });
    });
  };

  // Formulários: só simulam
  const formularios = () => {
    $$('form[data-simulado]').forEach(form => {
      const aviso = $('[data-form-status]', form);
      form.addEventListener('submit', e => {
        e.preventDefault();
        const nome = form.elements.nome;
        if (nome && !nome.value.trim()) { aviso.textContent = 'Escreva seu nome para simular a inscrição.'; nome.focus(); return; }
        const primeiro = nome ? nome.value.trim().split(/\s+/)[0] : '';
        aviso.textContent = `Obrigado${primeiro ? ', ' + primeiro : ''}! Isto é só uma simulação: nenhum dado foi enviado nem guardado.`;
        form.reset();
      });
    });
  };

  // Login/Cadastro: o painel que desliza (LC.js original, corrigido)
  const login = () => {
    const entrar = $('#signin'), cadastrar = $('#signup');
    if (!entrar || !cadastrar) return;
    const raiz = $('.lc');
    const modo = m => {
      raiz.classList.remove('sign-in-js', 'sign-up-js');
      raiz.classList.add(m === 'entrar' ? 'sign-in-js' : 'sign-up-js');
      $$('.content', raiz).forEach(c => {
        const visivel = (m === 'entrar') === c.classList.contains('second-content');
        c.toggleAttribute('inert', !visivel);
        c.setAttribute('aria-hidden', String(!visivel));
      });
      const alvo = $(m === 'entrar' ? '.second-content .title-second' : '.first-content .title-second', raiz);
      if (alvo) alvo.focus({ preventScroll: true });
    };
    entrar.addEventListener('click', () => modo('entrar'));
    cadastrar.addEventListener('click', () => modo('cadastrar'));
    $('.second-content').toggleAttribute('inert', true);
    $('.second-content').setAttribute('aria-hidden', 'true');
  };

  // VLibras: o site original já tinha o tradutor de Libras do Governo Federal
  const vlibras = () => {
    const caixa = document.createElement('div');
    caixa.setAttribute('vw', ''); caixa.className = 'enabled';
    caixa.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.append(caixa);
    const s = document.createElement('script');
    s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    s.onload = () => { try { new window.VLibras.Widget('https://vlibras.gov.br/app'); window.dispatchEvent(new Event('load')); } catch { /* sem rede */ } }; // o widget se monta no evento load, que já aconteceu
    document.body.append(s);
  };

  document.addEventListener('DOMContentLoaded', () => {
    menuCelular(); entradas(); contadores(); carrossel(); abas(); topo(); reservas(); formularios(); login(); vlibras();
  });
})();
