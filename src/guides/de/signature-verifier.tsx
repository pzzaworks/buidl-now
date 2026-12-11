import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Ethereum-Signatur-Verifizierer (personal_sign)",
  features: [
    "Stellt die Signer-Adresse einer Nachrichtensignatur nach EIP-191 personal_sign wieder her",
    "Optionaler Vergleich mit einer erwarteten Signer-Adresse",
    "Akzeptiert 65-Byte-Signaturen mit v als 27/28 oder 0/1 und 64-Byte-Kompaktsignaturen nach EIP-2098",
    "Klare Fehlermeldungen bei fehlerhaften Signaturen und ungültigen erwarteten Adressen",
    "Mehrzeilige Nachrichten, etwa Texte von Sign-In with Ethereum",
    "Läuft im Browser mit recoverMessageAddress von viem, ohne Netzwerkanfrage",
  ],
  body: (
    <>
      <Section title="Eine signierte Nachricht verifizieren">
        <P>
          Füge den exakten signierten Text in <strong>Ursprüngliche Nachricht</strong> und die
          Signatur in <strong>Signatur (65 oder 64 Bytes Hex)</strong> ein und klicke dann auf{" "}
          <strong>Signatur verifizieren</strong>. Das Tool stellt die Adresse wieder her, die die
          Signatur erzeugt hat, und zeigt sie in <strong>Wiederhergestellte Signer-Adresse</strong>{" "}
          an.
        </P>
        <P>
          Wenn du zusätzlich <strong>Erwartete Signer-Adresse (optional)</strong> ausfüllst, prüft
          das Tool, ob sie eine gültige Adresse ist, vergleicht beide ohne Beachtung der Groß- und
          Kleinschreibung und zeigt{" "}
          <strong>Signatur stimmt mit der erwarteten Adresse überein</strong> oder{" "}
          <strong>Signatur stimmt nicht mit der erwarteten Adresse überein</strong>. Die
          Ergebnisse ändern sich erst, wenn du erneut auf den Button klickst;{" "}
          <strong>Zurücksetzen</strong> leert alle Felder.
        </P>
        <P>
          Probiere es mit einer Signatur des Demo-Private-Keys{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> aus. Das ist
          ein trivial zu erratender Demo-Key, mit dem jeder signieren kann, daher darf seine
          Adresse niemals Guthaben halten:
        </P>
        <Pre label="Beispiel">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Was signiert wird: EIP-191 personal_sign">
        <P>
          Das Tool prüft Signaturen, die mit <C>personal_sign</C> erstellt wurden (in viem{" "}
          <C>signMessage</C>, in ethers <C>signer.signMessage</C>). Diese folgen Version{" "}
          <C>0x45</C> von <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: Die
          Wallet signiert nicht direkt deinen Text, sondern den Keccak-256-Hash einer Version mit
          vorangestelltem Präfix.
        </P>
        <Pre label="EIP-191 Version 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          Die Länge ist die Anzahl der UTF-8-Bytes, dezimal geschrieben. Das Präfix verhindert,
          dass eine signierte Nachricht jemals eine gültige Transaktion ist. Aus Hash und Signatur
          liefert die ECDSA-Wiederherstellung auf{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> den Public Key und daraus
          die Adresse.
        </P>
        <SubSection title="Die Wiederherstellung liefert immer eine Adresse">
          <P>
            Die ECDSA-Wiederherstellung schlägt nicht fehl, wenn die Nachricht falsch ist; sie
            liefert eine andere Adresse. Ein Leerzeichen am Ende oder ein Kleinbuchstabe reicht
            schon:
          </P>
          <Table
            head={["Nachricht", "Wiederhergestellte Adresse"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (Leerzeichen am Ende)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Eine wiederhergestellte Adresse allein beweist also nichts. Fülle immer die erwartete
            Adresse aus oder vergleiche das Ergebnis selbst mit dem Konto, das du erwartest.
          </P>
        </SubSection>
      </Section>

      <Section title="Akzeptierte Formate und Fehlermeldungen">
        <List>
          <Item>
            <strong>Signatur:</strong> 65 Byte als 130 Hex-Zeichen, erst r, dann s, dann v. v darf
            27/28 (<C>1b</C>/<C>1c</C>) oder 0/1 sein. Eine High-s-Signatur wird akzeptiert und
            ergibt denselben Signer, auch wenn viele Contracts sie ablehnen. Das Präfix <C>0x</C>{" "}
            ist optional, und Leerzeichen oder Zeilenumbrüche um die Signatur werden ignoriert.
          </Item>
          <Item>
            <strong>Kompaktsignaturen:</strong> 64 Byte (128 Hex-Zeichen) werden als{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>-Kompaktsignatur
            gelesen, r gefolgt von <C>yParityAndS</C>, wobei das oberste Bit des zweiten Worts die
            Y-Parität ist. Unter der wiederhergestellten Adresse vermerkt das Tool{" "}
            <C>Als 64-Byte-Kompaktsignatur nach EIP-2098 gelesen: Die Y-Parität stammt aus dem
            obersten Bit der zweiten 32 Bytes.</C> <C>Hello World!</C>, signiert mit dem Demo-Key,
            hat die Kompaktform{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            und ergibt <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Erwartete Adresse:</strong> Sie muss eine gültige Adresse sein. Kleinschreibung
            funktioniert, aber eine Adresse in gemischter Schreibweise mit kaputter
            EIP-55-Prüfsumme oder jeder andere ungültige Text wird abgelehnt mit{" "}
            <C>Die erwartete Signer-Adresse ist keine gültige Adresse. Verwende 0x plus 40
            Hex-Zeichen; bei gemischter Groß- und Kleinschreibung muss die EIP-55-Prüfsumme
            stimmen.</C>
          </Item>
        </List>
        <P>Alles andere zeigt einen Fehler statt eines Ergebnisses:</P>
        <Table
          head={["Eingabe", "Fehler"]}
          rows={[
            ["Leere Nachricht", <C key="e">Gib die signierte Nachricht ein.</C>],
            ["Leere Signatur", <C key="e">Gib die Signatur ein.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">Die Signatur ist kein Hex-String.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                Die Signatur muss 65 Bytes (130 Hex-Zeichen) lang sein oder eine
                64-Byte-Kompaktsignatur nach EIP-2098 (128 Hex-Zeichen), sie hat aber 4
                Hex-Zeichen.
              </C>,
            ],
            [
              "v = 37 (ein Transaktionswert nach EIP-155)",
              <C key="e">Nicht unterstützter v-Wert 37: Eine Nachrichtensignatur verwendet 27 oder 28 (oder 0 oder 1).</C>,
            ],
            [
              "r oder s außerhalb der Kurvenordnung",
              <span key="e">
                <C>Signer konnte nicht wiederhergestellt werden:</C> gefolgt vom Grund
              </span>,
            ],
          ]}
        />
        <P>
          Um dir die Bestandteile einer Signatur anzusehen, zerlegt der{" "}
          <ToolLink id="ecdsa-signature" locale="de">ECDSA-Signatur-Parser</ToolLink> sie in r, s
          und v.
        </P>
        <SubSection title="Nachrichten sind immer Text">
          <P>
            Das Nachrichtenfeld wird als UTF-8-Text gehasht, Byte für Byte, einschließlich
            Zeilenumbrüchen. Eine Nachricht wie <C>0x1234</C> sind die sechs Zeichen, nicht zwei
            Bytes. Hat die App rohe Bytes signiert (<C>signMessage({"{ message: { raw } }"})</C>{" "}
            in viem), stellt das Tool eine andere Adresse wieder her: Für die Bytes <C>0x1234</C>,
            signiert mit dem Demo-Key, zeigt es{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Was dieses Tool nicht verifiziert">
        <List>
          <Item>
            <strong>Typisierte Daten nach EIP-712</strong> (<C>eth_signTypedData_v4</C>, Permits,
            Orders). Der Hash wird anders gebildet; berechne ihn mit dem{" "}
            <ToolLink id="eip712-hasher" locale="de">EIP-712-Hash-Rechner</ToolLink>.
          </Item>
          <Item>
            <strong>Signaturen über einen rohen 32-Byte-Hash</strong> ohne das EIP-191-Präfix.
          </Item>
          <Item>
            <strong>Smart-Contract-Wallets</strong> wie Safe. Sie werden on-chain mit{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C> geprüft, was einen RPC-Aufruf braucht. Dieses Tool arbeitet
            offline, daher ergibt die Signatur einer Contract-Wallet nicht die Adresse der Wallet.
          </Item>
          <Item>
            <strong>Regeln von Sign-In with Ethereum.</strong> Eine SIWE-Nachricht ist einfacher{" "}
            <C>personal_sign</C>-Text, daher kann das Tool ihren Signer wiederherstellen, wenn du
            die ganze Nachricht mit ihren Zeilenumbrüchen einfügst, aber es prüft weder Domain noch
            Nonce oder Ablaufzeit.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Datenschutz">
        <P>
          Die Wiederherstellung läuft in deinem Browser mit <C>recoverMessageAddress</C> von viem.
          Das Tool macht keine Netzwerkanfrage und speichert nichts. Eine Signatur verrät den
          Public Key des Signers, aber nicht den Private Key, daher legt eine Prüfung hier nichts
          Geheimes offen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie verifiziere ich eine signierte Ethereum-Nachricht?",
      answer:
        "Füge die exakte Nachricht und die 65-Byte-Signatur (oder eine 64-Byte-Kompaktsignatur nach EIP-2098) ein, ergänze die erwartete Adresse und klicke auf Signatur verifizieren. Das Tool stellt den Signer aus dem EIP-191-personal_sign-Hash wieder her und sagt dir, ob er mit der erwarteten Adresse übereinstimmt.",
    },
    {
      question: "Warum stimmt die wiederhergestellte Adresse nicht überein?",
      answer:
        "Meistens weicht die Nachricht um ein Zeichen, ein Leerzeichen oder einen Zeilenumbruch ab, wodurch die Wiederherstellung eine andere Adresse liefert. Weitere Ursachen sind eine Signatur über typisierte Daten nach EIP-712 oder über rohe Bytes oder eine Smart-Contract-Wallet, und nichts davon verifiziert dieses Tool.",
    },
    {
      question: "Welche Signaturformate akzeptiert der Verifizierer?",
      answer:
        "Eine 65-Byte-Signatur aus r, s, v mit v gleich 27, 28, 0 oder 1 oder eine 64-Byte-Kompaktsignatur nach EIP-2098. Das Präfix 0x ist optional, und umgebender Leerraum wird ignoriert. Jede andere Länge, ein Nicht-Hex-Zeichen oder ein anderer v-Wert zeigt einen Fehler, der sagt, was falsch ist.",
    },
    {
      question: "Kann dieses Tool Signaturen nach EIP-712 oder von Smart-Contract-Wallets verifizieren?",
      answer:
        "Nein. Es verarbeitet nur personal_sign-Signaturen (EIP-191) von regulären Konten. Typisierte Daten nutzen einen anderen Hash, und Contract-Wallets werden on-chain über EIP-1271 verifiziert.",
    },
  ],
};
