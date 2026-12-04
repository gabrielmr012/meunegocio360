package br.com.meunegocio360.core.catalogo.infra;

import br.com.meunegocio360.core.catalogo.domain.Categoria;
import br.com.meunegocio360.core.catalogo.domain.CategoriaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

@Repository
class CategoriaRepositoryImpl implements CategoriaRepository {
  private final CategoriaJpaRepository categoriaJpaRepository;
  private final ItemCatalogoJpaRepository itemJpaRepository;

  CategoriaRepositoryImpl(
      CategoriaJpaRepository categoriaJpaRepository,
      ItemCatalogoJpaRepository itemJpaRepository) {
    this.categoriaJpaRepository = categoriaJpaRepository;
    this.itemJpaRepository = itemJpaRepository;
  }

  @Override
  public Optional<Categoria> findByIdAndEmpresaId(UUID id, UUID empresaId) {
    return categoriaJpaRepository.findByIdAndEmpresaId(id, empresaId);
  }

  @Override
  public Optional<Categoria> findByEmpresaIdAndNomeBusca(UUID empresaId, String nomeBusca) {
    return categoriaJpaRepository.findByEmpresaIdAndNomeBusca(empresaId, nomeBusca);
  }

  @Override
  public Page<Categoria> pesquisar(
      UUID empresaId, Boolean ativo, String nomeQuery, Pageable pageable) {
    return categoriaJpaRepository.pesquisar(empresaId, ativo, nomeQuery, pageable);
  }

  @Override
  public long countItensVinculados(UUID categoriaId) {
    return itemJpaRepository.countByCategoriaId(categoriaId);
  }

  @Override
  public Categoria save(Categoria categoria) {
    return categoriaJpaRepository.saveAndFlush(categoria);
  }

  @Override
  public void delete(Categoria categoria) {
    categoriaJpaRepository.delete(categoria);
    categoriaJpaRepository.flush();
  }
}
