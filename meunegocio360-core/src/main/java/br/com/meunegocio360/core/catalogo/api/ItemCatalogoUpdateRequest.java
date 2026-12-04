package br.com.meunegocio360.core.catalogo.api;

import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.util.UUID;

public record ItemCatalogoUpdateRequest(
    @NotNull TipoItemCatalogo tipo,
    String codigo,
    @NotBlank String nome,
    String descricao,
    String unidade,
    @NotBlank String preco,
    UUID categoriaId,
    @NotNull @PositiveOrZero Long versao) {}
