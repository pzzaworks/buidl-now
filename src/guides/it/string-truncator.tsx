import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Troncatore di stringhe: accorcia il testo con i puntini di sospensione",
  features: [
    "Tronca il testo a una lunghezza massima, ellissi compresa",
    "Ellissi alla fine, al centro o all'inizio",
    "Confini delle parole facoltativi, così le parole non vengono tagliate a metà",
    "Caratteri di ellissi personalizzati, come …",
    "Lunghezza di input e output mostrata in tempo reale, con le emoji contate come un solo carattere",
    "Copia il risultato con un clic",
  ],
  body: (
    <>
      <Section title="Tronca una stringa">
        <P>
          Incolla il testo in <strong>Input testo</strong> e imposta{" "}
          <strong>Lunghezza massima</strong> (50 per impostazione predefinita). Il risultato
          compare in <strong>Testo troncato</strong> mentre scrivi, e una riga sopra le opzioni
          mostra la lunghezza dell&apos;input e quella dell&apos;output in caratteri. Un testo che
          rientra già nel limite viene restituito invariato.
        </P>
        <P>Le altre impostazioni:</P>
        <List>
          <Item>
            <strong>Carattere/i di ellissi</strong>: ciò che segnala il taglio, <C>...</C> per
            impostazione predefinita. Puoi usare il carattere singolo <C>…</C> (U+2026) per
            risparmiare due caratteri, o qualsiasi altro indicatore. Un campo vuoto torna a{" "}
            <C>...</C>.
          </Item>
          <Item>
            <strong>Posizione dell&apos;ellissi</strong>: <strong>Fine</strong> mantiene
            l&apos;inizio, <strong>Inizio</strong> mantiene la fine e <strong>Centro</strong>{" "}
            mantiene entrambe le estremità.
          </Item>
          <Item>
            <strong>Rispetta i confini delle parole (evita di tagliarle)</strong>, attiva per
            impostazione predefinita, sposta il taglio su uno spazio così nessuna parola viene
            spezzata.
          </Item>
        </List>
        <P>
          L&apos;ellissi conta nel limite, quindi una Lunghezza massima di 20 dà sempre al
          massimo 20 caratteri, indicatore compreso. <strong>Reimposta</strong> cancella il testo
          e ripristina tutti i valori predefiniti.
        </P>
      </Section>

      <Section title="Fine, centro e inizio a confronto">
        <P>
          Tutte le righe qui sotto accorciano <C>The quick brown fox jumps over the lazy dog</C>{" "}
          (43 caratteri) a una Lunghezza massima di 20 con il <C>...</C> predefinito:
        </P>
        <Table
          caption="Risultati del troncamento per posizione e impostazione dei confini delle parole"
          head={["Posizione", "Confini delle parole", "Risultato", "Lunghezza"]}
          rows={[
            ["Fine", "Attivo", <C key="r">The quick brown...</C>, "18"],
            ["Fine", "Disattivo", <C key="r">The quick brown f...</C>, "20"],
            ["Centro", "Attivo o disattivo", <C key="r">The quick...lazy dog</C>, "20"],
            ["Inizio", "Attivo", <C key="r">...the lazy dog</C>, "15"],
            ["Inizio", "Disattivo", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Con i confini delle parole attivi, il risultato può essere più corto del limite: lo
          strumento rinuncia a qualche carattere piuttosto che lasciare <C>f...</C> in sospeso.
          Sposta il taglio solo quando uno spazio è ragionevolmente vicino. Alla fine,
          l&apos;ultimo spazio deve trovarsi oltre il primo 30% del limite; altrimenti la parola
          viene tagliata dove cade il limite, quindi anche una sola parola o un URL molto lunghi
          vengono comunque troncati.
        </P>
        <P>
          Con <C>…</C> come ellissi, il risultato Fine diventa <C>The quick brown…</C>, 16
          caratteri.
        </P>
      </Section>

      <Section title="Quando usare ciascuna posizione">
        <List>
          <Item>
            <strong>Fine</strong> per titoli, anteprime, meta description e celle di tabella, dove
            è l&apos;inizio a portare il significato.
          </Item>
          <Item>
            <strong>Centro</strong> per gli identificatori in cui contano entrambe le estremità,
            come percorsi di file, hash di transazioni e indirizzi di wallet.
          </Item>
          <Item>
            <strong>Inizio</strong> per i valori in cui conta soprattutto la fine, come la coda di
            un percorso lungo o di una riga di log.
          </Item>
        </List>
        <P>
          Un indirizzo Ethereum di 42 caratteri accorciato al centro a 13 caratteri mantiene il
          prefisso <C>0x</C> con altri tre caratteri, e gli ultimi cinque:
        </P>
        <Pre label="Indirizzo, poi Centro con Lunghezza massima 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Quando mostri un indirizzo accorciato, lascia disponibile il valore completo da
          copiare, e confronta più dei soli caratteri visibili prima di inviare fondi. Gli
          indirizzi sosia sono costruiti apposta per coincidere nei primi e negli ultimi
          caratteri.
        </P>
      </Section>

      <Section title="Casi limite">
        <List>
          <Item>
            <strong>Emoji e lettere accentate contano come un solo carattere.</strong> Le
            lunghezze sono contate in caratteri così come li vedi (grapheme cluster, individuati
            con{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), non in code unit UTF-16, quindi <C>Hi 😀😀😀 there</C> risulta di 12 caratteri, e
            un taglio non cade mai all&apos;interno di un&apos;emoji. Con Lunghezza massima 7,
            Fine e confini delle parole disattivati, diventa <C>Hi 😀...</C>. Anche un&apos;emoji
            di famiglia come <C>👨‍👩‍👧</C>, composta da più code point, conta come una sola e viene
            mantenuta o eliminata per intero: <C>👨‍👩‍👧 family photo</C> con Lunghezza massima 6
            dà <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>Il risultato non supera mai la Lunghezza massima.</strong> Quando il limite
            non è più lungo dell&apos;ellissi, non c&apos;è spazio per il testo, quindi è
            l&apos;ellissi stessa a essere tagliata al limite, come fa il <C>text-overflow</C> di
            CSS: Lunghezza massima 2 dà <C>..</C> e 3 dà <C>...</C>. In modalità Centro un
            carattere dispari va all&apos;inizio, quindi Lunghezza massima 4 dà <C>T...</C> e 5
            dà <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 o una Lunghezza massima vuota significano 50.</strong> Il campo torna al
            valore predefinito invece di produrre una stringa vuota.
          </Item>
          <Item>
            <strong>I limiti in byte sono un&apos;altra cosa.</strong> Colonne di database,
            segmenti SMS e alcune API limitano i byte, non i caratteri. In UTF-8 le lettere
            accentate occupano 2 byte e le emoji 4, quindi una stringa di 50 caratteri può
            superare di molto i 50 byte.
          </Item>
        </List>
      </Section>

      <Section title="Troncare nel codice e in CSS">
        <P>Solo per la visualizzazione, CSS può aggiungere l&apos;ellissi senza modificare il testo:</P>
        <Pre label="CSS (riga singola)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Vedi{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow su MDN
          </Ext>
          . Tronca la stringa stessa quando il limite fa parte dei dati, ad esempio il titolo di
          una pagina, una notifica o un campo con una lunghezza massima.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il troncamento avviene nel tuo browser mentre scrivi. Lo strumento non invia né salva
          il tuo testo.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="it">Conta caratteri, parole e righe</ToolLink>{" "}
            prima di scegliere un limite.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="it">Genera uno slug per URL</ToolLink> da un
            titolo.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="it">Comprimi gli spazi bianchi in eccesso</ToolLink>{" "}
            prima, così gli spazi non consumano il limite.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="it">Verifica il checksum di un indirizzo Ethereum</ToolLink>{" "}
            prima di accorciarlo per la visualizzazione.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "L'ellissi conta nella lunghezza massima?",
      answer:
        "Sì. Con Lunghezza massima 20 e l'ellissi predefinita a tre punti, vengono mantenuti al massimo 17 caratteri di testo, quindi il risultato non supera mai i 20 caratteri. Se il limite non è più grande dell'ellissi, è l'ellissi stessa a essere accorciata per rientrarvi.",
    },
    {
      question: "Come tronco senza tagliare le parole a metà?",
      answer:
        "Lascia attivo Rispetta i confini delle parole. Il taglio arretra fino allo spazio più vicino, quindi il risultato può essere qualche carattere più corto del limite. The quick brown fox jumps over the lazy dog a 20 caratteri diventa The quick brown... invece di The quick brown f...",
    },
    {
      question: "Come accorcio al centro un indirizzo di wallet o un hash?",
      answer:
        "Scegli Centro come posizione dell'ellissi e imposta la lunghezza che vuoi. Un indirizzo Ethereum con Lunghezza massima 13 diventa i primi cinque e gli ultimi cinque caratteri con ... in mezzo, ad esempio 0x71C...8976F.",
    },
    {
      question: "Come vengono contate le emoji e le lettere accentate?",
      answer:
        "Come un carattere ciascuna. Lo strumento conta i grapheme cluster, i caratteri che vedi, quindi un'emoji, una bandiera o una lettera con un accento combinante conta una volta sola e non viene mai tagliata a metà. La length delle String di JavaScript conta invece le code unit UTF-16 e dà un numero più alto per le emoji.",
    },
  ],
};
