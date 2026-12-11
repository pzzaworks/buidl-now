import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Calculadora de storage slot do Solidity",
  features: [
    "Storage slot do valor de um mapping: keccak256(h(k) . p)",
    "Chaves de mapping: address, uintN, intN, bytes1 a bytes32, bool, string e bytes",
    "Mappings aninhados com qualquer número de chaves, mostrando o slot após cada chave",
    "Elementos de arrays dinâmicos, com empacotamento para elementos de 32 bytes ou menos",
    "Elementos de array que ocupam vários slots (64 ou 96 bytes)",
    "Slot base como número decimal ou um resultado 0x anterior",
  ],
  body: (
    <>
      <Section title="Calcule o storage slot de um mapping">
        <P>
          No modo <strong>Mapping</strong>, informe o número do slot do próprio mapping, escolha
          o tipo da chave, digite a chave e clique em <strong>Calcular</strong>. O resultado é o
          slot de 32 bytes que guarda o valor. Para mappings aninhados, clique em{" "}
          <strong>Adicionar chave aninhada</strong> uma vez para cada nível extra; a ferramenta
          mostra o slot após cada chave e, por último, o slot final. No modo{" "}
          <strong>Array dinâmico</strong>, informe o slot do array, o índice do elemento e o
          tamanho do elemento em bytes para obter o slot do elemento e o seu deslocamento em
          bytes dentro desse slot.
        </P>
        <P>
          O cálculo roda no seu navegador, sem nenhuma chamada de rede, e a ferramenta não envia
          nem armazena o que você digita. Ela também não lê a blockchain: para ver o valor no
          slot, use <C>eth_getStorageAt</C> como mostrado abaixo.
        </P>
      </Section>

      <Section title="Como o Solidity organiza o armazenamento">
        <P>
          O armazenamento de um contrato é um mapa de números de slot de 32 bytes para palavras
          de 32 bytes. As variáveis de estado recebem slots na ordem de declaração, a partir do
          0 (contratos herdados primeiro). As regras da{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            documentação de layout de armazenamento do Solidity
          </Ext>
          :
        </P>
        <List>
          <Item>
            O primeiro item de um slot é armazenado alinhado à ordem mais baixa (na ponta
            direita).
          </Item>
          <Item>Tipos de valor usam apenas os bytes de que precisam.</Item>
          <Item>Se um valor não cabe no que resta de um slot, ele vai para o slot seguinte.</Item>
          <Item>
            Structs e dados de arrays sempre começam um novo slot, e o item depois deles também.
          </Item>
          <Item>
            Mappings e arrays dinâmicos ocupam um slot na sua posição, mas o conteúdo fica em
            slots com hash calculados a partir dele.
          </Item>
        </List>
        <SubSection title="Como encontrar o slot base de uma variável">
          <P>
            Não conte à mão se puder evitar. Com o Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> imprime cada variável com o seu slot,
            deslocamento em bytes e tipo. Com o solc, peça <C>storageLayout</C> no{" "}
            <C>outputSelection</C> do JSON padrão. Os dois leem a mesma saída do compilador, que
            também cobre as variáveis herdadas.
          </P>
        </SubSection>
        <SubSection title="Empacotamento de valores pequenos">
          <P>
            O WETH9 declara <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C> e
            depois <C>mapping balanceOf</C> e <C>mapping allowance</C>. Cada string ocupa um slot
            inteiro, então <C>decimals</C> fica sozinho no slot 2 (a palavra termina em{" "}
            <C>0x12</C>, que é 18), e <C>balanceOf</C> é o slot 3. Duas variáveis{" "}
            <C>uint128</C> declaradas lado a lado compartilhariam um slot, com a primeira nos 16
            bytes mais baixos.
          </P>
        </SubSection>
      </Section>

      <Section title="Fórmula do slot de um mapping">
        <P>
          Para um mapping no slot <C>p</C>, a documentação dá o valor da chave <C>k</C> em:
        </P>
        <Pre label="Documentação do Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Aqui <C>.</C> é concatenação e <C>p</C> é escrito em 32 bytes. Para tipos de valor,{" "}
          <C>h</C> preenche a chave até 32 bytes do jeito que ela é guardada na memória:
          endereços e inteiros sem sinal preenchidos com zeros à esquerda, inteiros negativos com
          extensão de sinal, <C>bytesN</C> preenchidos à direita, <C>bool</C> como 0 ou 1. Em
          Solidity, isso é <C>keccak256(abi.encode(key, slot))</C>. Não use{" "}
          <C>abi.encodePacked</C> para chaves de tipo de valor: ele não faz o preenchimento, então
          gera o hash de bytes diferentes.
        </P>
        <SubSection title="Chaves address e uint">
          <P>
            Para <C>mapping(address =&gt; uint256) balances</C> no slot 0 e a chave{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, o slot é{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. A mesma
            chave no <C>balanceOf</C> do WETH9 (slot 3) fica em{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Uma chave{" "}
            <C>uint</C> pode ser digitada em decimal ou hex; <C>0x01</C> e <C>1</C> dão o mesmo
            slot.
          </P>
        </SubSection>
        <SubSection title="Chaves string e bytes (sem preenchimento)">
          <P>
            Para chaves <C>string</C> e <C>bytes</C>, <C>h(k)</C> são os dados brutos, sem
            preenchimento e sem tamanho, então a entrada do hash são os bytes da chave seguidos
            do slot de 32 bytes. Para <C>mapping(string =&gt; uint256)</C> no slot 1, a chave{" "}
            <C>alice</C> fica em{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Escolha o
            tipo de chave <C>string</C> e digite o texto como está; escolha <C>bytes</C> para
            dados hex 0x.
          </P>
        </SubSection>
      </Section>

      <Section title="Mappings aninhados">
        <P>
          Um mapping aninhado aplica a fórmula uma vez por chave, da mais externa para dentro: o
          slot encontrado para a primeira chave vira o <C>p</C> da segunda. O exemplo da
          documentação declara <C>uint x</C> no slot 0 e{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> no slot 1, onde{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Defina o slot como 1, a
          primeira chave como <C>uint</C> 4, adicione uma chave aninhada <C>uint</C> 9, e a
          ferramenta mostra:
        </P>
        <Table
          head={["Etapa", "Slot"]}
          rows={[
            [<>Após a chave 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Após a chave 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          A ferramenta retorna o primeiro slot do struct. A partir dele, os membros do struct
          seguem as regras de empacotamento: <C>a</C> e <C>b</C> compartilham o primeiro slot,
          então <C>c</C> fica um slot depois. Some você mesmo o deslocamento de slot do membro.
          Um <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> funciona do mesmo jeito com duas chaves
          address: primeiro o owner, depois o spender.
        </P>
      </Section>

      <Section title="Arrays dinâmicos, bytes e strings">
        <P>
          Um array dinâmico no slot <C>p</C> guarda o seu tamanho em <C>p</C>. Os dados começam
          em <C>keccak256(p)</C> e são organizados como um array estático: um elemento depois do
          outro, compartilhando slots quando os elementos têm 16 bytes ou menos. Para{" "}
          <C>uint256[]</C> no slot 2, os dados começam em{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> e o elemento
          5 fica em <C>...5ad3</C> (início + 5).
        </P>
        <Table
          head={["Tamanho do elemento", "Por slot", "Exemplo: índice 40 em um array no slot 2"]}
          rows={[
            ["32 bytes (uint256, bytes32)", "1", "início + 40, deslocamento 0"],
            ["20 bytes (address)", "1", "início + 40, deslocamento 0"],
            ["16 bytes (uint128)", "2", "início + 20, deslocamento 0"],
            ["1 byte (uint8, bool)", "32", "início + 1, deslocamento 8"],
            ["64 bytes (struct de 2 slots)", "1 elemento a cada 2 slots", "início + 80, deslocamento 0"],
          ]}
        />
        <P>
          O deslocamento é contado em bytes a partir da ponta direita (de ordem mais baixa) do
          slot, então um <C>uint8</C> no deslocamento 8 é o nono byte a partir da direita.
          Escolha o tamanho do elemento na ferramenta; para structs, use 64 ou 96 quando o struct
          ocupa dois ou três slots inteiros.
        </P>
        <P>
          Variáveis de estado <C>bytes</C> e <C>string</C> são explicadas aqui, mas a ferramenta
          não as calcula. Até 31 bytes, os dados ficam alinhados à esquerda no próprio slot da
          variável e o byte mais baixo guarda <C>length * 2</C>. O slot 0 do WETH9 guarda{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: o texto{" "}
          <C>Wrapped Ether</C> e <C>0x1a</C> (13 * 2). A partir de 32 bytes, o slot guarda{" "}
          <C>length * 2 + 1</C> e os dados começam em <C>keccak256(p)</C>, então o bit mais baixo
          diferencia o formato curto do longo.
        </P>
      </Section>

      <Section title="Leia o valor com eth_getStorageAt">
        <P>
          Com o slot em mãos, qualquer nó retorna a palavra bruta de 32 bytes. Com viem (o
          trecho que a ferramenta gera):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          O Foundry tem os mesmos passos na linha de comando: <C>cast index</C> calcula o slot
          de um mapping e <C>cast storage</C> o lê. Em testes, <C>vm.store(target, slot, value)</C>{" "}
          grava um slot diretamente, por exemplo para dar um saldo de token a uma conta; você
          pode{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="pt-BR">
            gerar cheatcodes vm.store
          </ToolLink>
          .
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Para conferir uma etapa do hash à mão, use a ferramenta de{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">hash Keccak-256</ToolLink> nos bytes da chave
          seguidos do slot de 32 bytes.
        </P>
      </Section>

      <Section title="Contratos atualizáveis: slots fixos e com namespace">
        <P>
          Um proxy e a sua implementação compartilham um único espaço de armazenamento, então os
          proxies guardam os próprios dados em slots com hash, longe do slot 0. A{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> coloca o endereço da
          implementação em{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, que é{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Você pode{" "}
          <ToolLink id="proxy-implementation-checker" locale="pt-BR">
            ler os slots de proxy EIP-1967
          </ToolLink>{" "}
          de um proxy implantado e{" "}
          <ToolLink id="delegatecall-analyzer" locale="pt-BR">
            verificar a compatibilidade do layout de armazenamento
          </ToolLink>{" "}
          antes de um upgrade.
        </P>
        <P>
          Padrões mais recentes afastam grupos inteiros de variáveis do slot 0: o armazenamento
          com namespace da ERC-7201 (<C>cast index-erc7201 &lt;id&gt;</C> calcula o seu slot
          base) e o especificador <C>layout at</C> do Solidity, como em{" "}
          <C>contract C is A, B layout at 42</C>, que desloca os slots das variáveis de estado de
          um contrato. Esta ferramenta não calcula slots ERC-7201; quando você tiver um slot
          base, pode informá-lo aqui em hex e calcular a partir dele os slots de mappings e
          arrays. Para mais ferramentas, veja as{" "}
          <PageLink href="/?category=web3" locale="pt-BR">
            ferramentas para desenvolvedores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como calculo o storage slot de um mapping em Solidity?",
      answer:
        "Pegue o slot p do próprio mapping e a chave k, preencha a chave até 32 bytes (a menos que seja uma chave string ou bytes) e calcule o hash: keccak256(abi.encode(k, p)). Para mapping(address => uint256) no slot 0 e a chave 0xd8dA...6045, isso dá 0xfca351f4...4a33. A calculadora acima faz isso para todos os tipos de chave.",
    },
    {
      question: "Como os mappings aninhados são armazenados?",
      answer:
        "Cada nível aplica a fórmula do mapping ao slot do nível acima, começando pela chave mais externa: data[a][b] fica em keccak256(b . keccak256(a . p)). Adicione uma chave aninhada por nível na ferramenta e ela mostra o slot após cada chave.",
    },
    {
      question: "Onde ficam armazenados os elementos de um array dinâmico?",
      answer:
        "O slot p do array guarda o seu tamanho, e os elementos começam em keccak256(p). O elemento i de um uint256[] fica em keccak256(p) + i; elementos menores compartilham slots, então 32 valores uint8 cabem em um slot. O modo Array dinâmico retorna o slot e o deslocamento em bytes.",
    },
    {
      question: "Como descubro qual slot uma variável de estado usa?",
      answer:
        "Pergunte ao compilador: forge inspect MyContract storageLayout, ou a saída storageLayout do JSON padrão do solc, lista cada variável com o seu slot e deslocamento. Contar à mão funciona em contratos simples, mas é fácil errar com herança e empacotamento.",
    },
    {
      question: "Como leio o valor de um mapping com eth_getStorageAt?",
      answer:
        "Calcule o slot e depois chame eth_getStorageAt com o endereço do contrato, o slot e uma tag de bloco, ou use o getStorageAt do viem ou o cast storage. O resultado é a palavra bruta de 32 bytes, então valores empacotados precisam ser recortados pelo deslocamento e pelo tamanho.",
    },
    {
      question: "Por que o storage slot que calculei está errado?",
      answer:
        "As causas mais comuns são um slot base errado (herança ou empacotamento), abi.encodePacked no lugar de abi.encode para uma chave de tipo de valor, o tipo de chave errado ou ler a implementação de um proxy em vez do próprio proxy. Confira também se você somou o deslocamento do membro do struct quando o valor está dentro de um struct.",
    },
  ],
};
