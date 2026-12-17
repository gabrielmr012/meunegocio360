package br.com.meunegocio360.core.fornecedor.domain;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface FornecedorRepository {
  Fornecedor save(Fornecedor fornecedor);
  void delete(Fornecedor fornecedor);
  Optional<Fornecedor> findByIdAndEmpresaId(UUID id, UUID empresaId);
  Optional<Fornecedor> findByEmpresaIdAndDocumento(UUID empresaId, String documento);
  Page<Fornecedor> pesquisar(UUID empresaId, Boolean ativo, String nomeQuery, String documentoQuery, Pageable pageable);
}
