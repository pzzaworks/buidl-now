import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Calcolatore di hash Keccak-256",
  features: [
    "Hash Keccak-256 come quello usato da Ethereum e dal keccak256 di Solidity",
    "La modalità Testo calcola l'hash dei byte UTF-8 dell'input, anche quando sembra hex",
    "La modalità Hex calcola l'hash dei byte grezzi, con o senza prefisso 0x, e rifiuta l'hex non valido",
    "L'hash si aggiorna mentre scrivi; cambiare modalità ricalcola l'hash dello stesso input",
    "Copia l'hash da 32 byte con un clic",
  ],
  body: (
    <>
      <Section title="Calcola l'hash Keccak-256 di testo o hex">
        <P>
          Scegli <strong>Testo</strong> o <strong>Hex</strong> in alto, poi scrivi o incolla nel
          riquadro <strong>Input</strong>. L&apos;hash da 32 byte compare nel campo{" "}
          <strong>Hash Keccak-256</strong> mentre scrivi, come stringa hex con prefisso{" "}
          <C>0x</C> e un pulsante per copiarla. <strong>Hash</strong> ricalcola,{" "}
          <strong>Reimposta</strong> svuota input e output, e passare da Testo a Hex o viceversa
          ricalcola l&apos;hash di ciò che è già nel riquadro con la nuova modalità.
        </P>
        <P>
          L&apos;hash viene calcolato nel tuo browser con{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">la funzione keccak256 di viem</Ext>,
          la stessa che usano le librerie Ethereum. Non viene inviato nulla in rete, quindi puoi
          calcolare in sicurezza l&apos;hash di dati che non incolleresti in un sito web con un
          backend.
        </P>
      </Section>

      <Section title="Modalità Testo e modalità Hex">
        <P>
          Un hash si calcola su dei byte, quindi la modalità decide quali byte rappresenta il tuo
          input. La modalità Testo usa la codifica UTF-8 dei caratteri; la modalità Hex legge
          l&apos;input come cifre esadecimali, due per byte. Gli stessi otto caratteri danno due
          hash diversi:
        </P>
        <Table
          caption="Input di esempio e relativo hash Keccak-256"
          head={["Modalità", "Input", "Keccak-256"]}
          rows={[
            ["Testo", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Testo", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Testo", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          La seconda riga è l&apos;origine dei selettori di funzione: i primi 4 byte,{" "}
          <C>0xa9059cbb</C>, sono il selettore di <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Dettagli del parser hex">
          <List>
            <Item>
              Il prefisso <C>0x</C> è facoltativo: <C>deadbeef</C> e <C>0xdeadbeef</C> danno lo
              stesso hash, e le cifre maiuscole sono accettate.
            </Item>
            <Item>
              Spazi e interruzioni di riga prima e dopo l&apos;hex vengono ignorati, ma non quelli
              al suo interno.
            </Item>
            <Item>
              L&apos;hex non valido viene rifiutato con un errore e senza hash. Qualcosa come{" "}
              <C>zz</C> o <C>0xde ad</C> (con uno spazio) mostra{" "}
              <em>
                Hex non valido. Usa solo le cifre 0-9 e a-f, con prefisso 0x facoltativo e senza
                spazi. Per calcolare l’hash come stringa, passa a Testo.
              </em>
            </Item>
            <Item>
              Anche un numero dispari di cifre viene rifiutato, perché non corrisponde a un numero
              intero di byte: <C>0xabc</C> mostra{" "}
              <em>
                Hex non valido: l’input ha un numero dispari di cifre, quindi non corrisponde a
                byte interi. Aggiungi uno 0 iniziale se intendevi questo.
              </em>{" "}
              Inserisci <C>0x0abc</C> per calcolare l&apos;hash dei byte <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Testo che sembra hex">
          <P>
            La modalità Testo calcola sempre l&apos;hash dei caratteri che hai scritto. Il testo{" "}
            <C>0xdeadbeef</C> è lungo 10 caratteri, quindi dà{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, non
            l&apos;hash dei 4 byte <C>0xd4fd4e18...</C> che dà la modalità Hex. Fai attenzione a
            questo nel codice: <C>toBytes</C> di viem legge come hex una stringa che inizia con{" "}
            <C>0x</C>, quindi per il testo usa <C>stringToBytes</C>.
          </P>
        </SubSection>
        <SubSection title="Hash di un input vuoto">
          <P>
            Con il riquadro vuoto non viene mostrato alcun hash. Per ottenere l&apos;hash di zero
            byte, inserisci <C>0x</C>, che viene interpretato come dati vuoti:
          </P>
          <Pre label="keccak256 di un input vuoto">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Incontrerai questo valore on-chain: è il code hash di un account che esiste ma non ha
            codice, come restituito da <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 non è SHA3-256">
        <P>
          Ethereum ha adottato Keccak prima che il NIST completasse lo standard SHA-3.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, lo SHA-3
          definitivo, ha mantenuto la{" "}
          <Ext href="https://keccak.team/keccak.html">permutazione Keccak</Ext> ma ha cambiato il
          padding, quindi SHA3-256 e Keccak-256 restituiscono hash diversi per lo stesso input.
          Entrambi sono lunghi 256 bit, il che rende facile non accorgersi dello scambio:
        </P>
        <Table
          caption="Keccak-256 e SHA3-256 a confronto"
          head={["Input", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["vuoto", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          La funzione{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          di Solidity e l&apos;opcode <C>KECCAK256</C> dell&apos;EVM (un tempo chiamato{" "}
          <C>SHA3</C>) sono Keccak-256. Una funzione di libreria chiamata <C>sha3_256</C>, o{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> di Node, è la versione FIPS e non
          corrisponderà a Ethereum.
        </P>
      </Section>

      <Section title="Dove Ethereum usa Keccak-256">
        <List>
          <Item>
            <strong>Selettori di funzioni ed errori</strong>: i primi 4 byte dell&apos;hash della
            firma. Il{" "}
            <ToolLink id="function-selector" locale="it">
              calcolatore di selettori di funzione
            </ToolLink>{" "}
            fa il taglio al posto tuo.
          </Item>
          <Item>
            <strong>Topic degli eventi</strong>: il topic0 di un log è l&apos;hash completo della
            firma dell&apos;evento; vedi il{" "}
            <ToolLink id="event-topic" locale="it">
              calcolatore di topic di evento
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Indirizzi</strong>: l&apos;indirizzo di un account sono gli ultimi 20 byte
            dell&apos;hash della sua chiave pubblica (
            <ToolLink id="private-key-to-address" locale="it">
              da chiave privata a indirizzo
            </ToolLink>
            ), e il checksum EIP-55 mette in maiuscolo le lettere in base all&apos;hash
            dell&apos;indirizzo in minuscolo (
            <ToolLink id="address-checksum" locale="it">
              checksum degli indirizzi
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Storage slot</strong>: il valore di un mapping si trova all&apos;hash della
            chiave e dello slot del mapping (
            <ToolLink id="contract-storage-slot" locale="it">
              calcolatore di storage slot
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Firme e deployment</strong>: i dati tipizzati EIP-712 (
            <ToolLink id="eip712-hasher" locale="it">
              hasher EIP-712
            </ToolLink>
            ) e gli indirizzi CREATE2 (
            <ToolLink id="create2-address-predictor" locale="it">
              predittore CREATE2
            </ToolLink>
            ) sono costruiti a partire da hash Keccak-256 annidati.
          </Item>
        </List>
      </Section>

      <Section title="Riprodurre keccak256(abi.encode(...))">
        <P>
          Solidity calcola l&apos;hash di byte, quindi per ottenere lo stesso risultato di{" "}
          <C>keccak256(abi.encode(a, b))</C> devi calcolare l&apos;hash degli stessi byte che usa
          il contratto. Prima codifica i valori, poi calcola l&apos;hash del risultato in modalità
          Hex. Per esempio, lo storage slot di{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> per un{" "}
          <C>mapping(address =&gt; uint256)</C> allo slot 0:
        </P>
        <List ordered>
          <Item>
            Nel{" "}
            <ToolLink id="abi-encoder" locale="it">
              codificatore ABI
            </ToolLink>
            , codifica i tipi <C>address,uint256</C> con i valori{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Incolla qui i dati codificati in modalità Hex.</Item>
        </List>
        <Pre label="Chiave e slot codificati, poi l'hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> concatena i valori senza padding, quindi i suoi byte e il suo
          hash sono diversi da quelli di <C>abi.encode</C>. Costruisci a mano i byte packed (per
          una <C>string</C>, la modalità Testo dà gli stessi byte) e fai attenzione alle
          collisioni: <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> e{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> producono gli stessi byte e lo
          stesso hash.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Calcolare l&apos;hash dell&apos;hex come testo.</strong> <C>deadbeef</C> e{" "}
            <C>0xdeadbeef</C> in modalità Testo sono 8 e 10 caratteri, non 4 byte. Usa la modalità
            Hex per i dati che sono già byte.
          </Item>
          <Item>
            <strong>Caratteri invisibili.</strong> Maiuscole e minuscole, spazi e
            un&apos;interruzione di riga finale cambiano tutti l&apos;hash: <C>hello</C> dà{" "}
            <C>0x1c8aff95...</C>, <C>Hello</C> dà <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Calcolalo nel codice">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          In ethers v6, <C>id(text)</C> equivale a <C>keccak256(toUtf8Bytes(text))</C>, e{" "}
          <C>keccak256(bytesLike)</C> calcola l&apos;hash di byte. In Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Per i checksum MD5, SHA-1 e SHA-256, usa il{" "}
          <ToolLink id="hash-generator" locale="it">
            generatore di hash
          </ToolLink>
          . Altri strumenti per lavorare con i contratti si trovano negli{" "}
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
      question: "Keccak-256 è uguale a SHA-3?",
      answer:
        "No. Ethereum usa il Keccak-256 originale, mentre SHA3-256 di FIPS 202 usa un padding diverso, quindi i due danno hash diversi per lo stesso input. Per esempio l'hash di un input vuoto è 0xc5d24601...5d85a470 con Keccak-256 e a7ffc6f8...80f8434a con SHA3-256.",
    },
    {
      question: "Devo calcolare l'hash del mio input come testo o come hex?",
      answer:
        "Usa Testo per stringhe come firme di funzioni o messaggi, il cui hash viene calcolato sui byte UTF-8. Usa Hex per dati che sono già byte, come valori codificati ABI o un indirizzo, perché in quel caso le cifre hex rappresentano byte e non caratteri.",
    },
    {
      question: "Qual è l'hash Keccak-256 di una stringa vuota?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. In questo strumento un riquadro vuoto non mostra nulla, quindi inserisci 0x per calcolare l'hash di zero byte. Lo stesso valore è il code hash di un account esistente senza codice.",
    },
    {
      question: "Come ottengo qui lo stesso risultato di keccak256(abi.encode(...)) di Solidity?",
      answer:
        "Codifica i valori con il codificatore ABI usando gli stessi tipi del contratto, poi incolla l'hex codificato in questo strumento in modalità Hex. Per abi.encodePacked, costruisci invece i byte senza padding, perché la codifica packed e quella standard producono hash diversi.",
    },
  ],
};
