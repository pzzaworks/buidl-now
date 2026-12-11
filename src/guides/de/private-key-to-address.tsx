import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Private Key zu Ethereum-Adresse",
  features: [
    "Leitet die Ethereum-Adresse mit Prüfsumme aus einem secp256k1-Private-Key ab",
    "Akzeptiert 64 Hex-Zeichen mit oder ohne 0x-Präfix",
    "Maskiertes Schlüsselfeld",
    "Generiert einen zufälligen 32-Byte-Schlüssel mit crypto.getRandomValues",
    "Erklärt ungültige Formate und Schlüssel außerhalb des gültigen Bereichs",
    "Läuft im Browser ohne Netzwerkanfrage",
  ],
  body: (
    <>
      <Section title="Die Adresse eines Private Keys ermitteln">
        <P>
          Füge einen Private Key in <strong>Private Key (Hex)</strong> ein und drücke{" "}
          <strong>In Adresse umwandeln</strong>. Die Adresse erscheint unter{" "}
          <strong>Öffentliche Adresse</strong>, in EIP-55-Prüfsummenform und mit einem
          Kopier-Button. Das Schlüsselfeld ist ein Passwortfeld, der Schlüssel wird auf dem
          Bildschirm also maskiert.
        </P>
        <P>
          <strong>Zufällig generieren</strong> füllt das Feld mit 32 Zufallsbytes aus{" "}
          <C>crypto.getRandomValues</C> des Browsers. Es wandelt sie nicht um: Drücke{" "}
          <strong>In Adresse umwandeln</strong>, um die Adresse zu sehen.{" "}
          <strong>Zurücksetzen</strong> leert Schlüssel und Ergebnis.
        </P>
        <P>
          Probiere es mit dem Demo-Schlüssel 1 aus, dem kleinsten gültigen Private Key. Er ist ein
          trivial zu erratender Demo-Schlüssel: Jeder kann damit signieren, und Bots räumen jedes
          Guthaben, das an seine Adresse gesendet wird, innerhalb von Sekunden ab. Er darf also
          niemals Guthaben halten. Verwende ihn nur zum Lernen und Testen.
        </P>
        <Pre label="Demo-Schlüssel 1 (sende niemals Guthaben dorthin)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Wie die Adresse abgeleitet wird">
        <P>
          Ein Ethereum-Private-Key ist eine 256-Bit-Zahl <C>k</C> mit <C>1 ≤ k &lt; n</C>, wobei{" "}
          <C>n</C> die Ordnung der Kurve{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> ist (SEC 2). Die Adresse
          ergibt sich in drei Schritten:
        </P>
        <List ordered>
          <Item>
            <strong>Public Key.</strong> Multipliziere den Generatorpunkt der Kurve mit <C>k</C>.
            Das Ergebnis ist ein Punkt (x, y), meist unkomprimiert geschrieben als <C>0x04</C>,
            gefolgt vom 32-Byte-x und vom 32-Byte-y.
          </Item>
          <Item>
            <strong>Hash.</strong> Bilde Keccak-256 über die 64 Bytes von x und y, ohne das
            Präfix <C>0x04</C>.
          </Item>
          <Item>
            <strong>Adresse.</strong> Behalte die letzten 20 Bytes des Hashes und schreibe sie mit
            der{" "}
            <ToolLink id="address-checksum" locale="de">
              EIP-55-Prüfsumme
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Schlüssel 1 Schritt für Schritt">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Mit <C>k = 1</C> ist der Public Key der Generatorpunkt selbst, deshalb steht seine
          x-Koordinate, <C>79be667e...</C>, in der Spezifikation von secp256k1.
        </P>
        <P>
          Jeder Schritt ist eine Einbahnstraße. Du kommst vom Schlüssel zur Adresse, aber nicht
          zurück: Eine Adresse verrät weder den Public Key (bis der Account etwas signiert) noch
          den Private Key. Das Tool erledigt alle drei Schritte mit <C>privateKeyToAddress</C> von
          viem.
        </P>
      </Section>

      <Section title="Was das Tool akzeptiert und welche Fehler es anzeigt">
        <Table
          head={["Eingabe", "Ergebnis"]}
          rows={[
            ["64 Hex-Zeichen, mit oder ohne 0x, Ziffern in Klein- oder Großbuchstaben", "Die Adresse"],
            ["Leeres Feld", <C key="e">Fehler: Bitte gib einen Private Key ein</C>],
            [
              "Falsche Länge, ein Nicht-Hex-Zeichen, ein großgeschriebenes Präfix 0X oder ein führendes Leerzeichen",
              <C key="e">
                Fehler: Ungültiges Private-Key-Format. Muss 64 Hex-Zeichen sein (mit oder ohne
                0x-Präfix)
              </C>,
            ],
            ["Null oder eine Zahl ab der Kurvenordnung n", "Der Bereichsfehler der Bibliothek, siehe unten"],
          ]}
        />
        <P>
          Nicht jeder Hex-String mit 64 Zeichen ist ein Schlüssel. Lauter Nullen oder jeder Wert
          von <C>n</C> bis <C>0xff...ff</C> wird mit der Fehlermeldung der zugrunde liegenden
          secp256k1-Bibliothek abgelehnt, die n dezimal ausgibt:
        </P>
        <Pre label="Schlüssel 0x00...00">{`
Fehler: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          In Hex ist n{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Ein zufälliger
          32-Byte-Wert landet mit einer Wahrscheinlichkeit von etwa 1 zu 2<sup>128</sup> außerhalb
          des Bereichs, in der Praxis treffen diesen Fehler also nur von Hand gebaute Werte.
        </P>
        <SubSection title="Was es nicht akzeptiert">
          <P>
            Das Tool nimmt nur einen rohen Schlüssel entgegen. Eine Seed-Phrase durchläuft zuerst
            die BIP-32-Ableitung; nutze dafür den{" "}
            <ToolLink id="multi-chain-address-deriver" locale="de">
              Multi-Chain-Adress-Ableiter
            </ToolLink>
            . Verschlüsselte Keystore-JSON-Dateien, Bitcoin-WIF-Schlüssel und erweiterte
            Schlüssel (<C>xprv</C>) werden nicht unterstützt, und das Tool zeigt nur die Adresse,
            nicht den Public Key.
          </P>
        </SubSection>
      </Section>

      <Section title="Sicherheit von Private Keys">
        <List>
          <Item>
            Wer den Schlüssel hat, kontrolliert den Account auf jeder EVM-Chain. Es gibt kein
            Zurücksetzen und keine Support-Hotline.
          </Item>
          <Item>
            Füge niemals einen Schlüssel mit echtem Guthaben in eine Website ein, die du nicht
            geprüft hast, auch nicht in diese. Das Tool läuft in deinem Browser und sendet nichts,
            aber Browser-Erweiterungen, Zwischenablage-Manager und Malware können mitlesen, was du
            einfügst.
          </Item>
          <Item>
            Leite die Adresse eines echten Schlüssels offline ab: im Code mit einer Bibliothek wie
            viem, auf einem Rechner, dem du vertraust, wobei der Schlüssel aus der Umgebung gelesen
            und nicht in den Quellcode geschrieben wird.
          </Item>
          <Item>
            Ein Schlüssel, der in eine Webseite, einen Chat, einen Screenshot oder einen Git-Commit
            gelangt ist, gilt als geleakt: Verschiebe das Guthaben auf einen neuen Account.
          </Item>
          <Item>
            Schlüssel aus <strong>Zufällig generieren</strong> eignen sich für Test-Accounts,
            existieren aber nur auf dieser Seite; nichts speichert sie.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Datenschutz und verwandte Tools">
        <P>
          Die Ableitung läuft vollständig in deinem Browser. Das Tool stellt keine
          Netzwerkanfrage, speichert den Schlüssel nicht und schlägt die Adresse auf keiner Chain
          nach.
        </P>
        <P>
          Um Nachrichten mit einem Test-Account zu signieren und zu prüfen, sieh dir den{" "}
          <ToolLink id="signature-verifier" locale="de">
            Signatur-Verifizierer
          </ToolLink>{" "}
          an. Um eine Test-Seed-Phrase zu erstellen, nutze den{" "}
          <ToolLink id="mnemonic-generator" locale="de">
            BIP39-Mnemonic-Generator
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erhalte ich eine Ethereum-Adresse aus einem Private Key?",
      answer:
        "Berechne den secp256k1-Public-Key des Private Keys, hashe seine 64 Bytes mit Keccak-256 und behalte die letzten 20 Bytes. Das Tool erledigt das, wenn du einen Hex-Schlüssel mit 64 Zeichen einfügst und In Adresse umwandeln drückst, und schreibt das Ergebnis in EIP-55-Prüfsummenform.",
    },
    {
      question: "Ist es sicher, meinen Private Key in dieses Tool einzufügen?",
      answer:
        "Das Tool läuft in deinem Browser und stellt keine Netzwerkanfrage, aber du solltest trotzdem niemals einen Schlüssel mit echtem Guthaben in eine Website einfügen, die du nicht geprüft hast. Verwende hier Testschlüssel und leite echte Adressen offline mit einer Bibliothek auf einem vertrauenswürdigen Rechner ab.",
    },
    {
      question: "Warum wird mein Private Key abgelehnt?",
      answer:
        "Das Tool erwartet genau 64 Hex-Zeichen mit einem optionalen kleingeschriebenen Präfix 0x und ohne Leerzeichen. Ein Schlüssel aus lauter Nullen oder ein Wert ab der Ordnung der Kurve secp256k1 wird ebenfalls abgelehnt, weil er kein gültiger Private Key ist.",
    },
    {
      question: "Kann ich den Private Key aus einer Adresse zurückgewinnen?",
      answer:
        "Nein. Die Adresse ist das Ende einer Kette von Einweg-Schritten: Multiplikation auf einer elliptischen Kurve und ein Keccak-256-Hash. Keiner davon lässt sich in der Praxis umkehren.",
    },
  ],
};
