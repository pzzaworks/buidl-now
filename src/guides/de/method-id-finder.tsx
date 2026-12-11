import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method-ID-Suche: vom 4-Byte-Selektor zur Funktionssignatur",
  features: [
    "Schlägt eine 4-Byte-Method-ID auf 4byte.directory in einem neuen Tab nach",
    "Akzeptiert die ID mit oder ohne Präfix 0x oder 0X, in beliebiger Groß-/Kleinschreibung",
    "Prüft vor der Suche, dass die ID genau 8 Hex-Zeichen hat",
    "Beispielsuchen mit einem Klick für ERC-20 transfer, approve und transferFrom",
  ],
  body: (
    <>
      <Section title="Eine 4-Byte-Method-ID nachschlagen">
        <P>
          Füge die Method-ID in das Feld <strong>Method-ID (4 Bytes)</strong> ein und drücke{" "}
          <strong>Auf 4byte.directory suchen</strong>. Ein neuer Browser-Tab öffnet die Suche auf{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext> nach dieser ID, die die
          Funktionssignaturen auflistet, die Leute dafür registriert haben. Das Tool ruft die
          Ergebnisse nicht selbst ab und zeigt sie nicht an; sie stehen auf der Seite, die sich
          öffnet.
        </P>
        <P>
          Die ID kann mit oder ohne Präfix <C>0x</C> oder <C>0X</C> geschrieben werden, in Groß-
          oder Kleinbuchstaben, und Leerzeichen drumherum werden entfernt. Das Tool sucht immer
          nach der kleingeschriebenen Form, daher öffnen <C>0xa9059cbb</C>, <C>a9059cbb</C> und{" "}
          <C>0XA9059CBB</C> alle{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. Die Buttons
          unter <strong>Gängige Beispiele</strong> füllen das Feld mit der ERC-20-ID von{" "}
          <C>transfer</C>, <C>approve</C> oder <C>transferFrom</C> und starten sofort dieselbe
          Suche. <strong>Zurücksetzen</strong> leert das Feld und entfernt eine eventuelle
          Fehlermeldung.
        </P>
        <SubSection title="Eingabefehler">
          <Table
            caption="Eingaben, die das Tool ablehnt"
            head={["Eingabe", "Meldung"]}
            rows={[
              ["Leeres Feld", "Bitte gib eine Method-ID ein"],
              [<C key="i">0xa9059cb</C>, "Ungültiges Method-ID-Format. Muss 4 Bytes (8 Hex-Zeichen) sein"],
              ["Vollständige Calldata (mehr als 8 Hex-Zeichen)", "Ungültiges Method-ID-Format. Muss 4 Bytes (8 Hex-Zeichen) sein"],
              [<C key="i">0x0xa9059cbb</C>, "Dieselbe Meldung: Es wird nur ein Präfix entfernt"],
              [<C key="i">transfer(address,uint256)</C>, "Dieselbe Meldung: Für diese Richtung nutze das Function-Selector-Tool"],
            ]}
          />
          <P>
            Wenn du die gesamten Input-Daten einer Transaktion kopiert hast, behalte nur die
            ersten 10 Zeichen (<C>0x</C> plus 8 Hex-Ziffern).
          </P>
        </SubSection>
      </Section>

      <Section title="Was gesendet wird, und an wen">
        <P>
          Während du tippst, verlässt nichts die Seite. Wenn du auf Suchen oder ein Beispiel
          drückst, öffnet dein Browser 4byte.directory mit der Method-ID in der Adresse, daher
          erhält diese Website die ID und sieht deinen Besuch wie jeden anderen Seitenaufruf.
          Sonst wird nichts von der Seite mitgeschickt.
        </P>
      </Section>

      <Section title="Woher eine Method-ID stammt">
        <P>
          Die Method-ID, auch Funktionsselektor genannt, sind die ersten 4 Bytes der Calldata
          eines Contract-Aufrufs. Sie ist der Anfang des Keccak-256-Hashes der kanonischen
          Signatur der Funktion, wie in der{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity-ABI-Spezifikation
          </Ext>{" "}
          definiert. Ein Hash lässt sich nicht umkehren, daher heißt die Signatur zu einer ID
          finden, sie in einer Sammlung von Signaturen nachzuschlagen, die schon jemand gehasht
          hat. Diese IDs wirst du am häufigsten sehen:
        </P>
        <Table
          caption="Gängige ERC-20-Method-IDs"
          head={["Method-ID", "Signatur"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Block-Explorer zeigen die Input-Daten einer Transaktion an; hast du stattdessen die rohe
          signierte Transaktion, extrahiert der{" "}
          <ToolLink id="transaction-decoder" locale="de">
            Transaktions-Decoder
          </ToolLink>{" "}
          ihr Datenfeld.
        </P>
      </Section>

      <Section title="Ergebnisse lesen: Kollisionen und gefälschte Einträge">
        <P>
          4byte.directory ist eine öffentliche Datenbank mit Einträgen von Nutzern, und 4 Bytes
          erlauben nur etwa 4,3 Milliarden Werte. Eine ID kann daher mehrere Signaturen haben:{" "}
          <C>burn(uint256)</C> und <C>collate_propagate_storage(bytes16)</C> ergeben beide den
          Hash <C>0x42966c68</C>. Signaturen können auch absichtlich so gebaut werden, dass sie
          zu einer bekannten ID passen und einen Aufruf harmlos aussehen lassen. Behandle ein
          Ergebnis als Kandidaten und prüfe es dann:
        </P>
        <List ordered>
          <Item>
            Berechne die ID aus dem Kandidaten mit dem{" "}
            <ToolLink id="function-selector" locale="de">
              Function-Selector-Rechner
            </ToolLink>{" "}
            neu.
          </Item>
          <Item>
            Dekodiere die Argumente mit den Parametertypen des Kandidaten (nächster Abschnitt).
            Ein falscher Kandidat lässt sich meist nicht dekodieren oder liefert unsinnige Werte,
            etwa eine Adresse mit führenden Null-Bytes.
          </Item>
          <Item>
            Ist der Contract auf einem Block-Explorer verifiziert, sind sein Quellcode oder seine
            ABI maßgeblich, nicht die Datenbank.
          </Item>
        </List>
        <P>
          Kein Ergebnis heißt nicht, dass der Aufruf ungültig ist, sondern nur, dass niemand diese
          Signatur eingereicht hat. Prüfe auch, welche Art von Hash du hast: Revert-Daten beginnen
          mit einem 4-Byte-Fehlerselektor (probiere den{" "}
          <ToolLink id="revert-reason-decoder" locale="de">
            Revert-Reason-Decoder
          </ToolLink>
          ), und ein 32-Byte-Log-Topic ist ein Event-Hash (siehe den{" "}
          <ToolLink id="event-topic" locale="de">
            Event-Topic-Rechner
          </ToolLink>
          ).
        </P>
      </Section>

      <Section title="Die Argumente dekodieren, sobald du die Signatur kennst">
        <P>
          Calldata besteht aus der Method-ID, gefolgt von den ABI-kodierten Argumenten. Nimm
          diesen <C>transfer</C>-Aufruf:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Entferne die ersten 4 Bytes, setze <C>0x</C> vor den Rest und dekodiere ihn im{" "}
          <ToolLink id="abi-encoder" locale="de">
            ABI-Decoder
          </ToolLink>{" "}
          mit den Typen <C>address,uint256</C>:
        </P>
        <Pre label="Dekodierte Werte">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Lässt du die Method-ID stehen, liest der Decoder jedes Wort um 4 Bytes versetzt und
          liefert ohne Fehlermeldung Unsinn, hier die Adresse{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> und eine 77-stellige Zahl.
        </P>
        <P>
          Im Code gleicht <C>decodeFunctionData</C> von viem die ID ab und dekodiert die
          Argumente in einem Schritt, wenn du die ABI hast:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Weitere Tools zum Lesen von Transaktionen findest du unter den{" "}
          <PageLink href="/?category=web3" locale="de">
            Web3-Entwicklertools
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie finde ich die Funktion hinter einer 4-Byte-Method-ID?",
      answer:
        "Füge die ID, zum Beispiel 0xa9059cbb, in das Tool ein und drücke Auf 4byte.directory suchen. Ein neuer Tab öffnet die Treffer der Datenbank für diese ID, hier transfer(address,uint256). Bestätige den Treffer anhand des verifizierten Quellcodes des Contracts, wenn es ihn gibt.",
    },
    {
      question: "Warum hat eine Method-ID mehrere Signaturen?",
      answer:
        "Eine Method-ID sind nur 4 Bytes eines Keccak-256-Hashes, daher können verschiedene Signaturen kollidieren, und die Datenbank akzeptiert jede Signatur, deren Hash die ID ergibt, auch solche, die gezielt bekannte Funktionen imitieren. burn(uint256) und collate_propagate_storage(bytes16) ergeben beide 0x42966c68.",
    },
    {
      question: "Sendet dieses Tool meine Daten irgendwohin?",
      answer:
        "Nur wenn du auf Suchen oder ein Beispiel drückst: Der Browser öffnet 4byte.directory mit der Method-ID in der URL, daher erhält diese Website die ID. Die Validierung passiert auf der Seite, und während du tippst, wird nichts gesendet.",
    },
    {
      question: "Was, wenn 4byte.directory keinen Treffer hat?",
      answer:
        "Die Signatur wurde einfach noch nicht eingereicht. Suche auf einem Block-Explorer nach dem verifizierten Quellcode oder der ABI des Contracts, prüfe, ob die 4 Bytes statt einer Funktion ein Fehlerselektor aus Revert-Daten sind, oder rate eine Signatur und vergleiche ihren Selektor mit dem Function-Selector-Rechner.",
    },
  ],
};
