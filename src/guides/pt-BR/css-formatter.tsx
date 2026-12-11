import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador e minificador de CSS",
  features: [
    "Formata CSS com o Prettier: uma declaração por linha, blocos aninhados indentados",
    "Minifica CSS removendo comentários e os espaços em branco que o CSS ignora",
    "Strings, valores url() e espaços significativos em seletores ficam intactos",
    "Erros de sintaxe informados com linha e coluna ao formatar",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate ou minifique CSS">
        <P>
          Escolha <strong>Formatar</strong> ou <strong>Minificar</strong> no topo, cole sua folha
          de estilo em <strong>Entrada CSS</strong> e clique no botão abaixo dela, que tem o mesmo
          nome do modo. O resultado aparece em <strong>CSS formatado</strong> ou{" "}
          <strong>CSS minificado</strong> com um botão de copiar. Trocar de modo limpa o
          resultado, e <strong>Redefinir</strong> limpa as duas caixas.
        </P>
        <Pre label="Entrada CSS">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="CSS formatado">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Como o Formatar funciona">
        <P>
          O Formatar analisa a folha de estilo com o{" "}
          <Ext href="https://prettier.io/">Prettier</Ext> e a imprime de novo: cada seletor de uma
          lista na própria linha, cada declaração na própria linha com um espaço depois dos dois
          pontos e um ponto e vírgula no final, e cada nível de aninhamento indentado com mais
          dois espaços. Isso inclui regras dentro de <C>@media</C> e <C>@supports</C>, e o
          aninhamento nativo do CSS:
        </P>
        <Pre label="CSS formatado">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="CSS formatado">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Os comentários são mantidos. Strings e valores <C>url()</C> ficam como foram escritos,
          então um ponto e vírgula dentro de <C>{`content: "a;b"`}</C> ou de uma data URL
          continua onde está:
        </P>
        <Pre label="CSS formatado">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Como a folha de estilo é analisada, CSS inválido é informado em vez de formatado:{" "}
          <C>{".a { color: red"}</C> mostra <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="O que o Minificar remove">
        <P>
          O Minificar lê a folha de estilo token por token. Ele apaga comentários, incluindo
          comentários de licença marcados com <C>{"/*!"}</C>, quebras de linha e indentação, e
          remove os espaços em branco ao redor de <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>,{" "}
          <C>{">"}</C> e <C>~</C>, depois de <C>:</C> e <C>(</C>, e antes de <C>)</C> e{" "}
          <C>!</C>. Outras sequências de espaços em branco viram um único espaço, então valores
          como <C>4px 8px</C> e os espaços que o <C>calc()</C> precisa ao redor de <C>+</C> e{" "}
          <C>-</C> mantêm o separador.
        </P>
        <Pre label="Entrada CSS">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="CSS minificado">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Strings, valores <C>url()</C> e caracteres escapados são copiados sem alteração. Um
          espaço antes de dois pontos é mantido, porque em um seletor ele é o combinador de
          descendente: <C>.list :first-child</C> (qualquer primeiro filho dentro de{" "}
          <C>.list</C>) não é o mesmo que <C>.list:first-child</C>.
        </P>
        <Pre label="CSS minificado">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          O Minificar não verifica a sintaxe e não reescreve valores: cores, unidades, zeros e o
          último ponto e vírgula de uma regra ficam como foram escritos, e regras duplicadas não
          são mescladas. Ferramentas de build como o{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> ou o{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> vão além e geralmente
          economizam mais. Além disso, os servidores comprimem o CSS com gzip ou Brotli, o que
          reduz bem os espaços em branco repetidos, então minificar importa mais para estilos
          inline e ambientes com limite de tamanho.
        </P>
      </Section>

      <Section title="Como funcionam os espaços em branco no CSS">
        <P>
          Fora de strings, o CSS trata qualquer sequência de espaços, tabulações e quebras de
          linha como um único espaço, e ao redor de chaves, ponto e vírgula e vírgulas o espaço em
          branco é opcional. É por isso que os dois modos podem mudar o layout do texto à vontade
          sem mudar o significado. As exceções são o combinador de descendente, em que um espaço
          no seletor é ele próprio um operador, e os operadores <C>+</C> e <C>-</C> no{" "}
          <C>calc()</C>, que precisam de espaços ao redor. As regras estão no{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A formatação e a minificação rodam no seu navegador. A ferramenta não envia nada pela
          rede e não armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="pt-BR">Formatador de HTML</ToolLink> e{" "}
            <ToolLink id="js-formatter" locale="pt-BR">formatador de JavaScript</ToolLink> para o
            resto da página.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="pt-BR">Conversor de cores</ToolLink> para
            valores HEX, RGB e HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="pt-BR">Gerador de box shadow</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="pt-BR">gerador de gradiente</ToolLink> e{" "}
            <ToolLink id="border-radius-generator" locale="pt-BR">gerador de border radius</ToolLink>{" "}
            para escrever declarações visualmente.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formato CSS online?",
      answer:
        "Escolha Formatar, cole o CSS e clique em Formatar. O Prettier coloca cada declaração na própria linha, indenta os blocos aninhados com 2 espaços e mantém comentários, strings e valores url() como foram escritos.",
    },
    {
      question: "Como minifico CSS?",
      answer:
        "Escolha Minificar, cole o CSS e clique em Minificar. Comentários, quebras de linha e os espaços em branco que o CSS ignora são removidos, enquanto strings, valores url() e o espaço de um seletor de descendente são mantidos.",
    },
    {
      question: "O formatador valida meu CSS?",
      answer:
        "O Formatar valida: ele analisa a folha de estilo e mostra um erro de sintaxe, como um bloco não fechado, com a linha e a coluna. O Minificar não verifica a sintaxe.",
    },
    {
      question: "Minificar pode quebrar meu CSS?",
      answer:
        "Ele foi feito para não quebrar. Ele só remove comentários e espaços em branco que o CSS ignora, e mantém strings, valores url(), o combinador de descendente antes de uma pseudo-classe e os espaços que o calc() precisa.",
    },
  ],
};
