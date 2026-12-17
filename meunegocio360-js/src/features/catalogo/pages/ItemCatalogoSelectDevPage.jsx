import { useEffect, useState } from 'react';
import { Container, Form } from 'react-bootstrap';
import ItemCatalogoSelect from '../components/ItemCatalogoSelect.jsx';

export default function ItemCatalogoSelectDevPage() {
  const [tipo, setTipo] = useState('');
  const [item, setItem] = useState(null);
  useEffect(() => { document.title = 'Teste do ItemCatalogoSelect | MeuNegócio360'; }, []);
  return (
    <Container className="py-4">
      <h1>Teste do seletor de itens</h1>
      <Form.Select className="mb-3" value={tipo} onChange={(event) => setTipo(event.target.value)}>
        <option value="">Todos</option>
        <option value="PRODUTO">Produtos</option>
        <option value="SERVICO">Serviços</option>
      </Form.Select>
      <ItemCatalogoSelect value={item} onChange={setItem} tipo={tipo} />
    </Container>
  );
}
