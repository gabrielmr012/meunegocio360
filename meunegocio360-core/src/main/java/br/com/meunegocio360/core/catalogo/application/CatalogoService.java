package br.com.meunegocio360.core.catalogo.application;

import br.com.meunegocio360.core.catalogo.api.CategoriaRequest;
import br.com.meunegocio360.core.catalogo.api.CategoriaSituacaoRequest;
import br.com.meunegocio360.core.catalogo.api.CategoriaUpdateRequest;
import br.com.meunegocio360.core.catalogo.api.ItemCatalogoRequest;
import br.com.meunegocio360.core.catalogo.api.ItemCatalogoSituacaoRequest;
import br.com.meunegocio360.core.catalogo.api.ItemCatalogoUpdateRequest;
import br.com.meunegocio360.core.catalogo.domain.Categoria;
import br.com.meunegocio360.core.catalogo.domain.CategoriaRepository;
import br.com.meunegocio360.core.catalogo.domain.ItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.ItemCatalogoRepository;
import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.VerificadorVinculoItem;
import br.com.meunegocio360.core.empresa.application.EmpresaAtiva;
import java.math.BigDecimal;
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
public class CatalogoService {
  private static final Pattern PRECO_PATTERN = Pattern.compile("^\\d+(?:\\.\\d{1,2})?$");
  private static final BigDecimal PRECO_MAXIMO = new BigDecimal("9999999999.99");

  private final CategoriaRepository categoriaRepository;
  private final ItemCatalogoRepository itemRepository;
  private final EmpresaAtiva empresaAtiva;
  private final List<VerificadorVinculoItem> verificadoresVinculo;

  public CatalogoService(
      CategoriaRepository categoriaRepository,
      ItemCatalogoRepository itemRepository,
      EmpresaAtiva empresaAtiva,
      List<VerificadorVinculoItem> verificadoresVinculo) {
    this.categoriaRepository = categoriaRepository;
    this.itemRepository = itemRepository;
    this.empresaAtiva = empresaAtiva;
    this.verificadoresVinculo = verificadoresVinculo;
  }

  public Page<Categoria> listarCategorias(
      String q, String situacao, int page, int size, String sort) {
    UUID empresaId = empresaAtiva.resolverId();
    validarPaginacao(page, size);
    String nomeQuery = normalizarBusca(q);
    if (nomeQuery == null) {
      nomeQuery = "";
    }
    return categoriaRepository.pesquisar(
        empresaId, resolverSituacao(situacao, "situacao"),
        nomeQuery, PageRequest.of(page, size, resolverOrdenacao(sort, "nome", "criadoEm")));
  }

  @Transactional
  public Categoria cadastrarCategoria(CategoriaRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    String nome = validarNomeCategoria(request.nome());
    String nomeBusca = Categoria.normalizar(nome);
    if (categoriaRepository.findByEmpresaIdAndNomeBusca(empresaId, nomeBusca).isPresent()) {
      throw new CategoriaNameDuplicateException();
    }
    return salvarCategoria(new Categoria(empresaId, nome));
  }

  public Categoria consultarCategoria(UUID id) {
    return buscarCategoria(id, empresaAtiva.resolverId());
  }

  @Transactional
  public Categoria atualizarCategoria(UUID id, CategoriaUpdateRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    Categoria categoria = buscarCategoria(id, empresaId);
    validarVersao(categoria.getVersao(), request.versao());
    String nome = validarNomeCategoria(request.nome());
    String nomeBusca = Categoria.normalizar(nome);
    categoriaRepository.findByEmpresaIdAndNomeBusca(empresaId, nomeBusca)
        .filter(outro -> !outro.getId().equals(categoria.getId()))
        .ifPresent(ignored -> { throw new CategoriaNameDuplicateException(); });
    categoria.atualizarNome(nome);
    return salvarCategoria(categoria);
  }

  @Transactional
  public Categoria alterarSituacaoCategoria(UUID id, CategoriaSituacaoRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    Categoria categoria = buscarCategoria(id, empresaId);
    validarVersao(categoria.getVersao(), request.versao());
    categoria.alterarSituacao(request.ativo());
    return salvarCategoria(categoria);
  }

  @Transactional
  public void excluirCategoria(UUID id) {
    UUID empresaId = empresaAtiva.resolverId();
    Categoria categoria = buscarCategoria(id, empresaId);
    long quantidade = categoriaRepository.countItensVinculados(id);
    if (quantidade > 0) {
      throw new CategoriaInUseException(quantidade);
    }
    categoriaRepository.delete(categoria);
  }

  public Page<ItemCatalogo> listarItens(
      String q, TipoItemCatalogo tipo, UUID categoriaId, String situacao,
      int page, int size, String sort) {
    UUID empresaId = empresaAtiva.resolverId();
    validarPaginacao(page, size);
    String busca = normalizarBusca(q);
    String buscaCodigo = busca == null ? "" : busca.toLowerCase(Locale.ROOT);
    return itemRepository.pesquisar(
        empresaId, buscaCodigo, tipo, categoriaId,
        resolverSituacao(situacao, "situacao"),
        PageRequest.of(page, size, resolverOrdenacao(sort, "nome", "preco", "criadoEm")));
  }

  @Transactional
  public ItemCatalogo cadastrarItem(ItemCatalogoRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    DadosItem dados = validarDadosItem(
        request.tipo(), request.codigo(), request.nome(), request.descricao(),
        request.unidade(), request.preco(), request.categoriaId(), empresaId);
    itemRepository.findByEmpresaIdAndCodigo(empresaId, dados.codigo())
        .filter(ignored -> dados.codigo() != null)
        .ifPresent(ignored -> { throw new ItemCodeDuplicateException(); });
    ItemCatalogo item = new ItemCatalogo(
        empresaId, dados.categoria(), dados.tipo(), dados.codigo(), dados.nome(),
        dados.descricao(), dados.unidade(), dados.preco());
    return salvarItem(item);
  }

  public ItemCatalogo consultarItem(UUID id) {
    return buscarItem(id, empresaAtiva.resolverId());
  }

  @Transactional
  public ItemCatalogo atualizarItem(UUID id, ItemCatalogoUpdateRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    ItemCatalogo item = buscarItem(id, empresaId);
    validarVersao(item.getVersao(), request.versao());
    if (request.tipo() != item.getTipo()) {
      throw new ItemTypeImmutableException();
    }
    DadosItem dados = validarDadosItem(
        request.tipo(), request.codigo(), request.nome(), request.descricao(),
        request.unidade(), request.preco(), request.categoriaId(), empresaId);
    itemRepository.findByEmpresaIdAndCodigo(empresaId, dados.codigo())
        .filter(outro -> dados.codigo() != null && !outro.getId().equals(item.getId()))
        .ifPresent(ignored -> { throw new ItemCodeDuplicateException(); });
    item.atualizar(dados.categoria(), dados.codigo(), dados.nome(), dados.descricao(),
        dados.unidade(), dados.preco());
    return salvarItem(item);
  }

  @Transactional
  public ItemCatalogo alterarSituacaoItem(UUID id, ItemCatalogoSituacaoRequest request) {
    UUID empresaId = empresaAtiva.resolverId();
    ItemCatalogo item = buscarItem(id, empresaId);
    validarVersao(item.getVersao(), request.versao());
    item.alterarSituacao(request.ativo());
    return salvarItem(item);
  }

  @Transactional
  public void excluirItem(UUID id) {
    UUID empresaId = empresaAtiva.resolverId();
    ItemCatalogo item = buscarItem(id, empresaId);
    if (verificadoresVinculo.stream().anyMatch(verificador -> verificador.possuiVinculo(id))) {
      throw new ItemHasHistoryException();
    }
    itemRepository.delete(item);
  }

  private DadosItem validarDadosItem(
      TipoItemCatalogo tipo, String codigo, String nome, String descricao,
      String unidade, String precoTexto, UUID categoriaId, UUID empresaId) {
    if (tipo == null) {
      throw new ValidationException("tipo", "é obrigatório");
    }
    String nomeNormalizado = trim(nome);
    if (nomeNormalizado == null || nomeNormalizado.length() < 2 || nomeNormalizado.length() > 150) {
      throw new ValidationException("nome", "deve conter de 2 a 150 caracteres");
    }
    String codigoNormalizado = nullIfBlank(codigo);
    if (codigoNormalizado != null && codigoNormalizado.length() > 40) {
      throw new ValidationException("codigo", "deve conter no máximo 40 caracteres");
    }
    String descricaoNormalizada = nullIfBlank(descricao);
    if (descricaoNormalizada != null && descricaoNormalizada.length() > 500) {
      throw new ValidationException("descricao", "deve conter no máximo 500 caracteres");
    }

    BigDecimal preco;
    try {
      if (precoTexto == null || !PRECO_PATTERN.matcher(precoTexto.trim()).matches()) {
        throw new NumberFormatException();
      }
      preco = new BigDecimal(precoTexto.trim());
    } catch (NumberFormatException ex) {
      throw new ValidationException("preco", "deve ser decimal com até 2 casas");
    }
    if (preco.signum() < 0) {
      throw new ValidationException("preco", "não pode ser negativo");
    }
    if (preco.compareTo(PRECO_MAXIMO) > 0 || preco.scale() > 2) {
      throw new ValidationException("preco", "deve ser até 9999999999.99");
    }
    preco = preco.setScale(2);

    String unidadeNormalizada = nullIfBlank(unidade);
    if (unidadeNormalizada == null) {
      unidadeNormalizada = tipo == TipoItemCatalogo.PRODUTO ? "UN" : "H";
    } else {
      unidadeNormalizada = unidadeNormalizada.toUpperCase(Locale.ROOT);
    }
    if (unidadeNormalizada.length() < 1 || unidadeNormalizada.length() > 6) {
      throw new ValidationException("unidade", "deve conter de 1 a 6 caracteres");
    }

    Categoria categoria = null;
    if (categoriaId != null) {
      categoria = categoriaRepository.findByIdAndEmpresaId(categoriaId, empresaId)
          .filter(Categoria::isAtivo)
          .orElseThrow(CategoriaInvalidException::new);
    }
    return new DadosItem(tipo, codigoNormalizado, nomeNormalizado, descricaoNormalizada,
        unidadeNormalizada, preco, categoria);
  }

  private Categoria buscarCategoria(UUID id, UUID empresaId) {
    return categoriaRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(CategoriaNotFoundException::new);
  }

  private ItemCatalogo buscarItem(UUID id, UUID empresaId) {
    return itemRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(ItemNotFoundException::new);
  }

  private void validarPaginacao(int page, int size) {
    if (page < 0) throw new ValidationException("page", "deve ser maior ou igual a zero");
    if (size < 1 || size > 100) throw new ValidationException("size", "deve estar entre 1 e 100");
  }

  private String normalizarBusca(String q) {
    String busca = trim(q);
    if (busca == null) return null;
    if (busca.length() > 150) throw new ValidationException("q", "deve conter no máximo 150 caracteres");
    return Normalizer.normalize(busca, Normalizer.Form.NFD)
        .replaceAll("\\p{M}+", "")
        .toLowerCase(Locale.ROOT);
  }

  private Boolean resolverSituacao(String situacao, String campo) {
    String valor = situacao == null ? "ATIVO" : situacao.trim().toUpperCase(Locale.ROOT);
    return switch (valor) {
      case "ATIVO" -> true;
      case "INATIVO" -> false;
      case "TODOS" -> null;
      default -> throw new ValidationException(campo, "deve ser ATIVO, INATIVO ou TODOS");
    };
  }

  private Sort resolverOrdenacao(String sort, String... camposPermitidos) {
    String[] partes = sort == null ? new String[0] : sort.trim().split(",");
    if (partes.length < 1 || partes.length > 2) {
      throw new ValidationException("sort", "ordenação inválida");
    }
    String campo = partes[0].trim();
    if (List.of(camposPermitidos).stream().noneMatch(campo::equals)) {
      throw new ValidationException("sort", "campo de ordenação inválido");
    }
    Sort.Direction direcao = Sort.Direction.ASC;
    if (partes.length == 2) {
      try {
        direcao = Sort.Direction.fromString(partes[1].trim());
      } catch (IllegalArgumentException ex) {
        throw new ValidationException("sort", "direção deve ser asc ou desc");
      }
    }
    return Sort.by(direcao, campo);
  }

  private String validarNomeCategoria(String nome) {
    String normalizado = trim(nome);
    if (normalizado == null || normalizado.length() < 2 || normalizado.length() > 80) {
      throw new ValidationException("nome", "deve conter de 2 a 80 caracteres");
    }
    return normalizado;
  }

  private void validarVersao(long atual, Long enviada) {
    if (enviada == null || enviada != atual) throw new VersionConflictException();
  }

  private Categoria salvarCategoria(Categoria categoria) {
    try {
      return categoriaRepository.save(categoria);
    } catch (ObjectOptimisticLockingFailureException ex) {
      throw new VersionConflictException();
    } catch (DataIntegrityViolationException ex) {
      throw new CategoriaNameDuplicateException();
    }
  }

  private ItemCatalogo salvarItem(ItemCatalogo item) {
    try {
      return itemRepository.save(item);
    } catch (ObjectOptimisticLockingFailureException ex) {
      throw new VersionConflictException();
    } catch (DataIntegrityViolationException ex) {
      String texto = ex.getMostSpecificCause().getMessage();
      if (texto != null && texto.contains("uk_item_catalogo_empresa_codigo")) {
        throw new ItemCodeDuplicateException();
      }
      throw ex;
    }
  }

  private String trim(String value) {
    return value == null ? null : value.trim();
  }

  private String nullIfBlank(String value) {
    String trimmed = trim(value);
    return trimmed == null || trimmed.isEmpty() ? null : trimmed;
  }

  private record DadosItem(
      TipoItemCatalogo tipo, String codigo, String nome, String descricao,
      String unidade, BigDecimal preco, Categoria categoria) {}

  public static class ValidationException extends RuntimeException {
    private final String field;
    public ValidationException(String field, String message) {
      super(message);
      this.field = field;
    }
    public String getField() { return field; }
  }
  public static class CategoriaNameDuplicateException extends RuntimeException {}
  public static class CategoriaNotFoundException extends RuntimeException {}
  public static class CategoriaInvalidException extends RuntimeException {}
  public static class CategoriaInUseException extends RuntimeException {
    private final long quantidade;
    public CategoriaInUseException(long quantidade) { this.quantidade = quantidade; }
    public long getQuantidade() { return quantidade; }
  }
  public static class ItemCodeDuplicateException extends RuntimeException {}
  public static class ItemNotFoundException extends RuntimeException {}
  public static class ItemTypeImmutableException extends RuntimeException {}
  public static class ItemHasHistoryException extends RuntimeException {}
  public static class VersionConflictException extends RuntimeException {}
}
