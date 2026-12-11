import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39-Mnemonic-Generator und -Validator",
  features: [
    "BIP39-Mnemonics mit 12, 15, 18, 21 oder 24 Wörtern generieren",
    "Entropie aus crypto.getRandomValues",
    "Vollständige englische BIP39-Wortliste mit 2048 Wörtern",
    "Wortanzahl, unbekannte Wörter und die SHA-256-Prüfsumme validieren",
  ],
  body: (
    <>
      <Section title="Eine BIP39-Mnemonic generieren oder validieren">
        <P>
          Das Tool hat zwei Modi. <strong>Generieren</strong> holt frische Zufallsentropie über{" "}
          <C>crypto.getRandomValues</C> des Browsers und kodiert sie als Phrase mit 12, 15, 18, 21
          oder 24 Wörtern aus der offiziellen englischen Liste mit 2048 Wörtern.{" "}
          <strong>Validieren</strong> prüft eine eingefügte Phrase und sagt dir genau, was daran
          nicht stimmt:
        </P>
        <List>
          <Item>
            <strong>Wortanzahl</strong>: BIP39 definiert nur 12, 15, 18, 21 und 24 Wörter, daher
            wird eine Phrase mit 13 Wörtern vor allem anderen abgelehnt.
          </Item>
          <Item>
            <strong>Unbekannte Wörter</strong>: Jedes Wort muss auf der englischen Liste stehen.
            Ein Tippfehler wie <C>yelow</C> wird namentlich gemeldet.
          </Item>
          <Item>
            <strong>Prüfsumme</strong>: Wenn alle Wörter existieren, berechnet das Tool die
            SHA-256-Prüfsumme neu. Vertauscht man die letzten beiden Wörter von{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>,
            bleiben zwar nur echte Wörter übrig, aber diese Prüfung schlägt fehl.
          </Item>
        </List>
        <P>
          Groß-/Kleinschreibung und zusätzliche Leerzeichen oder Zeilenumbrüche werden ignoriert.
          Die Phrase wird in deinem Browser verarbeitet; das Tool sendet und speichert sie nicht.
          Trotzdem solltest du alles, was du in eine Webseite tippst, als offengelegt betrachten:
          Nutze diese Seite für Test-Wallets, Entwicklungs-Fixtures und zum Lernen, aber niemals
          für eine Seed-Phrase, die echtes Guthaben hält.
        </P>
      </Section>

      <Section title="Wie BIP39 funktioniert">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          verwandelt Zufallsbytes in Wörter, die ein Mensch aufschreiben kann:
        </P>
        <List ordered>
          <Item>Erzeuge ENT Bit Entropie, ein Vielfaches von 32 zwischen 128 und 256.</Item>
          <Item>
            Hashe die Entropie mit SHA-256 und nimm die ersten ENT / 32 Bit als Prüfsumme (4 Bit
            bei 128 Bit Entropie, 8 Bit bei 256 Bit).
          </Item>
          <Item>Hänge die Prüfsumme an die Entropie an und teile das Ergebnis in 11-Bit-Gruppen.</Item>
          <Item>
            Jede Gruppe ist eine Zahl von 0 bis 2047, ein Index in die Wortliste: 0 ist{" "}
            <C>abandon</C>, 2047 ist <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Wörter", "Entropie (ENT)", "Prüfsumme (CS)", "Bits gesamt"]}
          rows={[
            ["12", "128 Bit", "4 Bit", "132"],
            ["15", "160 Bit", "5 Bit", "165"],
            ["18", "192 Bit", "6 Bit", "198"],
            ["21", "224 Bit", "7 Bit", "231"],
            ["24", "256 Bit", "8 Bit", "264"],
          ]}
        />
        <P>
          Die Prüfsumme steckt im letzten Wort. In einer Phrase mit 12 Wörtern trägt dieses Wort
          7 Bit Entropie und 4 Prüfsummenbits, daher ergeben, sobald die ersten 11 Wörter
          feststehen, nur 2<sup>7</sup> = 128 der 2048 Wörter eine gültige Phrase. In einer Phrase
          mit 24 Wörtern hat das letzte Wort 3 Entropiebits und 8 Prüfsummenbits, es bleiben also
          8 gültige Möglichkeiten. Deshalb ist eine Phrase aus 12 von Hand gewählten Wörtern fast
          immer ungültig, und deshalb endet der Testvektor mit lauter Nullen auf <C>about</C>{" "}
          statt auf einem zwölften <C>abandon</C>:
        </P>
        <Pre label="BIP39-Testvektor">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Eine Wallet streckt die Phrase anschließend mit PBKDF2-HMAC-SHA512 zu einem Seed: Das
          Passwort ist die Mnemonic, der Salt ist der String <C>mnemonic</C>, gefolgt von einer
          optionalen Passphrase, und die Funktion läuft 2048 Iterationen, um einen Seed mit 512
          Bit (64 Byte) zu erzeugen. Diese Seite hört bei der Mnemonic auf; sie berechnet keine
          Seeds und nimmt keine Passphrase entgegen. Die Ergebnisse des Generators stimmen mit den
          24 englischen Vektoren der Referenzimplementierung überein (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), die die Tests des Tools einzeln prüfen.
        </P>
      </Section>

      <Section title="Von der Mnemonic zu Adressen">
        <P>
          Eine Mnemonic wird über den Seed und einen Ableitungspfad zu Adressen. Für Ethereum ist
          der übliche Pfad <C>m/44&apos;/60&apos;/0&apos;/0/0</C>: Purpose 44 (BIP44), Coin-Type
          60 (Ether), Account 0, die externe Chain 0 und der Adressindex 0. Der Apostroph
          kennzeichnet einen gehärteten Schritt. Erhöhe die letzte Zahl für die nächste Adresse
          derselben Wallet.
        </P>
        <Table
          head={["Pfad", "Adresse für die Testphrase mit lauter Nullen"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Um{" "}
          <ToolLink id="multi-chain-address-deriver" locale="de">
            Adressen aus einer Mnemonic abzuleiten
          </ToolLink>
          , nutze den Multi-Chain-Adress-Ableiter: Er nimmt eine Phrase mit 12 oder 24 Wörtern und
          einen Pfad entgegen und zeigt die EVM-Adresse, die auf Ethereum, BSC, Polygon, Arbitrum,
          Optimism, Avalanche und Base dieselbe ist. Er prüft die Prüfsumme nicht, validiere die
          Phrase also zuerst hier; ein vertipptes, aber existierendes Wort liefert trotzdem eine
          Adresse, nur für eine andere Wallet. Wenn du bereits einen rohen Private Key hast,
          überspringt das Tool{" "}
          <ToolLink id="private-key-to-address" locale="de">
            Private Key zu Adresse
          </ToolLink>{" "}
          den Mnemonic-Schritt.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Sicherheitsregeln für Seed-Phrasen">
        <List>
          <Item>
            Eine Seed-Phrase ist die Wallet. Wer sie sieht, kann jedes Asset auf jeder daraus
            abgeleiteten Adresse bewegen, auf jeder Chain.
          </Item>
          <Item>
            Tippe nur Testphrasen in Websites ein, auch in diese. Erzeuge die Phrase einer echten
            Wallet auf einer Hardware-Wallet oder einem Offline-Rechner und schreibe sie auf Papier
            oder Metall, nicht in eine Notiz-App oder ein Cloud-Dokument.
          </Item>
          <Item>
            Gib eine Phrase niemals an Support-Mitarbeiter, Airdrop-Seiten oder Browser-Pop-ups
            weiter. Kein seriöser Dienst fragt danach.
          </Item>
          <Item>
            Erfinde keine Phrase, indem du selbst Wörter auswählst. Menschliche Entscheidungen
            haben wenig Entropie, und das letzte Wort würde die Prüfsumme fast nie bestehen.
          </Item>
          <Item>
            Eine Phrase, die in eine Webseite, einen Chat oder einen Screenshot gelangt ist, gilt
            als verbrannt: Verschiebe das Guthaben in eine neue Wallet.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie prüfe ich, ob eine Seed-Phrase gültig ist?",
      answer:
        "Stelle das Tool auf Validieren, füge die Phrase ein und drücke Mnemonic validieren. Es prüft, ob es 12, 15, 18, 21 oder 24 Wörter sind, ob jedes Wort auf der englischen BIP39-Liste steht und ob die SHA-256-Prüfsumme passt. Mach das nur mit Testphrasen, niemals mit einer Phrase, die echtes Guthaben hält.",
    },
    {
      question: "Was ist eine BIP39-Prüfsumme?",
      answer:
        "Das sind die ersten ENT/32 Bit des SHA-256-Hashes der Entropie, die angehängt werden, bevor die Bits in Wörter aufgeteilt werden: 4 Bit bei einer Phrase mit 12 Wörtern und 8 Bit bei einer mit 24 Wörtern. Eine Wallet berechnet sie beim Import neu, daher fallen die meisten Tippfehler und vertauschten Wörter auf, bevor du die falsche Wallet wiederherstellst.",
    },
    {
      question: "Warum sind in einer Phrase mit 12 Wörtern nur manche letzten Wörter gültig?",
      answer:
        "Das letzte Wort enthält 7 Bit Entropie und die 4 Prüfsummenbits, und die Prüfsumme hängt von der gesamten Entropie davor ab. Stehen die ersten 11 Wörter fest, ergeben nur 128 der 2048 Wörter eine passende Prüfsumme. In einer Phrase mit 24 Wörtern trägt das letzte Wort 8 Prüfsummenbits, daher passen nur 8 Wörter.",
    },
    {
      question: "Was ist der Unterschied zwischen 12 und 24 Wörtern?",
      answer:
        "Eine Phrase mit 12 Wörtern kodiert 128 Bit Entropie plus eine 4-Bit-Prüfsumme, eine Phrase mit 24 Wörtern 256 Bit plus eine 8-Bit-Prüfsumme. Beide liegen heute weit jenseits von Brute Force; 24 Wörter bieten mehr Reserve, dafür musst du mehr Wörter sichern. BIP39 definiert außerdem 15, 18 und 21 Wörter, und dieses Tool generiert alle fünf Größen.",
    },
    {
      question: "Wie wandle ich eine Mnemonic in eine Ethereum-Adresse um?",
      answer:
        "Die Phrase wird mit PBKDF2-HMAC-SHA512 in einen 512-Bit-Seed umgewandelt, dann wird entlang eines Pfads ein BIP32-Schlüssel abgeleitet, für die erste Ethereum-Adresse meist m/44'/60'/0'/0/0. Diese Seite macht diesen Schritt nicht; der Multi-Chain-Adress-Ableiter auf dieser Website erledigt ihn, mit mnemonicToAccount von viem.",
    },
    {
      question: "Ist es sicher, meine Seed-Phrase online einzugeben?",
      answer:
        "Nein. Dieses Tool verarbeitet die Phrase in deinem Browser und sendet oder speichert sie nicht, aber jede Webseite, Browser-Erweiterung oder Malware auf deinem Rechner könnte trotzdem mitlesen, was du tippst. Nutze Online-Tools nur mit Testphrasen und bewahre echte Seed-Phrasen auf einer Hardware-Wallet oder offline auf.",
    },
  ],
};
