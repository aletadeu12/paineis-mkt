/* Marcela Pinheiro · site.js — sem dependências */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- ano no rodapé ---------- */
  $$('.js-ano').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- links de Instagram vindos do config ---------- */
  if (CFG.instagram) $$('[data-ig]').forEach(function (a) { a.href = CFG.instagram; });

  /* ---------- WhatsApp (só aparece se configurado) ---------- */
  if (CFG.whatsapp) {
    $$('.js-wa').forEach(function (a) {
      a.href = 'https://wa.me/' + CFG.whatsapp + '?text=' +
        encodeURIComponent('Olá, Marcela! Vim pelo seu site e quero conversar sobre o acompanhamento financeiro.');
      a.target = '_blank'; a.rel = 'noopener';
      a.hidden = false;
    });
  }

  /* ---------- topo com borda ao rolar + barra fixa no celular ---------- */
  var topo = $('.topo'), barra = $('.barra-cta'), contato = $('#contato'), hero = $('.hero');
  var contatoVisivel = false;
  var waFlut = CFG.whatsapp ? $('.wa-flutuante') : null;
  function aoRolar() {
    var y = window.scrollY || window.pageYOffset;
    if (topo) topo.classList.toggle('is-rolado', y > 8);
    if (barra && hero) {
      var passouHero = y > hero.offsetTop + hero.offsetHeight - 120;
      barra.classList.toggle('is-visivel', passouHero && !contatoVisivel);
    }
    if (waFlut && hero) waFlut.classList.toggle('is-visivel', y > hero.offsetTop + hero.offsetHeight - 200);
  }
  if ('IntersectionObserver' in window && contato) {
    new IntersectionObserver(function (e) { contatoVisivel = e[0].isIntersecting; aoRolar(); }, { threshold: 0.05 }).observe(contato);
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ---------- entrada suave das seções ---------- */
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduz) {
    var alvos = $$('.card, .etapa, .projeto, .sobre, .preco, .faq details');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visto'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    alvos.forEach(function (el) { el.classList.add('revelar'); io.observe(el); });
  }

  /* ---------- botões que pré-escolhem o assunto do formulário ---------- */
  var selAssunto = $('#f-assunto');
  var origemClique = '';
  $$('[data-assunto]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-assunto');
      if (selAssunto && v) selAssunto.value = v;
      origemClique = (a.closest('section, header, div.barra-cta') || {}).id || a.className;
    });
  });

  /* ---------- UTMs e origem (para saber de onde veio o lead) ---------- */
  var params = new URLSearchParams(window.location.search);
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  try {
    var guardado = JSON.parse(sessionStorage.getItem('mp_utm') || '{}');
    UTM_KEYS.forEach(function (k) { if (params.get(k)) guardado[k] = params.get(k); });
    sessionStorage.setItem('mp_utm', JSON.stringify(guardado));
  } catch (e) { /* navegador sem storage: segue sem UTM guardada */ }
  function lerUtm() {
    var o = {};
    try { o = JSON.parse(sessionStorage.getItem('mp_utm') || '{}'); } catch (e) {}
    UTM_KEYS.forEach(function (k) { if (!o[k] && params.get(k)) o[k] = params.get(k); });
    return o;
  }

  /* ---------- máscara simples de WhatsApp ---------- */
  var tel = $('#f-whats');
  if (tel) tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 11);
    var f = d;
    if (d.length > 2) f = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) f = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    tel.value = f;
  });

  /* ---------- envio do formulário ---------- */
  var form = $('#form-lead');
  if (!form) return;
  var erro = $('.form__erro', form), ok = $('.form__ok', form), btn = $('button[type=submit]', form);

  function mostrarErro(msg, campo) {
    erro.textContent = msg; erro.hidden = false;
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  }
  $$('input, select, textarea', form).forEach(function (c) {
    c.addEventListener('input', function () { c.removeAttribute('aria-invalid'); erro.hidden = true; });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    erro.hidden = true;
    var fd = new FormData(form);

    if (fd.get('site')) return; // robô preencheu a armadilha

    var nome = (fd.get('nome') || '').trim();
    var whats = (fd.get('whatsapp') || '').replace(/\D/g, '');
    var email = (fd.get('email') || '').trim();
    if (nome.length < 2) return mostrarErro('Conte como podemos chamar você.', $('#f-nome'));
    if (whats.length < 10) return mostrarErro('Confira o WhatsApp com DDD, por favor.', $('#f-whats'));
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarErro('Esse e-mail parece incompleto.', $('#f-email'));
    if (!fd.get('consentimento')) return mostrarErro('Para entrarmos em contato, marque a autorização.', $('input[name=consentimento]', form));

    var dados = {
      nome: nome,
      whatsapp: whats,
      email: email,
      assunto: fd.get('assunto') || '',
      momento: fd.get('momento') || '',
      mensagem: (fd.get('mensagem') || '').trim(),
      consentimento: 'sim',
      origem_clique: origemClique,
      pagina: window.location.href.split('#')[0],
      referrer: document.referrer || '',
      enviado_em: new Date().toISOString()
    };
    var utm = lerUtm();
    UTM_KEYS.forEach(function (k) { dados[k] = utm[k] || ''; });

    if (!CFG.leadEndpoint) {
      return mostrarErro('O formulário está em configuração. Enquanto isso, chame a Marcela no Instagram ' + (CFG.instagramHandle || '') + '.');
    }

    btn.disabled = true; btn.textContent = 'Enviando…';
    // text/plain evita a pré-verificação CORS do Google Apps Script
    fetch(CFG.leadEndpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(dados)
    }).then(function () {
      form.classList.add('is-enviado');
      ok.hidden = false; ok.focus();
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { assunto: dados.assunto });
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'Enviar e começar a conversa';
      mostrarErro('Não conseguimos enviar agora. Tente de novo em instantes ou chame no Instagram ' + (CFG.instagramHandle || '') + '.');
    });
  });
})();
