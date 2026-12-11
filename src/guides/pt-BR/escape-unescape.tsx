import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// As entradas e saídas abaixo seguem src/tools/__tests__/escape-unescape-guide.test.tsx;
// as mensagens de erro são as que a ferramenta mostra em pt-BR.

export const guide: ToolGuide = {
  heading: "Escape e unescape de strings para JSON e JavaScript",
  features: [
    "Modo string JSON: saída que o JSON.parse aceita, com aspas simples intactas",
    "Modo string JavaScript: saída que funciona dentro de literais '...' ou \"...\"",
    "Desescapar é o inverso exato de Escapar, então toda string faz o caminho de ida e volta",
    "Desescapa \\uXXXX nos dois modos, além de \\xHH, \\u{...} e \\0 no modo JavaScript",
    "Erro claro com a posição de uma sequência de escape inválida",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Escape ou desescape uma string">
        <P>
          Escolha <strong>String JSON</strong> ou <strong>String JavaScript</strong> no topo,
          cole o texto em <strong>Texto de entrada</strong> e clique em <strong>Escapar</strong>{" "}
          para transformar caracteres especiais em sequências com barra invertida, ou em{" "}
          <strong>Desescapar</strong> para transformar essas sequências de volta em caracteres
          reais. O resultado aparece em <strong>Saída</strong>, com um botão de copiar. Trocar de
          modo limpa o resultado; <strong>Redefinir</strong> limpa os dois campos.
        </P>
        <P>
          Escapar é o que você precisa antes de colocar um texto dentro de uma string entre
          aspas: uma linha de log em uma fixture JSON, uma mensagem de várias linhas em uma
          constante JavaScript ou um caminho do Windows em um valor de configuração. Desescapar é o
          contrário, para quando você copia uma string de um arquivo JSON, do código-fonte ou de
          um log e quer lê-la com as quebras de linha reais.
        </P>
        <Pre label="Texto de entrada">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Saída (String JSON, Escapar)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Saída (String JavaScript, Escapar)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          A quebra de linha virou <C>\n</C>, o tab virou <C>\t</C>, as aspas duplas ganharam uma
          barra invertida e a barra invertida única do caminho foi duplicada. Só o modo
          JavaScript escapa a aspa simples: o JSON não tem o escape <C>\&apos;</C>, e um parser
          JSON o rejeita.
        </P>
      </Section>

      <Section title="Os dois modos">
        <Table
          caption="O que cada modo escapa"
          head={["Caractere", "String JSON", "String JavaScript"]}
          rows={[
            ["Barra invertida", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Aspas duplas", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Aspas simples", "sem alteração", <C key="s">\&apos;</C>],
            ["Line feed, carriage return, tab", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Backspace, form feed", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Tab vertical", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Outros caracteres de controle, como U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Separadores de linha e de parágrafo (U+2028, U+2029)", "sem alteração", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          O modo JSON segue o{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> e dá o
          mesmo resultado que o <C>JSON.stringify</C>, sem as aspas em volta. O modo JavaScript
          segue as regras de literais de string do{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, e a
          saída dele funciona tanto entre aspas simples quanto entre aspas duplas. Nos dois modos,
          todos os outros caracteres passam sem alteração: <C>café 🚀 `tick`</C> escapa para
          exatamente o mesmo texto. Para template literals, crases e <C>{"${"}</C> não são
          escapados.
        </P>
      </Section>

      <Section title="Desescapando">
        <P>
          Desescapar lê o texto uma única vez, da esquerda para a direita, então uma barra
          invertida escapada é sempre uma unidade só. Isso faz dele o inverso exato de Escapar:{" "}
          <C>C:\new</C> escapa para <C>C:\\new</C>, e desescapar <C>C:\\new</C> devolve{" "}
          <C>C:\new</C>, não uma quebra de linha. Quebras de linha reais e outros caracteres não
          escapados na entrada são mantidos.
        </P>
        <Pre label="Texto de entrada (Desescapar)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Saída">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Os dois modos decodificam <C>\uXXXX</C>, então <C>caf\u00e9</C> vira <C>café</C> e o
          par substituto <C>\ud83d\ude80</C> vira <C>🚀</C>. O modo JavaScript também aceita{" "}
          <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> e <C>\&apos;</C>:{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> vira <C>A é 🚀</C>.
        </P>
        <P>
          Uma sequência que a sintaxe selecionada não define é informada com a sua posição, em
          vez de a ferramenta tentar adivinhar. No modo JSON, <C>\x41</C> mostra{" "}
          <C>Sequência de escape inválida \x na posição 1.</C> e <C>{"it\\'s"}</C> mostra{" "}
          <C>Sequência de escape inválida \&apos; na posição 3.</C> O mesmo acontece com um{" "}
          <C>\u00e</C> incompleto, uma barra invertida solta no final e escapes octais legados como{" "}
          <C>\1</C> no modo JavaScript.
        </P>
      </Section>

      <Section title="Limites">
        <List>
          <Item>
            <strong>Texto fora do ASCII não é escapado.</strong> Os dois modos mantêm letras
            acentuadas e emojis como estão, o que é válido em JSON e JavaScript em UTF-8. Use o{" "}
            <ToolLink id="unicode-escape" locale="pt-BR">
              codificador de escape Unicode
            </ToolLink>{" "}
            para transformá-los em sequências <C>\uXXXX</C>.
          </Item>
          <Item>
            <strong>Não serve para HTML nem para URLs.</strong> Escapes com barra invertida não
            significam nada para um navegador. Para markup, use o{" "}
            <ToolLink id="html-encoder" locale="pt-BR">
              codificador HTML
            </ToolLink>
            , e para query strings, o{" "}
            <ToolLink id="url-encoder" locale="pt-BR">
              codificador de URL
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para conferir se um documento JSON com strings escapadas é válido, cole-o no{" "}
          <ToolLink id="json-formatter" locale="pt-BR">
            Formatador de JSON
          </ToolLink>
          . Para ver os bytes brutos de uma string, incluindo caracteres invisíveis, converta-a
          com{" "}
          <ToolLink id="hex-text" locale="pt-BR">
            hex para texto
          </ToolLink>
          , e para codificar uma string inteira para transporte, use{" "}
          <ToolLink id="base64-text" locale="pt-BR">
            Texto Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          O escape e o unescape rodam no seu navegador. A ferramenta não envia nem armazena seu
          texto, então linhas de log e valores de configuração com detalhes internos ficam no seu
          dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como faço o escape de uma string para JSON?",
      answer:
        "Escolha String JSON, cole o texto em Texto de entrada e clique em Escapar. As barras invertidas são duplicadas, as aspas duplas ganham uma barra invertida e caracteres de controle, como quebras de linha, viram \\n ou \\uXXXX. As aspas simples ficam como estão, então o resultado é válido dentro de uma string JSON.",
    },
    {
      question: "Como faço o escape de uma string para JavaScript?",
      answer:
        "Escolha String JavaScript e clique em Escapar. Barras invertidas, os dois tipos de aspas e caracteres de controle são escapados, então o resultado funciona dentro de um literal de string entre aspas simples ou duplas.",
    },
    {
      question: "Como transformo \\n em quebras de linha reais?",
      answer:
        "Cole o texto escapado e clique em Desescapar. Cada sequência de escape é substituída pelo caractere que ela representa, e uma barra invertida escapada seguida de n continua sendo uma barra invertida e a letra n.",
    },
    {
      question: "Por que Desescapar informa uma sequência de escape inválida?",
      answer:
        "O texto contém uma sequência com barra invertida que o modo selecionado não define, como \\x41 ou \\' no modo JSON. Mude para String JavaScript se o texto vier de código JavaScript, ou corrija a sequência na posição informada.",
    },
  ],
};
