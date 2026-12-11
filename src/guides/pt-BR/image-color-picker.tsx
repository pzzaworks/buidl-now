import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Seletor de cores de imagem: pegue HEX e RGB de uma imagem",
  features: [
    "Clique em qualquer ponto de uma imagem para ler a cor",
    "Cor escolhida em HEX, RGB e HSL",
    "Extraia até 5 cores dominantes, com tons parecidos agrupados e transparência ignorada",
    "Copie cada valor com um clique",
    "Imagens de até 5MB, lidas no seu navegador e nunca enviadas",
  ],
  body: (
    <>
      <Section title="Escolha uma cor de uma imagem">
        <List ordered>
          <Item>
            Em <strong>Selecionar imagem</strong>, escolha uma captura de tela, um logo, uma foto
            ou um mockup do seu dispositivo. Qualquer tipo de imagem que o seu navegador consiga
            exibir funciona, até 5MB.
          </Item>
          <Item>
            A imagem aparece abaixo de <strong>Clique na imagem para escolher uma cor</strong>, com
            um cursor em cruz. Clique no ponto que você quer.
          </Item>
          <Item>
            <strong>Cor escolhida</strong> mostra uma amostra e a cor em <strong>HEX</strong>,{" "}
            <strong>RGB</strong> e <strong>HSL</strong>, cada uma com um botão de copiar. Clique
            de novo em qualquer lugar para substituí-la.
          </Item>
        </List>
        <P>
          Um pixel com vermelho 98, verde 126 e azul 234 é lido assim:
        </P>
        <Pre label="Cor escolhida">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Um arquivo que não é imagem mostra <strong>Selecione um arquivo de imagem válido</strong>,
          e um acima do limite mostra <strong>O tamanho da imagem deve ser menor que 5MB</strong>.{" "}
          <strong>Redefinir</strong> remove a imagem e todos os resultados.
        </P>
      </Section>

      <Section title="Como o seletor lê um pixel">
        <P>
          A imagem é desenhada em resolução total em um canvas oculto, e a ferramenta lê um pixel
          com a API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          do canvas. A posição do seu clique é convertida do tamanho exibido para o tamanho real
          da imagem, então uma imagem grande mostrada menor na tela ainda dá o pixel que está sob
          o seu cursor.
        </P>
        <P>
          Ela lê exatamente um pixel, sem fazer média. Isso é preciso para cores chapadas em
          logos, capturas de tela de interfaces e ícones, mas em fotos e arquivos JPEG os pixels
          vizinhos costumam diferir em alguns passos por causa de ruído e compressão. Clique em
          alguns pontos da área e compare, ou use as cores dominantes abaixo para ter uma visão
          mais ampla.
        </P>
      </Section>

      <Section title="Extraia as cores dominantes">
        <P>
          Clique em <strong>Extrair cores dominantes</strong> para listar até cinco das cores mais
          frequentes da imagem inteira em <strong>Cores dominantes</strong>, da mais frequente
          para a menos frequente. Cada item mostra uma amostra, os valores HEX e RGB e um botão de
          copiar que copia o código HEX.
        </P>
        <P>Saber como a lista é montada ajuda a interpretá-la:</P>
        <Table
          caption="Como as cores dominantes são calculadas"
          head={["Etapa", "O que isso significa para o resultado"]}
          rows={[
            [
              "Todos os pixels são lidos em imagens de até 250.000 pixels",
              "Imagens maiores são lidas em uma grade uniforme, por exemplo um pixel a cada 2 nas duas direções em 1000×1000, para o resultado continuar rápido",
            ],
            [
              "Pixels quase totalmente transparentes são ignorados",
              <span key="t">
                Pixels com alfa abaixo de 128 (de 255) não são contados, então o fundo
                transparente de um logo não aparece como preto. Uma imagem sem pixels visíveis
                mostra{" "}
                <strong>
                  A imagem não tem pixels visíveis: ela é total ou quase totalmente transparente.
                </strong>
              </span>,
            ],
            [
              "Tons parecidos são agrupados",
              <span key="e">
                Cores a uma distância de até 24 em RGB contam como uma só cor, exibida como a média
                delas. Assim, ruído, anti-aliasing e artefatos de JPEG não dividem uma cor em
                quase duplicatas
              </span>,
            ],
          ]}
        />
        <P>
          Por exemplo, um logo de 10×10 com 50 pixels transparentes, 30 de <C>#627EEA</C>, 10 do
          tom de anti-aliasing <C>#637EEA</C>, 6 de <C>#FF5733</C> e 4 brancos lista{" "}
          <C>#627EEA</C>, <C>#FF5733</C> e <C>#FFFFFF</C>, nessa ordem. Os dois azuis se juntam em
          um único item, e a área transparente fica de fora.
        </P>
        <P>
          Como as cores agrupadas são médias, um item pode diferir em um ou dois passos de
          qualquer pixel individual. Para cores exatas de marca, use a lista de dominantes para
          achar as principais candidatas e depois clique na área para ler o valor exato. Se o
          navegador não conseguir ler os pixels da imagem, a ferramenta mostra{" "}
          <strong>
            Seu navegador não conseguiu ler os pixels da imagem. Tente novamente ou use outro navegador.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB e HSL">
        <P>
          As três saídas descrevem a mesma cor sRGB. HEX escreve vermelho, verde e azul com dois
          dígitos hexadecimais cada, RGB os escreve de 0 a 255, e HSL dá o ângulo do matiz, a
          saturação e a luminosidade, arredondados para números inteiros. Os três podem ir direto
          para o CSS; eles são definidos no{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. O alfa
          do pixel escolhido não é informado.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A imagem é carregada com o FileReader do navegador e analisada em um canvas na própria
          página. Nada é enviado e nada é armazenado, então designs ainda não lançados e capturas
          de tela com dados privados ficam no seu dispositivo.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Transforme o HEX escolhido em HSV, ou confira outro formato, com o{" "}
            <ToolLink id="color-converter" locale="pt-BR">conversor de cores</ToolLink>.
          </Item>
          <Item>
            Monte uma paleta completa a partir de uma cor base escolhida com o{" "}
            <ToolLink id="color-palette-generator" locale="pt-BR">gerador de paleta de cores</ToolLink>,
            ou um fundo CSS com o{" "}
            <ToolLink id="gradient-generator" locale="pt-BR">gerador de gradientes</ToolLink>.
          </Item>
          <Item>
            Incorpore a própria imagem em HTML ou CSS com{" "}
            <ToolLink id="image-base64" locale="pt-BR">imagem para Base64</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como pego o código HEX de uma cor em uma imagem?",
      answer:
        "Escolha a imagem em Selecionar imagem e clique no ponto que você quer. O painel Cor escolhida mostra os valores HEX, RGB e HSL, cada um com um botão de copiar.",
    },
    {
      question: "Minha imagem é enviada para algum lugar?",
      answer:
        "Não. A imagem é lida com o FileReader do navegador e analisada em um canvas na própria página. A ferramenta não faz nenhuma requisição de rede e não armazena nada.",
    },
    {
      question: "Por que recebo cores um pouco diferentes quando clico em pontos próximos?",
      answer:
        "O seletor lê exatamente um pixel, sem fazer média. Fotos e arquivos JPEG têm ruído e artefatos de compressão, então pixels vizinhos podem diferir em alguns passos. Gráficos com cores chapadas, como logos e capturas de tela de interfaces, dão valores consistentes.",
    },
    {
      question: "Um fundo transparente conta como cor dominante?",
      answer:
        "Não. Pixels com alfa abaixo de 128 de 255 são ignorados, então a área transparente em volta de um logo não aparece como preto nem como branco. Só as cores visíveis são contadas.",
    },
  ],
};
