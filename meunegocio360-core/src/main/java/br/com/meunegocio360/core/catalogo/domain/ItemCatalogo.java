package br.com.meunegocio360.core.catalogo.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "item_catalogo")
public class ItemCatalogo {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(name = "empresa_id", nullable = false)
  private UUID empresaId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "categoria_id")
  private Categoria categoria;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 10)
  private TipoItemCatalogo tipo;

  @Column(length = 40)
  private String codigo;

  @Column(nullable = false, length = 150)
  private String nome;

  @Column(name = "nome_busca", nullable = false, length = 150)
  private String nomeBusca;

  @Column(length = 500)
  private String descricao;

  @Column(nullable = false, length = 6)
  private String unidade;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal preco;

  @Column(name = "estoque_minimo", nullable = false, precision = 15, scale = 3)
  private BigDecimal estoqueMinimo = BigDecimal.ZERO;

  @Column(nullable = false)
  private boolean ativo = true;

  @Column(name = "criado_em", nullable = false)
  private Instant criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private Instant atualizadoEm;

  @Version
  @Column(nullable = false)
  private long versao;

  protected ItemCatalogo() {}

  public ItemCatalogo(
      UUID empresaId,
      Categoria categoria,
      TipoItemCatalogo tipo,
      String codigo,
      String nome,
      String descricao,
      String unidade,
      BigDecimal preco) {
    this.empresaId = empresaId;
    this.categoria = categoria;
    this.tipo = tipo;
    this.codigo = codigo;
    this.nome = nome;
    this.nomeBusca = normalizar(nome);
    this.descricao = descricao;
    this.unidade = unidade;
    this.preco = preco;
  }

  @PrePersist
  void prePersist() {
    Instant agora = Instant.now();
    criadoEm = agora;
    atualizadoEm = agora;
  }

  @PreUpdate
  void preUpdate() {
    atualizadoEm = Instant.now();
  }

  public UUID getId() { return id; }
  public UUID getEmpresaId() { return empresaId; }
  public Categoria getCategoria() { return categoria; }
  public TipoItemCatalogo getTipo() { return tipo; }
  public String getCodigo() { return codigo; }
  public String getNome() { return nome; }
  public String getNomeBusca() { return nomeBusca; }
  public String getDescricao() { return descricao; }
  public String getUnidade() { return unidade; }
  public BigDecimal getPreco() { return preco; }
  public boolean isAtivo() { return ativo; }
  public Instant getCriadoEm() { return criadoEm; }
  public Instant getAtualizadoEm() { return atualizadoEm; }
  public long getVersao() { return versao; }

  public void atualizar(Categoria categoria, String codigo, String nome, String descricao,
      String unidade, BigDecimal preco) {
    this.categoria = categoria;
    this.codigo = codigo;
    this.nome = nome;
    this.nomeBusca = normalizar(nome);
    this.descricao = descricao;
    this.unidade = unidade;
    this.preco = preco;
  }

  public void alterarSituacao(boolean ativo) {
    this.ativo = ativo;
  }

  private static String normalizar(String valor) {
    return Normalizer.normalize(valor, Normalizer.Form.NFD)
        .replaceAll("\\p{M}+", "")
        .toLowerCase(Locale.ROOT);
  }
}
