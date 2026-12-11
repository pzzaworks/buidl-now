import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore di base numerica: decimale, binario, ottale ed esadecimale",
  features: [
    "Converti tra decimale, binario, ottale ed esadecimale",
    "Conversione in tempo reale: modifica uno qualsiasi dei quattro campi",
    "Risultati esatti per interi di qualsiasi dimensione",
    "Numeri negativi in ogni base",
    "Segnala le cifre non valide invece di tirare a indovinare",
    "Output esadecimale in maiuscolo",
    "Copia ogni valore con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Converti un numero tra basi diverse">
        <P>
          Lo strumento ha quattro campi collegati: <strong>Decimale (Base 10)</strong>,{" "}
          <strong>Binario (Base 2)</strong>, <strong>Ottale (Base 8)</strong> ed{" "}
          <strong>Esadecimale (Base 16)</strong>. Scrivi in uno qualsiasi di essi e gli altri tre
          si aggiornano mentre scrivi; non c&apos;è un pulsante di conversione. Ogni campo ha un
          pulsante per copiare, e <strong>Reimposta</strong> riporta tutti e quattro a <C>0</C>.
          Svuotare un campo ha lo stesso effetto.
        </P>
        <Table
          caption="Esempi di conversione"
          head={["Decimale", "Binario", "Ottale", "Esadecimale"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          L&apos;output esadecimale è in maiuscolo. Il campo in cui scrivi mantiene il testo così
          come l&apos;hai digitato, quindi <C>ff</C> resta in minuscolo mentre il decimale mostra{" "}
          <C>255</C>. Ogni campo accetta anche il suo prefisso abituale, in maiuscolo o in
          minuscolo: <C>0b</C> per il binario, <C>0o</C> per l&apos;ottale e <C>0x</C> per
          l&apos;esadecimale. Il binario <C>0b1010</C> dà <C>10</C>, l&apos;ottale <C>0o755</C>{" "}
          dà <C>493</C> e l&apos;esadecimale <C>0x1F</C> dà <C>31</C>.
        </P>
      </Section>

      <Section title="Come funzionano le basi posizionali">
        <P>
          In un sistema posizionale ogni cifra viene moltiplicata per la base elevata alla
          potenza della sua posizione, contata da 0 a partire da destra. Lo stesso valore si
          legge in modo diverso in ogni base:
        </P>
        <Pre label="1000 in ogni base">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Una cifra esadecimale corrisponde esattamente a quattro bit e una cifra ottale a tre,
          ed è per questo che l&apos;esadecimale è il modo abituale di scrivere byte, indirizzi e
          colori, e l&apos;ottale sopravvive nei permessi dei file Unix come <C>755</C>. Lo
          strumento legge le cifre una per una in un{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          di JavaScript e scrive il risultato con <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="I numeri grandi restano esatti">
        <P>
          Poiché i valori sono interi di precisione arbitraria e non numeri in virgola mobile,
          non c&apos;è alcun limite superiore né arrotondamento, anche oltre{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            Il decimale <C>9007199254740993</C> si converte nell&apos;esadecimale{" "}
            <C>20000000000001</C>.
          </Item>
          <Item>
            L&apos;esadecimale <C>ffffffffffffffff</C>, il più grande valore senza segno a 64 bit,
            dà il decimale <C>18446744073709551615</C>.
          </Item>
          <Item>
            Sessantaquattro cifre <C>F</C>, il più grande <C>uint256</C>, danno il decimale{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Questo rende lo strumento affidabile per ID a 64 bit, valori <C>uint256</C>, hash e
          chiavi private scritti come numeri. Per gli importi di token con decimali, il{" "}
          <ToolLink id="eth-unit-converter" locale="it">
            convertitore di unità ETH
          </ToolLink>{" "}
          gestisce la scala delle unità.
        </P>
      </Section>

      <Section title="Numeri negativi">
        <P>
          Ogni campo accetta un segno meno iniziale, e il risultato mantiene il segno in tutte e
          quattro le basi. Il decimale <C>-255</C> mostra il binario <C>-11111111</C>,
          l&apos;ottale <C>-377</C> e l&apos;esadecimale <C>-FF</C>; il binario <C>-101</C>{" "}
          mostra <C>-5</C>. Il meno va prima del prefisso, come in <C>-0x1F</C>. Lo strumento
          mostra valori con segno, non una rappresentazione in complemento a due.
        </P>
      </Section>

      <Section title="Input non valido">
        <P>
          Ogni carattere deve essere una cifra della base del campo. Quando non lo è, lo
          strumento lo indica sotto il campo, svuota gli altri tre campi e mantiene il tuo testo
          così puoi correggerlo:
        </P>
        <Table
          caption="Messaggi per input non valido"
          head={["Campo", "Cosa scrivi", "Messaggio"]}
          rows={[
            ["Decimale", <C key="i">12abc</C>, <C key="m">«a» non è una cifra valida in base 10</C>],
            ["Decimale", <C key="i">3.9</C>, <C key="m">«.» non è una cifra valida in base 10</C>],
            ["Decimale", <C key="i">1e3</C>, <C key="m">«e» non è una cifra valida in base 10</C>],
            ["Binario", <C key="i">1012</C>, <C key="m">«2» non è una cifra valida in base 2</C>],
            ["Esadecimale", <C key="i">1G</C>, <C key="m">«G» non è una cifra valida in base 16</C>],
          ]}
        />
        <P>
          Frazioni e notazione scientifica non sono supportate, quindi <C>3.9</C> e <C>1e3</C>{" "}
          vengono rifiutati invece di essere letti come <C>3</C> o <C>1</C>. Finché hai scritto
          solo un segno meno o un prefisso come <C>0x</C>, lo strumento aspetta le cifre senza
          dare errore.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Ogni conversione avviene nel tuo browser. Lo strumento non invia nulla in rete e non
          salva nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Trasforma un testo nei suoi byte esadecimali o binari con{" "}
            <ToolLink id="hex-text" locale="it">
              da hex a testo
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="binary-text" locale="it">
              da binario a testo
            </ToolLink>
            .
          </Item>
          <Item>
            Calcola i permessi ottali dei file come <C>755</C> con il{" "}
            <ToolLink id="chmod-calculator" locale="it">
              calcolatore chmod
            </ToolLink>
            .
          </Item>
          <Item>
            Converti un colore esadecimale in RGB e HSL con il{" "}
            <ToolLink id="color-converter" locale="it">
              convertitore di colori
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto un decimale in esadecimale?",
      answer:
        "Scrivi il numero nel campo Decimale (Base 10). Il campo Esadecimale (Base 16) si aggiorna mentre scrivi, in maiuscolo: 255 diventa FF e 1000 diventa 3E8.",
    },
    {
      question: "Posso incollare un valore esadecimale con il prefisso 0x?",
      answer:
        "Sì. Nel campo esadecimale, 0x1F viene letto come 31. Il campo binario accetta 0b e il campo ottale 0o allo stesso modo. Il prefisso resta nel campo in cui hai scritto, mentre gli altri campi mostrano il valore convertito.",
    },
    {
      question: "Gestisce numeri molto grandi?",
      answer:
        "Sì. La conversione usa BigInt, quindi non c'è alcun limite di dimensione né arrotondamento: l'esadecimale ffffffffffffffff dà esattamente 18446744073709551615, e anche i valori a 256 bit si convertono in modo esatto.",
    },
    {
      question: "Il convertitore supporta numeri negativi o frazioni?",
      answer:
        "I numeri negativi sono supportati in ogni campo: un segno meno iniziale dà un risultato con segno in tutte le basi, quindi il decimale -255 diventa l'esadecimale -FF e il binario -101 diventa -5. Non produce il complemento a due. Le frazioni non sono supportate, e 3.9 viene segnalato come cifra non valida.",
    },
  ],
};
