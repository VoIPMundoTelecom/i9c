/** Dados institucionais usados nas páginas jurídicas da i9c. */
export const EMPRESA = {
  marca: 'i9c',
  razaoSocial: 'IVM Telecomunicação',
  cnpj: '10.285.037/0001-67',
  endereco: 'Rua Brasílio Itiberê, 3953, Cj. 402, Água Verde, Curitiba/PR, CEP 80240-060',
  telefone: '0800 800 0900',
  whatsapp: 'https://wa.me/558008000900',
  areaCliente: 'https://app.i9c.net.br/',
} as const;

/**
 * App "Minha i9c" (botão "Seu app" do topo no celular, pedido do Fabricio em 15/12/2026).
 * Sem link de loja, o botão abre a área do cliente (app.i9c.net.br, o mesmo portal que o app nativo carrega).
 * Quando o app sair nas lojas, preencher aqui: Android abre a Play Store e iPhone/iPad a App Store (ou TestFlight).
 */
export const APP_I9C = {
  web: EMPRESA.areaCliente,
  android: '', // ex.: https://play.google.com/store/apps/details?id=<pacote>
  ios: '', // ex.: https://apps.apple.com/br/app/<nome>/id<numero> ou https://testflight.apple.com/join/<codigo>
} as const;

/**
 * Encarregado pelo tratamento de dados (DPO) — LGPD art. 41, §1º: identidade e contato devem ser públicos.
 * Definido pelo Fabricio em 24/11/2026 (mesmo encarregado do Grupo IVM nos sites da Voipmundo).
 */
export const DPO = {
  nome: 'Fabricio Mella',
  email: 'ouvidoria@voipmundo.com.br',
} as const;
