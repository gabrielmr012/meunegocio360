package br.com.meunegocio360.core.catalogo.api;

import br.com.meunegocio360.core.catalogo.application.CatalogoService;
import br.com.meunegocio360.core.catalogo.domain.Categoria;
import br.com.meunegocio360.core.catalogo.domain.ItemCatalogo;
import br.com.meunegocio360.core.catalogo.domain.TipoItemCatalogo;
import io.swagger.v3.oas.annotations.Operation;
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
@RequestMapping("/api/v1")
@Tag(name = "Catálogo", description = "Categorias e itens de produtos e serviços")
@PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR_COMERCIAL')")
public class CatalogoController {
  private final CatalogoService catalogoService;

  public CatalogoController(CatalogoService catalogoService) {
    this.catalogoService = catalogoService;
  }

  @GetMapping("/categorias")
  @Operation(summary = "Lista categorias")
  public ResponseEntity<CategoriaPageResponse> listarCategorias(
      @RequestParam(required = false) String q,
      @RequestParam(defaultValue = "ATIVO") String situacao,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "nome") String sort) {
    Page<Categoria> categorias =
        catalogoService.listarCategorias(q, situacao, page, size, sort);
    return ResponseEntity.ok(new CategoriaPageResponse(
        categorias.getContent().stream().map(CategoriaResponse::from).toList(),
        categorias.getNumber(), categorias.getSize(),
        categorias.getTotalElements(), categorias.getTotalPages()));
  }

  @PostMapping("/categorias")
  @Operation(summary = "Cadastra uma categoria")
  public ResponseEntity<CategoriaResponse> cadastrarCategoria(
      @Valid @RequestBody CategoriaRequest request) {
    Categoria categoria = catalogoService.cadastrarCategoria(request);
    return ResponseEntity.created(URI.create("/api/v1/categorias/" + categoria.getId()))
        .body(CategoriaResponse.from(categoria));
  }

  @GetMapping("/categorias/{id}")
  public ResponseEntity<CategoriaResponse> consultarCategoria(@PathVariable UUID id) {
    return ResponseEntity.ok(CategoriaResponse.from(catalogoService.consultarCategoria(id)));
  }

  @PutMapping("/categorias/{id}")
  public ResponseEntity<CategoriaResponse> atualizarCategoria(
      @PathVariable UUID id, @Valid @RequestBody CategoriaUpdateRequest request) {
    return ResponseEntity.ok(CategoriaResponse.from(
        catalogoService.atualizarCategoria(id, request)));
  }

  @PatchMapping("/categorias/{id}/situacao")
  public ResponseEntity<CategoriaResponse> alterarSituacaoCategoria(
      @PathVariable UUID id, @Valid @RequestBody CategoriaSituacaoRequest request) {
    return ResponseEntity.ok(CategoriaResponse.from(
        catalogoService.alterarSituacaoCategoria(id, request)));
  }

  @DeleteMapping("/categorias/{id}")
  public ResponseEntity<Void> excluirCategoria(@PathVariable UUID id) {
    catalogoService.excluirCategoria(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/itens-catalogo")
  @Operation(summary = "Lista itens do catálogo")
  public ResponseEntity<ItemCatalogoPageResponse> listarItens(
      @RequestParam(required = false) String q,
      @RequestParam(required = false) TipoItemCatalogo tipo,
      @RequestParam(required = false) UUID categoriaId,
      @RequestParam(defaultValue = "ATIVO") String situacao,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "nome") String sort) {
    Page<ItemCatalogo> itens =
        catalogoService.listarItens(q, tipo, categoriaId, situacao, page, size, sort);
    return ResponseEntity.ok(new ItemCatalogoPageResponse(
        itens.getContent().stream().map(ItemCatalogoResponse::from).toList(),
        itens.getNumber(), itens.getSize(),
        itens.getTotalElements(), itens.getTotalPages()));
  }

  @PostMapping("/itens-catalogo")
  @Operation(summary = "Cadastra um item do catálogo")
  public ResponseEntity<ItemCatalogoResponse> cadastrarItem(
      @Valid @RequestBody ItemCatalogoRequest request) {
    ItemCatalogo item = catalogoService.cadastrarItem(request);
    return ResponseEntity.created(URI.create("/api/v1/itens-catalogo/" + item.getId()))
        .body(ItemCatalogoResponse.from(item));
  }

  @GetMapping("/itens-catalogo/{id}")
  public ResponseEntity<ItemCatalogoResponse> consultarItem(@PathVariable UUID id) {
    return ResponseEntity.ok(ItemCatalogoResponse.from(catalogoService.consultarItem(id)));
  }

  @PutMapping("/itens-catalogo/{id}")
  public ResponseEntity<ItemCatalogoResponse> atualizarItem(
      @PathVariable UUID id, @Valid @RequestBody ItemCatalogoUpdateRequest request) {
    return ResponseEntity.ok(ItemCatalogoResponse.from(
        catalogoService.atualizarItem(id, request)));
  }

  @PatchMapping("/itens-catalogo/{id}/situacao")
  public ResponseEntity<ItemCatalogoResponse> alterarSituacaoItem(
      @PathVariable UUID id, @Valid @RequestBody ItemCatalogoSituacaoRequest request) {
    return ResponseEntity.ok(ItemCatalogoResponse.from(
        catalogoService.alterarSituacaoItem(id, request)));
  }

  @DeleteMapping("/itens-catalogo/{id}")
  public ResponseEntity<Void> excluirItem(@PathVariable UUID id) {
    catalogoService.excluirItem(id);
    return ResponseEntity.noContent().build();
  }
}
