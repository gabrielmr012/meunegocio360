import { z } from 'zod';
import { cnpjValido, cpfValido, somenteDigitos } from '../../shared/lib/formatadores.js';

const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default z.object({
  tipoPessoa: z.string().refine((v) => v === 'FISICA' || v === 'JURIDICA', 'Selecione o tipo de pessoa.'),
  nome: z.string().trim().min(2, 'Informe o nome.').max(150, 'Use no máximo 150 caracteres.'),
  documento: z.string().transform(somenteDigitos),
  email: z.string().trim().max(160, 'Use no máximo 160 caracteres.').refine((v) => v === '' || emailValido.test(v), 'Informe um e-mail válido.'),
  telefone: z.string().transform(somenteDigitos),
}).superRefine((v, c) => {
  if (!v.documento) c.addIssue({ code: 'custom', path: ['documento'], message: 'Informe o documento.' });
  else if (v.tipoPessoa === 'FISICA' && !cpfValido(v.documento)) c.addIssue({ code: 'custom', path: ['documento'], message: 'CPF inválido.' });
  else if (v.tipoPessoa === 'JURIDICA' && !cnpjValido(v.documento)) c.addIssue({ code: 'custom', path: ['documento'], message: 'CNPJ inválido.' });
  if (v.telefone && !/^(?:\d{10}|\d{11})$/.test(v.telefone)) c.addIssue({ code: 'custom', path: ['telefone'], message: 'Informe um telefone válido com DDD.' });
});
