import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 byte a zero)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 byte a zero)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calcolatore di indirizzi CREATE2",
  features: [
    "Indirizzo del contratto CREATE2 da deployer, salt e init code (EIP-1014)",
    "Init code oppure un hash dell'init code già calcolato",
    "Salt come hex a 32 byte o come numero decimale riempito fino a 32 byte",
    "Passaggi del calcolo numerati: hash dell'init code, input concatenato di 85 byte, keccak256 e ultimi 20 byte",
    "Risultato con checksum EIP-55",
    "Ricerca di prefissi vanity sui salt da 0 a 99,999",
  ],
  body: (
    <>
      <Section title="Calcola un indirizzo CREATE2">
        <P>
          Inserisci tre valori e premi <strong>Calcola indirizzo</strong>. Il{" "}
          <strong>deployer</strong> è il contratto che esegue <C>CREATE2</C>, di solito una
          factory, non il wallet che invia la transazione. Il <strong>salt</strong> è di 32 byte in
          hex (<C>0x</C> più 64 cifre) oppure un numero decimale, che lo strumento riempie a
          sinistra fino a 32 byte, esattamente come <C>bytes32(uint256(n))</C>. Il terzo input è
          l&apos;<strong>init code</strong> (il bytecode di creazione) oppure, se spunti{" "}
          <strong>Ho l&apos;hash dell&apos;init code</strong>, il suo hash keccak256.
        </P>
        <P>
          Il risultato è l&apos;indirizzo previsto nel formato del{" "}
          <ToolLink id="address-checksum" locale="it">checksum degli indirizzi EIP-55</ToolLink>,
          seguito da un elenco numerato di tutti i valori intermedi: l&apos;hash dell&apos;init
          code, il deployer, il salt riempito, l&apos;input concatenato di 85 byte, il suo hash
          keccak256 e gli ultimi 20 byte. Puoi verificare ogni passaggio a mano con un{" "}
          <ToolLink id="keccak-hash" locale="it">calcolatore di hash Keccak-256</ToolLink>. Il
          calcolo avviene nel tuo browser senza alcuna chiamata di rete; lo strumento non invia né
          salva i tuoi input.
        </P>
      </Section>

      <Section title="Come si calcola l'indirizzo CREATE2">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> definisce
          l&apos;indirizzo così:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="La formula, byte per byte">
          <Table
            head={["Parte", "Byte", "Che cos'è"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Un prefisso costante"],
              ["address", "20", "Il deployer (il contratto che esegue CREATE2)"],
              ["salt", "32", "Un valore qualsiasi di 32 byte scelto dal deployer"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash del bytecode di creazione"],
              ["Totale sottoposto a hash", "85", "keccak256 produce 32 byte; l'indirizzo sono gli ultimi 20"],
            ]}
          />
          <P>
            L&apos;esempio 4 dell&apos;EIP, con deployer{" "}
            <C>0x00000000000000000000000000000000deadbeef</C>, salt <C>3405691582</C> (inserito come
            decimale, diventa <C>0x...cafebabe</C>) e init code <C>0xdeadbeef</C>, mostra ogni
            passaggio che lo strumento stampa:
          </P>
          <Pre label="Passaggi del calcolo">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code o hash dell'init code">
          <P>
            L&apos;init code è il bytecode di creazione: la logica del constructor più il codice
            runtime che restituisce, con gli argomenti del constructor codificati in ABI aggiunti in
            fondo. Non è il bytecode runtime che vedi su un block explorer dopo il deploy. Se uno
            script o una libreria ti fornisce già <C>keccak256(initCode)</C>, incolla quell&apos;hash;
            il risultato è identico e ti risparmi di incollare una lunga stringa di bytecode.
          </P>
        </SubSection>
        <SubSection title="Perché 0xff">
          <P>
            CREATE calcola l&apos;hash della codifica RLP di <C>[sender, nonce]</C>. EIP-1014
            spiega che <C>0xff</C> può aprire solo una codifica RLP di dati lunghi molti petabyte,
            quindi un input CREATE2 non può mai collidere con un input CREATE e i due schemi non
            possono produrre lo stesso indirizzo.
          </P>
        </SubSection>
      </Section>

      <Section title="Esempio pratico: verifica i vettori di test di EIP-1014">
        <P>
          Incolla una riga qualsiasi nello strumento e confronta. Sono gli esempi 0, 1 e 2
          dell&apos;EIP, e lo strumento restituisce esattamente questi indirizzi:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Indirizzo"]} rows={vectorRows} />
        <P>
          Ogni input cambia il risultato da solo. Le righe 0 e 1 differiscono solo per il deployer,
          le righe 1 e 2 solo per il salt. L&apos;esempio 3 dell&apos;EIP mantiene il deployer e il
          salt della riga 0 ma usa l&apos;init code <C>0xdeadbeef</C>, e l&apos;indirizzo diventa{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE e CREATE2 a confronto">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Indirizzo ricavato da",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, ultimi 20 byte
              </>,
              <>
                <C>0xff</C>, deployer, salt e <C>keccak256(init_code)</C>
              </>,
            ],
            ["Dipende dall'ordine dei deploy", "Sì, tramite il nonce", "No"],
            ["Noto prima del deploy", "Solo se conosci il nonce futuro", "Sì, a partire dai soli input"],
            ["Stessi input, stesso indirizzo", "No, il nonce cresce soltanto", "Sì; il deploy fallisce se a quell'indirizzo c'è già del codice"],
          ]}
        />
        <P>
          Questa pagina calcola solo indirizzi CREATE2; non calcola gli indirizzi CREATE basati sul
          nonce.
        </P>
      </Section>

      <Section title="Errori comuni che danno l'indirizzo sbagliato">
        <List>
          <Item>
            <strong>Il tuo wallet come deployer.</strong> Quando il deploy lo fa una factory, nell&apos;hash
            entra l&apos;indirizzo della factory, non quello che ha firmato la transazione.
          </Item>
          <Item>
            <strong>Bytecode runtime al posto del codice di creazione.</strong> Usa l&apos;output{" "}
            <C>bytecode</C> del compilatore, non <C>deployedBytecode</C> né il codice letto dalla
            chain.
          </Item>
          <Item>
            <strong>Argomenti del constructor mancanti.</strong> Fanno parte dell&apos;init code,
            quindi{" "}
            <ToolLink id="abi-encoder" locale="it">codifica in ABI gli argomenti del constructor</ToolLink>{" "}
            e aggiungili in coda al bytecode. Argomenti diversi danno un indirizzo diverso.
          </Item>
          <Item>
            <strong>Un salt che non è di 32 byte.</strong> <C>0x1234</C> viene rifiutato; scrivi il
            numero in decimale oppure riempilo tu fino a 64 cifre hex. Nota che <C>0x00...01</C>{" "}
            (riempito a sinistra) e <C>0x01...00</C> sono salt diversi.
          </Item>
          <Item>
            <strong>Dare per scontato che l&apos;indirizzo sia lo stesso su ogni chain.</strong> È
            lo stesso solo dove esiste la stessa factory allo stesso indirizzo e l&apos;init code è
            identico byte per byte (stesse impostazioni del compilatore, stessi argomenti del
            constructor).
          </Item>
          <Item>
            <strong>Chain con una propria VM.</strong> Su ZKsync Era, i contratti compilati per EraVM
            ottengono indirizzi da una formula diversa (che include nell&apos;hash anche un prefisso{" "}
            <C>zksyncCreate2</C> e l&apos;input del constructor), secondo la{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              documentazione di ZKsync
            </Ext>
            . Questo strumento implementa solo la formula di Ethereum.
          </Item>
        </List>
        <P>
          Un init code molto grande può anche non riuscire affatto a fare il deploy; puoi{" "}
          <ToolLink id="contract-size-calculator" locale="it">
            confrontare la dimensione del contratto con il limite di 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factory per deploy deterministici">
        <P>
          Poiché il deployer fa parte dell&apos;hash, per ottenere lo stesso indirizzo su molte
          chain serve la stessa factory allo stesso indirizzo su ognuna di esse. Due factory sono
          molto diffuse:
        </P>
        <List>
          <Item>
            Il{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>{" "}
            all&apos;indirizzo <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Il suo calldata è
            il salt di 32 byte seguito dall&apos;init code. È il <C>create2_deployer</C> predefinito
            di Foundry: un <C>forge script</C> in broadcast instrada{" "}
            <C>new Contract{"{salt: ...}"}()</C> attraverso di esso, e <C>cast create2</C> lo usa
            quando non passi <C>--deployer</C>.
          </Item>
          <Item>
            La singleton factory di <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext>{" "}
            all&apos;indirizzo <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, con{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. Lo stato dell&apos;EIP è Stagnant.
          </Item>
        </List>
        <P>
          Prima di affidarti a una delle due, verifica che abbia del codice a quell&apos;indirizzo
          sulla chain di destinazione. Questo strumento non controlla la chain e non fa il deploy di
          nulla.
        </P>
      </Section>

      <Section title="Trova un indirizzo vanity cercando il salt">
        <P>
          Passa a <strong>Modalità vanity</strong>, inserisci il deployer, l&apos;init code (o il
          suo hash) e un prefisso hex, poi premi <strong>Trova salt vanity</strong>. Lo strumento
          prova i salt 0, 1, 2 e così via fino a 99,999 nel tuo browser e si ferma al primo
          indirizzo che inizia con il prefisso (maiuscole e minuscole vengono ignorate). Il salt
          trovato viene mostrato e copiato nel campo del salt, così puoi tornare indietro e vedere
          il calcolo completo. Con il deterministic deployment proxy come deployer, init code{" "}
          <C>0x00</C> e prefisso <C>cafe</C>, trova il salt 22486 (<C>0x...57d6</C>) e{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Ogni carattere hex in più rende una corrispondenza 16 volte più rara: un prefisso di 4
          caratteri richiede in media 65,536 tentativi e uno di 5 caratteri 1,048,576. Su 100,000
          salt, un prefisso di 3 caratteri è praticamente certo, uno di 4 caratteri salta fuori
          circa il 78% delle volte e uno di 5 caratteri circa il 9%. Vengono confrontati solo i
          prefissi. Per pattern più lunghi o suffissi, usa un salt miner dedicato multi-thread o su
          GPU, come <C>cast create2</C> qui sotto.
        </P>
      </Section>

      <Section title="Calcolalo nel codice">
        <P>
          In Solidity, una factory può prevedere i propri deploy (è lo stesso codice che mostra lo
          strumento):
        </P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, passa{" "}
          <C>bytecode</C> oppure <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Con Foundry, <C>cast compute-address</C> accetta <C>--salt</C> più{" "}
          <C>--init-code</C> o <C>--init-code-hash</C>, e <C>cast create2</C> cerca salt con{" "}
          <C>--starts-with</C>, <C>--ends-with</C> o <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Per altri calcolatori come questo, guarda{" "}
          <PageLink href="/?category=web3" locale="it">tutti gli strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si calcola l'indirizzo di un contratto CREATE2?",
      answer:
        "Calcola con keccak256 l'hash di 0xff, dell'indirizzo del deployer di 20 byte, del salt di 32 byte e del keccak256 dell'init code messi insieme (85 byte) e tieni gli ultimi 20 byte. Il calcolatore qui sopra lo fa a partire da deployer, salt e init code (o il suo hash) ed elenca tutti i valori intermedi.",
    },
    {
      question: "Qual è la differenza tra CREATE e CREATE2?",
      answer:
        "CREATE ricava l'indirizzo dal mittente e dal suo nonce, quindi dipende da quanti contratti sono stati distribuiti prima. CREATE2 usa il deployer, un salt e l'hash dell'init code, quindi l'indirizzo è noto prima del deploy ed è sempre lo stesso ogni volta che si usano gli stessi input.",
    },
    {
      question: "Gli argomenti del constructor cambiano l'indirizzo CREATE2?",
      answer:
        "Sì. Gli argomenti del constructor codificati in ABI vengono aggiunti in coda al bytecode di creazione, e l'hash viene calcolato sull'intero init code. Se cambi un argomento cambia l'hash dell'init code e, con esso, l'indirizzo.",
    },
    {
      question: "Un indirizzo CREATE2 è lo stesso su ogni chain?",
      answer:
        "Solo se la stessa factory è distribuita allo stesso indirizzo su ogni chain e l'init code è identico byte per byte. Le chain con una propria VM, come ZKsync Era per i contratti EraVM, usano una derivazione diversa, quindi lì l'indirizzo è diverso.",
    },
    {
      question: "Che cos'è il salt in CREATE2 e quanto deve essere lungo?",
      answer:
        "Il salt è un valore di 32 byte scelto dal deployer, così una stessa factory può mettere lo stesso codice a molti indirizzi diversi. Deve essere esattamente di 32 byte; questo strumento accetta anche un numero decimale e lo riempie a sinistra, quindi 1 diventa 0x00...01.",
    },
    {
      question: "Posso ottenere un indirizzo di contratto vanity con CREATE2?",
      answer:
        "Sì, provando salt finché l'indirizzo non ha il pattern che vuoi. La modalità vanity dello strumento prova i salt da 0 a 99,999 per un prefisso hex, il che basta per 3 caratteri e spesso per 4. Ogni carattere in più richiede 16 volte più tentativi, quindi per prefissi più lunghi serve un salt miner dedicato.",
    },
  ],
};
