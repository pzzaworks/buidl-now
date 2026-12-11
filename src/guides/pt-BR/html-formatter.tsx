import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador de HTML: embeleze ou minifique HTML online",
  features: [
    "Formate HTML com o Prettier, com 2 espaços por nível de aninhamento",
    "Elementos inline, blocos pre e scripts e estilos inline tratados corretamente",
    "Minifique HTML removendo comentários e espaços em branco que o navegador não renderiza",
    "Marcação malformada informada com linha e coluna ao formatar",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate ou minifique HTML">
        <P>
          Escolha um modo no topo, <strong>Formatar</strong> ou <strong>Minificar</strong>, cole a
          sua marcação em <strong>Entrada HTML</strong> e clique em{" "}
          <strong>Formatar HTML</strong> ou <strong>Minificar HTML</strong>. O resultado aparece
          abaixo como <strong>HTML formatado</strong> ou <strong>HTML minificado</strong>, com um
          botão de copiar. Trocar de modo limpa o resultado anterior, e{" "}
          <strong>Redefinir</strong> esvazia os dois campos.
        </P>
        <P>
          O modo Formatar faz o parse da marcação com o{" "}
          <Ext href="https://prettier.io/">Prettier</Ext> e indenta os filhos com dois espaços.
          Elementos curtos, como um título ou um item de lista, ficam em uma linha. Os elementos
          void, aqueles que o{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            padrão HTML
          </Ext>{" "}
          define sem tag de fechamento (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> e os demais), ganham um final <C>{" />"}</C>, e os comentários são
          mantidos:
        </P>
        <Pre label="Entrada">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Formatar HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          O modo Minificar, com a mesma entrada, remove o comentário e os espaços em branco entre
          as tags, e mantém todo o resto:
        </P>
        <Pre label="Minificar HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Como o modo Formatar lê a sua marcação">
        <P>
          Como a marcação passa por um parser, o formatador sabe quais elementos são inline. Um
          texto com links e ênfase continua junto como um parágrafo e é quebrado em 80
          caracteres, sem mudar onde o navegador mostra espaços:
        </P>
        <Pre label="Formatar HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Quando dois elementos inline se encostam sem espaço entre eles, adicionar uma quebra de
          linha adicionaria um espaço visível. Em vez disso, o Prettier quebra dentro da tag, e o{" "}
          <C>{">"}</C> passa para a linha seguinte. Parece estranho, mas a página é renderizada
          exatamente como antes:
        </P>
        <Pre label="Formatar HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          O conteúdo de <C>{"<script>"}</C> e <C>{"<style>"}</C> é formatado como JavaScript e
          CSS, então um <C>{"<"}</C> em um script é uma comparação, não uma tag. O conteúdo de{" "}
          <C>{"<pre>"}</C> mantém exatamente os seus espaços em branco; o formatador só adiciona
          uma quebra de linha logo depois de <C>{"<pre>"}</C>, que os navegadores ignoram:
        </P>
        <Pre label="Formatar HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Formatar HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Uma marcação que o parser não consegue ler é informada em vez de formatada. Para{" "}
          <C>{"<div><span>x</div>"}</C>, o erro começa com{" "}
          <C>{'Unexpected closing tag "div".'}</C> e termina com a posição <C>(1:13)</C>. Mas o
          formatador não é um validador: use o{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> para uma verificação
          completa.
        </P>
      </Section>

      <Section title="O que o modo Minificar remove">
        <P>
          O modo Minificar lê a marcação como tags, texto e texto bruto. Ele remove comentários,
          reduz cada sequência de espaços em branco no texto a um único espaço e descarta os
          espaços em branco que encostam em uma tag de bloco, como <C>p</C>, <C>div</C>,{" "}
          <C>li</C> ou <C>body</C>, ou que ficam entre os elementos do <C>head</C>, porque os
          navegadores não os renderizam ali. Entre elementos inline, o espaço único continua,
          para que as palavras não se juntem:
        </P>
        <Pre label="Entrada">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minificar HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Dentro das tags, os espaços em branco entre atributos viram um único espaço, enquanto
          os valores dos atributos são mantidos como foram escritos. O conteúdo de <C>pre</C>,{" "}
          <C>textarea</C>, <C>script</C>, <C>style</C> e <C>title</C> é copiado sem alterações,
          então um bloco <C>pre</C> com <C>a</C>, uma quebra de linha e um <C>b</C> indentado
          continua exatamente como estava. Scripts e estilos inline não são minificados; passe-os
          antes pelo minificador de{" "}
          <ToolLink id="js-formatter" locale="pt-BR">JavaScript</ToolLink> ou de{" "}
          <ToolLink id="css-formatter" locale="pt-BR">CSS</ToolLink> se precisar disso.
        </P>
        <P>
          O modo Minificar não verifica a marcação e decide o que é inline pelo nome da tag. Se o
          seu CSS transforma um elemento inline em bloco ou o contrário, ou define{" "}
          <C>white-space: pre</C> em um elemento que não é <C>pre</C>, confira essa parte da
          saída.
        </P>
      </Section>

      <Section title="Quando formatar e quando minificar">
        <P>
          Formate para ler marcação que não foi você quem escreveu: o código-fonte de uma página,
          um template renderizado por um framework, um template de e-mail ou HTML copiado das
          ferramentas de desenvolvedor do navegador. Também é um jeito rápido de ver qual
          elemento fecha onde antes de editar à mão.
        </P>
        <P>
          Minifique quando o tamanho importa mais que a legibilidade, como em um trecho de HTML
          guardado em uma string JSON ou em uma variável de ambiente. Em páginas de produção, a
          compressão gzip ou Brotli do servidor costuma economizar mais que a remoção de espaços
          em branco, e as ferramentas de build podem minificar scripts e estilos inline ao mesmo
          tempo.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A formatação e a minificação rodam no seu navegador. A ferramenta não envia a sua
          marcação para lugar nenhum, não a armazena e não tem links de compartilhamento, então
          colar um template que contém URLs internas ou dados de clientes não o publica.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para mostrar HTML como texto dentro de uma página, escape-o com o{" "}
          <ToolLink id="html-encoder" locale="pt-BR">codificador HTML</ToolLink>. Para
          transformar Markdown em HTML, use{" "}
          <ToolLink id="markdown-html" locale="pt-BR">Markdown para HTML</ToolLink> ou veja o
          resultado renderizado ao vivo na{" "}
          <ToolLink id="markdown-preview" locale="pt-BR">pré-visualização de Markdown</ToolLink>.
          Para documentos e feeds XML, o{" "}
          <ToolLink id="xml-formatter" locale="pt-BR">formatador de XML</ToolLink> também
          verifica se a entrada é bem-formada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como embelezo HTML online?",
      answer:
        "Escolha Formatar, cole o HTML na entrada e clique em Formatar HTML. O Prettier o indenta com dois espaços por nível de aninhamento, mantém os elementos inline junto com o texto e formata scripts e estilos inline, e você pode copiar o resultado.",
    },
    {
      question: "O formatador de HTML valida o meu HTML?",
      answer:
        "O modo Formatar informa a marcação que não consegue interpretar, como uma tag de fechamento que não corresponde, com a linha e a coluna. Ele não é um validador completo; para isso, use o W3C Nu HTML Checker. O modo Minificar não verifica a marcação.",
    },
    {
      question: "O que a minificação de HTML remove?",
      answer:
        "Comentários, espaços em branco ao lado de tags de bloco e entre os elementos do head, espaços extras dentro das tags e espaços em branco repetidos no texto, que viram um único espaço. Valores de atributos e o conteúdo de pre, textarea, script e style são mantidos.",
    },
    {
      question: "Minificar HTML pode quebrar a minha página?",
      answer:
        "Ele mantém os espaços em branco que os navegadores renderizam por padrão: um espaço entre elementos inline e tudo o que está dentro de pre e textarea. Só um CSS que muda o display ou o white-space de um elemento pode fazer um espaço removido fazer diferença.",
    },
    {
      question: "O meu HTML é enviado para um servidor?",
      answer:
        "Não. A formatação e a minificação acontecem no seu navegador, e a ferramenta não envia nem armazena a marcação.",
    },
  ],
};
