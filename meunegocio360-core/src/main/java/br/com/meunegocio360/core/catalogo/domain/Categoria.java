package br.com.meunegocio360.core.catalogo.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.text.Normalizer;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "categoria")
public class Categoria {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(name = "empresa_id", nullable = false)
  private UUID empresaId;

  @Column(nullable = false, length = 80)
  private String nome;

  @Column(name = "nome_busca", nullable = false, length = 80)
  private String nomeBusca;

  @Column(nullable = false)
  private boolean ativo = true;

  @Column(name = "criado_em", nullable = false)
  private Instant criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private Instant atualizadoEm;

  @Version
  @Column(nullable = false)
  private long versao;

  protected Categoria() {}

  public Categoria(UUID empresaId, String nome) {
    this.empresaId = empresaId;
    this.nome = nome;
    this.nomeBusca = normalizar(nome);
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
  public String getNome() { return nome; }
  public String getNomeBusca() { return nomeBusca; }
  public boolean isAtivo() { return ativo; }
  public Instant getCriadoEm() { return criadoEm; }
  public Instant getAtualizadoEm() { return atualizadoEm; }
  public long getVersao() { return versao; }

  public void atualizarNome(String nome) {
    this.nome = nome;
    this.nomeBusca = normalizar(nome);
  }

  public void alterarSituacao(boolean ativo) {
    this.ativo = ativo;
  }

  public static String normalizar(String valor) {
    return Normalizer.normalize(valor, Normalizer.Form.NFD)
        .replaceAll("\\p{M}+", "")
        .toLowerCase(Locale.ROOT);
  }
}
