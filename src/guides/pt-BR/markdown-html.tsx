import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de Markdown para HTML, e de HTML de volta para Markdown",
  features: [
    "Markdown para HTML enquanto você digita, com tabelas e tachado do GitHub Flavored Markdown",
    "HTML para Markdown enquanto você digita, com títulos ATX e blocos de código cercados",
    "O HTML gerado a partir do Markdown é sanitizado: scripts, manipuladores de eventos e links javascript: são removidos",
    "Botão Inverter para trocar o conteúdo dos dois campos",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta Markdown e HTML nos dois sentidos">
        <P>
          A página tem dois campos, <strong>Markdown</strong> em cima e <strong>HTML</strong>{" "}
          embaixo. Digite ou cole em qualquer um deles e o outro é reescrito a cada tecla, então
          não há botão de converter. O botão redondo <strong>Inverter</strong> entre eles troca os
          dois textos como estão, sem convertê-los de novo; ele é útil quando você quer levar um
          resultado para o outro campo e continuar editando a partir dali.
        </P>
        <P>
          Limpar um campo limpa o outro também, então ele nunca mostra um resultado que não
          corresponde mais. Se o parser lançar um erro, o outro campo é esvaziado e a mensagem
          aparece em uma caixa vermelha entre os campos.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Qual variante de Markdown ele lê">
        <P>
          A conversão de Markdown para HTML usa o parser{" "}
          <Ext href="https://marked.js.org/">marked</Ext> com as configurações padrão, que seguem o{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> mais as extensões do{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Na prática,
          isso significa que:
        </P>
        <List>
          <Item>
            Tabelas com barras verticais viram <C>{"<table>"}</C> com <C>{"<thead>"}</C> e{" "}
            <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> vira <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Um bloco cercado com linguagem, como <C>```js</C>, adiciona{" "}
            <C>class=&quot;language-js&quot;</C> ao elemento <C>{"<code>"}</C>, pronto para um
            realçador de sintaxe.
          </Item>
          <Item>
            Uma quebra de linha simples dentro de um parágrafo é mantida como nova linha no HTML, e
            não transformada em <C>{"<br>"}</C>: <C>line one</C> e <C>line two</C> em duas linhas
            continuam em um único <C>{"<p>"}</C>. Termine a linha com dois espaços ou uma barra
            invertida, ou deixe uma linha em branco, para quebrá-la.
          </Item>
        </List>
      </Section>

      <Section title="HTML para Markdown">
        <P>
          O sentido inverso usa o{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, configurado para
          escrever títulos no estilo <C>#</C>, blocos de código cercados e <C>*</C> para ênfase. As
          listas usam <C>*</C> seguido de três espaços, o que todo renderizador de Markdown aceita.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Caracteres que teriam algum significado em Markdown são escapados quando aparecem em
          texto simples: <C>{"<p>Use * and _ literally</p>"}</C> vira{" "}
          <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="O que não sobrevive à ida e volta">
        <P>
          O Markdown tem menos recursos que o HTML, então converter HTML em Markdown perde tudo o
          que não tem equivalente em Markdown. Estes casos vêm direto do conversor:
        </P>
        <Table
          caption="HTML que muda ao ser convertido em Markdown"
          head={["Entrada HTML", "Saída Markdown", "Por quê"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Cada célula em um parágrafo próprio",
              "Tabelas não fazem parte das regras de HTML para Markdown usadas aqui",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Negrito e itálico são mantidos, o tachado é descartado",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Tags sem forma em Markdown mantêm só o seu texto",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Blocos de script e de style são código, então ficam totalmente de fora",
            ],
          ]}
        />
      </Section>

      <Section title="HTML bruto no Markdown é sanitizado">
        <P>
          O Markdown permite HTML bruto, e o parser o repassa como o CommonMark pede. Como o campo
          HTML é feito para ser colado em uma página, o HTML gerado passa então pelo{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> antes de ser exibido,
          como diz uma nota abaixo do campo. Scripts, elementos <C>iframe</C>, atributos de
          manipuladores de eventos como <C>onerror</C> e destinos de link <C>javascript:</C> são
          removidos; tags inofensivas como <C>{"<kbd>"}</C>, <C>{"<details>"}</C> e{" "}
          <C>{"<img>"}</C> continuam.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Um campo Markdown que contém só <C>{"<script>alert(1)</script>"}</C> resulta em um campo
          HTML vazio. A sanitização também normaliza a marcação: os valores dos atributos sempre
          ficam entre aspas, e caracteres como <C>&quot;</C> que o parser escapou são escritos como
          caracteres simples onde o HTML permite. O que você mesmo digita ou cola no campo HTML não
          é sanitizado, porque esse texto só é convertido em Markdown.
        </P>
      </Section>

      <Section title="Usos comuns">
        <List>
          <Item>
            Transformar um README ou uma entrada de changelog em HTML para um site, uma newsletter
            ou um campo de CMS.
          </Item>
          <Item>
            Levar uma página de um CMS ou de um editor de texto rico para Markdown em um
            repositório de documentação.
          </Item>
          <Item>
            Verificar como um trecho de Markdown será interpretado, por exemplo se uma lista ou um
            bloco de código cercado é reconhecido.
          </Item>
        </List>
        <P>
          Para ver o resultado renderizado em vez do código-fonte HTML, use a{" "}
          <ToolLink id="markdown-preview" locale="pt-BR">
            pré-visualização de Markdown
          </ToolLink>
          . Para indentar o HTML gerado, cole-o no{" "}
          <ToolLink id="html-formatter" locale="pt-BR">
            formatador de HTML
          </ToolLink>
          , e para exibir HTML como texto literal em uma página, escape-o com o{" "}
          <ToolLink id="html-encoder" locale="pt-BR">
            codificador de HTML
          </ToolLink>
          . Vai começar um README do zero? O{" "}
          <ToolLink id="readme-generator" locale="pt-BR">
            gerador de README
          </ToolLink>{" "}
          monta o Markdown para você.
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          Os dois conversores são bibliotecas JavaScript que rodam no seu navegador. A ferramenta
          não faz nenhuma requisição de rede com o seu texto e não o armazena, então rascunhos,
          documentos internos e posts não publicados ficam no seu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converter Markdown em HTML?",
      answer:
        "Cole o Markdown no campo Markdown. O HTML aparece no campo HTML enquanto você digita, usando as regras do CommonMark mais as tabelas e o tachado do GitHub Flavored Markdown.",
    },
    {
      question: "Posso converter HTML de volta para Markdown?",
      answer:
        "Sim. Cole o HTML no campo HTML e o campo Markdown é reescrito enquanto você digita, com títulos #, blocos de código cercados e * para ênfase e itens de lista.",
    },
    {
      question: "Por que a minha tabela HTML sumiu ao converter para Markdown?",
      answer:
        "As regras de HTML para Markdown usadas aqui não têm suporte a tabelas, então o texto de cada célula sai como um parágrafo próprio. O tachado e tags de estilo como span também são descartados, mantendo só o texto delas.",
    },
    {
      question: "O conversor remove tags script do Markdown?",
      answer:
        "Sim. O HTML gerado a partir do Markdown é sanitizado com o DOMPurify, então tags script, iframes, atributos de manipuladores de eventos como onerror e links javascript: são removidos. HTML inofensivo como kbd, details e img é mantido.",
    },
    {
      question: "O meu texto é enviado para algum lugar?",
      answer:
        "Não. As duas conversões rodam no seu navegador, e a ferramenta não envia nem armazena a sua entrada.",
    },
  ],
};
