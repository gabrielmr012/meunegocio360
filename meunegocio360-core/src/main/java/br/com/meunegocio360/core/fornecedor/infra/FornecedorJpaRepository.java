package br.com.meunegocio360.core.fornecedor.infra;

import br.com.meunegocio360.core.fornecedor.domain.Fornecedor;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface FornecedorJpaRepository extends JpaRepository<Fornecedor, UUID> {
  Optional<Fornecedor> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<Fornecedor> findByEmpresaIdAndDocumento(UUID empresaId, String documento);

  @Query(value = """
      select f from Fornecedor f
      where f.empresaId = :empresaId
        and (:ativo is null or f.ativo = :ativo)
        and (
          (:nomeQuery = '' and :documentoQuery = '')
          or (:nomeQuery <> '' and f.nomeBusca like concat('%', :nomeQuery, '%'))
          or (:documentoQuery <> '' and f.documento like concat('%', :documentoQuery, '%'))
        )
      """,
      countQuery = """
      select count(f) from Fornecedor f
      where f.empresaId = :empresaId
        and (:ativo is null or f.ativo = :ativo)
        and (
          (:nomeQuery = '' and :documentoQuery = '')
          or (:nomeQuery <> '' and f.nomeBusca like concat('%', :nomeQuery, '%'))
          or (:documentoQuery <> '' and f.documento like concat('%', :documentoQuery, '%'))
        )
      """)
  Page<Fornecedor> pesquisar(
      @Param("empresaId") UUID empresaId,
      @Param("ativo") Boolean ativo,
      @Param("nomeQuery") String nomeQuery,
      @Param("documentoQuery") String documentoQuery,
      Pageable pageable);
}
