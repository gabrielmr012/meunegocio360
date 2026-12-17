import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Container, Table } from 'react-bootstrap';
import { Link, useLocation } from 'react-router';
import useUrlFilters from '../../../shared/hooks/useUrlFilters.js';
import { useBuscaFornecedores } from '../hooks/useBuscaFornecedores.js';
import { alterarSituacaoFornecedor, excluirFornecedor, getFornecedor } from '../api/fornecedoresApi.js';
import ListToolbar from '../../../shared/ui/ListToolbar.jsx';
import Paginacao from '../../../shared/ui/Paginacao.jsx';
import StatusBadge from '../../../shared/ui/StatusBadge.jsx';
import ConfirmModal from '../../../shared/ui/ConfirmModal.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner.jsx';
import { aplicarMascaraCnpj, aplicarMascaraCpf, aplicarMascaraTelefone } from '../../../shared/lib/formatadores.js';

const HISTORY = 'Este fornecedor possui pedidos de compra ou contas a pagar vinculados e não pode ser excluído. Você pode inativá-lo.';

export default function FornecedoresListPage() {
  const location = useLocation();
  const { filters, updateFilters, resetFilters } = useUrlFilters();
  const { query, isDebouncing } = useBuscaFornecedores({ q: filters.q, situacao: filters.situacao, page: filters.page, size: 10 });
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [statusSelection, setStatusSelection] = useState(null);
  const [statusError, setStatusError] = useState(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [deleteSelection, setDeleteSelection] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => { document.title = 'Fornecedores | MeuNegócio360'; }, []);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
  const fornecedores = query.data?.content || [];
  const hasFilters = Boolean(filters.q.trim()) || filters.situacao !== 'ATIVO';

  const changeStatus = async () => {
    if (!statusSelection) return;
    setStatusBusy(true);
    setStatusError(null);
    try {
      const ativo = !statusSelection.ativo;
      await alterarSituacaoFornecedor(statusSelection.id, { ativo, versao: statusSelection.versao });
      setStatusSelection(null);
      setNotice(ativo ? 'Fornecedor reativado.' : 'Fornecedor inativado.');
      await invalidate();
    } catch (error) { setStatusError(error); } finally { setStatusBusy(false); }
  };

  const remove = async () => {
    if (!deleteSelection) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await excluirFornecedor(deleteSelection.id);
      setDeleteSelection(null);
      setNotice('Fornecedor excluído.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setDeleteBusy(false); }
  };

  const inactivateFromDelete = async () => {
    setDeleteBusy(true);
    try {
      await alterarSituacaoFornecedor(deleteSelection.id, { ativo: false, versao: deleteSelection.versao });
      setDeleteSelection(null);
      setNotice('Fornecedor inativado.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setDeleteBusy(false); }
  };

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1>Fornecedores</h1>
        <Button as={Link} to="/fornecedores/novo" variant="primary">Novo fornecedor</Button>
      </div>
      {notice && <Alert variant="success" role="status" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
      {query.isError && (query.error?.status === 403 || query.error?.code === 'ACCESS_DENIED') && <Alert variant="danger" role="alert">Acesso negado</Alert>}
      {query.isError && query.error?.status !== 403 && <ErrorAlert message="Não foi possível carregar os fornecedores. Verifique sua conexão e tente novamente." onRetry={() => query.refetch()} />}
      <ListToolbar
        query={filters.q}
        situation={filters.situacao}
        onQueryChange={(q) => updateFilters({ q, page: 0 })}
        onSituationChange={(situacao) => updateFilters({ situacao, page: 0 })}
        searchLabel="Buscar por nome ou documento"
        idPrefix="fornecedores"
      />
      {isDebouncing && <p role="status" className="text-secondary mt-3">Buscando fornecedores…</p>}
      {query.isPending && <LoadingSpinner text="Carregando fornecedores…" />}
      {!query.isPending && !query.isError && (
        fornecedores.length === 0 ? (
          <section className="text-center py-5">
            <h2 className="fs-4">{hasFilters ? 'Nenhum fornecedor encontrado para a busca.' : 'Nenhum fornecedor cadastrado. Cadastre o primeiro fornecedor.'}</h2>
            {hasFilters && <Button variant="outline-dark" onClick={resetFilters}>Limpar filtros</Button>}
          </section>
        ) : (
          <>
            <div className="table-responsive mt-3">
              <Table striped hover className="align-middle">
                <caption className="visually-hidden">Fornecedores cadastrados</caption>
                <thead><tr><th scope="col">Nome</th><th scope="col">Documento</th><th scope="col">Telefone</th><th scope="col">E-mail</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead>
                <tbody>{fornecedores.map((fornecedor) => (
                  <tr key={fornecedor.id}>
                    <th scope="row">{fornecedor.nome}</th>
                    <td>{fornecedor.tipoPessoa === 'FISICA' ? aplicarMascaraCpf(fornecedor.documento) : aplicarMascaraCnpj(fornecedor.documento)}</td>
                    <td>{fornecedor.telefone ? aplicarMascaraTelefone(fornecedor.telefone) : '—'}</td>
                    <td>{fornecedor.email || '—'}</td>
                    <td><StatusBadge active={fornecedor.ativo} /></td>
                    <td><div className="d-flex flex-wrap gap-2">
                      <Button as={Link} to={`/fornecedores/${fornecedor.id}`} variant="outline-dark" size="sm">Editar</Button>
                      <Button variant="outline-dark" size="sm" onClick={() => setStatusSelection(fornecedor)}>{fornecedor.ativo ? 'Inativar' : 'Reativar'}</Button>
                      <Button variant="outline-danger" size="sm" onClick={() => setDeleteSelection(fornecedor)}>Excluir</Button>
                    </div></td>
                  </tr>
                ))}</tbody>
              </Table>
            </div>
            <Paginacao page={filters.page} totalPages={query.data.totalPages} onPageChange={(page) => updateFilters({ page })} />
          </>
        )
      )}
      <ConfirmModal show={!!statusSelection} title={statusSelection?.ativo ? 'Inativar fornecedor' : 'Reativar fornecedor'} confirmLabel={statusSelection?.ativo ? 'Inativar' : 'Reativar'} confirming={statusBusy} onCancel={() => !statusBusy && setStatusSelection(null)} onConfirm={changeStatus}>
        {statusError?.code === 'VERSION_CONFLICT' ? <ErrorAlert message="Este fornecedor foi alterado por outra operação." onRetry={async () => {
          const latest = await getFornecedor(statusSelection.id);
          setStatusSelection(latest);
          setStatusError(null);
        }} retryLabel="Recarregar dados" /> : <p>Deseja {statusSelection?.ativo ? 'inativar' : 'reativar'} o fornecedor <strong>{statusSelection?.nome}</strong>?</p>}
      </ConfirmModal>
      <ConfirmModal show={!!deleteSelection} title="Excluir fornecedor" confirmLabel="Excluir" confirming={deleteBusy} onCancel={() => !deleteBusy && setDeleteSelection(null)} onConfirm={remove}>
        {deleteError?.code === 'SUPPLIER_HAS_HISTORY' ? (
          <>
            <Alert variant="warning" role="alert">{HISTORY}</Alert>
            <Button variant="primary" onClick={inactivateFromDelete} disabled={deleteBusy}>Inativar fornecedor</Button>
          </>
        ) : deleteError?.code === 'VERSION_CONFLICT' ? (
          <ErrorAlert message="Este fornecedor foi alterado por outra operação." onRetry={async () => setDeleteSelection(await getFornecedor(deleteSelection.id))} retryLabel="Recarregar dados" />
        ) : <p>Excluir o fornecedor <strong>{deleteSelection?.nome}</strong>? Esta ação não pode ser desfeita.</p>}
      </ConfirmModal>
    </Container>
  );
}
