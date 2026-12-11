import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Event-Topic-Rechner (topic0)",
  features: [
    "Vollständiger 32-Byte-topic0-Hash aus einer Event-Signatur oder einer vollständigen Solidity-Deklaration",
    "Zeigt die kanonische Signatur, die gehasht wurde",
    "Aktualisiert sich beim Tippen, mit einem Berechnen-Button zum Neuberechnen",
    "Funktioniert für jedes Event, auch mit Tupel- und Array-Parametern",
    "Topic mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Ein Event-Topic berechnen">
        <P>
          Tippe die Event-Signatur, zum Beispiel <C>Transfer(address,address,uint256)</C>, oder
          füge die Deklaration aus dem Contract, etwa{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, in das
          Feld <strong>Event-Signatur</strong> ein. Beim Tippen zeigt das Feld{" "}
          <strong>Kanonische Signatur</strong> den String, der gehasht wird, und das Feld{" "}
          <strong>Event-Topic (Topic0 - 32 Bytes)</strong> zeigt das Topic, jeweils mit
          Kopier-Button. <strong>Berechnen</strong> rechnet neu, und{" "}
          <strong>Zurücksetzen</strong> leert alles.
        </P>
        <P>
          Eine Eingabe, die sich nicht parsen lässt, zeigt statt eines Topics einen Fehler. Ein
          bloßer Name wie <C>Transfer</C> ergibt{" "}
          <em>
            Keine gültige Event-Signatur. Verwende eine Form wie Transfer(address,address,uint256)
            oder event Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          Die Signatur wird mit{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem von viem</Ext> geparst und
          mit <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> in deinem
          Browser gehasht. Es wird keine Netzwerkanfrage gestellt.
        </P>
      </Section>

      <Section title="Was topic0 ist">
        <P>
          Jedes Log, das ein EVM-Contract ausgibt, trägt bis zu vier 32-Byte-
          <strong>Topics</strong> und ein <strong>data</strong>-Feld. Für ein normales (nicht
          anonymes) Solidity-Event legt die{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            ABI-Spezifikation
          </Ext>{" "}
          den Keccak-256-Hash der Event-Signatur in topic0 ab, die <C>indexed</C>-Parameter in die
          Topics 1 bis 3 und die übrigen Parameter ABI-kodiert in data. Ein ERC-20-Transfer von
          10^18 Basiseinheiten von <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> an{" "}
          <C>0x1111111111111111111111111111111111111111</C> sieht so aus:
        </P>
        <Pre label="ERC-20-Transfer-Log">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Nodes indexieren Topics, deshalb fragst du über topic0 nach „jedem Transfer-Event“, ohne
          jedes Log lesen zu müssen. Anders als ein Function-Selector, der nur die ersten 4 Bytes
          behält, ist das Topic der vollständige 32-Byte-Hash.
        </P>
        <SubSection title="Indexierte Parameter und anonyme Events">
          <List>
            <Item>
              Ein nicht anonymes Event kann bis zu drei <C>indexed</C>-Parameter haben. Ein{" "}
              <C>anonymous</C>-Event hat überhaupt kein topic0 und kann vier indexieren, was auch
              heißt, dass es sich nicht nach Signatur filtern lässt.
            </Item>
            <Item>
              Ein indexierter Werttyp (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) wird links auf 32 Bytes aufgefüllt gespeichert, wie in topics[1]
              oben.
            </Item>
            <Item>
              Ein indexierter Referenztyp (<C>string</C>, <C>bytes</C>, Arrays, Structs) wird als
              Keccak-256-Hash seines Werts gespeichert, das Original lässt sich also nicht aus dem
              Log zurücklesen. Ein indexierter <C>string</C> mit dem Inhalt <C>hello</C> ergibt das
              Topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, das auch das{" "}
              <ToolLink id="keccak-hash" locale="de">Keccak-256-Tool</ToolLink> für diesen Text
              liefert.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topics gängiger Token-Events">
        <Table
          caption="topic0 von ERC-20-, ERC-721- und ERC-1155-Events"
          head={["Event-Signatur", "Standards", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          <C>Transfer</C> von ERC-20 und ERC-721 hat dieselbe Signatur und damit dasselbe topic0.
          Der Unterschied liegt darin, was indexiert wird: ERC-721 indexiert die Token-ID, sein
          Transfer-Log hat also vier Topics und leere data, während das von ERC-20 drei Topics und
          den Betrag in data hat. Prüf die Anzahl der Topics, bevor du ein Log dekodierst, das nur
          über topic0 gefunden wurde.
        </P>
      </Section>

      <Section title="Die kanonische Signatur, die die ABI hasht">
        <P>
          topic0 ist der Hash der kanonischen Signatur: der Event-Name und die durch Kommas
          getrennten Parametertypen, ohne Schlüsselwort <C>event</C>, ohne <C>indexed</C>, ohne
          Parameternamen und ohne Leerzeichen. Die Deklaration als rohen Text zu hashen, ergibt
          einen anderen, nutzlosen Hash; der Text{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> hasht zu{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. Das Tool parst
          die Eingabe deshalb und baut zuerst die kanonische Signatur nach, sodass all diese
          Eingaben <C>Transfer(address,address,uint256)</C> und das korrekte Topic{" "}
          <C>0xddf252ad...523b3ef</C> ergeben:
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
            <C>Transfer(address,address,uint)</C>, weil <C>uint</C> zu <C>uint256</C> erweitert
            wird
          </Item>
        </List>
        <P>
          Auch Inline-Tupel werden aufgelöst: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          wird zu <C>OrderFilled((address,uint256)[],bytes32)</C>, Topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          Das Tool sieht deine Typdefinitionen nicht, ein über seinen Namen geschriebenes Struct
          wie in <C>event Deposited(Order order)</C> ergibt also{" "}
          <em>
            Unbekannter Typ &quot;Order&quot;. Schreibe ein Struct als Tupel seiner Feldtypen, etwa
            (address,uint256), und ein Enum als uint8.
          </em>{" "}
          Schreib auch Contract-Typen als <C>address</C>. Eine <C>function</C>- oder{" "}
          <C>error</C>-Deklaration wird mit einem Hinweis auf das Function-Selector-Tool abgelehnt.
          Beim Namen zählt weiterhin Groß- und Kleinschreibung.
        </P>
      </Section>

      <Section title="Logs nach Topic filtern">
        <P>
          Mit rohem JSON-RPC übergibst du Topics an{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          nach Position. <C>null</C> passt auf alles, und ein Adress-Topic ist die auf 32 Bytes
          aufgefüllte Adresse. Dieser Filter liefert Transfer-Logs, bei denen der Absender{" "}
          <C>0xd8dA...6045</C> ist:
        </P>
        <Pre label="eth_getLogs-Parameter">{`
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
          viem berechnet das Topic für dich, und sein <C>toEventSelector</C> akzeptiert auch eine
          vollständige Deklaration, die es vor dem Hashen normalisiert:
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
          In Solidity stellt ein nicht anonymes Event sein Topic als <C>Transfer.selector</C>{" "}
          bereit, ein <C>bytes32</C>. In ethers v6 liefert{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C> denselben Hash, hasht den Text
          aber unverändert und braucht deshalb die kanonische Form; kopiere sie aus dem Feld{" "}
          <strong>Kanonische Signatur</strong>.
        </P>
        <P>
          Um die nicht indexierten Werte in den data eines Logs zu dekodieren, füge sie zusammen mit
          ihren Typen in den <ToolLink id="abi-encoder" locale="de">ABI-Decoder</ToolLink> ein.
          Für die 4-Byte-Selektoren von Funktionen und Errors nutze den{" "}
          <ToolLink id="function-selector" locale="de">Function-Selector-Rechner</ToolLink>.
          Weitere Tools findest du bei den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist topic0 in einem Ethereum-Log?",
      answer:
        "Bei einem nicht anonymen Solidity-Event ist topic0 der Keccak-256-Hash der kanonischen Signatur des Events, etwa Transfer(address,address,uint256). Er bestimmt, um welches Event es sich bei einem Log handelt, sodass du Logs danach filtern kannst. Indexierte Parameter folgen in den Topics 1 bis 3.",
    },
    {
      question: "Was ist das Topic des ERC-20-Transfer-Events?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, der keccak256-Hash von Transfer(address,address,uint256). Transfer von ERC-721 hat dieselbe Signatur und dasselbe topic0, indexiert aber die Token-ID, seine Logs haben also vier statt drei Topics.",
    },
    {
      question: "Warum passt mein Event-Topic nicht zu den Logs?",
      answer:
        "Prüf die kanonische Signatur, die das Tool anzeigt. Weicht sie vom Event im Contract ab, ist ein Typ falsch: Ein Struct muss als Tupel seiner Feldtypen geschrieben werden und ein Contract-Typ als address. Berechnet dein Code das Topic selbst, muss er genau diesen kanonischen String hashen; das Schlüsselwort event, indexed, Parameternamen und Leerzeichen ändern alle den Hash.",
    },
    {
      question: "Warum kann ich einen indexierten String nicht aus einem Log lesen?",
      answer:
        "Indexierte Referenztypen wie string, bytes, Arrays und Structs werden als Keccak-256-Hash ihres Werts gespeichert, weil ein Topic nur 32 Bytes hat. Du kannst prüfen, ob ein Log zu einem bekannten Wert passt, indem du ihn hashst, aber du kannst den Wert nicht aus dem Topic zurückgewinnen.",
    },
    {
      question: "Haben anonyme Events ein topic0?",
      answer:
        "Nein. Ein anonymes Event speichert seinen Signatur-Hash nicht, alle seine Topics sind also indexierte Parameter, und es kann vier statt drei indexieren. Es lässt sich nicht nach Event-Signatur filtern.",
    },
  ],
};
