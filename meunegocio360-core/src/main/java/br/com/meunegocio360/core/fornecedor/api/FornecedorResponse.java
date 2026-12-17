package br.com.meunegocio360.core.fornecedor.api;

import br.com.meunegocio360.core.fornecedor.domain.Fornecedor;
import br.com.meunegocio360.core.fornecedor.domain.TipoPessoa;
import java.time.Instant;
import java.util.UUID;

public record FornecedorResponse(
    UUID id,
    TipoPessoa tipoPessoa,
    String nome,
    String documento,
    String email,
    String telefone,
    boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {
  public static FornecedorResponse from(Fornecedor fornecedor) {
    return new FornecedorResponse(
        fornecedor.getId(), fornecedor.getTipoPessoa(), fornecedor.getNome(),
        fornecedor.getDocumento(), fornecedor.getEmail(), fornecedor.getTelefone(),
        fornecedor.isAtivo(), fornecedor.getCriadoEm(), fornecedor.getAtualizadoEm(),
        fornecedor.getVersao());
  }
}
