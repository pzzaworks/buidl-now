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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 bytes zero)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 bytes zero)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculadora de endereços CREATE2",
  features: [
    "Endereço de contrato CREATE2 a partir do deployer, do salt e do init code (EIP-1014)",
    "Init code ou um hash do init code já calculado",
    "Salt como hex de 32 bytes ou número decimal preenchido até 32 bytes",
    "Passos do cálculo numerados: hash do init code, entrada empacotada de 85 bytes, keccak256 e os últimos 20 bytes",
    "Resultado com checksum EIP-55",
    "Busca de prefixo vanity nos salts de 0 a 99.999",
  ],
  body: (
    <>
      <Section title="Calcule um endereço CREATE2">
        <P>
          Informe três valores e clique em <strong>Calcular endereço</strong>. O{" "}
          <strong>deployer</strong> é o contrato que executa <C>CREATE2</C>, geralmente uma
          factory, e não a carteira que envia a transação. O <strong>salt</strong> são 32 bytes em
          hex (<C>0x</C> mais 64 dígitos) ou um número decimal, que a ferramenta preenche à
          esquerda até 32 bytes, igual a <C>bytes32(uint256(n))</C>. A terceira entrada é o{" "}
          <strong>init code</strong> (bytecode de criação) ou, se você marcar{" "}
          <strong>Eu tenho o hash do init code (mais rápido)</strong>, o hash keccak256 dele.
        </P>
        <P>
          O resultado é o endereço previsto no formato de{" "}
          <ToolLink id="address-checksum" locale="pt-BR">
            checksum de endereço EIP-55
          </ToolLink>
          , seguido de uma lista numerada com cada valor intermediário: o hash do init code, o
          deployer, o salt preenchido, a entrada empacotada de 85 bytes, o hash keccak256 dela e
          os últimos 20 bytes. Você pode conferir cada passo à mão com uma{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">
            calculadora de hash Keccak-256
          </ToolLink>
          . O cálculo roda no seu navegador, sem nenhuma chamada de rede; a ferramenta não envia
          nem armazena as suas entradas.
        </P>
      </Section>

      <Section title="Como o endereço CREATE2 é calculado">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> define o endereço
          como:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="A fórmula, byte a byte">
          <Table
            head={["Parte", "Bytes", "O que é"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Um prefixo constante"],
              ["address", "20", "O deployer (o contrato que executa CREATE2)"],
              ["salt", "32", "Qualquer valor de 32 bytes escolhido pelo deployer"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash do bytecode de criação"],
              ["Total com hash", "85", "keccak256 gera 32 bytes; o endereço são os últimos 20"],
            ]}
          />
          <P>
            O exemplo 4 da EIP, com deployer <C>0x00000000000000000000000000000000deadbeef</C>,
            salt <C>3405691582</C> (digitado em decimal, vira <C>0x...cafebabe</C>) e init code{" "}
            <C>0xdeadbeef</C>, mostra cada passo que a ferramenta exibe:
          </P>
          <Pre label="Passos do cálculo">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code ou hash do init code">
          <P>
            Init code é o bytecode de criação: a lógica do constructor mais o código de runtime
            que ele retorna, com os argumentos do constructor codificados em ABI anexados no
            final. Não é o bytecode de runtime que você vê em um block explorer depois do deploy.
            Se um script ou uma biblioteca já fornece <C>keccak256(initCode)</C>, cole esse hash;
            o resultado é idêntico, e você evita colar uma string de bytecode enorme.
          </P>
        </SubSection>
        <SubSection title="Por que 0xff">
          <P>
            O CREATE faz o hash da codificação RLP de <C>[sender, nonce]</C>. A EIP-1014 explica
            que <C>0xff</C> só pode iniciar uma codificação RLP de dados com muitos petabytes de
            tamanho, então uma entrada de CREATE2 nunca colide com uma entrada de CREATE, e os
            dois esquemas não conseguem gerar o mesmo endereço.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemplo prático: confira os vetores de teste da EIP-1014">
        <P>
          Cole qualquer linha na ferramenta e compare. Estes são os exemplos 0, 1 e 2 da EIP, e a
          ferramenta retorna exatamente estes endereços:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Endereço"]} rows={vectorRows} />
        <P>
          Cada entrada muda o resultado por si só. As linhas 0 e 1 diferem só no deployer, e as
          linhas 1 e 2 só no salt. O exemplo 3 da EIP mantém o deployer e o salt da linha 0, mas
          usa o init code <C>0xdeadbeef</C>, e o endereço passa a ser{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE vs CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Endereço a partir de",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, últimos 20 bytes
              </>,
              <>
                <C>0xff</C>, deployer, salt e <C>keccak256(init_code)</C>
              </>,
            ],
            ["Depende da ordem de deploy", "Sim, por causa do nonce", "Não"],
            [
              "Conhecido antes do deploy",
              "Só se você souber o nonce futuro",
              "Sim, apenas a partir das entradas",
            ],
            [
              "Mesmas entradas, mesmo endereço",
              "Não, o nonce só aumenta",
              "Sim; o deploy falha enquanto já existir código lá",
            ],
          ]}
        />
        <P>
          Esta página calcula apenas endereços CREATE2; ela não calcula endereços CREATE baseados
          em nonce.
        </P>
      </Section>

      <Section title="Erros comuns que geram o endereço errado">
        <List>
          <Item>
            <strong>Sua carteira como deployer.</strong> Quando uma factory faz o deploy, o que
            entra no hash é o endereço da factory, e não o endereço que assinou a transação.
          </Item>
          <Item>
            <strong>Bytecode de runtime no lugar do código de criação.</strong> Use a saída{" "}
            <C>bytecode</C> do compilador, e não <C>deployedBytecode</C> nem o código lido da
            chain.
          </Item>
          <Item>
            <strong>Argumentos do constructor faltando.</strong> Eles fazem parte do init code,
            então{" "}
            <ToolLink id="abi-encoder" locale="pt-BR">
              codifique os argumentos do constructor em ABI
            </ToolLink>{" "}
            e anexe-os ao bytecode. Argumentos diferentes geram um endereço diferente.
          </Item>
          <Item>
            <strong>Um salt que não tem 32 bytes.</strong> <C>0x1234</C> é rejeitado; digite o
            número em decimal ou preencha você mesmo até 64 dígitos hex. Observe que{" "}
            <C>0x00...01</C> (preenchido à esquerda) e <C>0x01...00</C> são salts diferentes.
          </Item>
          <Item>
            <strong>Achar que o endereço é o mesmo em todas as chains.</strong> Ele só é o mesmo
            onde a mesma factory existe no mesmo endereço e o init code é idêntico byte a byte
            (mesmas configurações do compilador, mesmos argumentos do constructor).
          </Item>
          <Item>
            <strong>Chains com VM própria.</strong> No ZKsync Era, contratos compilados para a
            EraVM recebem endereços de uma fórmula diferente (ela também inclui no hash um prefixo{" "}
            <C>zksyncCreate2</C> e a entrada do constructor), segundo a{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              documentação do ZKsync
            </Ext>
            . Esta ferramenta implementa apenas a fórmula do Ethereum.
          </Item>
        </List>
        <P>
          Um init code muito grande também pode nem conseguir ser implantado; você pode{" "}
          <ToolLink id="contract-size-calculator" locale="pt-BR">
            verificar o tamanho do contrato em relação ao limite de 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factories de deploy determinístico">
        <P>
          Como o deployer faz parte do hash, obter o mesmo endereço em várias chains exige a
          mesma factory no mesmo endereço em cada uma delas. Duas factories são comuns:
        </P>
        <List>
          <Item>
            O{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>{" "}
            em <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. O calldata dele é o salt de 32
            bytes seguido do init code. Ele é o <C>create2_deployer</C> padrão do Foundry: um{" "}
            <C>forge script</C> com broadcast encaminha <C>new Contract{"{salt: ...}"}()</C> por
            ele, e <C>cast create2</C> o usa quando você não passa <C>--deployer</C>.
          </Item>
          <Item>
            A factory singleton da <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext>{" "}
            em <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, com{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. O status da EIP é Stagnant.
          </Item>
        </List>
        <P>
          Antes de depender de qualquer uma delas, verifique se há código nesse endereço na sua
          chain de destino. Esta ferramenta não consulta a chain nem faz deploy de nada.
        </P>
      </Section>

      <Section title="Encontre um endereço vanity com busca de salt">
        <P>
          Mude para <strong>Modo vanity</strong>, informe o deployer, o init code (ou o hash dele)
          e um prefixo hex, e clique em <strong>Encontrar salt vanity</strong>. A ferramenta testa
          os salts 0, 1, 2 e assim por diante até 99.999 no seu navegador e para no primeiro
          endereço que começa com o prefixo (maiúsculas e minúsculas são ignoradas). O salt
          encontrado é exibido e copiado para o campo de salt, então você pode voltar e ver o
          cálculo completo. Com o deterministic deployment proxy como deployer, init code{" "}
          <C>0x00</C> e prefixo <C>cafe</C>, ela encontra o salt 22486 (<C>0x...57d6</C>) e{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Cada caractere hex a mais torna uma correspondência 16 vezes mais rara: um prefixo de 4
          caracteres leva em média 65.536 tentativas, e um de 5 caracteres, 1.048.576. Em 100.000
          salts, um prefixo de 3 caracteres é praticamente garantido, um de 4 caracteres aparece
          em cerca de 78% das vezes e um de 5 caracteres em cerca de 9%. Só prefixos são
          comparados. Para padrões mais longos ou sufixos, use um minerador de salt dedicado,
          multi-thread ou em GPU, como o <C>cast create2</C> abaixo.
        </P>
      </Section>

      <Section title="Calcule em código">
        <P>
          Em Solidity, uma factory consegue prever os próprios deploys (o mesmo código que a
          ferramenta mostra):
        </P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Com o <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, passe{" "}
          <C>bytecode</C> ou <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Com o Foundry, <C>cast compute-address</C> recebe <C>--salt</C> mais{" "}
          <C>--init-code</C> ou <C>--init-code-hash</C>, e <C>cast create2</C> minera salts com{" "}
          <C>--starts-with</C>, <C>--ends-with</C> ou <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Para mais calculadoras como esta, veja{" "}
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
      question: "Como calculo o endereço de um contrato CREATE2?",
      answer:
        "Faça o hash keccak256 de 0xff, do endereço de 20 bytes do deployer, do salt de 32 bytes e do keccak256 do init code juntos (85 bytes) e fique com os últimos 20 bytes. A calculadora acima faz isso a partir do deployer, do salt e do init code (ou do hash dele) e lista cada valor intermediário.",
    },
    {
      question: "Qual é a diferença entre CREATE e CREATE2?",
      answer:
        "O CREATE deriva o endereço do remetente e do nonce dele, então depende de quantos contratos foram implantados antes. O CREATE2 usa o deployer, um salt e o hash do init code, então o endereço é conhecido antes do deploy e é sempre o mesmo quando as mesmas entradas são usadas.",
    },
    {
      question: "Os argumentos do constructor mudam o endereço CREATE2?",
      answer:
        "Sim. Os argumentos do constructor codificados em ABI são anexados ao bytecode de criação, e todo esse init code entra no hash. Mude um argumento e o hash do init code muda, e com ele o endereço.",
    },
    {
      question: "Um endereço CREATE2 é o mesmo em todas as chains?",
      answer:
        "Só se a mesma factory estiver implantada no mesmo endereço em cada chain e o init code for idêntico byte a byte. Chains com VM própria, como o ZKsync Era para contratos EraVM, usam outra derivação, então lá o endereço é diferente.",
    },
    {
      question: "O que é o salt no CREATE2 e qual tamanho ele deve ter?",
      answer:
        "O salt é um valor de 32 bytes escolhido pelo deployer, para que uma mesma factory possa colocar o mesmo código em muitos endereços diferentes. Ele deve ter exatamente 32 bytes; esta ferramenta também aceita um número decimal e o preenche à esquerda, então 1 vira 0x00...01.",
    },
    {
      question: "Consigo um endereço de contrato vanity com CREATE2?",
      answer:
        "Sim, testando salts até o endereço ter o padrão que você quer. O modo vanity da ferramenta testa os salts de 0 a 99.999 para um prefixo hex, o que basta para 3 caracteres e muitas vezes para 4. Cada caractere a mais exige 16 vezes mais tentativas, então prefixos mais longos precisam de um minerador de salt dedicado.",
    },
  ],
};
