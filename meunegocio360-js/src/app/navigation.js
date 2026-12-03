import { PERFIS } from '../shared/lib/perfis.js';

export const navigationItems = Object.freeze([
  Object.freeze({
    label: 'Início',
    to: '/',
    allowedProfiles: Object.freeze([
      PERFIS.ADMIN,
      PERFIS.OPERADOR_COMERCIAL,
      PERFIS.OPERADOR_FINANCEIRO,
    ]),
  }),
  Object.freeze({
    label: 'Clientes',
    to: '/clientes',
    allowedProfiles: Object.freeze([PERFIS.ADMIN, PERFIS.OPERADOR_COMERCIAL]),
  }),
  Object.freeze({
    label: 'Fornecedores',
    to: '/fornecedores',
    allowedProfiles: Object.freeze([PERFIS.ADMIN, PERFIS.OPERADOR_FINANCEIRO]),
  }),
  Object.freeze({
    label: 'Catálogo',
    to: '/catalogo',
    allowedProfiles: Object.freeze([PERFIS.ADMIN, PERFIS.OPERADOR_COMERCIAL]),
  }),
  Object.freeze({
    label: 'Empresa',
    to: '/empresa',
    allowedProfiles: Object.freeze([
      PERFIS.ADMIN,
      PERFIS.OPERADOR_COMERCIAL,
      PERFIS.OPERADOR_FINANCEIRO,
    ]),
  }),
]);

export function getNavigationItems(profile, empresaAtiva) {
  if (!empresaAtiva) {
    if (profile === PERFIS.ADMIN) {
      return Object.freeze([
        Object.freeze({
          label: 'Cadastrar empresa',
          to: '/empresa/cadastro',
          allowedProfiles: Object.freeze([PERFIS.ADMIN]),
        }),
      ]);
    }
    return Object.freeze([]);
  }

  return navigationItems.filter((item) => item.allowedProfiles.includes(profile));
}
