package br.com.meunegocio360.core.catalogo.infra;

import br.com.meunegocio360.core.catalogo.domain.Categoria;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface CategoriaJpaRepository extends JpaRepository<Categoria, UUID> {
  Optional<Categoria> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<Categoria> findByEmpresaIdAndNomeBusca(UUID empresaId, String nomeBusca);

  @Query(
      value =
          """
          select c from Categoria c
          where c.empresaId = :empresaId
            and (:ativo is null or c.ativo = :ativo)
            and (:nomeQuery = '' or c.nomeBusca like concat('%', :nomeQuery, '%'))
          """,
      countQuery =
          """
          select count(c) from Categoria c
          where c.empresaId = :empresaId
            and (:ativo is null or c.ativo = :ativo)
            and (:nomeQuery = '' or c.nomeBusca like concat('%', :nomeQuery, '%'))
          """)
  Page<Categoria> pesquisar(
      @Param("empresaId") UUID empresaId,
      @Param("ativo") Boolean ativo,
      @Param("nomeQuery") String nomeQuery,
      Pageable pageable);
}
