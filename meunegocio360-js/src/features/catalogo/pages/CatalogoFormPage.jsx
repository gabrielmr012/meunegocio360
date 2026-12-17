import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Container } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router';
import { atualizarItemCatalogo, cadastrarItemCatalogo, getCategorias, getItemCatalogo } from '../api/catalogoApi.js';
import ItemCatalogoForm from '../components/ItemCatalogoForm.jsx';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';

export default function CatalogoFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const itemQuery = useQuery({ queryKey: ['item-catalogo', id], queryFn: () => getItemCatalogo(id), enabled: editing });
  const categoriasQuery = useQuery({ queryKey: ['categorias', 'ativas'], queryFn: () => getCategorias({ situacao: 'ATIVO', size: 100 }) });
  useEffect(() => { document.title = `${editing ? 'Editar item' : 'Novo item'} | MeuNegócio360`; }, [editing]);

  const save = async (values) => {
    const body = editing ? { ...values, versao: itemQuery.data.versao } : values;
    editing
      ? await atualizarItemCatalogo(id, body)
      : await cadastrarItemCatalogo(body);
    await queryClient.invalidateQueries({ queryKey: ['itens-catalogo'] });
    await queryClient.invalidateQueries({ queryKey: ['categorias'] });
    navigate('/catalogo', { replace: true, state: { notice: editing ? 'Item atualizado com sucesso.' : 'Item cadastrado com sucesso.' } });
  };

  if (editing && itemQuery.isPending) return <LoadingSpinner text="Carregando item…" />;
  if (editing && itemQuery.isError) {
    if (itemQuery.error?.code === 'ITEM_NOT_FOUND') return <Container className="py-4"><h1>Item não encontrado</h1></Container>;
    return <Container className="py-4"><h1>Não foi possível carregar o item</h1><ErrorAlert message="Verifique sua conexão." onRetry={() => itemQuery.refetch()} /></Container>;
  }

  return (
    <Container className="py-4">
      <h1 className="mb-4">{editing ? 'Editar item' : 'Novo item'}</h1>
      {categoriasQuery.isError && <ErrorAlert message="Não foi possível carregar as categorias." onRetry={() => categoriasQuery.refetch()} />}
      <ItemCatalogoForm
        item={editing ? itemQuery.data : null}
        categorias={categoriasQuery.data?.content || []}
        onSave={save}
        onReload={async () => (await itemQuery.refetch()).data}
      />
    </Container>
  );
}
