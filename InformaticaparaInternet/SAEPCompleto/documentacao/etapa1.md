# Projeto: Natureza Selvagem - Etapa 1: Modelagem do Banco de Dados

## Objetivo
Criar um sistema web para exibir fotografias da natureza, com interações de curtidas e comentários (apenas para usuários logados).

---

## Etapa 1: Planejamento e DER (Diagrama Entidade-Relacionamento)

**Tempo sugerido:** 30 minutos

### 1. Entendendo os Requisitos do Banco de Dados

Antes de criar o DER, vamos entender completamente o que precisamos armazenar:

#### Tabelas Necessárias:

1. **usuarios**
   - Armazena informações dos usuários que podem interagir com o sistema
   - Campos essenciais: ID, nome, telefone (para login), senha (criptografada)
   - Relacionamentos: Pode fazer muitos comentários e muitas curtidas

2. **fotografias**
   - Armazena as imagens da natureza que serão exibidas
   - Campos essenciais: ID, nome do arquivo, título opcional
   - Relacionamentos: Pode receber muitos comentários e muitas curtidas

3. **comentarios**
   - Armazena os comentários feitos pelos usuários nas fotos
   - Campos essenciais: ID, texto do comentário, referências ao usuário e foto
   - Relacionamentos: Pertence a um usuário e a uma foto

4. **curtidas**
   - Armazena as curtidas dos usuários nas fotos
   - Campos essenciais: ID, referências ao usuário e foto
   - Relacionamentos: Pertence a um usuário e a uma foto
   - Restrição: Um usuário só pode curtir uma foto uma vez

### 2. Criando o Diagrama Entidade-Relacionamento (DER)

Vamos criar o DER passo a passo:

#### Passo 1: Identificar as Entidades
- Usuários
- Fotografias
- Comentários
- Curtidas

#### Passo 2: Definir os Atributos para Cada Entidade

**Usuários:**
- id (PK, Int, Auto Increment)
- nome (Varchar 255, Not Null)
- telefone (Varchar 20, Not Null, Unique)
- senha (Varchar 255, Not Null)
- data_cadastro (Datetime, Default Current Timestamp)

**Fotografias:**
- id (PK, Int, Auto Increment)
- nome_arquivo (Varchar 255, Not Null)
- titulo (Varchar 255, Nullable)
- data_upload (Datetime, Default Current Timestamp)

**Comentários:**
- id (PK, Int, Auto Increment)
- id_usuario (FK para usuarios)
- id_fotografia (FK para fotografias)
- texto (Text, Not Null)
- data (Datetime, Default Current Timestamp)

**Curtidas:**
- id (PK, Int, Auto Increment)
- id_usuario (FK para usuarios)
- id_fotografia (FK para fotografias)
- data (Datetime, Default Current Timestamp)

#### Passo 3: Definir os Relacionamentos

1. **Usuário → Comentário**
   - Um usuário pode fazer MUITOS comentários (1:N)
   - Relação: `usuarios.id` → `comentarios.id_usuario`

2. **Fotografia → Comentário**
   - Uma fotografia pode receber MUITOS comentários (1:N)
   - Relação: `fotografias.id` → `comentarios.id_fotografia`

3. **Usuário → Curtida**
   - Um usuário pode curtir MUITAS fotografias (1:N)
   - Relação: `usuarios.id` → `curtidas.id_usuario`

4. **Fotografia → Curtida**
   - Uma fotografia pode receber MUITAS curtidas (1:N)
   - Relação: `fotografias.id` → `curtidas.id_fotografia`

#### Passo 4: Adicionar Restrições Importantes

- **Unicidade na curtida**: Um usuário só pode curtir uma foto uma vez
  - Solução: Chave única composta (id_usuario + id_fotografia)
  
- **Integridade referencial**: Quando um usuário ou foto for deletado, todas suas curtidas e comentários devem ser removidos
  - Solução: `ON DELETE CASCADE` nas chaves estrangeiras

#### Passo 5: Desenhar o DER

Use a seguinte estrutura visual:

```
+-------------+       +----------------+       +---------------+
|   USUÁRIOS  |       |   COMENTÁRIOS  |       |  FOTOGRAFIAS  |
+-------------+       +----------------+       +---------------+
| PK: id      |1    N | PK: id         |N    1 | PK: id        |
|    nome     |-------| FK: id_usuario |-------|    nome_arquivo|
|    telefone |       | FK: id_fotografia|     |    titulo     |
|    senha    |       |    texto       |       |    data_upload|
|    data_cadastro|   |    data        |       +---------------+
+-------------+       +----------------+
        |                                   ^
        |                                   |
        |          +-------------+          |
        |1        |   CURTIDAS   |        N|
        +-------->| PK: id       |<--------+
                   | FK: id_usuario |
                   | FK: id_fotografia |
                   |    data       |
                   +-------------+
```


**Legenda Detalhada:**

1. **Entidades (Tabelas)**
   - Representadas por retângulos com nome em maiúsculas
   - Lista de atributos internos com identificação de chaves:
     - `PK` = Primary Key (Chave Primária)
     - `FK` = Foreign Key (Chave Estrangeira)

2. **Relacionamentos**
   - Linhas conectando as entidades
   - Cardinalidades indicadas por:
     - `1` (um) - Lado obrigatório do relacionamento
     - `N` (muitos) - Lado múltiplo do relacionamento
   - Direção indicada por:
     - `----->` Relacionamento obrigatório
     - `- - ->` Relacionamento opcional (não usado neste caso)

3. **Características Especiais**
   - Relacionamento Usuário-Comentário:
     - Um usuário (1) pode fazer muitos comentários (N)
   - Relacionamento Fotografia-Comentário:
     - Uma fotografia (1) pode receber muitos comentários (N)
   - Relacionamento Usuário-Curtida:
     - Um usuário (1) pode curtir muitas fotografias (N)
   - Relacionamento Fotografia-Curtida:
     - Uma fotografia (1) pode receber muitas curtidas (N)
   - Restrição UNIQUE implícita:
     - Par (id_usuario, id_fotografia) nas curtidas deve ser único

### 3. Ferramentas Recomendadas

1. **draw.io** (online, gratuito)
   - Acesse: https://app.diagrams.net/
   - Selecione "Entity Relationship" nos templates
   - Use retângulos para entidades e losangos para relacionamentos (opcional)

2. **MySQL Workbench** (para DER mais técnico)
   - Ferramenta "Model" → "Add Diagram"
   - Crie tabelas visualmente e estabeleça os relacionamentos

3. **Lucidchart** (alternativa online)

### 4. Exportando o DER

Ao finalizar:
1. Arquivo → Exportar como → PDF
2. Nomeie o arquivo como: `SeuNome_DER.pdf`
3. Verifique se todos os elementos estão legíveis

### 5. Dicas para um Bom DER

1. Mantenha a consistência nos nomes:
   - Use sempre singular ou plural (recomendo singular)
   - Padronize os prefixos (id_ ou _id)

2. Documente os tipos de dados:
   - Inclua os tipos (INT, VARCHAR, etc.) no diagrama ou em uma legenda

3. Destaque as restrições:
   - PK (Primary Key) em negrito
   - FK (Foreign Key) com setas claras
   - UNIQUE com um sublinhado duplo

4. Use cores para diferenciar:
   - Entidades em uma cor
   - Relacionamentos em outra
   - Atributos em neutro

### Modelo Final Esperado

Seu DER deve conter:

1. Quatro entidades (tabelas) com seus atributos
2. Relacionamentos claros entre elas
3. Cardinalidades indicadas (1:N)
4. Principais restrições marcadas (PK, FK, UNIQUE)
5. Legenda explicando os símbolos usados

---

**Próximos passos:** Após a aprovação do DER, partiremos para a implementação física do banco de dados com SQL.