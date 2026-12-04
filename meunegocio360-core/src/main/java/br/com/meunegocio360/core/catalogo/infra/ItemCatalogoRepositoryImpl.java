package br.com.meunegocio360.core.catalogo.infra;

import br.com.meunegocio360.core.catalogo.domain.ItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.ItemCatalogoRepository;
import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

@Repository
class ItemCatalogoRepositoryImpl implements ItemCatalogoRepository {
  private final ItemCatalogoJpaRepository jpaRepository;

  ItemCatalogoRepositoryImpl(ItemCatalogoJpaRepository jpaRepository) {
    this.jpaRepository = jpaRepository;
  }

  @Override
  public Optional<ItemCatalogo> findByIdAndEmpresaId(UUID id, UUID empresaId) {
    return jpaRepository.findByIdAndEmpresaId(id, empresaId);
  }

  @Override
  public Optional<ItemCatalogo> findByEmpresaIdAndCodigo(UUID empresaId, String codigo) {
    return jpaRepository.findByEmpresaIdAndCodigo(empresaId, codigo);
  }

  @Override
  public Page<ItemCatalogo> pesquisar(
      UUID empresaId, String nomeOuCodigoQuery, TipoItemCatalogo tipo,
      UUID categoriaId, Boolean ativo, Pageable pageable) {
    return jpaRepository.pesquisar(
        empresaId, nomeOuCodigoQuery, tipo, categoriaId, ativo, pageable);
  }

  @Override
  public ItemCatalogo save(ItemCatalogo item) {
    return jpaRepository.saveAndFlush(item);
  }

  @Override
  public void delete(ItemCatalogo item) {
    jpaRepository.delete(item);
    jpaRepository.flush();
  }
}
