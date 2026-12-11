import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Calculadora de topic de evento (topic0)",
  features: [
    "Hash topic0 completo de 32 bytes a partir de la firma de un evento o de una declaración Solidity completa",
    "Muestra la firma canónica que se ha hasheado",
    "Se actualiza mientras escribes, con un botón Calcular para volver a calcular",
    "Funciona con cualquier evento, incluidos los parámetros de tupla y de array",
    "Copia el topic con un clic",
  ],
  body: (
    <>
      <Section title="Calcula el topic de un evento">
        <P>
          Escribe la firma del evento, por ejemplo <C>Transfer(address,address,uint256)</C>, o pega
          la declaración del contrato, como{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, en el
          campo <strong>Firma del evento</strong>. Mientras escribes, el campo{" "}
          <strong>Firma canónica</strong> muestra la cadena que se hashea y el campo{" "}
          <strong>Topic del evento (Topic0 - 32 bytes)</strong> muestra el topic, cada uno con un
          botón de copiar. <strong>Calcular</strong> vuelve a calcular y{" "}
          <strong>Restablecer</strong> lo borra todo.
        </P>
        <P>
          Una entrada que no se puede analizar muestra un error en lugar de un topic. Un nombre
          suelto como <C>Transfer</C> da{" "}
          <em>
            No es una firma de evento válida. Usa una forma como Transfer(address,address,uint256)
            o event Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          La firma se analiza con{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem de viem</Ext> y se hashea
          con <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> en tu
          navegador. No se hace ninguna petición de red.
        </P>
      </Section>

      <Section title="Qué es topic0">
        <P>
          Cada log que emite un contrato de la EVM lleva hasta cuatro <strong>topics</strong> de
          32 bytes y un campo <strong>data</strong>. Para un evento Solidity normal (no anónimo),
          la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            especificación de la ABI
          </Ext>{" "}
          pone el hash Keccak-256 de la firma del evento en topic0, los parámetros{" "}
          <C>indexed</C> en los topics 1 a 3 y el resto de parámetros, codificados con la ABI, en
          data. Una transferencia ERC-20 de 10^18 unidades base de{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> a{" "}
          <C>0x1111111111111111111111111111111111111111</C> tiene este aspecto:
        </P>
        <Pre label="Log Transfer de ERC-20">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Los nodos indexan los topics, así que topic0 es la forma de pedir «todos los eventos
          Transfer» sin leer cada log. A diferencia de un selector de función, que solo conserva
          los primeros 4 bytes, el topic es el hash completo de 32 bytes.
        </P>
        <SubSection title="Parámetros indexados y eventos anónimos">
          <List>
            <Item>
              Un evento no anónimo puede tener hasta tres parámetros <C>indexed</C>. Un evento{" "}
              <C>anonymous</C> no tiene topic0 y puede indexar cuatro, lo que también significa que
              no se puede filtrar por firma.
            </Item>
            <Item>
              Un tipo de valor indexado (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) se guarda rellenado por la izquierda hasta 32 bytes, como en
              topics[1] más arriba.
            </Item>
            <Item>
              Un tipo de referencia indexado (<C>string</C>, <C>bytes</C>, arrays, structs) se
              guarda como el hash Keccak-256 de su valor, así que el original no se puede recuperar
              del log. Un <C>string</C> indexado que contiene <C>hello</C> es el topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, que es lo
              que da la{" "}
              <ToolLink id="keccak-hash" locale="es">
                herramienta Keccak-256
              </ToolLink>{" "}
              para ese texto.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topics de eventos de token habituales">
        <Table
          caption="topic0 de eventos ERC-20, ERC-721 y ERC-1155"
          head={["Firma del evento", "Estándares", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          <C>Transfer</C> de ERC-20 y de ERC-721 tienen la misma firma y, por tanto, el mismo
          topic0. La diferencia está en lo que se indexa: ERC-721 indexa el id del token, así que su
          log Transfer tiene cuatro topics y data vacío, mientras que el de ERC-20 tiene tres
          topics y la cantidad en data. Comprueba el número de topics antes de decodificar un log
          que solo has emparejado por topic0.
        </P>
      </Section>

      <Section title="La firma canónica que hashea la ABI">
        <P>
          topic0 es el hash de la firma canónica: el nombre del evento y los tipos de los
          parámetros separados por comas, sin la palabra clave <C>event</C>, sin <C>indexed</C>,
          sin nombres de parámetros y sin espacios. Hashear la declaración como texto tal cual da un
          hash distinto e inútil; el texto{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> da el hash{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. Por eso la
          herramienta primero analiza la entrada y reconstruye la firma canónica, de modo que
          todas estas dan <C>Transfer(address,address,uint256)</C> y el topic correcto{" "}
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
            <C>Transfer(address,address,uint)</C>, porque <C>uint</C> se expande a{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Las tuplas en línea también se expanden: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          se convierte en <C>OrderFilled((address,uint256)[],bytes32)</C>, con el topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          La herramienta no puede ver tus definiciones de tipos, así que un struct escrito por su
          nombre, como en <C>event Deposited(Order order)</C>, da{" "}
          <em>
            Tipo desconocido &quot;Order&quot;. Escribe un struct como una tupla con los tipos de sus
            campos, por ejemplo (address,uint256), y un enum como uint8.
          </em>{" "}
          Escribe también los tipos de contrato como <C>address</C>. Una declaración{" "}
          <C>function</C> o <C>error</C> se rechaza con una indicación hacia la herramienta de
          selector de funciones. El nombre sigue distinguiendo entre mayúsculas y minúsculas.
        </P>
      </Section>

      <Section title="Filtra logs por topic">
        <P>
          Con JSON-RPC directo, pasa los topics a{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          por posición. <C>null</C> coincide con cualquier valor, y un topic de dirección es la
          dirección rellenada hasta 32 bytes. Este filtro devuelve los logs Transfer cuyo remitente
          es <C>0xd8dA...6045</C>:
        </P>
        <Pre label="Parámetros de eth_getLogs">{`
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
          viem calcula el topic por ti, y su <C>toEventSelector</C> también acepta una declaración
          completa, que normaliza antes de hashear:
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
          En Solidity, un evento no anónimo expone su topic como <C>Transfer.selector</C>, un{" "}
          <C>bytes32</C>. En ethers v6, <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          devuelve el mismo hash, pero hashea el texto tal cual, así que necesita la forma
          canónica; cópiala del campo <strong>Firma canónica</strong>.
        </P>
        <P>
          Para decodificar los valores no indexados de data en un log, pégalo en el{" "}
          <ToolLink id="abi-encoder" locale="es">
            decodificador ABI
          </ToolLink>{" "}
          con sus tipos. Para los selectores de 4 bytes de funciones y errores, usa la{" "}
          <ToolLink id="function-selector" locale="es">
            calculadora de selectores de función
          </ToolLink>
          . Tienes más herramientas en las{" "}
          <PageLink href="/?category=web3" locale="es">
            herramientas para desarrolladores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es topic0 en un log de Ethereum?",
      answer:
        "Para un evento Solidity no anónimo, topic0 es el hash Keccak-256 de la firma canónica del evento, como Transfer(address,address,uint256). Identifica qué evento es un log, así que puedes filtrar los logs por él. Los parámetros indexados van a continuación, en los topics 1 a 3.",
    },
    {
      question: "¿Cuál es el topic del evento Transfer de ERC-20?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, el hash keccak256 de Transfer(address,address,uint256). Transfer de ERC-721 tiene la misma firma y el mismo topic0, pero indexa el id del token, así que sus logs tienen cuatro topics en lugar de tres.",
    },
    {
      question: "¿Por qué el topic de mi evento no coincide con los logs?",
      answer:
        "Revisa la firma canónica que muestra la herramienta. Si es distinta del evento del contrato, hay un tipo incorrecto: un struct se debe escribir como una tupla con los tipos de sus campos y un tipo de contrato como address. Si tu código calcula el topic por su cuenta, debe hashear exactamente esa cadena canónica; la palabra clave event, indexed, los nombres de los parámetros y los espacios cambian el hash.",
    },
    {
      question: "¿Por qué no puedo leer un string indexado de un log?",
      answer:
        "Los tipos de referencia indexados, como string, bytes, arrays y structs, se guardan como el hash Keccak-256 de su valor, porque un topic solo ocupa 32 bytes. Puedes comprobar si un log coincide con un valor conocido hasheándolo, pero no puedes recuperar el valor a partir del topic.",
    },
    {
      question: "¿Los eventos anónimos tienen topic0?",
      answer:
        "No. Un evento anónimo no guarda el hash de su firma, así que todos sus topics son parámetros indexados y puede indexar cuatro en lugar de tres. No se puede filtrar por la firma del evento.",
    },
  ],
};
