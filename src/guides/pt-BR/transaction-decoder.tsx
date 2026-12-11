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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Decodificador de transações Ethereum",
  features: [
    "Decodifica transações Ethereum serializadas, assinadas ou não, com o parseTransaction do viem",
    "Envelopes legacy (com ou sem chain id do EIP-155), EIP-2930, EIP-1559, EIP-4844 e EIP-7702",
    "Recupera o remetente (Endereço de origem) e calcula o hash de transações assinadas",
    "Mostra tipo, chain id, destinatário com checksum EIP-55, valor em wei e em ETH, calldata, nonce e limite de gas",
    "Preço do gas em wei e gwei para legacy e EIP-2930, taxa máxima e taxa de prioridade em gwei para EIP-1559 e posteriores, incluindo taxas zero",
    "Mostra o erro de parse do viem quando a entrada não é uma transação válida",
  ],
  body: (
    <>
      <Section title="Decodifique uma transação bruta">
        <P>
          Cole uma transação serializada (a string hex <C>0x</C> que você passa para{" "}
          <C>eth_sendRawTransaction</C>, ou a transação bruta que um block explorer ou uma
          carteira exporta) em <strong>Transação bruta (Hex)</strong> e clique em{" "}
          <strong>Decodificar transação</strong>. Em{" "}
          <strong>Campos decodificados da transação</strong>, a ferramenta mostra o hash da
          transação, o tipo, o chain ID, o remetente, o destinatário, o valor em wei e em ETH, o
          calldata, o nonce, o limite de gas e os campos de taxa que pertencem ao tipo de
          transação.
        </P>
        <P>
          Use-a para conferir o que uma carteira ou um script está prestes a transmitir antes de
          enviar, ou para ler de volta uma transação que você só tem em hex. A decodificação
          acontece no seu navegador com o{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction do viem</Ext>
          ; a ferramenta não faz nenhuma requisição de rede, então não consegue dizer se a
          transação foi minerada ou se vai ter sucesso.
        </P>
        <P>
          Uma transação serializada não tem campo de remetente. Para uma transação assinada, a
          ferramenta recupera o remetente a partir da assinatura e o mostra como{" "}
          <strong>Endereço de origem (From)</strong>, e mostra o{" "}
          <strong>Hash da transação</strong>, o hash Keccak-256 dos bytes assinados (veja
          abaixo). Uma transação não assinada não tem nenhum dos dois, então a ferramenta diz{" "}
          <C>Transação não assinada: sem assinatura, não há remetente a recuperar nem hash da
          transação.</C> O calldata é mostrado como hex bruto, sem ser decodificado em uma
          chamada de função.
        </P>
      </Section>

      <Section title="Exemplo prático: a transação de teste do EIP-155">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-155">especificação do EIP-155</Ext>{" "}
          termina com um exemplo assinado: nonce 9, preço de gas de 20 gwei, 21.000 de gas e 1 ETH
          para <C>0x3535...3535</C> na chain 1.
        </P>
        <Pre label="Entrada">{eip155Tx}</Pre>
        <Pre label="Decodificado">{`
Hash da transação            0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Tipo                         legacy
Chain ID                     1
Endereço de origem (From)    0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
Endereço de destino (To)     0x3535353535353535353535353535353535353535
Valor (Wei)                  1000000000000000000
Valor (ETH)                  1
Dados                        0x
Nonce                        9
Limite de gas                21000
Preço do gas (Wei)           20000000000
Preço do gas (Gwei)          20
`}</Pre>
        <P>
          Uma transferência EIP-1559 de 0,01 ETH assinada com a chave privada de demonstração{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (uma chave de
          demonstração trivial de adivinhar que nunca deve guardar fundos) é decodificada com o
          tipo <C>eip1559</C>, valor <C>10000000000000000</C> wei,{" "}
          <strong>Taxa máxima por gas</strong> <C>30 gwei</C> e{" "}
          <strong>Taxa de prioridade máxima</strong> <C>1.5 gwei</C>. O remetente é o endereço da
          chave de demonstração e o destinatário aparece com o checksum EIP-55:
        </P>
        <Pre label="Entrada EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Decodificado (trecho)">{`
Hash da transação            0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
Endereço de origem (From)    0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
Endereço de destino (To)     0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Tipos de transação e sua codificação">
        <P>
          Uma transação legacy é uma lista{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          simples, então o primeiro byte dela é <C>0xc0</C> ou maior (o exemplo começa com{" "}
          <C>0xf8</C>). Desde o{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>, as transações mais
          novas são um byte de tipo seguido do payload RLP desse tipo. A ferramenta informa o tipo
          com o nome que o viem usa:
        </P>
        <Table
          head={["Primeiro byte", "Tipo exibido", "Campos de taxa exibidos", "Especificação"]}
          rows={[
            ["0xc0 a 0xff", <C key="t">legacy</C>, "Preço do gas (Wei), Preço do gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Preço do gas (Wei), Preço do gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Taxa máxima por gas, Taxa de prioridade máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Taxa máxima por gas, Taxa de prioridade máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Taxa máxima por gas, Taxa de prioridade máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Só os campos comuns a todos os tipos são exibidos. A access list (EIP-2930 e
          posteriores), a taxa de blob e os hashes de blob (EIP-4844), a authorization list
          (EIP-7702) e os valores de assinatura <C>v</C>, <C>r</C> e <C>s</C> são lidos, mas não
          exibidos; a assinatura é usada para recuperar o remetente.
        </P>
        <SubSection title="Chain ID e EIP-155">
          <P>
            Transações tipadas carregam o chain id como um campo. Uma transação legacy o codifica
            no valor <C>v</C> da assinatura: <C>v = chainId * 2 + 35</C> ou <C>+ 36</C>. O
            exemplo tem <C>v = 0x25</C> (37), então chain 1. Uma transação legacy assinada antes
            do EIP-155, com <C>v</C> igual a 27 ou 28, não tem chain id; ela é válida em toda chain
            que ainda aceita esse tipo de transação, e o campo <strong>Chain ID</strong> fica
            vazio.
          </P>
        </SubSection>
      </Section>

      <Section title="Casos extremos e erros">
        <List>
          <Item>
            <strong>Taxas zero são exibidas.</strong> O viem deixa uma taxa zero de fora da
            transação lida, mas a ferramenta ainda mostra todos os campos de taxa do tipo: uma
            taxa de prioridade 0 aparece como <C>0 gwei</C> e um preço de gas legacy 0 aparece
            como <C>0</C>.
          </Item>
          <Item>
            <strong>Criação de contrato.</strong> Uma transação sem destinatário faz o deploy de um
            contrato: <strong>Endereço de destino (To)</strong> fica vazio e{" "}
            <strong>Dados</strong> contém o init code.
          </Item>
          <Item>
            <strong>Destinatário com checksum.</strong> O destinatário é codificado em minúsculas,
            e a ferramenta o mostra na forma com checksum EIP-55, igual à{" "}
            <ToolLink id="address-checksum" locale="pt-BR">ferramenta de checksum de endereço</ToolLink>.
          </Item>
          <Item>
            <strong>Não é uma transação.</strong> Uma entrada que não pode ser lida mostra a
            própria mensagem do viem depois de <C>Erro:</C>. Para <C>0x1234</C>, ela é{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, porque <C>0x12</C>{" "}
            não é um byte de tipo conhecido. Uma transação truncada lista os atributos que faltam.
          </Item>
          <Item>
            <strong>Um hash de transação não é uma transação.</strong> O hash de 32 bytes exibido
            nos explorers não pode ser decodificado; você precisa dos bytes serializados
            completos.
          </Item>
          <Item>
            <strong>Transações de blob com sidecars.</strong> Uma transação EIP-4844 no formato de
            rede carrega blobs, commitments e proofs depois do payload assinado. O hash cobre
            apenas a transação assinada, então a ferramenta calcula o hash sem os sidecars.
          </Item>
          <Item>
            <strong>Assinatura inválida.</strong> Se os valores de assinatura não puderem ser
            recuperados, por exemplo um <C>r</C> fora da ordem da curva, o hash ainda é exibido e{" "}
            <strong>Endereço de origem (From)</strong> fica vazio com{" "}
            <C>Não foi possível recuperar o remetente:</C> seguido do motivo.
          </Item>
        </List>
      </Section>

      <Section title="Como o remetente e o hash são obtidos">
        <P>
          O hash da transação é o keccak256 dos bytes assinados serializados. A ferramenta{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">Hash Keccak-256</ToolLink> no modo Hex dá o
          mesmo valor para o exemplo do EIP-155,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. O remetente é
          recuperado a partir da assinatura sobre o payload não assinado, que é o que a
          ferramenta faz com o viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          No ethers v6, <C>Transaction.from(raw)</C> lê os bytes e expõe <C>from</C> e{" "}
          <C>hash</C> para transações assinadas.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Descubra a função por trás dos quatro primeiros bytes do calldata com o{" "}
          <ToolLink id="method-id-finder" locale="pt-BR">localizador de method ID</ToolLink> e
          decodifique os argumentos que vêm depois com o{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">codificador e decodificador ABI</ToolLink>.
          Converta valores em wei e gwei com o{" "}
          <ToolLink id="eth-unit-converter" locale="pt-BR">conversor de unidades ETH</ToolLink>. Se
          uma transação falhou na chain, o{" "}
          <ToolLink id="revert-reason-decoder" locale="pt-BR">decodificador de motivo de revert</ToolLink>{" "}
          explica por quê. Há mais ferramentas em{" "}
          <PageLink href="/?category=web3" locale="pt-BR">ferramentas para desenvolvedores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como decodifico uma transação Ethereum bruta?",
      answer:
        "Cole a string hex 0x no decodificador e clique em Decodificar transação. Ele lê o envelope RLP ou tipado com o parseTransaction do viem e mostra o tipo, o chain id, o destinatário, o valor, o calldata, o nonce, o limite de gas e os campos de taxa, além do remetente e do hash da transação no caso de uma transação assinada. No código, o parseTransaction do viem ou o Transaction.from do ethers fazem o mesmo.",
    },
    {
      question: "Como o decodificador sabe o endereço From?",
      answer:
        "Uma transação serializada não tem campo from: o remetente é recuperado a partir da assinatura com o recoverTransactionAddress do viem, o mesmo que Transaction.from(raw).from no ethers. Uma transação não assinada não tem assinatura, então o decodificador não mostra remetente nem hash para ela.",
    },
    {
      question: "Como sei qual é o tipo de uma transação bruta?",
      answer:
        "Olhe o primeiro byte. 0x01 é EIP-2930, 0x02 é EIP-1559, 0x03 é EIP-4844 e 0x04 é EIP-7702. Um primeiro byte 0xc0 ou maior indica uma lista RLP legacy. O decodificador mostra o tipo como legacy, eip2930, eip1559, eip4844 ou eip7702.",
    },
    {
      question: "Como obtenho o hash da transação a partir do hex da transação bruta?",
      answer:
        "O hash é o keccak256 da transação assinada serializada completa. O decodificador o mostra como Hash da transação para qualquer transação assinada; no código, chame keccak256(raw) no viem.",
    },
    {
      question: "O decodificador de transações envia minha transação para algum lugar?",
      answer:
        "Não. A leitura roda no seu navegador e a ferramenta não faz nenhuma requisição de rede. Ela também não consegue transmitir a transação nem verificar se ela foi minerada.",
    },
  ],
};
