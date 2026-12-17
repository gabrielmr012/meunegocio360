import { z } from 'zod';
import { moedaParaDecimal } from '../../shared/lib/formatadores.js';

export const itemCatalogoSchema = z.object({
  tipo: z.enum(['PRODUTO', 'SERVICO'], { error: 'Selecione o tipo.' }),
  codigo: z.string().trim().max(40, 'Use no máximo 40 caracteres.'),
  nome: z.string().trim().min(2, 'Informe o nome.').max(150, 'Use no máximo 150 caracteres.'),
  descricao: z.string().trim().max(500, 'Use no máximo 500 caracteres.'),
  categoriaId: z.string(),
  unidade: z.string().trim().toUpperCase().min(1, 'Informe a unidade.').max(6, 'Use no máximo 6 caracteres.'),
  preco: z.string().transform((value) => moedaParaDecimal(value)),
}).superRefine((v, c) => {
  if (!v.preco) c.addIssue({ code: 'custom', path: ['preco'], message: 'Informe o preço.' });
  else if (!/^\d+(?:\.\d{1,2})?$/.test(v.preco) || Number(v.preco) < 0) {
    c.addIssue({ code: 'custom', path: ['preco'], message: v.preco.startsWith('-') ? 'O preço não pode ser negativo.' : 'Informe um preço válido.' });
  } else if (Number(v.preco) > 9999999999.99) c.addIssue({ code: 'custom', path: ['preco'], message: 'O preço excede o limite permitido.' });
});
