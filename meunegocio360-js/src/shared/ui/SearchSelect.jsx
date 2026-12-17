import { useEffect, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Form } from 'react-bootstrap';
import ErrorAlert from './ErrorAlert.jsx';

function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
}

export default function SearchSelect({
  value = null,
  onChange,
  invalid = false,
  disabled = false,
  label,
  entityName,
  placeholder = 'Buscar por nome',
  search,
  formatValue,
  renderOption,
  minCaracteres = 2,
  extraParams,
}) {
  const generatedId = useId().replaceAll(':', '');
  const inputId = `${generatedId}-search-select`;
  const listId = `${generatedId}-search-list`;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounced = useDebouncedValue(text);
  const enabled = open && debounced.trim().length >= minCaracteres;
  const query = useQuery({
    queryKey: ['search-select', entityName, debounced, extraParams],
    queryFn: () => search({ q: debounced.trim(), extraParams }),
    enabled,
  });
  const suggestions = query.data?.content || [];
  const showOptions =
    open && enabled && !query.isError && !query.isFetching && suggestions.length > 0;
  const activeOptionId =
    activeIndex >= 0 && activeIndex < suggestions.length
      ? `${listId}-option-${activeIndex}`
      : undefined;

  const select = (item) => {
    onChange(item);
    setText('');
    setActiveIndex(-1);
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (activeIndex >= 0 && activeIndex < suggestions.length) select(suggestions[activeIndex]);
    } else if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
  };

  return (
    <Form.Group controlId={inputId}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type="search"
        role="combobox"
        autoComplete="off"
        value={open ? text : value ? formatValue(value) : ''}
        disabled={disabled}
        isInvalid={invalid}
        aria-invalid={invalid}
        aria-expanded={showOptions}
        aria-controls={listId}
        aria-activedescendant={showOptions ? activeOptionId : undefined}
        aria-autocomplete="list"
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setActiveIndex(-1);
        }}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          setText(event.target.value);
          setActiveIndex(-1);
          setOpen(true);
          if (value) onChange(null);
        }}
        onKeyDown={handleKeyDown}
      />
      {invalid && (
        <Form.Control.Feedback type="invalid" role="alert">
          Selecione uma opção.
        </Form.Control.Feedback>
      )}
      <div id={listId} role="listbox" aria-label={`Sugestões de ${entityName}`} hidden={!showOptions}>
        {suggestions.map((item, index) => (
          <div
            key={item.id}
            id={`${listId}-option-${index}`}
            role="option"
            tabIndex={-1}
            aria-selected={activeIndex === index}
            className="cliente-select-option"
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => select(item)}
          >
            {renderOption(item)}
          </div>
        ))}
      </div>
      {open && !enabled && (
        <div className="cliente-select-results cliente-select-message" role="status" aria-live="polite">
          Digite ao menos {minCaracteres} caracteres.
        </div>
      )}
      {open && enabled && query.isError && (
        <div className="cliente-select-results cliente-select-message">
          <ErrorAlert message={`Erro ao buscar ${entityName}.`} onRetry={() => query.refetch()} />
        </div>
      )}
      {open && enabled && (text.trim() !== debounced.trim() || query.isFetching) && (
        <div className="cliente-select-results cliente-select-message" role="status" aria-live="polite">
          Buscando…
        </div>
      )}
      {open && enabled && !query.isFetching && !query.isError && suggestions.length === 0 && (
        <div className="cliente-select-results cliente-select-message" role="status" aria-live="polite">
          Nenhum {entityName} encontrado.
        </div>
      )}
    </Form.Group>
  );
}
