import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// Um bloco de código apara o conteúdo, o que deslocaria a primeira linha da arte. Por isso
// ela aparece como comentário de código, do jeito que os banners costumam ficar em arquivos-fonte.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Gerador de texto em ASCII art",
  features: [
    "Transforme texto em banners de ASCII art enquanto digita",
    "10 fontes FIGlet: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block e Lean",
    "Saída em texto puro para copiar em código, READMEs e terminais",
    "Painel de prévia com fundo escuro",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Crie ASCII art a partir de texto">
        <P>
          Digite uma palavra ou uma linha curta em <strong>Entrada de texto</strong> e escolha uma
          fonte em <strong>Estilo da fonte</strong>. A arte aparece enquanto você digita em{" "}
          <strong>Saída de ASCII art</strong>, que tem um botão de copiar, e também em um painel
          de <strong>Prévia</strong> com texto claro sobre fundo escuro, mais ou menos como fica
          em um terminal. <strong>Redefinir</strong> limpa o texto e volta para a fonte Standard.
        </P>
        <P>
          A saída é texto puro feito de caracteres comuns do teclado, como <C>_</C>, <C>|</C>,{" "}
          <C>/</C> e <C>#</C>, então dá para colar em qualquer lugar que use uma fonte
          monoespaçada. Veja <C>Hi</C> na fonte Standard, colado em um comentário de JavaScript:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>A mesma palavra em Small e Mini, como comentários de shell:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="As fontes">
        <P>
          A arte é desenhada pelo{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, um port em JavaScript
          do <Ext href="http://www.figlet.org/">FIGlet</Ext>, o programa que faz banners de texto
          desde 1991. Cada fonte é um arquivo de fonte FIGlet que define cada caractere como um
          pequeno bloco de linhas, além de regras sobre como letras vizinhas podem se sobrepor. A
          ferramenta usa o espaçamento padrão de cada fonte.
        </P>
        <Table
          caption="As dez fontes e a altura da saída de cada uma"
          head={["Fonte", "Aparência", "Linhas para Hi"]}
          rows={[
            ["Standard", "O visual clássico do FIGlet, desenhado com | e _", "6"],
            ["Small", "Uma versão compacta da Standard", "5"],
            ["Mini", "Duas linhas de traços, a menor fonte daqui", "4"],
            ["Big", "Uma versão mais alta da Standard", "8"],
            ["Doom", "Letras altas como a Big, com cantos angulados", "8"],
            ["Slant", "Letras em itálico inclinadas para a direita, desenhadas com / e _", "6"],
            ["Banner", "Letras desenhadas com caracteres #", "8"],
            ["Block", "Letras desenhadas com traços _|", "8"],
            ["Lean", "Letras inclinadas desenhadas com traços _/", "8"],
            ["Script", "Letras finas, no estilo de letra cursiva", "7"],
          ]}
        />
        <P>
          A contagem de linhas inclui as linhas de preenchimento em branco que algumas fontes
          adicionam acima ou abaixo das letras. Toda fonte é mais larga que o texto puro, então
          confira a largura de textos longos antes de colá-los em um terminal que quebra a linha
          em 80 colunas.
        </P>
      </Section>

      <Section title="Caracteres que não são desenhados">
        <P>
          As fontes FIGlet cobrem os caracteres ASCII imprimíveis, e algumas incluem algumas
          letras acentuadas. Caracteres que a fonte não define são ignorados sem erro:
        </P>
        <List>
          <Item>
            Emojis somem: em <C>Hello 😀 World</C> só as duas palavras e os espaços ao redor do
            emoji são desenhados.
          </Item>
          <Item>
            Símbolos fora do ASCII, como <C>€</C> na fonte Standard, não geram saída nenhuma
            quando são a única entrada.
          </Item>
          <Item>Alfabetos não latinos, como cirílico, grego ou chinês, não são desenhados.</Item>
        </List>
        <P>
          Cada linha da arte também precisa de uma fonte monoespaçada para ficar alinhada. Em
          fontes proporcionais, como as da maioria dos apps de chat e editores de texto, as
          letras se desmancham. Coloque a arte em um bloco de código (três crases no Markdown)
          quando for colá-la em um README, uma issue ou um chat.
        </P>
      </Section>

      <Section title="Onde os banners ASCII são usados">
        <List>
          <Item>
            <strong>Ferramentas de CLI e servidores</strong> exibem um na inicialização com o nome
            e a versão.
          </Item>
          <Item>
            <strong>Arquivos-fonte</strong> usam banners como cabeçalhos de seção em arquivos de
            configuração longos ou como assinatura no topo de um contrato ou script.
          </Item>
          <Item>
            <strong>READMEs</strong> usam banners como logo em texto que funciona sem imagens.
          </Item>
          <Item>
            <strong>Logs</strong> usam banners para marcar o início de um deploy ou de uma
            execução de testes, para que seja fácil encontrá-lo ao rolar a tela.
          </Item>
        </List>
        <P>
          A renderização acontece no seu navegador, com as fontes embutidas na página; o texto
          não é enviado para lugar nenhum.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="pt-BR">
              Tabela ASCII
            </ToolLink>{" "}
            para consultar códigos de caracteres.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="pt-BR">
              Gerador de README
            </ToolLink>{" "}
            para montar o resto do README em volta do seu banner.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="pt-BR">
              Tradutor de código Morse
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="binary-text" locale="pt-BR">
              conversor de texto para binário
            </ToolLink>{" "}
            para outras formas de escrever texto.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como faço ASCII art a partir de texto?",
      answer:
        "Digite seu texto, escolha uma das 10 fontes e copie o resultado de Saída de ASCII art. A arte é atualizada enquanto você digita.",
    },
    {
      question: "O que é FIGlet?",
      answer:
        "FIGlet é um programa de 1991 que desenha letras grandes com caracteres comuns usando arquivos de fonte. Esta ferramenta usa o figlet.js, um port em JavaScript, com 10 fontes FIGlet embutidas.",
    },
    {
      question: "Por que alguns caracteres não aparecem?",
      answer:
        "As fontes FIGlet só definem o ASCII imprimível e algumas letras extras. Emojis, a maioria dos símbolos fora do ASCII e alfabetos não latinos são ignorados sem erro.",
    },
    {
      question: "Por que minha ASCII art fica quebrada depois de colar?",
      answer:
        "ASCII art precisa de uma fonte monoespaçada. Cole em um bloco de código ou em um terminal; em fontes proporcionais as colunas deixam de ficar alinhadas.",
    },
  ],
};
