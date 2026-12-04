package br.com.meunegocio360.core.catalogo.domain;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ItemCatalogoRepository {
  Optional<ItemCatalogo> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<ItemCatalogo> findByEmpresaIdAndCodigo(UUID empresaId, String codigo);
  Page<ItemCatalogo> pesquisar(
      UUID empresaId, String nomeOuCodigoQuery, TipoItemCatalogo tipo,
      UUID categoriaId, Boolean ativo, Pageable pageable);
  ItemCatalogo save(ItemCatalogo item);
  void delete(ItemCatalogo item);
}
