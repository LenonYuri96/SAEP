# Sistema Web Fotografia Gelada

## Contextualização

A **Fotografia Gelada** é uma empresa que está iniciando no mercado de fotografia e deseja desenvolver um sistema web oficial para divulgar seus trabalhos e interagir com seu público. O objetivo principal é criar uma plataforma onde os usuários possam visualizar as fotos da empresa, interagir com curtidas e comentários, e onde somente usuários logados possam realizar essas interações.

## Desafio

O desafio proposto consiste em desenvolver um sistema web onde a empresa possa exibir os trabalhos realizados e possibilitar a interação do público através de curtidas e comentários. Apenas usuários logados terão permissão para interagir com as publicações.

## Objetivo

O objetivo é implementar:

1. **Diagrama Entidade-Relacionamento (DER)**  
   Um diagrama contendo as tabelas, relações, campos e chaves do banco de dados necessários para o sistema de Fotografia Gelada.

2. **Estrutura do Banco de Dados e Importação de Dados**  
   Criar o banco de dados, as tabelas e importar os dados presentes no arquivo `usuarios.csv` para a tabela de usuários do banco de dados.

3. **Single Page Application (SPA)**  
   Desenvolver uma Single Page Application (SPA) para exibir as fotografias da empresa e permitir interações de curtidas e comentários pelos usuários logados.

## Resultados e Entregas Esperados

### 1. **Diagrama Entidade-Relacionamento (DER)**
O diagrama DER deve ser desenvolvido com base no arquivo `usuarios.csv`, incluindo as tabelas, chaves e relações necessárias para o banco de dados. O arquivo gerado deve ser exportado no formato PDF.

**Exemplo de entrega**: `NomeSobrenome_DER.pdf`

### 2. **Banco de Dados e Importação de Dados**
Criar a estrutura física do banco de dados conforme o diagrama DER. O banco de dados deve ser exportado como arquivo SQL.

**Exemplo de entrega**: `nomeSobrenome_NomeBanco.sql`

### 3. **Single Page Application (SPA)**
Desenvolver uma SPA que exibe as fotografias disponíveis para interação. A SPA deve permitir que apenas usuários logados possam curtir e comentar nas fotos.

---

## Passo a Passo para Implementação

1. **Criação do Banco de Dados e Tabelas**
    - Criar um banco de dados chamado `natureza_selvagem` com as tabelas `usuarios`, `fotografias`, `comentarios`, `curtidas`.

2. **Conexão com o Banco de Dados**
    - Utilizar PHP e PDO para fazer a conexão com o banco de dados.

3. **Importação dos Dados**
    - Importar os dados do arquivo `usuarios.csv` para a tabela `usuarios`.

4. **Desenvolvimento da SPA**
    - Criar a interface da SPA para exibição das fotografias e interações de curtidas e comentários.

5. **Testar Localmente**
    - Testar o sistema localmente no XAMPP, garantindo que a SPA funcione corretamente.

---

## Tecnologias Utilizadas

- **Frontend**: HTML, CSS, JavaScript, AJAX
- **Backend**: PHP (PDO para conexão com o MySQL)
- **Banco de Dados**: MySQL
- **Ferramentas**: XAMPP, phpMyAdmin, editor de código (VS Code, Sublime Text, etc.)

---

## Como Executar o Projeto

1. **Instalar o XAMPP**  
   Baixe e instale o XAMPP para rodar o servidor Apache e o MySQL localmente.

2. **Configuração do Banco de Dados**  
   Abra o phpMyAdmin e execute o script SQL para criar o banco de dados e as tabelas.

3. **Importar os Dados**  
   Coloque o arquivo `usuarios.csv` na pasta do projeto e execute o script PHP para importar os dados para a tabela `usuarios`.

4. **Executar a SPA**  
   Abra o navegador e acesse `http://localhost/[pasta_do_projeto]/index.html` para testar a SPA.

---

## Contato

- Nome: **[Seu Nome Completo]**
- E-mail: **[Seu E-mail]**
