package br.com.meunegocio360.core.catalogo.infra;

import br.com.meunegocio360.core.catalogo.domain.ItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface ItemCatalogoJpaRepository extends JpaRepository<ItemCatalogo, UUID> {
  Optional<ItemCatalogo> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<ItemCatalogo> findByEmpresaIdAndCodigo(UUID empresaId, String codigo);
  long countByCategoriaId(UUID categoriaId);

  @Query(
      value =
          """
          select i from ItemCatalogo i
          where i.empresaId = :empresaId
            and (:tipo is null or i.tipo = :tipo)
            and (:categoriaId is null or i.categoria.id = :categoriaId)
            and (:ativo is null or i.ativo = :ativo)
            and (
              :nomeOuCodigoQuery = ''
              or (i.nomeBusca like concat('%', :nomeOuCodigoQuery, '%'))
              or (i.codigo is not null and lower(i.codigo) like concat('%', :nomeOuCodigoQuery, '%'))
            )
          """,
      countQuery =
          """
          select count(i) from ItemCatalogo i
          where i.empresaId = :empresaId
            and (:tipo is null or i.tipo = :tipo)
            and (:categoriaId is null or i.categoria.id = :categoriaId)
            and (:ativo is null or i.ativo = :ativo)
            and (
              :nomeOuCodigoQuery = ''
              or (i.nomeBusca like concat('%', :nomeOuCodigoQuery, '%'))
              or (i.codigo is not null and lower(i.codigo) like concat('%', :nomeOuCodigoQuery, '%'))
            )
          """)
  Page<ItemCatalogo> pesquisar(
      @Param("empresaId") UUID empresaId,
      @Param("nomeOuCodigoQuery") String nomeOuCodigoQuery,
      @Param("tipo") TipoItemCatalogo tipo,
      @Param("categoriaId") UUID categoriaId,
      @Param("ativo") Boolean ativo,
      Pageable pageable);
}
