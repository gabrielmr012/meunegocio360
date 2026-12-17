import { useEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import FornecedorSelect from '../components/FornecedorSelect.jsx';

export default function FornecedorSelectDevPage() {
  const [fornecedor, setFornecedor] = useState(null);
  useEffect(() => { document.title = 'Teste do FornecedorSelect | MeuNegócio360'; }, []);
  return (
    <Container className="py-4">
      <h1>Teste do seletor de fornecedores</h1>
      <FornecedorSelect value={fornecedor} onChange={setFornecedor} />
      {fornecedor && <p className="mt-3">Selecionado: {fornecedor.nome}</p>}
    </Container>
  );
}
