package br.com.meunegocio360.core.catalogo.domain;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CategoriaRepository {
  Optional<Categoria> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<Categoria> findByEmpresaIdAndNomeBusca(UUID empresaId, String nomeBusca);
  Page<Categoria> pesquisar(UUID empresaId, Boolean ativo, String nomeQuery, Pageable pageable);
  long countItensVinculados(UUID categoriaId);
  Categoria save(Categoria categoria);
  void delete(Categoria categoria);
}
