import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Terminatore di stringa in C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tabulazione"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Fine riga su Linux e macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "In coppia con LF (CR LF) su Windows e negli header HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Avvia le sequenze di colore e cursore del terminale"],
  ["127", "0x7F", "DEL", "", "Cancellazione"],
];

export const guide: ToolGuide = {
  heading: "Tabella ASCII: codici decimali, esadecimali, ottali e binari",
  features: [
    "Tutti i 128 caratteri ASCII con valori decimali, esadecimali, ottali e binari a 8 bit",
    "Nomi e abbreviazioni dei 33 caratteri di controllo",
    "Ricerca per decimale, hex, carattere o descrizione",
    "Filtro per intervallo decimale",
    "Mostra solo i caratteri stampabili o solo quelli di controllo",
  ],
  body: (
    <>
      <Section title="Trovare il codice di un carattere">
        <P>
          La tabella elenca tutti i 128 caratteri ASCII, uno per riga, con le colonne{" "}
          <strong>Dec</strong>, <strong>Hex</strong>, <strong>Oct</strong>, <strong>Binario</strong>,{" "}
          <strong>Char</strong> e <strong>Descrizione</strong>. Puoi restringerla in tre modi,
          anche combinandoli:
        </P>
        <List>
          <Item>
            <strong>Cerca</strong> confronta il valore decimale, il valore esadecimale, il
            carattere e i nomi dei caratteri di controllo, ignorando maiuscole e minuscole. I
            valori esadecimali, ottali e binari con un prefisso come <C>0x41</C> vengono cercati
            in modo esatto.
          </Item>
          <Item>
            <strong>Filtra per intervallo (decimale)</strong> mantiene le righe da Inizio a Fine,
            estremi inclusi. Da 48 a 57 si ottengono le dieci cifre.
          </Item>
          <Item>
            <strong>Tutti (128)</strong>, <strong>Stampabili (95)</strong> e{" "}
            <strong>Controllo (33)</strong> passano da un gruppo di caratteri all&apos;altro.{" "}
            <strong>Reimposta</strong> cancella tutti i filtri.
          </Item>
        </List>
        <P>Una ricerca di <C>65</C> restituisce due righe, perché 65 è sia un valore decimale sia un valore esadecimale:</P>
        <Table
          caption="Risultato della ricerca di 65"
          head={["Dec", "Hex", "Oct", "Binario", "Char", "Descrizione"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Carattere «A»"],
            ["101", "0x65", "145", "01100101", "e", "Carattere «e»"],
          ]}
        />
      </Section>

      <Section title="Consigli per la ricerca">
        <List>
          <Item>
            <strong>I numeri con prefisso sono esatti.</strong> <C>0x41</C> o <C>\x41</C>{" "}
            (esadecimale), <C>0o101</C> (ottale) e <C>0b1000001</C> (binario) restituiscono
            ciascuno solo la riga di 65, <C>A</C>.
          </Item>
          <Item>
            <strong>I numeri senza prefisso corrispondono in qualsiasi punto di Dec o Hex.</strong>{" "}
            <C>41</C> trova sia 41 (<C>)</C>) sia 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Un singolo carattere trova quel carattere.</strong> <C>a</C> (o{" "}
            <C>&apos;a&apos;</C> tra apici) restituisce <C>A</C> e <C>a</C>, perché la ricerca
            ignora maiuscole e minuscole. Una singola cifra corrisponde anche al codice con quel
            valore decimale: <C>5</C> restituisce ENQ (5) e la cifra <C>5</C> (53).
          </Item>
          <Item>
            <strong>Cerca i caratteri di controllo per nome.</strong> <C>LF</C> trova il line
            feed (10), <C>del</C> trova 127, ed <C>esc</C> trova sia ESC (27) sia DLE (16), il cui
            nome è Data Link Escape. L&apos;etichetta Carattere «X» delle righe stampabili non
            viene cercata, quindi una parola come <C>character</C> non trova nulla.
          </Item>
          <Item>
            <strong>Gli spazi attorno alla ricerca vengono ignorati.</strong> Incollare{" "}
            <C> 65 </C> funziona come <C>65</C>.
          </Item>
          <Item>
            <strong>Inizio deve essere minore di Fine.</strong> Un intervallo come da 90 a 65 non
            mostra alcuna riga.
          </Item>
        </List>
      </Section>

      <Section title="Come è organizzato l'ASCII">
        <P>
          L&apos;ASCII è un codice a 7 bit: 128 valori, da 0 a 127, standardizzato come ANSI X3.4
          e descritto per l&apos;uso in rete nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. Lo strumento mostra la
          colonna binaria con 8 cifre, perché il valore occupa un byte con il bit più alto a zero.
        </P>
        <Table
          caption="Intervalli ASCII"
          head={["Intervallo (decimale)", "Hex", "Contenuto"]}
          rows={[
            ["0-31 e 127", "0x00-0x1F, 0x7F", "Caratteri di controllo (33)"],
            ["32", "0x20", "Spazio, mostrato come ␣ nella colonna Char"],
            ["48-57", "0x30-0x39", "Cifre 0-9"],
            ["65-90", "0x41-0x5A", "Maiuscole A-Z"],
            ["97-122", "0x61-0x7A", "Minuscole a-z"],
            ["Resto di 33-126", "", "Punteggiatura e simboli"],
          ]}
        />
        <P>La disposizione ha alcune proprietà utili:</P>
        <List>
          <Item>
            Una lettera maiuscola e la sua forma minuscola differiscono di 32 (<C>0x20</C>, un
            solo bit): <C>A</C> è 65 e <C>a</C> è 97, quindi invertire quel bit cambia maiuscola e
            minuscola.
          </Item>
          <Item>
            Il valore di una cifra è il suo codice meno 48: <C>7</C> è 55.
          </Item>
          <Item>
            Il gruppo Stampabili (da 32 a 126) include lo spazio. Il gruppo Controllo comprende da
            0 a 31 più 127 (DEL), ed è per questo che ha 33 voci.
          </Item>
        </List>
      </Section>

      <Section title="I caratteri di controllo che incontrerai">
        <Table
          caption="Caratteri di controllo comuni"
          head={["Dec", "Hex", "Nome", "Escape", "Dove lo vedi"]}
          rows={controlRows}
        />
        <P>
          I fine riga sono la fonte di problemi più comune: un file scritto su Windows termina
          ogni riga con CR LF (13 10), mentre gli strumenti Unix si aspettano solo LF. Un{" "}
          <C>\r</C> di troppo alla fine di una riga rompe gli script di shell e i confronti tra
          stringhe. Il{" "}
          <ToolLink id="hex-text" locale="it">Codificatore/decodificatore Hex</ToolLink> mostra i
          byte grezzi di un testo, così puoi individuare le coppie <C>0d 0a</C>.
        </P>
      </Section>

      <Section title="L'ASCII nel codice">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Oltre il 127">
        <P>
          La tabella si ferma a 127 perché l&apos;ASCII finisce lì. I valori da 128 a 255 non sono
          ASCII: le cosiddette tabelle ASCII estese sono code page separate, come ISO-8859-1 o
          Windows 1252, che non concordano tra loro. Oggi il testo è quasi sempre{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, che mantiene i valori
          da 0 a 127 esattamente come l&apos;ASCII e codifica ogni altro carattere in due-quattro
          byte, ciascuno pari a 128 o più. Qualsiasi file ASCII è quindi anche UTF-8 valido.
        </P>
        <P>
          Per i caratteri non ASCII, usa il{" "}
          <ToolLink id="unicode-escape" locale="it">Codificatore di escape Unicode</ToolLink>; per
          convertire stringhe intere, il{" "}
          <ToolLink id="binary-text" locale="it">Codificatore/decodificatore binario</ToolLink>; e
          per singoli valori in qualsiasi base, il{" "}
          <ToolLink id="number-base" locale="it">Convertitore di base numerica</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          La tabella viene generata nel tuo browser e la ricerca non esce mai dalla pagina. Nulla
          di ciò che scrivi viene inviato a un server.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual è il codice ASCII di A?",
      answer:
        "La A maiuscola vale 65 in decimale, 0x41 in esadecimale, 101 in ottale e 01000001 in binario. La a minuscola vale 97 (0x61), esattamente 32 in più, e questo vale per ogni lettera.",
    },
    {
      question: "Quanti sono i caratteri ASCII?",
      answer:
        "128, numerati da 0 a 127. 95 sono stampabili (da 32 a 126, spazio compreso) e 33 sono caratteri di controllo (da 0 a 31, più il 127 per DEL).",
    },
    {
      question: "Qual è la differenza tra LF e CR?",
      answer:
        "LF (line feed, 10, \\n) termina una riga su Linux e macOS. CR (carriage return, 13, \\r) si usa insieme a LF come CR LF su Windows e in protocolli come HTTP. Mescolarli è una causa comune di script rotti e confronti di testo falliti.",
    },
    {
      question: "Come cerco un carattere dal suo codice esadecimale?",
      answer:
        "Scrivi il codice con il suo prefisso, come 0x41 o \\x41, e la tabella mostra esattamente quella riga (65, A). Senza prefisso, 41 viene cercato in qualsiasi punto delle colonne decimale ed esadecimale, quindi restituisce sia 41 sia 0x41. I prefissi ottale (0o101) e binario (0b1000001) funzionano allo stesso modo.",
    },
    {
      question: "L'ASCII esteso (da 128 a 255) è incluso?",
      answer:
        "No. L'ASCII definisce solo i valori da 0 a 127. I valori superiori appartengono ad altre codifiche come ISO-8859-1, Windows 1252 o UTF-8, e indicano caratteri diversi in ciascuna, quindi la tabella non li elenca.",
    },
  ],
};
