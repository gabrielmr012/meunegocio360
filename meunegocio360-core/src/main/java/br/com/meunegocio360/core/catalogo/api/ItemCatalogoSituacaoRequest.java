package br.com.meunegocio360.core.catalogo.api;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record ItemCatalogoSituacaoRequest(
    @NotNull Boolean ativo,
    @NotNull @PositiveOrZero Long versao) {}
