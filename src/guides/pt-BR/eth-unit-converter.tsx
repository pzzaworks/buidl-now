import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Um ether"],
  ["0.01", "10000000", "10000000000000000", "Uma transferência pequena"],
  ["0.00000002", "20", "20000000000", "Um preço de gas de 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21.000 de gas a 1 gwei, a taxa de uma transferência simples"],
  ["0.000000000000000001", "0.000000001", "1", "O menor valor que existe"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Conversor de unidades ETH: wei, gwei e ether",
  features: [
    "Converte entre wei, gwei e ETH nas duas direções enquanto você digita",
    "Matemática inteira exata com valores bigint, sem arredondamento de ponto flutuante",
    "Entrada estrita: valores inválidos e frações menores que um wei mostram um erro",
    "Sem limite superior, até o máximo de uint256 e além",
    "Botão de copiar em cada campo e um botão Redefinir",
  ],
  body: (
    <>
      <Section title="Converta wei, gwei e ETH">
        <P>
          O conversor tem três campos: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> e{" "}
          <strong>ETH (Ether)</strong>. Digite um valor em qualquer um deles e os outros dois se
          atualizam a cada tecla; não há botão de converter. Cada campo tem um botão de copiar, e{" "}
          <strong>Redefinir</strong> volta os três para <C>0</C>. Limpar um campo faz o mesmo.
        </P>
        <P>
          Os cálculos usam o <C>parseUnits</C> do viem com 18 e 9 casas decimais (o que{" "}
          <C>parseEther</C> e <C>parseGwei</C> fazem) e <C>formatEther</C> e <C>formatGwei</C>,
          que trabalham com inteiros <C>bigint</C> de wei. A entrada é verificada antes, então o
          viem nunca precisa arredondar. Os resultados são exatos em qualquer tamanho e nunca
          acumulam ruído de ponto flutuante. Tudo roda no seu navegador, sem requisição de rede.
        </P>
      </Section>

      <Section title="Denominações do Ethereum">
        <P>
          O wei é a menor unidade do ether e a única que o protocolo conhece: saldos, valores e
          taxas são armazenados como números inteiros de wei. Gwei e ether são unidades de
          exibição, definidas no{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          como potências de dez:
        </P>
        <Table
          head={["Unidade", "Em wei", "Em ETH", "Uso típico"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Valores brutos em transações, contratos e respostas RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Preços de gas e taxas"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Saldos e valores mostrados às pessoas"],
          ]}
        />
        <P>
          Também existem nomes mais antigos, como szabo (10^12 wei) e finney (10^15 wei), mas eles
          são pouco usados hoje e a ferramenta oferece apenas as três unidades acima.
        </P>
        <SubSection title="Conversões comuns">
          <P>Digite qualquer valor de uma coluna e a ferramenta preenche as outras duas:</P>
          <Table head={["ETH", "Gwei", "Wei", "O que é"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="O que os campos aceitam">
        <List>
          <Item>
            <strong>Números decimais simples e não negativos.</strong> Os campos ETH e Gwei aceitam
            dígitos e no máximo um ponto, incluindo entradas parciais como <C>1.</C> ou <C>.5</C>{" "}
            enquanto você digita. O campo Wei aceita apenas dígitos, porque não existe nada menor
            que um wei.
          </Item>
          <Item>
            <strong>Entrada inválida mostra um erro.</strong> Notação científica (<C>1e18</C>),
            separadores de milhar ou vírgula decimal (<C>1,5</C>), um sinal de menos (<C>-0.5</C>)
            ou um espaço no início mantêm o seu texto no campo, marcam-no como inválido e mostram{" "}
            <C>Digite um número decimal não negativo usando apenas dígitos e no máximo um ponto.</C>{" "}
            abaixo dele. Os outros dois campos ficam vazios até o valor voltar a ser válido. No
            campo Wei, um ponto, um sinal ou hex <C>0x</C> mostra{" "}
            <C>Wei deve ser um número inteiro não negativo formado apenas por dígitos.</C> Para
            converter um valor hex de uma resposta RPC, transforme-o em decimal antes com o{" "}
            <ToolLink id="number-base" locale="pt-BR">conversor de base numérica</ToolLink>.
          </Item>
          <Item>
            <strong>Decimais demais são um erro, não são arredondados.</strong> O ETH tem 18 casas
            decimais e o gwei tem 9, e não existe nada menor que um wei. Digite{" "}
            <C>0.0000000000000000015</C> ETH (19 casas) e a ferramenta mostra{" "}
            <C>Casas decimais demais: ETH aceita no máximo 18. Valores menores não podem ser expressos em wei.</C>{" "}
            em vez de um resultado; <C>0.0000000005</C> gwei mostra a mesma mensagem para Gwei com
            um máximo de 9. O <C>parseEther</C> e o <C>parseGwei</C> do viem arredondariam esses
            valores silenciosamente para 2 wei e 1 wei. Zeros à direita não contam:{" "}
            <C>1.0000000000</C> gwei é <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Sem limite superior.</strong> O maior <C>uint256</C>, 2^256 - 1 wei, é
            convertido em{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            sem perder nenhum dígito.
          </Item>
        </List>
      </Section>

      <Section title="Por que cálculos em wei precisam de inteiros, não de floats">
        <P>
          Um <C>number</C> do JavaScript é um float de 64 bits. Ele só guarda inteiros com
          exatidão até 2^53 - 1 (<C>9007199254740991</C>), que é cerca de 0,009 ETH em wei. Acima
          disso, dígitos se perdem: <C>Number(&quot;1000000000000000001&quot;)</C> é{" "}
          <C>1000000000000000000</C>. Frações decimais também não são exatas, então multiplicar
          primeiro e converter depois gera valores errados em wei:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Mantenha os valores como strings para entrada e exibição, e como <C>bigint</C> (ou{" "}
          <C>uint256</C> no Solidity) para todo o resto. É essa a abordagem do conversor, então a
          saída dele é segura para colar em uma transação ou em um teste.
        </P>
      </Section>

      <Section title="Converta unidades no código">
        <P>
          Com o <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, as mesmas
          conversões que a ferramenta faz:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          O Solidity tem{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            sufixos de unidade de ether
          </Ext>{" "}
          para literais numéricos: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> e{" "}
          <C>1 wei == 1</C>. Os sufixos <C>finney</C> e <C>szabo</C> foram removidos no Solidity
          0.7.0. Com o Foundry, <C>cast to-wei 0.01 ether</C> e{" "}
          <C>cast from-wei 21000000000000</C> fazem as mesmas conversões na linha de comando.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Tokens ERC-20 têm as próprias casas decimais, muitas vezes diferentes de 18 (o USDC usa
            6). Para eles, use o{" "}
            <ToolLink id="token-decimals-converter" locale="pt-BR">conversor de decimais de token</ToolLink>.
          </Item>
          <Item>
            Para transformar um preço de gas em gwei em uma taxa em ETH e USD, use o{" "}
            <ToolLink id="gas-estimator" locale="pt-BR">estimador de preço de gas</ToolLink>.
          </Item>
          <Item>
            Para ler um <C>value</C> ou <C>gasPrice</C> em hex de uma transação bruta, use o{" "}
            <ToolLink id="transaction-decoder" locale="pt-BR">decodificador de transações</ToolLink>{" "}
            ou o <ToolLink id="number-base" locale="pt-BR">conversor de base numérica</ToolLink>.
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
      question: "Quantos wei há em um ETH?",
      answer:
        "Um ETH são 10^18 wei, ou seja, 1.000.000.000.000.000.000 wei. O wei é a menor unidade do ether, e todos os valores na chain são armazenados como números inteiros de wei.",
    },
    {
      question: "Quantos gwei há em um ETH?",
      answer:
        "Um ETH são 10^9 gwei, ou 1.000.000.000 gwei, e um gwei são 10^9 wei. O gwei é a unidade em que os preços de gas costumam ser cotados.",
    },
    {
      question: "O que acontece se eu digitar mais casas decimais do que a unidade permite?",
      answer:
        "O conversor mostra um erro em vez de arredondar, porque não existe nada menor que um wei. O ETH permite no máximo 18 casas decimais e o gwei no máximo 9, então 0.0000000000000000015 ETH ou 0.0000000005 gwei são rejeitados. O parseEther e o parseGwei do viem os arredondariam para 2 wei e 1 wei.",
    },
    {
      question: "Posso usar este conversor para tokens ERC-20?",
      answer:
        "Só para tokens com 18 casas decimais, como DAI ou WETH. Tokens como USDC (6 casas decimais) ou WBTC (8 casas decimais) precisam de um conversor que permita definir as casas decimais, como o conversor de decimais de token.",
    },
  ],
};
