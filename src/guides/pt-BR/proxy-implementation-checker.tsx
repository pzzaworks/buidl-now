import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Os valores dos slots vêm das constantes da própria ferramenta; o teste do guia
// (src/lib/__tests__/proxy-detection-guide.test.ts) os verifica contra a EIP-1967 e a EIP-1822.
const slotRows = [
  ["Implementação", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Lógica EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Verificador do endereço de implementação de proxy",
  features: [
    "Lê os slots de implementação, admin e beacon da EIP-1967 por qualquer RPC EVM",
    "Segue um beacon proxy até a sua implementação",
    "Detecta minimal proxies ERC-1167 pelo bytecode",
    "Recorre ao slot legado PROXIABLE da EIP-1822 e a uma função implementation()",
    "Mostra cada storage slot lido com o seu valor bruto",
    "Links de explorer para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Verifique a implementação de um proxy">
        <P>
          Cole o endereço do proxy, mantenha ou substitua a URL RPC e clique em{" "}
          <strong>Verificar proxy</strong>. O campo RPC começa com{" "}
          <C>https://eth.llamarpc.com</C>, um endpoint público da Ethereum mainnet que não precisa
          de chave. Para qualquer outra rede EVM, cole a URL RPC dessa rede. As leituras vão do
          seu navegador direto para essa URL, então o provedor de RPC vê o endereço que você
          verifica.
        </P>
        <P>O resultado mostra:</P>
        <List>
          <Item>o tipo de proxy que a ferramenta detectou e o chain ID informado pelo RPC;</Item>
          <Item>o endereço da implementação, além do admin e do beacon quando esses slots estão definidos;</Item>
          <Item>cada storage slot lido, com o valor bruto de 32 bytes;</Item>
          <Item>
            links de explorer para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e
            BNB Smart Chain, escolhidos pelo chain ID (outras redes não recebem links);
          </Item>
          <Item>um trecho de código viem que lê o slot de implementação deste proxy.</Item>
        </List>
        <P>
          Para outras ferramentas de contrato, como a{" "}
          <ToolLink id="contract-storage-slot" locale="pt-BR">
            calculadora de storage slot
          </ToolLink>
          , veja a categoria{" "}
          <PageLink href="/?category=web3" locale="pt-BR">
            ferramentas Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Os storage slots da EIP-1967">
        <P>
          Um proxy mantém o seu estado e encaminha cada chamada com <C>delegatecall</C> para um
          contrato de implementação. O endereço da implementação precisa ficar no storage do
          próprio proxy, em um slot que as variáveis da implementação nunca vão usar. A{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fixa esses slots,
          para que qualquer ferramenta consiga encontrá-los:
        </P>
        <Table
          caption="Storage slots de proxy da EIP-1967 e da EIP-1822"
          head={["Slot", "Derivação", "Valor"]}
          rows={slotRows}
        />
        <P>
          O <C>- 1</C> está lá para que o hash não tenha pré-imagem conhecida: com um{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C> simples, que termina em{" "}
          <C>...bbd</C> em vez de <C>...bbc</C>, uma chave de mapping construída de propósito
          poderia, em teoria, cair no slot. Cada slot guarda um endereço preenchido à esquerda até
          32 bytes, então o endereço são os últimos 20 bytes. O slot do beacon só deve ser usado
          quando o slot de implementação está vazio.
        </P>
        <P>
          A EIP-1967 também define os eventos que registram as mudanças:{" "}
          <C>Upgraded(address indexed implementation)</C>,{" "}
          <C>BeaconUpgraded(address indexed beacon)</C> e{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. O verificador lê só o
          estado atual; para o histórico de upgrades, consulte os logs <C>Upgraded</C> do proxy
          (tópico <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) com{" "}
          <C>eth_getLogs</C> ou em um block explorer.
        </P>
      </Section>

      <Section title="Padrões de proxy e como cada um é detectado">
        <P>O verificador executa estes passos em ordem e para na primeira correspondência:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: sem código, o endereço não é um contrato nesta rede. Um código que
            é exatamente o minimal proxy ERC-1167 devolve a implementação a partir do bytecode.
          </Item>
          <Item>Os slots de implementação e de admin da EIP-1967.</Item>
          <Item>
            O slot de beacon da EIP-1967 e, em seguida, uma chamada a <C>implementation()</C> no
            beacon.
          </Item>
          <Item>O slot <C>PROXIABLE</C> da EIP-1822.</Item>
          <Item>
            Uma chamada a <C>implementation()</C> no próprio contrato, para proxies personalizados
            que expõem essa função.
          </Item>
        </List>
        <P>
          Se nenhum desses passos encontrar um endereço, a ferramenta informa que o contrato não
          parece ser um proxy.
        </P>
        <SubSection title="Proxy transparente">
          <P>
            O <C>TransparentUpgradeableProxy</C> da OpenZeppelin guarda a implementação no slot da
            EIP-1967 e um admin no slot de admin. Só o admin pode fazer upgrade, e as chamadas
            vindas do admin não são encaminhadas para a implementação. No OpenZeppelin Contracts
            5.x, o proxy faz o deploy do seu próprio contrato <C>ProxyAdmin</C>, então o slot de
            admin guarda esse contrato, e o <C>owner()</C> dele é quem pode fazer upgrade.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, slot legado ERC-1822)">
          <P>
            Em proxies UUPS, a função de upgrade fica na implementação, não no proxy. O{" "}
            <C>UUPSUpgradeable</C> da OpenZeppelin guarda o endereço no slot de implementação da
            EIP-1967 e usa o <C>proxiableUUID()</C> da ERC-1822 apenas como verificação de
            compatibilidade durante os upgrades, então a ferramenta o encontra no passo 2. Proxies
            mais antigos, construídos sobre o rascunho original da{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (status: Stagnant),
            guardam o endereço em <C>keccak256(&quot;PROXIABLE&quot;)</C>, que o passo 4 lê.
          </P>
          <P>
            Para proxies EIP-1967, a ferramenta adiciona uma dica a partir do slot de admin:
            definido geralmente indica um proxy transparente, vazio é típico de UUPS. Isso é uma
            heurística, não uma prova; leia o código da implementação para confirmar como os
            upgrades são autorizados.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            Um <C>BeaconProxy</C> guarda o endereço de um contrato beacon e pede a ele a
            implementação a cada chamada. Um único upgrade do beacon move todos os proxies que
            apontam para ele. A ferramenta mostra o endereço do beacon e a implementação que a
            função <C>implementation()</C> dele retorna.
          </P>
        </SubSection>
        <SubSection title="Minimal proxies (clones ERC-1167): sem upgrade, a implementação está no bytecode">
          <P>
            Um clone <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> tem 45
            bytes de código com o endereço da implementação gravado dentro:
          </P>
          <Pre label="Código de runtime ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Os 20 bytes do meio (<C>bebebebe...</C> no padrão) são a implementação. Nada pode
            alterá-los, então um clone não aceita upgrade, e a ferramenta não lê nenhum storage
            para ele. Só essa forma exata de 45 bytes é reconhecida; a variante mais curta para
            endereços vanity descrita na ERC-1167 segue para as outras verificações.
          </P>
        </SubSection>
        <SubSection title="O que o verificador não detecta">
          <List>
            <Item>Diamonds (EIP-2535), que direcionam cada função para uma facet diferente.</Item>
            <Item>
              Proxies da Safe, que guardam o endereço do singleton no storage slot 0. Leia-o você
              mesmo com <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Proxies antigos da OpenZeppelin, anteriores à EIP-1967, que usam slots próprios.</Item>
            <Item>Histórico de upgrades e verificação do código-fonte da implementação.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Leia o slot você mesmo">
        <P>
          Qualquer nó responde a <C>eth_getStorageAt</C> com o endereço do proxy, o slot e uma tag
          de bloco. Antes, defina <C>PROXY</C> com o endereço do proxy:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          A resposta é uma palavra de 32 bytes. Um resultado{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> significa que a
          implementação é <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: descarte os 12 bytes
          zerados e aplique o checksum ao resto. Uma palavra só de zeros significa que o slot está
          vazio. No viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          O <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> tem atalhos:{" "}
          <C>cast implementation</C> lê o slot de implementação da EIP-1967 (<C>--beacon</C> lê o
          slot do beacon no lugar dele), <C>cast admin</C> lê o slot de admin e{" "}
          <C>cast storage</C> lê qualquer slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          Em um projeto Hardhat com o{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            plugin OpenZeppelin Upgrades
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>, <C>getAdminAddress</C> e{" "}
          <C>getBeaconAddress</C> fazem o mesmo, e{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> segue um beacon.
        </P>
      </Section>

      <Section title="Por que isso importa: o risco de upgrade">
        <P>
          Quem controla o upgrade pode substituir o código por trás do endereço, incluindo a
          lógica que movimenta os seus tokens. Antes de integrar ou aprovar um proxy, descubra
          quem é:
        </P>
        <List>
          <Item>
            <strong>Transparente</strong>: o slot de admin. Se for um contrato{" "}
            <C>ProxyAdmin</C>, siga o <C>owner()</C> dele.
          </Item>
          <Item>
            <strong>UUPS</strong>: a verificação na função de upgrade da implementação,
            muitas vezes <C>owner()</C> ou um papel. Você pode{" "}
            <ToolLink id="access-control-visualizer" locale="pt-BR">
              ver quem pode fazer upgrade
            </ToolLink>{" "}
            a partir dos papéis e das funções de owner.
          </Item>
          <Item>
            <strong>Beacon</strong>: quem pode alterar o beacon, geralmente o <C>owner()</C> dele.
          </Item>
        </List>
        <P>
          Depois, veja o que esse endereço é. Uma conta de propriedade externa (sem código)
          significa que uma única chave pode fazer upgrade a qualquer momento. Uma multisig exige
          vários signatários, e um timelock adiciona um atraso para que os usuários possam reagir
          antes de a mudança entrar em vigor. Quando é você quem faz o upgrade, você pode{" "}
          <ToolLink id="timelock-transaction-builder" locale="pt-BR">
            montar um upgrade com timelock
          </ToolLink>{" "}
          ou agrupar a chamada para uma multisig com o{" "}
          <ToolLink id="safe-batch-builder" locale="pt-BR">
            construtor de transações em lote Safe
          </ToolLink>
          .
        </P>
        <P>
          Antes de apontar um proxy para um código novo,{" "}
          <ToolLink id="delegatecall-analyzer" locale="pt-BR">
            confira o layout de storage antes do upgrade
          </ToolLink>
          : a nova implementação precisa manter as variáveis existentes nos seus slots. Depois de
          um upgrade, leia a implementação de novo com este verificador e{" "}
          <ToolLink id="bytecode-differ" locale="pt-BR">
            compare o bytecode das implementações
          </ToolLink>{" "}
          entre o endereço antigo e o novo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como encontro o endereço de implementação de um contrato proxy?",
      answer:
        "Leia o slot de implementação da EIP-1967, 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc, com eth_getStorageAt e fique com os últimos 20 bytes. O verificador acima faz isso e também lida com beacon proxies, clones ERC-1167, o slot legado da EIP-1822 e contratos com uma função implementation().",
    },
    {
      question: "O que é o slot de implementação da EIP-1967?",
      answer:
        "É o storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), que é 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Proxies padrão guardam ali o endereço do seu contrato de lógica, preenchido à esquerda até 32 bytes.",
    },
    {
      question: "Qual é a diferença entre proxies transparente, UUPS e beacon?",
      answer:
        "Um proxy transparente tem a função de upgrade no próprio proxy, que só um admin pode chamar. Um proxy UUPS coloca a função de upgrade na implementação. Um beacon proxy pede a implementação a um contrato beacon separado, então um único upgrade do beacon move vários proxies de uma vez.",
    },
    {
      question: "Como descubro quem pode fazer upgrade de um proxy?",
      answer:
        "Para um proxy transparente, leia o slot de admin; se ele guardar um contrato ProxyAdmin, confira o owner() dele. Para UUPS, confira o controle de acesso da função de upgrade da implementação, muitas vezes owner() ou um papel. Para um beacon proxy, confira quem é o dono do beacon. Depois, descubra se esse endereço é uma única chave, uma multisig ou um timelock.",
    },
    {
      question: "Por que o verificador diz que meu contrato não é um proxy?",
      answer:
        "Nenhuma das verificações encontrou um endereço: os slots de implementação e de beacon da EIP-1967 e o slot da EIP-1822 estão vazios, o código não é um clone ERC-1167 e o contrato não tem uma função implementation(). Pode ser um contrato comum ou um padrão que a ferramenta não lê, como um Diamond, um proxy da Safe ou um proxy personalizado mais antigo. Confira também se a URL RPC pertence à rede em que o contrato está.",
    },
    {
      question: "Isso funciona em redes além do Ethereum?",
      answer:
        "Sim, em qualquer rede EVM: substitua a URL RPC padrão da Ethereum mainnet por uma URL RPC dessa rede. Os slots são os mesmos em todo lugar. Os links de explorer aparecem para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e BNB Smart Chain; nas outras redes você recebe os endereços sem links.",
    },
  ],
};
