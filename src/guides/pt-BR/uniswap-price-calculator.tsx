import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de preço de swap e impacto no preço do Uniswap V2",
  features: [
    "Saída do swap a partir das reservas do pool com a fórmula de produto constante do Uniswap V2 (x * y = k)",
    "Preço spot (médio) do token1 em token0",
    "Taxa e impacto no preço exibidos como valores separados",
    "Perda impermanente para a variação de preço que a operação causa",
    "Faixas de taxa de 0.01%, 0.05%, 0.3% e 1%, todas aplicadas à fórmula do V2",
  ],
  body: (
    <>
      <Section title="Calcule um swap a partir das reservas do pool">
        <P>
          Informe a <strong>Reserva Token0</strong> e a <strong>Reserva Token1</strong> do pool, a{" "}
          <strong>Quantidade de entrada (Token0)</strong> que você quer vender, escolha uma{" "}
          <strong>Taxa do pool</strong> (0.01%, 0.05%, 0.3% ou 1.0%, com 0.3% selecionada no
          início) e clique em <strong>Calcular preço e saída</strong>. A ferramenta mostra:
        </P>
        <List>
          <Item>
            <strong>Preço (Token1 por Token0)</strong>: o preço médio (spot) antes da operação,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Quantidade de saída (Token1)</strong>: o que o swap retorna depois da taxa.
          </Item>
          <Item>
            <strong>Taxa (Token0)</strong>: a parte da entrada que o pool retém para os provedores
            de liquidez, amountIn × fee.
          </Item>
          <Item>
            <strong>Impacto no preço (%)</strong>: quanto o preço de execução fica abaixo do preço
            médio, sem contar a taxa.
          </Item>
          <Item>
            <strong>Perda impermanente (%)</strong>: a perda que um provedor de liquidez teria se o
            preço ficasse onde esta operação o deixa.
          </Item>
        </List>
        <P>
          O swap sempre vai de token0 para token1; para modelar a outra direção, troque as duas
          reservas de lugar. Reservas e quantidades são números simples na unidade que você
          escolher, normalmente tokens inteiros, e nada é lido de uma blockchain. Os resultados não
          se atualizam quando você edita as entradas, então clique no botão de novo. Se uma reserva
          ou a quantidade estiver vazia, for zero ou negativa, os resultados somem sem nenhuma
          mensagem. <strong>Redefinir calculadora</strong> limpa tudo. Os cálculos rodam no seu
          navegador, sem requisição de rede.
        </P>
      </Section>

      <Section title="A fórmula de produto constante">
        <P>
          Um pool do <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> mantém
          constante o produto das suas duas reservas, <C>x * y = k</C>, ao longo de um swap,
          depois de descontar a taxa da entrada. A ferramenta aplica a mesma regra, e somente
          ela:
        </P>
        <Pre label="Fórmulas">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Os contratos do V2 calculam a saída com inteiros, com a taxa de 0.3% escrita como
          997/1000: <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Para
          o pool abaixo, os dois dão 197,4316 tokens de saída.
        </P>
        <SubSection title="Exemplo prático">
          <P>
            Com reservas de 10.000 token0 e 20.000 token1, um swap de 100 token0 a 0.3% dá um
            preço de <C>2.000000</C>, uma saída de <C>197.431607</C> token1, uma taxa de{" "}
            <C>0.300000</C> token0, um impacto no preço de <C>0.9872</C>% e uma perda impermanente
            de <C>0.0049</C>%. Sem taxa nem slippage, 100 token0 comprariam 200 token1. Dos 2,57
            que faltam, 0,60 é a taxa (0,3 token0 ao preço médio de 2) e 1,97 é o deslocamento ao
            longo da curva, que é o que o impacto no preço mede: os 99,7 token0 que chegam ao pool
            compram a 1,980257 em vez de 2.
          </P>
          <P>
            A faixa de taxa importa mais em pools profundos, onde o impacto no preço é minúsculo.
            Trocando 1.000 em um pool de 1.000.000 e 1.000.000:
          </P>
          <Table head={["Taxa do pool", "Quantidade de saída", "Taxa (Token0)", "Impacto no preço (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="Como interpretar os resultados">
        <SubSection title="Taxa e impacto no preço são separados">
          <P>
            A taxa é cobrada sobre a entrada e aparece em <strong>Taxa (Token0)</strong>. O
            impacto no preço a deixa de fora: ele compara o preço de execução da entrada que chegou
            ao pool, amountOut ÷ amountInAfterFee, com o preço médio. No pool profundo acima, o
            impacto no preço fica perto de 0,1% em todas as faixas enquanto a taxa cresce de 0,1
            para 10 token0, então a saída menor nas faixas mais altas vem da taxa, e não de uma
            variação maior no preço. Para ver o custo total em relação ao preço médio, some a
            porcentagem da taxa ao impacto no preço; nas faixas mais altas, uma quantidade um pouco
            menor chega ao pool, então o próprio impacto cai um pouco.
          </P>
        </SubSection>
        <SubSection title="Perda impermanente da variação de preço da operação">
          <P>
            Depois do swap, o pool fica com reserve0 + amountIn (a taxa fica no pool) e reserve1 -
            amountOut. A ferramenta calcula a razão r entre esse novo preço e o antigo e aplica a
            fórmula padrão <C>2 × √r / (1 + r) - 1</C>, exibida como uma porcentagem positiva. É a
            perda em relação a simplesmente manter os dois tokens, antes de qualquer taxa ganha, se
            o preço ficasse ali. Uma operação pequena quase não a altera (<C>0.0000</C>% no pool
            profundo acima), enquanto trocar 1.000 em um pool de 1.000 e 1.000 retorna{" "}
            <C>499.248873</C> após uma taxa de <C>3.000000</C>, tem um impacto no preço de{" "}
            <C>49.9249</C>% e move o preço o suficiente para uma perda impermanente de{" "}
            <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="Só a matemática do V2, com as faixas de taxa do V3">
        <P>
          A calculadora implementa a matemática de produto constante do Uniswap V2 e nada mais. Um
          pool V2 sempre cobra 0.3%; 0.01%, 0.05% e 1% são faixas de taxa do{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, oferecidas
          para você comparar taxas, mas aplicadas à mesma fórmula do V2. Os pools V3 e V4
          concentram a liquidez em faixas de preço, e os pools V4 podem executar hooks que alteram
          o swap. Enquanto um swap no V3 fica dentro da faixa atual, o pool se comporta como um
          pool V2 com reservas &quot;virtuais&quot; maiores, mas a ferramenta não consegue ver onde
          essa liquidez está, então, para um pool V3 ou V4, trate o resultado como uma estimativa
          aproximada. Para uma cotação exata, chame o contrato Quoter do pool ou simule o swap.
        </P>
      </Section>

      <Section title="Lendo um preço do V3 a partir de sqrtPriceX96 e ticks">
        <P>
          A calculadora não lê o estado de pools V3, mas muitas vezes você precisa transformá-lo
          em preço antes de poder usá-lo. Um pool V3 armazena o <C>sqrtPriceX96</C>, a raiz
          quadrada do preço como número de ponto fixo Q64.96, e o <C>tick</C> atual. Os dois
          descrevem token1 por token0 em unidades cruas, então ainda é preciso aplicar as casas
          decimais dos tokens:
        </P>
        <Pre label="Fórmulas">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Exemplo: em um pool USDC/WETH, o token0 é o USDC (6 casas decimais), porque o endereço
          dele vem antes na ordenação, e o token1 é o WETH (18 casas decimais). A um preço de
          exemplo de 2.000 USDC por WETH:
        </P>
        <Pre label="USDC/WETH a um preço de exemplo">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Cada tick é um passo de 0,01% no preço e, como o USDC é o token0, um tick mais alto
          significa um preço em dólar mais baixo para o WETH. Para usar a calculadora com um pool
          assim, converta antes as quantidades para tokens inteiros, por exemplo com o{" "}
          <ToolLink id="token-decimals-converter" locale="pt-BR">conversor de casas decimais de tokens</ToolLink>.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Ordem dos tokens.</strong> On-chain, o token0 é o token com o endereço menor, e
            não o que aparece primeiro em uma interface. Coloque cada reserva no campo certo, ou o
            preço sai invertido.
          </Item>
          <Item>
            <strong>Unidades misturadas.</strong> <C>getReserves()</C> retorna inteiros crus. Você
            pode informar valores crus, mas aí a Quantidade de entrada também precisa estar em
            unidades cruas de token0, e o Preço e a Quantidade de saída ficam em unidades cruas. O
            impacto no preço e a perda impermanente são razões e saem iguais de qualquer jeito.
          </Item>
          <Item>
            <strong>Usar o resultado como saída mínima.</strong> A ferramenta usa números de ponto
            flutuante do JavaScript. Isso serve para uma estimativa, mas calcule o{" "}
            <C>amountOutMin</C> de um swap real com inteiros, a partir do estado on-chain
            atualizado e com uma margem de slippage.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Planeje o preço inicial, o market cap e o FDV de um pool com a{" "}
            <ToolLink id="token-launch-calculator" locale="pt-BR">calculadora de lançamento de token</ToolLink>.
          </Item>
          <Item>
            Estime quanto custa a própria transação de swap com o{" "}
            <ToolLink id="gas-estimator" locale="pt-BR">estimador de preço de gas</ToolLink>.
          </Item>
        </List>
        <P>
          Para mais, veja{" "}
          <PageLink href="/?category=web3" locale="pt-BR">todas as ferramentas para desenvolvedores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como é calculada a saída de um swap no Uniswap V2?",
      answer:
        "Desconte a taxa da entrada e depois calcule amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Com reservas de 10.000 e 20.000, um swap de 100 tokens a 0.3% retorna cerca de 197,43 tokens.",
    },
    {
      question: "O impacto no preço inclui a taxa do pool?",
      answer:
        "Não. A taxa aparece em uma linha própria como uma quantidade de token0, e o impacto no preço compara o preço de execução da entrada depois da taxa, amountOut dividido por amountInAfterFee, com o preço médio. Com reservas de 10.000 e 20.000, um swap de 100 tokens a 0.3% tem uma taxa de 0,3 token0 e um impacto no preço de 0,9872%.",
    },
    {
      question: "A calculadora suporta pools do Uniswap V3?",
      answer:
        "Não. Ela oferece as faixas de taxa do V3 de 0.01%, 0.05% e 1% ao lado da taxa de 0.3% do V2, mas sempre usa a fórmula de produto constante do V2 sobre as reservas que você informa. Ela não modela liquidez concentrada, ticks, sqrtPriceX96 nem hooks do V4, então os resultados para pools V3 e V4 são estimativas aproximadas.",
    },
    {
      question: "Como converto sqrtPriceX96 em preço?",
      answer:
        "Divida o sqrtPriceX96 por 2^96 e eleve ao quadrado para obter token1 por token0 em unidades cruas, e depois multiplique por 10^(decimals0 - decimals1). Para um pool USDC/WETH, um preço cru de 500000000 vira 0,0005 WETH por USDC, o que equivale a 2.000 USDC por WETH.",
    },
  ],
};
