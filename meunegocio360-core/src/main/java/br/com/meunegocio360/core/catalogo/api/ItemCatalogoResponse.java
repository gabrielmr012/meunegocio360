package br.com.meunegocio360.core.catalogo.api;

import br.com.meunegocio360.core.catalogo.domain.ItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import java.time.Instant;
import java.util.UUID;

public record ItemCatalogoResponse(
    UUID id,
    TipoItemCatalogo tipo,
    String codigo,
    String nome,
    String descricao,
    String unidade,
    String preco,
    CategoriaResumo categoria,
    boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {

  public static ItemCatalogoResponse from(ItemCatalogo item) {
    CategoriaResumo categoria =
        item.getCategoria() == null
            ? null
            : new CategoriaResumo(item.getCategoria().getId(), item.getCategoria().getNome());
    return new ItemCatalogoResponse(
        item.getId(),
        item.getTipo(),
        item.getCodigo(),
        item.getNome(),
        item.getDescricao(),
        item.getUnidade(),
        item.getPreco().setScale(2).toPlainString(),
        categoria,
        item.isAtivo(),
        item.getCriadoEm(),
        item.getAtualizadoEm(),
        item.getVersao());
  }

  public record CategoriaResumo(UUID id, String nome) {}
}
