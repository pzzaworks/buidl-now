import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de cores: HEX, RGB, HSL e HSV",
  features: [
    "Converta HEX, RGB, HSL ou um nome de cor CSS para os quatro formatos",
    "HEX de 3, 4, 6 e 8 dígitos, rgba() e hsla() com transparência",
    "Sintaxe CSS com vírgulas ou espaços, valores decimais",
    "Saída em HSV para ferramentas de design",
    "Amostra de prévia da cor em tempo real",
    "Copie cada formato com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta uma cor entre formatos">
        <P>
          Digite ou cole uma cor em <strong>Entrada de cor</strong> e clique em{" "}
          <strong>Converter</strong>. A ferramenta mostra uma amostra em{" "}
          <strong>Prévia da cor</strong> e a mesma cor em <strong>HEX</strong>,{" "}
          <strong>RGB</strong>, <strong>HSL</strong> e <strong>HSV</strong>, cada uma com seu
          próprio botão de copiar. <strong>Redefinir</strong> limpa o campo e os resultados.
        </P>
        <P>A entrada pode estar em qualquer uma destas formas de cor CSS:</P>
        <List>
          <Item>
            <strong>HEX</strong> com 3, 4, 6 ou 8 dígitos, com ou sem o <C>#</C>, em maiúsculas
            ou minúsculas. As formas curtas repetem cada dígito, então <C>#F53</C> é{" "}
            <C>#FF5533</C>, e o quarto dígito ou os dois últimos são o canal alfa.
          </Item>
          <Item>
            <strong>RGB</strong> como <C>rgb()</C> ou <C>rgba()</C>, com canais de 0 a 255 ou em
            porcentagens. Funcionam tanto a sintaxe com vírgulas <C>rgb(255, 87, 51)</C> quanto a
            sintaxe moderna com espaços <C>rgb(255 87 51 / 50%)</C>; maiúsculas e minúsculas são
            ignoradas e decimais como <C>rgb(127.5, 0, 0)</C> são aceitos.
          </Item>
          <Item>
            <strong>HSL</strong> como <C>hsl()</C> ou <C>hsla()</C>, com o matiz em graus (ou com
            uma unidade <C>deg</C>, <C>rad</C>, <C>grad</C> ou <C>turn</C>) e saturação e
            luminosidade de 0 a 100. Os sinais de porcentagem são opcionais e decimais são
            aceitos.
          </Item>
          <Item>
            <strong>Nomes de cores</strong>: as 148 cores nomeadas do CSS, como <C>red</C>,{" "}
            <C>tomato</C> ou <C>RebeccaPurple</C>, além de <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Entrada #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          As funções <C>rgb()</C> e <C>hsl()</C> são encontradas em qualquer ponto do texto, então
          você pode colar uma declaração CSS inteira: <C>color: rgb(1, 2, 3);</C> é convertido em{" "}
          <C>#010203</C>. A saída HEX é sempre em maiúsculas com um <C>#</C> no início, e{" "}
          <C>red</C> gera <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL e HSV explicados">
        <P>
          Os quatro formatos descrevem as mesmas cores sRGB, o espaço de cor que a web usa por
          padrão. Eles diferem na forma como dividem uma cor em números:
        </P>
        <Table
          caption="Formatos de cor e o que seus números significam"
          head={["Formato", "Exemplo", "Números", "Uso típico"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Vermelho, verde e azul com dois dígitos hex cada (00 a FF)", "CSS, handoff de design, guias de marca"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Vermelho, verde e azul de 0 a 255", "CSS, canvas, bibliotecas de imagem"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Ângulo do matiz, saturação, luminosidade", "Temas CSS, variantes mais claras ou mais escuras"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Ângulo do matiz, saturação, valor (brilho)", "Seletores de cor em apps de design e pintura"],
          ]}
        />
        <P>
          HEX e RGB são os mesmos números em bases diferentes: <C>62</C> em hex é 98, <C>7E</C> é
          126 e <C>EA</C> é 234. HSL e HSV compartilham o matiz, um ângulo na roda de cores em que
          0 é vermelho, 120 é verde e 240 é azul, mas medem os outros dois eixos de forma
          diferente. Em HSL, 50% de luminosidade é a cor pura e 100% é branco. Em HSV, 100% de
          valor é a versão mais brilhante do matiz, e o branco precisa de 0% de saturação. É por
          isso que <C>#627EEA</C> tem 76% de saturação em HSL, mas 58% em HSV.
        </P>
        <P>
          O CSS aceita HEX, <C>rgb()</C> e <C>hsl()</C> diretamente; HSV não é uma função CSS,
          então use-o só em ferramentas que pedem esse formato. Os formatos são definidos no{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Arredondamento e conversões de ida e volta">
        <P>
          RGB, HSL e HSV são exibidos como números inteiros, que é como costumam ser escritos em
          CSS, então <C>rgb(127.5, 0, 0)</C> gera <C>rgb(128, 0, 0)</C> e <C>#800000</C>. O
          arredondamento é pequeno, mas não é sem perdas. <C>#FF5733</C> vira{" "}
          <C>hsl(11, 100%, 60%)</C>, e converter <C>hsl(11, 100%, 60%)</C> de volta gera{" "}
          <C>#FF5833</C>, um passo de diferença no canal verde. Quando você precisa de uma cor de
          marca exata, mantenha o valor HEX ou RGB como fonte da verdade e trate o HSL como um
          valor derivado.
        </P>
        <P>
          Quando você informa HSL, o campo HSL mantém seus números, decimais incluídos, e HEX, RGB
          e HSV são calculados a partir deles: <C>hsl(9.5, 100%, 60%)</C> gera <C>#FF5333</C>. O
          matiz é um ângulo, então ele dá a volta na roda de cores: <C>hsl(360, 100%, 50%)</C> é
          exibido como <C>hsl(0, 100%, 50%)</C> e gera <C>#FF0000</C>, e{" "}
          <C>hsl(0.5turn 100% 50%)</C> é <C>hsl(180, 100%, 50%)</C>. Cinzas não têm matiz, então{" "}
          <C>#808080</C> informa matiz 0 e saturação 0%.
        </P>
      </Section>

      <Section title="Transparência">
        <P>
          Quando uma cor tem canal alfa abaixo de 1, todas as saídas CSS o preservam: o HEX ganha
          dois dígitos extras, o RGB vira <C>rgba()</C> e o HSL vira <C>hsla()</C>. HSV não tem
          alfa, então mostra a cor opaca. A prévia é desenhada com a transparência.
        </P>
        <Pre label="Entrada rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> e <C>rgba(255, 87, 51, 0.5)</C> dão o mesmo resultado. O alfa é escrito
          como um número de 0 a 1 ou como porcentagem, e <C>transparent</C> vira{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Entradas que o conversor rejeita">
        <P>
          Uma entrada que ele não consegue ler mostra{" "}
          <strong>
            Cor inválida. Use HEX (#RGB, #RRGGBB, opcionalmente com alfa), rgb(), rgba(), hsl(),
            hsla() ou um nome de cor CSS.
          </strong>{" "}
          Um campo vazio mostra <strong>Informe um valor de cor</strong>. Valores fora do intervalo
          são informados em vez de ajustados ao limite, para que um erro de digitação não mude a
          cor silenciosamente:
        </P>
        <Table
          caption="Entradas de cor rejeitadas"
          head={["Entrada", "Por que falha"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Canal acima de 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alfa acima de 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturação acima de 100%"],
            [<C key="i">#12345</C>, "Cinco dígitos hex"],
            [<C key="i">rgb(1, 2)</C>, "Canal faltando"],
          ]}
        />
        <P>
          O HSV pode ser lido nos resultados, mas não pode ser digitado como entrada, porque não é
          uma função de cor CSS.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A conversão é aritmética simples em JavaScript no seu navegador. A ferramenta não faz
          nenhuma requisição de rede com a sua entrada e não a armazena.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Capture uma cor direto de uma captura de tela ou de um logo com o{" "}
            <ToolLink id="image-color-picker" locale="pt-BR">
              seletor de cores de imagem
            </ToolLink>
            .
          </Item>
          <Item>
            Monte um conjunto de cores que combinam com o{" "}
            <ToolLink id="color-palette-generator" locale="pt-BR">
              gerador de paletas de cores
            </ToolLink>
            , ou misture duas delas no{" "}
            <ToolLink id="gradient-generator" locale="pt-BR">
              gerador de gradientes CSS
            </ToolLink>
            .
          </Item>
          <Item>
            Converta um único canal, como <C>EA</C>, entre hex e decimal com o{" "}
            <ToolLink id="number-base" locale="pt-BR">
              conversor de bases numéricas
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto HEX para RGB?",
      answer:
        "Cole o código HEX, com ou sem o #, e clique em Converter. Cada par de dígitos hex é um canal de 0 a 255, então #FF5733 vira rgb(255, 87, 51). A forma curta #F53 é lida como #FF5533.",
    },
    {
      question: "Qual é a diferença entre HSL e HSV?",
      answer:
        "Os dois usam o mesmo ângulo de matiz. O HSL mede a luminosidade, em que 50% é a cor pura e 100% é branco. O HSV mede o valor, em que 100% é a forma mais brilhante do matiz. Por isso a mesma cor tem números de saturação diferentes: #627EEA é hsl(228, 76%, 65%) e hsv(228, 58%, 92%).",
    },
    {
      question: "Por que converter HSL de volta para HEX gera uma cor um pouco diferente?",
      answer:
        "O HSL é arredondado para números inteiros, então um pouco de precisão se perde. #FF5733 é convertido em hsl(11, 100%, 60%), e esse valor HSL volta como #FF5833. Mantenha o HEX ou o RGB como valor exato.",
    },
    {
      question: "O conversor de cores aceita alfa, HEX de 3 dígitos e nomes de cores?",
      answer:
        "Sim. Ele lê HEX de 3, 4, 6 e 8 dígitos, rgb(), rgba(), hsl() e hsla() com sintaxe de vírgulas ou espaços e decimais, e os 148 nomes de cores CSS. Uma cor com alfa é exibida como HEX de 8 dígitos, rgba() e hsla(), então #FF573380 vira rgba(255, 87, 51, 0.5).",
    },
  ],
};
