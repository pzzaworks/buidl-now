import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape e unescape de Unicode: \\u, \\U, CSS e HTML",
  features: [
    "Aplique escape ao texto como sequências JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX ou HTML &#x...;",
    "Decodifique os mesmos quatro formatos de volta para texto",
    "Emoji e outros caracteres acima de U+FFFF tratados, como pares substitutos em JavaScript",
    "Opção para aplicar escape a todos os caracteres, inclusive ASCII",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Aplique ou remova escapes Unicode de um texto">
        <P>
          Escolha <strong>Codificar</strong> ou <strong>Decodificar</strong>, selecione um{" "}
          <strong>Formato de escape</strong> (<strong>JavaScript</strong>,{" "}
          <strong>Python</strong>, <strong>CSS</strong> ou <strong>HTML</strong>), cole o seu
          texto e clique no botão <strong>Codificar</strong> ou <strong>Decodificar</strong>{" "}
          abaixo da entrada. A linha abaixo dos botões de formato mostra a sintaxe do formato
          selecionado. O resultado aparece em <strong>Saída com escape</strong> ou{" "}
          <strong>Texto decodificado</strong> com um botão de copiar.
        </P>
        <P>
          Na codificação, os caracteres ASCII imprimíveis (do espaço até <C>~</C>, U+0020 a
          U+007E) ficam como estão e todo o resto recebe escape, incluindo quebras de linha e
          tabulações. Marque <strong>Codificar todos os caracteres (incluindo ASCII)</strong> para
          aplicar escape a todos os caracteres.
        </P>
        <Table
          caption="O texto café 😀 seguido de uma quebra de linha, com escape em cada formato"
          head={["Formato", "Saída com escape"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Com a opção de codificar todos marcada, <C>Hi!</C> vira{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C> em JavaScript, <C>{"\\48 \\69 \\21 "}</C> em CSS e{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C> em HTML.
        </P>
      </Section>

      <Section title="Os quatro formatos">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> e exatamente quatro dígitos hex, a sintaxe
            dos{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              literais de string do ECMAScript
            </Ext>{" "}
            e das strings JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Um
            caractere acima de U+FFFF não cabe em quatro dígitos, então é escrito como seu par
            substituto UTF-16: 😀 (U+1F600) vira <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> com quatro dígitos para o Basic Multilingual
            Plane e <C>{"\\U"}</C> com oito dígitos acima dele, como descrito nas{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              sequências de escape do Python
            </Ext>
            . 😀 vira <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: uma barra invertida e de um a seis dígitos hex, seguidos de um
            espaço que encerra o escape, conforme o{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Esse espaço faz parte do escape e não é exibido. Em <C>café 😀</C>, o escape{" "}
            <C>{"\\e9"}</C> é, portanto, seguido de dois espaços na saída da ferramenta: um
            encerra o escape e o outro é o espaço do texto.
          </Item>
          <Item>
            <strong>HTML</strong>: uma referência numérica de caractere em hexadecimal,{" "}
            <C>{"&#x"}</C>, o code point e <C>;</C>, como definido no{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              padrão HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Os quatro formatos escrevem os dígitos hex em minúsculas ao codificar e aceitam
          maiúsculas ou minúsculas ao decodificar.
        </P>
      </Section>

      <Section title="O que a decodificação aceita">
        <Table
          caption="Exemplos de decodificação"
          head={["Formato", "Entrada com escape", "Texto decodificado"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Os pares substitutos na entrada JavaScript são unidos de volta em um único caractere. O
          modo HTML lê referências tanto hexadecimais (<C>{"&#x48;"}</C>) quanto decimais (
          <C>{"&#105;"}</C>). Tudo o que o formato selecionado não reconhece fica inalterado:
        </P>
        <List>
          <Item>
            As formas <C>{"\\u{1F600}"}</C> e <C>{"\\x41"}</C> do JavaScript, e escapes como{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Os escapes nomeados do Python, como <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Entidades HTML nomeadas, como <C>{"&amp;"}</C> ou <C>{"&eacute;"}</C>; use o{" "}
            <ToolLink id="html-encoder" locale="pt-BR">
              decodificador de entidades HTML
            </ToolLink>{" "}
            para as mais comuns.
          </Item>
        </List>
        <P>
          Uma sequência que indica um code point além de U+10FFFF, como o escape CSS{" "}
          <C>{"\\110000"}</C>, não pode ser decodificada, e a saída mostra{" "}
          <C>Erro: entrada inválida</C>.
        </P>
      </Section>

      <Section title="Usos típicos">
        <List>
          <Item>
            <strong>Encontrar caracteres invisíveis.</strong> Codifique uma string que se recusa a
            corresponder, e um espaço de largura zero aparece como <C>{"\\u200b"}</C>, e um espaço
            não separável como <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Arquivos-fonte só com ASCII.</strong> Algumas ferramentas de build, arquivos
            de propriedades Java e sistemas mais antigos exigem que o texto não ASCII seja escrito
            como escapes <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Ícones e conteúdo em CSS.</strong> Fontes de ícones e a propriedade{" "}
            <C>content</C> costumam se referir a caracteres pelo code point, como{" "}
            <C>{'content: "\\2192"'}</C> para →.
          </Item>
          <Item>
            <strong>Ler logs e JSON.</strong> Serializadores muitas vezes aplicam escape ao texto
            não ASCII; decodifique-o para ler o original.
          </Item>
        </List>
        <P>
          A codificação só aplica escape aos caracteres fora do ASCII imprimível. Ela não aplica
          escape a aspas nem a barras invertidas, então a saída sozinha não é um literal de string
          completo; para isso, use também a{" "}
          <ToolLink id="escape-unescape" locale="pt-BR">
            ferramenta de escape e unescape
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O escape e o unescape rodam no seu navegador. A ferramenta não envia nada pela rede e
          não armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="pt-BR">
              Codificador de URL
            </ToolLink>{" "}
            para bytes UTF-8 com percent-encoding.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="pt-BR">
              Conversor de Punycode
            </ToolLink>{" "}
            para nomes de domínio internacionalizados.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="pt-BR">
              Texto para hex
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="binary-text" locale="pt-BR">
              texto para binário
            </ToolLink>{" "}
            para visualizações no nível dos bytes.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto texto em sequências de escape \\u?",
      answer:
        "Escolha Codificar e o formato JavaScript, cole o texto e clique em Codificar. Os caracteres fora do ASCII imprimível viram \\uXXXX, por exemplo é vira \\u00e9.",
    },
    {
      question: "Como os emoji recebem escape em JavaScript?",
      answer:
        "Como um par substituto UTF-16 de dois escapes \\u, porque \\u aceita exatamente quatro dígitos hex. 😀 (U+1F600) vira \\ud83d\\ude00. Em Python, fica \\U0001f600.",
    },
    {
      question: "Como decodifico \\u0048\\u0069?",
      answer:
        "Escolha Decodificar e o formato JavaScript ou Python, cole o texto com escape e clique em Decodificar. \\u0048\\u0069 é decodificado como Hi.",
    },
    {
      question: "Por que a saída CSS tem um espaço depois de cada escape?",
      answer:
        "Em CSS, um escape hex pode ter até seis dígitos, e um único espaço depois dele encerra o escape. O espaço faz parte do escape e não aparece na página.",
    },
  ],
};
