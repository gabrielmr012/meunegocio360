package br.com.meunegocio360.core.fornecedor.api;

import br.com.meunegocio360.core.fornecedor.domain.TipoPessoa;

public record FornecedorUpdateRequest(
    TipoPessoa tipoPessoa,
    String nome,
    String documento,
    String email,
    String telefone,
    Long versao) {}
