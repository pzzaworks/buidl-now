import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Nur Großbuchstaben", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Nur Großbuchstaben", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Nur Kleinbuchstaben", "0xde709f2102306220921060314715629080e2fb77"],
  ["Nur Kleinbuchstaben", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Gemischt", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Gemischt", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Gemischt", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Gemischt", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55-Prüfsummen-Konverter für Adressen",
  features: [
    "Wandelt jede gültige Ethereum-Adresse in ihre EIP-55-Prüfsummenform in gemischter Schreibweise um",
    "Zeigt dir, ob die eingefügte Adresse bereits eine korrekte Prüfsumme hatte",
    "Markiert eine Adresse in gemischter Schreibweise mit falscher Prüfsumme, ein Hinweis auf einen Tippfehler",
    "Akzeptiert Eingaben in Klein-, Groß- und gemischter Schreibweise und entfernt umgebende Leerzeichen",
    "Lehnt Eingaben ab, die nicht aus 0x plus 40 Hex-Zeichen bestehen",
    "Kopier-Button für das Ergebnis mit Prüfsumme",
    "Läuft im Browser mit viems getAddress, ohne Netzwerkanfrage",
  ],
  body: (
    <>
      <Section title="Prüfsumme einer Ethereum-Adresse berechnen">
        <P>
          Füge eine Adresse in <strong>Ethereum-Adresse</strong> ein und klicke auf{" "}
          <strong>In Prüfsumme konvertieren</strong>. Das Tool antwortet mit einer von vier
          Meldungen:
        </P>
        <List>
          <Item>
            <strong>Bereits im korrekten Prüfsummenformat (EIP-55)</strong>: Was du eingefügt
            hast, ist exakt die Prüfsummenform, Zeichen für Zeichen.
          </Item>
          <Item>
            <strong>In Prüfsummenformat konvertiert (EIP-55)</strong>: Du hast eine Adresse nur
            in Klein- oder nur in Großbuchstaben eingefügt, die keine Prüfsumme trägt. Die
            Prüfsummenform erscheint in <strong>Prüfsummen-Adresse (EIP-55)</strong> mit einem
            Kopier-Button.
          </Item>
          <Item>
            <strong>Ungültige Prüfsumme: Die Groß- und Kleinschreibung entspricht nicht EIP-55</strong>:
            Du hast eine Adresse in gemischter Schreibweise eingefügt, deren Schreibweise aber
            nicht der EIP-55-Form entspricht. Das Tool zeigt trotzdem die EIP-55-Form der
            eingegebenen Zeichen an, mit einer Warnung, die Adresse vor der Verwendung zu
            bestätigen.
          </Item>
          <Item>
            <strong>Ungültige Ethereum-Adresse</strong>: Die Eingabe ist nicht <C>0x</C>, gefolgt
            von genau 40 Hex-Zeichen.
          </Item>
        </List>
        <P>
          Leerzeichen und Zeilenumbrüche um die Adresse werden entfernt. Davon abgesehen muss
          die Eingabe ein kleingeschriebenes <C>0x</C> gefolgt von den 40 Hex-Zeichen sein: Ein
          fehlendes Präfix, ein großes <C>0X</C>, eine gekürzte Adresse oder ein ENS-Name wie{" "}
          <C>vitalik.eth</C> ergeben alle <strong>Ungültige Ethereum-Adresse</strong>. Wenn du
          das Feld bearbeitest, wird das vorherige Ergebnis gelöscht, und{" "}
          <strong>Zurücksetzen</strong> leert alles.
        </P>
      </Section>

      <Section title="Das Ergebnis lesen: ohne Prüfsumme oder mit falscher Prüfsumme">
        <P>
          Alle drei Eingaben unten sind dieselben 20 Bytes, und jede zeigt{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> als EIP-55-Form. Unterscheiden
          lassen sie sich an der Meldung:
        </P>
        <Table
          head={["Eingabe", "Meldung"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "In Prüfsummenformat konvertiert (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "In Prüfsummenformat konvertiert (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Ungültige Prüfsumme: Die Groß- und Kleinschreibung entspricht nicht EIP-55"],
          ]}
        />
        <P>
          Die ersten beiden tragen überhaupt keine Prüfsumme, ihre Umwandlung ist also der
          Normalfall. Laut EIP-55 sind sie gültig, nur eben ungeschützt. Die dritte ist in
          gemischter Schreibweise mit umgedrehtem letzten Buchstaben, genau das, was eine
          Prüfsumme erkennen soll: Die Adresse enthält vielleicht einen Tippfehler oder wurde
          von Hand bearbeitet. Schick kein Geld dorthin, bevor du sie an der ursprünglichen
          Quelle bestätigt hast, und kopiere die unter der Warnung angezeigte EIP-55-Form nicht
          als Korrektur, denn sie ändert nur die Schreibweise der eingegebenen Zeichen.
        </P>
      </Section>

      <Section title="So funktioniert EIP-55">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> versteckt eine Prüfsumme
          in der Groß- und Kleinschreibung der Hex-Adresse, sodass die Adresse gleich lang und
          mit Software kompatibel bleibt, die die Schreibweise ignoriert:
        </P>
        <List ordered>
          <Item>Schreib die 40 Hex-Zeichen kleingeschrieben, ohne das <C>0x</C>.</Item>
          <Item>Hashe diesen Text (die ASCII-Zeichen, nicht die 20 Bytes) mit Keccak-256.</Item>
          <Item>
            Ist an einer Position das Adresszeichen ein Buchstabe von <C>a</C> bis <C>f</C> und
            das Hash-Nibble an derselben Position 8 oder größer, wird der Buchstabe
            großgeschrieben. Ziffern ändern sich nie.
          </Item>
        </List>
        <P>Für den Testvektor des EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="Erste 10 Zeichen">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Im Schnitt hat eine Adresse 15 Buchstaben, also 15 Prüfbits. Das EIP beziffert die
          Wahrscheinlichkeit, dass eine vertippte Adresse trotzdem durchgeht, auf 0,0247 %. Da
          nur Buchstaben die Prüfung tragen, hat eine Adresse, deren Hash zufällig nur Klein-
          oder nur Großbuchstaben ergibt, trotzdem eine korrekte Prüfsumme; die eigenen Vektoren
          des EIP enthalten solche Fälle, und das Tool meldet sie alle als bereits mit
          Prüfsumme versehen:
        </P>
        <Table head={["Art", "EIP-55-Testvektor"]} rows={vectors} />
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Kleinschreibung für falsch halten.</strong> Eine komplett kleingeschriebene
            Adresse ist gültig; sie hat nur keine Prüfsumme, die sie schützt. Die Umwandlung
            fügt diesen Schutz für alle hinzu, die sie als Nächstes kopieren.
          </Item>
          <Item>
            <strong>Annehmen, die Schreibweise gehöre zur Adresse.</strong> Die Prüfsumme ändert
            on-chain nichts. <C>0x5aaeb6...</C> und <C>0x5aAeb6...</C> sind dasselbe Konto.
          </Item>
          <Item>
            <strong>Eine fest kodierte Adresse in Solidity einfügen.</strong> Der Compiler lehnt
            ein Adressliteral ab, das nicht in Prüfsummenform vorliegt, wandle es also zuerst
            hier um.
          </Item>
          <Item>
            <strong>Zur Validierung die falsche Bibliotheksfunktion nutzen.</strong> In viem ist{" "}
            <C>isAddress</C> standardmäßig strikt und gibt bei einer kaputten Prüfsumme in
            gemischter Schreibweise false zurück, während <C>getAddress</C> stillschweigend die
            korrigierte Form zurückgibt. Dieses Tool vergleicht deine Eingabe mit{" "}
            <C>getAddress</C> und markiert stattdessen die Abweichung. In ethers v6 wirft{" "}
            <C>getAddress</C> bei einer Eingabe in gemischter Schreibweise mit falscher
            Prüfsumme einen Fehler.
          </Item>
          <Item>
            <strong>Chain-spezifische Prüfsummen.</strong> Einige Netzwerke nutzen{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, das die Chain-ID
            in den Hash einbezieht. Dieses Tool berechnet nur reines EIP-55.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Datenschutz und verwandte Tools">
        <P>
          Die Umwandlung läuft in deinem Browser mit viems <C>getAddress</C>. Das Tool stellt
          keine Netzwerkanfrage und speichert nicht, was du einfügst, es prüft also nie, ob eine
          Adresse existiert oder Guthaben hat.
        </P>
        <P>
          Um den Keccak-256-Hash selbst zu berechnen, nutze das Tool{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash</ToolLink>. Um die Adresse zu
          einem Schlüssel zu ermitteln, nutze{" "}
          <ToolLink id="private-key-to-address" locale="de">Private Key zu Adresse</ToolLink>;
          um einen ENS-Namen in eine Adresse aufzulösen, nutze den{" "}
          <ToolLink id="ens-resolver" locale="de">ENS-Resolver</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist eine EIP-55-Prüfsummenadresse?",
      answer:
        "Es ist eine Ethereum-Adresse in gemischter Schreibweise, bei der die Groß- oder Kleinschreibung jedes Buchstabens eine Prüfsumme kodiert. Ein Buchstabe wird großgeschrieben, wenn das passende Nibble des Keccak-256-Hashes der kleingeschriebenen Adresse 8 oder größer ist. Wallets nutzen das, um Tippfehler vor einer Überweisung zu erkennen.",
    },
    {
      question: "Wie prüfe ich, ob eine Ethereum-Adresse eine gültige Prüfsumme hat?",
      answer:
        "Füge sie in das Tool ein und klicke auf In Prüfsumme konvertieren. Bereits im korrekten Prüfsummenformat heißt, dass die Schreibweise stimmt. Ungültige Prüfsumme heißt, dass eine Adresse in gemischter Schreibweise falsch geschrieben ist, bestätige sie also an ihrer Quelle. In Prüfsummenformat konvertiert heißt, dass die Eingabe nur aus Klein- oder nur aus Großbuchstaben bestand und keine Prüfsumme zum Prüfen hatte.",
    },
    {
      question: "Ist eine kleingeschriebene Ethereum-Adresse gültig?",
      answer:
        "Ja. Die kleingeschriebene Form und die Prüfsummenform zeigen auf dasselbe Konto. Die kleingeschriebene trägt einfach keine Prüfsumme, ein Tippfehler darin lässt sich also nicht erkennen. Das Tool wandelt sie in die Prüfsummenform um.",
    },
    {
      question: "Warum wird meine Adresse als ungültig angezeigt?",
      answer:
        "Das Tool braucht ein kleingeschriebenes Präfix 0x, gefolgt von genau 40 Hex-Zeichen. Leerzeichen um die Adresse werden entfernt, aber ein fehlendes oder großes Präfix 0X, eine gekürzte Adresse oder ein ENS-Name werden abgelehnt.",
    },
  ],
};
