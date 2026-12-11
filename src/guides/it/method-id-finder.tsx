import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Ricerca di Method ID: dal selettore da 4 byte alla firma della funzione",
  features: [
    "Cerca un method ID da 4 byte su 4byte.directory in una nuova scheda",
    "Accetta l'ID con o senza prefisso 0x o 0X, con lettere maiuscole o minuscole",
    "Controlla che l'ID sia composto esattamente da 8 caratteri hex prima di cercare",
    "Ricerche di esempio con un clic per transfer, approve e transferFrom di ERC-20",
  ],
  body: (
    <>
      <Section title="Cerca un method ID da 4 byte">
        <P>
          Incolla il method ID nel campo <strong>Method ID (4 byte)</strong> e premi{" "}
          <strong>Cerca su 4byte.directory</strong>. Una nuova scheda del browser apre la ricerca
          di <Ext href="https://www.4byte.directory/">4byte.directory</Ext> per quell&apos;ID, che
          elenca le firme di funzione registrate dagli utenti per quell&apos;ID. Lo strumento non
          recupera né mostra direttamente i risultati; si trovano nella pagina che si apre.
        </P>
        <P>
          L&apos;ID può essere scritto con o senza prefisso <C>0x</C> o <C>0X</C>, in maiuscolo o
          in minuscolo, e gli spazi attorno vengono rimossi. Lo strumento cerca sempre la forma in
          minuscolo, quindi <C>0xa9059cbb</C>, <C>a9059cbb</C> e <C>0XA9059CBB</C> aprono tutti{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. I pulsanti
          sotto <strong>Esempi comuni</strong> riempiono il campo con l&apos;ID di{" "}
          <C>transfer</C>, <C>approve</C> o <C>transferFrom</C> di ERC-20 ed eseguono subito la
          stessa ricerca. <strong>Reimposta</strong> svuota il campo e cancella eventuali errori.
        </P>
        <SubSection title="Errori di input">
          <Table
            caption="Input rifiutati dallo strumento"
            head={["Input", "Messaggio"]}
            rows={[
              ["Campo vuoto", "Inserisci un method ID"],
              [<C key="i">0xa9059cb</C>, "Formato del method ID non valido. Deve essere di 4 byte (8 caratteri hex)"],
              ["Calldata completi (più di 8 caratteri hex)", "Formato del method ID non valido. Deve essere di 4 byte (8 caratteri hex)"],
              [<C key="i">0x0xa9059cbb</C>, "Stesso messaggio: viene rimosso un solo prefisso"],
              [<C key="i">transfer(address,uint256)</C>, "Stesso messaggio: per questa direzione usa lo strumento del selettore di funzione"],
            ]}
          />
          <P>
            Se hai copiato tutti i dati di input di una transazione, tieni solo i primi 10
            caratteri (<C>0x</C> più 8 cifre hex).
          </P>
        </SubSection>
      </Section>

      <Section title="Cosa viene inviato, e a chi">
        <P>
          Mentre scrivi non esce nulla dalla pagina. Quando premi Cerca o un esempio, il tuo
          browser apre 4byte.directory con il method ID nell&apos;indirizzo, quindi quel sito
          riceve l&apos;ID e vede la tua visita come qualsiasi altro caricamento di pagina. Non
          viene incluso nient&apos;altro della pagina.
        </P>
      </Section>

      <Section title="Da dove viene un method ID">
        <P>
          Il method ID, o selettore di funzione, è costituito dai primi 4 byte dei calldata di una
          chiamata a un contratto. È l&apos;inizio dell&apos;hash Keccak-256 della firma canonica
          della funzione, come definito nella{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            specifica ABI di Solidity
          </Ext>
          . Un hash non si può invertire, quindi trovare la firma di un ID significa cercarla in
          una raccolta di firme di cui qualcuno ha già calcolato l&apos;hash. Questi sono gli ID
          che vedrai più spesso:
        </P>
        <Table
          caption="Method ID ERC-20 comuni"
          head={["Method ID", "Firma"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          I block explorer mostrano i dati di input di una transazione; se invece hai la
          transazione firmata grezza, il{" "}
          <ToolLink id="transaction-decoder" locale="it">
            decodificatore di transazioni
          </ToolLink>{" "}
          ne estrae il campo data.
        </P>
      </Section>

      <Section title="Leggere i risultati: collisioni e voci false">
        <P>
          4byte.directory è un database pubblico alimentato dagli utenti, e 4 byte consentono
          solo circa 4,3 miliardi di valori. Un ID può quindi avere più firme:{" "}
          <C>burn(uint256)</C> e <C>collate_propagate_storage(bytes16)</C> hanno entrambe hash che
          inizia con <C>0x42966c68</C>. Le firme possono anche essere costruite apposta per
          corrispondere a un ID noto e far sembrare innocua una chiamata. Considera un risultato
          come un candidato, poi verificalo:
        </P>
        <List ordered>
          <Item>
            Ricalcola l&apos;ID dal candidato con il{" "}
            <ToolLink id="function-selector" locale="it">
              calcolatore di selettori di funzione
            </ToolLink>
            .
          </Item>
          <Item>
            Decodifica gli argomenti con i tipi dei parametri del candidato (sezione successiva).
            Un candidato sbagliato di solito non si decodifica o dà valori senza senso, come un
            indirizzo con byte iniziali a zero.
          </Item>
          <Item>
            Se il contratto è verificato su un block explorer, la fonte autorevole è il suo
            sorgente o il suo ABI, non il database.
          </Item>
        </List>
        <P>
          Nessun risultato non significa che la chiamata non sia valida, solo che nessuno ha
          inviato quella firma. Controlla anche che tipo di hash hai: i dati di revert iniziano
          con un selettore di errore da 4 byte (prova il{" "}
          <ToolLink id="revert-reason-decoder" locale="it">
            decodificatore di motivi di revert
          </ToolLink>
          ), e un topic di log da 32 byte è l&apos;hash di un evento (vedi il{" "}
          <ToolLink id="event-topic" locale="it">
            calcolatore di topic di evento
          </ToolLink>
          ).
        </P>
      </Section>

      <Section title="Decodifica gli argomenti una volta nota la firma">
        <P>
          I calldata sono il method ID seguito dagli argomenti codificati in ABI. Prendi questa
          chiamata a <C>transfer</C>:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Togli i primi 4 byte, metti <C>0x</C> davanti al resto e decodificalo nel{" "}
          <ToolLink id="abi-encoder" locale="it">
            decodificatore ABI
          </ToolLink>{" "}
          con i tipi <C>address,uint256</C>:
        </P>
        <Pre label="Valori decodificati">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Se lasci il method ID, il decoder legge ogni word sfasata di 4 byte e restituisce dati
          senza senso senza alcun errore, qui l&apos;indirizzo{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> e un numero di 77 cifre.
        </P>
        <P>
          Nel codice, <C>decodeFunctionData</C> di viem riconosce l&apos;ID e decodifica gli
          argomenti in un solo passaggio quando hai l&apos;ABI:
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
          Altri strumenti per leggere le transazioni si trovano negli{" "}
          <PageLink href="/?category=web3" locale="it">
            strumenti per sviluppatori Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come trovo la funzione dietro un method ID da 4 byte?",
      answer:
        "Incolla l'ID, per esempio 0xa9059cbb, nello strumento e premi Cerca su 4byte.directory. Una nuova scheda apre le corrispondenze del database per quell'ID, in questo caso transfer(address,uint256). Conferma la corrispondenza con il sorgente verificato del contratto, quando esiste.",
    },
    {
      question: "Perché un method ID ha più firme?",
      answer:
        "Un method ID è composto solo da 4 byte di un hash Keccak-256, quindi firme diverse possono collidere, e il database accetta qualsiasi firma il cui hash corrisponda all'ID, comprese quelle costruite per imitare funzioni note. burn(uint256) e collate_propagate_storage(bytes16) danno entrambe 0x42966c68.",
    },
    {
      question: "Questo strumento invia i miei dati da qualche parte?",
      answer:
        "Solo quando premi Cerca o un esempio: il browser apre 4byte.directory con il method ID nell'URL, quindi quel sito riceve l'ID. La validazione avviene nella pagina e non viene inviato nulla mentre scrivi.",
    },
    {
      question: "E se 4byte.directory non trova corrispondenze?",
      answer:
        "Semplicemente la firma non è stata inviata. Cerca il sorgente verificato o l'ABI del contratto su un block explorer, controlla se i 4 byte sono un selettore di errore preso da dati di revert invece che di una funzione, oppure ipotizza una firma e confronta il suo selettore con il calcolatore di selettori di funzione.",
    },
  ],
};
