import SearchSelect from '../../../shared/ui/SearchSelect.jsx';
import { getFornecedores } from '../api/fornecedoresApi.js';
import { aplicarMascaraCnpj, aplicarMascaraCpf, somenteDigitos } from '../../../shared/lib/formatadores.js';

function documento(valor) {
  return somenteDigitos(valor).length === 11 ? aplicarMascaraCpf(valor) : aplicarMascaraCnpj(valor);
}

export default function FornecedorSelect({ value = null, onChange, invalid = false, disabled = false, label = 'Fornecedor' }) {
  return (
    <SearchSelect
      value={value}
      onChange={onChange}
      invalid={invalid}
      disabled={disabled}
      label={label}
      entityName="fornecedor"
      placeholder="Buscar por nome ou documento"
      search={({ q }) => getFornecedores({ q, situacao: 'ATIVO', page: 0, size: 10 })}
      formatValue={(fornecedor) => `${fornecedor.nome} — ${documento(fornecedor.documento)}`}
      renderOption={(fornecedor) => (
        <>
          <span className="d-block">{fornecedor.nome}</span>
          <small className="text-secondary">{documento(fornecedor.documento)}</small>
        </>
      )}
    />
  );
}
