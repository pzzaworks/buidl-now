import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "Codificatore e decodificatore ABI",
  features: [
    "Codifica i valori in hex ABI, gli stessi byte di abi.encode di Solidity",
    "Decodifica l'hex ABI nei valori originali, mostrati come JSON",
    "Tipi statici e dinamici: address, bool, intN, uintN, bytesN, bytes, string",
    "Array, array a dimensione fissa e tuple, annidati in qualsiasi combinazione",
    "Valori in un unico array JSON, con interi di qualsiasi dimensione letti in modo esatto",
    "Nomi dei parametri facoltativi nell'elenco dei tipi",
    "L'input da decodificare viene ripulito dagli spazi e il prefisso 0x mancante viene aggiunto",
    "Messaggi di errore per indirizzi non validi, numeri fuori intervallo e lunghezze errate",
  ],
  body: (
    <>
      <Section title="Codificare e decodificare parametri ABI">
        <P>La pagina ha due pannelli indipendenti:</P>
        <List>
          <Item>
            <strong>Codifica parametri ABI</strong>: inserisci i tipi Solidity in{" "}
            <strong>Tipi (separati da virgola)</strong> e i valori in{" "}
            <strong>Valori (formato array JSON)</strong>, poi premi <strong>Codifica</strong>. Il
            risultato compare sotto <strong>Dati codificati</strong> con un pulsante per copiarlo.
          </Item>
          <Item>
            <strong>Decodifica parametri ABI</strong>: inserisci i tipi e incolla l&apos;hex in{" "}
            <strong>Dati codificati (hex)</strong>, poi premi <strong>Decodifica</strong>. I valori
            compaiono sotto <strong>Valori decodificati</strong> come JSON.
          </Item>
        </List>
        <P>
          Ogni pannello ha il proprio pulsante <strong>Reimposta</strong>. Codifica e decodifica
          avvengono nel tuo browser con{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> e{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> di
          viem; non viene fatta alcuna richiesta di rete. L&apos;output è la codifica standard dei
          soli parametri, cioè ciò che restituisce <C>abi.encode</C> di Solidity. Non ha un
          selettore di funzione davanti e non è la codifica compatta di <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Come scrivere tipi e valori">
        <P>
          I tipi si scrivono come in Solidity, separati da virgole. Sono ammessi spazi e nomi dei
          parametri (<C>address to, uint256 amount</C> produce la stessa codifica di{" "}
          <C>address,uint256</C>). Le tuple vanno tra parentesi tonde, come{" "}
          <C>(address,uint256)</C>, e gli array usano le parentesi quadre: <C>uint256[]</C>,{" "}
          <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          I valori sono un unico array JSON con un elemento per tipo, nello stesso ordine dei
          tipi:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          per <C>address,uint256</C>. Senza le parentesi quadre esterne lo strumento mostra{" "}
          <C>I valori devono essere un array JSON con un elemento per tipo, per esempio [&quot;0x...&quot;, 1].</C>{" "}
          Le stringhe richiedono le virgolette doppie; gli apici singoli non sono JSON valido. Il
          valore di un array o di una tupla è a sua volta un array JSON dentro quello esterno, quindi
          un singolo <C>uint256[]</C> si scrive <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Come scrivere ogni valore"
          head={["Tipo", "Valore", "Note"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Con checksum o tutto minuscolo. Un indirizzo con maiuscole e minuscole e un checksum errato viene rifiutato."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Un numero JSON, esatto a qualsiasi dimensione, oppure una stringa decimale o esadecimale 0x. Le frazioni come 1.5 vengono rifiutate."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true o false, senza virgolette"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Codificata in UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Stringa esadecimale di qualsiasi lunghezza"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Stringa esadecimale di esattamente N byte"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Un array JSON; gli array a dimensione fissa richiedono esattamente k elementi"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Un array JSON dei componenti, in ordine"],
          ]}
        />
        <SubSection title="Gli interi grandi vengono letti in modo esatto">
          <P>
            Un semplice <C>JSON.parse</C> trasforma ogni numero in un double JavaScript, che è
            esatto solo fino a 2^53, quindi <C>123456789012345678901</C> diventerebbe in silenzio{" "}
            <C>123456789012345683968</C>. Lo strumento legge da sé i letterali numerici e conserva
            ogni cifra: <C>[123456789012345678901]</C> per un <C>uint256</C> codifica esattamente
            quel valore, come la versione tra virgolette{" "}
            <C>[&quot;123456789012345678901&quot;]</C>. Funzionano anche i numeri interi in forma
            esponenziale (<C>1e18</C> è 10^18). Un numero con parte frazionaria viene rifiutato
            invece che arrotondato: <C>[1.5]</C> mostra{" "}
            <C>1.5 non è un numero intero che rientra in un tipo intero ABI.</C> Per importi in wei
            e in token, il <ToolLink id="eth-unit-converter" locale="it">convertitore di unità ETH</ToolLink>{" "}
            fornisce l&apos;intero da incollare.
          </P>
        </SubSection>
      </Section>

      <Section title="Come è strutturata la codifica">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            specifica ABI di Solidity
          </Ext>{" "}
          codifica ogni valore in parole da 32 byte. I tipi statici (<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C>, e tuple o array fissi composti da essi) restano al loro posto:
          numeri e indirizzi riempiti a sinistra, <C>bytesN</C> a destra. Tipi{" "}
          <C>address,uint256</C> con valori{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Dati codificati, divisi in parole">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          I tipi dinamici (<C>string</C>, <C>bytes</C>, <C>T[]</C>) mettono nella testa un offset
          che punta alla coda, dove sono memorizzati la lunghezza e il contenuto. Tipi{" "}
          <C>string,uint256</C> con valori <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Dati codificati, divisi in parole">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Gli interi con segno usano il complemento a due, quindi <C>int256</C> <C>-1</C> è
          composto da 32 byte di <C>ff</C>. Un valore negativo per un tipo <C>uint</C> è un
          errore.
        </P>
      </Section>

      <Section title="Costruire i calldata per una chiamata di funzione">
        <P>
          I calldata sono il selettore di funzione da 4 byte seguito dagli argomenti codificati,
          cioè ciò che restituiscono <C>abi.encodeWithSelector</C> e{" "}
          <C>abi.encodeWithSignature</C>. Ottieni il selettore dal{" "}
          <ToolLink id="function-selector" locale="it">calcolatore di selettori di funzione</ToolLink>{" "}
          (<C>0xa9059cbb</C> per <C>transfer(address,uint256)</C>) e aggiungi in coda i Dati
          codificati dell&apos;esempio precedente senza il loro <C>0x</C>:
        </P>
        <Pre label="calldata di transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Decodifica: cosa incollare">
        <P>
          I valori uint e int tornano come stringhe decimali, gli indirizzi con il checksum
          EIP-55, e tuple e array come array JSON annidati. Decodificare il primo esempio
          restituisce{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Rimuovi il selettore.</strong> Se incolli i calldata con i loro primi 4 byte,
            ogni parola viene decodificata spostata di 4 byte senza alcun errore: l&apos;indirizzo
            sopra torna come <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Togli prima le 8
            cifre esadecimali dopo <C>0x</C>. Lo stesso vale per i dati di revert: dopo aver
            rimosso <C>0x08c379a0</C>, il payload di <C>Error(string)</C> decodificato con il tipo{" "}
            <C>string</C> restituisce il messaggio.
          </Item>
          <Item>
            <strong>Incolla l&apos;hex così com&apos;è.</strong> Spazi e a capo attorno vengono
            rimossi e uno <C>0x</C> mancante viene aggiunto, quindi <C>000000...0000</C> si
            decodifica come <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Fornisci dati sufficienti.</strong> Troppi pochi byte per i tipi danno errore;
            per <C>uint256</C> e <C>0x1234</C> il messaggio è{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>La decodifica non dimostra i tipi.</strong> Qualsiasi sequenza di 64 byte si
            decodifica come <C>address,uint256</C>. Controlla che i valori abbiano senso, oppure
            conferma la firma con il{" "}
            <ToolLink id="method-id-finder" locale="it">ricercatore di method ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Errori di codifica">
        <Table
          caption="Errori di codifica comuni e loro cause"
          head={["Tipi", "Valori", "Messaggio (prima riga)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          La prima riga corrisponde a un numero di valori diverso dal numero di tipi, di solito un
          valore mancante. Un JSON non valido, per esempio con apici singoli o con uno{" "}
          <C>0x10</C> senza virgolette, indica il carattere in cui l&apos;analisi si è fermata:{" "}
          <C>[0x10]</C> restituisce{" "}
          <C>I valori non sono JSON valido (problema al carattere 3). Stringhe e indirizzi
          richiedono le virgolette doppie.</C> Un errore di checksum su un indirizzo di cui ti fidi
          di solito significa che è stato ridigitato; lo{" "}
          <ToolLink id="address-checksum" locale="it">strumento di checksum degli indirizzi</ToolLink>{" "}
          fornisce la forma corretta.
        </P>
      </Section>

      <Section title="Lo stesso nel codice">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          In ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> e{" "}
          <C>.decode(types, data)</C> fanno lo stesso con un array di stringhe di tipo. In
          Solidity, <C>abi.encode(to, amount)</C> e <C>abi.decode(data, (address, uint256))</C>.
          Per calcolare l&apos;hash dei byte codificati, come in{" "}
          <C>keccak256(abi.encode(...))</C>, incollali nello{" "}
          <ToolLink id="keccak-hash" locale="it">strumento Keccak-256</ToolLink> in modalità Hex.
          Altri strumenti si trovano tra gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come inserisco i valori nel codificatore ABI?",
      answer:
        "Scrivi un unico array JSON con un valore per tipo, nell'ordine dei tipi: per address,uint256 inserisci [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Stringhe e indirizzi richiedono le virgolette doppie, e i valori di array e tuple sono array JSON annidati. Gli interi possono essere scritti senza virgolette a qualsiasi dimensione.",
    },
    {
      question: "È abi.encode o abi.encodePacked?",
      answer:
        "abi.encode. Ogni valore occupa almeno una parola da 32 byte e i tipi dinamici portano offset e lunghezze. abi.encodePacked concatena i valori senza riempimento e non è supportato da questo strumento.",
    },
    {
      question: "Perché la decodifica dei calldata dà valori strani?",
      answer:
        "I calldata iniziano ancora con il selettore di funzione da 4 byte. Il decodificatore legge quindi ogni parola spostata di 4 byte, il che produce valori come un indirizzo con byte zero iniziali, senza segnalare alcun errore. Rimuovi le prime 8 cifre esadecimali dopo 0x e decodifica di nuovo.",
    },
    {
      question: "Gli interi grandi vengono codificati in modo esatto?",
      answer:
        "Sì. Lo strumento legge da sé i letterali numerici invece di usare JSON.parse, quindi un 123456789012345678901 senza virgolette resta esatto invece di diventare il double 123456789012345683968. Funzionano anche stringhe decimali o esadecimali 0x tra virgolette. I numeri con parte frazionaria vengono rifiutati invece che arrotondati.",
    },
    {
      question: "Come costruisco i calldata per una chiamata a un contratto?",
      answer:
        "Codifica qui gli argomenti, poi metti il selettore da 4 byte della funzione davanti all'hex codificato. Per transfer(address,uint256) il selettore è 0xa9059cbb, che puoi calcolare con il calcolatore di selettori di funzione.",
    },
  ],
};
