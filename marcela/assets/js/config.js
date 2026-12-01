/*
 * CONFIGURAÇÃO DO SITE — Marcela Pinheiro
 * ---------------------------------------------------------------
 * Único arquivo que muda quando o site trocar de endereço ou de
 * ferramenta de captura. O resto do site lê daqui.
 *
 * leadEndpoint : URL do Web App do Google Apps Script
 *                (ver _backend/captura-leads-marcela.gs e LEIA-ME.md)
 *                Vazio = formulário mostra aviso e oferece o Instagram.
 * whatsapp     : só números, com DDI e DDD (ex: '5511999999999').
 *                Vazio = botão de WhatsApp não aparece.
 * siteUrl      : endereço público final (usado em links de partilha).
 */
window.SITE_CONFIG = {
  leadEndpoint: 'https://script.google.com/macros/s/AKfycbw-JgAs3xZlBymfVaFhFhb1SQojon7OKdQQKZi49ObcBGymE7JWkaH1AFgfUXuHouTA/exec',
  whatsapp: '5511976150563',
  instagram: 'https://www.instagram.com/marcelapinheirogf/',
  instagramHandle: '@marcelapinheirogf',
  siteUrl: 'https://aletadeu12.github.io/paineis-mkt/marcela/'
};
