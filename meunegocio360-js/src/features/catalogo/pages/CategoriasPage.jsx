import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Container, Form, Modal, Table } from 'react-bootstrap';
import { Link } from 'react-router';
import {
  alterarSituacaoCategoria,
  cadastrarCategoria,
  atualizarCategoria,
  excluirCategoria,
  getCategorias,
} from '../api/catalogoApi.js';
import ConfirmModal from '../../../shared/ui/ConfirmModal.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner.jsx';
import StatusBadge from '../../../shared/ui/StatusBadge.jsx';

export default function CategoriasPage() {
  const [q, setQ] = useState('');
  const [situacao, setSituacao] = useState('ATIVO');
  const [editor, setEditor] = useState(null);
  const [nome, setNome] = useState('');
  const [editorError, setEditorError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statusSelection, setStatusSelection] = useState(null);
  const [deleteSelection, setDeleteSelection] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [notice, setNotice] = useState('');
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['categorias', q, situacao],
    queryFn: () => getCategorias({ q, situacao, size: 100 }),
  });
  useEffect(() => { document.title = 'Categorias | MeuNegócio360'; }, []);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['categorias'] });
  const openCreate = () => { setEditor({ mode: 'create' }); setNome(''); setEditorError(null); };
  const openRename = (categoria) => { setEditor({ mode: 'edit', categoria }); setNome(categoria.nome); setEditorError(null); };
  const save = async () => {
    setBusy(true);
    setEditorError(null);
    try {
      if (editor.mode === 'create') await cadastrarCategoria({ nome });
      else await atualizarCategoria(editor.categoria.id, { nome, versao: editor.categoria.versao });
      setEditor(null);
      setNotice(editor.mode === 'create' ? 'Categoria cadastrada.' : 'Categoria renomeada.');
      await invalidate();
    } catch (error) {
      setEditorError(error);
    } finally { setBusy(false); }
  };

  const changeStatus = async () => {
    const ativo = !statusSelection.ativo;
    setBusy(true);
    try {
      await alterarSituacaoCategoria(statusSelection.id, { ativo, versao: statusSelection.versao });
      setStatusSelection(null);
      setNotice(ativo ? 'Categoria reativada.' : 'Categoria inativada.');
      await invalidate();
    } catch (error) { setEditorError(error); } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    setDeleteError(null);
    try {
      await excluirCategoria(deleteSelection.id);
      setDeleteSelection(null);
      setNotice('Categoria excluída.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setBusy(false); }
  };

  const inactivate = async () => {
    setBusy(true);
    try {
      await alterarSituacaoCategoria(deleteSelection.id, { ativo: false, versao: deleteSelection.versao });
      setDeleteSelection(null);
      setNotice('Categoria inativada.');
      await invalidate();
    } catch (error) { setDeleteError(error); } finally { setBusy(false); }
  };

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1>Categorias</h1>
        <div className="d-flex gap-2">
          <Button as={Link} to="/catalogo" variant="outline-dark">Voltar ao catálogo</Button>
          <Button variant="primary" onClick={openCreate}>Nova categoria</Button>
        </div>
      </div>
      {notice && <Alert variant="success" role="status" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
      {query.isError && <ErrorAlert message="Não foi possível carregar as categorias." onRetry={() => query.refetch()} />}
      <div className="row g-3 mb-3">
        <Form.Group className="col-md-8" controlId="categorias-busca">
          <Form.Label>Buscar categoria</Form.Label>
          <Form.Control type="search" value={q} onChange={(event) => setQ(event.target.value)} />
        </Form.Group>
        <Form.Group className="col-md-4" controlId="categorias-situacao">
          <Form.Label>Situação</Form.Label>
          <Form.Select value={situacao} onChange={(event) => setSituacao(event.target.value)}>
            <option value="ATIVO">Ativas</option>
            <option value="INATIVO">Inativas</option>
            <option value="TODOS">Todas</option>
          </Form.Select>
        </Form.Group>
      </div>
      {query.isPending ? <LoadingSpinner text="Carregando categorias…" /> : (
        <Table striped hover>
          <thead><tr><th scope="col">Nome</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead>
          <tbody>{(query.data?.content || []).map((categoria) => (
            <tr key={categoria.id}>
              <th scope="row">{categoria.nome}</th>
              <td><StatusBadge active={categoria.ativo} /></td>
              <td><div className="d-flex flex-wrap gap-2">
                <Button size="sm" variant="outline-dark" onClick={() => openRename(categoria)}>Renomear</Button>
                <Button size="sm" variant="outline-dark" onClick={() => setStatusSelection(categoria)}>{categoria.ativo ? 'Inativar' : 'Reativar'}</Button>
                <Button size="sm" variant="outline-danger" onClick={() => setDeleteSelection(categoria)}>Excluir</Button>
              </div></td>
            </tr>
          ))}</tbody>
        </Table>
      )}
      <Modal show={!!editor} onHide={() => !busy && setEditor(null)} centered>
        <Modal.Header closeButton={!busy}><Modal.Title>{editor?.mode === 'edit' ? 'Renomear categoria' : 'Nova categoria'}</Modal.Title></Modal.Header>
        <Modal.Body>
          {editorError?.code === 'CATEGORY_NAME_DUPLICATE' && <Alert variant="danger" role="alert">Já existe uma categoria com este nome.</Alert>}
          {editorError?.code === 'VERSION_CONFLICT' && <ErrorAlert message="Esta categoria foi alterada por outra operação." />}
          <Form.Group controlId="categoria-nome">
            <Form.Label>Nome</Form.Label>
            <Form.Control value={nome} maxLength={80} isInvalid={editorError?.code === 'CATEGORY_NAME_DUPLICATE'} onChange={(event) => setNome(event.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-dark" onClick={() => setEditor(null)} disabled={busy}>Cancelar</Button>
          <Button variant="primary" onClick={save} disabled={busy || nome.trim().length < 2}>{busy ? 'Salvando…' : 'Salvar'}</Button>
        </Modal.Footer>
      </Modal>
      <ConfirmModal show={!!statusSelection} title={statusSelection?.ativo ? 'Inativar categoria' : 'Reativar categoria'} confirmLabel={statusSelection?.ativo ? 'Inativar' : 'Reativar'} confirming={busy} onCancel={() => !busy && setStatusSelection(null)} onConfirm={changeStatus}>
        <p>Deseja {statusSelection?.ativo ? 'inativar' : 'reativar'} esta categoria?</p>
      </ConfirmModal>
      <ConfirmModal show={!!deleteSelection} title="Excluir categoria" confirmLabel="Excluir" confirming={busy} onCancel={() => !busy && setDeleteSelection(null)} onConfirm={remove}>
        {deleteError?.code === 'CATEGORY_IN_USE' ? (
          <><Alert variant="warning" role="alert">Esta categoria possui itens vinculados e não pode ser excluída. Você pode inativá-la.</Alert><Button variant="primary" onClick={inactivate} disabled={busy}>Inativar categoria</Button></>
        ) : <p>Excluir a categoria <strong>{deleteSelection?.nome}</strong>?</p>}
      </ConfirmModal>
    </Container>
  );
}
