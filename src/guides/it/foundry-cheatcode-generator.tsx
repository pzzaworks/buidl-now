import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Impostano msg.sender (e tx.origin) per la chiamata successiva o fino a stopPrank"],
  ["Saldo", "vm.deal, hoax", "Impostano un saldo in ETH; hoax fa anche il prank"],
  ["Tempo", "vm.warp, skip, rewind", "Impostano o spostano block.timestamp"],
  ["Blocco", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Impostano block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Simulano i dati restituiti da una chiamata, o verificano che una chiamata avvenga"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Generatore di cheatcode Foundry",
  features: [
    "Sfoglia 17 cheatcode Foundry e helper di forge-std in cinque categorie",
    "Cerca per nome o descrizione",
    "Sintassi, tipi dei parametri e uno snippet di esempio per ogni voce",
    "Genera una chiamata di una riga dai tuoi argomenti, con campi obbligatori e controlli sui letterali",
    "Copia la riga generata o l'esempio con un clic",
  ],
  body: (
    <>
      <Section title="Genera una chiamata a un cheatcode">
        <P>
          Scegli una categoria (<strong>Tutti</strong>, <strong>Pranking</strong>,{" "}
          <strong>Saldo</strong>, <strong>Tempo</strong>, <strong>Blocco</strong> o{" "}
          <strong>Mock</strong>) oppure scrivi in <strong>Cerca cheatcode...</strong>, che cerca sia
          nel nome sia nella descrizione, quindi cercando <C>timestamp</C> trovi <C>vm.warp</C>,{" "}
          <C>skip</C> e <C>rewind</C>. Fai clic su una voce per vedere la sua{" "}
          <strong>Sintassi</strong>, un input per ogni parametro e un blocco{" "}
          <strong>Esempio di utilizzo</strong>. Compila i parametri e premi{" "}
          <strong>Genera codice</strong>.
        </P>
        <P>
          Il generatore scrive la funzione da chiamare, i tuoi valori in ordine e una{" "}
          <C>);</C> di chiusura. I valori vengono inseriti così come li scrivi, quindi variabili
          Solidity, letterali con unità e chiamate <C>abi.encode</C> funzionano. Ogni campo è
          obbligatorio; uno vuoto viene segnalato invece di essere compilato:
        </P>
        <Pre label="Codice generato">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Compila tutti i parametri: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Due tipi di letterale vengono riscritti perché la riga compili:</P>
        <List>
          <Item>
            Un indirizzo hex in un campo <C>address</C> riceve il suo checksum EIP-55, perché
            Solidity rifiuta i letterali di indirizzo senza checksum: 40 cifre hex di <C>ab</C>{" "}
            diventano <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Un indirizzo con
            maiuscole e minuscole il cui checksum non corrisponde viene rifiutato come probabile
            errore di battitura, e viene rifiutato anche un valore <C>0x</C> che non è di 40 cifre
            hex.
          </Item>
          <Item>
            Un hex <C>0x</C> in un campo <C>bytes</C> diventa un letterale stringa hex, poiché un{" "}
            <C>0x70a08231</C> nudo in Solidity è un numero: <C>0x70A08231</C> viene scritto come{" "}
            <C>hex&quot;70a08231&quot;</C>. Un numero dispari di cifre hex è un errore.
          </Item>
        </List>
        <P>
          Tutto il resto non viene controllato, quindi una variabile scritta male fallisce solo
          quando esegui <C>forge build</C>. Tieni a portata di mano il blocco Esempio di utilizzo
          per avere il contesto.
        </P>
      </Section>

      <Section title="Che cosa coprono le 17 voci">
        <P>
          I cheatcode sono funzioni dell&apos;istanza <C>vm</C> esposta dal contratto{" "}
          <C>Test</C> di forge-std. Foundry intercetta le chiamate all&apos;indirizzo dei
          cheatcode e modifica l&apos;EVM di test invece di eseguire codice. L&apos;elenco completo
          si trova nel{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">riferimento dei cheatcode di Foundry</Ext>{" "}
          e in <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          di forge-std.
        </P>
        <Table caption="Categorie di cheatcode nel generatore" head={["Categoria", "Voci", "Che cosa fanno"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> dura esattamente una chiamata esterna; <C>vm.startPrank</C> dura fino a{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> deve precedere il codice che effettua la
          chiamata, e <C>vm.mockCall</C> resta attivo fino a <C>vm.clearMockedCalls</C> o alla
          fine del test.
        </P>
      </Section>

      <Section title="Cheatcode, overload e helper di forge-std">
        <P>
          Due voci sono overload del cheatcode che le precede e generano una chiamata a esso:{" "}
          <strong>vm.prank with origin</strong> scrive <C>vm.prank(alice, bob);</C> usando{" "}
          <C>prank(address msgSender, address txOrigin)</C>, e{" "}
          <strong>vm.mockCall with value</strong> scrive{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          usando <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> e <C>hoax</C> non sono cheatcode ma helper di{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          di forge-std, ereditati da <C>Test</C>, quindi il generatore li chiama senza il prefisso{" "}
          <C>vm.</C>: <C>skip(1 days);</C>, <C>rewind(3600);</C> e <C>hoax(alice, 10 ether);</C>.
          Non aggiungere <C>vm.</C> a mano: <C>vm.hoax</C> non esiste, e <C>vm.skip</C> è un
          cheatcode diverso, <C>vm.skip(bool)</C>, che segna il test corrente come saltato.
        </P>
      </Section>

      <Section title="Errori comuni nei test">
        <List>
          <Item>
            <strong>Prank consumato troppo presto.</strong> <C>vm.prank</C> si applica alla
            chiamata esterna successiva, compreso un getter che chiami per costruire un argomento.
            Calcola prima gli argomenti, oppure usa <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Unità sbagliate.</strong> <C>vm.deal</C> e <C>vm.fee</C> accettano wei.
            Scrivere <C>100 ether</C> o <C>20 gwei</C> nel campo è più chiaro che contare gli zeri.
          </Item>
          <Item>
            <strong>Warp invece di skip.</strong> <C>vm.warp(86400)</C> imposta il timestamp a
            86400, vicino al 1970. Per andare avanti a partire da adesso, usa <C>skip(1 days)</C> o{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>. Per trovare un timestamp reale, usa il{" "}
            <ToolLink id="block-timestamp-converter" locale="it">convertitore di timestamp dei blocchi</ToolLink>.
          </Item>
          <Item>
            <strong>Dati del mock che non corrispondono.</strong> <C>vm.mockCall</C> confronta il
            calldata, quindi costruiscilo con <C>abi.encodeWithSelector</C> o controlla il
            selettore con il{" "}
            <ToolLink id="function-selector" locale="it">calcolatore di selettori di funzione</ToolLink>.
            Gli argomenti grezzi si possono produrre con il{" "}
            <ToolLink id="abi-encoder" locale="it">codificatore ABI</ToolLink>.
          </Item>
          <Item>
            <strong>deal su un token.</strong> <C>vm.deal(address, uint256)</C> imposta solo ETH.
            Per i saldi ERC-20 forge-std ha un helper separato,{" "}
            <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          Il generatore è un elenco statico e un costruttore di stringhe che girano nel tuo
          browser. I tuoi input non vengono inviati da nessuna parte e niente chiama un nodo o
          un&apos;istanza di Foundry.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual è la differenza tra vm.prank e vm.startPrank?",
      answer:
        "vm.prank imposta msg.sender solo per la chiamata esterna successiva. vm.startPrank lo imposta per ogni chiamata fino a vm.stopPrank. Entrambi hanno un overload con un secondo indirizzo che imposta anche tx.origin.",
    },
    {
      question: "Perché vm.skip non compila nel mio test?",
      answer:
        "skip(uint256) è un helper di forge-std ereditato da Test e si chiama senza il prefisso vm. vm.skip è un cheatcode diverso che accetta un bool e segna il test come saltato. Lo stesso vale per rewind e hoax, che non hanno versioni con vm. Il generatore scrive tutti e tre senza vm.",
    },
    {
      question: "Come imposto sia msg.sender sia tx.origin in Foundry?",
      answer:
        "Chiama vm.prank(sender, origin) per una sola chiamata o vm.startPrank(sender, origin) per più chiamate. La voce 'vm.prank with origin' del generatore genera la versione per una sola chiamata.",
    },
    {
      question: "Come simulo una chiamata che invia ETH?",
      answer:
        "Usa l'overload a quattro argomenti vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Corrisponde solo alle chiamate con quel valore esatto. La voce 'vm.mockCall with value' del generatore lo genera.",
    },
    {
      question: "Il generatore controlla i miei argomenti?",
      answer:
        "In parte. Ogni campo è obbligatorio, gli indirizzi hex ricevono il checksum (e un checksum errato con maiuscole e minuscole viene rifiutato), e un hex 0x per un parametro bytes diventa un letterale hex\"...\". Gli altri valori vengono inseriti così come li scrivi, quindi il compilatore è il primo a controllare nomi di variabili ed espressioni.",
    },
  ],
};
