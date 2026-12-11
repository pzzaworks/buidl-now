import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore di maiuscole/minuscole: camelCase, snake_case, kebab-case e altro",
  features: [
    "Otto stili in una volta: MAIUSCOLO, minuscolo, Iniziali Maiuscole, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Divide le parole su spazi, trattini bassi, trattini, confini camelCase e acronimi",
    "Converte l'input su più righe riga per riga",
    "Conversione dal vivo mentre scrivi",
    "Copia ogni risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Convertire il testo in qualsiasi stile">
        <P>
          Scrivi o incolla in <strong>Testo di input</strong> e tutti gli otto risultati sotto{" "}
          <strong>Conversioni</strong> si aggiornano mentre scrivi. Ognuno ha il proprio pulsante
          per copiare, quindi puoi prendere quello che ti serve senza scegliere prima una
          modalità.
        </P>
        <Table
          caption="Tutte le conversioni di user profile data"
          head={["Stile", "Risultato per user profile data", "Diffuso in"]}
          rows={[
            ["MAIUSCOLO", <C key="r">USER PROFILE DATA</C>, "Intestazioni, etichette"],
            ["minuscolo", <C key="r">user profile data</C>, "Normalizzare il testo prima di un confronto"],
            ["Iniziali Maiuscole", <C key="r">User Profile Data</C>, "Titoli, voci di menu"],
            ["camelCase", <C key="r">userProfileData</C>, "Variabili e funzioni JavaScript e Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Classi, tipi, componenti React, contratti Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, colonne SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL, classi CSS, nomi di file, flag della CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Costanti, variabili d'ambiente"],
          ]}
        />
      </Section>

      <Section title="Due tipi di conversione">
        <P>
          I primi tre risultati cambiano solo maiuscole e minuscole e per il resto lasciano intatto
          il testo:
        </P>
        <List>
          <Item>
            <strong>MAIUSCOLO</strong> e <strong>minuscolo</strong> cambiano ogni lettera e
            mantengono spazi, punteggiatura e separatori, quindi <C>user_id-v2 field</C> diventa{" "}
            <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Iniziali Maiuscole</strong> converte il testo in minuscolo, poi rende maiuscola
            la prima lettera di ogni parola separata da spazi, mantenendo la spaziatura così
            com&apos;è. Rende maiuscola ogni parola, comprese quelle brevi come «of» e «the», e non
            divide su trattini bassi o trattini: <C>user_id-v2 field</C> diventa{" "}
            <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Gli altri cinque sono stili per identificatori. Prima dividono il testo in parole, poi
          uniscono le parole con la regola propria dello stile. Le parole vengono separate in
          corrispondenza di spazi, trattini bassi (<C>_</C>), trattini (<C>-</C>), ovunque una
          lettera minuscola o una cifra sia seguita da una lettera maiuscola, e alla fine di una
          sequenza di maiuscole seguita da una parola con l&apos;iniziale maiuscola. Così{" "}
          <C>user_id-v2 field</C> diventa <C>userIdV2Field</C>, <C>user_id_v2_field</C> e{" "}
          <C>user-id-v2-field</C>, e <C>HELLO_WORLD</C> diventa <C>helloWorld</C>. Questo rende lo
          strumento comodo per rinominare tra linguaggi diversi, per esempio da un{" "}
          <C>balanceOf</C> di Solidity a un <C>balance_of</C> in stile Python.
        </P>
      </Section>

      <Section title="Acronimi, numeri e punteggiatura">
        <P>
          Acronimi e numeri vengono divisi come fa la maggior parte delle librerie di naming. Un
          acronimo diventa una sola parola, quindi in camelCase e PascalCase si scrive con una
          sola maiuscola:
        </P>
        <Table
          caption="Come vengono divisi acronimi, numeri e punteggiatura"
          head={["Input", "camelCase", "snake_case", "Perché"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Un acronimo finale diventa una sola parola"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Idem: l'acronimo va in minuscolo dopo la prima lettera"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Una sequenza di maiuscole termina prima della parola successiva con l'iniziale maiuscola"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Idem, con l'acronimo nel mezzo"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Una cifra seguita da una maiuscola inizia una nuova parola"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Una cifra dopo una lettera resta nella stessa parola"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "I punti non sono separatori"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Gli apostrofi vengono mantenuti"],
          ]}
        />
        <P>
          Punti e apostrofi non sono separatori. Se devono dividere le parole, sostituiscili prima
          con uno spazio. Iniziali Maiuscole converte in minuscolo il resto di ogni parola, quindi{" "}
          <C>getUserID</C> diventa <C>Getuserid</C> e <C>iPhone 15 pro</C> diventa{" "}
          <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Le lettere accentate funzionano, perché lo strumento usa le funzioni di conversione di
          JavaScript compatibili con Unicode: <C>café au lait</C> diventa <C>caféAuLait</C> e{" "}
          <C>CAFÉ_AU_LAIT</C>. I confini tra maiuscole e minuscole funzionano con lettere di
          qualsiasi scrittura, quindi <C>étatCivil</C> diventa <C>état_civil</C>.
        </P>
        <P>
          L&apos;input su più righe viene convertito riga per riga, e i risultati mantengono gli a
          capo, quindi puoi incollare un elenco di nomi e convertirli tutti in una volta. Le righe
          vuote restano vuote. Le tre righe <C>user id</C>, <C>XMLHttpRequest</C> e{" "}
          <C>balanceOf</C> diventano <C>user_id</C>, <C>xml_http_request</C> e{" "}
          <C>balance_of</C> in snake_case, sempre una per riga.
        </P>
      </Section>

      <Section title="Convenzioni di naming per linguaggio">
        <P>
          La maggior parte delle guide di stile stabilisce lo stile in base al tipo di nome, non al
          progetto. Due da conoscere: la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            guida di stile di Solidity
          </Ext>{" "}
          usa CapWords (PascalCase) per contratti, eventi e struct, mixedCase (camelCase) per
          funzioni e variabili e UPPER_CASE_WITH_UNDERSCORES per le costanti.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> usa
          snake_case per funzioni e variabili Python e CapWords per le classi.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Tutte le conversioni sono operazioni sulle stringhe nel tuo browser. Lo strumento non fa
          richieste di rete con il tuo testo e non lo salva.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Crea uno slug sicuro per gli URL a partire da un titolo con il{" "}
            <ToolLink id="slug-generator" locale="it">generatore di slug</ToolLink>.
          </Item>
          <Item>
            Conta parole e caratteri con l&apos;
            <ToolLink id="text-analyzer" locale="it">analizzatore di testo</ToolLink>.
          </Item>
          <Item>
            Ottieni il selettore di una funzione Solidity rinominata con lo strumento{" "}
            <ToolLink id="function-selector" locale="it">Selettore di funzione</ToolLink>. Cambiare
            maiuscole e minuscole nel nome di una funzione ne cambia il selettore.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto camelCase in snake_case?",
      answer:
        "Incolla il nome in Testo di input e copia il risultato snake_case. Lo strumento divide le parole dove una lettera minuscola è seguita da una maiuscola, quindi balanceOf diventa balance_of.",
    },
    {
      question: "Qual è la differenza tra camelCase e PascalCase?",
      answer:
        "Entrambi uniscono le parole senza separatori e rendono maiuscola l'iniziale di ogni parola. camelCase lascia in minuscolo la prima parola (userProfileData), PascalCase rende maiuscola anche quella (UserProfileData).",
    },
    {
      question: "Come vengono divisi acronimi come XMLHttpRequest?",
      answer:
        "Una sequenza di maiuscole è una sola parola, e termina prima dell'ultima maiuscola quando questa inizia una parola in minuscolo. XMLHttpRequest diventa xml_http_request in snake_case e xmlHttpRequest in camelCase, e getUserID diventa get_user_id.",
    },
    {
      question: "Iniziali Maiuscole segue le regole AP o Chicago?",
      answer:
        "No. Rende maiuscola la prima lettera di ogni parola separata da spazi, comprese le parole brevi, e converte in minuscolo il resto di ogni parola.",
    },
  ],
};
