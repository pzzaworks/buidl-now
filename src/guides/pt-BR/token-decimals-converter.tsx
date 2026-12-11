import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Conversor de decimais de token: quantidades legíveis para unidades brutas",
  features: [
    "Converta quantidades de token legíveis por humanos em unidades inteiras brutas",
    "Converta unidades brutas de volta para uma quantidade legível por humanos",
    "Qualquer valor de decimais de 0 a 77",
    "Conversão exata com bigint usando parseUnits e formatUnits do viem, sem ponto flutuante",
    "Erros claros para entradas inválidas e para mais casas decimais do que o token tem",
    "Botões de copiar nos dois resultados",
  ],
  body: (
    <>
      <Section title="Converta quantidades de token em unidades brutas e vice-versa">
        <P>
          Defina <strong>Casas decimais</strong> com o valor de <C>decimals()</C> do token (18 por
          padrão) e use uma das duas direções:
        </P>
        <List ordered>
          <Item>
            <strong>Legível por humanos → Bruto</strong>: digite a quantidade em{" "}
            <strong>Quantidade (legível por humanos)</strong> e clique em{" "}
            <strong>Converter para bruto</strong>. O resultado aparece em{" "}
            <strong>Quantidade bruta (tipo Wei)</strong>.
          </Item>
          <Item>
            <strong>Bruto → Legível por humanos</strong>: clique em{" "}
            <strong>Converter para legível por humanos</strong>. Ele lê o campo{" "}
            <strong>Quantidade bruta (tipo Wei)</strong>, que você também pode editar ou colar
            diretamente, por exemplo com um resultado de <C>balanceOf</C>, e escreve o resultado
            em <strong>Quantidade legível por humanos</strong>.
          </Item>
        </List>
        <P>
          Os resultados não se atualizam sozinhos quando você muda os decimais; clique no botão de
          novo. <strong>Redefinir</strong> esvazia as quantidades e volta os decimais para 18. A
          conversão usa <C>parseUnits</C> e <C>formatUnits</C> do viem sobre valores{" "}
          <C>bigint</C>, então é exata para números de qualquer tamanho. Uma entrada inválida
          mostra uma mensagem de erro abaixo do botão em vez de um resultado. Tudo roda no seu
          navegador, sem nenhuma requisição de rede.
        </P>
      </Section>

      <Section title="O que são os decimais de um token">
        <P>
          Contratos ERC-20 armazenam todo saldo e todo valor de transferência como um inteiro sem
          sinal. A função opcional <C>decimals()</C> do{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> diz a carteiras e apps
          onde colocar a vírgula decimal ao exibir esse inteiro. O padrão a marca como opcional e
          voltada à usabilidade; <C>balanceOf</C>, <C>transfer</C> e <C>approve</C> sempre
          recebem e retornam o inteiro bruto.
        </P>
        <Pre label="Fórmula">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Decimais de tokens comuns">
          <P>
            Estes são os decimais dos principais contratos na Ethereum mainnet, com uma conversão
            que a ferramenta gera para cada um:
          </P>
          <Table
            head={["Token", "Decimais", "Quantidade legível", "Quantidade bruta"]}
            rows={tokenRows}
          />
          <P>
            No sentido inverso, o valor bruto <C>1234567</C> com 6 decimais é <C>1.234567</C>, e o
            valor bruto <C>1</C> com 18 decimais é <C>0.000000000000000001</C>. Versões de um token
            em outras chains, por bridge ou novo deploy, podem usar decimais diferentes dos do
            original, então leia <C>decimals()</C> do contrato exato com que você está
            trabalhando.
          </P>
        </SubSection>
      </Section>

      <Section title="Como o conversor trata casos extremos">
        <List>
          <Item>
            <strong>Apenas números decimais simples e não negativos.</strong> Use dígitos e no
            máximo um ponto; formas parciais como <C>1.</C> e <C>.5</C> são aceitas. Qualquer
            outra coisa, como <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> ou <C>-0.5</C>, mostra o erro{" "}
            <C>Digite um número decimal não negativo usando apenas dígitos e no máximo um ponto, por exemplo 1.5.</C>{" "}
            e deixa o resultado vazio. O campo bruto aceita apenas dígitos, então <C>1.5</C>,{" "}
            <C>-1</C> ou <C>0x10</C> ali mostram{" "}
            <C>Digite o valor bruto como um número inteiro não negativo usando apenas dígitos.</C>
          </Item>
          <Item>
            <strong>Casas decimais extras são um erro, nunca são cortadas em silêncio.</strong>{" "}
            <C>1.2345678</C> com 6 decimais mostra{" "}
            <C>Casas decimais demais: este token tem 6 decimais. Remova os dígitos extras; o conversor não arredonda.</C>{" "}
            em vez de um resultado, e o mesmo acontece com <C>1.9</C> com 0 decimais. O{" "}
            <C>parseUnits</C> do viem arredondaria a mesma entrada para <C>1234568</C>; o
            conversor faz você escolher os dígitos. Zeros à direita não contam: <C>1.50000000</C>{" "}
            com 6 decimais é <C>1500000</C>.
          </Item>
          <Item>
            <strong>Os zeros são removidos.</strong> A conversão para a forma legível descarta
            zeros à direita na parte fracionária e zeros à esquerda no valor bruto: o valor bruto{" "}
            <C>1000000</C> com 6 decimais é <C>1</C>, e o valor bruto <C>000123</C> com 2 decimais
            é <C>1.23</C>.
          </Item>
          <Item>
            <strong>Os decimais são números inteiros de 0 a 77.</strong> Qualquer outro valor,
            incluindo uma fração como <C>6.5</C>, mostra <C>Casas decimais inválidas (0-77)</C>. O
            limite de 77 vem do <C>uint256</C>: o seu máximo, 2^256 - 1, tem 78 dígitos (cerca de
            1,16 × 10^77), então com 77 decimais um token poderia guardar no máximo cerca de 1,16
            tokens inteiros.
          </Item>
        </List>
      </Section>

      <Section title="Erros comuns com decimais">
        <List>
          <Item>
            <strong>Presumir 18.</strong> Enviar <C>parseEther(&quot;100&quot;)</C> para uma
            transferência de USDC pede 100 × 10^12 USDC. Use sempre os decimais do próprio token.
          </Item>
          <Item>
            <strong>Comparar quantidades brutas de tokens diferentes.</strong> O valor bruto{" "}
            <C>1000000</C> é 1 USDC, mas só 0.000000000001 WETH. Leve os dois para unidades
            legíveis, ou ajuste-os para os mesmos decimais, antes de compará-los ou dividi-los.
          </Item>
          <Item>
            <strong>Ponto flutuante.</strong> <C>amount * 10 ** decimals</C> sobre um{" "}
            <C>number</C> do JavaScript perde precisão em tokens de 18 decimais. Mantenha as
            quantidades como strings e <C>bigint</C>, como esta ferramenta e o viem fazem.
          </Item>
          <Item>
            <strong>Dividir cedo demais no Solidity.</strong> A divisão inteira trunca, então
            multiplique antes de dividir quando ajustar uma quantidade entre decimais diferentes.
          </Item>
        </List>
      </Section>

      <Section title="Converta no código">
        <P>
          Com o <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, leia os
          decimais do contrato e passe-os para <C>parseUnits</C> e <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>No Solidity, ajuste com os decimais do token, multiplicando primeiro:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Para o próprio ETH, com wei e gwei lado a lado, use o{" "}
            <ToolLink id="eth-unit-converter" locale="pt-BR">
              conversor de unidades ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Para colocar uma quantidade bruta em calldata, por exemplo para{" "}
            <C>transfer(address,uint256)</C>, use o{" "}
            <ToolLink id="abi-encoder" locale="pt-BR">
              codificador ABI
            </ToolLink>
            ; para lê-la de volta de uma transação, use o{" "}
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
      question: "O que são os decimais de um token ERC-20?",
      answer:
        "Os decimais dizem às carteiras onde colocar a vírgula decimal. Um token armazena quantidades como inteiros e, com 6 decimais, o valor bruto 1000000 é exibido como 1 token. A função decimals() só afeta a exibição; a matemática do contrato sempre usa o inteiro bruto.",
    },
    {
      question: "Quantos decimais têm USDC, WBTC e DAI?",
      answer:
        "Na Ethereum mainnet, USDC e USDT têm 6 decimais, WBTC tem 8, e DAI e WETH têm 18. Versões em outras chains podem ser diferentes, então leia decimals() do contrato que você usa.",
    },
    {
      question: "Como converto uma quantidade de token para o seu valor bruto?",
      answer:
        "Multiplique a quantidade por 10 elevado aos decimais do token. 100 USDC com 6 decimais são 100000000, e 1.5 DAI com 18 decimais são 1500000000000000000. O conversor acima faz isso de forma exata, sem erros de ponto flutuante.",
    },
    {
      question: "O que acontece se eu digitar mais casas decimais do que o token tem?",
      answer:
        "Este conversor mostra um erro em vez de um resultado, então 1.2345678 com 6 decimais é rejeitado em vez de ser cortado para 1234567 ou arredondado. O parseUnits do viem arredonda a mesma entrada para 1234568 sem avisar, então confira os dígitos antes de converter.",
    },
  ],
};
