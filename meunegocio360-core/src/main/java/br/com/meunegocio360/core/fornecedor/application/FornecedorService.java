package br.com.meunegocio360.core.fornecedor.application;

import br.com.meunegocio360.core.empresa.application.EmpresaAtiva;
import br.com.meunegocio360.core.fornecedor.api.FornecedorRequest;
import br.com.meunegocio360.core.fornecedor.api.FornecedorSituacaoRequest;
import br.com.meunegocio360.core.fornecedor.api.FornecedorUpdateRequest;
import br.com.meunegocio360.core.fornecedor.domain.Fornecedor;
import br.com.meunegocio360.core.fornecedor.domain.FornecedorRepository;
import br.com.meunegocio360.core.fornecedor.domain.TipoPessoa;
import br.com.meunegocio360.core.fornecedor.domain.VerificadorVinculoFornecedor;
import br.com.meunegocio360.core.shared.validation.DocumentoValidator;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class FornecedorService {
  private static final Pattern EMAIL_PATTERN = Pattern.compile(
      "^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9]{2,})+$");
  private final FornecedorRepository repository;
  private final EmpresaAtiva empresaAtiva;
  private final List<VerificadorVinculoFornecedor> verificadores;

  public FornecedorService(FornecedorRepository repository, EmpresaAtiva empresaAtiva,
      List<VerificadorVinculoFornecedor> verificadores) {
    this.repository = repository;
    this.empresaAtiva = empresaAtiva;
    this.verificadores = verificadores;
  }

  @Transactional
  public Fornecedor cadastrar(FornecedorRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    Dados dados = validarDados(request.tipoPessoa(), request.nome(), request.documento(), request.email(), request.telefone());
    if (repository.findByEmpresaIdAndDocumento(empresaId, dados.documento()).isPresent()) {
      throw new SupplierDocumentDuplicateException();
    }
    return salvarTraduzindoIntegridade(new Fornecedor(empresaId, dados.tipoPessoa(), dados.nome(), dados.documento(), dados.email(), dados.telefone()));
  }

  public Page<Fornecedor> listar(String q, String situacao, int page, int size, String sort) {
    UUID empresaId = empresaAtiva.resolverId();
    if (page < 0) throw new ValidationException("page", "deve ser maior ou igual a zero");
    if (size < 1 || size > 100) throw new ValidationException("size", "deve estar entre 1 e 100");
    String busca = q == null ? null : q.trim();
    if (busca != null && busca.length() > 150) throw new ValidationException("q", "deve conter no máximo 150 caracteres");
    if (busca != null && busca.isEmpty()) busca = null;
    String nomeQuery = busca == null ? "" : Normalizer.normalize(busca, Normalizer.Form.NFD).replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT);
    String documentoQuery = DocumentoValidator.somenteDigitos(busca);
    String valorSituacao = situacao == null ? "ATIVO" : situacao.trim().toUpperCase(Locale.ROOT);
    Boolean ativo = switch (valorSituacao) {
      case "ATIVO" -> true;
      case "INATIVO" -> false;
      case "TODOS" -> null;
      default -> throw new ValidationException("situacao", "deve ser ATIVO, INATIVO ou TODOS");
    };
    String campo = sort == null ? "nome" : sort.trim().split(",")[0].trim();
    if (!campo.equals("nome") && !campo.equals("criadoEm")) throw new ValidationException("sort", "deve ser nome ou criadoEm");
    Sort.Direction direcao = Sort.Direction.ASC;
    if (sort != null && sort.contains(",")) {
      try { direcao = Sort.Direction.fromString(sort.substring(sort.indexOf(',') + 1).trim()); }
      catch (IllegalArgumentException ex) { throw new ValidationException("sort", "direção deve ser asc ou desc"); }
    }
    return repository.pesquisar(empresaId, ativo, nomeQuery, documentoQuery, PageRequest.of(page, size, Sort.by(direcao, campo)));
  }

  public Fornecedor consultar(UUID id) { return buscarNaEmpresa(id, empresaAtiva.resolverId()); }

  @Transactional
  public Fornecedor atualizar(UUID id, FornecedorUpdateRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    Fornecedor fornecedor = buscarNaEmpresa(id, empresaId);
    validarVersao(fornecedor, request.versao());
    Dados dados = validarDados(request.tipoPessoa(), request.nome(), request.documento(), request.email(), request.telefone());
    repository.findByEmpresaIdAndDocumento(empresaId, dados.documento())
        .filter(outro -> !outro.getId().equals(fornecedor.getId()))
        .ifPresent(ignored -> { throw new SupplierDocumentDuplicateException(); });
    fornecedor.atualizar(dados.tipoPessoa(), dados.nome(), dados.documento(), dados.email(), dados.telefone());
    return salvarTraduzindoIntegridade(fornecedor);
  }

  @Transactional
  public Fornecedor alterarSituacao(UUID id, FornecedorSituacaoRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    Fornecedor fornecedor = buscarNaEmpresa(id, empresaId);
    validarVersao(fornecedor, request.versao());
    if (request.ativo() == null) throw new ValidationException("ativo", "é obrigatório");
    fornecedor.alterarSituacao(request.ativo());
    return salvarTraduzindoIntegridade(fornecedor);
  }

  @Transactional
  public void excluir(UUID id) {
    UUID empresaId = empresaAtiva.resolverId();
    Fornecedor fornecedor = buscarNaEmpresa(id, empresaId);
    if (verificadores.stream().anyMatch(v -> v.possuiVinculo(id))) throw new SupplierHasHistoryException();
    repository.delete(fornecedor);
  }

  private Fornecedor buscarNaEmpresa(UUID id, UUID empresaId) {
    return repository.findByIdAndEmpresaId(id, empresaId).orElseThrow(SupplierNotFoundException::new);
  }

  private void validarVersao(Fornecedor fornecedor, Long versao) {
    if (versao == null || versao != fornecedor.getVersao()) throw new VersionConflictException();
  }

  private Dados validarDados(TipoPessoa tipoPessoa, String nome, String documento, String email, String telefone) {
    if (tipoPessoa == null) throw new ValidationException("tipoPessoa", "é obrigatório");
    String nomeNormalizado = trim(nome);
    if (nomeNormalizado == null || nomeNormalizado.length() < 2 || nomeNormalizado.length() > 150) {
      throw new ValidationException("nome", "deve conter de 2 a 150 caracteres");
    }
    String documentoNormalizado = normalizarDocumento(documento, tipoPessoa);
    String emailNormalizado = nullIfBlank(email);
    if (emailNormalizado != null && (emailNormalizado.length() > 160 || !EMAIL_PATTERN.matcher(emailNormalizado).matches())) {
      throw new ValidationException("email", "deve ser um e-mail válido com até 160 caracteres");
    }
    String telefoneNormalizado = nullIfBlank(telefone);
    if (telefoneNormalizado != null && !telefoneNormalizado.matches("\\d{10}|\\d{11}")) {
      throw new ValidationException("telefone", "deve ter 10 ou 11 dígitos");
    }
    return new Dados(tipoPessoa, nomeNormalizado, documentoNormalizado, emailNormalizado, telefoneNormalizado);
  }

  private String normalizarDocumento(String documento, TipoPessoa tipoPessoa) {
    String valor = trim(documento);
    if (valor == null || !valor.matches("[0-9./\\s-]+")) throw new ValidationException("documento", "deve conter um CPF ou CNPJ válido");
    String digitos = DocumentoValidator.somenteDigitos(valor);
    boolean valido = tipoPessoa == TipoPessoa.FISICA ? DocumentoValidator.cpfValido(digitos) : DocumentoValidator.cnpjValido(digitos);
    if (!valido) throw new ValidationException("documento", tipoPessoa == TipoPessoa.FISICA ? "CPF inválido" : "CNPJ inválido");
    return digitos;
  }

  private Fornecedor salvarTraduzindoIntegridade(Fornecedor fornecedor) {
    try { return repository.save(fornecedor); }
    catch (ObjectOptimisticLockingFailureException ex) { throw new VersionConflictException(); }
    catch (DataIntegrityViolationException ex) {
      String texto = ex.getMostSpecificCause().getMessage();
      if (texto != null && texto.contains("uk_fornecedor_empresa_documento")) throw new SupplierDocumentDuplicateException();
      throw ex;
    }
  }

  private String trim(String value) { return value == null ? null : value.trim(); }
  private String nullIfBlank(String value) { String t = trim(value); return t == null || t.isEmpty() ? null : t; }
  private record Dados(TipoPessoa tipoPessoa, String nome, String documento, String email, String telefone) {}

  public static class ValidationException extends RuntimeException {
    private final String field; private final String message;
    public ValidationException(String field, String message) { this.field = field; this.message = message; }
    public String getField() { return field; } public String getMessage() { return message; }
  }
  public static class SupplierDocumentDuplicateException extends RuntimeException {}
  public static class SupplierNotFoundException extends RuntimeException {}
  public static class SupplierHasHistoryException extends RuntimeException {}
  public static class VersionConflictException extends RuntimeException {}
}
