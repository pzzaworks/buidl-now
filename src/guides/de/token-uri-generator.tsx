import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT-Token-URI-Generator",
  features: [
    "IPFS-CIDv1, berechnet aus dem SHA-256 deiner Metadaten, mit Gateway-URLs",
    "ar://-Platzhalter im Arweave-Format und Base64-Data-URI (data:application/json;base64)",
    "Die Speichertyp-Buttons schalten zwischen den Ausgaben für IPFS, Arweave und Data-URI um",
    "UTF-8-Kodierung, damit Akzentbuchstaben und Emojis erhalten bleiben",
    "Prüft, ob sich das JSON parsen lässt und name, description und image enthält",
    "Kopier-Buttons an jeder Ausgabe",
  ],
  body: (
    <>
      <Section title="Was der Generator erzeugt">
        <P>
          Füge deine Metadaten in <strong>NFT-Metadaten-JSON</strong> ein und klicke auf{" "}
          <strong>URIs generieren</strong>. Das JSON muss sich parsen lassen und <C>name</C>,{" "}
          <C>description</C> und <C>image</C> enthalten, sonst erhältst du „Ungültiges JSON-Format“ oder
          „Metadaten müssen mindestens enthalten: name, description und image“. Das Tool formatiert das
          JSON mit 2 Leerzeichen Einrückung, zeigt es als <strong>Metadaten-Vorschau</strong> an und berechnet
          jede Ausgabe aus genau diesen Bytes (UTF-8, ohne abschließenden Zeilenumbruch). Die{" "}
          <strong>Speichertyp</strong>-Buttons legen fest, welche Ausgabe angezeigt wird:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: die <C>ipfs://</C>-URI, die CID und Gateway-URLs auf ipfs.io,
            dweb.link, Pinata und 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: eine <C>ar://</C>-URI und ihre <C>https://arweave.net/</C>-URL.
          </Item>
          <Item>
            <strong>Data URI</strong>: die Metadaten selbst als <strong>Base64-Data-URI</strong>.
          </Item>
        </List>
        <P>
          Ein Umschalten nach dem Generieren erfordert keinen neuen Durchlauf. Alles wird in deinem Browser berechnet, und das
          Tool sagt das auch: „Lokal in deinem Browser berechnet: Nichts wird hochgeladen oder gepinnt.“ Für
          diese Metadaten:
        </P>
        <Pre label="Eingabe">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Ausgabe">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Wie die Kennungen berechnet werden">
        <P>
          Die CID ist eine CIDv1 mit dem Codec <C>raw</C> und einem SHA-256-Multihash, geschrieben in base32 (sie
          beginnt mit <C>bafkrei</C>). Genau das liefert <C>ipfs add --cid-version=1</C> für eine Datei bis
          256 KiB, was nahezu jede Metadatendatei abdeckt: Das Tool liefert{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> für eine leere Datei, denselben
          Wert wie IPFS. Ein Pinning-Dienst kann für dieselbe Datei trotzdem eine andere CID zurückgeben, wenn er
          CIDv0 (<C>Qm...</C>) verwendet, die Datei in einen UnixFS-Knoten verpackt oder anders aufteilt, also trage die
          CID, die dein Dienst zurückgibt, im Contract ein. Eine Gateway-URL funktioniert erst, wenn die Datei
          irgendwo gepinnt ist.
        </P>
        <P>
          Der Arweave-Wert ist nur ein Platzhalter im richtigen Format: 43 base64url-Zeichen des
          SHA-256 der Metadaten. Eine echte Arweave-Transaktions-ID ist der Hash der signierten Upload-Transaktion
          und existiert daher erst nach dem Hochladen; ersetze den Platzhalter durch sie. Da beide
          Werte aus einem echten Hash stammen, ergibt jede Änderung am JSON, selbst das Umstellen von Zeichen,
          andere Kennungen.
        </P>
      </Section>

      <Section title="Formate von Token-URIs">
        <P>
          Eine Token-URI ist der String, den <C>tokenURI(tokenId)</C> in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (bzw. <C>uri(id)</C> in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>) zurückgibt. Sie verweist auf das Metadaten-JSON,
          das Wallets und Marktplätze von dort abrufen.
        </P>
        <Table
          caption="Schemata für Token-URIs"
          head={["Schema", "Form", "Woher die Kennung stammt"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>Der Hash des Inhalts: Eine CIDv0 beginnt mit <C>Qm</C> (46 base58-Zeichen), eine CIDv1 mit <C>bafy</C> für eine UnixFS-Datei oder ein Verzeichnis und mit <C>bafkrei</C> für einen Raw-Block</>,
            ],
            ["IPFS-Gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Jedes HTTP-Gateway, das dieselbe CID ausliefert"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "Die 43 Zeichen lange ID der Upload-Transaktion; ausgeliefert unter https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "Die Metadaten selbst, in der URI kodiert"],
          ]}
        />
        <P>
          Eine CID wird aus den Bytes der Datei berechnet, ändert sich also, sobald sich ein Byte des JSON ändert; siehe{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">Content Addressing in der IPFS-Dokumentation</Ext>.
          Der Inhalt ist erst erreichbar, wenn du ihn mit <C>ipfs add</C>, einem lokalen IPFS-Knoten oder einem
          Pinning-Dienst hinzufügst. Eine Arweave-ID entsteht beim Upload zu{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Data-URIs folgen{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Die Data-URI on-chain verwenden">
        <P>
          Die Data-URI ist das Base64 des JSON so, wie die Vorschau es zeigt, mit 2 Leerzeichen eingerückt. Ein
          Contract kann sie direkt zurückgeben, wodurch die Metadaten on-chain bleiben, auf Kosten von Speicher-Gas.
          Die meisten On-Chain-Kollektionen bauen den String stattdessen in <C>tokenURI</C> zusammen, statt ihn zu speichern:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          Pretty-Printing fügt Bytes hinzu, die du on-chain bezahlst; minifiziere das JSON mit dem{" "}
          <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink>, wenn du es speicherst. Für Dateien auf
          IPFS ist das übliche Muster eine Basis-URI wie <C>ipfs://&lt;CID&gt;/</C> plus die Token-ID, und genau
          das macht <C>ERC721</C> von OpenZeppelin, wenn du <C>_baseURI()</C> überschreibst.
        </P>
      </Section>

      <Section title="Grenzfälle">
        <List>
          <Item>
            <strong>Nicht-ASCII-Text.</strong> Die Data-URI kodiert das JSON vor dem Base64 als UTF-8, sodass ein
            Name wie <C>Café 🚀</C> unverändert zurückdekodiert wird. Die CID und der Arweave-Platzhalter werden
            aus denselben UTF-8-Bytes berechnet.
          </Item>
          <Item>
            <strong>Rate Limits von Gateways.</strong> Öffentliche Gateways wie ipfs.io und dweb.link drosseln
            intensive Nutzung und antworten mit HTTP 429. Pinning-Anbieter bieten eigene dedizierte Gateways an.
          </Item>
          <Item>
            <strong>Gateways in Contracts.</strong> Speichere <C>ipfs://</C>-URIs, keine Gateway-URLs. Ein
            Gateway kann verschwinden, während jeder Client eine <C>ipfs://</C>-URI über das Gateway auflösen kann,
            dem er vertraut.
          </Item>
          <Item>
            <strong>Pinning.</strong> IPFS-Inhalte bleiben nur verfügbar, solange irgendein Knoten sie vorhält. Pinne
            deine Metadaten und Bilder über einen Dienst oder deinen eigenen Knoten.
          </Item>
        </List>
      </Section>

      <Section title="Datenschutz">
        <P>
          Alles läuft in deinem Browser: Das Tool kodiert das JSON lokal, stellt keine Netzwerkanfrage
          und lädt nichts zu IPFS oder Arweave hoch. Bevor du die echten Dateien hochlädst, prüfe das JSON mit
          dem <ToolLink id="nft-metadata-validator" locale="de">NFT-Metadaten-Validator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ist die CID aus diesem Tool ein echter IPFS-Hash?",
      answer:
        "Sie ist eine echte CIDv1 (Codec raw, SHA-256) der Metadaten so, wie die Vorschau sie zeigt, in deinem Browser berechnet, und stimmt mit dem überein, was ipfs add --cid-version=1 für eine Datei bis 256 KiB zurückgibt. Nichts wird hochgeladen oder gepinnt, und ein Pinning-Dienst mit CIDv0 oder anderen Einstellungen gibt für dieselbe Datei eine andere CID zurück, also verwende die CID, die dein Dienst dir liefert. Der Arweave-Wert ist bis zum Upload nur ein korrekt formatierter Platzhalter.",
    },
    {
      question: "Welches Format hat eine NFT-Token-URI?",
      answer:
        "Meist ipfs://<CID>/<file>, eine https://-URL, ar://<transaction ID> für Arweave oder data:application/json;base64,<base64 JSON> für on-chain gespeicherte Metadaten. tokenURI(tokenId) des Contracts gibt diesen String zurück, und Clients rufen das JSON darüber ab.",
    },
    {
      question: "Wie speichere ich NFT-Metadaten vollständig on-chain?",
      answer:
        "Gib aus tokenURI eine Data-URI zurück: Kodiere das Metadaten-JSON in Base64 und stelle data:application/json;base64, voran. Contracts bauen das JSON meist in tokenURI zusammen und kodieren es mit einer Base64-Bibliothek wie der von OpenZeppelin, statt einen festen String zu speichern.",
    },
    {
      question: "Unterstützt die Data-URI Akzentbuchstaben und Emojis?",
      answer:
        "Ja. Das Tool kodiert das JSON vor dem Base64 als UTF-8-Bytes, sodass jeder Unicode-Text unverändert zurückdekodiert wird. JSON-Text ist per Definition UTF-8 (RFC 8259), und genau das erwarten Clients, die die URI dekodieren.",
    },
  ],
};
