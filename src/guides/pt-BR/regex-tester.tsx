import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Testador de regex: teste expressões regulares JavaScript online",
  features: [
    "Teste um padrão contra um texto com o próprio motor de regex JavaScript do navegador",
    "Flags g, i, m, s, u e as outras que o JavaScript suporta",
    "Cada correspondência com sua posição e seus grupos de captura",
    "Mensagem de erro do motor para padrões ou flags inválidos",
    "Copie todas as correspondências como texto",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Teste uma expressão regular">
        <P>
          Digite um padrão em <strong>Padrão de expressão regular</strong> sem as barras em volta,
          defina as <strong>Flags</strong> (o campo começa com <C>g</C>) e cole o seu texto em{" "}
          <strong>String de teste</strong>. Os resultados se atualizam assim que qualquer um dos
          três campos muda, seja ao digitar, colar ou apagar.
        </P>
        <P>
          Em <strong>Correspondências</strong> você vê a contagem e um item por correspondência:
          o texto encontrado, a <strong>Posição</strong> (um índice de caractere na string de
          teste, começando em zero) e, quando o padrão tem grupos de captura, os{" "}
          <strong>Grupos</strong> como <C>$1</C>, <C>$2</C> e assim por diante. Quando nada
          corresponde, você vê <strong>Nenhuma correspondência encontrada</strong>.
        </P>
        <Pre label="Padrão, flags e string de teste">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Correspondências (2)">{`
Correspondência 1: "alice@example.com"
Posição: 0
Grupos: $1="alice", $2="example"
Correspondência 2: "bob@test.com"
Posição: 19
Grupos: $1="bob", $2="test"
`}</Pre>
        <P>
          O botão de copiar ao lado da contagem coloca a lista inteira na sua área de
          transferência, uma correspondência por linha:
        </P>
        <Pre label="Texto copiado">{`
Correspondência 1: "alice@example.com" (Posição: 0) [Grupos: $1="alice", $2="example"]
Correspondência 2: "bob@test.com" (Posição: 19) [Grupos: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flags">
        <P>
          O padrão é compilado com o <C>RegExp</C> do JavaScript, então a sintaxe e as flags são
          as das{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            expressões regulares do JavaScript
          </Ext>
          , definidas na{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            especificação ECMAScript
          </Ext>
          . Um padrão que funciona aqui funciona do mesmo jeito no Node.js e em código de
          navegador.
        </P>
        <Table
          caption="Flags de regex e seu efeito, com resultados desta ferramenta"
          head={["Flag", "Efeito", "Exemplo"]}
          rows={[
            [
              <C key="f">g</C>,
              "Encontra todas as correspondências. Sem ela, só a primeira é listada.",
              "O padrão de e-mail acima dá 2 correspondências com g e 1 sem.",
            ],
            [
              <C key="f">i</C>,
              "Ignora maiúsculas e minúsculas.",
              <span key="e">
                <C>error</C> com <C>gi</C> encontra Error, error e ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> e <C>$</C> correspondem a cada quebra de linha, não só ao início e ao fim.
              </span>,
              <span key="e">
                <C>^\w+</C> em duas linhas: 1 correspondência com <C>g</C>, 2 com <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> também corresponde a quebras de linha.
              </span>,
              <span key="e">
                <C>a.c</C> encontra <C>a</C>, quebra de linha, <C>c</C> só com <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Modo Unicode: code points, escapes \\u{...} e escapes de propriedade como \\p{L}.", "-"],
          ]}
        />
        <P>
          O motor também aceita <C>y</C> (sticky), <C>d</C> (índices das correspondências) e{" "}
          <C>v</C> (o modo mais novo de conjuntos Unicode) nos navegadores que os suportam. Letras
          que ele não conhece geram um erro.
        </P>
      </Section>

      <Section title="Erros e surpresas">
        <Table
          caption="Padrões e flags inválidos e a mensagem exibida"
          head={["Entrada", "Mensagem (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          A mensagem vem do navegador, então o Firefox e o Safari a escrevem de outro jeito. Algumas
          outras coisas que vale saber:
        </P>
        <List>
          <Item>
            <strong>Grupos nomeados são numerados.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> em <C>v2024-05 and 2025-11</C> lista{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; os nomes não aparecem.
          </Item>
          <Item>
            <strong>Grupos que não participaram</strong> são marcados com{" "}
            <C>(sem correspondência)</C>: <C>(a)(b)?</C> em <C>a ab</C> dá{" "}
            <C>$1=&quot;a&quot;, $2 (sem correspondência)</C> na primeira correspondência e{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> na segunda. Um grupo que correspondeu a uma
            string vazia aparece como <C>&quot;&quot;</C>, então os dois casos ficam distintos.
          </Item>
          <Item>
            <strong>Escape uma vez só.</strong> Digite o padrão como você escreveria entre barras:{" "}
            <C>\d+</C>, e não o <C>\\d+</C> duplicado que você precisa dentro de uma string no
            código-fonte.
          </Item>
          <Item>
            <strong>Correspondências vazias são listadas.</strong> Padrões que podem não
            corresponder a nada, como <C>a*</C> ou <C>^</C>, também correspondem à string vazia
            entre os caracteres. A ferramenta avança um caractere após cada correspondência vazia,
            como faz o <C>String.prototype.matchAll</C>, então <C>a*</C> em <C>baac</C> dá 4
            correspondências: <C>&quot;&quot;</C> em 0, <C>&quot;aa&quot;</C> em 1,{" "}
            <C>&quot;&quot;</C> em 3 e <C>&quot;&quot;</C> em 4. Com <C>u</C> ou <C>v</C>, ela
            avança um code point inteiro, então um emoji nunca é dividido.
          </Item>
          <Item>
            <strong>Resultados longos são limitados.</strong> A contagem inclui todas as
            correspondências, mas só as primeiras 1.000 são listadas e copiadas, com um aviso
            dizendo isso.
          </Item>
        </List>
      </Section>

      <Section title="Padrões para dados Web3">
        <P>
          Um jeito rápido de extrair valores hex de logs, traces ou páginas de explorers é uma
          classe de caracteres de comprimento fixo. <C>0x[0-9a-fA-F]{"{40}"}</C> encontra
          endereços EVM:
        </P>
        <Pre label="String de teste">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Correspondências (1)">{`
Correspondência 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Posição: 3
`}</Pre>
        <P>
          Use <C>{"0x[0-9a-fA-F]{64}"}</C> para hashes de transação e slots de armazenamento, e{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> para seletores de função. Uma regex só verifica o formato:
          para validar o checksum de um endereço, use a{" "}
          <ToolLink id="address-checksum" locale="pt-BR">ferramenta de checksum de endereço</ToolLink>.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas e privacidade">
        <P>
          Precisa de um padrão inicial para e-mails, URLs ou datas? O{" "}
          <ToolLink id="regex-generator" locale="pt-BR">gerador de regex</ToolLink> monta os mais
          comuns com uma explicação. Para organizar as linhas encontradas, ordene e remova
          duplicatas com o{" "}
          <ToolLink id="line-sorter" locale="pt-BR">ordenador de linhas</ToolLink>.
        </P>
        <P>
          Padrões e strings de teste são avaliados pelo motor JavaScript do seu navegador. A
          ferramenta não faz nenhuma requisição de rede com eles e não armazena nada, então você
          pode testar com linhas de log reais.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual sabor de regex este testador usa?",
      answer:
        "JavaScript. O padrão é compilado com o RegExp do navegador, então a sintaxe, as flags e as mensagens de erro são as mesmas do JavaScript no navegador e no Node.js. Lookbehind, grupos nomeados e escapes de propriedade Unicode funcionam nos navegadores atuais.",
    },
    {
      question: "Por que minha regex só encontra a primeira correspondência?",
      answer:
        "Falta a flag g. Sem g, só a primeira correspondência é listada. O campo Flags começa com g, então confira se ela não foi removida.",
    },
    {
      question: "Como faço uma correspondência em várias linhas?",
      answer:
        "Adicione m para que ^ e $ correspondam ao início e ao fim de cada linha, e adicione s para que o ponto também corresponda a quebras de linha.",
    },
    {
      question: "O que significa Posição nos resultados?",
      answer:
        "É o índice, começando em zero, do primeiro caractere da correspondência na string de teste. A posição 0 é o primeiríssimo caractere.",
    },
    {
      question: "Minhas strings de teste são enviadas para um servidor?",
      answer:
        "Não. A correspondência roda no seu navegador, com o motor de regex dele, e a ferramenta não envia nem armazena o que você digita.",
    },
  ],
};
