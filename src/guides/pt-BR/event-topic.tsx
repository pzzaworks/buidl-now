import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Calculadora de tópico de evento (topic0)",
  features: [
    "Hash topic0 completo de 32 bytes a partir da assinatura de um evento ou de uma declaração Solidity completa",
    "Mostra a assinatura canônica que foi usada no hash",
    "Atualiza enquanto você digita, com um botão Calcular para recalcular",
    "Funciona com qualquer evento, inclusive com parâmetros de tupla e de array",
    "Copie o tópico com um clique",
  ],
  body: (
    <>
      <Section title="Calcule o tópico de um evento">
        <P>
          Digite a assinatura do evento, por exemplo <C>Transfer(address,address,uint256)</C>, ou
          cole a declaração do contrato, como{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, no campo{" "}
          <strong>Assinatura do evento</strong>. Enquanto você digita, o campo{" "}
          <strong>Assinatura canônica</strong> mostra a string que entra no hash e o campo{" "}
          <strong>Tópico do evento (Topic0 - 32 bytes)</strong> mostra o tópico, cada um com um
          botão de copiar. <strong>Calcular</strong> recalcula e <strong>Redefinir</strong> limpa
          tudo.
        </P>
        <P>
          Uma entrada que não pode ser analisada mostra um erro em vez de um tópico. Um nome
          sozinho, como <C>Transfer</C>, dá{" "}
          <em>
            Assinatura de evento inválida. Use uma forma como Transfer(address,address,uint256) ou
            event Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          A assinatura é analisada com o{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem do viem</Ext> e o hash é
          calculado com <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> no seu
          navegador. Nenhuma requisição de rede é feita.
        </P>
      </Section>

      <Section title="O que é o topic0">
        <P>
          Cada log que um contrato EVM emite carrega até quatro <strong>tópicos</strong> de 32
          bytes e um campo de <strong>dados</strong>. Para um evento Solidity normal (não
          anônimo), a{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            especificação da ABI
          </Ext>{" "}
          coloca o hash Keccak-256 da assinatura do evento no topic0, os parâmetros{" "}
          <C>indexed</C> nos tópicos 1 a 3 e os demais parâmetros codificados em ABI nos dados.
          Uma transferência ERC-20 de 10^18 unidades base de{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> para{" "}
          <C>0x1111111111111111111111111111111111111111</C> fica assim:
        </P>
        <Pre label="Log de Transfer ERC-20">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Os nós indexam os tópicos, então o topic0 é o jeito de pedir &quot;todos os eventos
          Transfer&quot; sem ler todos os logs. Ao contrário de um seletor de função, que guarda só
          os primeiros 4 bytes, o tópico é o hash inteiro de 32 bytes.
        </P>
        <SubSection title="Parâmetros indexados e eventos anônimos">
          <List>
            <Item>
              Um evento não anônimo pode ter até três parâmetros <C>indexed</C>. Um evento{" "}
              <C>anonymous</C> não tem topic0 e pode indexar quatro, o que também significa que ele
              não pode ser filtrado pela assinatura.
            </Item>
            <Item>
              Um tipo de valor indexado (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) é armazenado com preenchimento à esquerda até 32 bytes, como em
              topics[1] acima.
            </Item>
            <Item>
              Um tipo de referência indexado (<C>string</C>, <C>bytes</C>, arrays, structs) é
              armazenado como o hash Keccak-256 do seu valor, então o original não pode ser lido de
              volta a partir do log. Uma <C>string</C> indexada com <C>hello</C> vira o tópico{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, que é o
              que a{" "}
              <ToolLink id="keccak-hash" locale="pt-BR">
                ferramenta Keccak-256
              </ToolLink>{" "}
              dá para esse texto.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Tópicos dos eventos de token mais comuns">
        <Table
          caption="topic0 dos eventos ERC-20, ERC-721 e ERC-1155"
          head={["Assinatura do evento", "Padrões", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          O <C>Transfer</C> do ERC-20 e o do ERC-721 têm a mesma assinatura e, portanto, o mesmo
          topic0. A diferença está no que é indexado: o ERC-721 indexa o id do token, então o log
          de Transfer dele tem quatro tópicos e dados vazios, enquanto o do ERC-20 tem três tópicos
          e o valor nos dados. Confira a quantidade de tópicos antes de decodificar um log
          identificado só pelo topic0.
        </P>
      </Section>

      <Section title="A assinatura canônica que a ABI usa no hash">
        <P>
          O topic0 é o hash da assinatura canônica: o nome do evento e os tipos dos parâmetros
          separados por vírgula, sem a palavra-chave <C>event</C>, sem <C>indexed</C>, sem nomes de
          parâmetros e sem espaços. Calcular o hash da declaração como texto bruto dá um hash
          diferente e inútil; o texto{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> gera o
          hash <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. Por isso,
          a ferramenta primeiro analisa a entrada e reconstrói a assinatura canônica, então todas
          estas formas dão <C>Transfer(address,address,uint256)</C> e o tópico correto{" "}
          <C>0xddf252ad...523b3ef</C>:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, porque <C>uint</C> é expandido para{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Tuplas inline também são expandidas: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          vira <C>OrderFilled((address,uint256)[],bytes32)</C>, com o tópico{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          A ferramenta não enxerga as suas definições de tipo, então uma struct escrita pelo nome,
          como em <C>event Deposited(Order order)</C>, dá{" "}
          <em>
            Tipo desconhecido &quot;Order&quot;. Escreva uma struct como uma tupla com os tipos dos
            membros, como (address,uint256), e um enum como uint8.
          </em>{" "}
          Escreva tipos de contrato também como <C>address</C>. Uma declaração <C>function</C> ou{" "}
          <C>error</C> é recusada com uma indicação para a ferramenta de seletor de função. O nome
          continua diferenciando maiúsculas de minúsculas.
        </P>
      </Section>

      <Section title="Filtre logs por tópico">
        <P>
          Com JSON-RPC puro, passe os tópicos para o{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          por posição. <C>null</C> corresponde a qualquer valor, e um tópico de endereço é o
          endereço preenchido até 32 bytes. Este filtro retorna os logs de Transfer em que o
          remetente é <C>0xd8dA...6045</C>:
        </P>
        <Pre label="Parâmetros do eth_getLogs">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          O viem calcula o tópico para você, e o <C>toEventSelector</C> dele também aceita uma
          declaração completa, que ele normaliza antes de calcular o hash:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          Em Solidity, um evento não anônimo expõe o seu tópico como <C>Transfer.selector</C>, um{" "}
          <C>bytes32</C>. No ethers v6, <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          retorna o mesmo hash, mas calcula o hash do texto exatamente como ele está, então precisa
          da forma canônica; copie-a do campo <strong>Assinatura canônica</strong>.
        </P>
        <P>
          Para decodificar os valores não indexados nos dados de um log, cole-os no{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">
            decodificador de ABI
          </ToolLink>{" "}
          com os tipos deles. Para os seletores de 4 bytes de funções e erros, use a{" "}
          <ToolLink id="function-selector" locale="pt-BR">
            calculadora de seletor de função
          </ToolLink>
          . Há mais ferramentas em{" "}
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
      question: "O que é o topic0 em um log do Ethereum?",
      answer:
        "Para um evento Solidity não anônimo, o topic0 é o hash Keccak-256 da assinatura canônica do evento, como Transfer(address,address,uint256). Ele identifica qual evento um log representa, então você pode filtrar logs por ele. Os parâmetros indexados vêm em seguida, nos tópicos 1 a 3.",
    },
    {
      question: "Qual é o tópico do evento Transfer do ERC-20?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, o hash keccak256 de Transfer(address,address,uint256). O Transfer do ERC-721 tem a mesma assinatura e o mesmo topic0, mas indexa o id do token, então os logs dele têm quatro tópicos em vez de três.",
    },
    {
      question: "Por que o tópico do meu evento não bate com os logs?",
      answer:
        "Confira a assinatura canônica que a ferramenta mostra. Se ela for diferente do evento no contrato, algum tipo está errado: uma struct precisa ser escrita como uma tupla com os tipos dos membros, e um tipo de contrato como address. Se o seu código calcula o tópico por conta própria, ele precisa calcular o hash exatamente dessa string canônica; a palavra-chave event, indexed, os nomes dos parâmetros e os espaços mudam o hash.",
    },
    {
      question: "Por que não consigo ler uma string indexada a partir de um log?",
      answer:
        "Tipos de referência indexados, como string, bytes, arrays e structs, são armazenados como o hash Keccak-256 do seu valor, porque um tópico tem só 32 bytes. Você pode verificar se um log corresponde a um valor conhecido calculando o hash dele, mas não consegue recuperar o valor a partir do tópico.",
    },
    {
      question: "Eventos anônimos têm topic0?",
      answer:
        "Não. Um evento anônimo não armazena o hash da sua assinatura, então todos os seus tópicos são parâmetros indexados e ele pode indexar quatro em vez de três. Ele não pode ser filtrado pela assinatura do evento.",
    },
  ],
};
