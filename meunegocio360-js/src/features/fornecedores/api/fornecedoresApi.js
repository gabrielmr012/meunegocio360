import { apiClient } from '../../../shared/lib/http.js';

export function getFornecedores({ q = '', situacao = 'ATIVO', page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ q, situacao, page: String(page), size: String(size), sort: 'nome' });
  return apiClient(`/fornecedores?${params.toString()}`);
}
export function getFornecedor(id) { return apiClient(`/fornecedores/${id}`); }
export function cadastrarFornecedor(body) { return apiClient('/fornecedores', { method: 'POST', body }); }
export function atualizarFornecedor(id, body) { return apiClient(`/fornecedores/${id}`, { method: 'PUT', body }); }
export function alterarSituacaoFornecedor(id, body) { return apiClient(`/fornecedores/${id}/situacao`, { method: 'PATCH', body }); }
export function excluirFornecedor(id) { return apiClient(`/fornecedores/${id}`, { method: 'DELETE' }); }
