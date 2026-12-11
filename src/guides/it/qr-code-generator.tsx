import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Generatore di QR code: da testo e URL a PNG",
  features: [
    "QR code da qualsiasi testo, URL o payload strutturato",
    "Dimensione dell'immagine da 128 a 1024 pixel, 256 per impostazione predefinita",
    "Download come file PNG esattamente della dimensione scelta",
    "Quiet zone standard di 4 moduli (ISO/IEC 18004)",
    "Versione QR più piccola scelta automaticamente, livello di correzione degli errori M",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Crea un QR code">
        <P>
          Scrivi o incolla in <strong>Testo o URL</strong>, imposta{" "}
          <strong>Dimensione QR code (128-1024)</strong> in pixel e premi{" "}
          <strong>Genera QR code</strong>. Il codice compare sotto come immagine nera su bianco, e{" "}
          <strong>Scarica QR code</strong> lo salva come <C>qrcode.png</C>.
        </P>
        <P>
          La dimensione parte da 256 e accetta numeri interi da 128 a 1024. Qualsiasi altro
          valore, compresi 0 o un campo vuoto, mostra{" "}
          <strong>La dimensione deve essere un numero intero di pixel da 128 a 1024.</strong>{" "}
          sotto il campo e non genera nulla. Un input vuoto, o con soli spazi, mostra{" "}
          <strong>Inserisci testo o URL</strong>. Un input troppo grande per qualsiasi QR code
          mostra <strong>Generazione del QR code non riuscita</strong>. A parte questo controllo,
          il testo viene codificato esattamente come lo scrivi, quindi uno spazio o un a capo
          finale diventa parte dei dati.
        </P>
      </Section>

      <Section title="Cosa finisce nel codice">
        <P>
          Lo strumento usa la libreria{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, che segue lo
          standard QR Code, ISO/IEC 18004. Sceglie la più piccola delle 40 versioni QR in grado di
          contenere i tuoi dati, da 21 × 21 moduli (versione 1) fino a 177 × 177 (versione 40), e
          divide il testo in segmenti numerici, alfanumerici e byte per mantenere il codice
          piccolo. La correzione degli errori è fissata al livello M, che può ripristinare circa
          il 15% dei moduli danneggiati o coperti.
        </P>
        <Table
          caption="Input di esempio e la versione QR che richiedono"
          head={["Input", "Versione", "Moduli"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Meno caratteri significano moduli meno numerosi e più grandi, che si scansionano più
          facilmente da lontano o quando il codice è stampato in piccolo, quindi accorcia gli URL
          lunghi quando puoi.
        </P>
      </Section>

      <Section title="Quanto ci sta in un QR code">
        <Table
          caption="Dati massimi al livello di correzione degli errori M (versione 40)"
          head={["Contenuto", "Massimo"]}
          rows={[
            ["Solo cifre", "5,596 cifre"],
            ["Maiuscole A-Z, cifre, spazio e $%*+-./:", "3,391 caratteri"],
            ["Qualsiasi altro testo (byte UTF-8)", "2,331 byte"],
          ]}
        />
        <P>
          Tutto ciò che è fuori dall&apos;insieme alfanumerico, lettere minuscole comprese, usa la
          modalità byte, e i caratteri non ASCII occupano più di un byte ciascuno in UTF-8:{" "}
          <C>é</C> occupa 2 byte, quindi ne entrano solo 1,165. I codici vicini a questi limiti
          sono densi e difficili da scansionare con un telefono; per tutto ciò che le persone
          dovranno scansionare, limita i payload a qualche centinaio di caratteri.
        </P>
      </Section>

      <Section title="Formati di payload per Wi-Fi, contatti e altro">
        <P>
          Un QR code memorizza solo testo. I telefoni agiscono su quel testo quando segue un
          formato noto, e lo strumento codifica qualunque cosa tu scriva, quindi il formato lo
          scrivi tu. La pagina{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          documenta i formati compresi dalla maggior parte delle app di scansione:
        </P>
        <Pre label="Payload comuni">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          Nei payload <C>WIFI:</C>, i caratteri <C>\</C>, <C>;</C>,{" "}
          <C>,</C>, <C>:</C> e <C>&quot;</C> all&apos;interno di un valore vanno preceduti da un
          backslash, altrimenti un nome di rete o una password che li contiene viene troncato. I
          parametri di query di un URL andrebbero codificati in percent-encoding con il{" "}
          <ToolLink id="url-encoder" locale="it">codificatore URL</ToolLink>, e un dominio
          internazionalizzato può essere scritto nella sua forma ASCII con il{" "}
          <ToolLink id="punycode" locale="it">convertitore Punycode</ToolLink>.
        </P>
      </Section>

      <Section title="Dimensione, margini e stampa">
        <List>
          <Item>
            <strong>Dimensione in pixel.</strong> Il PNG scaricato ha esattamente la dimensione
            che imposti. Ogni modulo riceve lo stesso numero intero di pixel, quindi nessun modulo
            è sfocato o più largo dei vicini, e i pixel avanzati allargano il bordo bianco. Ad
            esempio, <C>https://example.com</C> a 256 pixel ha moduli da 7 pixel con un bordo di
            40 pixel in alto e a sinistra e di 41 pixel in basso e a destra. 5,596 cifre a 1024
            pixel ottengono moduli da 5 pixel.
          </Item>
          <Item>
            <strong>Dati troppo densi per la dimensione.</strong> Un codice richiede almeno un
            pixel per modulo più il bordo. Se non ci sta, lo strumento mostra un messaggio come{" "}
            <strong>
              Questo testo richiede una dimensione di almeno 185 pixel perché ogni modulo occupi un
              pixel intero. Aumenta la dimensione o accorcia il testo.
            </strong>{" "}
            (5,596 cifre a 128 pixel) invece di creare un file più grande.
          </Item>
          <Item>
            <strong>Quiet zone.</strong> Lo strumento aggiunge un bordo bianco di almeno 4 moduli
            su ogni lato, come richiede ISO/IEC 18004. Mantieni bianco quel bordo quando collochi
            il codice su uno sfondo scuro o affollato.
          </Item>
          <Item>
            <strong>Contrasto.</strong> Mantieni il codice scuro su chiaro. I colori invertiti o a
            basso contrasto non funzionano con alcuni scanner.
          </Item>
          <Item>
            <strong>Contenuto statico.</strong> I dati si trovano nell&apos;immagine stessa. Non
            ci sono redirect, contatori di scansioni o scadenze, e non puoi modificare un codice
            già stampato, quindi provalo con un telefono prima di stamparlo.
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il QR code viene disegnato nel tuo browser e il PNG viene creato lì come data URL. Il
          tuo testo non viene inviato a un server né salvato, quindi puoi codificare una password
          Wi-Fi senza che passi da un servizio di terze parti. Per incorporare l&apos;immagine in
          HTML o CSS, il{" "}
          <ToolLink id="image-base64" locale="it">convertitore da immagine a Base64</ToolLink>{" "}
          trasforma il PNG scaricato in un data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo un QR code per un URL?",
      answer:
        "Incolla l'URL completo, https:// compreso, in Testo o URL, scegli una dimensione e premi Genera QR code. Poi premi Scarica QR code per salvarlo come PNG.",
    },
    {
      question: "Come creo un QR code per il Wi-Fi?",
      answer:
        "Inserisci un payload come WIFI:T:WPA;S:YourNetwork;P:YourPassword;; e genera il codice. Fai precedere da un backslash ogni backslash, punto e virgola, virgola, due punti o virgolette doppie presenti nel nome o nella password.",
    },
    {
      question: "I QR code scadono?",
      answer:
        "No. Il contenuto è memorizzato nell'immagine stessa, senza redirect né servizi di tracciamento, quindi il codice funziona finché il contenuto è valido. Inoltre non può essere modificato dopo la stampa.",
    },
    {
      question: "Quanto testo può contenere un QR code?",
      answer:
        "Con il livello di correzione degli errori usato da questo strumento (M), fino a 5,596 cifre, 3,391 caratteri alfanumerici maiuscoli o 2,331 byte di altro testo. Un input più lungo mostra Generazione del QR code non riuscita.",
    },
    {
      question: "I miei dati vengono inviati da qualche parte?",
      answer:
        "No. Il QR code viene generato nel tuo browser e il testo non viene caricato né salvato.",
    },
  ],
};
