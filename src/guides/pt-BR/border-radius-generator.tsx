import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de border-radius CSS para cantos arredondados",
  features: [
    "Um controle deslizante para cada canto, ou os quatro vinculados",
    "Unidades px, % e rem, convertidas quando você troca",
    "12 predefinições, de cantos retos a formas de blob e folha",
    "O atalho border-radius mais curto, de um a quatro valores",
    "Propriedades individuais de cada canto e uma classe Tailwind",
    "Prévia ao vivo com cor e tamanho ajustáveis",
  ],
  body: (
    <>
      <Section title="Arredonde os cantos de um elemento">
        <P>
          Escolha uma <strong>Unidade</strong> (px, % ou rem) e arraste os controles{" "}
          <strong>Superior esquerdo</strong>, <strong>Superior direito</strong>,{" "}
          <strong>Inferior esquerdo</strong> e <strong>Inferior direito</strong>. Enquanto{" "}
          <strong>Vincular todos os cantos</strong> estiver marcado, mover qualquer controle
          aplica aquele valor aos quatro cantos; desmarque a opção para moldar cada canto
          separadamente. Os controles vão até 100 para px e %, em números inteiros, e até 10 para
          rem, em passos de 0.125rem, então valores como <C>0.375rem</C> e <C>0.5rem</C> estão
          no controle.
        </P>
        <P>
          A <strong>Prévia</strong> mostra um quadrado na <strong>Cor da prévia</strong>, com 50 a
          250px de largura, conforme o <strong>Tamanho da prévia</strong>. O resultado sai em três
          formatos. Com o valor inicial de 12px em todos os cantos:
        </P>
        <Pre label="Código CSS / Propriedades individuais dos cantos / Classe Tailwind">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Como o atalho é escrito">
        <P>
          <C>border-radius</C> aceita de um a quatro valores, conforme definido no{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Os valores que faltam são copiados do canto oposto, e a ferramenta sempre escreve a
          forma mais curta que gera o mesmo formato:
        </P>
        <Table
          caption="Formas do atalho border-radius"
          head={["Valores", "Cantos", "Exemplo da ferramenta"]}
          rows={[
            ["1", "Os quatro", <C key="e">12px</C>],
            [
              "2",
              "Superior esquerdo e inferior direito, depois superior direito e inferior esquerdo",
              <C key="e">30px 70px</C>,
            ],
            [
              "3",
              "Superior esquerdo, depois superior direito e inferior esquerdo, depois inferior direito",
              <C key="e">20px 12px 4px</C>,
            ],
            [
              "4",
              "Superior esquerdo, superior direito, inferior direito, inferior esquerdo (sentido horário)",
              <C key="e">20px 12px 4px 0px</C>,
            ],
          ]}
        />
        <P>
          Atenção à ordem. A forma com quatro valores segue o sentido horário a partir do canto
          superior esquerdo, mas os controles na tela estão dispostos em grade, com Inferior
          esquerdo antes de Inferior direito. Leia os nomes dos cantos, e não a posição do
          controle, ao compará-los com o CSS.
        </P>
        <P>
          Quando os cantos são diferentes, o campo Tailwind lista uma classe por canto, por
          exemplo <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Predefinições">
        <Table
          caption="Predefinições e o CSS que elas geram"
          head={["Predefinição", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Cada predefinição define a própria unidade, além dos valores, seja qual for a unidade
          selecionada antes, então ticket sempre gera <C>8px 8px 0px 0px</C>. As formas blob e
          leaf usam % para manter as proporções em qualquer tamanho de elemento; as outras usam
          px. Full e pill geram o mesmo CSS: full corresponde ao nome do <C>rounded-full</C> do
          Tailwind, e pill dá nome à forma que ele cria em um elemento largo.
        </P>
        <P>
          Predefinições com os quatro cantos iguais deixam <strong>Vincular todos os cantos</strong>{" "}
          como você deixou. Blob-1, blob-2, ticket e leaf têm cantos diferentes, então desmarcam a
          opção: o próximo movimento de controle altera só aquele canto, em vez de achatar a
          forma em um único valor. Depois de ticket, mover Superior esquerdo para 16 gera{" "}
          <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pílula, círculo e porcentagens">
        <P>
          Um raio em porcentagem é medido em relação ao tamanho do próprio elemento: na
          horizontal, em relação à largura, e na vertical, em relação à altura. Na prévia
          quadrada, <C>50%</C> forma um círculo, mas em um botão largo forma uma elipse, não uma
          pílula. Para uma pílula de verdade, com lados retos e pontas arredondadas, a
          predefinição pill usa um comprimento muito grande, <C>9999px</C>. Quando as curvas de
          cantos vizinhos se sobreporiam, os navegadores reduzem todos os raios até eles caberem,
          como descrevem as regras de{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          da especificação, e assim cada ponta vira um semicírculo.
        </P>
      </Section>

      <Section title="Trocando de unidade">
        <P>
          Mudar a unidade converte o raio para que o canto mantenha o tamanho. px e rem são
          convertidos com o tamanho de fonte raiz padrão de 16px: o <C>12px</C> inicial vira{" "}
          <C>0.75rem</C> e volta a ser o mesmo valor. Uma porcentagem depende do tamanho do
          elemento, que a ferramenta não tem como saber, então % é convertido em relação ao
          quadrado da prévia: <C>12px</C> é <C>8%</C> da prévia padrão de 150px, e <C>6%</C>{" "}
          quando o <strong>Tamanho da prévia</strong> é 200px. Ajuste o Tamanho da prévia para o
          tamanho do seu elemento antes de trocar para % ou de % se quiser uma correspondência
          exata.
        </P>
        <P>
          As porcentagens ficam limitadas ao máximo de 100% do controle, então o <C>9999px</C> da
          predefinição pill vira <C>100%</C>, que desenha um círculo ou uma elipse, e não uma
          pílula. Mantenha pílulas em px ou rem.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>rem e um tamanho raiz personalizado.</strong> A conversão entre px e rem
            assume um tamanho de fonte raiz de 16px. Se o seu site define outro <C>font-size</C>{" "}
            em <C>html</C>, um raio em rem fica maior ou menor que o valor em px de onde veio.
          </Item>
          <Item>
            <strong>Cantos elípticos.</strong> A sintaxe com barra, como <C>50% / 30%</C>, define
            raios horizontais e verticais diferentes. É CSS válido, mas esta ferramenta não gera
            essa sintaxe.
          </Item>
          <Item>
            <strong>Conteúdo vazando.</strong> Cantos arredondados não cortam elementos filhos,
            como imagens. Adicione <C>overflow: hidden</C> ao elemento arredondado ou arredonde o
            filho também.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Um <C>box-shadow</C> acompanha os cantos arredondados, então adicione profundidade em
          seguida com o{" "}
          <ToolLink id="box-shadow-generator" locale="pt-BR">
            gerador de box-shadow
          </ToolLink>
          . Preencha a forma com o{" "}
          <ToolLink id="gradient-generator" locale="pt-BR">
            gerador de gradientes
          </ToolLink>{" "}
          ou crie um ícone de site arredondado com o{" "}
          <ToolLink id="favicon-generator" locale="pt-BR">
            gerador de favicon
          </ToolLink>
          , que tem o próprio controle de raio dos cantos.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O CSS é gerado e pré-visualizado no seu navegador. A ferramenta não faz nenhuma
          requisição de rede e não armazena nada; recarregar a página volta tudo para 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como arredondo só alguns cantos?",
      answer:
        "Desmarque Vincular todos os cantos e mova o controle de cada canto que você quer arredondar. O campo Código CSS então mostra o atalho border-radius mais curto, por exemplo 8px 8px 0px 0px para arredondar só os cantos de cima.",
    },
    {
      question: "Em que ordem ficam os quatro valores de border-radius?",
      answer:
        "Em sentido horário a partir do canto superior esquerdo: superior esquerdo, superior direito, inferior direito, inferior esquerdo. Com dois valores, o primeiro vale para superior esquerdo e inferior direito, e o segundo para superior direito e inferior esquerdo.",
    },
    {
      question: "Como faço um botão em formato de pílula com border-radius?",
      answer:
        "Use um comprimento muito grande, como 9999px, que é o que a predefinição pill gera. Os navegadores reduzem raios que se sobreporiam, então as pontas viram semicírculos. 50% gera uma elipse em um elemento largo, não uma pílula.",
    },
    {
      question: "Posso copiar o border radius como uma classe Tailwind?",
      answer:
        "Sim. O campo Classe Tailwind mostra uma classe com valor arbitrário, como rounded-[12px], quando todos os cantos são iguais, ou uma classe rounded-tl, rounded-tr, rounded-br e rounded-bl por canto quando eles são diferentes.",
    },
  ],
};
