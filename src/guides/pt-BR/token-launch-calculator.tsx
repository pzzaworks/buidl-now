import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Os resultados abaixo seguem src/tools/__tests__/token-launch-calculator-guide.test.tsx; as
// mensagens aparecem como a ferramenta as mostra em pt-BR. Supplies, quantidades de ETH e
// preços são entradas de exemplo.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculadora de lançamento de token: preço inicial, market cap e FDV",
  features: [
    "Tokens para o pool de liquidez a partir do supply total e da alocação",
    "Preço inicial por token a partir do ETH e dos tokens no pool",
    "Market cap inicial e valor totalmente diluído em ETH",
    "Valor total da posição de liquidez inicial",
    "Barra de distribuição de tokens para a alocação do pool, com aviso fora de 0-100%",
    "Preço alvo opcional, com o ETH necessário para começar o pool nesse preço",
  ],
  body: (
    <>
      <Section title="Planeje os números de um lançamento de token">
        <P>
          Preencha os campos e clique em <strong>Calcular métricas de lançamento</strong>:
        </P>
        <List>
          <Item>
            <strong>Supply total de tokens</strong>: todos os tokens que um dia vão existir.
          </Item>
          <Item>
            <strong>Alocação para pool de liquidez (%)</strong>: a parte do supply que vai para o
            pool. Assim que você digita o valor, uma barra de{" "}
            <strong>Distribuição de tokens</strong> mostra a divisão, por exemplo{" "}
            <C>Pool de liquidez: 30%</C> e <C>Restante: 70.0%</C>.
          </Item>
          <Item>
            <strong>Quantidade de ETH para liquidez</strong>: o ETH que você pareia com esses
            tokens.
          </Item>
          <Item>
            <strong>Preço inicial desejado (ETH por token)</strong>: opcional, veja a nota abaixo.
          </Item>
        </List>
        <P>
          Os resultados são <strong>Tokens para o pool de liquidez</strong>,{" "}
          <strong>Preço real por token (ETH)</strong>, <strong>Capitalização de mercado inicial (ETH)</strong>,{" "}
          <strong>Valor totalmente diluído (ETH)</strong> e{" "}
          <strong>Valor do token LP (ETH)</strong>, seguidos das fórmulas usadas e de um checklist
          curto de lançamento. Os resultados não se atualizam quando você edita um campo; clique
          no botão de novo. <strong>Redefinir calculadora</strong> limpa tudo. Todos os valores
          estão em ETH: a ferramenta não busca a cotação do ETH e roda no seu navegador, sem
          nenhuma requisição de rede.
        </P>
        <SubSection title="O preço desejado é opcional">
          <P>
            Você pode deixar <strong>Preço inicial desejado</strong> vazio; os resultados não
            dependem dele. O preço que você obtém é sempre a quantidade de ETH dividida pelos
            tokens do pool. Quando você informa um preço alvo, os resultados também mostram{" "}
            <strong>ETH necessário para o preço desejado</strong>, calculado de trás para frente
            como <C>ETH = target price × tokens for pool</C>. Por exemplo, 300.000.000 tokens no
            pool a 0.00000005 ETH precisam de <C>15.0000</C> ETH, e informar 15 ETH mostra o preço{" "}
            <C>0.0000000500</C>. Um preço alvo zero ou negativo mostra{" "}
            <C>
              O preço inicial desejado deve ser um número positivo. Os demais resultados não
              dependem dele.
            </C>{" "}
            e os outros resultados continuam na tela.
          </P>
        </SubSection>
      </Section>

      <Section title="Como cada número é calculado">
        <Pre label="Fórmulas">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Exemplos resolvidos">
          <Table
            head={["Supply", "% do pool", "ETH", "Tokens do pool", "Preço (ETH)", "Market cap", "FDV", "Valor LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="O que os resultados pressupõem">
        <List>
          <Item>
            <strong>Só os tokens do pool circulam.</strong> O market cap conta apenas os tokens no
            pool, então é sempre igual ao ETH que você adiciona. Se tokens do time, da venda ou de
            airdrop estiverem desbloqueados no lançamento, o supply em circulação e o market cap
            reais são maiores.
          </Item>
          <Item>
            <strong>O FDV acompanha a alocação.</strong> O FDV é a quantidade de ETH vezes 100
            dividida pela porcentagem do pool: com 30% no pool, ele é 3,33 vezes o ETH; com 100%,
            é igual ao market cap. Uma fatia pequena no pool gera um FDV alto com pouca liquidez.
          </Item>
          <Item>
            <strong>O valor LP é o dobro do ETH.</strong> No preço inicial, o lado de tokens do
            pool vale tanto quanto o lado de ETH. Quando as negociações começam, o valor da
            posição acompanha o preço, e um pool com pouco ETH se move muito a cada negociação. A{" "}
            <ToolLink id="uniswap-price-calculator" locale="pt-BR">
              Calculadora de preços Uniswap
            </ToolLink>{" "}
            mostra o impacto no preço de uma negociação específica sobre essas reservas.
          </Item>
          <Item>
            <strong>Um pool de produto constante e faixa completa.</strong> O preço como ETH ÷
            tokens vale para um pool no estilo Uniswap V2. Em um pool V3 ou V4, quem cria o pool
            define o preço inicial diretamente, e uma posição concentrada não precisa dos dois
            lados nessa proporção.
          </Item>
        </List>
        <P>
          A ferramenta só faz contas. Ela não diz se um supply, uma alocação ou um preço faz
          sentido para um projeto.
        </P>
      </Section>

      <Section title="Precisão e limites de entrada">
        <List>
          <Item>
            <strong>O preço tem 10 casas decimais.</strong> Tokens muito baratos arredondam para
            zero: com supply de 1.000.000.000.000, 50% no pool e 1 ETH, o preço aparece como{" "}
            <C>0.0000000000</C>, enquanto o market cap (<C>1.00</C>) e o FDV (<C>2.00</C>)
            continuam corretos. Divida você mesmo o ETH pelos tokens do pool para ter mais dígitos.
          </Item>
          <Item>
            <strong>Os tokens do pool usam o formato numérico do seu navegador</strong>, com até 3
            casas decimais: em um navegador em inglês, 33.3333% de 1.000 aparece como{" "}
            <C>333.333</C>.
          </Item>
          <Item>
            <strong>A alocação precisa ser maior que 0 e no máximo 100.</strong> Caso contrário,
            nenhum resultado aparece e a barra de distribuição mostra{" "}
            <C>
              A alocação para o pool de liquidez deve ser maior que 0% e no máximo 100%. A barra é
              limitada a 0-100%.
            </C>{" "}
            A própria barra fica limitada a essa faixa, então 101% é desenhado como{" "}
            <C>Pool de liquidez: 100%</C> e <C>Restante: 0.0%</C>, nunca como um restante
            negativo. O supply e o ETH precisam ser positivos; caso contrário, nenhum resultado
            aparece.
          </Item>
        </List>
      </Section>

      <Section title="Do plano ao pool">
        <P>
          Em uma exchange no estilo{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>
          , quem adiciona a primeira liquidez a um par novo define o preço dele, como a proporção
          entre as duas quantidades depositadas. Se o par já existe com reservas, o router
          adiciona a liquidez na proporção existente. O primeiro depósito cria{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> tokens LP; as 1.000 unidades de{" "}
          <C>MINIMUM_LIQUIDITY</C> ficam travadas para sempre.
        </P>
        <P>
          Os contratos recebem quantidades de tokens como inteiros brutos, então 300.000.000
          tokens com 18 casas decimais são <C>300000000</C> seguido de 18 zeros. O{" "}
          <ToolLink id="token-decimals-converter" locale="pt-BR">
            Conversor de decimais de token
          </ToolLink>{" "}
          faz essa conversão, e o{" "}
          <ToolLink id="gas-estimator" locale="pt-BR">
            Estimador de preço de gas
          </ToolLink>{" "}
          ajuda a orçar o ETH para as transações de deploy e de liquidez.
        </P>
        <P>
          Para mais, veja{" "}
          <PageLink href="/?category=web3" locale="pt-BR">
            todas as ferramentas para desenvolvedores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como é definido o preço inicial de um token em um pool de liquidez?",
      answer:
        "Em um pool de produto constante como o Uniswap V2, a primeira liquidez define o preço: ele é o ETH depositado dividido pelos tokens depositados. 10 ETH com 300.000.000 tokens dão cerca de 0.0000000333 ETH por token.",
    },
    {
      question: "Por que o market cap inicial é sempre igual à quantidade de ETH?",
      answer:
        "A calculadora pressupõe que só os tokens do pool circulam no lançamento. O market cap é esses tokens vezes o preço, e o preço é o ETH dividido por esses mesmos tokens, então o resultado é a quantidade de ETH. Se outros tokens estiverem desbloqueados no lançamento, o market cap real é maior.",
    },
    {
      question: "Qual é a diferença entre market cap e FDV aqui?",
      answer:
        "O market cap conta só os tokens do pool; o valor totalmente diluído conta o supply inteiro ao mesmo preço. Com 30% do supply no pool, o FDV é 100 / 30, ou cerca de 3,33 vezes o market cap.",
    },
    {
      question: "O preço inicial desejado muda os resultados?",
      answer:
        "Não. Ele é opcional, e o preço mostrado é sempre a quantidade de ETH dividida pelos tokens do pool. Se você informar um, a calculadora também mostra o ETH necessário para começar nesse preço, que é o preço alvo vezes os tokens do pool: 300.000.000 tokens no pool a 0.00000005 ETH precisam de 15 ETH.",
    },
  ],
};
