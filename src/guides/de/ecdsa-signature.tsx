import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (gerade) / 1 (ungerade)", "personal_sign, EIP-712 und das, was ecrecover in Solidity erwartet"],
  ["00 / 01", "0 / 1", "0 (gerade) / 1 (ungerade)", "Die rohe Y-Parität, wie in typisierten Transaktionen (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "EIP-155-Legacy-Transaktion auf Chain 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA-Signatur-Parser: r, s und v aufteilen",
  features: [
    "Teilt eine 65-Byte-Ethereum-Signatur in r, s und v auf",
    "Zeigt die Y-Parität für v-Werte 27/28 und 0/1 und die Chain ID für EIP-155-v-Werte ab 35",
    "Markiert jeden anderen v-Wert als ungültig, statt eine Chain ID zu raten",
    "Dekodiert 64-Byte-Kompaktsignaturen nach EIP-2098 in r, s, v und Y-Parität",
    "Warnt vor High-s-Signaturen (EIP-2) und zeigt die gleichwertige Low-s-Signatur",
    "0x-Präfix optional, umgebende Leerzeichen werden ignoriert",
    "Parst beim Tippen, ohne Netzwerkanfrage",
  ],
  body: (
    <>
      <Section title="Eine Signatur in r, s und v aufteilen">
        <P>
          Füge eine Signatur in <strong>Signatur (Hex-Zeichenkette)</strong> ein. Das Tool parst
          sie beim Tippen (der Button <strong>Parsen</strong> führt denselben Schritt erneut aus)
          und zeigt vier Felder: <strong>Komponente: r</strong>, <strong>Komponente: s</strong>{" "}
          und <strong>Komponente: v</strong>, jeweils als Hex, sowie <strong>Y-Parität</strong>.{" "}
          <strong>Zurücksetzen</strong> leert alles.
        </P>
        <P>
          Hier ist <C>Hello World!</C>, signiert mit <C>personal_sign</C> durch den
          Demo-Private-Key <C>{demoKey}</C> (Adresse <C>{demoAddress}</C>). Schlüssel wie dieser
          sind trivial zu erratende Demo-Keys: Jeder kann damit signieren, schick also niemals
          Geld an ihre Adressen.
        </P>
        <Pre label="Eingabe">{signature}</Pre>
        <Pre label="Ausgabe">{`
Component: r  ${r}
Component: s  ${s}
Component: v  0x1c (28)
Y Parity      1 (odd)
`}</Pre>
        <P>
          Das Präfix <C>0x</C> ist optional, und umgebende Leerzeichen und Zeilenumbrüche werden
          ignoriert. Ein großes <C>0X</C> oder ein beliebiges Nicht-Hex-Zeichen ergibt{" "}
          <C>Ungültige Hex-Zeichenkette</C>; jede Länge außer 128 oder 130 Hex-Zeichen ergibt{" "}
          <C>Signatur muss 64 oder 65 Bytes lang sein (128 oder 130 Hex-Zeichen)</C>. Das Tool
          prüft, ob r und s zwischen 1 und n - 1 liegen, und markiert ein hohes s, prüft aber
          nicht, ob die Signatur zu irgendeiner Nachricht gehört.
        </P>
      </Section>

      <Section title="Was r, s und v sind">
        <P>
          Ethereum signiert mit ECDSA auf der Kurve{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Der Signierende wählt eine
          Einmalzahl k, berechnet den Punkt k·G und nimmt dessen x-Koordinate (mod n) als{" "}
          <strong>r</strong>. <strong>s</strong> bindet r an den Hash der Nachricht und den
          Private Key. Beide sind 32 Bytes lang. Mit r und s allein kommen zwei Public Keys als
          Urheber der Signatur infrage; <strong>v</strong> sagt, welcher, indem es festhält, ob die
          y-Koordinate von k·G gerade oder ungerade ist (die Y-Parität). Genau das erlaubt es{" "}
          <C>ecrecover</C>, aus einem Hash und einer Signatur eine Adresse zu gewinnen.
        </P>
        <P>
          Die 65-Byte-Form ist r, dann s, dann ein v-Byte. Das v-Byte gibt es in drei Varianten:
        </P>
        <Table head={["v-Byte", "Dezimal", "Angezeigte Y-Parität", "Wo du es siehst"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> setzt für
          Legacy-Transaktionen <C>v = chainId × 2 + 35 + yParity</C>, nur ein v von 35 oder mehr
          trägt also eine Chain ID: <C>chainId = (v - 35) &gt;&gt; 1</C>, und die Y-Parität ist das
          niedrigste Bit von <C>v - 35</C>. Ein einzelnes Byte fasst nur Chain IDs bis 110 (v =
          255), deshalb tauchen EIP-155-Werte der meisten Netzwerke nie in einer 65-Byte-Signatur
          auf. Jedes andere v (2 bis 26 und 29 bis 34) ist kein gültiger Recovery-Wert. Das Tool
          zeigt die Y-Parität dann als <C>Unbekannt (ungültiges v)</C> und warnt, für v = 29:{" "}
          <C>
            v = 29 ist kein gültiger Recovery-Wert. Erwartet werden 27 oder 28, 0 oder 1 oder ein
            EIP-155-Wert ab 35 (chainId × 2 + 35 + Y-Parität).
          </C>{" "}
          Ein solches v in einer Nachrichtensignatur bedeutet meist eine beschädigte oder falsch
          zusammengesetzte Signatur.
        </P>
      </Section>

      <Section title="64-Byte-Kompaktsignaturen (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> verzichtet auf das
          v-Byte, indem die Y-Parität im obersten Bit von s gespeichert wird, das in einer
          kanonischen (Low-s-)Signatur immer 0 ist. Die zweiten 32 Bytes heißen dann{" "}
          <C>yParityAndS</C>. Verwechsle das nicht mit einem v von 0 oder 1: Das ist eine
          65-Byte-Signatur mit der rohen Y-Parität, keine Kompaktsignatur. Die Kompaktform der
          Beispielsignatur ist r, gefolgt von:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          Das Tool dekodiert eine 64-Byte-Eingabe nach EIP-2098. Das oberste Bit des zweiten Worts
          ist die Y-Parität, und wenn man es löscht, erhält man s: Hier wird die erste Hex-Ziffer{" "}
          <C>d</C> zu <C>5</C>, also zeigt <strong>Komponente: s</strong> den Wert <C>{s}</C>,{" "}
          <strong>Komponente: v</strong> zeigt <C>0x1c (28)</C> (27 + Y-Parität, da eine
          Kompaktsignatur kein v speichert) und <strong>Y-Parität</strong> zeigt{" "}
          <C>1 (ungerade)</C>: dieselben Werte wie bei der 65-Byte-Signatur. Ein Hinweis über den
          Feldern wiederholt das rohe Wort <C>yParityAndS</C>.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="Low s und Formbarkeit (Malleability)">
        <P>
          Zu jeder gültigen Signatur (r, s) gibt es eine zweite, (r, n − s) mit umgekehrter
          Parität, die dieselbe Adresse ergibt. Seit{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext> müssen Transaktionen den
          niedrigen Wert verwenden, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, und
          Bibliotheken wie <C>ECDSA</C> von OpenZeppelin lehnen ein hohes s ab. Ein einfaches{" "}
          <C>ecrecover</C> tut das nicht.
        </P>
        <P>
          Das Tool markiert ein hohes s. Der umgedrehte Zwilling der Beispielsignatur,{" "}
          <C>{highS}</C>, zeigt s als{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v als{" "}
          <C>0x1b (27)</C> und die Y-Parität als <C>0 (gerade)</C>, mit der Warnung{" "}
          <C>
            Hohes s: s ist größer als n/2. EIP-2 lehnt diese Form in Transaktionen ab, ebenso
            Bibliotheken wie ECDSA von OpenZeppelin. Der Low-s-Zwilling (n - s mit umgekehrter
            Y-Parität) ergibt denselben Signer.
          </C>{" "}
          Unter den Feldern zeigt <strong>Normalisierte Low-s-Signatur</strong> den Zwilling im
          selben Format wie die Eingabe, hier also wieder die ursprüngliche Signatur. Das v-Byte
          wechselt innerhalb seiner Variante: 27 und 28 tauschen, 0 und 1 tauschen, und ein
          EIP-155-v verschiebt sich um eins. Bei einem ungültigen v ist die Parität unbekannt, dann
          erscheint nur die Warnung.
        </P>
      </Section>

      <Section title="Häufige Fehler und verwandte Tools">
        <List>
          <Item>
            <strong>0/1 an ecrecover übergeben.</strong> <C>ecrecover</C> in Solidity erwartet 27
            oder 28; addiere zu einer rohen Y-Parität vorher 27.
          </Item>
          <Item>
            <strong>Falsche Byte-Reihenfolge.</strong> Das 65-Byte-Layout von Ethereum ist r, s, v.
            Manche APIs liefern die drei als getrennte Felder, und Nachrichtensignaturen im
            Bitcoin-Stil stellen das Recovery-Byte an den Anfang; setz die Bytes vor dem Einfügen
            in der Reihenfolge r, s, v zusammen.
          </Item>
          <Item>
            <strong>An der falschen Stelle teilen.</strong> r sind die Hex-Zeichen 1 bis 64 nach{" "}
            <C>0x</C>, s die Zeichen 65 bis 128 und v die Zeichen 129 bis 130. Ein zusätzliches
            Byte irgendwo verschiebt jedes Feld, deshalb lehnt das Tool andere Längen ab.
          </Item>
          <Item>
            <strong>Vom Parser eine Prüfung erwarten.</strong> Parsen teilt nur Bytes auf. Um zu
            prüfen, wer eine Nachricht signiert hat, nutze den{" "}
            <ToolLink id="signature-verifier" locale="de">Signatur-Verifizierer</ToolLink>; um
            einen EIP-712-Digest zu berechnen, nutze den{" "}
            <ToolLink id="eip712-hasher" locale="de">EIP-712-Hash-Rechner</ToolLink>.
          </Item>
        </List>
        <P>
          Das Tool läuft in deinem Browser und stellt keine Netzwerkanfrage. Eine Signatur ist
          öffentlich und verrät den Private Key nicht, sie hier zu parsen ist also sicher.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie teile ich eine Ethereum-Signatur in r, s und v auf?",
      answer:
        "Nimm die 65-Byte-Hex-Signatur: r sind die ersten 32 Bytes, s die nächsten 32 Bytes und v das letzte Byte. Füge sie in das Tool ein, und es zeigt die drei Teile und die Y-Parität. In viem erledigt parseSignature dasselbe.",
    },
    {
      question: "Was ist der Unterschied zwischen v = 27/28 und v = 0/1?",
      answer:
        "Beide kodieren dasselbe Paritätsbit für y. 27 und 28 sind die Konvention für personal_sign, EIP-712 und ecrecover in Solidity; 0 und 1 sind die rohe Parität, die in typisierten Transaktionen verwendet wird. Addiere oder subtrahiere 27, um umzurechnen.",
    },
    {
      question: "Was ist eine Kompaktsignatur nach EIP-2098?",
      answer:
        "Eine 64-Byte-Signatur, die die Y-Parität im obersten Bit von s speichert statt in einem eigenen v-Byte. Das Tool dekodiert sie: Das oberste Bit liefert die Y-Parität, wenn man es löscht, erhält man s, und v wird als 27 plus Parität angezeigt. Ein v von 0 oder 1 in einer 65-Byte-Signatur ist die rohe Y-Parität, nicht EIP-2098.",
    },
    {
      question: "Prüft dieses Tool auf High-s- oder ungültige Signaturen?",
      answer:
        "Teilweise. Es warnt, wenn s über n/2 liegt (von EIP-2 verboten), und zeigt die gleichwertige Low-s-Signatur, markiert r oder s außerhalb von 1 bis n - 1 und markiert ein v, das nicht 0, 1, 27, 28 oder 35 und höher ist. Es prüft nicht, ob die Signatur zu irgendeiner Nachricht passt; dafür nutze den Signatur-Verifizierer.",
    },
  ],
};
