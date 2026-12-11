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
  heading: "Decodificador de transacciones de Ethereum",
  features: [
    "Decodifica transacciones de Ethereum serializadas, firmadas o sin firmar, con parseTransaction de viem",
    "Sobres legacy (con o sin chain id de EIP-155), EIP-2930, EIP-1559, EIP-4844 y EIP-7702",
    "Recupera el remitente (Dirección de origen) y calcula el hash de las transacciones firmadas",
    "Muestra el tipo, el chain id, el destinatario con checksum EIP-55, el valor en wei y en ETH, el calldata, el nonce y el gas limit",
    "Gas price en wei y gwei para legacy y EIP-2930, max fee y priority fee en gwei para EIP-1559 y posteriores, incluidas las comisiones a cero",
    "Muestra el error de parseo de viem cuando la entrada no es una transacción válida",
  ],
  body: (
    <>
      <Section title="Decodifica una transacción en bruto">
        <P>
          Pega una transacción serializada (la cadena hex <C>0x</C> que pasas a{" "}
          <C>eth_sendRawTransaction</C>, o la transacción en bruto que exporta un explorador de
          bloques o una wallet) en <strong>Transacción en bruto (Hex)</strong> y pulsa{" "}
          <strong>Decodificar transacción</strong>. En{" "}
          <strong>Campos de la transacción decodificada</strong>, la herramienta muestra el hash
          de la transacción, el tipo, el chain ID, el remitente, el destinatario, el valor en wei
          y en ETH, el calldata, el nonce, el gas limit y los campos de comisión propios del tipo
          de transacción.
        </P>
        <P>
          Úsala para comprobar lo que una wallet o un script está a punto de difundir antes de
          enviarlo, o para leer una transacción que solo tienes en hex. La decodificación ocurre
          en tu navegador con{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction de viem</Ext>
          ; la herramienta no hace ninguna petición de red, así que no puede decirte si la
          transacción se minó ni si tendrá éxito.
        </P>
        <P>
          Una transacción serializada no tiene campo de remitente. En una transacción firmada, la
          herramienta recupera el remitente a partir de la firma y lo muestra como{" "}
          <strong>Dirección de origen</strong>, y muestra el{" "}
          <strong>Hash de la transacción</strong>, el hash Keccak-256 de los bytes firmados (ver
          más abajo). Una transacción sin firmar no tiene ninguno de los dos, así que la
          herramienta indica{" "}
          <C>Transacción sin firmar: sin firma no hay remitente que recuperar ni hash de transacción.</C>{" "}
          El calldata se muestra como hex en bruto, no decodificado como llamada a una función.
        </P>
      </Section>

      <Section title="Ejemplo práctico: la transacción de prueba de EIP-155">
        <P>
          La <Ext href="https://eips.ethereum.org/EIPS/eip-155">especificación EIP-155</Ext>{" "}
          termina con un ejemplo firmado: nonce 9, un gas price de 20 gwei, 21,000 de gas y 1 ETH
          a <C>0x3535...3535</C> en la cadena 1.
        </P>
        <Pre label="Entrada">{eip155Tx}</Pre>
        <Pre label="Decodificado">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Data               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          Una transferencia EIP-1559 de 0,01 ETH firmada con la clave privada de demostración{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (una clave de
          demostración trivial de adivinar que nunca debe tener fondos) se decodifica con el tipo{" "}
          <C>eip1559</C>, un valor de <C>10000000000000000</C> wei,{" "}
          <strong>Comisión máxima por gas</strong> <C>30 gwei</C> y <strong>Comisión de prioridad máxima</strong>{" "}
          <C>1.5 gwei</C>. El remitente es la dirección de la clave de demostración y el
          destinatario se muestra con su checksum EIP-55:
        </P>
        <Pre label="Entrada EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Decodificado (extracto)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Tipos de transacción y su codificación">
        <P>
          Una transacción legacy es una simple lista{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>
          , así que su primer byte es <C>0xc0</C> o mayor (el ejemplo empieza por <C>0xf8</C>).
          Desde <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>, las
          transacciones más recientes son un byte de tipo seguido del payload RLP de ese tipo. La
          herramienta indica el tipo con el nombre que usa viem:
        </P>
        <Table
          head={["Primer byte", "Tipo mostrado", "Campos de comisión mostrados", "Especificación"]}
          rows={[
            ["0xc0 a 0xff", <C key="t">legacy</C>, "Precio del gas (Wei), Precio del gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Precio del gas (Wei), Precio del gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Comisión máxima por gas, Comisión de prioridad máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Comisión máxima por gas, Comisión de prioridad máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Comisión máxima por gas, Comisión de prioridad máxima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Solo se muestran los campos comunes a todos los tipos. La access list (EIP-2930 y
          posteriores), la blob fee y los blob hashes (EIP-4844), la authorization list
          (EIP-7702) y los valores de firma <C>v</C>, <C>r</C> y <C>s</C> se parsean pero no se
          muestran; la firma se usa para recuperar el remitente.
        </P>
        <SubSection title="Chain ID y EIP-155">
          <P>
            Las transacciones tipadas llevan el chain id como campo. Una transacción legacy lo
            codifica en el valor <C>v</C> de la firma: <C>v = chainId * 2 + 35</C> o{" "}
            <C>+ 36</C>. El ejemplo tiene <C>v = 0x25</C> (37), así que es la cadena 1. Una
            transacción legacy firmada antes de EIP-155, con un <C>v</C> de 27 o 28, no tiene
            chain id; es válida en todas las cadenas que todavía aceptan ese tipo de transacciones,
            y el campo <strong>Chain ID</strong> queda vacío.
          </P>
        </SubSection>
      </Section>

      <Section title="Casos límite y errores">
        <List>
          <Item>
            <strong>Las comisiones a cero se muestran.</strong> viem omite una comisión a cero en
            la transacción parseada, pero la herramienta sigue mostrando todos los campos de
            comisión del tipo: una priority fee de 0 aparece como <C>0 gwei</C> y un gas price
            legacy de 0 aparece como <C>0</C>.
          </Item>
          <Item>
            <strong>Creación de contratos.</strong> Una transacción sin destinatario despliega un
            contrato: <strong>Dirección de destino</strong> queda vacía y <strong>Datos</strong>{" "}
            contiene el init code.
          </Item>
          <Item>
            <strong>Destinatario con checksum.</strong> El destinatario está codificado en
            minúsculas, y la herramienta lo muestra en su forma con checksum EIP-55, igual que la{" "}
            <ToolLink id="address-checksum" locale="es">herramienta de checksum de direcciones</ToolLink>.
          </Item>
          <Item>
            <strong>No es una transacción.</strong> Una entrada que no se puede parsear muestra el
            propio mensaje de viem después de <C>Error:</C>. Para <C>0x1234</C> es{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, porque <C>0x12</C>{" "}
            no es un byte de tipo conocido. Una transacción truncada enumera los atributos que le
            faltan.
          </Item>
          <Item>
            <strong>Un hash de transacción no es una transacción.</strong> El hash de 32 bytes que
            muestran los exploradores no se puede decodificar; necesitas los bytes serializados
            completos.
          </Item>
          <Item>
            <strong>Transacciones blob con sidecars.</strong> Una transacción EIP-4844 en su forma
            de red lleva blobs, commitments y proofs después del payload firmado. El hash solo
            cubre la transacción firmada, así que la herramienta la hashea sin los sidecars.
          </Item>
          <Item>
            <strong>Firma no válida.</strong> Si los valores de la firma no permiten recuperar el
            remitente, por ejemplo con una <C>r</C> fuera del orden de la curva, el hash se sigue
            mostrando y <strong>Dirección de origen</strong> queda vacía con{" "}
            <C>No se pudo recuperar el remitente:</C> seguido del motivo.
          </Item>
        </List>
      </Section>

      <Section title="Cómo se obtienen el remitente y el hash">
        <P>
          El hash de la transacción es el keccak256 de los bytes firmados serializados. La
          herramienta <ToolLink id="keccak-hash" locale="es">Hash Keccak-256</ToolLink> en modo
          Hex da el mismo valor para el ejemplo de EIP-155,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. El remitente
          se recupera a partir de la firma sobre el payload sin firmar, que es lo que hace la
          herramienta con viem:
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
          En ethers v6, <C>Transaction.from(raw)</C> parsea los bytes y expone <C>from</C> y{" "}
          <C>hash</C> en las transacciones firmadas.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Busca la función que hay detrás de los cuatro primeros bytes del calldata con el{" "}
          <ToolLink id="method-id-finder" locale="es">buscador de method ID</ToolLink>, y
          decodifica los argumentos que siguen con el{" "}
          <ToolLink id="abi-encoder" locale="es">codificador y decodificador ABI</ToolLink>.
          Convierte cantidades de wei y gwei con el{" "}
          <ToolLink id="eth-unit-converter" locale="es">convertidor de unidades ETH</ToolLink>. Si
          una transacción falló on-chain, el{" "}
          <ToolLink id="revert-reason-decoder" locale="es">decodificador de motivos de revert</ToolLink>{" "}
          explica por qué. Tienes más herramientas en las{" "}
          <PageLink href="/?category=web3" locale="es">herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo decodifico una transacción de Ethereum en bruto?",
      answer:
        "Pega la cadena hex 0x en el decodificador y pulsa Decodificar transacción. Parsea la lista RLP o el sobre tipado con parseTransaction de viem y muestra el tipo, el chain id, el destinatario, el valor, el calldata, el nonce, el gas limit y los campos de comisión, además del remitente y el hash de la transacción si está firmada. En código, parseTransaction de viem o Transaction.from de ethers hacen lo mismo.",
    },
    {
      question: "¿Cómo sabe el decodificador cuál es la dirección From?",
      answer:
        "Una transacción serializada no tiene campo from: el remitente se recupera a partir de la firma con recoverTransactionAddress de viem, igual que Transaction.from(raw).from de ethers. Una transacción sin firmar no tiene firma, así que el decodificador no muestra ni remitente ni hash para ella.",
    },
    {
      question: "¿Cómo sé de qué tipo es una transacción en bruto?",
      answer:
        "Mira el primer byte. 0x01 es EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 y 0x04 EIP-7702. Un primer byte de 0xc0 o mayor indica una lista RLP legacy. El decodificador muestra el tipo como legacy, eip2930, eip1559, eip4844 o eip7702.",
    },
    {
      question: "¿Cómo obtengo el hash de la transacción a partir del hex en bruto?",
      answer:
        "El hash es el keccak256 de la transacción firmada serializada completa. El decodificador lo muestra como Hash de la transacción para cualquier transacción firmada; en código, llama a keccak256(raw) en viem.",
    },
    {
      question: "¿El decodificador de transacciones envía mi transacción a algún sitio?",
      answer:
        "No. El parseo se ejecuta en tu navegador y la herramienta no hace ninguna petición de red. Tampoco puede difundir la transacción ni comprobar si se minó.",
    },
  ],
};
