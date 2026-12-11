import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["Transferência de ETH (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["Transferência ERC20 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["Swap em DEX (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Interação com contrato (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de taxa de gas do Ethereum",
  features: [
    "Taxa da transação em gwei, ETH e USD a partir do limite de gas, do preço do gas e do preço do ETH",
    "Limites de gas predefinidos para transferências de ETH, transferências ERC-20, swaps em DEX, transferências de NFT e chamadas de contrato",
    "Preços de gas predefinidos de 10, 20, 50 e 100 gwei",
    "Limite de gas personalizado opcional",
    "Cálculo exato com bigint, então taxas minúsculas de L2 nunca aparecem como zero",
    "Os resultados são atualizados enquanto você digita",
  ],
  body: (
    <>
      <Section title="Estime a taxa de uma transação">
        <P>
          Escolha um tipo de transação, informe um preço de gas e um preço do ETH e leia o
          resultado:
        </P>
        <List ordered>
          <Item>
            <strong>Tipo de transação</strong> define um limite de gas típico:{" "}
            <strong>Transferência de ETH</strong> 21,000, <strong>Transferência ERC20</strong>{" "}
            65,000, <strong>Transferência de NFT</strong> 100,000, <strong>Swap em DEX</strong>{" "}
            150,000 e <strong>Interação com contrato</strong> 200,000.
          </Item>
          <Item>
            <strong>Preço do gas (Gwei)</strong> é o preço por unidade de gas. Os botões abaixo dele
            preenchem <strong>Baixo</strong> (10), <strong>Médio</strong> (20),{" "}
            <strong>Alto</strong> (50) ou <strong>Muito alto</strong> (100).
          </Item>
          <Item>
            <strong>Preço do ETH (USD)</strong> converte a taxa para dólares.
          </Item>
          <Item>
            <strong>Limite de gas personalizado (opcional)</strong> substitui o limite predefinido
            quando você sabe o valor real, por exemplo pelo <C>eth_estimateGas</C> ou por uma
            transação anterior. O placeholder dele mostra o valor predefinido que ele substitui, como{" "}
            <C>Padrão: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Limite de gas</strong>, <strong>Total em Gwei</strong>,{" "}
          <strong>Total em ETH</strong> e <strong>Total em USD</strong> são atualizados enquanto
          você digita. <strong>Redefinir</strong> volta para uma transferência de ETH a 20 gwei e
          $2,500, sem limite personalizado.
        </P>
        <P>
          A ferramenta não consulta nada. O preço do gas e o preço do ETH são números que você
          digita, e os valores iniciais de 20 gwei e $2,500 são só padrões, não dados atuais da rede
          ou do mercado. O cálculo roda no seu navegador, sem nenhuma requisição de rede.
        </P>
      </Section>

      <Section title="Como a taxa é calculada">
        <Pre label="Fórmula">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Exemplos resolvidos">
          <P>Com estas entradas de exemplo, a ferramenta mostra:</P>
          <Table
            head={["Tipo de transação", "Gwei", "Preço do ETH", "Total em Gwei", "Total em ETH", "Total em USD"]}
            rows={exampleRows}
          />
          <P>
            Uma transferência simples de ETH a 20 gwei custa 420,000 gwei, ou 0.00042 ETH,
            independentemente de quanto o ETH vale. Só a coluna em dólares depende do preço do ETH
            que você informa.
          </P>
        </SubSection>
      </Section>

      <Section title="Preço do gas com o EIP-1559">
        <P>
          Desde o <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>, uma transação
          não define um único preço de gas. Ela define um <C>maxFeePerGas</C> e um{" "}
          <C>maxPriorityFeePerGas</C>, e o preço por gas que ela realmente paga é a taxa base do
          bloco mais a taxa de prioridade (a gorjeta), nunca acima de <C>maxFeePerGas</C>. A taxa
          base é queimada e a gorjeta vai para o proponente do bloco.
        </P>
        <P>
          Esta ferramenta tem um único campo <strong>Preço do gas (Gwei)</strong>. Para estimar
          quanto uma transação vai custar, informe a taxa base mais a gorjeta que você pretende
          pagar. Para ver o máximo que ela pode custar, informe o seu <C>maxFeePerGas</C>. A{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">página de gas do ethereum.org</Ext>{" "}
          explica o mercado de taxas com mais profundidade.
        </P>
        <SubSection title="Limite de gas vs gas usado">
          <P>
            Você paga pelo gas que a transação realmente usa, não pelo limite; a parte não usada não
            é cobrada. O limite só restringe o quanto pode ser gasto, e uma transação que fica sem
            gas é revertida e ainda paga pelo gas que usou. A ferramenta multiplica pelo limite,
            então, com um limite personalizado folgado, ela mostra um teto em vez da taxa provável.
          </P>
          <P>
            Só os 21,000 de gas de uma transferência simples de ETH para um endereço sem código são
            fixos. Os outros valores predefinidos são aproximações típicas: uma transferência ERC-20,
            um swap ou uma transferência de NFT de verdade usa mais ou menos gas dependendo do
            contrato, da rota e do estado do storage. Gravar um slot de storage que estava em zero,
            como na primeira transferência para um novo holder, custa mais do que atualizar um slot
            que já tem um valor.
          </P>
        </SubSection>
      </Section>

      <Section title="Precisão e limites">
        <List>
          <Item>
            <strong>Todo total vem da taxa exata em wei.</strong> A ferramenta multiplica o limite
            de gas pelo preço do gas como wei em <C>bigint</C>, como o <C>parseGwei</C> do viem, e
            só arredonda ao formatar um número para exibição. Por isso, os totais em ETH e em USD
            sempre descrevem o mesmo valor: a 0.5 gwei, uma transferência mostra{" "}
            <C>0.0000105</C> ETH, e a $2,500 isso dá $0.02625, exibido como <C>$0.03</C>.
          </Item>
          <Item>
            <strong>O Total em ETH é exato.</strong> Ele mostra todos os dígitos até o wei, então
            preços de gas muito baixos, comuns em L2s, nunca somem no arredondamento: uma
            transferência a 0.1 gwei dá 2,100 gwei e mostra <C>0.0000021</C> ETH, e a 0.001 gwei
            mostra <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>
              O Total em USD é arredondado para o centavo, ou para 3 dígitos significativos abaixo
              de um centavo.
            </strong>{" "}
            A transferência a 0.1 gwei com ETH a $2,000 mostra <C>$0.0042</C> em vez de $0.00, e a
            transferência a 0.001 gwei com ETH a $2,500 mostra <C>$0.0000525</C>. Valores de um
            centavo ou mais são arredondados (metade para cima) para duas casas decimais.
          </Item>
          <Item>
            <strong>O Total em Gwei mantém todas as casas decimais</strong>, com separadores de
            milhar no formato numérico do seu navegador: 0.123456 gwei × 21,000 mostra{" "}
            <C>2,592.576</C> em inglês. Preços de gas com mais de 9 casas decimais são arredondados
            para o wei mais próximo, como faz o <C>parseGwei</C>.
          </Item>
          <Item>
            <strong>Limites de gas personalizados são números inteiros.</strong> A parte decimal é
            descartada (<C>21000.9</C> é usado como 21,000), e um valor vazio, zero ou negativo volta
            para o valor predefinido.
          </Item>
          <Item>
            <strong>Preços vazios contam como zero.</strong> Apagar o preço do gas ou o preço do ETH
            dá um total de 0 em vez de um erro. Preços negativos ou malformados também contam como
            zero.
          </Item>
          <Item>
            <strong>Taxas de dados da L1 não estão incluídas.</strong> Rollups como Optimism,
            Arbitrum ou Base também cobram pela publicação dos dados da transação no Ethereum, além
            do gas de execução na L2. A ferramenta só calcula gas vezes preço do gas.
          </Item>
        </List>
      </Section>

      <Section title="Obtenha valores reais no código">
        <P>
          Para uma estimativa exata, pergunte a um nó quanto gas uma chamada precisa e quais são as
          sugestões de taxa atuais. Com o{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Com o Foundry, <C>cast gas-price</C> e <C>cast base-fee</C> leem os preços atuais, e{" "}
          <C>cast estimate</C> retorna o gas que uma chamada usaria. Cole esses números na
          ferramenta para convertê-los em ETH e USD.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Converta um preço de gas ou uma taxa entre wei, gwei e ETH com o{" "}
            <ToolLink id="eth-unit-converter" locale="pt-BR">
              conversor de unidades de ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Leia os campos de limite de gas e de taxa de uma transação assinada com o{" "}
            <ToolLink id="transaction-decoder" locale="pt-BR">
              decodificador de transações
            </ToolLink>
            .
          </Item>
        </List>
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
      question: "Como é calculada a taxa de uma transação no Ethereum?",
      answer:
        "Multiplique o gas que a transação usa pelo preço por gas. A 20 gwei, uma transferência simples de ETH de 21,000 de gas custa 420,000 gwei, o que equivale a 0.00042 ETH. Com o EIP-1559, o preço por gas é a taxa base mais a taxa de prioridade.",
    },
    {
      question: "Quanto gas uma transferência de ETH usa?",
      answer:
        "Uma transferência simples de ETH para um endereço sem código usa exatamente 21,000 de gas. Transferências para contratos, transferências ERC-20 e swaps usam mais, e a quantidade depende do contrato.",
    },
    {
      question: "Este estimador de gas usa preços de gas ou de ETH em tempo real?",
      answer:
        "Não. Você mesmo digita o preço do gas e o preço do ETH; os padrões de 20 gwei e 2,500 USD são só valores iniciais. A ferramenta não faz nenhuma requisição de rede.",
    },
    {
      question: "Eu pago pelo limite de gas inteiro?",
      answer:
        "Não. Você paga pelo gas realmente usado, e o restante do limite não é cobrado. Se uma transação fica sem gas, ela é revertida e ainda paga pelo gas que consumiu.",
    },
  ],
};
