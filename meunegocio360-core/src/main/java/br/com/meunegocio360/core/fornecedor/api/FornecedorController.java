package br.com.meunegocio360.core.fornecedor.api;

import br.com.meunegocio360.core.fornecedor.application.FornecedorService;
import br.com.meunegocio360.core.fornecedor.domain.Fornecedor;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/fornecedores")
@Tag(name = "Fornecedores", description = "Cadastro e consulta de fornecedores")
@PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR_FINANCEIRO')")
public class FornecedorController {
  private final FornecedorService service;

  public FornecedorController(FornecedorService service) {
    this.service = service;
  }

  @GetMapping
  public ResponseEntity<FornecedorPageResponse> listar(
      @RequestParam(required = false) String q,
      @RequestParam(defaultValue = "ATIVO") String situacao,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "nome") String sort) {
    Page<Fornecedor> pagina = service.listar(q, situacao, page, size, sort);
    return ResponseEntity.ok(new FornecedorPageResponse(
        pagina.getContent().stream().map(FornecedorResponse::from).toList(),
        pagina.getNumber(), pagina.getSize(), pagina.getTotalElements(), pagina.getTotalPages()));
  }

  @PostMapping
  public ResponseEntity<FornecedorResponse> cadastrar(@Valid @RequestBody FornecedorRequest request) {
    Fornecedor fornecedor = service.cadastrar(request);
    return ResponseEntity.created(URI.create("/api/v1/fornecedores/" + fornecedor.getId()))
        .body(FornecedorResponse.from(fornecedor));
  }

  @GetMapping("/{id}")
  public ResponseEntity<FornecedorResponse> consultar(@PathVariable UUID id) {
    return ResponseEntity.ok(FornecedorResponse.from(service.consultar(id)));
  }

  @PutMapping("/{id}")
  public ResponseEntity<FornecedorResponse> atualizar(
      @PathVariable UUID id, @Valid @RequestBody FornecedorUpdateRequest request) {
    return ResponseEntity.ok(FornecedorResponse.from(service.atualizar(id, request)));
  }

  @PatchMapping("/{id}/situacao")
  public ResponseEntity<FornecedorResponse> alterarSituacao(
      @PathVariable UUID id, @Valid @RequestBody FornecedorSituacaoRequest request) {
    return ResponseEntity.ok(FornecedorResponse.from(service.alterarSituacao(id, request)));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> excluir(@PathVariable UUID id) {
    service.excluir(id);
    return ResponseEntity.noContent().build();
  }
}
