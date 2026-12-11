import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador de GraphQL: indente queries e schemas",
  features: [
    "Formate queries, mutations, fragments e definições de schema GraphQL com o Prettier",
    "Um campo por linha, com 2 espaços de indentação por nível",
    "Strings e comentários # mantidos exatamente como foram escritos",
    "Erros de sintaxe informados com linha e coluna",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate uma query GraphQL">
        <P>
          Cole uma query, mutation, subscription, fragment ou schema em{" "}
          <strong>Query / Schema GraphQL</strong> e clique em <strong>Formatar GraphQL</strong>. O
          resultado aparece como <strong>GraphQL formatado</strong> com um botão de copiar, e{" "}
          <strong>Redefinir</strong> limpa os dois campos. Ele é mais útil para queries de uma
          linha copiadas de um log de rede, de um comando cURL ou do corpo JSON de uma
          requisição:
        </P>
        <Pre label="Entrada">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Formatar GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="O que o formatador muda">
        <P>
          A ferramenta faz o parse do documento e o imprime de novo com o printer de GraphQL do{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, então o layout depende da
          estrutura da query, e não de como ela foi digitada:
        </P>
        <List>
          <Item>
            cada campo de um selection set vai para a sua própria linha, quer a entrada os
            separasse com espaços, quebras de linha ou{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              vírgulas insignificantes
            </Ext>
            ;
          </Item>
          <Item>cada nível de chaves é indentado com 2 espaços;</Item>
          <Item>
            argumentos e definições de variáveis ficam em uma linha, com <C>, </C> entre eles,
            enquanto couberem em 80 caracteres, e ganham uma linha cada quando não cabem;
          </Item>
          <Item>
            os dois-pontos recebem um espaço depois, e a chave de abertura um espaço antes.
          </Item>
        </List>
        <Pre label="Entrada">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Formatar GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          Valores de string e comentários são mantidos como foram escritos. Dois-pontos ou uma
          vírgula dentro de uma string fazem parte do valor, e um comentário <C>#</C> continua na
          sua própria linha, ou no fim da linha em que foi escrito:
        </P>
        <Pre label="Entrada">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Formatar GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Formatar GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Erros de sintaxe">
        <P>
          Um documento que não tem sintaxe GraphQL válida não é formatado. Em vez disso, o erro
          aponta o problema com a linha e a coluna, por exemplo{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> para o incompleto{" "}
          <C>{"query { user {"}</C>, ou <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> para uma
          chave de fechamento a mais. Uma seleção de campos sozinha, como{" "}
          <C>{"posts(first: 5) { title }"}</C>, também não é um documento; envolva-a primeiro em{" "}
          <C>{"query { ... }"}</C>.
        </P>
        <P>
          A ferramenta só verifica a sintaxe. Ela não conhece o seu schema, então um campo com
          erro de digitação ou um argumento faltando é formatado sem nenhum aviso. Quem valida
          as queries contra o schema é o seu servidor ou uma IDE de GraphQL.
        </P>
      </Section>

      <Section title="Documentos GraphQL em resumo">
        <P>
          A{" "}
          <Ext href="https://spec.graphql.org/October2021/">especificação do GraphQL</Ext> define
          dois tipos de documento que esta ferramenta consegue formatar. Documentos executáveis
          contêm operações e fragments. A schema definition language (SDL) descreve os tipos que
          um servidor expõe.
        </P>
        <Table
          caption="Palavras-chave comuns do GraphQL"
          head={["Palavra-chave", "Tipo", "Finalidade"]}
          rows={[
            [<C key="k">query</C>, "Operação", "Ler dados; a palavra-chave pode ser omitida em uma query anônima"],
            [<C key="k">mutation</C>, "Operação", "Alterar dados e retornar o resultado"],
            [<C key="k">subscription</C>, "Operação", "Receber um fluxo de resultados conforme os eventos acontecem"],
            [<C key="k">fragment</C>, "Executável", "Um selection set reutilizável, expandido com ...Name"],
            [<C key="k">type</C>, "Schema", "Um tipo de objeto com campos"],
            [<C key="k">input</C>, "Schema", "Um tipo de objeto usado como argumento"],
            [<C key="k">enum</C>, "Schema", "Um conjunto fixo de valores permitidos"],
            [<C key="k">interface</C>, "Schema", "Campos que vários tipos de objeto compartilham"],
          ]}
        />
        <P>As definições de schema ficam com um campo por linha, como os selection sets:</P>
        <Pre label="Formatar GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A formatação roda no seu navegador. A ferramenta não envia a sua query para nenhum
          endpoint GraphQL nem para qualquer outro lugar, e não a armazena, então queries que
          contêm IDs, tokens em argumentos ou nomes de campos internos ficam no seu
          dispositivo.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          As respostas GraphQL são JSON: formate-as com o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">formatador de JSON</ToolLink> e extraia
          campos aninhados com o{" "}
          <ToolLink id="json-path" locale="pt-BR">localizador de JSON Path</ToolLink>. Para
          queries de banco de dados, use o{" "}
          <ToolLink id="sql-formatter" locale="pt-BR">formatador de SQL</ToolLink> e, para o
          código dos resolvers, o{" "}
          <ToolLink id="js-formatter" locale="pt-BR">formatador de JavaScript</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formato uma query GraphQL online?",
      answer:
        "Cole a query na entrada e clique em Formatar GraphQL. A ferramenta faz o parse e imprime um campo por linha, com dois espaços de indentação por nível, e você pode copiar o resultado.",
    },
    {
      question: "Por que os meus argumentos ficam em uma linha só?",
      answer:
        "Argumentos e definições de variáveis ficam em uma linha enquanto ela couber em 80 caracteres. Listas mais longas são quebradas com um argumento por linha.",
    },
    {
      question: "O formatador de GraphQL valida a minha query?",
      answer:
        "Ele verifica a sintaxe: documentos inválidos mostram um erro com a linha e a coluna em vez de um resultado. Ele não confere campos nem argumentos contra um schema; para isso, use o seu servidor GraphQL ou a sua IDE.",
    },
    {
      question: "O formatador pode alterar a minha query?",
      answer:
        "Só o layout. Strings, comentários, nomes e valores são mantidos como foram escritos, então a query formatada significa exatamente o mesmo que a original.",
    },
    {
      question: "A minha query GraphQL é enviada para algum lugar?",
      answer:
        "Não. A query é formatada no seu navegador e não é enviada para um servidor GraphQL nem armazenada.",
    },
  ],
};
