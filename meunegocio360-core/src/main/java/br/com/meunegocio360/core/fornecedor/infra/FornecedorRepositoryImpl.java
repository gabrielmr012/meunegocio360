package br.com.meunegocio360.core.fornecedor.infra;

import br.com.meunegocio360.core.fornecedor.domain.Fornecedor;
import br.com.meunegocio360.core.fornecedor.domain.FornecedorRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

@Repository
public class FornecedorRepositoryImpl implements FornecedorRepository {
  private final FornecedorJpaRepository jpa;

  public FornecedorRepositoryImpl(FornecedorJpaRepository jpa) {
    this.jpa = jpa;
  }

  public Fornecedor save(Fornecedor fornecedor) { return jpa.save(fornecedor); }
  public void delete(Fornecedor fornecedor) { jpa.delete(fornecedor); }
  public Optional<Fornecedor> findByIdAndEmpresaId(UUID id, UUID empresaId) { return jpa.findByIdAndEmpresaId(id, empresaId); }
  public Optional<Fornecedor> findByEmpresaIdAndDocumento(UUID empresaId, String documento) { return jpa.findByEmpresaIdAndDocumento(empresaId, documento); }
  public Page<Fornecedor> pesquisar(UUID empresaId, Boolean ativo, String nomeQuery, String documentoQuery, Pageable pageable) {
    return jpa.pesquisar(empresaId, ativo, nomeQuery, documentoQuery, pageable);
  }
}
