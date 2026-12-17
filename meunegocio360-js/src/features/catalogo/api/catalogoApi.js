import { apiClient } from '../../../shared/lib/http.js';

export function getCategorias({ q = '', situacao = 'ATIVO', page = 0, size = 100 } = {}) {
  const params = new URLSearchParams({ q, situacao, page: String(page), size: String(size), sort: 'nome' });
  return apiClient(`/categorias?${params.toString()}`);
}
export function getCategoria(id) { return apiClient(`/categorias/${id}`); }
export function cadastrarCategoria(body) { return apiClient('/categorias', { method: 'POST', body }); }
export function atualizarCategoria(id, body) { return apiClient(`/categorias/${id}`, { method: 'PUT', body }); }
export function alterarSituacaoCategoria(id, body) { return apiClient(`/categorias/${id}/situacao`, { method: 'PATCH', body }); }
export function excluirCategoria(id) { return apiClient(`/categorias/${id}`, { method: 'DELETE' }); }

export function getItensCatalogo({ q = '', tipo = '', categoriaId = '', situacao = 'ATIVO', page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ q, situacao, page: String(page), size: String(size), sort: 'nome' });
  if (tipo) params.set('tipo', tipo);
  if (categoriaId) params.set('categoriaId', categoriaId);
  return apiClient(`/itens-catalogo?${params.toString()}`);
}
export function getItemCatalogo(id) { return apiClient(`/itens-catalogo/${id}`); }
export function cadastrarItemCatalogo(body) { return apiClient('/itens-catalogo', { method: 'POST', body }); }
export function atualizarItemCatalogo(id, body) { return apiClient(`/itens-catalogo/${id}`, { method: 'PUT', body }); }
export function alterarSituacaoItemCatalogo(id, body) { return apiClient(`/itens-catalogo/${id}/situacao`, { method: 'PATCH', body }); }
export function excluirItemCatalogo(id) { return apiClient(`/itens-catalogo/${id}`, { method: 'DELETE' }); }
