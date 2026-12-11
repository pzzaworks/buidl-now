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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS-Namensauflöser",
  features: [
    "Löst einen .eth-Namen oder Subnamen auf Mainnet in seine Ethereum-Adresse auf",
    "Namensnormalisierung nach ENSIP-15 vor der .eth-Prüfung und der Abfrage",
    "Klare Fehlermeldung mit Begründung für Namen, die die Normalisierung nicht bestehen",
    "Abfrage über den Universal Resolver, der auch Wildcard-Subnamen auflöst",
    "Fallback über drei öffentliche Ethereum-RPC-Endpunkte",
    "Optionale eigene RPC-URL, direkt aus dem Browser abgefragt, mit aktiviertem CCIP-Read",
    "Ergebnis mit EIP-55-Prüfsumme und Kopier-Button",
  ],
  body: (
    <>
      <Section title="Einen ENS-Namen in eine Adresse auflösen">
        <P>
          Tippe einen Namen wie <C>vitalik.eth</C> in <strong>ENS-Name</strong> ein und klick auf{" "}
          <strong>Adresse auflösen</strong>. Das Tool liest den Ethereum-Adresseintrag des Namens
          auf Mainnet und zeigt ihn unter <strong>Aufgelöste Ethereum-Adresse</strong> an, mit
          EIP-55-Prüfsumme und fertig zum Kopieren. Für <C>vitalik.eth</C> ist das{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          Die Antwort sind Live-Daten: Es ist die Adresse, die der Besitzer des Namens gerade im
          Resolver eingetragen hat, und der Besitzer kann sie jederzeit ändern. Löse den Namen
          direkt vor dem Senden von Geld erneut auf und vergleich die vollständige Adresse, nicht
          nur die ersten und letzten paar Zeichen.
        </P>
        <P>
          Das Tool macht nur die Vorwärtsauflösung: Name zu Ethereum-Adresse. Es sucht weder den
          primären Namen einer Adresse (Reverse Resolution) noch Avatare, Text-Records oder
          Adressen für andere Chains.
        </P>
      </Section>

      <Section title="Wie die ENS-Auflösung funktioniert">
        <P>
          Der <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> speichert Namen in
          einem Registry-Contract auf dem Ethereum-Mainnet. Jeder Name zeigt auf einen
          Resolver-Contract, und der Resolver hält die Records: die Ethereum-Adresse, Adressen auf
          anderen Chains, Text-Records und so weiter. On-Chain wird ein Name über seinen Namehash
          identifiziert, ein rekursives keccak256 seiner Labels, deshalb zählt die exakte
          Schreibweise jedes Labels.
        </P>
        <P>
          Das Tool nutzt <C>getEnsAddress</C> von viem, das einen einzigen Aufruf an den{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>{" "}
          sendet. Dieser Contract findet den richtigen Resolver für den Namen, einschließlich des
          Wildcard-Resolvers eines Elternnamens (
          <Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) für Subnamen ohne eigenen
          Eintrag, und liefert den Adresseintrag zurück.
        </P>
        <SubSection title="Namensnormalisierung (ENSIP-15)">
          <P>
            Vor der Abfrage wird der Name nach{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext> normalisiert, denselben
            Regeln, die auch die ENS-App und Wallets anwenden. Die Normalisierung schreibt
            Buchstaben klein und bildet gleichwertige Zeichen auf eine Form ab, deshalb werden{" "}
            <C>Vitalik.eth</C> und <C> vitalik.eth </C> beide als <C>vitalik.eth</C> aufgelöst und{" "}
            <C>nick.ETH</C> als <C>nick.eth</C>: Die Endung <C>.eth</C> wird nach der
            Normalisierung geprüft. Namen, die sich nicht normalisieren lassen, können nie
            registriert werden, deshalb lehnt das Tool sie ohne Netzwerkanfrage ab und zeigt den
            Grund an, zum Beispiel{" "}
            <C>Ungültiger ENS-Name, die ENSIP-15-Normalisierung schlägt fehl: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Eingabe", "Normalisiert", "Warum"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Buchstaben werden kleingeschrieben"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Auch die Endung wird kleingeschrieben"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Ein Unterstrich ist am Anfang eines Labels erlaubt"],
              [<C key="i">a_b.eth</C>, "Ungültig", <>Überall sonst nicht: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Ungültig", <>Leeres Label: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Ungültig", <>Leerzeichen sind nicht erlaubt: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Offchain-Namen (CCIP-Read)">
          <P>
            Manche Namen speichern ihre Records außerhalb des Mainnets: Der Resolver antwortet mit
            einem{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>-Fehler{" "}
            <C>OffchainLookup</C>, der dem Client sagt, welche Gateway-URL er fragen soll. Namen
            unter <C>base.eth</C> funktionieren zum Beispiel so. Die Standardabfrage läuft auf
            einem Server und folgt diesen Gateway-URLs nicht, deshalb scheitert ein solcher Name mit{" "}
            <strong>ENS-Name konnte nicht aufgelöst werden</strong>. Füg eine eigene RPC-URL hinzu
            (siehe unten), um ihn aufzulösen: Diese Abfrage läuft in deinem Browser mit
            eingeschaltetem CCIP-Read.
          </P>
        </SubSection>
      </Section>

      <Section title="Eigenen RPC-Endpunkt verwenden">
        <P>
          Öffne <strong>Erweiterte Einstellungen</strong> und füge einen Endpunkt für das
          Ethereum-Mainnet in <strong>Benutzerdefinierte RPC-URL (optional)</strong> ein, zum
          Beispiel einen von deinem Node-Provider mit deinem API-Schlüssel. Mit einer eigenen URL
          nutzt das Tool seine Server-Route überhaupt nicht: Dein Browser schickt die Anfrage
          direkt an deinen Endpunkt, folgt CCIP-Read-Gateway-Abfragen und gibt nach einem Timeout
          von 10 Sekunden und einem Wiederholungsversuch auf. Der Endpunkt muss ein
          Ethereum-Mainnet-RPC sein, weil ENS-Namen auf Mainnet liegen; ein Testnet- oder
          L2-Endpunkt löst sie nicht auf. Dein Browser muss ihn aufrufen dürfen, ein Endpunkt, der
          Cross-Origin-Anfragen blockiert, zeigt also{" "}
          <strong>ENS-Name konnte nicht aufgelöst werden</strong>.
        </P>
      </Section>

      <Section title="Fehlermeldungen und ihre Bedeutung">
        <Table
          head={["Meldung", "Ursache"]}
          rows={[
            ["Bitte gib einen ENS-Namen ein", "Das Feld ist leer."],
            [
              "ENS-Name muss auf .eth enden",
              <>
                Der normalisierte Name endet nicht auf <C>.eth</C>, zum Beispiel{" "}
                <C>vitalik.com</C> oder einfach <C>vitalik</C>. DNS-Namen wie <C>.com</C> oder{" "}
                <C>.xyz</C> werden nicht unterstützt. Groß- und Kleinschreibung spielt keine Rolle:{" "}
                <C>nick.ETH</C> wird akzeptiert.
              </>,
            ],
            [
              "Ungültiger ENS-Name, die ENSIP-15-Normalisierung schlägt fehl: ...",
              "Der Name enthält ein Zeichen oder Label, das ENSIP-15 nicht erlaubt; der Grund folgt nach dem Doppelpunkt. Es wird keine Anfrage gesendet.",
            ],
            [
              "ENS-Name ist zu lang (höchstens 253 Zeichen)",
              "Der Name ist länger, als ein DNS-Name sein darf. Es wird keine Anfrage gesendet.",
            ],
            [
              "ENS-Name nicht gefunden oder nicht registriert",
              "Der Name hat keinen Ethereum-Adresseintrag oder ist nicht registriert.",
            ],
            [
              "ENS-Name konnte nicht aufgelöst werden",
              "Alle RPC-Endpunkte sind fehlgeschlagen oder in einen Timeout gelaufen, der eigene RPC war nicht erreichbar, oder der Name braucht eine Offchain-Abfrage (CCIP-Read) und es ist kein eigener RPC gesetzt.",
            ],
          ]}
        />
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Einem ähnlich aussehenden Namen vertrauen.</strong> Die Normalisierung bildet
            gleichwertige Zeichen ab, kann dir aber nicht sagen, ob ein Name, den du bekommen hast,
            der ist, den du meinst. Prüf die Schreibweise und gleich die aufgelöste Adresse mit einer
            Quelle ab, der du vertraust.
          </Item>
          <Item>
            <strong>Annehmen, die Adresse sei dauerhaft.</strong> Der Besitzer eines Namens oder
            seines Elternnamens kann ihn woandershin zeigen lassen, und ein abgelaufener Name kann
            von jemand Neuem registriert werden.
          </Item>
          <Item>
            <strong>Adresseintrag und Besitzer verwechseln.</strong> Die Adresse, auf die ein Name
            auflöst, ist ein Record, den der Besitzer setzt; sie muss nicht die eigene Wallet des
            Besitzers sein.
          </Item>
          <Item>
            <strong>Reverse Resolution erwarten.</strong> Dass ein Name auf eine Adresse auflöst,
            heißt nicht, dass diese Adresse den Namen als ihren primären Namen gesetzt hat.
          </Item>
        </List>
      </Section>

      <Section title="Datenschutz: Dieses Tool stellt Netzwerkanfragen">
        <P>
          Um einen Namen aufzulösen, braucht es Daten von Ethereum, deshalb läuft dieses Tool,
          anders als die meisten Buidl Now!-Tools, nicht nur in deinem Browser:
        </P>
        <List>
          <Item>
            <strong>Ohne eigenen RPC</strong> schickt dein Browser den Namen an eine Server-Route
            von Buidl Now!, die öffentliche Ethereum-RPC-Endpunkte abfragt (PublicNode, 1RPC und
            dRPC, in dieser Reihenfolge), bis einer antwortet. Diese Provider sehen den Namen als
            Teil eines <C>eth_call</C>. Die Route akzeptiert nie eine RPC-URL aus der Anfrage und
            folgt keinen CCIP-Read-Gateways.
          </Item>
          <Item>
            <strong>Mit eigenem RPC</strong> läuft nichts über den Server von Buidl Now!: Dein
            Browser ruft deinen Endpunkt direkt auf und, bei Offchain-Namen, die Gateway-URL, auf
            die der Resolver des Namens verweist. Dein API-Schlüssel bleibt in deinem Browser.
          </Item>
        </List>
      </Section>

      <Section title="ENS-Namen im Code auflösen">
        <P>Die Abfrage des Tools ist der Standardaufruf von viem:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          In ethers v6 liefert <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> dieselbe
          Adresse. Normalisiere Nutzereingaben immer, bevor du einen Namen hashst oder auflöst,
          sonst passt der Namehash nicht zum registrierten.
        </P>
        <P>
          Um eine eingefügte Adresse zu prüfen, nutze das{" "}
          <ToolLink id="address-checksum" locale="de">Adress-Prüfsummen-Tool</ToolLink>. Um zu
          verifizieren, dass eine signierte Nachricht von der aufgelösten Adresse stammt, nutze den{" "}
          <ToolLink id="signature-verifier" locale="de">Signatur-Verifizierer</ToolLink>. Weitere
          Tools findest du bei den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie finde ich die Ethereum-Adresse eines ENS-Namens?",
      answer:
        "Tippe den .eth-Namen in den Resolver und klick auf „Adresse auflösen“. Das Tool normalisiert den Namen nach ENSIP-15, fragt den ENS Universal Resolver auf dem Ethereum-Mainnet nach seinem Ethereum-Adresseintrag und zeigt die Adresse mit Prüfsumme an. Für vitalik.eth ist das 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Warum heißt es bei meinem ENS-Namen „nicht gefunden“?",
      answer:
        "Der Name hat keinen Ethereum-Adresseintrag oder ist nicht registriert. Auch ein registrierter Name, dessen Besitzer nie einen Adresseintrag gesetzt hat, liefert „nicht gefunden“. Ein Name mit Zeichen, die die ENSIP-15-Normalisierung nicht bestehen, etwa ein Leerzeichen oder ein Unterstrich, der nicht am Anfang eines Labels steht, bekommt stattdessen einen eigenen Fehler „Ungültiger ENS-Name“ mit Begründung.",
    },
    {
      question: "Warum lassen sich base.eth und andere Offchain-Namen nicht auflösen?",
      answer:
        "Ihre Records liegen außerhalb des Mainnets und werden über ein CCIP-Read-Gateway nach EIP-3668 abgerufen. Die Standardabfrage des Tools über den Server folgt keinen Gateway-URLs, füge also unter „Erweiterte Einstellungen“ eine RPC-URL für das Ethereum-Mainnet hinzu: Diese Abfrage läuft in deinem Browser mit aktiviertem CCIP-Read.",
    },
    {
      question: "Schickt der ENS-Resolver meine Anfrage an einen Server?",
      answer:
        "Ohne eigenen RPC ja: Der Name geht an eine Server-Route von Buidl Now!, die öffentliche Ethereum-RPC-Provider abfragt. Mit einer eigenen RPC-URL fragt dein Browser diesen Endpunkt direkt ab, und nichts läuft über den Server von Buidl Now!.",
    },
    {
      question: "Kann sich die Adresse eines ENS-Namens ändern?",
      answer:
        "Ja. Die Adresse ist ein Record, den der Besitzer des Namens jederzeit ändern kann, und ein abgelaufener Name kann von jemand anderem registriert werden. Löse den Namen direkt vor dem Senden von Geld erneut auf.",
    },
  ],
};
