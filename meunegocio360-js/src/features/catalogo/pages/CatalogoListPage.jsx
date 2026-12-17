import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Container, Form, Table } from 'react-bootstrap';
import { Link, useLocation, useSearchParams } from 'react-router';
import {
  alterarSituacaoItemCatalogo,
  excluirItemCatalogo,
  getCategorias,
  getItensCatalogo,
  getItemCatalogo,
} from '../api/catalogoApi.js';
import ConfirmModal from '../../../shared/ui/ConfirmModal.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';
import ListToolbar from '../../../shared/ui/ListToolbar.jsx';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner.jsx';
import Paginacao from '../../../shared/ui/Paginacao.jsx';
import StatusBadge from '../../../shared/ui/StatusBadge.jsx';
import { formatarMoedaDecimal } from '../../../shared/lib/formatadores.js';

const HISTORY = 'Este item possui vendas ou compras vinculadas e não pode ser excluído. Você pode inativá-lo.';

export default function CatalogoListPage() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [statusSelection, setStatusSelection] = useState(null);
  const [statusError, setStatusError] = useState(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [deleteSelection, setDeleteSelection] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const filters = {
    q: params.get('q') || '',
    tipo: params.get('tipo') || '',
    categoriaId: params.get('categoriaId') || '',
    situacao: ['ATIVO', 'INATIVO', 'TODOS'].includes(params.get('situacao')) ? params.get('situacao') : 'ATIVO',
    page: Math.max(0, Number.parseInt(params.get('page') || '0', 10) || 0),
  };
  const update = (updates) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) next.delete(key); else next.set(key, String(value));
    });
    setParams(next, { replace: true });
  };
  const reset = () => setParams({ q: '', tipo: '', categoriaId: '', situacao: 'ATIVO', page: '0' }, { replace: true });

  const categoriasQuery = useQuery({ queryKey: ['categorias', 'filtro'], queryFn: () => getCategorias({ situacao: 'ATIVO', size: 100 }) });
  const itensQuery = useQuery({
    queryKey: ['itens-catalogo', filters],
    queryFn: () => getItensCatalogo({ ...filters, size: 10 }),
  });

  useEffect(() => { document.title = 'Catálogo | MeuNegócio360'; }, []);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['itens-catalogo'] });
  const itens = itensQuery.data?.content || [];
  const hasFilters = Boolean(filters.q || filters.tipo || filters.categoriaId || filters.situacao !== 'ATIVO');

  const changeStatus = async () => {
    setStatusBusy(true);
    setStatusError(null);
    try {
      const ativo = !statusSelection.ativo;
      await alterarSituacaoItemCatalogo(statusSelection.id, { ativo, versao: statusSelection.versao });
      setStatusSelection(null);
      setNotice(ativo ? 'Item reativado.' : 'Item inativado.');
      await invalidate();
    } catch (error) { setStatusError(error); } finally { setStatusBusy(false); }
  };

  const remove = async () => {
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await excluirItemCatalogo(deleteSelection.id);
      setDeleteSelection(null);
      setNotice('Item excluído.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setDeleteBusy(false); }
  };

  const inactivate = async () => {
    setDeleteBusy(true);
    try {
      await alterarSituacaoItemCatalogo(deleteSelection.id, { ativo: false, versao: deleteSelection.versao });
      setDeleteSelection(null);
      setNotice('Item inativado.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setDeleteBusy(false); }
  };

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1>Catálogo</h1>
        <div className="d-flex gap-2">
          <Button as={Link} to="/catalogo/categorias" variant="outline-dark">Categorias</Button>
          <Button as={Link} to="/catalogo/novo" variant="primary">Novo item</Button>
        </div>
      </div>
      {notice && <Alert variant="success" role="status" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
      {itensQuery.isError && <ErrorAlert message="Não foi possível carregar o catálogo. Verifique sua conexão e tente novamente." onRetry={() => itensQuery.refetch()} />}
      <ListToolbar
        query={filters.q}
        situation={filters.situacao}
        onQueryChange={(q) => update({ q, page: '0' })}
        onSituationChange={(situacao) => update({ situacao, page: '0' })}
        searchLabel="Buscar por nome ou código"
        searchPlaceholder="Digite o nome ou código"
        idPrefix="catalogo"
      />
      <div className="row g-3 mt-1 mb-3">
        <Form.Group className="col-md-6" controlId="catalogo-tipo">
          <Form.Label>Tipo</Form.Label>
          <Form.Select value={filters.tipo} onChange={(event) => update({ tipo: event.target.value, page: '0' })}>
            <option value="">Todos</option>
            <option value="PRODUTO">Produtos</option>
            <option value="SERVICO">Serviços</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="col-md-6" controlId="catalogo-categoria">
          <Form.Label>Categoria</Form.Label>
          <Form.Select value={filters.categoriaId} onChange={(event) => update({ categoriaId: event.target.value, page: '0' })}>
            <option value="">Sem filtro</option>
            {(categoriasQuery.data?.content || []).map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>)}
          </Form.Select>
        </Form.Group>
      </div>
      {itensQuery.isPending && <LoadingSpinner text="Carregando catálogo…" />}
      {!itensQuery.isPending && !itensQuery.isError && (
        itens.length === 0 ? (
          <section className="text-center py-5">
            <h2 className="fs-4">{hasFilters ? 'Nenhum item encontrado para os filtros aplicados.' : 'O catálogo está vazio. Cadastre o primeiro produto ou serviço.'}</h2>
            {hasFilters && <Button variant="outline-dark" onClick={reset}>Limpar filtros</Button>}
          </section>
        ) : (
          <>
            <div className="table-responsive mt-3">
              <Table striped hover className="align-middle">
                <caption className="visually-hidden">Itens do catálogo</caption>
                <thead><tr><th scope="col">Código</th><th scope="col">Nome</th><th scope="col">Tipo</th><th scope="col">Categoria</th><th scope="col">Unidade</th><th scope="col">Preço</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead>
                <tbody>{itens.map((item) => (
                  <tr key={item.id}>
                    <td>{item.codigo || '—'}</td>
                    <th scope="row">{item.nome}</th>
                    <td>{item.tipo === 'PRODUTO' ? 'Produto' : 'Serviço'}</td>
                    <td>{item.categoria?.nome || '—'}</td>
                    <td>{item.unidade}</td>
                    <td>{formatarMoedaDecimal(item.preco)}</td>
                    <td><StatusBadge active={item.ativo} /></td>
                    <td><div className="d-flex flex-wrap gap-2">
                      <Button as={Link} to={`/catalogo/${item.id}`} variant="outline-dark" size="sm">Editar</Button>
                      <Button variant="outline-dark" size="sm" onClick={() => setStatusSelection(item)}>{item.ativo ? 'Inativar' : 'Reativar'}</Button>
                      <Button variant="outline-danger" size="sm" onClick={() => setDeleteSelection(item)}>Excluir</Button>
                    </div></td>
                  </tr>
                ))}</tbody>
              </Table>
            </div>
            <Paginacao page={filters.page} totalPages={itensQuery.data.totalPages} onPageChange={(page) => update({ page })} />
          </>
        )
      )}
      <ConfirmModal show={!!statusSelection} title={statusSelection?.ativo ? 'Inativar item' : 'Reativar item'} confirmLabel={statusSelection?.ativo ? 'Inativar' : 'Reativar'} confirming={statusBusy} onCancel={() => !statusBusy && setStatusSelection(null)} onConfirm={changeStatus}>
        {statusError?.code === 'VERSION_CONFLICT' ? <ErrorAlert message="Este item foi alterado por outra operação." retryLabel="Recarregar dados" onRetry={async () => setStatusSelection(await getItemCatalogo(statusSelection.id))} /> : <p>Deseja {statusSelection?.ativo ? 'inativar' : 'reativar'} o item <strong>{statusSelection?.nome}</strong>?</p>}
      </ConfirmModal>
      <ConfirmModal show={!!deleteSelection} title="Excluir item" confirmLabel="Excluir" confirming={deleteBusy} onCancel={() => !deleteBusy && setDeleteSelection(null)} onConfirm={remove}>
        {deleteError?.code === 'ITEM_HAS_HISTORY' ? (
          <><Alert variant="warning" role="alert">{HISTORY}</Alert><Button variant="primary" onClick={inactivate} disabled={deleteBusy}>Inativar item</Button></>
        ) : deleteError?.code === 'VERSION_CONFLICT' ? (
          <ErrorAlert message="Este item foi alterado por outra operação." retryLabel="Recarregar dados" onRetry={async () => setDeleteSelection(await getItemCatalogo(deleteSelection.id))} />
        ) : <p>Excluir o item <strong>{deleteSelection?.nome}</strong>? Esta ação não pode ser desfeita.</p>}
      </ConfirmModal>
    </Container>
  );
}
