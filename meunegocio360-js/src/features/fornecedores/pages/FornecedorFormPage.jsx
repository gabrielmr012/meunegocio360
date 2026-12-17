import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Container } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { atualizarFornecedor, cadastrarFornecedor, getFornecedor } from '../api/fornecedoresApi.js';
import FornecedorForm from '../components/FornecedorForm.jsx';
import LoadingSpinner from '../../../shared/ui/LoadingSpinner.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';

export default function FornecedorFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['fornecedor', id], queryFn: () => getFornecedor(id), enabled: editing });
  useEffect(() => { document.title = `${editing ? 'Editar fornecedor' : 'Novo fornecedor'} | MeuNegócio360`; }, [editing]);

  const save = async (values) => {
    editing
      ? await atualizarFornecedor(id, { ...values, versao: query.data.versao })
      : await cadastrarFornecedor(values);
    await queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
    navigate('/fornecedores', {
      replace: true,
      state: { notice: editing ? 'Fornecedor atualizado com sucesso.' : 'Fornecedor cadastrado com sucesso.' },
    });
  };

  if (editing && query.isPending) return <LoadingSpinner text="Carregando fornecedor…" />;
  if (editing && query.isError) {
    if (query.error?.code === 'SUPPLIER_NOT_FOUND') {
      return <Container className="py-4"><h1>Fornecedor não encontrado</h1><Button as={Link} to="/fornecedores" variant="primary">Voltar para fornecedores</Button></Container>;
    }
    return <Container className="py-4"><h1>Não foi possível carregar o fornecedor</h1><ErrorAlert message="Verifique sua conexão e tente novamente." onRetry={() => query.refetch()} /></Container>;
  }

  return (
    <Container className="py-4">
      <h1 className="mb-4">{editing ? 'Editar fornecedor' : 'Novo fornecedor'}</h1>
      <FornecedorForm fornecedor={editing ? query.data : null} onSave={save} onReload={async () => (await query.refetch()).data} />
    </Container>
  );
}
