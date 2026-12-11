import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "Codificador e decodificador ABI",
  features: [
    "Codifica valores em hex ABI, os mesmos bytes do abi.encode do Solidity",
    "Decodifica hex ABI de volta para valores, exibidos como JSON",
    "Tipos estáticos e dinâmicos: address, bool, intN, uintN, bytesN, bytes, string",
    "Arrays, arrays de tamanho fixo e tuplas, aninhados em qualquer combinação",
    "Valores como um único array JSON, com inteiros de qualquer tamanho lidos com exatidão",
    "Nomes de parâmetros opcionais na lista de tipos",
    "A entrada da decodificação é aparada e o prefixo 0x ausente é adicionado",
    "Mensagens de erro para endereços inválidos, números fora do intervalo e tamanhos errados",
  ],
  body: (
    <>
      <Section title="Codifique e decodifique parâmetros ABI">
        <P>A página tem dois painéis independentes:</P>
        <List>
          <Item>
            <strong>Codificar parâmetros ABI</strong>: digite os tipos Solidity em{" "}
            <strong>Tipos (separados por vírgula)</strong> e os valores em{" "}
            <strong>Valores (formato de array JSON)</strong> e clique em{" "}
            <strong>Codificar</strong>. O resultado aparece em <strong>Dados codificados</strong>{" "}
            com um botão de copiar.
          </Item>
          <Item>
            <strong>Decodificar parâmetros ABI</strong>: digite os tipos e cole o hex em{" "}
            <strong>Dados codificados (hex)</strong> e clique em <strong>Decodificar</strong>. Os
            valores aparecem em <strong>Valores decodificados</strong> como JSON.
          </Item>
        </List>
        <P>
          Cada painel tem seu próprio <strong>Redefinir</strong>. A codificação e a decodificação
          rodam no seu navegador com as funções{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> e{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> do
          viem; nenhuma requisição de rede é feita. A saída é a codificação padrão apenas dos
          parâmetros, o que o <C>abi.encode</C> do Solidity retorna. Ela não tem seletor de função
          na frente e não é a codificação compactada do <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Como escrever tipos e valores">
        <P>
          Os tipos são escritos como no Solidity e separados por vírgulas. Espaços e nomes de
          parâmetros são permitidos (<C>address to, uint256 amount</C> codifica o mesmo que{" "}
          <C>address,uint256</C>). Tuplas vão entre parênteses, como <C>(address,uint256)</C>, e
          arrays usam colchetes: <C>uint256[]</C>, <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          Os valores formam um único array JSON com um item por tipo, na mesma ordem dos tipos:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          para <C>address,uint256</C>. Sem os colchetes externos, a ferramenta mostra{" "}
          <C>Os valores devem ser um array JSON com um item por tipo, por exemplo [&quot;0x...&quot;, 1].</C>{" "}
          Strings precisam de aspas duplas; aspas simples não são JSON válido. Um valor de array
          ou de tupla é ele próprio um array JSON dentro do externo, então um único{" "}
          <C>uint256[]</C> é escrito <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Como escrever cada valor"
          head={["Tipo", "Valor", "Observações"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Com checksum ou todo em minúsculas. Um endereço com maiúsculas e minúsculas misturadas e checksum errado é rejeitado."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Um número JSON, exato em qualquer tamanho, ou uma string decimal ou hex 0x. Frações como 1.5 são rejeitadas."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true ou false, sem aspas"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Codificada como UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "String hex de qualquer tamanho"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "String hex de exatamente N bytes"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Um array JSON; arrays de tamanho fixo precisam de exatamente k itens"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Um array JSON com os componentes, em ordem"],
          ]}
        />
        <SubSection title="Inteiros grandes são lidos com exatidão">
          <P>
            Um <C>JSON.parse</C> simples transforma todo número em um double do JavaScript, que só
            é exato até 2^53, então <C>123456789012345678901</C> viraria silenciosamente{" "}
            <C>123456789012345683968</C>. A ferramenta lê os literais numéricos por conta própria e
            mantém todos os dígitos: <C>[123456789012345678901]</C> para um <C>uint256</C>{" "}
            codifica exatamente esse valor, o mesmo que o valor entre aspas{" "}
            <C>[&quot;123456789012345678901&quot;]</C>. Números inteiros em forma exponencial
            também funcionam (<C>1e18</C> é 10^18). Um número com parte fracionária é rejeitado em
            vez de arredondado: <C>[1.5]</C> mostra{" "}
            <C>1.5 não é um número inteiro que caiba em um tipo inteiro da ABI.</C> Para valores em
            wei e quantidades de tokens, o{" "}
            <ToolLink id="eth-unit-converter" locale="pt-BR">conversor de unidades ETH</ToolLink>{" "}
            fornece o inteiro para colar.
          </P>
        </SubSection>
      </Section>

      <Section title="Como a codificação é organizada">
        <P>
          A{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            especificação da ABI do Solidity
          </Ext>{" "}
          codifica cada valor em palavras de 32 bytes. Tipos estáticos (<C>address</C>,{" "}
          <C>uintN</C>, <C>bool</C>, <C>bytesN</C>, e tuplas ou arrays fixos deles) ficam no
          próprio lugar: números e endereços preenchidos à esquerda, <C>bytesN</C> à direita.
          Tipos <C>address,uint256</C> com os valores{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Dados codificados, divididos em palavras">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Tipos dinâmicos (<C>string</C>, <C>bytes</C>, <C>T[]</C>) colocam no cabeçalho um
          offset que aponta para a cauda, onde ficam o tamanho e o conteúdo. Tipos{" "}
          <C>string,uint256</C> com os valores <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Dados codificados, divididos em palavras">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Inteiros com sinal usam complemento de dois, então <C>int256</C> <C>-1</C> são 32 bytes
          de <C>ff</C>. Um valor negativo para um tipo <C>uint</C> é um erro.
        </P>
      </Section>

      <Section title="Monte o calldata de uma chamada de função">
        <P>
          Calldata é o seletor de função de 4 bytes seguido dos argumentos codificados, que é o que{" "}
          <C>abi.encodeWithSelector</C> e <C>abi.encodeWithSignature</C> retornam. Obtenha o
          seletor na{" "}
          <ToolLink id="function-selector" locale="pt-BR">calculadora de seletor de função</ToolLink>{" "}
          (<C>0xa9059cbb</C> para <C>transfer(address,uint256)</C>) e anexe os Dados codificados
          do exemplo acima sem o <C>0x</C>:
        </P>
        <Pre label="calldata de transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Decodificação: o que colar">
        <P>
          Valores uint e int voltam como strings decimais, endereços com o checksum EIP-55, e
          tuplas e arrays como arrays JSON aninhados. Decodificar o primeiro exemplo resulta em{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Remova o seletor.</strong> Colar o calldata com os 4 primeiros bytes faz cada
            palavra ser decodificada deslocada em 4 bytes, sem nenhum erro: o endereço acima volta
            como <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Apague antes os 8 dígitos hex
            depois do <C>0x</C>. O mesmo vale para dados de revert: depois de remover{" "}
            <C>0x08c379a0</C>, o payload de <C>Error(string)</C> decodifica com o tipo{" "}
            <C>string</C> para a mensagem.
          </Item>
          <Item>
            <strong>Cole o hex do jeito que você tem.</strong> Espaços e quebras de linha ao redor
            são removidos e um <C>0x</C> ausente é adicionado, então <C>000000...0000</C>{" "}
            decodifica igual a <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Forneça dados suficientes.</strong> Bytes de menos para os tipos falham com,
            para <C>uint256</C> e <C>0x1234</C>,{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Decodificar não prova os tipos.</strong> Quaisquer 64 bytes decodificam como{" "}
            <C>address,uint256</C>. Verifique se os valores fazem sentido ou confirme a assinatura
            com o{" "}
            <ToolLink id="method-id-finder" locale="pt-BR">localizador de method ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Erros de codificação">
        <Table
          caption="Erros comuns de codificação e suas causas"
          head={["Tipos", "Valores", "Mensagem (primeira linha)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          A primeira linha é uma quantidade de valores diferente da quantidade de tipos,
          geralmente um valor faltando. JSON inválido, como aspas simples ou um <C>0x10</C> sem
          aspas, indica o caractere em que a leitura parou: <C>[0x10]</C> resulta em{" "}
          <C>Os valores não são JSON válido (problema no caractere 3). Strings e endereços precisam
          de aspas duplas.</C> Um erro de checksum em um endereço confiável geralmente significa
          que ele foi redigitado; a{" "}
          <ToolLink id="address-checksum" locale="pt-BR">ferramenta de checksum de endereço</ToolLink>{" "}
          fornece a forma correta.
        </P>
      </Section>

      <Section title="O mesmo em código">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          No ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> e{" "}
          <C>.decode(types, data)</C> fazem o mesmo com um array de strings de tipo. No Solidity,{" "}
          <C>abi.encode(to, amount)</C> e <C>abi.decode(data, (address, uint256))</C>. Para gerar
          o hash dos bytes codificados, como em <C>keccak256(abi.encode(...))</C>, cole-os na{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">ferramenta Keccak-256</ToolLink> no modo Hex.
          Há mais ferramentas em{" "}
          <PageLink href="/?category=web3" locale="pt-BR">ferramentas para desenvolvedores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como insiro valores no codificador ABI?",
      answer:
        "Digite um único array JSON com um valor por tipo, na ordem dos tipos: para address,uint256, insira [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Strings e endereços precisam de aspas duplas, e valores de array e de tupla são arrays JSON aninhados. Inteiros podem ficar sem aspas em qualquer tamanho.",
    },
    {
      question: "Isto é abi.encode ou abi.encodePacked?",
      answer:
        "abi.encode. Cada valor ocupa pelo menos uma palavra de 32 bytes e os tipos dinâmicos carregam offsets e tamanhos. O abi.encodePacked concatena os valores sem preenchimento e não é suportado por esta ferramenta.",
    },
    {
      question: "Por que decodificar calldata dá valores estranhos?",
      answer:
        "O calldata ainda começa com o seletor de função de 4 bytes. O decodificador então lê cada palavra deslocada em 4 bytes, o que gera valores como um endereço com bytes zero à esquerda, sem relatar nenhum erro. Remova os 8 primeiros dígitos hex depois do 0x e decodifique de novo.",
    },
    {
      question: "Inteiros grandes são codificados com exatidão?",
      answer:
        "Sim. A ferramenta lê os literais numéricos por conta própria em vez de usar JSON.parse, então um 123456789012345678901 sem aspas continua exato em vez de virar o double 123456789012345683968. Strings decimais ou hex 0x entre aspas também funcionam. Números com parte fracionária são rejeitados em vez de arredondados.",
    },
    {
      question: "Como monto o calldata de uma chamada de contrato?",
      answer:
        "Codifique os argumentos aqui e depois coloque o seletor de 4 bytes da função na frente do hex codificado. Para transfer(address,uint256), o seletor é 0xa9059cbb, que você pode calcular com a calculadora de seletor de função.",
    },
  ],
};
