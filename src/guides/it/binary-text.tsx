import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiBinaryTable } from "@/guides/en/binary-text";

// asciiBinaryTable lists A-Z, then a-z, then 0-9 as [character, 8-bit binary].
const upperRows = asciiBinaryTable.slice(0, 26);
const lowerRows = asciiBinaryTable.slice(26, 52);
const digitRows = asciiBinaryTable.slice(52);

const asciiRows = upperRows.map(([upper, upperBits], index) => {
  const [lower, lowerBits] = lowerRows[index];
  const digitRow = digitRows[index];
  return [
    upper,
    <C key="upper">{upperBits}</C>,
    lower,
    <C key="lower">{lowerBits}</C>,
    digitRow ? digitRow[0] : "",
    digitRow ? <C key="digit">{digitRow[1]}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Decodificatore binario: da binario a testo e da testo a binario",
  features: [
    "Decodifica il binario (gruppi da 8 bit) in testo",
    "Codifica il testo in binario a 8 bit separato da spazi",
    "Supporto UTF-8 per lettere accentate, caratteri CJK ed emoji",
    "Spazi e a capo facoltativi in decodifica",
    "Errori chiari per cifre non valide, byte incompleti e UTF-8 non valido",
  ],
  body: (
    <>
      <Section title="Decodificare il binario o codificare il testo">
        <P>
          Scegli una modalità, incolla l&apos;input e premi il pulsante.{" "}
          <strong>Decodifica</strong> trasforma una stringa di 0 e 1 in testo:{" "}
          <C>01001000 01101001</C> diventa <C>Hi</C>. <strong>Codifica</strong> fa il percorso
          inverso e scrive ogni byte del tuo testo come 8 cifre binarie, separate da un singolo
          spazio.
        </P>
        <P>
          In decodifica, spazi, tabulazioni e a capo vengono ignorati, quindi{" "}
          <C>0100100001101001</C> e un dump di bit diviso su più righe si decodificano allo stesso
          modo. Il testo è gestito come UTF-8, quindi lettere accentate, caratteri cinesi,
          giapponesi o coreani ed emoji si convertono in entrambe le direzioni, non solo
          l&apos;ASCII semplice. La conversione avviene nel tuo browser; lo strumento non invia né
          salva il tuo input.
        </P>
      </Section>

      <Section title="Come funziona la conversione da binario a testo">
        <P>
          I computer memorizzano il testo come byte, e un byte è composto da 8 bit. La
          decodifica avviene in tre passaggi: dividere i bit in gruppi da 8, leggere ogni gruppo
          come un numero da 0 a 255, poi decodificare quella sequenza di byte come testo UTF-8.
          Per l&apos;ASCII semplice ogni carattere è esattamente un byte:
        </P>
        <Table
          caption="Decodifica di 01001000 01101001"
          head={["Binario", "Decimale", "Hex", "Carattere"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          I caratteri fuori dall&apos;ASCII richiedono da due a quattro byte in UTF-8. I primi bit
          di ogni byte indicano il suo ruolo: <C>0xxxxxxx</C> è un carattere di un byte,{" "}
          <C>110xxxxx</C>, <C>1110xxxx</C> e <C>11110xxx</C> iniziano un carattere di due, tre o
          quattro byte, e <C>10xxxxxx</C> indica un byte di continuazione. Ecco perché il
          codificatore può produrre più gruppi di quanti caratteri abbia il tuo testo:
        </P>
        <Table
          caption="Byte UTF-8 di alcuni caratteri"
          head={["Carattere", "Code point", "Byte", "Binario"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (i turca senza punto)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          La struttura dei byte è definita nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, sezione 3</Ext>.
          La codifica è semplicemente il contrario: prima i byte UTF-8, poi ogni byte completato a
          8 cifre binarie.
        </P>
      </Section>

      <Section title="Errori che potresti vedere">
        <P>Quando l&apos;input non può essere testo, il decodificatore si ferma con un messaggio invece di tirare a indovinare:</P>
        <List>
          <Item>
            <strong>Stringa binaria non valida. Sono consentiti solo 0 e 1.</strong> Nell&apos;input
            c&apos;è qualcosa di diverso da 0, 1 o spazi, come un <C>2</C>, una <C>O</C> digitata
            al posto di uno zero o una virgola tra i byte. Un input vuoto dà lo stesso messaggio.
          </Item>
          <Item>
            <strong>La lunghezza della stringa binaria deve essere un multiplo di 8.</strong> Il
            numero di bit non si divide in byte interi. La causa tipica è uno zero iniziale perso:{" "}
            <C>1001000 01101001</C> ha solo 15 bit perché <C>H</C> ha perso il suo primo <C>0</C>.
            Completa ogni gruppo fino a 8 cifre.
          </Item>
          <Item>
            <strong>Questi byte non sono testo UTF-8 valido.</strong> I bit formano byte interi, ma
            non si decodificano come UTF-8, per esempio un <C>11101001</C> isolato (un byte
            iniziale di tre byte senza nulla dopo), un byte di continuazione vagante come{" "}
            <C>10000000</C> o un&apos;emoji troncata. Controlla se manca un byte o ce n&apos;è uno
            di troppo.
          </Item>
        </List>
      </Section>

      <Section title="Tabella binaria ASCII (A-Z, a-z, 0-9)">
        <P>
          Le lettere maiuscole iniziano con <C>010</C>, le minuscole con <C>011</C> e le cifre con{" "}
          <C>0011</C> seguito dalla cifra in quattro bit. Maiuscole e minuscole differiscono di un
          solo bit (valore 32).
        </P>
        <Table
          caption="Codici binari di A-Z, a-z e 0-9"
          head={["Char", "Binario", "Char", "Binario", "Cifra", "Binario"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Codifiche correlate">
        <P>
          Gli stessi byte si possono scrivere in altre notazioni. Usa il{" "}
          <ToolLink id="hex-text" locale="it">convertitore da hex a testo</ToolLink> per due cifre
          esadecimali per byte, il{" "}
          <ToolLink id="base64-text" locale="it">codificatore e decodificatore Base64</ToolLink>{" "}
          per un trasporto compatto e sicuro come testo. Quando i bit sono un numero e non un
          testo,{" "}
          <ToolLink id="number-base" locale="it">converti i numeri binari in decimale o hex</ToolLink>{" "}
          con il convertitore di base numerica. Per punti e linee invece di bit, prova il{" "}
          <ToolLink id="morse-code" locale="it">traduttore di codice Morse</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto il binario in testo?",
      answer:
        "Scegli Decodifica, incolla i bit e premi Decodifica. Lo strumento rimuove gli spazi, divide i bit in byte da 8 bit e li decodifica come UTF-8, quindi 01001000 01101001 diventa Hi.",
    },
    {
      question: "Che cosa significa 01001000 01101001?",
      answer:
        "È la parola Hi. 01001000 è 72, il codice ASCII di H, e 01101001 è 105, il codice di i.",
    },
    {
      question: "Perché il binario deve essere un multiplo di 8 bit?",
      answer:
        "Il testo è memorizzato come byte e ogni byte è composto da 8 bit, quindi il decodificatore ha bisogno di byte interi. Se il conto non torna, di solito un gruppo ha perso uno zero iniziale: completalo di nuovo fino a 8 cifre.",
    },
    {
      question: "Come converto il testo in binario?",
      answer:
        "Scegli Codifica, scrivi o incolla il testo e premi Codifica. Ogni byte UTF-8 viene scritto come 8 cifre binarie separate da uno spazio, quindi A diventa 01000001.",
    },
    {
      question: "La conversione da binario a testo funziona con i caratteri UTF-8?",
      answer:
        "Sì. La codifica usa UTF-8, quindi é diventa 11000011 10101001 e 中 diventa tre byte, e la decodifica rilegge l'UTF-8. I byte che non sono UTF-8 valido producono un errore invece di testo illeggibile.",
    },
  ],
};
