import SearchSelect from '../../../shared/ui/SearchSelect.jsx';
import {
  aplicarMascaraCnpj,
  aplicarMascaraCpf,
  somenteDigitos,
} from '../../../shared/lib/formatadores.js';
import { getClientes } from '../api/clientesApi.js';

function formatarDocumento(cliente) {
  return cliente.tipoPessoa === 'FISICA' ||
    somenteDigitos(cliente.documento).length === 11
    ? aplicarMascaraCpf(cliente.documento)
    : aplicarMascaraCnpj(cliente.documento);
}

function labelCliente(cliente) {
  return `${cliente.nome} — ${formatarDocumento(cliente)}`;
}

export default function ClienteSelect({
  value = null,
  onChange,
  invalid = false,
  disabled = false,
  label = 'Cliente',
}) {
  return (
    <SearchSelect
      value={value}
      onChange={onChange}
      invalid={invalid}
      disabled={disabled}
      label={label}
      entityName="cliente"
      placeholder="Buscar por nome ou documento"
      search={({ q }) => getClientes({ q, situacao: 'ATIVO', page: 0, size: 10 })}
      formatValue={labelCliente}
      renderOption={(cliente) => (
        <>
          <span className="d-block">{cliente.nome}</span>
          <small className="text-secondary">{formatarDocumento(cliente)}</small>
        </>
      )}
    />
  );
}
