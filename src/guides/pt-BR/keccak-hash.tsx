import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Calculadora de hash Keccak-256",
  features: [
    "Hash Keccak-256 como o usado pelo Ethereum e pelo keccak256 do Solidity",
    "O modo texto gera o hash dos bytes UTF-8 da entrada, mesmo quando ela parece hex",
    "O modo hex gera o hash de bytes brutos, com ou sem o prefixo 0x, e rejeita hex inválido",
    "O hash se atualiza enquanto você digita; trocar de modo recalcula o hash da mesma entrada",
    "Copie o hash de 32 bytes com um clique",
  ],
  body: (
    <>
      <Section title="Gere o hash Keccak-256 de texto ou hex">
        <P>
          Escolha <strong>Texto</strong> ou <strong>Hex</strong> no topo e depois digite ou cole
          na caixa <strong>Entrada</strong>. O hash de 32 bytes aparece no campo{" "}
          <strong>Hash Keccak-256</strong> enquanto você digita, como uma string hex com prefixo{" "}
          <C>0x</C> e um botão de copiar. <strong>Hash</strong> recalcula,{" "}
          <strong>Redefinir</strong> limpa a entrada e a saída, e alternar entre Texto e Hex
          recalcula o hash do que já está na caixa no novo modo.
        </P>
        <P>
          O hash é calculado no seu navegador com o{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256 do viem</Ext>, a mesma
          função que as bibliotecas Ethereum usam. Nada é enviado pela rede, então é seguro gerar
          o hash de dados que você não colaria em um site com backend.
        </P>
      </Section>

      <Section title="Modo texto e modo hex">
        <P>
          Um hash é calculado sobre bytes, então o modo decide quais bytes a sua entrada
          representa. O modo texto usa a codificação UTF-8 dos caracteres; o modo hex lê a
          entrada como dígitos hexadecimais, dois por byte. Os mesmos oito caracteres geram dois
          hashes diferentes:
        </P>
        <Table
          caption="Entradas de exemplo e o seu hash Keccak-256"
          head={["Modo", "Entrada", "Keccak-256"]}
          rows={[
            ["Texto", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Texto", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Texto", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          A segunda linha é a origem dos seletores de função: os 4 primeiros bytes,{" "}
          <C>0xa9059cbb</C>, são o seletor de <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Detalhes do parser hex">
          <List>
            <Item>
              O prefixo <C>0x</C> é opcional: <C>deadbeef</C> e <C>0xdeadbeef</C> geram o mesmo
              hash, e dígitos maiúsculos são aceitos.
            </Item>
            <Item>
              Espaços e quebras de linha antes e depois do hex são ignorados, mas não dentro
              dele.
            </Item>
            <Item>
              Hex inválido é recusado com um erro e sem hash. Algo como <C>zz</C> ou{" "}
              <C>0xde ad</C> (com um espaço) mostra{" "}
              <em>
                Hex inválido. Use apenas os dígitos 0-9 e a-f, com prefixo 0x opcional e sem
                espaços. Para gerar o hash como texto, mude para Texto.
              </em>
            </Item>
            <Item>
              Um número ímpar de dígitos também é recusado, porque não forma um número inteiro de
              bytes: <C>0xabc</C> mostra{" "}
              <em>
                Hex inválido: a entrada tem um número ímpar de dígitos, então não forma bytes
                inteiros. Adicione um 0 à esquerda se era isso que você queria.
              </em>{" "}
              Digite <C>0x0abc</C> para gerar o hash dos bytes <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Texto que parece hex">
          <P>
            O modo texto sempre gera o hash dos caracteres que você digitou. O texto{" "}
            <C>0xdeadbeef</C> tem 10 caracteres, então gera{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, e não o
            hash dos 4 bytes <C>0xd4fd4e18...</C> que o modo hex gera. Fique atento a isso no
            código: o <C>toBytes</C> do viem lê uma string que começa com <C>0x</C> como hex,
            então use <C>stringToBytes</C> para texto.
          </P>
        </SubSection>
        <SubSection title="Hash de uma entrada vazia">
          <P>
            Uma caixa vazia não mostra hash. Para obter o hash de zero bytes, digite <C>0x</C>,
            que é interpretado como dados vazios:
          </P>
          <Pre label="keccak256 de uma entrada vazia">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Você vai encontrar esse valor on-chain: é o code hash de uma conta que existe mas não
            tem código, como retornado por <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 não é SHA3-256">
        <P>
          O Ethereum adotou o Keccak antes de o NIST concluir o padrão SHA-3. O{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, o SHA-3 final,
          manteve a{" "}
          <Ext href="https://keccak.team/keccak.html">permutação Keccak</Ext>, mas mudou o
          preenchimento, então SHA3-256 e Keccak-256 retornam hashes diferentes para a mesma
          entrada. Os dois têm 256 bits, o que torna a confusão fácil de passar despercebida:
        </P>
        <Table
          caption="Keccak-256 e SHA3-256 comparados"
          head={["Entrada", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["vazia", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          O{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          do Solidity e o opcode <C>KECCAK256</C> da EVM (antes chamado <C>SHA3</C>) são
          Keccak-256. Uma função de biblioteca chamada <C>sha3_256</C>, ou o{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> do Node, é a versão FIPS e não vai bater
          com o Ethereum.
        </P>
      </Section>

      <Section title="Onde o Ethereum usa Keccak-256">
        <List>
          <Item>
            <strong>Seletores de função e de erro</strong>: os 4 primeiros bytes do hash da
            assinatura. O{" "}
            <ToolLink id="function-selector" locale="pt-BR">
              calculador de seletor de função
            </ToolLink>{" "}
            faz o recorte para você.
          </Item>
          <Item>
            <strong>Tópicos de evento</strong>: o topic0 de um log é o hash completo da
            assinatura do evento; veja a{" "}
            <ToolLink id="event-topic" locale="pt-BR">calculadora de tópico de evento</ToolLink>.
          </Item>
          <Item>
            <strong>Endereços</strong>: o endereço de uma conta são os últimos 20 bytes do hash da
            sua chave pública (
            <ToolLink id="private-key-to-address" locale="pt-BR">
              chave privada para endereço
            </ToolLink>
            ), e o checksum EIP-55 coloca letras em maiúscula com base no hash do endereço em
            minúsculas (
            <ToolLink id="address-checksum" locale="pt-BR">checksum de endereço</ToolLink>).
          </Item>
          <Item>
            <strong>Storage slots</strong>: o valor de um mapping fica no hash da chave e do slot
            do mapping (
            <ToolLink id="contract-storage-slot" locale="pt-BR">
              calculadora de storage slot
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Assinaturas e implantações</strong>: dados tipados EIP-712 (
            <ToolLink id="eip712-hasher" locale="pt-BR">hasher EIP-712</ToolLink>) e endereços
            CREATE2 (
            <ToolLink id="create2-address-predictor" locale="pt-BR">preditor CREATE2</ToolLink>)
            são construídos a partir de hashes Keccak-256 aninhados.
          </Item>
        </List>
      </Section>

      <Section title="Reproduza keccak256(abi.encode(...))">
        <P>
          O Solidity gera o hash de bytes, então, para bater com{" "}
          <C>keccak256(abi.encode(a, b))</C>, você precisa gerar o hash dos mesmos bytes que o
          contrato usa. Codifique os valores primeiro e depois gere o hash do resultado no modo
          hex. Por exemplo, o storage slot de{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> para um{" "}
          <C>mapping(address =&gt; uint256)</C> no slot 0:
        </P>
        <List ordered>
          <Item>
            No <ToolLink id="abi-encoder" locale="pt-BR">codificador ABI</ToolLink>, codifique os
            tipos <C>address,uint256</C> com os valores{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Cole os dados codificados aqui no modo hex.</Item>
        </List>
        <Pre label="Chave e slot codificados, depois o hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          O <C>abi.encodePacked</C> concatena os valores sem preenchimento, então os seus bytes e
          o seu hash diferem dos de <C>abi.encode</C>. Monte os bytes empacotados à mão (para uma{" "}
          <C>string</C>, o modo texto gera os mesmos bytes) e cuidado com colisões:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> e{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> são os mesmos bytes e o mesmo
          hash.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Gerar o hash de hex como texto.</strong> <C>deadbeef</C> e{" "}
            <C>0xdeadbeef</C> no modo texto têm 8 e 10 caracteres, não 4 bytes. Use o modo hex
            para dados que já são bytes.
          </Item>
          <Item>
            <strong>Caracteres invisíveis.</strong> Maiúsculas e minúsculas, espaços e uma quebra
            de linha no final mudam o hash: <C>hello</C> gera <C>0x1c8aff95...</C>, <C>Hello</C>{" "}
            gera <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Calcule no código">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          No ethers v6, <C>id(text)</C> é <C>keccak256(toUtf8Bytes(text))</C>, e{" "}
          <C>keccak256(bytesLike)</C> gera o hash de bytes. Em Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Para checksums MD5, SHA-1 e SHA-256, use o{" "}
          <ToolLink id="hash-generator" locale="pt-BR">gerador de hash</ToolLink>. Mais
          ferramentas para trabalhar com contratos estão nas{" "}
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
      question: "Keccak-256 é o mesmo que SHA-3?",
      answer:
        "Não. O Ethereum usa o Keccak-256 original, enquanto o SHA3-256 do FIPS 202 usa um preenchimento diferente, então os dois geram hashes diferentes para a mesma entrada. Por exemplo, o hash de uma entrada vazia é 0xc5d24601...5d85a470 com Keccak-256 e a7ffc6f8...80f8434a com SHA3-256.",
    },
    {
      question: "Devo gerar o hash da minha entrada como texto ou como hex?",
      answer:
        "Use Texto para strings como assinaturas de função ou mensagens, cujo hash é gerado em UTF-8. Use Hex para dados que já são bytes, como valores codificados em ABI ou um endereço, porque aí os dígitos hex representam bytes, e não caracteres.",
    },
    {
      question: "Qual é o hash Keccak-256 de uma string vazia?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. Nesta ferramenta, uma caixa vazia não mostra nada, então digite 0x para gerar o hash de zero bytes. O mesmo valor é o code hash de uma conta existente sem código.",
    },
    {
      question: "Como reproduzo aqui o keccak256(abi.encode(...)) do Solidity?",
      answer:
        "Codifique os valores com o codificador ABI usando os mesmos tipos que o contrato usa e depois cole o hex codificado nesta ferramenta no modo Hex. Para abi.encodePacked, monte os bytes sem preenchimento, porque as codificações empacotada e padrão geram hashes diferentes.",
    },
  ],
};
