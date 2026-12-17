import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link } from 'react-router';
import { itemCatalogoSchema } from '../schemas.js';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';
import { aplicarMascaraMoeda, moedaParaDecimal } from '../../../shared/lib/formatadores.js';

function initialValues(item) {
  return {
    tipo: item?.tipo || 'PRODUTO',
    codigo: item?.codigo || '',
    nome: item?.nome || '',
    descricao: item?.descricao || '',
    categoriaId: item?.categoria?.id || '',
    unidade: item?.unidade || 'UN',
    preco: item ? aplicarMascaraMoeda(String(item.preco).replace('.', '').replace(',', '').padEnd(3, '0')) : '',
  };
}

export default function ItemCatalogoForm({ item, categorias = [], onSave, onReload }) {
  const [serverError, setServerError] = useState(null);
  const [reloadError, setReloadError] = useState(null);
  const form = useForm({ resolver: zodResolver(itemCatalogoSchema), defaultValues: initialValues(item) });
  const tipo = useWatch({ control: form.control, name: 'tipo' });
  const descricao = useWatch({ control: form.control, name: 'descricao' });
  const unidadeAlterada = form.formState.dirtyFields.unidade;
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (!item && !unidadeAlterada) form.setValue('unidade', tipo === 'SERVICO' ? 'H' : 'UN');
  }, [tipo, item, unidadeAlterada, form]);

  const save = async (values) => {
    setServerError(null);
    try {
      await onSave({
        ...values,
        codigo: values.codigo || null,
        descricao: values.descricao || null,
        categoriaId: values.categoriaId || null,
        preco: moedaParaDecimal(values.preco),
      });
    } catch (error) {
      setServerError(error);
      if (error?.code === 'VALIDATION_ERROR') {
        error.errors?.forEach(({ field, message }) => {
          if (['tipo', 'codigo', 'nome', 'descricao', 'unidade', 'preco', 'categoriaId'].includes(field)) {
            form.setError(field, { type: 'server', message: message || 'Confira este campo.' });
          }
        });
        const first = ['tipo', 'codigo', 'nome', 'descricao', 'categoriaId', 'unidade', 'preco'].find((field) => form.formState.errors[field]);
        if (first) form.setFocus(first);
      } else if (error?.code === 'ITEM_CODE_DUPLICATE') {
        form.setError('codigo', { type: 'server', message: 'Já existe um item com este código.' });
        form.setFocus('codigo');
      } else if (error?.code === 'CATEGORY_INVALID') {
        form.setError('categoriaId', { type: 'server', message: 'Selecione uma categoria ativa.' });
      }
    }
  };

  const reload = async () => {
    try {
      const latest = await onReload();
      if (latest) {
        form.reset(initialValues(latest));
        setServerError(null);
      }
    } catch (error) { setReloadError(error); }
  };

  const onInvalid = (formErrors) => {
    const first = ['tipo', 'codigo', 'nome', 'descricao', 'categoriaId', 'unidade', 'preco'].find((field) => formErrors[field]);
    if (first) form.setFocus(first);
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        {serverError?.code === 'VERSION_CONFLICT' && <ErrorAlert message="Este item foi alterado por outra operação. Recarregue os dados antes de salvar." onRetry={reload} retryLabel="Recarregar dados" />}
        {serverError?.code === 'ITEM_TYPE_IMMUTABLE' && <Alert variant="warning" role="alert">O tipo do item não pode ser alterado depois de criado.</Alert>}
        {serverError?.code === 'COMPANY_NOT_ACTIVE' && <Alert variant="warning" role="alert">Cadastre ou ative a empresa para continuar. <Link to="/empresa">Acessar empresa</Link></Alert>}
        {reloadError && <ErrorAlert message="Não foi possível recarregar os dados do item." onRetry={reload} />}
        <Form onSubmit={form.handleSubmit(save, onInvalid)} noValidate>
          <fieldset className="mb-3">
            <legend className="form-label fs-6">Tipo</legend>
            <Controller
              name="tipo"
              control={form.control}
              render={({ field }) => (
                <div className="d-flex gap-4">
                  {['PRODUTO', 'SERVICO'].map((value) => (
                    <div className="form-check" key={value}>
                      <input
                        {...field}
                        type="radio"
                        id={`item-tipo-${value}`}
                        value={value}
                        checked={field.value === value}
                        disabled={Boolean(item)}
                        className="form-check-input"
                      />
                      <label className="form-check-label" htmlFor={`item-tipo-${value}`}>{value === 'PRODUTO' ? 'Produto' : 'Serviço'}</label>
                    </div>
                  ))}
                </div>
              )}
            />
          </fieldset>
          <Form.Group className="mb-3" controlId="item-codigo">
            <Form.Label>Código</Form.Label>
            <Form.Control {...form.register('codigo')} isInvalid={!!errors.codigo} />
            {errors.codigo && <Form.Control.Feedback type="invalid">{errors.codigo.message}</Form.Control.Feedback>}
          </Form.Group>
          <Form.Group className="mb-3" controlId="item-nome">
            <Form.Label>Nome</Form.Label>
            <Form.Control {...form.register('nome')} isInvalid={!!errors.nome} />
            {errors.nome && <Form.Control.Feedback type="invalid">{errors.nome.message}</Form.Control.Feedback>}
          </Form.Group>
          <Form.Group className="mb-3" controlId="item-descricao">
            <Form.Label>Descrição</Form.Label>
            <Controller name="descricao" control={form.control} render={({ field }) => (
              <Form.Control as="textarea" rows={3} maxLength={500} {...field} isInvalid={!!errors.descricao} />
            )} />
            <div className="d-flex justify-content-between"><small className="text-secondary">Opcional</small><small className="text-secondary">{descricao?.length || 0}/500</small></div>
          </Form.Group>
          <Form.Group className="mb-3" controlId="item-categoria">
            <Form.Label>Categoria</Form.Label>
            <Form.Select {...form.register('categoriaId')} isInvalid={!!errors.categoriaId}>
              <option value="">Sem categoria</option>
              {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>)}
            </Form.Select>
            {errors.categoriaId && <Form.Control.Feedback type="invalid">{errors.categoriaId.message}</Form.Control.Feedback>}
          </Form.Group>
          <div className="row">
            <Form.Group className="col-md-6 mb-3" controlId="item-unidade">
              <Form.Label>Unidade</Form.Label>
              <Form.Control {...form.register('unidade')} onInput={(event) => event.target.value = event.target.value.toUpperCase()} isInvalid={!!errors.unidade} />
              {errors.unidade && <Form.Control.Feedback type="invalid">{errors.unidade.message}</Form.Control.Feedback>}
            </Form.Group>
            <Form.Group className="col-md-6 mb-3" controlId="item-preco">
              <Form.Label>Preço (R$)</Form.Label>
              <Controller name="preco" control={form.control} render={({ field }) => (
                <Form.Control
                  inputMode="decimal"
                  value={field.value}
                  isInvalid={!!errors.preco}
                  onChange={(event) => {
                    const text = event.target.value;
                    if (text.startsWith('-')) {
                      form.setError('preco', { type: 'manual', message: 'O preço não pode ser negativo.' });
                      field.onChange(text);
                    } else {
                      form.clearErrors('preco');
                      field.onChange(aplicarMascaraMoeda(text));
                    }
                  }}
                />
              )} />
              {errors.preco && <Form.Control.Feedback type="invalid">{errors.preco.message}</Form.Control.Feedback>}
            </Form.Group>
          </div>
          <div className="d-flex gap-2">
            <Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : 'Salvar'}</Button>
            <Button as={Link} to="/catalogo" variant="outline-dark">Cancelar</Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}
