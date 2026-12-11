import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de gradientes CSS: gradientes lineares e radiais",
  features: [
    "Gradientes lineares com ângulo de 0 a 360 graus",
    "Gradientes radiais circulares centralizados",
    "De 2 a 5 paradas de cor, com seletor de cor, campo de texto e controle deslizante de posição",
    "Gradiente aleatório de duas cores com ângulo aleatório",
    "Prévia em tempo real",
    "Copie como declaração background, como valor puro ou como declaração background-image",
  ],
  body: (
    <>
      <Section title="Monte um gradiente CSS">
        <P>
          Escolha <strong>Linear</strong> ou <strong>Radial</strong> em{" "}
          <strong>Tipo de gradiente</strong>. Para um gradiente linear, arraste o controle{" "}
          <strong>Ângulo</strong> para definir a direção. Em <strong>Paradas de cor</strong>, cada
          parada tem um seletor de cor, um campo de texto para a cor e um controle deslizante para
          a sua posição, de 0% a 100%. A <strong>Prévia do gradiente</strong> se atualiza a cada
          mudança.
        </P>
        <P>
          <strong>Adicionar parada de cor</strong> adiciona uma cor aleatória em 50%, até cinco
          paradas, e <strong>Remover</strong> aparece em cada parada enquanto houver mais de
          duas. <strong>Gerar gradiente aleatório</strong> substitui todas as paradas por duas
          cores aleatórias em 0% e 100% e escolhe um ângulo aleatório; ele não muda o tipo de
          gradiente.
        </P>
        <P>A ferramenta começa com este gradiente, mostrado em três formas prontas para copiar:</P>
        <Pre label="Código CSS / Valor da propriedade CSS / Imagem de fundo">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Qual saída copiar">
        <Table
          caption="Os três campos de saída"
          head={["Campo", "Use quando"]}
          rows={[
            [
              "Código CSS",
              <>
                Você quer o corpo completo de uma regra. <C>background</C> é uma propriedade
                abreviada, então também redefine <C>background-color</C>,{" "}
                <C>background-size</C> e as outras propriedades de fundo definidas antes no
                elemento.
              </>,
            ],
            [
              "Valor da propriedade CSS",
              "Você precisa do valor puro: uma custom property, um objeto de estilo em JavaScript, ou uma mask ou border-image.",
            ],
            [
              "Background Image",
              <>
                Você quer manter um <C>background-color</C> de fallback ou outras configurações de
                fundo no mesmo elemento.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Ângulos, paradas e forma radial">
        <P>
          Os gradientes são definidos no{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . Em <C>linear-gradient</C>, <C>0deg</C> aponta para cima e os ângulos giram no sentido
          horário, então <C>90deg</C> vai da esquerda para a direita, <C>180deg</C> de cima para
          baixo e <C>270deg</C> da direita para a esquerda. <C>360deg</C> tem a mesma direção que{" "}
          <C>0deg</C>.
        </P>
        <P>
          As paradas são escritas na ordem das posições, qualquer que seja a ordem delas na
          lista. Adicionar uma parada e depois mover a primeira para 80% gera:
        </P>
        <Pre label="Paradas ordenadas por posição">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Entre duas paradas, o navegador mistura as cores. Quando duas paradas ficam na mesma
          posição, a troca acontece ali sem transição, que é como se fazem listras e bordas
          nítidas.
        </P>
        <P>
          O tipo Radial sempre escreve <C>radial-gradient(circle, ...)</C>: um círculo centralizado
          no elemento que cresce até o canto mais distante, o tamanho padrão do CSS. Com as
          paradas padrão, isso dá <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>. Para
          uma elipse, uma origem fora do centro ou outro tamanho, edite o valor copiado, por
          exemplo <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Como digitar as cores">
        <P>
          O campo de texto de cada parada aceita as quatro formas HEX do CSS: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> e <C>#rrggbbaa</C>. O código entra no CSS do jeito que foi
          digitado, então <C>#f00</C> gera <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, e
          um <C>#</C> que falte é adicionado para você. As formas com alfa criam paradas
          transparentes: <C>#667eea00</C> é a primeira cor padrão totalmente transparente, útil
          para fazer uma imagem se dissolver na página.
        </P>
        <P>
          Qualquer outra coisa, como um código de cinco dígitos tipo <C>#66eea</C>, um nome de cor
          como <C>tomato</C> ou um valor <C>rgb()</C>, mostra um erro sob aquela parada e deixa os
          três campos de saída vazios até ser corrigida. Uma única cor inválida faria o navegador
          descartar a declaração inteira, então a ferramenta nunca oferece esse CSS para cópia.
          Converta outros formatos para HEX com o{" "}
          <ToolLink id="color-converter" locale="pt-BR">conversor de cores</ToolLink>. O seletor
          de cor mostra a parte RGB do código e ignora o alfa.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Gradiente em <C>background-color</C>.</strong> Um gradiente é uma imagem,
            então só funciona em <C>background</C> ou <C>background-image</C> (e em outras
            propriedades de imagem), nunca em <C>background-color</C>.
          </Item>
          <Item>
            <strong>Texto sobre um gradiente.</strong> O contraste muda ao longo do gradiente.
            Confira se o texto continua legível contra as duas cores das pontas, não só contra o
            meio.
          </Item>
          <Item>
            <strong>Esperar mais controle.</strong> Não há opções de gradiente repetido ou cônico
            nem ângulo para gradientes radiais. Isso é CSS válido, mas você precisa editar o valor
            copiado à mão.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Precisa de cores que combinem? Comece pelo{" "}
          <ToolLink id="color-palette-generator" locale="pt-BR">
            gerador de paleta de cores
          </ToolLink>
          , ou converta uma cor entre HEX, RGB e HSL com o{" "}
          <ToolLink id="color-converter" locale="pt-BR">conversor de cores</ToolLink>. Para
          finalizar um card ou botão, dê profundidade com o{" "}
          <ToolLink id="box-shadow-generator" locale="pt-BR">gerador de box-shadow</ToolLink> e
          arredonde os cantos com o{" "}
          <ToolLink id="border-radius-generator" locale="pt-BR">
            gerador de border-radius
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O gradiente é montado como uma string e exibido na prévia pelo seu navegador. A
          ferramenta não faz nenhuma requisição de rede e não armazena nada; recarregar a página
          traz de volta o gradiente padrão.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como crio um gradiente CSS?",
      answer:
        "Escolha Linear ou Radial, defina o ângulo para um gradiente linear e depois escolha as cores e as posições das paradas de cor. Copie o resultado de Código CSS, Valor da propriedade CSS ou Background Image.",
    },
    {
      question: "Quantas paradas de cor um gradiente pode ter aqui?",
      answer:
        "Entre 2 e 5. Adicionar parada de cor adiciona uma cor aleatória em 50%, e cada parada pode ser removida enquanto houver mais de duas.",
    },
    {
      question: "Para qual direção aponta o ângulo de um gradiente CSS?",
      answer:
        "0deg aponta para cima e os ângulos giram no sentido horário, então 90deg vai da esquerda para a direita e 180deg de cima para baixo.",
    },
    {
      question: "Devo usar background ou background-image para um gradiente?",
      answer:
        "Os dois funcionam. background é uma propriedade abreviada que também redefine as outras propriedades de fundo, como background-color. Use background-image quando quiser manter uma cor de fallback ou outras configurações de fundo no elemento.",
    },
    {
      question: "Quais formatos de cor posso digitar em uma parada de cor?",
      answer:
        "Códigos HEX em qualquer uma das quatro formas do CSS: #rgb, #rgba, #rrggbb ou #rrggbbaa. Outros valores, como nomes de cores ou um código HEX de cinco dígitos, mostram um erro e os campos de saída ficam vazios até a cor ser corrigida, então você nunca copia um gradiente que o navegador descartaria.",
    },
  ],
};
