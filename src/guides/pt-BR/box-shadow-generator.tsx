import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de box-shadow CSS com sombras em camadas",
  features: [
    "Até 5 sombras em camadas",
    "Deslocamento horizontal e vertical, desfoque, expansão, cor e opacidade em cada sombra",
    "Sombras internas (inset)",
    "Seis predefinições: Sutil, Média, Grande, XL, Interna e Contorno",
    "Prévia ao vivo sobre uma cor de fundo que você escolhe",
    "Copie como CSS ou como valor arbitrário do Tailwind",
  ],
  body: (
    <>
      <Section title="Crie uma box shadow">
        <P>
          Comece por uma predefinição ou pela sombra padrão de duas camadas e depois ajuste cada
          sombra em <strong>Sombras</strong>. Cada sombra tem controles deslizantes para o
          deslocamento <strong>Horizontal</strong> e <strong>Vertical</strong> (-50 a 50px),{" "}
          <strong>Desfoque</strong> (0 a 100px) e <strong>Expansão</strong> (-50 a 50px), um
          seletor de <strong>Cor</strong> com campo de texto, um controle de{" "}
          <strong>Opacidade</strong> e uma caixa de seleção <strong>Interna</strong>.{" "}
          <strong>Adicionar sombra</strong> acrescenta outra camada, até cinco, e{" "}
          <strong>Remover</strong> exclui uma enquanto houver mais de uma.
        </P>
        <P>
          A <strong>Prévia</strong> mostra um quadrado branco com cantos arredondados sobre a cor
          definida em <strong>Fundo da prévia</strong>, para você conferir como a sombra fica na
          cor da sua página. Logo abaixo, <strong>Código CSS</strong> traz a declaração e{" "}
          <strong>Valor arbitrário Tailwind</strong> traz a mesma sombra como classe do Tailwind:
        </P>
        <Pre label="Sombra padrão">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="As predefinições">
        <P>
          Clicar em uma predefinição substitui todas as sombras atuais. As predefinições de
          elevação empilham duas camadas pretas suaves, uma maior e mais desfocada e outra mais
          justa, o que fica mais natural do que uma única sombra.
        </P>
        <Table
          caption="Predefinições de box-shadow e seu CSS"
          head={["Predefinição", "Valor de box-shadow"]}
          rows={[
            ["Sutil", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Média", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Grande", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Interna", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Contorno", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Contorno não tem deslocamento nem desfoque, só expansão, então desenha um anel sólido
          que acompanha os cantos arredondados do elemento. Por isso é um indicador de foco
          comum. Ao contrário de <C>border</C>, uma sombra não ocupa espaço no layout, então
          adicioná-la nunca desloca os elementos vizinhos.
        </P>
      </Section>

      <Section title="Como funcionam os valores de box-shadow">
        <P>
          A sintaxe é definida no{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Cada sombra é escrita como{" "}
          <C>[inset] offset-x offset-y blur spread color</C>, e várias sombras são separadas por
          vírgulas.
        </P>
        <List>
          <Item>
            <strong>Deslocamentos</strong> movem a sombra para a direita e para baixo; valores
            negativos a movem para a esquerda e para cima.
          </Item>
          <Item>
            <strong>Desfoque</strong> suaviza a borda. Ele não pode ser negativo, por isso o
            controle para em 0.
          </Item>
          <Item>
            <strong>Expansão</strong> aumenta a sombra antes do desfoque; uma expansão negativa a
            encolhe, o que evita que uma sombra suave apareça nas laterais do elemento.
          </Item>
          <Item>
            <strong>Interna</strong> desenha a sombra dentro da borda, como se o elemento
            estivesse afundado.
          </Item>
          <Item>
            <strong>A ordem</strong> importa: a primeira sombra da lista é pintada por cima. A
            Sombra 1 na ferramenta é a primeira no CSS.
          </Item>
        </List>
        <P>
          Cor e opacidade são combinadas em um único valor <C>rgba()</C>, então uma sombra preta
          com 10% de opacidade vira <C>rgba(0, 0, 0, 0.1)</C>. Uma nova sombra criada com
          Adicionar sombra começa em <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Formatos de cor">
        <P>
          O campo de cor aceita as quatro formas HEX do CSS, com ou sem o <C>#</C> inicial:{" "}
          <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> e <C>#rrggbbaa</C>. Códigos curtos são
          expandidos, então <C>#f00</C> na predefinição Contorno gera{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, o mesmo que <C>#ff0000</C>. Um alfa no
          código é multiplicado pelo controle de Opacidade: <C>#ff000080</C> (cerca de 50% de
          alfa) com 50% de opacidade gera <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Qualquer outra coisa, como um nome de cor tipo <C>red</C> ou um valor <C>rgb()</C>,
          mostra um erro abaixo do campo e deixa os campos Código CSS e Tailwind vazios até a cor
          ser corrigida, para que você nunca copie uma sombra na cor errada. Converta outros
          formatos para HEX com o{" "}
          <ToolLink id="color-converter" locale="pt-BR">
            conversor de cores
          </ToolLink>
          . O campo Fundo da prévia aceita as mesmas formas.
        </P>
      </Section>

      <Section title="Usando o valor do Tailwind">
        <P>
          Nomes de classe do Tailwind não podem conter espaços, então a ferramenta troca cada
          espaço por um sublinhado, e o Tailwind transforma os sublinhados de volta em espaços ao
          gerar o CSS. Essa é a sintaxe de{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            valor arbitrário
          </Ext>{" "}
          (arbitrary value), então a classe funciona sem adicionar uma sombra ao seu tema do
          Tailwind. Cole a classe como está: trocar os sublinhados de volta por espaços a divide
          em várias classes quebradas.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Sombras com aspecto sujo.</strong> Opacidade alta com desfoque grande vira uma
            névoa cinza. Duas camadas com opacidade baixa, como nas predefinições, costumam ficar
            mais limpas do que uma sombra forte.
          </Item>
          <Item>
            <strong>Sombras cortadas.</strong> Um elemento pai com <C>overflow: hidden</C> corta a
            parte da sombra que fica fora dele. Dê padding ao pai ou mova a sombra para o pai.
          </Item>
          <Item>
            <strong>Sombras em texto.</strong> <C>box-shadow</C> acompanha a caixa do elemento,
            não os seus glifos. Texto precisa de <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          As sombras acompanham o <C>border-radius</C>, então molde os cantos primeiro com o{" "}
          <ToolLink id="border-radius-generator" locale="pt-BR">
            gerador de border-radius
          </ToolLink>
          . Combine o card com um fundo do{" "}
          <ToolLink id="gradient-generator" locale="pt-BR">
            gerador de gradientes
          </ToolLink>
          , escolha uma cor da marca para um anel colorido com o{" "}
          <ToolLink id="color-palette-generator" locale="pt-BR">
            gerador de paleta de cores
          </ToolLink>{" "}
          e organize a folha de estilos final com o{" "}
          <ToolLink id="css-formatter" locale="pt-BR">
            formatador de CSS
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O valor da sombra é montado e pré-visualizado no seu navegador. A ferramenta não faz
          nenhuma requisição de rede e não armazena nada; recarregar a página traz de volta a
          sombra padrão.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como adiciono mais de uma box shadow?",
      answer:
        "Clique em Adicionar sombra para acrescentar outra camada, até cinco. A ferramenta as escreve como um único valor de box-shadow separado por vírgulas, e a primeira sombra da lista é pintada por cima.",
    },
    {
      question: "O que o spread faz no box-shadow?",
      answer:
        "O spread (Expansão) aumenta a sombra em todos os lados antes do desfoque, e um spread negativo a encolhe. Sem deslocamento e sem desfoque, o spread sozinho desenha um anel sólido, como na predefinição Contorno.",
    },
    {
      question: "Como uso a sombra no Tailwind CSS?",
      answer:
        "Copie o campo Valor arbitrário Tailwind, por exemplo shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] para a predefinição Contorno. Os sublinhados representam espaços, e o Tailwind os converte de volta ao gerar o CSS.",
    },
    {
      question: "Quais formatos de cor posso digitar para uma sombra?",
      answer:
        "Qualquer forma HEX do CSS: #rgb, #rgba, #rrggbb ou #rrggbbaa, com ou sem o #. Um alfa no código é multiplicado pelo controle de Opacidade. Nomes de cor e valores rgb() mostram um erro, e os campos de CSS ficam vazios até você digitar um código HEX.",
    },
  ],
};
