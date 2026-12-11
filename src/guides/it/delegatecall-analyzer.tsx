import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analizzatore di collisioni di storage per delegatecall",
  features: [
    "Assegna slot e offset alle variabili di stato con le regole di packing di Solidity",
    "Calcola la dimensione di mapping, array, struct, enum, stringhe e tipi contratto",
    "Ignora le variabili constant, immutable e transient, che non usano slot",
    "Segnala variabili diverse di un proxy e di un'implementazione che condividono lo storage",
    "Segnala discrepanze di tipo tra variabili nella stessa posizione",
    "Rileva un array __gap e indica quanti slot riserva",
    "Verdetto Sicuro, Attenzione o Pericoloso con raccomandazioni",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Verifica le collisioni di slot tra un proxy e la sua implementazione">
        <P>
          Incolla le variabili di stato del proxy in{" "}
          <strong>Sorgente del contratto proxy (o ABI)</strong> e quelle dell&apos;implementazione
          in <strong>Sorgente del contratto di implementazione (o ABI)</strong>, poi premi{" "}
          <strong>Analizza il layout dello storage</strong>. Il risultato mostra un{" "}
          <strong>Punteggio di sicurezza</strong>, i conflitti trovati, un{" "}
          <strong>Confronto del layout dello storage</strong> con slot, offset e dimensione di ogni
          variabile riconosciuta e un elenco di raccomandazioni.
        </P>
        <P>
          L&apos;analisi è un parser di testo che gira nel tuo browser. Il sorgente non viene
          compilato, non viene inviato da nessuna parte e non viene salvato.
        </P>
      </Section>

      <Section title="Perché delegatecall condivide lo storage">
        <P>
          <C>delegatecall</C> esegue il codice di un altro contratto sullo storage del chiamante,
          con <C>msg.sender</C> e <C>msg.value</C> del chiamante. Un proxy lo usa per eseguire il
          codice dell&apos;implementazione sul proprio stato. Lo storage è indirizzato per numero
          di slot, non per nome di variabile: la prima variabile dell&apos;implementazione vive
          nello slot 0 del proxy, qualunque cosa il proxy tenga lì. Le{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            regole di layout dello storage di Solidity
          </Ext>{" "}
          decidono quale slot riceve ogni variabile.
        </P>
        <P>
          I primi proxy dichiaravano l&apos;indirizzo dell&apos;implementazione come una normale
          variabile, che quindi finiva nello slot 0 e veniva sovrascritta dall&apos;implementazione.
          È il caso che lo strumento verifica:
        </P>
        <Pre label="Input">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Risultato">{`
Punteggio di sicurezza: Pericoloso
Conflitti di storage (3)
Slot 0  alta    Collisione di storage allo slot 0: _implementation (proxy) è in conflitto con _value (implementazione)
Slot 1  alta    Collisione di storage allo slot 1: _owner (proxy) è in conflitto con _admin (implementazione)
Slot 0  media   Discrepanza di tipo allo slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> ha risolto il problema
          spostando i dati propri del proxy in slot pseudo-casuali lontani da 0. Un proxy EIP-1967
          standard non dichiara variabili di stato ordinarie, quindi il campo del proxy può essere
          un <C>contract Proxy {"{}"}</C> vuoto. Un&apos;implementazione con{" "}
          <C>uint256 public total;</C> e un <C>uint256[50] private __gap;</C> ottiene allora{" "}
          <strong>Sicuro</strong> e «Storage gap rilevato: 50 slot riservati per variabili future».
        </P>
      </Section>

      <Section title="Come si arriva al verdetto">
        <Table
          caption="Condizioni dietro ogni Punteggio di sicurezza"
          head={["Punteggio di sicurezza", "Quando"]}
          rows={[
            ["Pericoloso", "Una variabile del proxy e una variabile diversa dell'implementazione condividono byte di storage (alta)"],
            ["Attenzione", "Solo discrepanze di tipo tra variabili nella stessa posizione (media)"],
            ["Sicuro", "Nessun conflitto"],
          ]}
        />
        <P>
          La stessa variabile dichiarata su entrambi i lati, con lo stesso nome e tipo nello stesso
          slot e offset, è storage condiviso e non un conflitto, quindi due layout identici sono{" "}
          <strong>Sicuro</strong>. Un <C>__gap</C> mancante non cambia il verdetto; aggiunge la
          raccomandazione di inserirne uno.
        </P>
      </Section>

      <Section title="Come vengono assegnati gli slot">
        <P>
          Lo strumento legge in ordine le variabili di stato dei contratti che incolli e segue le{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            regole di layout dello storage di Solidity
          </Ext>
          . Contano le dichiarazioni con o senza parola chiave di visibilità; non contano le
          variabili locali dentro le funzioni, i commenti e il contenuto delle stringhe.
        </P>
        <List>
          <Item>
            I tipi valore vengono impacchettati in ordine di dichiarazione: <C>bool</C> e gli enum
            occupano 1 byte, <C>address</C> e i tipi contratto o interfaccia 20, <C>uintN</C> N/8,{" "}
            <C>bytesN</C> N, e i tipi valore definiti dall&apos;utente la dimensione del loro tipo
            sottostante. Una variabile che non entra nel resto dello slot corrente inizia quello
            successivo, quindi <C>uint128 a; uint128 b;</C> condividono lo slot 0 agli offset 0 e
            16.
          </Item>
          <Item>
            Mapping, array dinamici, <C>string</C> e <C>bytes</C> occupano uno slot intero.
          </Item>
          <Item>
            Struct e array a dimensione fissa iniziano un nuovo slot e occupano slot interi, e anche
            la variabile che li segue inizia un nuovo slot. Un <C>uint256[49] private __gap</C> dopo{" "}
            <C>bool public paused;</C> nello slot 2 inizia quindi allo slot 3 e riporta «Storage gap
            rilevato: 49 slot riservati per variabili future».
          </Item>
          <Item>
            Le variabili <C>constant</C>, <C>immutable</C> e <C>transient</C> non occupano slot di
            storage e vengono escluse dall&apos;elenco.
          </Item>
        </List>
        <P>
          Per le dichiarazioni che riconosce, gli slot corrispondono al layout riportato da solc.
          Incolla le definizioni di struct, enum e <C>type ... is ...</C> insieme alle variabili,
          così le loro dimensioni sono note; un nome di tipo che il testo incollato non definisce
          viene trattato come tipo contratto o interfaccia (20 byte). Incolla prima i contratti
          base, in ordine di ereditarietà, perché gli import non vengono seguiti.
        </P>
        <P>
          Una dichiarazione di cui non si può ricavare la dimensione, come una struct di una
          libreria quale <C>Checkpoints.Trace224 private _history;</C>, una variabile di tipo
          funzione o un array la cui lunghezza non è un numero o una costante presente nel testo
          incollato, viene elencata sotto il layout come «Non posizionate: _history. La loro
          dimensione qui è sconosciuta, quindi gli slot successivi potrebbero essere errati.» Un
          ABI non contiene informazioni sullo storage, quindi incollarne uno dà «Nessuna variabile
          di storage» su quel lato.
        </P>
        <P>
          Per un layout autorevole, chiedilo al compilatore:{" "}
          <C>forge inspect MyContract storageLayout</C> con Foundry, o la selezione di output{" "}
          <C>storageLayout</C> di solc, elenca ogni variabile con il suo slot, offset e tipo.
        </P>
      </Section>

      <Section title="Upgrade tra versioni dell'implementazione">
        <P>
          Puoi anche incollare una versione dell&apos;implementazione nel campo del proxy e la
          successiva nel campo dell&apos;implementazione. Le variabili che restano al loro posto
          sono condivise, quindi i layout identici sono <strong>Sicuro</strong>. Una variabile
          inserita prima di quelle esistenti le sposta: con <C>uint256 public fee;</C> aggiunta
          sopra <C>address public owner;</C> e <C>uint256 public total;</C>, lo strumento riporta{" "}
          <strong>Pericoloso</strong> con «Collisione di storage allo slot 0: owner (proxy) è in
          conflitto con fee (implementazione)». Anche una variabile rinominata nella stessa
          posizione viene segnalata come collisione, quindi controlla quei casi a mano.
        </P>
        <P>Per un upgrade, le regole sono:</P>
        <List>
          <Item>mantieni ogni variabile esistente nello stesso ordine e con lo stesso tipo;</Item>
          <Item>aggiungi nuove variabili solo dopo quelle esistenti, o ricavale dal gap;</Item>
          <Item>
            quando aggiungi una variabile, riduci <C>__gap</C> degli slot che usa, così le
            variabili successive mantengono i loro slot.
          </Item>
        </List>
        <P>
          La{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            guida di OpenZeppelin alla scrittura di contratti aggiornabili
          </Ext>{" "}
          spiega queste regole, e i suoi plugin per gli upgrade confrontano i layout compilati tra
          versioni. I contratti più recenti spesso evitano del tutto i layout ordinati con lo
          storage a namespace di{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Per calcolare dove si
          trova una specifica variabile o voce di mapping, usa il{" "}
          <ToolLink id="contract-storage-slot" locale="it">calcolatore di slot di storage</ToolLink>.
          Per vedere a quale implementazione punta un proxy distribuito, usa il{" "}
          <ToolLink id="proxy-implementation-checker" locale="it">
            verificatore dell&apos;implementazione del proxy
          </ToolLink>
          , e <ToolLink id="bytecode-differ" locale="it">confronta il bytecode</ToolLink> della
          vecchia e della nuova implementazione dopo un upgrade.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è una collisione di storage in un contratto proxy?",
      answer:
        "Un proxy esegue il codice della sua implementazione con delegatecall, quindi entrambi usano lo storage del proxy. Se il proxy tiene una propria variabile in uno slot che usa anche l'implementazione, le scritture dell'uno sovrascrivono l'altro. EIP-1967 lo evita tenendo i dati del proxy in slot pseudo-casuali.",
    },
    {
      question: "Che cosa controlla l'analizzatore delegatecall?",
      answer:
        "Legge le variabili di stato di entrambi i sorgenti incollati, assegna slot e offset con le regole di layout di Solidity e segnala variabili diverse che condividono lo storage, discrepanze di tipo nella stessa posizione e se l'implementazione ha un array __gap.",
    },
    {
      question: "Posso usarlo per confrontare due versioni di un'implementazione?",
      answer:
        "Sì, come primo controllo. Incolla la vecchia versione nel campo del proxy e la nuova nel campo dell'implementazione: le variabili che mantengono nome, tipo e posizione sono condivise e non vengono segnalate, mentre le variabili inserite o riordinate compaiono come collisioni. Vengono segnalate anche le variabili rinominate, e i contratti ereditati vanno incollati, quindi conferma con forge inspect o con i plugin per gli upgrade di OpenZeppelin.",
    },
    {
      question: "Perché alcune delle mie variabili mancano dal risultato?",
      answer:
        "Le variabili constant, immutable e transient non usano slot di storage, quindi vengono escluse di proposito. Le dichiarazioni di dimensione sconosciuta, come una struct di una libreria, vengono elencate come non posizionate. I contratti ereditati non vengono seguiti, quindi incolla prima i contratti base.",
    },
    {
      question: "Che cos'è uno storage gap?",
      answer:
        "Un array a dimensione fissa come uint256[50] private __gap alla fine di un contratto base. Riserva degli slot così una versione successiva può aggiungere variabili senza spostare lo storage dei contratti che ne ereditano; riduci il gap del numero di slot che aggiungi.",
    },
  ],
};
