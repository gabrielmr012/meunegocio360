import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getFornecedores } from '../api/fornecedoresApi.js';

export function useBuscaFornecedores({ q = '', situacao = 'ATIVO', page = 0, size = 10 } = {}) {
  const [debounced, setDebounced] = useState(q);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(q.trim()), 400);
    return () => clearTimeout(timeout);
  }, [q]);
  const query = useQuery({
    queryKey: ['fornecedores', debounced, situacao, page, size],
    queryFn: () => getFornecedores({ q: debounced, situacao, page, size }),
  });
  return { query, isDebouncing: q.trim() !== debounced };
}
