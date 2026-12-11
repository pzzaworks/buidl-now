import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Hash-Generator: MD5, SHA-1, SHA-256 und SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 und SHA-512 desselben Textes auf einmal",
    "Digests aktualisieren sich während der Eingabe",
    "Text wird vor dem Hashen als UTF-8 kodiert",
    "Hex-Ausgabe in Kleinbuchstaben mit einem Kopieren-Button pro Algorithmus",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Text mit vier Algorithmen gleichzeitig hashen">
        <P>
          Tippe oder füge Text in <strong>Eingabetext</strong> ein, und die vier Felder unter{" "}
          <strong>Hashes</strong> füllen sich während der Eingabe: MD5, SHA-1, SHA-256 und SHA-512,
          jeweils als hexadezimale Kleinbuchstaben mit eigenem Kopieren-Button.{" "}
          <strong>Generieren</strong> berechnet die Digests für den aktuellen Text neu, und{" "}
          <strong>Zurücksetzen</strong> leert alles. Eine leere Eingabe zeigt überhaupt keine
          Digests.
        </P>
        <P>
          Der Text wird vor dem Hashen als UTF-8 kodiert, so wie es die meisten
          Kommandozeilen-Tools und Programmiersprachen mit einem String tun. Das Tool hasht nur
          Text; es hat keinen Datei-Upload, für die Prüfsumme einer heruntergeladenen Datei nutzt
          du also die Befehle weiter unten.
        </P>
        <Pre label="Eingabe: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Die vier Algorithmen im Vergleich">
        <Table
          caption="Hash-Algorithmen des Tools"
          head={["Algorithmus", "Digest-Größe", "Hex-Zeichen", "Definiert in", "Kollisionsresistenz"]}
          rows={[
            [
              "MD5",
              "128 Bit",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Gebrochen: Kollisionen lassen sich auf gewöhnlicher Hardware erzeugen",
            ],
            [
              "SHA-1",
              "160 Bit",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Gebrochen: Praktische Kollisionen wurden veröffentlicht",
            ],
            ["SHA-256", "256 Bit", "64", "FIPS 180-4 (SHA-2)", "Kein bekannter praktischer Angriff"],
            ["SHA-512", "512 Bit", "128", "FIPS 180-4 (SHA-2)", "Kein bekannter praktischer Angriff"],
          ]}
        />
        <P>
          MD5 und SHA-1 taugen weiterhin als Prüfsummen gegen versehentliche Beschädigung, und viele
          Download-Seiten und ältere Systeme veröffentlichen sie. Sie sind nicht sicher, wo jemand
          zwei verschiedene Eingaben mit demselben Hash konstruieren könnte, etwa bei Signaturen
          oder Zertifikaten.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> behandelt die
          Schwächen von MD5, und das NIST betreibt den{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            Ausstieg aus SHA-1
          </Ext>{" "}
          für alle Anwendungen. Nimm SHA-256 für alles Neue oder SHA-512, wenn ein
          Format oder Protokoll den längeren Digest verlangt.
        </P>
      </Section>

      <Section title="Warum dein Hash nicht übereinstimmt">
        <P>
          Ein Hash ändert sich vollständig, wenn sich ein einziges Byte der Eingabe ändert. Eine
          Abweichung bedeutet daher fast immer, dass die Eingabe nicht Byte für Byte gleich ist.
          Schon ein einzelner Buchstabe reicht: Der SHA-256 von <C>Hello, world!</C> ist{" "}
          <C>315f5bdb76d0…</C>, ganz anders als der <C>dffd6021bb2b…</C> von{" "}
          <C>Hello, World!</C> oben. Die üblichen Verdächtigen:
        </P>
        <List>
          <Item>
            <strong>Ein abschließender Zeilenumbruch.</strong> <C>echo</C> hängt einen
            Zeilenumbruch an und hasht daher <C>hello\n</C>, nicht <C>hello</C>. Nutze auf der
            Kommandozeile <C>printf</C> oder <C>echo -n</C> und prüfe, ob dein Editor am Ende einen
            Zeilenumbruch eingefügt hat.
          </Item>
          <Item>
            <strong>Leerzeichen und Groß-/Kleinschreibung.</strong> Ein Leerzeichen am Anfang oder
            Ende, ein Tab statt Leerzeichen oder eine andere Großschreibung zählen alle als andere
            Eingabe.
          </Item>
          <Item>
            <strong>Zeichenkodierung.</strong> Dieses Tool hasht UTF-8, also ist <C>é</C> die zwei
            Bytes <C>c3 a9</C>. Ein Programm, das denselben Text als Latin-1 oder UTF-16 kodiert,
            hasht andere Bytes und erhält einen anderen Digest.
          </Item>
          <Item>
            <strong>Groß-/Kleinschreibung bei Hex.</strong> Manche Tools geben Hex in
            Großbuchstaben aus. <C>2CF24D…</C> und <C>2cf24d…</C> sind derselbe Digest, vergleiche
            also ohne Rücksicht auf die Schreibweise.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          Die erste Zeile entspricht dem, was das Tool für <C>hello</C> anzeigt. Die zweite ist
          der Hash von <C>hello</C> plus Zeilenumbruch.
        </P>
      </Section>

      <Section title="Eine heruntergeladene Datei prüfen">
        <P>
          Um einen Download mit einer veröffentlichten Prüfsumme abzugleichen, hashst du die Datei
          lokal und vergleichst. Unter macOS und Linux führst du <C>shasum -a 256 file.zip</C>{" "}
          (oder <C>sha256sum file.zip</C>) aus, in der Windows PowerShell{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Eine Prüfsumme vom selben Server wie die
          Datei erkennt nur beschädigte Downloads; eine signierte Prüfsumme oder ein anderswo
          veröffentlichter Hash schützt auch vor einem manipulierten Server.
        </P>
      </Section>

      <Section title="Hashe damit keine Passwörter">
        <P>
          MD5, SHA-1 und die SHA-2-Funktionen sind auf Geschwindigkeit ausgelegt, und genau das
          willst du für gespeicherte Passwörter nicht: Ein Angreifer mit einer geleakten Tabelle
          kann Milliarden Versuche pro Sekunde durchprobieren, und ein ungesalzener Hash eines
          gängigen Passworts lässt sich direkt nachschlagen. Speichere Passwörter mit einer
          langsamen, gesalzenen Passwort-Hashfunktion wie Argon2id, scrypt oder bcrypt, wie es das{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          empfiehlt. Um das Passwort selbst zu erzeugen, nutze den{" "}
          <ToolLink id="password-generator" locale="de">
            Passwort-Generator
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Hashing in Web3: Keccak-256 ist nicht SHA-256">
        <P>
          Ethereum hasht mit Keccak-256, der ursprünglichen Keccak-Einreichung. Es unterscheidet
          sich sowohl von SHA-256 als auch vom standardisierten SHA3-256, daher stimmt keiner der
          Digests auf dieser Seite mit einem Ethereum-Hash überein. Nutze dafür das{" "}
          <ToolLink id="keccak-hash" locale="de">
            Keccak-256-Hash-Tool
          </ToolLink>{" "}
          oder den{" "}
          <ToolLink id="function-selector" locale="de">
            Function-Selector-Rechner
          </ToolLink>{" "}
          und den{" "}
          <ToolLink id="event-topic" locale="de">
            Event-Topic-Rechner
          </ToolLink>{" "}
          für die ersten 4 Bytes und den vollständigen Hash einer Solidity-Signatur.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Hashes werden in deinem Browser mit der Bibliothek crypto-js berechnet. Dein Text
          wird weder an einen Server gesendet noch gespeichert. Wenn du statt Fingerabdrücken
          bekannter Eingaben Zufallswerte brauchst, erzeugt der{" "}
          <ToolLink id="random-string-generator" locale="de">
            Zufallszeichenketten-Generator
          </ToolLink>{" "}
          Hex- oder alphanumerische Tokens.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erzeuge ich online einen SHA-256-Hash?",
      answer:
        "Tippe oder füge deinen Text in Eingabetext ein. Der SHA-256-Digest erscheint während der Eingabe, zusammen mit MD5, SHA-1 und SHA-512, und jeder hat einen Kopieren-Button.",
    },
    {
      question: "Warum unterscheidet sich mein Hash von dem, den mein Terminal ausgibt?",
      answer:
        "Meist, weil die Eingabe nicht exakt gleich ist. echo hängt einen Zeilenumbruch an, nutze also printf oder echo -n. Zusätzliche Leerzeichen, eine andere Groß-/Kleinschreibung und eine andere Textkodierung ändern den Hash ebenfalls. Dieses Tool hasht den Text als UTF-8.",
    },
    {
      question: "Sind MD5 oder SHA-1 noch sicher?",
      answer:
        "Beide taugen, um versehentliche Beschädigung zu erkennen, aber für beide gibt es praktische Kollisionsangriffe. Verwende sie also nicht für Signaturen, Zertifikate oder irgendetwas, das ein Angreifer manipulieren könnte. Nimm stattdessen SHA-256 oder SHA-512.",
    },
    {
      question: "Kann ich mit diesem Tool eine Datei hashen?",
      answer:
        "Nein, es hasht nur Text. Für eine Datei führst du unter macOS und Linux shasum -a 256 oder sha256sum aus, in der Windows PowerShell Get-FileHash.",
    },
    {
      question: "Lässt sich ein Hash umkehren?",
      answer:
        "Nicht direkt: Hashfunktionen sind Einwegfunktionen. Kurze oder gängige Eingaben wie einfache Passwörter lassen sich aber durch Raten und Vergleichen finden, weshalb einfache Hashes kein sicherer Weg sind, Passwörter zu speichern.",
    },
  ],
};
