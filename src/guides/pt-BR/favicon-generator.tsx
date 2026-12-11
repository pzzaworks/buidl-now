import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de favicon: favicons de texto e emoji em PNG",
  features: [
    "Favicons a partir de uma ou duas letras ou de um emoji",
    "Predefinições de letras, emoji e cores",
    "Cores de fundo e de texto, família da fonte, tamanho da fonte e raio dos cantos personalizáveis",
    "Prévia em 64, 32 e 16 pixels e em uma aba do navegador",
    "Downloads em PNG de 16, 32, 48, 64, 128, 180, 192 e 512 pixels",
    "Data URL Base64 do ícone de 128px e uma tag de link pronta para colar",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Crie um favicon a partir de texto ou de um emoji">
        <P>
          Digite um ou dois caracteres em <strong>Texto ou emoji</strong>, ou escolha uma das{" "}
          <strong>Predefinições de letras</strong> (B, A, X, N, S, D) ou{" "}
          <strong>Predefinições de emoji</strong>. Uma amostra em{" "}
          <strong>Predefinições de cores</strong> define a cor de fundo e a do texto ao mesmo
          tempo; <strong>Cor de fundo</strong> e <strong>Cor do texto</strong> definem uma de cada
          vez, com um seletor ou um código HEX. Depois escolha a <strong>Família da fonte</strong>,
          o <strong>Tamanho da fonte</strong> e o <strong>Raio da borda</strong> para os cantos.
        </P>
        <P>
          A <strong>Prévia</strong> mostra o ícone em 64, 32 e 16 pixels ao lado de uma simulação
          de aba do navegador, que é onde você descobre se duas letras ainda ficam legíveis em
          16px. Em <strong>Baixar</strong>, cada botão de tamanho salva um PNG com o nome do seu
          tamanho, como <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Como o ícone é desenhado">
        <P>
          A ferramenta desenha o ícone com a API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> do navegador:
          um quadrado arredondado na cor de fundo e, por cima, o texto centralizado. A prévia e a{" "}
          <strong>Data URL Base64</strong> vêm de um canvas de 128 x 128 pixels. Cada botão de
          download desenha o ícone de novo no seu próprio tamanho em vez de redimensionar a
          prévia, então um ícone de 512px continua nítido.
        </P>
        <Table
          caption="Configurações do favicon e como elas escalam"
          head={["Configuração", "Faixa", "Efeito"]}
          rows={[
            [
              "Tamanho da fonte",
              "24 a 96px",
              "Medido no canvas de 128px e escalado junto com o ícone: 64px viram 16px no download de 32x32",
            ],
            [
              "Raio da borda",
              "0 a 100%",
              "Uma fração da metade da largura do ícone: 20% dá cantos de 12,8px em 128px e de 3,2px em 32px",
            ],
          ]}
        />
        <P>
          Em 100%, os cantos se encontram no meio de cada lado e o ícone fica perto de um círculo,
          mas não exatamente, porque os cantos são desenhados como curvas e não como arcos de
          círculo. Os cantos arredondados ficam transparentes no PNG.
        </P>
      </Section>

      <Section title="Quais tamanhos baixar">
        <Table
          caption="Tamanhos comuns de favicon e seu uso"
          head={["Tamanho", "Uso típico"]}
          rows={[
            ["16x16, 32x32, 48x48", "Abas do navegador, favoritos e barra de endereço, em densidade de pixels normal e alta"],
            ["180x180", "Apple touch icon para a tela inicial do iOS"],
            ["192x192, 512x512", "Ícones listados em um web app manifest, para Android e web apps instalados"],
            ["64x64, 128x128", "Uso maior dentro da página, ou como fonte para outras ferramentas"],
          ]}
        />
        <P>
          Os navegadores escolhem um ícone a partir dos elementos <C>link</C> no head da sua
          página. O{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; do padrão HTML
          </Ext>{" "}
          permite listar vários tamanhos, e o{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web app manifest</Ext>{" "}
          tem sua própria lista de ícones. Com os arquivos baixados na raiz do seu site, um head
          típico fica assim:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          O iOS arredonda os ícones da tela inicial por conta própria, então coloque o Raio da
          borda em 0 antes de baixar o arquivo 180x180. A ferramenta gera apenas PNG; ela não cria
          um arquivo <C>.ico</C>, um ícone SVG nem um arquivo de manifest.
        </P>
      </Section>

      <Section title="Os campos de tag de link e de data URL">
        <P>
          O campo <strong>Tag de link HTML</strong> traz uma tag completa com a data URL inteira,
          no formato{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Copie-a
          para o head da sua página e o ícone funciona sem nenhum arquivo. O campo{" "}
          <strong>Data URL Base64</strong> traz a mesma data URL sozinha.
        </P>
        <P>
          Uma data URL incorpora o PNG de 128px no seu HTML, então o ícone não precisa de uma
          requisição extra. Em troca, o arquivo HTML fica mais longo e os navegadores não
          conseguem armazená-lo em cache separadamente, o que é aceitável para protótipos e
          ferramentas internas, mas costuma ser pior que um arquivo para um site público. Para
          transformar uma imagem existente em data URL, use o{" "}
          <ToolLink id="image-base64" locale="pt-BR">conversor de imagem para Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Armadilhas comuns">
        <List>
          <Item>
            <strong>Emoji aparecem diferentes em outros sistemas.</strong> O emoji é desenhado com
            a fonte de emoji do seu sistema operacional, então o PNG baixado mostra o design da
            Apple, do Windows ou do Google do emoji que você vê. Todo mundo que visitar o seu site
            vai ver essa mesma imagem.
          </Item>
          <Item>
            <strong>As fontes precisam estar instaladas.</strong> O canvas só consegue usar fontes
            que estão no seu dispositivo. Se uma das fontes da lista estiver faltando, o navegador
            usa outra fonte sem avisar, então confira a prévia antes de baixar.
          </Item>
          <Item>
            <strong>No máximo dois caracteres.</strong> O campo mantém dois caracteres do jeito
            que você os vê. Um emoji formado por vários code points, como uma bandeira, uma
            variação de tom de pele ou um emoji de família, conta como um só, então você pode
            combinar dois deles ou uma letra e um emoji. Se você digitar ou colar mais, só os dois
            primeiros ficam.
          </Item>
          <Item>
            <strong>Pouco contraste em 16px.</strong> Fontes finas e cores parecidas se misturam
            em uma aba. Letras em negrito e cores com bastante contraste funcionam melhor em
            tamanhos pequenos.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Escolha as cores da marca com o{" "}
          <ToolLink id="color-palette-generator" locale="pt-BR">gerador de paleta de cores</ToolLink>{" "}
          ou converta um código de cor com o{" "}
          <ToolLink id="color-converter" locale="pt-BR">conversor de cores</ToolLink>. Se o seu
          logo for um SVG, inspecione-o antes com o{" "}
          <ToolLink id="svg-viewer" locale="pt-BR">visualizador de SVG</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O ícone é desenhado em um canvas no seu navegador e os downloads são criados localmente
          a partir desse canvas. A ferramenta não faz nenhuma requisição de rede e não envia nada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como faço um favicon a partir de uma letra ou de um emoji?",
      answer:
        "Digite até dois caracteres em Texto ou emoji, ou escolha uma predefinição de letra ou de emoji, e depois escolha as cores, a fonte, o tamanho da fonte e o raio da borda. Bandeiras, variações de tom de pele e outros emoji compostos contam como um caractere. Baixe os tamanhos de que você precisa como arquivos PNG.",
    },
    {
      question: "De quais tamanhos de favicon eu preciso?",
      answer:
        "Normalmente 16x16 e 32x32 para as abas do navegador, 180x180 para o Apple touch icon, e 192x192 e 512x512 para um web app manifest. A ferramenta baixa todos eles como arquivos PNG.",
    },
    {
      question: "Posso copiar a tag de link HTML diretamente?",
      answer:
        "Sim. O campo Tag de link HTML contém a data URL completa do ícone de 128px, então você pode colar a tag no head da sua página do jeito que está. Para um site público, apontar para arquivos PNG baixados costuma ser melhor, porque os navegadores conseguem armazená-los em cache.",
    },
    {
      question: "O gerador de favicon cria um arquivo .ico?",
      answer:
        "Não. Ele cria apenas arquivos PNG. Todos os navegadores atuais aceitam favicons em PNG por meio de uma tag link rel=\"icon\".",
    },
    {
      question: "Meu favicon é enviado para algum lugar?",
      answer:
        "Não. O ícone é desenhado em um canvas no seu navegador e os arquivos PNG são criados no seu dispositivo.",
    },
  ],
};
