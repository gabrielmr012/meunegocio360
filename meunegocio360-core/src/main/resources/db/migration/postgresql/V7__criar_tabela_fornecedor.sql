CREATE TABLE fornecedor (
    id UUID NOT NULL,
    empresa_id UUID NOT NULL,
    tipo_pessoa VARCHAR(10) NOT NULL,
    nome VARCHAR(150) NOT NULL,
    nome_busca VARCHAR(150) NOT NULL,
    documento VARCHAR(14) NOT NULL,
    email VARCHAR(160),
    telefone VARCHAR(11),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ(6) NOT NULL,
    atualizado_em TIMESTAMPTZ(6) NOT NULL,
    versao BIGINT NOT NULL,
    CONSTRAINT pk_fornecedor PRIMARY KEY (id),
    CONSTRAINT fk_fornecedor_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT ck_fornecedor_tipo_pessoa CHECK (tipo_pessoa IN ('FISICA', 'JURIDICA')),
    CONSTRAINT uk_fornecedor_empresa_documento UNIQUE (empresa_id, documento)
);

CREATE INDEX idx_fornecedor_empresa_nome ON fornecedor (empresa_id, nome_busca);
CREATE INDEX idx_fornecedor_empresa_ativo ON fornecedor (empresa_id, ativo);
