package br.com.meunegocio360.core.catalogo.api;

import br.com.meunegocio360.core.catalogo.domain.Categoria;
import java.time.Instant;
import java.util.UUID;

public record CategoriaResponse(
    UUID id,
    String nome,
    boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {

  public static CategoriaResponse from(Categoria categoria) {
    return new CategoriaResponse(
        categoria.getId(),
        categoria.getNome(),
        categoria.isAtivo(),
        categoria.getCriadoEm(),
        categoria.getAtualizadoEm(),
        categoria.getVersao());
  }
}
