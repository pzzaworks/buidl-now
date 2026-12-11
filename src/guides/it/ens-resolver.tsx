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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Risolutore di nomi ENS",
  features: [
    "Risolve un nome .eth o un sottonome nel suo indirizzo Ethereum su mainnet",
    "Normalizzazione del nome ENSIP-15 prima del controllo .eth e della ricerca",
    "Errore chiaro, con il motivo, per i nomi che non superano la normalizzazione",
    "Ricerca tramite l'Universal Resolver, che gestisce anche i sottonomi wildcard",
    "Fallback su tre endpoint RPC pubblici di Ethereum",
    "URL RPC personalizzato facoltativo, interrogato direttamente dal browser con CCIP-Read attivo",
    "Risultato con checksum EIP-55 e pulsante di copia",
  ],
  body: (
    <>
      <Section title="Risolvi un nome ENS in un indirizzo">
        <P>
          Scrivi un nome come <C>vitalik.eth</C> in <strong>Nome ENS</strong> e premi{" "}
          <strong>Risolvi indirizzo</strong>. Lo strumento legge il record dell&apos;indirizzo
          Ethereum del nome su mainnet e lo mostra in <strong>Indirizzo Ethereum risolto</strong>,
          nella forma con checksum EIP-55, pronto da copiare. Per <C>vitalik.eth</C> è{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          La risposta è un dato in tempo reale: è l&apos;indirizzo che il proprietario del nome ha
          impostato nel resolver in questo momento, e il proprietario può cambiarlo in qualsiasi
          momento. Risolvi di nuovo il nome subito prima di inviare fondi, e confronta
          l&apos;indirizzo completo invece dei soli primi e ultimi caratteri.
        </P>
        <P>
          Lo strumento esegue solo la risoluzione diretta: da nome a indirizzo Ethereum. Non cerca
          il nome primario di un indirizzo (risoluzione inversa), gli avatar, i record di testo o
          gli indirizzi per altre chain.
        </P>
      </Section>

      <Section title="Come funziona la risoluzione ENS">
        <P>
          L&apos;<Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> memorizza i nomi
          in un contratto di registro sulla mainnet Ethereum. Ogni nome punta a un contratto
          resolver, e il resolver contiene i record: l&apos;indirizzo Ethereum, gli indirizzi su
          altre chain, i record di testo e così via. On-chain un nome è identificato dal suo
          namehash, un keccak256 ricorsivo delle sue etichette, quindi conta l&apos;ortografia
          esatta di ogni etichetta.
        </P>
        <P>
          Lo strumento usa <C>getEnsAddress</C> di viem, che invia una sola chiamata
          all&apos;
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Quel contratto trova il resolver giusto per il nome, compreso il resolver wildcard di un
          genitore (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) per i sottonomi
          che non hanno una voce propria, e restituisce il record dell&apos;indirizzo.
        </P>
        <SubSection title="Normalizzazione del nome (ENSIP-15)">
          <P>
            Prima della ricerca il nome viene normalizzato secondo{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, le stesse regole che
            applicano l&apos;app ENS e i wallet. La normalizzazione converte le lettere in
            minuscolo e riduce i caratteri equivalenti a una sola forma, quindi <C>Vitalik.eth</C>{" "}
            e <C> vitalik.eth </C> vengono entrambi risolti come <C>vitalik.eth</C>, e{" "}
            <C>nick.ETH</C> come <C>nick.eth</C>: il suffisso <C>.eth</C> viene controllato dopo la
            normalizzazione. I nomi che non si possono normalizzare non possono mai essere
            registrati, quindi lo strumento li rifiuta senza richieste di rete e ne mostra il
            motivo, per esempio{" "}
            <C>Nome ENS non valido, la normalizzazione ENSIP-15 non riesce: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Input", "Normalizzato", "Perché"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Le lettere vengono convertite in minuscolo"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Anche il suffisso viene convertito in minuscolo"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Un underscore è ammesso all'inizio di un'etichetta"],
              [<C key="i">a_b.eth</C>, "Non valido", <>Un underscore in qualsiasi altra posizione no: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Non valido", <>Etichetta vuota: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Non valido", <>Gli spazi non sono ammessi: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Nomi offchain (CCIP-Read)">
          <P>
            Alcuni nomi tengono i loro record fuori dalla mainnet: il resolver risponde con un
            errore <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> che dice al client a quale URL di gateway chiedere. I nomi sotto{" "}
            <C>base.eth</C>, per esempio, funzionano così. La ricerca predefinita gira su un server
            e non segue quegli URL di gateway, quindi un nome del genere fallisce con{" "}
            <strong>Impossibile risolvere il nome ENS</strong>. Aggiungi un URL RPC personalizzato
            (vedi sotto) per risolverlo: quella ricerca gira nel tuo browser con CCIP-Read attivo.
          </P>
        </SubSection>
      </Section>

      <Section title="Usa il tuo endpoint RPC">
        <P>
          Apri <strong>Impostazioni avanzate</strong> e incolla un endpoint della mainnet Ethereum
          in <strong>URL RPC personalizzato (opzionale)</strong>, per esempio uno del tuo provider
          di nodi con la tua chiave API. Con un URL personalizzato lo strumento non usa affatto la
          sua route server: il tuo browser invia la richiesta direttamente al tuo endpoint, segue
          le ricerche sui gateway CCIP-Read e rinuncia dopo un timeout di 10 secondi e un
          tentativo ulteriore. L&apos;endpoint deve essere un RPC della mainnet Ethereum, perché i
          nomi ENS vivono su mainnet; un endpoint di testnet o di un L2 non li risolverà. Il tuo
          browser deve poterlo chiamare, quindi un endpoint che blocca le richieste cross-origin
          mostra <strong>Impossibile risolvere il nome ENS</strong>.
        </P>
      </Section>

      <Section title="Messaggi di errore e loro significato">
        <Table
          head={["Messaggio", "Causa"]}
          rows={[
            ["Inserisci un nome ENS", "Il campo è vuoto."],
            [
              "Il nome ENS deve terminare con .eth",
              <>
                Il nome normalizzato non termina con <C>.eth</C>, per esempio <C>vitalik.com</C> o
                semplicemente <C>vitalik</C>. I nomi DNS come <C>.com</C> o <C>.xyz</C> non sono
                supportati. Maiuscole e minuscole non contano: <C>nick.ETH</C> viene accettato.
              </>,
            ],
            [
              "Nome ENS non valido, la normalizzazione ENSIP-15 non riesce: ...",
              "Il nome contiene un carattere o un'etichetta che ENSIP-15 non ammette; il motivo segue i due punti. Non viene inviata nessuna richiesta.",
            ],
            [
              "Il nome ENS è troppo lungo (al massimo 253 caratteri)",
              "Il nome è più lungo di quanto possa esserlo un nome DNS. Non viene inviata nessuna richiesta.",
            ],
            [
              "Nome ENS non trovato o non registrato",
              "Il nome non ha un record di indirizzo Ethereum o non è registrato.",
            ],
            [
              "Impossibile risolvere il nome ENS",
              "Tutti gli endpoint RPC hanno fallito o sono andati in timeout, l'RPC personalizzato non era raggiungibile, oppure il nome richiede una ricerca offchain (CCIP-Read) e non è impostato un RPC personalizzato.",
            ],
          ]}
        />
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Fidarsi di un nome somigliante.</strong> La normalizzazione unifica i
            caratteri equivalenti, ma non può dirti che il nome che ti hanno mandato è quello che
            intendevi. Controlla l&apos;ortografia e confronta l&apos;indirizzo risolto con una
            fonte di cui ti fidi.
          </Item>
          <Item>
            <strong>Dare per scontato che l&apos;indirizzo sia permanente.</strong> Il
            proprietario di un nome, o del suo genitore, può farlo puntare altrove, e un nome
            scaduto può essere registrato da qualcun altro.
          </Item>
          <Item>
            <strong>Confondere il record dell&apos;indirizzo con il proprietario.</strong>{" "}
            L&apos;indirizzo in cui si risolve un nome è un record impostato dal proprietario; non
            deve per forza essere il wallet del proprietario stesso.
          </Item>
          <Item>
            <strong>Aspettarsi la risoluzione inversa.</strong> Il fatto che un nome si risolva in
            un indirizzo non significa che quell&apos;indirizzo abbia impostato il nome come suo
            nome primario.
          </Item>
        </List>
      </Section>

      <Section title="Privacy: questo strumento fa richieste di rete">
        <P>
          Risolvere un nome richiede dati da Ethereum, quindi questo strumento, a differenza della
          maggior parte degli strumenti di Buidl Now!, non funziona solo nel tuo browser:
        </P>
        <List>
          <Item>
            <strong>Senza un RPC personalizzato</strong>, il tuo browser invia il nome a una route
            server di Buidl Now!, che interroga endpoint RPC pubblici di Ethereum (PublicNode, 1RPC
            e dRPC, in quest&apos;ordine) finché uno risponde. Quei provider vedono il nome come
            parte di una <C>eth_call</C>. La route non accetta mai un URL RPC dalla richiesta e non
            segue i gateway CCIP-Read.
          </Item>
          <Item>
            <strong>Con un RPC personalizzato</strong>, niente passa dal server di Buidl Now!: il
            tuo browser chiama direttamente il tuo endpoint e, per i nomi offchain, l&apos;URL del
            gateway indicato dal resolver del nome. La tua chiave API resta nel tuo browser.
          </Item>
        </List>
      </Section>

      <Section title="Risolvere nomi ENS nel codice">
        <P>La ricerca dello strumento è la chiamata standard di viem:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          In ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> restituisce lo stesso
          indirizzo. Normalizza sempre l&apos;input dell&apos;utente prima di calcolare
          l&apos;hash di un nome o di risolverlo, altrimenti il namehash non corrisponderà a quello
          registrato.
        </P>
        <P>
          Per controllare un indirizzo incollato, usa lo{" "}
          <ToolLink id="address-checksum" locale="it">strumento di checksum degli indirizzi</ToolLink>.
          Per verificare che un messaggio firmato provenga dall&apos;indirizzo risolto, usa il{" "}
          <ToolLink id="signature-verifier" locale="it">verificatore di firme</ToolLink>. Altri
          strumenti si trovano tra gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come trovo l'indirizzo Ethereum di un nome ENS?",
      answer:
        "Scrivi il nome .eth nel risolutore e premi Risolvi indirizzo. Lo strumento normalizza il nome con ENSIP-15, chiede all'ENS Universal Resolver sulla mainnet Ethereum il suo record di indirizzo Ethereum e mostra l'indirizzo con checksum. Per vitalik.eth è 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Perché il mio nome ENS risulta non trovato?",
      answer:
        "Il nome non ha un record di indirizzo Ethereum o non è registrato. Anche un nome registrato il cui proprietario non ha mai impostato un record di indirizzo risulta non trovato. Un nome con caratteri che non superano la normalizzazione ENSIP-15, come uno spazio o un underscore che non si trova all'inizio di un'etichetta, riceve invece un errore distinto, Nome ENS non valido, con il motivo.",
    },
    {
      question: "Perché base.eth e altri nomi offchain non si risolvono?",
      answer:
        "I loro record vivono fuori dalla mainnet e vengono recuperati tramite un gateway CCIP-Read EIP-3668. La ricerca server predefinita dello strumento non segue gli URL dei gateway, quindi aggiungi un URL RPC della mainnet Ethereum in Impostazioni avanzate: quella ricerca gira nel tuo browser con CCIP-Read attivo.",
    },
    {
      question: "Il risolutore ENS invia la mia richiesta a un server?",
      answer:
        "Senza un RPC personalizzato, sì: il nome va a una route server di Buidl Now! che interroga provider RPC pubblici di Ethereum. Con un URL RPC personalizzato, il tuo browser interroga direttamente quell'endpoint e niente passa dal server di Buidl Now!.",
    },
    {
      question: "L'indirizzo di un nome ENS può cambiare?",
      answer:
        "Sì. L'indirizzo è un record che il proprietario del nome può aggiornare in qualsiasi momento, e un nome scaduto può essere registrato da qualcun altro. Risolvi di nuovo il nome subito prima di inviare fondi.",
    },
  ],
};
