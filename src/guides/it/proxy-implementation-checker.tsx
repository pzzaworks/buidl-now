import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementazione", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Logica EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Verifica dell'indirizzo di implementazione di un proxy",
  features: [
    "Legge gli slot EIP-1967 di implementazione, admin e beacon tramite qualsiasi RPC EVM",
    "Segue un beacon proxy fino alla sua implementazione",
    "Rileva i minimal proxy ERC-1167 dal loro bytecode",
    "Ripiega sullo slot legacy EIP-1822 PROXIABLE e su una funzione implementation()",
    "Mostra ogni storage slot letto con il suo valore grezzo",
    "Link Explorer per Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Verifica l'implementazione di un proxy">
        <P>
          Incolla l&apos;indirizzo del proxy, mantieni o sostituisci l&apos;URL RPC e premi{" "}
          <strong>Verifica proxy</strong>. Il campo RPC parte con <C>https://eth.llamarpc.com</C>,
          un endpoint pubblico di Ethereum mainnet che non richiede chiavi. Per qualsiasi altra
          chain EVM, incolla l&apos;URL RPC di quella chain. Le letture partono dal tuo browser e
          vanno direttamente a quell&apos;URL, quindi il provider RPC vede l&apos;indirizzo che
          controlli.
        </P>
        <P>Il risultato mostra:</P>
        <List>
          <Item>il tipo di proxy rilevato dallo strumento e il chain ID riportato dall&apos;RPC;</Item>
          <Item>l&apos;indirizzo dell&apos;implementazione, più l&apos;admin e il beacon quando quegli slot sono impostati;</Item>
          <Item>ogni storage slot letto, con il valore grezzo a 32 byte;</Item>
          <Item>
            link Explorer per Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e BNB
            Smart Chain, scelti in base al chain ID (le altre chain non ricevono link);
          </Item>
          <Item>uno snippet viem che legge lo slot di implementazione di questo proxy.</Item>
        </List>
        <P>
          Per altri strumenti sui contratti, come il{" "}
          <ToolLink id="contract-storage-slot" locale="it">calcolatore di storage slot</ToolLink>,
          consulta la categoria{" "}
          <PageLink href="/?category=web3" locale="it">strumenti Web3</PageLink>.
        </P>
      </Section>

      <Section title="Gli storage slot EIP-1967">
        <P>
          Un proxy conserva il proprio stato e inoltra ogni chiamata con <C>delegatecall</C> a un
          contratto di implementazione. L&apos;indirizzo dell&apos;implementazione deve stare
          nello storage del proxy stesso, in uno slot che le variabili dell&apos;implementazione
          non useranno mai.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fissa questi slot,
          così qualsiasi strumento può trovarli:
        </P>
        <Table
          caption="Storage slot dei proxy EIP-1967 ed EIP-1822"
          head={["Slot", "Derivazione", "Valore"]}
          rows={slotRows}
        />
        <P>
          Il <C>- 1</C> serve a far sì che l&apos;hash non abbia una preimmagine nota: con un
          semplice <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>, che termina con{" "}
          <C>...bbd</C> invece di <C>...bbc</C>, una chiave di mapping costruita ad arte potrebbe
          in teoria finire sullo slot. Ogni slot contiene un indirizzo riempito a sinistra fino a
          32 byte, quindi l&apos;indirizzo sono gli ultimi 20 byte. Lo slot del beacon va usato
          solo quando lo slot dell&apos;implementazione è vuoto.
        </P>
        <P>
          EIP-1967 definisce anche gli eventi che registrano le modifiche: <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> e{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Lo strumento legge solo lo
          stato attuale; per lo storico degli aggiornamenti, interroga i log <C>Upgraded</C> del
          proxy (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) con{" "}
          <C>eth_getLogs</C> o con un block explorer.
        </P>
      </Section>

      <Section title="Pattern di proxy e come viene rilevato ciascuno">
        <P>Lo strumento esegue questi passaggi in ordine e si ferma alla prima corrispondenza:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: nessun codice significa che l&apos;indirizzo non è un contratto su
            questa chain. Un codice identico al minimal proxy ERC-1167 restituisce
            l&apos;implementazione ricavata dal bytecode.
          </Item>
          <Item>Gli slot EIP-1967 di implementazione e admin.</Item>
          <Item>
            Lo slot EIP-1967 del beacon, poi una chiamata a <C>implementation()</C> sul beacon.
          </Item>
          <Item>Lo slot EIP-1822 <C>PROXIABLE</C>.</Item>
          <Item>
            Una chiamata a <C>implementation()</C> sul contratto stesso, per i proxy
            personalizzati che la espongono.
          </Item>
        </List>
        <P>Se nessuno di questi passaggi trova un indirizzo, lo strumento indica che il contratto non sembra un proxy.</P>
        <SubSection title="Proxy trasparente">
          <P>
            Il <C>TransparentUpgradeableProxy</C> di OpenZeppelin salva l&apos;implementazione
            nello slot EIP-1967 e un admin nello slot admin. Solo l&apos;admin può aggiornare, e
            le chiamate provenienti dall&apos;admin non vengono inoltrate all&apos;implementazione.
            In OpenZeppelin Contracts 5.x il proxy distribuisce un proprio contratto{" "}
            <C>ProxyAdmin</C>, quindi lo slot admin contiene quel contratto e il suo{" "}
            <C>owner()</C> è chi può aggiornare.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, slot legacy ERC-1822)">
          <P>
            Nei proxy UUPS la funzione di aggiornamento si trova nell&apos;implementazione, non nel
            proxy. L&apos;<C>UUPSUpgradeable</C> di OpenZeppelin salva l&apos;indirizzo nello slot
            di implementazione EIP-1967 e usa <C>proxiableUUID()</C> di ERC-1822 solo come
            controllo di compatibilità durante gli aggiornamenti, quindi lo strumento lo trova al
            passaggio 2. I proxy più vecchi basati sulla bozza originale di{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (stato: Stagnant)
            conservano l&apos;indirizzo in <C>keccak256(&quot;PROXIABLE&quot;)</C>, che viene letto
            al passaggio 4.
          </P>
          <P>
            Per i proxy EIP-1967 lo strumento aggiunge un suggerimento basato sullo slot admin:
            impostato indica di solito un proxy trasparente, vuoto è tipico dei UUPS. È
            un&apos;euristica, non una prova; leggi il codice dell&apos;implementazione per
            confermare come vengono autorizzati gli aggiornamenti.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            Un <C>BeaconProxy</C> salva l&apos;indirizzo di un contratto beacon e gli chiede
            l&apos;implementazione a ogni chiamata. Un solo aggiornamento del beacon sposta tutti i
            proxy che puntano a esso. Lo strumento mostra l&apos;indirizzo del beacon e
            l&apos;implementazione restituita dalla sua funzione <C>implementation()</C>.
          </P>
        </SubSection>
        <SubSection title="Minimal proxy (clone ERC-1167): non aggiornabili, l'implementazione è nel bytecode">
          <P>
            Un clone <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> è composto
            da 45 byte di codice con l&apos;indirizzo dell&apos;implementazione scritto al suo
            interno:
          </P>
          <Pre label="Codice runtime ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            I 20 byte centrali (<C>bebebebe...</C> nello standard) sono l&apos;implementazione.
            Nulla può modificarli, quindi un clone non è aggiornabile e lo strumento non legge
            alcuno storage per esso. Viene riconosciuta solo quella forma esatta da 45 byte; la
            variante più corta per indirizzi vanity descritta in ERC-1167 passa ai controlli
            successivi.
          </P>
        </SubSection>
        <SubSection title="Cosa lo strumento non rileva">
          <List>
            <Item>I Diamond (EIP-2535), che instradano ogni funzione verso un facet diverso.</Item>
            <Item>
              I proxy Safe, che conservano l&apos;indirizzo del singleton nello storage slot 0.
              Leggilo tu con <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>I proxy OpenZeppelin più vecchi, precedenti a EIP-1967, che usano slot propri.</Item>
            <Item>Lo storico degli aggiornamenti e la verifica del sorgente dell&apos;implementazione.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Leggi lo slot da solo">
        <P>
          Qualsiasi nodo risponde a <C>eth_getStorageAt</C> con l&apos;indirizzo del proxy, lo
          slot e un block tag. Prima imposta <C>PROXY</C> sull&apos;indirizzo del proxy:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          La risposta è una word da 32 byte. Un risultato di{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> significa che
          l&apos;implementazione è <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: elimina i 12
          byte a zero e applica il checksum al resto. Una word tutta a zero significa che lo slot è
          vuoto. In viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> ha delle scorciatoie:{" "}
          <C>cast implementation</C> legge lo slot di implementazione EIP-1967 (<C>--beacon</C>{" "}
          legge invece lo slot del beacon), <C>cast admin</C> legge lo slot admin e{" "}
          <C>cast storage</C> legge qualsiasi slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          In un progetto Hardhat con il{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            plugin OpenZeppelin Upgrades
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> e <C>getBeaconAddress</C> fanno lo stesso, e{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> segue un beacon.
        </P>
      </Section>

      <Section title="Perché è importante: il rischio di aggiornamento">
        <P>
          Chi controlla l&apos;aggiornamento può sostituire il codice dietro l&apos;indirizzo,
          compresa la logica che sposta i tuoi token. Prima di integrare o approvare un proxy,
          scopri chi è:
        </P>
        <List>
          <Item>
            <strong>Trasparente</strong>: lo slot admin. Se contiene un contratto{" "}
            <C>ProxyAdmin</C>, segui il suo <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong>: il controllo nella funzione di aggiornamento
            dell&apos;implementazione, spesso <C>owner()</C> o un ruolo. Puoi{" "}
            <ToolLink id="access-control-visualizer" locale="it">vedere chi può aggiornare</ToolLink>{" "}
            a partire dai ruoli e dalle funzioni owner.
          </Item>
          <Item>
            <strong>Beacon</strong>: chi può modificare il beacon, di solito il suo <C>owner()</C>.
          </Item>
        </List>
        <P>
          Poi guarda che cos&apos;è quell&apos;indirizzo. Un externally owned account (senza
          codice) significa che una sola chiave può aggiornare in qualsiasi momento. Un multisig
          richiede più firmatari, e un timelock aggiunge un ritardo così gli utenti possono
          reagire prima che la modifica abbia effetto. Se sei tu a eseguire l&apos;aggiornamento,
          puoi{" "}
          <ToolLink id="timelock-transaction-builder" locale="it">
            costruire un aggiornamento con timelock
          </ToolLink>{" "}
          oppure raggruppare la chiamata per un multisig con il{" "}
          <ToolLink id="safe-batch-builder" locale="it">costruttore di transazioni batch Safe</ToolLink>.
        </P>
        <P>
          Prima di puntare un proxy su nuovo codice,{" "}
          <ToolLink id="delegatecall-analyzer" locale="it">
            controlla il layout dello storage prima di un aggiornamento
          </ToolLink>
          : la nuova implementazione deve mantenere le variabili esistenti nei loro slot. Dopo un
          aggiornamento, rileggi l&apos;implementazione con questo strumento e{" "}
          <ToolLink id="bytecode-differ" locale="it">confronta il bytecode delle implementazioni</ToolLink>{" "}
          tra il vecchio e il nuovo indirizzo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come trovo l'indirizzo di implementazione di un contratto proxy?",
      answer:
        "Leggi lo slot di implementazione EIP-1967 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc con eth_getStorageAt e prendi gli ultimi 20 byte. Lo strumento qui sopra fa proprio questo e gestisce anche i beacon proxy, i clone ERC-1167, lo slot legacy EIP-1822 e i contratti con una funzione implementation().",
    },
    {
      question: "Che cos'è lo slot di implementazione EIP-1967?",
      answer:
        "È lo storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), cioè 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. I proxy standard vi salvano l'indirizzo del loro contratto di logica, riempito a sinistra fino a 32 byte.",
    },
    {
      question: "Qual è la differenza tra proxy trasparenti, UUPS e beacon?",
      answer:
        "Un proxy trasparente ha la funzione di aggiornamento nel proxy stesso, richiamabile solo da un admin. Un proxy UUPS mette la funzione di aggiornamento nell'implementazione. Un beacon proxy chiede l'implementazione a un contratto beacon separato, quindi un solo aggiornamento del beacon sposta molti proxy insieme.",
    },
    {
      question: "Come scopro chi può aggiornare un proxy?",
      answer:
        "Per un proxy trasparente, leggi lo slot admin; se contiene un contratto ProxyAdmin, controlla il suo owner(). Per UUPS, controlla il controllo degli accessi sulla funzione di aggiornamento dell'implementazione, spesso owner() o un ruolo. Per un beacon proxy, controlla chi possiede il beacon. Poi verifica se quell'indirizzo è una singola chiave, un multisig o un timelock.",
    },
    {
      question: "Perché lo strumento dice che il mio contratto non è un proxy?",
      answer:
        "Nessuno dei suoi controlli ha trovato un indirizzo: gli slot EIP-1967 di implementazione e beacon e lo slot EIP-1822 sono vuoti, il codice non è un clone ERC-1167 e il contratto non ha una funzione implementation(). Potrebbe essere un contratto normale, oppure un pattern che lo strumento non legge, come un Diamond, un proxy Safe o un vecchio proxy personalizzato. Controlla anche che l'URL RPC appartenga alla chain su cui si trova il contratto.",
    },
    {
      question: "Funziona su chain diverse da Ethereum?",
      answer:
        "Sì, su qualsiasi chain EVM: sostituisci l'URL RPC predefinito di Ethereum mainnet con un URL RPC di quella chain. Gli slot sono gli stessi ovunque. I link Explorer compaiono per Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon e BNB Smart Chain; sulle altre chain ottieni gli indirizzi senza link.",
    },
  ],
};
