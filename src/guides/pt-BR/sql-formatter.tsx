import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador de SQL: cada cláusula na própria linha",
  features: [
    "Formata consultas para SQL padrão, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake e mais",
    "Começa cada cláusula na própria linha e indenta o conteúdo dela com 2 espaços",
    "Coloca as palavras-chave SQL em maiúsculas e mantém juntas as palavras-chave compostas, como LEFT JOIN",
    "Deixa literais de string, identificadores entre aspas e comentários exatamente como foram escritos",
    "Informa consultas que o dialeto escolhido não consegue ler",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate uma consulta SQL">
        <P>
          Escolha seu banco de dados em <strong>Dialeto SQL</strong>, cole uma consulta em{" "}
          <strong>Entrada SQL</strong> e clique em <strong>Formatar SQL</strong>. O resultado
          aparece em <strong>SQL formatado</strong> com um botão de copiar;{" "}
          <strong>Redefinir</strong> limpa as duas caixas. Uma consulta de uma linha vinda de um
          log ou de um ORM fica legível num piscar de olhos:
        </P>
        <Pre label="Entrada SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="SQL formatado">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="O que o formatador faz">
        <P>
          A formatação é feita pela biblioteca de código aberto{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>, que
          divide a consulta em tokens usando as regras do dialeto selecionado antes de mudar
          qualquer espaço em branco.
        </P>
        <List>
          <Item>
            Cada palavra-chave de cláusula (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C> e assim por diante) inicia uma linha, e o conteúdo da
            cláusula é indentado com dois espaços, uma coluna ou condição por linha.
          </Item>
          <Item>
            Palavras-chave como <C>AS</C>, <C>DESC</C> e <C>TRUE</C> ficam em maiúsculas. Nomes
            de funções como <C>count</C> e os nomes das suas tabelas e colunas mantêm a
            capitalização.
          </Item>
          <Item>
            Joins ficam em uma linha com a condição, listas curtas ficam na mesma linha, e
            subconsultas são indentadas dentro dos parênteses:
          </Item>
        </List>
        <Pre label="SQL formatado">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="SQL formatado">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          Várias instruções separadas por <C>;</C> são formatadas uma depois da outra, com uma
          linha em branco entre elas. As palavras-chave SQL não diferenciam maiúsculas de
          minúsculas, então colocá-las em maiúsculas não muda nada para o banco de dados; veja,
          por exemplo, a documentação da{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            estrutura léxica do PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Strings e comentários não são tocados">
        <P>
          Literais de string, identificadores entre aspas e comentários são tokens únicos, então
          palavras e vírgulas dentro deles nunca são colocadas em maiúsculas nem divididas. Uma
          consulta que compara com <C>{`'where are you, and why'`}</C> mantém esse valor como
          está:
        </P>
        <Pre label="SQL formatado">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Um comentário de linha <C>--</C> mantém a quebra de linha, então o código depois dele
          continua ativo na linha seguinte:
        </P>
        <Pre label="Entrada SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="SQL formatado">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Como escolher um dialeto">
        <P>
          Os bancos de dados diferem na forma de colocar identificadores entre aspas e de
          escrever placeholders, então escolha o dialeto para o qual a consulta foi escrita.{" "}
          <strong>SQL padrão</strong> aceita placeholders <C>?</C>, mas não o <C>$1</C> numerado
          do PostgreSQL; com <strong>PostgreSQL</strong> selecionado,{" "}
          <C>select * from t where id = $1 and x = ?</C> é formatado assim:
        </P>
        <Pre label="SQL formatado">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Identificadores com crase do MySQL, como <C>`name`</C>, e identificadores entre
          colchetes do SQL Server, como <C>[name]</C>, funcionam com os próprios dialetos. Os
          placeholders são mantidos como estão, então você pode formatar primeiro uma consulta de
          ORM e substituir os valores depois.
        </P>
      </Section>

      <Section title="Erros">
        <P>
          Quando o dialeto selecionado não consegue ler a consulta, a ferramenta mostra um erro
          com a linha e a coluna em vez de um resultado. Em <strong>SQL padrão</strong>, a
          consulta com <C>$1</C> acima resulta em:
        </P>
        <Pre label="Erro">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Uma string ou um parêntese não fechado é informado da mesma forma. Mas o formatador não
          é um validador: ele verifica apenas o que precisa para organizar a consulta, então uma
          consulta sem o nome de uma tabela ou com uma coluna desconhecida ainda pode ser
          formatada. Execute a consulta no seu banco de dados para verificá-la.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A formatação roda no seu navegador. A consulta não é enviada a um servidor, não é
          executada e não é armazenada, então os nomes de tabelas, nomes de colunas e valores
          dela ficam na sua máquina.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">Formatador de JSON</ToolLink> para
            resultados de consultas retornados como JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="pt-BR">CSV para JSON</ToolLink> para conjuntos de
            resultados exportados.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="pt-BR">Comparador de textos</ToolLink> para
            comparar a consulta formatada com a original.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="pt-BR">Conversor de timestamp Epoch</ToolLink>{" "}
            para colunas de timestamp.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formato uma consulta SQL?",
      answer:
        "Escolha o dialeto SQL, cole a consulta e clique em Formatar SQL. Cada cláusula, como SELECT, FROM, WHERE, GROUP BY e ORDER BY, inicia uma linha, o conteúdo dela é indentado com dois espaços e as palavras-chave ficam em maiúsculas.",
    },
    {
      question: "O formatador de SQL valida minha consulta?",
      answer:
        "Só em parte. Uma consulta que o dialeto selecionado não consegue ler, como uma string ou um parêntese não fechado ou uma sintaxe de outro banco de dados, é informada com a linha e a coluna. Tabelas ausentes, colunas desconhecidas e outros erros que o banco de dados detectaria não são verificados.",
    },
    {
      question: "A formatação pode mudar o que minha consulta faz?",
      answer:
        "Não. Só mudam os espaços em branco e a capitalização das palavras-chave. Literais de string, identificadores entre aspas e comentários são mantidos exatamente como foram escritos, e um comentário de linha -- mantém a quebra de linha, então o código depois dele não vira comentário.",
    },
    {
      question: "Quais dialetos SQL são suportados?",
      answer:
        "SQL padrão, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive e Db2. Escolha aquele para o qual a consulta foi escrita, para que os identificadores, placeholders e palavras-chave dela sejam reconhecidos.",
    },
  ],
};
