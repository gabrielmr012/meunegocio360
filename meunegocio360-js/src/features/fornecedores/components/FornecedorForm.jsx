import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link } from 'react-router';
import fornecedorSchema from '../schemas.js';
import DocumentoInput from '../../../shared/ui/DocumentoInput.jsx';
import ErrorAlert from '../../../shared/ui/ErrorAlert.jsx';
import { aplicarMascaraTelefone, somenteDigitos } from '../../../shared/lib/formatadores.js';

function initialValues(fornecedor) {
  return {
    tipoPessoa: fornecedor?.tipoPessoa || '',
    nome: fornecedor?.nome || '',
    documento: fornecedor?.documento || '',
    email: fornecedor?.email || '',
    telefone: aplicarMascaraTelefone(fornecedor?.telefone || ''),
  };
}

export default function FornecedorForm({ fornecedor, onSave, onReload, submitting = false }) {
  const [serverError, setServerError] = useState(null);
  const [reloadError, setReloadError] = useState(null);
  const form = useForm({
    resolver: zodResolver(fornecedorSchema),
    defaultValues: initialValues(fornecedor),
  });
  const tipo = useWatch({ control: form.control, name: 'tipoPessoa' });
  const { errors, isSubmitting } = form.formState;

  const onInvalid = (formErrors) => {
    const first = ['tipoPessoa', 'nome', 'documento', 'email', 'telefone'].find((field) => formErrors[field]);
    if (first) form.setFocus(first);
  };

  const save = async (values) => {
    setServerError(null);
    setReloadError(null);
    try {
      await onSave({
        ...values,
        documento: somenteDigitos(values.documento),
        telefone: somenteDigitos(values.telefone),
      });
    } catch (error) {
      setServerError(error);
      if (error?.code === 'SUPPLIER_DOCUMENT_DUPLICATE') {
        form.setError('documento', {
          type: 'server',
          message: 'Já existe um fornecedor com este documento. Ele pode estar inativo; busque por ele e reative.',
        });
        form.setFocus('documento');
      } else if (error?.code === 'VALIDATION_ERROR') {
        error.errors?.forEach(({ field, message }) => {
          if (['tipoPessoa', 'nome', 'documento', 'email', 'telefone'].includes(field)) {
            form.setError(field, { type: 'server', message: message || 'Confira este campo.' });
          }
        });
      }
    }
  };

  const reload = async () => {
    try {
      const latest = await onReload();
      if (latest) {
        form.reset(initialValues(latest));
        form.clearErrors();
        setServerError(null);
      }
    } catch (error) {
      setReloadError(error);
    }
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        {serverError?.code === 'VERSION_CONFLICT' && (
          <ErrorAlert message="Este fornecedor foi alterado por outra operação. Recarregue os dados antes de salvar." onRetry={reload} retryLabel="Recarregar dados" />
        )}
        {serverError?.code === 'COMPANY_NOT_ACTIVE' && (
          <Alert variant="warning" role="alert">Cadastre ou ative a empresa para continuar. <Link to="/empresa">Acessar empresa</Link></Alert>
        )}
        {reloadError && <ErrorAlert message="Não foi possível recarregar os dados do fornecedor." onRetry={reload} />}
        <Form onSubmit={form.handleSubmit(save, onInvalid)} noValidate>
          <fieldset className="mb-3">
            <legend className="form-label fs-6">Tipo de pessoa</legend>
            <Controller
              name="tipoPessoa"
              control={form.control}
              render={({ field }) => (
                <div className="d-flex flex-wrap gap-4">
                  {[
                    ['FISICA', 'Pessoa física'],
                    ['JURIDICA', 'Pessoa jurídica'],
                  ].map(([value, label]) => (
                    <div className="form-check" key={value}>
                      <input
                        {...field}
                        checked={field.value === value}
                        className={`form-check-input${errors.tipoPessoa ? ' is-invalid' : ''}`}
                        type="radio"
                        id={`fornecedor-tipo-${value}`}
                        value={value}
                        onChange={(event) => {
                          const digits = somenteDigitos(form.getValues('documento'));
                          const expected = event.target.value === 'FISICA' ? 11 : 14;
                          field.onChange(event);
                          if (digits && digits.length !== expected) {
                            form.setValue('documento', '', { shouldDirty: true, shouldValidate: true });
                          }
                        }}
                      />
                      <label className="form-check-label" htmlFor={`fornecedor-tipo-${value}`}>{label}</label>
                    </div>
                  ))}
                  {errors.tipoPessoa && <div id="fornecedor-tipo-feedback" className="invalid-feedback d-block">{errors.tipoPessoa.message}</div>}
                </div>
              )}
            />
          </fieldset>
          <Form.Group className="mb-3" controlId="fornecedor-nome">
            <Form.Label>{tipo === 'JURIDICA' ? 'Razão social' : 'Nome'}</Form.Label>
            <Form.Control {...form.register('nome')} isInvalid={!!errors.nome} />
            {errors.nome && <Form.Control.Feedback type="invalid">{errors.nome.message}</Form.Control.Feedback>}
          </Form.Group>
          <Controller
            name="documento"
            control={form.control}
            render={({ field }) => (
              <DocumentoInput
                tipoPessoa={tipo}
                value={field.value}
                onChange={field.onChange}
                invalid={!!errors.documento}
                error={errors.documento?.message}
              />
            )}
          />
          <Form.Group className="mb-3" controlId="fornecedor-email">
            <Form.Label>E-mail</Form.Label>
            <Form.Control type="email" autoComplete="email" {...form.register('email')} isInvalid={!!errors.email} />
            {errors.email && <Form.Control.Feedback type="invalid">{errors.email.message}</Form.Control.Feedback>}
          </Form.Group>
          <Form.Group className="mb-3" controlId="fornecedor-telefone">
            <Form.Label>Telefone</Form.Label>
            <Controller
              name="telefone"
              control={form.control}
              render={({ field }) => (
                <Form.Control
                  type="tel"
                  autoComplete="tel"
                  value={aplicarMascaraTelefone(field.value)}
                  isInvalid={!!errors.telefone}
                  onChange={(event) => field.onChange(somenteDigitos(event.target.value))}
                />
              )}
            />
            {errors.telefone && <Form.Control.Feedback type="invalid">{errors.telefone.message}</Form.Control.Feedback>}
          </Form.Group>
          <div className="d-flex gap-2">
            <Button type="submit" variant="primary" disabled={submitting || isSubmitting}>{submitting || isSubmitting ? 'Salvando…' : 'Salvar'}</Button>
            <Button as={Link} to="/fornecedores" variant="outline-dark">Cancelar</Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}
