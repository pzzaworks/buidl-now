import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Konverter von Blocknummer zu Timestamp",
  features: [
    "Den Timestamp einer Blocknummer schätzen",
    "Die Blocknummer zu einem Unix-Timestamp oder Datum schätzen",
    "Blockzeiten für Ethereum, Polygon, BSC, Arbitrum und Optimism",
    "Eingebauter aktueller Referenzblock pro Chain oder ein eigener Referenzpunkt",
    "Akzeptiert Zahlen mit Tausendertrennzeichen",
    "Blöcke pro Tag für die gewählte Chain",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Die Zeit eines Blocks oder den Block zu einer Zeit schätzen">
        <P>
          Wähle unter <strong>Chain auswählen</strong> eine Chain und dann einen Modus:{" "}
          <strong>Block → Timestamp</strong> oder <strong>Timestamp → Block</strong>. Gib die{" "}
          <strong>Blocknummer</strong> (oder einen <strong>Ziel-Timestamp (Unix)</strong> bzw.
          ein <strong>Zieldatum</strong>) ein und klicke auf <strong>Konvertieren</strong>. Das
          Ergebnis zeigt den geschätzten Block oder Unix-Timestamp, das Datum in der Zeitzone
          deines Browsers mit der ISO-8601-UTC-Form darunter, die Blöcke pro Tag und die
          verwendete Blockzeit.
        </P>
        <P>
          Das Tool fragt die Chain nicht ab. Es multipliziert eine feste Blockzeit pro Chain mit
          dem Abstand zu einem Referenzpunkt, einem Block, dessen Timestamp bekannt ist:
        </P>
        <Pre label="Formeln">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Lässt du <strong>Referenzblock</strong> und <strong>Referenz-Timestamp</strong> leer,
          nutzt das Tool einen aktuellen Block der gewählten Chain, dessen Header-Timestamp
          eingebaut ist, und ein Hinweis unter dem Ergebnis nennt ihn. Füll beide Felder aus, um
          stattdessen deine eigene Referenz zu verwenden; nur eines auszufüllen ist ein Fehler.
        </P>
        <Table
          caption="Blockzeiten und eingebaute Referenzen"
          head={["Chain", "Verwendete Blockzeit", "Blöcke pro Tag", "Eingebaute Referenz"]}
          rows={[
            ["Ethereum", "12 s", "7.200", "Block 26.600.000 bei 1796908139"],
            ["Polygon", "1,5 s", "57.600", "Block 98.800.000 bei 1796905507"],
            ["BSC", "0,45 s", "192.000", "Block 138.000.000 bei 1796666834"],
            ["Arbitrum", "0,25 s", "345.600", "Block 530.000.000 bei 1796360537"],
            ["Optimism", "2 s", "43.200", "Block 160.000.000 bei 1795598777"],
          ]}
        />
        <P>
          Zahlenfelder akzeptieren Tausendertrennzeichen, sodass <C>20,000,000</C>,{" "}
          <C>20_000_000</C> und <C>20 000 000</C> alle Block 20.000.000 bedeuten. Alles andere,
          was keine ganze Zahl ist, etwa <C>20abc</C> oder <C>1,0000</C>, wird mit einer
          Fehlermeldung abgelehnt. Ein Wechsel der Chain oder des Modus löscht das Ergebnis,
          behält aber, was du eingetippt hast, einschließlich des Referenzpunkts. Alles wird in
          deinem Browser berechnet, und nichts von deinen Eingaben wird irgendwohin gesendet.
        </P>
      </Section>

      <Section title="Ein durchgerechnetes Beispiel und wie weit es abweicht">
        <P>
          Ethereum-Block 20.000.000 hat den Header-Timestamp <C>1717281407</C>. Mit diesem als
          Referenz ergibt sich für Block 21.000.000:
        </P>
        <Pre label="Block → Timestamp, Ethereum">{`
Reference Block      20000000
Reference Timestamp  1717281407
Block Number         21000000

Unix Timestamp       1729281407
ISO:                 2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          Der echte Timestamp von Block 21.000.000 ist <C>1729345547</C>, also 64.140 Sekunden
          (fast 18 Stunden) später. Ethereum hat alle 12 Sekunden einen Slot, aber manche Slots
          bekommen keinen Block, daher dauern eine Million Blöcke länger als 12 Millionen
          Sekunden. In umgekehrter Richtung ergibt der echte Timestamp <C>1729345547</C> den
          Block <C>21.005.345</C> statt 21.000.000.
        </P>
        <P>
          Der Fehler wächst mit dem Abstand zur Referenz. Bei leeren Referenzfeldern zählt
          derselbe Timestamp vom eingebauten Block 26.600.000 zurück und landet bei Block{" "}
          <C>20.969.784</C>, und Block 18.000.000 ergibt <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641.244 Sekunden (etwa 7,4 Tage) nach seinem echten Timestamp{" "}
          <C>1693066895</C>. Für alte Blöcke gibst du eine Referenz nahe an deinem Ziel an. Die
          Chains weichen außerdem aus eigenen Gründen ab:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> erzeugt Blöcke, wenn Transaktionen eintreffen, nicht nach
            einem festen Takt, daher sind 0,25 Sekunden nur ein grober Durchschnitt. Die{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              Doku zu Blocknummern und Zeit
            </Ext>{" "}
            erklärt außerdem, warum <C>block.number</C> in einem Contract dort eine
            Ethereum-Blocknummer zurückgibt.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> und <strong>Polygon</strong> haben ihre
            Blockintervalle in früheren Hard Forks verkürzt (BSC startete mit 3 Sekunden, Polygon
            mit etwa 2), daher gilt die aktuelle Blockzeit nicht für ältere Blöcke. Nutze einen
            Referenzpunkt nahe an deinem Ziel.
          </Item>
          <Item>
            <strong>Ethereum</strong> hatte vor The Merge (Block 15.537.394) Proof-of-Work-Blöcke
            mit im Schnitt etwa 13 Sekunden. Halte die Referenz auf derselben Seite dieses Blocks
            wie dein Ziel.
          </Item>
        </List>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Jetzt verwenden klicken, ohne den passenden Block.</strong>{" "}
            <strong>Jetzt verwenden</strong> füllt nur den Referenz-Timestamp mit der aktuellen
            Zeit. Der Referenzblock muss die neueste Blocknummer der Chain zu diesem Zeitpunkt
            sein, aus einem Explorer oder von einem Node; ist nur eines der beiden Felder
            ausgefüllt, fragt das Tool nach dem anderen.
          </Item>
          <Item>
            <strong>Millisekunden statt Sekunden.</strong> Block-Timestamps sind Unix-Sekunden,
            für aktuelle Daten 10 Ziffern. Ein 13-stelliger Wert aus JavaScripts{" "}
            <C>Date.now()</C> ist in Millisekunden.
          </Item>
          <Item>
            <strong>Eine Referenz von einer anderen Chain.</strong> Der Referenzpunkt muss von
            der Chain stammen, die unter <strong>Chain auswählen</strong> gewählt ist; eine
            Blocknummer der einen Chain bedeutet auf einer anderen nichts.
          </Item>
        </List>
        <P>
          Ein <strong>Zieldatum</strong> wird als Mitternacht UTC gelesen: <C>2024-10-19</C> wird
          zu <C>1729296000</C>, was mit der Referenz Block 20.000.000 von oben den Block{" "}
          <C>21.001.216</C> ergibt. Blockschätzungen werden abgerundet, und ein Zeitpunkt vor
          dem ersten Block der Chain wird abgelehnt.
        </P>
      </Section>

      <Section title="Den exakten Wert ermitteln">
        <P>
          Jeder Block-Header speichert seinen eigenen Timestamp, wenn du also den echten Wert
          statt einer Schätzung brauchst, frag einen Node. Die JSON-RPC-Methode{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          gibt ihn als Hex zurück, und{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundrys cast</Ext> hat Befehle für
          beide Richtungen:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          Für die Planung ist die Schätzung trotzdem nützlich: wie viele Blöcke ein Timelock von
          2 Tagen abdeckt oder ungefähr wann eine Governance-Abstimmung, die bei einem bestimmten
          Block endet, schließt. Um das Unix-Ergebnis in andere Formate umzuwandeln, nutze den{" "}
          <ToolLink id="epoch-converter" locale="de">Unix-Timestamp-Konverter</ToolLink>. Für
          Verzögerungen in Sekunden hilft dir der{" "}
          <ToolLink id="timelock-transaction-builder" locale="de">Timelock-Transaction-Builder</ToolLink>{" "}
          dabei, den geplanten Aufruf vorzubereiten.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich eine Ethereum-Blocknummer in ein Datum um?",
      answer:
        "Für eine exakte Antwort lies den Block-Header: eth_getBlockByNumber gibt seinen Timestamp in Unix-Sekunden zurück. Für eine Schätzung gib den Block in diesen Konverter ein; er rechnet auf Ethereum 12 Sekunden pro Block, ausgehend von einem eingebauten aktuellen Block oder von einem Referenzblock samt Timestamp, den du eingibst.",
    },
    {
      question: "Wie viele Blöcke werden pro Tag erzeugt?",
      answer:
        "Mit den Blockzeiten, die dieses Tool verwendet: 7.200 auf Ethereum (12 s), 57.600 auf Polygon (1,5 s), 192.000 auf BSC (0,45 s), 345.600 auf Arbitrum (0,25 s) und 43.200 auf Optimism (2 s). Die echten Zahlen weichen ab, weil Ethereum manche Slots auslässt und Arbitrum Blöcke bei Bedarf erzeugt.",
    },
    {
      question: "Warum weicht die Schätzung vom Block-Explorer ab?",
      answer:
        "Das Tool nimmt an, dass jeder Block genau die Blockzeit der Chain dauert. Echte Chains lassen Slots aus, erzeugen Blöcke unregelmäßig oder haben ihre Blockzeit in einem Hard Fork geändert, daher wächst der Fehler mit dem Abstand zum Referenzblock. Von Block 20.000.000 bis 21.000.000 auf Ethereum liegt die Schätzung etwa 18 Stunden zu früh.",
    },
    {
      question: "Brauche ich einen Referenzblock?",
      answer:
        "Nein. Ohne Referenz zählt das Tool von einem aktuellen Block der gewählten Chain mit bekanntem Header-Timestamp. Für Blöcke oder Daten weit entfernt von diesem Block gibst du für eine bessere Schätzung einen Referenzblock und dessen Timestamp nahe an deinem Ziel an.",
    },
    {
      question: "Ruft der Konverter einen RPC-Node auf?",
      answer:
        "Nein. Er rechnet in deinem Browser mit festen Blockzeiten und dem eingebauten oder eingetippten Referenzpunkt und sendet nichts über das Netzwerk.",
    },
  ],
};
