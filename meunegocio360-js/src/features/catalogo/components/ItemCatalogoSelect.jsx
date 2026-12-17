import SearchSelect from '../../../shared/ui/SearchSelect.jsx';
import { getItensCatalogo } from '../api/catalogoApi.js';
import { formatarMoedaDecimal } from '../../../shared/lib/formatadores.js';

export default function ItemCatalogoSelect({
  value = null,
  onChange,
  tipo = '',
  invalid = false,
  disabled = false,
  label = 'Item',
}) {
  return (
    <SearchSelect
      value={value}
      onChange={onChange}
      invalid={invalid}
      disabled={disabled}
      label={label}
      entityName="item"
      placeholder="Buscar por nome ou código"
      extraParams={{ tipo }}
      search={({ q, extraParams }) =>
        getItensCatalogo({ q, tipo: extraParams.tipo, situacao: 'ATIVO', page: 0, size: 10 })
      }
      formatValue={(item) => `${item.nome}${item.codigo ? ` — ${item.codigo}` : ''}`}
      renderOption={(item) => (
        <>
          <span className="d-block">{item.nome}</span>
          <small className="text-secondary">
            {item.codigo ? `${item.codigo} · ` : ''}{item.tipo === 'PRODUTO' ? 'Produto' : 'Serviço'} · {formatarMoedaDecimal(item.preco)}
          </small>
        </>
      )}
    />
  );
}
