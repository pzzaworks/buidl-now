import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 a zero)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Visualizzatore del controllo degli accessi degli smart contract",
  features: [
    "Classifica un ABI come AccessControl, Ownable o basato su ruoli a partire dai nomi delle funzioni",
    "Raggruppa le funzioni privilegiate sotto OWNER, DEFAULT_ADMIN_ROLE e i ruoli convenzionali",
    "Avvisi per trasferimento di proprietà in un solo passaggio, renounceOwnership e funzioni non protette",
    "Analizza un contratto deployato senza ABI né chiave API, seguendo i proxy fino all'implementazione",
    "Legge on-chain proprietario, proprietario in attesa, admin predefinito, stato di pausa, admin dei ruoli e membri dei ruoli",
  ],
  body: (
    <>
      <Section title="Analizzare chi controlla un contratto">
        <P>
          Lo strumento ha due modalità di inserimento. In <strong>ABI diretto</strong>, incolla
          l&apos;ABI del contratto in <strong>ABI del contratto (JSON)</strong>. In{" "}
          <strong>Indirizzo del contratto</strong>, inserisci l&apos;indirizzo e mantieni o
          sostituisci l&apos;<strong>URL RPC</strong>. Poi premi{" "}
          <strong>Analizza il controllo di accesso</strong>.
        </P>
        <P>Il risultato mostra:</P>
        <List>
          <Item>
            il <strong>Tipo di controllo di accesso</strong>: <C>AccessControl</C> quando le
            funzioni includono <C>hasRole</C> e <C>getRoleAdmin</C>, <C>Ownable</C> con{" "}
            <C>owner</C> e <C>transferOwnership</C>, <C>Roles</C> con il solo <C>hasRole</C>,
            altrimenti <C>Unknown</C>;
          </Item>
          <Item>gli <strong>Avvisi di sicurezza</strong>, quando ce ne sono;</Item>
          <Item>
            la <strong>Gerarchia dei ruoli</strong>, con ogni ruolo rientrato sotto il proprio
            ruolo admin;
          </Item>
          <Item>
            <strong>Ruoli e funzioni</strong>, le funzioni raggruppate sotto ciascun ruolo;
          </Item>
          <Item>
            le <strong>Funzioni che modificano lo stato</strong> il cui nome contiene <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> o{" "}
            <C>revoke</C>, come elenco da verificare a mano.
          </Item>
        </List>
        <P>
          La modalità ABI funziona interamente nel tuo browser. La modalità indirizzo invia
          richieste JSON-RPC di sola lettura dal tuo browser all&apos;URL RPC indicato nel campo,
          che inizialmente è un endpoint pubblico di Ethereum mainnet
          (<C>https://ethereum-rpc.publicnode.com</C>), quindi quel provider vede
          l&apos;indirizzo. Per un&apos;altra chain EVM, incolla l&apos;URL RPC di quella chain.
        </P>
      </Section>

      <Section title="Leggere un ABI: un esempio Ownable">
        <P>
          L&apos;analisi dell&apos;ABI si basa sui nomi delle funzioni e sulla loro mutabilità,
          non sul codice. Un ABI con <C>owner</C>, <C>transferOwnership</C>,{" "}
          <C>renounceOwnership</C>, <C>mint</C>, <C>setFee</C> e <C>withdraw</C> dà:
        </P>
        <Pre label="Risultato">{`
Tipo di controllo di accesso       Ownable
Avvisi di sicurezza                Rilevato trasferimento di proprietà in un unico passaggio - valuta l'uso di un trasferimento in due passaggi
                                   renounceOwnership() presente - assicurati che sia intenzionale consentire l'abbandono del contratto
Ruoli e funzioni                   OWNER: transferOwnership(), renounceOwnership()
                                   MINTER_ROLE: mint()
Funzioni che modificano lo stato   transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          Qui <C>MINTER_ROLE</C> è un&apos;etichetta, non un ruolo on-chain: le funzioni il cui
          nome contiene <C>mint</C>, <C>pause</C>, <C>burn</C> o <C>upgrade</C> vengono
          raggruppate sotto il nome di ruolo convenzionale corrispondente. Solo in un contratto{" "}
          <C>AccessControl</C> questi ruoli ricevono <C>DEFAULT_ADMIN_ROLE</C> come admin
          presunto, il che li colloca un livello sotto di esso nella gerarchia. Anche le funzioni
          che accettano un argomento il cui nome contiene <C>role</C> vengono raccolte in un
          gruppo <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Poiché si basa sui nomi, la modalità ABI non può sapere se <C>setFee</C> è davvero
          protetta da <C>onlyOwner</C>, e funzioni ordinarie come il <C>transfer</C> di un ERC-20
          compaiono nell&apos;elenco delle funzioni che modificano lo stato. Leggi il codice
          sorgente per confermarle una per una. L&apos;ABI deve essere un array JSON; un intero
          artefatto di build come <C>{`{"abi": [...]}`}</C> viene rifiutato, quindi incolla solo
          il suo valore <C>abi</C>.
        </P>
      </Section>

      <Section title="Analizzare un contratto deployato tramite indirizzo">
        <P>
          La modalità indirizzo non richiede ABI né chiave API di un explorer. Prima scopre se
          l&apos;indirizzo è un proxy (clone ERC-1167, slot di implementazione o beacon EIP-1967,
          slot EIP-1822, una funzione <C>implementation()</C> o il vecchio slot OpenZeppelin{" "}
          <C>org.zeppelinos.proxy.implementation</C>) e poi legge il codice
          dell&apos;implementazione. Il dispatcher di funzioni di Solidity confronta il selettore
          da 4 byte della chiamata con costanti inserite nello stack, quindi lo strumento cerca
          nel bytecode i selettori di un elenco fisso di funzioni note: le funzioni di Ownable e
          Ownable2Step, le funzioni di AccessControl con i getter enumerabili,{" "}
          <C>defaultAdmin</C>, i getter <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>,{" "}
          <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> e <C>UPGRADER_ROLE</C>, <C>paused</C>,{" "}
          <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>,{" "}
          <C>upgradeTo</C> e <C>upgradeToAndCall</C>.
        </P>
        <P>
          Poi chiama le funzioni di lettura trovate, passando dal proxy, e le mostra sotto{" "}
          <strong>Stato on-chain</strong>: il tipo di proxy e l&apos;implementazione, l&apos;admin
          del proxy, gli indirizzi di <C>owner()</C>, <C>pendingOwner()</C> e{" "}
          <C>defaultAdmin()</C>, il valore di <C>paused()</C> e, per ogni ruolo noto, il suo
          admin da <C>getRoleAdmin</C> e, sui contratti AccessControlEnumerable, il numero di
          membri con fino a 10 membri. L&apos;admin letto dalla chain sostituisce quello presunto
          nella gerarchia.
        </P>
        <P>
          Le funzioni con altri nomi, o con tipi di parametro diversi, non sono nell&apos;elenco e
          non vengono segnalate, e i ruoli personalizzati con altri nomi non vengono letti. Per
          un quadro completo, incolla anche l&apos;ABI verificato in modalità ABI diretto.
        </P>
      </Section>

      <Section title="Identificatori dei ruoli">
        <P>
          In{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          , un ruolo è un <C>bytes32</C>, di solito l&apos;hash keccak256 del suo nome. Ogni ruolo
          ha un ruolo admin i cui titolari possono concederlo e revocarlo, e{" "}
          <C>DEFAULT_ADMIN_ROLE</C> è l&apos;admin predefinito di ogni ruolo, compreso sé stesso.
          Questi sono gli id che usa lo strumento:
        </P>
        <Table caption="Id dei ruoli usati dal visualizzatore" head={["Ruolo", "Derivazione", "Id"]} rows={roleRows} />
        <P>
          Per calcolare l&apos;id di qualsiasi altro nome di ruolo, calcolane l&apos;hash con lo{" "}
          <ToolLink id="keccak-hash" locale="it">strumento Keccak-256</ToolLink>.
        </P>
      </Section>

      <Section title="Cosa significano gli avvisi">
        <List>
          <Item>
            <strong>Trasferimento di proprietà in un unico passaggio</strong>: il contratto ha{" "}
            <C>transferOwnership</C> ma non <C>acceptOwnership</C>. Un errore di battitura
            nell&apos;indirizzo del nuovo proprietario consegna il contratto a un indirizzo che
            nessuno controlla. Ownable2Step di OpenZeppelin obbliga il nuovo proprietario ad
            accettare prima.
          </Item>
          <Item>
            <strong>renounceOwnership() presente</strong>: il proprietario può rinunciare alla
            proprietà per sempre, il che disattiva anche ogni funzione <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>Rilevate funzioni privilegiate ma nessun controllo di accesso trovato</strong>:
            esiste una funzione con <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> o{" "}
            <C>withdraw</C> nel nome, ma niente la protegge: nessun <C>owner</C>, <C>hasRole</C>,{" "}
            <C>getRoleAdmin</C> o <C>defaultAdmin</C>, nessuna funzione che accetti un argomento
            di ruolo, nessun helper <C>onlyX</C> e nessuna funzione di ruolo di OpenZeppelin 2.x
            come <C>isMinter</C>. I gruppi di ruoli convenzionali (MINTER_ROLE per <C>mint</C> e
            così via) sono solo raggruppamenti per nome e non contano come controllo di accesso,
            quindi un ABI con un <C>mint</C> isolato riceve l&apos;avviso. Le funzioni standard{" "}
            <C>burn(uint256)</C> e <C>burnFrom(address,uint256)</C> di ERC20Burnable non sono
            considerate privilegiate, perché bruciano solo i token del chiamante o quelli
            approvati.
          </Item>
          <Item>
            <strong>Funzioni che modificano lo stato</strong>: più di cinque funzioni con{" "}
            <C>set</C>, <C>change</C> o <C>update</C> nel nome.
          </Item>
        </List>
        <P>
          Una volta noto il proprietario o l&apos;admin, verifica di cosa si tratta. Un account
          semplice significa che una sola chiave controlla il contratto; un multisig o un timelock
          aggiungono firmatari o un ritardo. Per i proxy, il{" "}
          <ToolLink id="proxy-implementation-checker" locale="it">verificatore di implementazione proxy</ToolLink>{" "}
          mostra gli slot di implementazione e di admin, e il{" "}
          <ToolLink id="timelock-transaction-builder" locale="it">costruttore di transazioni timelock</ToolLink>{" "}
          aiuta a preparare le chiamate admin che passano da un timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come scopro chi è il proprietario di uno smart contract?",
      answer:
        "Chiama la sua funzione owner(), oppure usa la modalità Indirizzo del contratto di questo strumento: rileva owner(), pendingOwner() e defaultAdmin() nel bytecode, li chiama tramite l'URL RPC che indichi e mostra gli indirizzi, seguendo prima un eventuale proxy fino alla sua implementazione.",
    },
    {
      question: "Che cos'è DEFAULT_ADMIN_ROLE?",
      answer:
        "In OpenZeppelin AccessControl è il ruolo con id 0x00. È l'admin predefinito di ogni ruolo, compreso sé stesso, quindi i suoi titolari possono concedere e revocare tutti i ruoli che non hanno un altro admin impostato.",
    },
    {
      question: "Mi serve l'ABI per analizzare un contratto deployato?",
      answer:
        "No. La modalità indirizzo cerca nel bytecode deployato i selettori delle funzioni di controllo di accesso note e legge lo stato on-chain. Le funzioni con altri nomi non vengono trovate, quindi incollare l'ABI verificato in modalità ABI diretto dà un elenco più completo.",
    },
    {
      question: "Perché lo strumento mostra ruoli che il contratto non ha?",
      answer:
        "In modalità ABI i ruoli vengono dedotti dai nomi delle funzioni: una funzione che contiene mint viene raggruppata sotto MINTER_ROLE anche in un contratto Ownable che non ha ruoli. Considera i nomi dei ruoli come gruppi di funzioni privilegiate e conferma i controlli reali nel codice sorgente.",
    },
    {
      question: "Il visualizzatore invia i miei dati da qualche parte?",
      answer:
        "La modalità ABI diretto funziona solo nel tuo browser. La modalità Indirizzo del contratto invia richieste JSON-RPC di sola lettura dal tuo browser all'URL RPC nel modulo, per impostazione predefinita un endpoint pubblico di Ethereum mainnet.",
    },
  ],
};
