CREATE TABLE categoria (
    id UUID NOT NULL,
    empresa_id UUID NOT NULL,
    nome VARCHAR(80) NOT NULL,
    nome_busca VARCHAR(80) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ(6) NOT NULL,
    atualizado_em TIMESTAMPTZ(6) NOT NULL,
    versao BIGINT NOT NULL,
    CONSTRAINT pk_categoria PRIMARY KEY (id),
    CONSTRAINT fk_categoria_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT uk_categoria_empresa_nome UNIQUE (empresa_id, nome_busca)
);

CREATE INDEX idx_categoria_empresa_nome ON categoria (empresa_id, nome_busca);

CREATE TABLE item_catalogo (
    id UUID NOT NULL,
    empresa_id UUID NOT NULL,
    categoria_id UUID,
    tipo VARCHAR(10) NOT NULL,
    codigo VARCHAR(40),
    nome VARCHAR(150) NOT NULL,
    nome_busca VARCHAR(150) NOT NULL,
    descricao VARCHAR(500),
    unidade VARCHAR(6) NOT NULL,
    preco NUMERIC(12, 2) NOT NULL,
    estoque_minimo NUMERIC(15, 3) NOT NULL DEFAULT 0,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ(6) NOT NULL,
    atualizado_em TIMESTAMPTZ(6) NOT NULL,
    versao BIGINT NOT NULL,
    CONSTRAINT pk_item_catalogo PRIMARY KEY (id),
    CONSTRAINT fk_item_catalogo_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT fk_item_catalogo_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
    CONSTRAINT ck_item_catalogo_tipo CHECK (tipo IN ('PRODUTO', 'SERVICO')),
    CONSTRAINT ck_item_catalogo_preco CHECK (preco >= 0),
    CONSTRAINT ck_item_catalogo_estoque_minimo CHECK (estoque_minimo >= 0),
    CONSTRAINT uk_item_catalogo_empresa_codigo UNIQUE (empresa_id, codigo)
);

CREATE INDEX idx_item_catalogo_empresa_tipo_ativo ON item_catalogo (empresa_id, tipo, ativo);
CREATE INDEX idx_item_catalogo_empresa_nome ON item_catalogo (empresa_id, nome_busca);
CREATE INDEX idx_item_catalogo_categoria ON item_catalogo (categoria_id);
