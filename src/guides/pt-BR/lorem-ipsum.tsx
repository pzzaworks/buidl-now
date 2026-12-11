import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de Lorem Ipsum: texto de preenchimento em parágrafos, frases ou palavras",
  features: [
    "Gere texto de preenchimento em parágrafos, frases ou palavras",
    "Escolha quantos gerar, de 1 a 100",
    "Abertura clássica opcional: Lorem ipsum dolor sit amet",
    "Copie o texto gerado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere texto de preenchimento">
        <P>
          Defina a <strong>Quantidade</strong>, escolha um <strong>Tipo</strong> (
          <strong>Parágrafos</strong>, <strong>Frases</strong> ou <strong>Palavras</strong>) e
          clique em <strong>Gerar Lorem Ipsum</strong>. O resultado aparece em{" "}
          <strong>Texto gerado</strong> com um botão de copiar. A página abre com 3 parágrafos
          selecionados e a opção{" "}
          <strong>Começar com &quot;Lorem ipsum dolor sit amet&quot;</strong> marcada, então um
          clique já gera três parágrafos que começam do jeito conhecido.
        </P>
        <P>
          Cada clique gera um texto novo. As palavras são sorteadas do vocabulário do trecho
          clássico (62 palavras latinas como <C>dolor</C>, <C>tempor</C> e <C>exercitation</C>),
          então o resultado parece Lorem Ipsum, mas não repete o trecho original palavra por
          palavra.
        </P>
      </Section>

      <Section title="Parágrafos, frases e palavras">
        <Table
          caption="O que cada tipo gera"
          head={["Tipo", "Quantidade significa", "Formato do resultado"]}
          rows={[
            [
              "Parágrafos",
              "Número de parágrafos",
              "De 3 a 6 frases cada, com os parágrafos separados por uma linha em branco",
            ],
            [
              "Frases",
              "Número de frases",
              "De 5 a 14 palavras cada, a primeira palavra com inicial maiúscula, terminando em ponto final, unidas por um espaço",
            ],
            [
              "Palavras",
              "Número de palavras",
              "Palavras separadas por espaços, a primeira com inicial maiúscula e um ponto final no fim",
            ],
          ]}
        />
        <P>
          As frases aleatórias não têm vírgulas, e a mesma palavra pode aparecer duas vezes
          seguidas. Isso não atrapalha na hora de conferir um layout, mas significa que, de perto,
          o texto não vai parecer prosa de verdade.
        </P>
      </Section>

      <Section title="A abertura clássica">
        <P>
          Com <strong>Começar com &quot;Lorem ipsum dolor sit amet&quot;</strong> marcado, o
          resultado começa com a conhecida primeira frase. Quanto dela aparece depende do tipo:
        </P>
        <List>
          <Item>
            <strong>Frases</strong>: a primeira frase é sempre{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> e as demais são
            aleatórias. Uma quantidade de 1 gera exatamente essa frase.
          </Item>
          <Item>
            <strong>Parágrafos</strong>: o primeiro parágrafo começa com a mesma frase, seguida de
            três frases aleatórias. Os parágrafos seguintes são totalmente aleatórios.
          </Item>
          <Item>
            <strong>Palavras</strong>: as cinco primeiras palavras vêm da abertura e são cortadas
            conforme a quantidade, então 3 palavras geram <C>Lorem ipsum dolor.</C> e 5 palavras
            geram <C>Lorem ipsum dolor sit amet.</C> A partir de 6 palavras, palavras aleatórias
            vêm depois da vírgula da frase original:
          </Item>
        </List>
        <Pre label="Palavras, quantidade 7 (as duas últimas palavras são aleatórias)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Desmarque a opção para obter um texto aleatório desde a primeira palavra, o que é útil
          quando vários textos de preenchimento na mesma página não devem começar todos do mesmo
          jeito.
        </P>
      </Section>

      <Section title="Limites da quantidade">
        <P>
          A quantidade precisa ser um número inteiro de 1 a 100. Um campo vazio, <C>0</C>, um
          número negativo, uma fração como <C>2.5</C> ou um número acima de 100 digitado à mão
          mostra <strong>Digite um número inteiro de 1 a 100.</strong> abaixo do campo, e nenhum
          texto é gerado. Para mais de 100 parágrafos, gere duas vezes e junte os resultados.
        </P>
      </Section>

      <Section title="De onde vem o Lorem Ipsum">
        <P>
          Lorem Ipsum é um latim embaralhado tirado do <em>De finibus bonorum et malorum</em> de
          Cícero (45 a.C.). Ele se espalhou como texto de preenchimento pelas folhas de
          transferência da Letraset nos anos 1960 e depois pelos softwares de editoração
          eletrônica, e ainda é o texto de preenchimento padrão em muitas ferramentas de design.
          Como não é legível, as pessoas avaliam a tipografia e o layout em vez do conteúdo. Veja{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum na Wikipédia</Ext>{" "}
          para conhecer a história e o trecho original.
        </P>
        <P>
          Texto de preenchimento tem limites. O texto real costuma ser mais longo ou mais curto,
          usa palavras mais longas em alguns idiomas e contém títulos, listas e links. Antes do
          lançamento, substitua todo texto de preenchimento: Lorem Ipsum esquecido em uma página
          no ar é um erro comum, e os leitores de tela o leem em voz alta como algo sem sentido.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Confira o tamanho, a contagem de palavras e o tempo de leitura do seu texto de
            preenchimento ou do texto real com o{" "}
            <ToolLink id="text-analyzer" locale="pt-BR">
              analisador de texto
            </ToolLink>
            .
          </Item>
          <Item>
            Corte um texto em um número fixo de caracteres com o{" "}
            <ToolLink id="string-truncator" locale="pt-BR">
              truncador de strings
            </ToolLink>
            .
          </Item>
          <Item>
            Para identificadores aleatórios ou strings de teste em vez de prosa, use o{" "}
            <ToolLink id="random-string-generator" locale="pt-BR">
              gerador de strings aleatórias
            </ToolLink>
            .
          </Item>
          <Item>
            Coloque o texto em um rascunho em Markdown e confira o resultado com a{" "}
            <ToolLink id="markdown-preview" locale="pt-BR">
              pré-visualização de Markdown
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O texto é gerado no seu navegador com o <C>Math.random()</C> do JavaScript. Nada é
          enviado a um servidor nem armazenado. O <C>Math.random()</C> serve para texto de
          preenchimento, mas não para nada secreto, como senhas ou chaves.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gero texto Lorem Ipsum?",
      answer:
        "Informe uma quantidade, escolha Parágrafos, Frases ou Palavras e clique em Gerar Lorem Ipsum. O texto aparece em Texto gerado com um botão de copiar. Clique no botão de novo para obter uma nova versão aleatória.",
    },
    {
      question: "Qual é o tamanho de um parágrafo gerado?",
      answer:
        "Cada parágrafo aleatório tem de 3 a 6 frases, e cada frase tem de 5 a 14 palavras. O primeiro parágrafo com a abertura clássica tem 4 frases: Lorem ipsum dolor sit amet, consectetur adipiscing elit. seguida de três frases aleatórias.",
    },
    {
      question: "Posso obter um texto que não comece com Lorem ipsum?",
      answer:
        "Sim. Desmarque Começar com \"Lorem ipsum dolor sit amet\" antes de gerar, e o resultado será aleatório desde a primeira palavra.",
    },
    {
      question: "O que Lorem Ipsum significa?",
      answer:
        "É um latim embaralhado do De finibus bonorum et malorum de Cícero, escrito em 45 a.C. A maioria das palavras é latina, algumas cortadas, e o texto gerado não tem significado, e é justamente essa a ideia: os leitores se concentram no layout em vez do conteúdo.",
    },
  ],
};
