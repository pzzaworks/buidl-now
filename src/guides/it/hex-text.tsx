import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da testo a hex e da hex a testo",
  features: [
    "Codifica il testo come byte UTF-8 in esadecimale minuscolo, due cifre per byte",
    "Decodifica l'hex in testo UTF-8, con messaggi di errore chiari per l'input non valido",
    "Accetta un prefisso 0x o 0X e spazi o a capo tra i byte",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Converti il testo in hex e viceversa">
        <P>
          Scegli <strong>Codifica (Testo → Hex)</strong> o{" "}
          <strong>Decodifica (Hex → Testo)</strong>, incolla il tuo input e premi{" "}
          <strong>Codifica in hex</strong> o <strong>Decodifica in testo</strong>. Il risultato
          compare qui sotto con un pulsante di copia. Cambiare modalità cancella il risultato, e{" "}
          <strong>Reimposta</strong> svuota entrambi i riquadri.
        </P>
        <Table
          caption="Esempi di conversione hex"
          head={["Modalità", "Input", "Risultato"]}
          rows={[
            ["Codifica", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Codifica", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Decodifica", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Decodifica", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Decodifica", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          L&apos;output codificato è in minuscolo, senza separatori e senza prefisso <C>0x</C>. In
          decodifica, spazi, tabulazioni e a capo vengono prima rimossi, quindi un dump hex diviso
          in coppie di byte o in righe si decodifica allo stesso modo, e viene accettato un{" "}
          <C>0x</C> o <C>0X</C> iniziale.
        </P>
      </Section>

      <Section title="Come funziona la codifica hex">
        <P>
          L&apos;esadecimale è in base 16: le cifre <C>0-9</C> e le lettere <C>a-f</C>. Una cifra
          hex contiene 4 bit, quindi due cifre descrivono un byte, da <C>00</C> a <C>ff</C>. In
          ASCII ogni carattere è un byte: <C>H</C> è 72, cioè <C>48</C> in hex, ed <C>e</C> è 101,
          cioè <C>65</C>. Scrivendo questi byte uno dopo l&apos;altro si ottiene{" "}
          <C>48656c6c6f</C> per <C>Hello</C>. Uno spazio è <C>20</C> e un line feed è <C>0a</C>.
        </P>
        <P>
          La corrispondenza completa è nella{" "}
          <ToolLink id="ascii-table" locale="it">
            tabella ASCII
          </ToolLink>
          , e <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> è lo standard ASCII
          originale per l&apos;uso in rete.
        </P>
      </Section>

      <Section title="Accenti, altri alfabeti ed emoji">
        <P>
          Il testo viene convertito nei suoi byte UTF-8 prima di essere scritto in hex, quindi
          l&apos;output corrisponde a quello di <C>xxd</C>, Node.js e viem. I caratteri ASCII
          restano di un byte; gli altri caratteri occupano da due a quattro byte, e la
          decodifica rilegge i byte come UTF-8:
        </P>
        <Table
          caption="Hex UTF-8 per caratteri non ASCII"
          head={["Testo", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Input rifiutati dal decodificatore">
        <P>La decodifica mostra un messaggio di errore e lascia vuoto il risultato quando:</P>
        <List>
          <Item>
            l&apos;hex ha un numero dispari di cifre, come <C>48656c6c6</C>, di solito per uno zero
            iniziale mancante o una copia rimasta troncata;
          </Item>
          <Item>
            contiene qualcosa di diverso da cifre hex, spazi bianchi e un <C>0x</C> o <C>0X</C>{" "}
            iniziale, come i due punti in <C>48:65</C> o la <C>G</C> in <C>4G</C>;
          </Item>
          <Item>
            i byte non sono testo UTF-8 valido, come <C>e9</C> (<C>é</C> in Latin-1) o{" "}
            <C>d83d</C> (metà di un&apos;emoji UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Stringhe hex in Web3">
        <P>
          Gli strumenti di Ethereum scrivono i byte come hex con prefisso <C>0x</C>, quindi i testi
          brevi compaiono spesso in hex nella calldata, nei dati degli eventi, negli slot di
          storage e nei valori <C>bytes32</C>. Incollando qui <C>0x48656c6c6f</C> si ottiene{" "}
          <C>Hello</C>. In Solidity, <C>bytes(&quot;Hello&quot;)</C> è proprio lo stesso{" "}
          <C>0x48656c6c6f</C>.
        </P>
        <P>
          Un valore <C>bytes32</C> è riempito a destra con byte zero, che si decodificano in
          caratteri NUL invisibili; rimuovi prima le coppie <C>00</C> finali. Nel codice, usa un
          helper che gestisca UTF-8:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          I messaggi di revert sono codificati secondo l&apos;ABI, non sono semplice testo in hex;
          decodificali con il{" "}
          <ToolLink id="revert-reason-decoder" locale="it">
            decodificatore del motivo di revert
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La conversione avviene nel tuo browser. Lo strumento non invia nulla in rete e non salva
          nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="it">
              Da binario a testo
            </ToolLink>{" "}
            mostra gli stessi byte come 0 e 1, con supporto UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="it">
              Convertitore di basi numeriche
            </ToolLink>{" "}
            per singoli numeri in hex, decimale e binario.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="it">
              Codificatore Base64
            </ToolLink>{" "}
            per una codifica testuale dei byte più compatta.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="it">
              Hash Keccak-256
            </ToolLink>{" "}
            per calcolare l&apos;hash di un input di testo o hex.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto l'hex in testo?",
      answer:
        "Scegli Decodifica (Hex → Testo), incolla l'hex e premi Decodifica in testo. Spazi, a capo e uno 0x iniziale sono accettati, quindi 0x48656c6c6f e 48 65 6c 6c 6f si decodificano entrambi in Hello.",
    },
    {
      question: "Come si scrive Hello in hex?",
      answer: "48656c6c6f. Ogni carattere ASCII è un byte, scritto con due cifre hex: 48 65 6c 6c 6f.",
    },
    {
      question: "Gestisce accenti ed emoji?",
      answer:
        "Sì. Il testo viene codificato come byte UTF-8, quindi é diventa c3a9, € diventa e282ac e 😀 diventa f09f9880, come con xxd, Node.js e viem. La decodifica rilegge i byte come UTF-8.",
    },
    {
      question: "Perché la decodifica mostra un errore?",
      answer:
        "L'input ha un numero dispari di cifre hex, contiene caratteri diversi da 0-9, a-f, spazi bianchi e uno 0x iniziale, oppure i suoi byte non sono testo UTF-8 valido. Il messaggio sotto i pulsanti indica quale dei casi si è verificato.",
    },
  ],
};
