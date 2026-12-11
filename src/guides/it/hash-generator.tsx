import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Generatore di hash: MD5, SHA-1, SHA-256 e SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 e SHA-512 dello stesso testo in un colpo solo",
    "I digest si aggiornano mentre scrivi",
    "Testo codificato in UTF-8 prima del calcolo dell'hash",
    "Output esadecimale minuscolo con un pulsante di copia per ogni algoritmo",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Calcola l'hash di un testo con quattro algoritmi insieme">
        <P>
          Scrivi o incolla in <strong>Testo di input</strong> e i quattro campi sotto{" "}
          <strong>Hash</strong> si riempiono mentre scrivi: MD5, SHA-1, SHA-256 e SHA-512, ognuno
          in esadecimale minuscolo con il proprio pulsante di copia. <strong>Genera</strong>{" "}
          ricalcola i digest per il testo corrente e <strong>Reimposta</strong> cancella tutto. Con
          un input vuoto non viene mostrato alcun digest.
        </P>
        <P>
          Il testo viene codificato in UTF-8 prima del calcolo dell&apos;hash, che è ciò che la
          maggior parte degli strumenti da riga di comando e dei linguaggi di programmazione fa con
          una stringa. Lo strumento calcola l&apos;hash solo di testo; non prevede il caricamento
          di file, quindi per il checksum di un file scaricato usa i comandi più in basso.
        </P>
        <Pre label="Input: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="I quattro algoritmi a confronto">
        <Table
          caption="Algoritmi di hash offerti dallo strumento"
          head={["Algoritmo", "Dimensione del digest", "Caratteri hex", "Definito in", "Resistenza alle collisioni"]}
          rows={[
            [
              "MD5",
              "128 bit",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Compromesso: si possono creare collisioni con hardware comune",
            ],
            [
              "SHA-1",
              "160 bit",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Compromesso: sono state pubblicate collisioni pratiche",
            ],
            ["SHA-256", "256 bit", "64", "FIPS 180-4 (SHA-2)", "Nessun attacco pratico noto"],
            ["SHA-512", "512 bit", "128", "FIPS 180-4 (SHA-2)", "Nessun attacco pratico noto"],
          ]}
        />
        <P>
          MD5 e SHA-1 vanno ancora bene come checksum contro la corruzione accidentale, e molte
          pagine di download e sistemi più vecchi li pubblicano ancora. Non sono sicuri dove
          qualcuno potrebbe costruire due input diversi con lo stesso hash, come nelle firme o nei
          certificati. <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> descrive
          le debolezze di MD5, e il NIST sta{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            ritirando SHA-1
          </Ext>{" "}
          per tutte le applicazioni. Scegli SHA-256 per qualsiasi cosa nuova, oppure SHA-512 quando
          un formato o un protocollo richiede il digest più lungo.
        </P>
      </Section>

      <Section title="Perché il tuo hash non corrisponde">
        <P>
          Un hash cambia completamente quando cambia anche un solo byte dell&apos;input, quindi una
          mancata corrispondenza significa quasi sempre che l&apos;input non è identico byte per
          byte. Basta cambiare una lettera: lo SHA-256 di <C>Hello, world!</C> è{" "}
          <C>315f5bdb76d0…</C>, per nulla simile al <C>dffd6021bb2b…</C> di <C>Hello, World!</C>{" "}
          visto sopra. I soliti sospetti:
        </P>
        <List>
          <Item>
            <strong>Un a capo finale.</strong> <C>echo</C> aggiunge un a capo, quindi calcola
            l&apos;hash di <C>hello\n</C>, non di <C>hello</C>. Usa <C>printf</C> o{" "}
            <C>echo -n</C> sulla riga di comando, e verifica che il tuo editor non abbia aggiunto un
            a capo alla fine.
          </Item>
          <Item>
            <strong>Spazi e maiuscole.</strong> Uno spazio all&apos;inizio o alla fine, una
            tabulazione al posto degli spazi o maiuscole diverse contano tutti come input diverso.
          </Item>
          <Item>
            <strong>Codifica dei caratteri.</strong> Questo strumento calcola l&apos;hash in UTF-8,
            quindi <C>é</C> corrisponde ai due byte <C>c3 a9</C>. Un programma che codifica lo
            stesso testo in Latin-1 o UTF-16 calcola l&apos;hash di byte diversi e ottiene un
            digest diverso.
          </Item>
          <Item>
            <strong>Maiuscole nell&apos;hex.</strong> Alcuni strumenti stampano l&apos;hex in
            maiuscolo. <C>2CF24D…</C> e <C>2cf24d…</C> sono lo stesso digest, quindi confrontali
            senza tenere conto di maiuscole e minuscole.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          La prima riga corrisponde a ciò che lo strumento mostra per <C>hello</C>. La seconda è
          l&apos;hash di <C>hello</C> più un a capo.
        </P>
      </Section>

      <Section title="Verifica un file scaricato">
        <P>
          Per controllare un download rispetto a un checksum pubblicato, calcola l&apos;hash del
          file in locale e confrontalo. Su macOS e Linux esegui <C>shasum -a 256 file.zip</C> (o{" "}
          <C>sha256sum file.zip</C>), e in Windows PowerShell esegui{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Un checksum fornito dallo stesso server
          del file rileva solo i download corrotti; un checksum firmato o un hash pubblicato
          altrove protegge anche da un server manomesso.
        </P>
      </Section>

      <Section title="Non usarlo per l'hash delle password">
        <P>
          MD5, SHA-1 e le funzioni SHA-2 sono progettate per essere veloci, che è esattamente ciò
          che non vuoi per le password memorizzate: un attaccante con una tabella trapelata può
          provare miliardi di tentativi al secondo, e l&apos;hash senza salt di una password comune
          si può cercare direttamente. Memorizza le password con una funzione di hashing per
          password lenta e con salt, come Argon2id, scrypt o bcrypt, come raccomanda l&apos;
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          . Per creare la password stessa, usa il{" "}
          <ToolLink id="password-generator" locale="it">
            generatore di password
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Hashing in Web3: Keccak-256 non è SHA-256">
        <P>
          Ethereum calcola gli hash con Keccak-256, la proposta Keccak originale. È diverso sia da
          SHA-256 sia dallo standard SHA3-256, quindi nessuno dei digest di questa pagina
          corrisponderà a un hash di Ethereum. Per quello usa lo{" "}
          <ToolLink id="keccak-hash" locale="it">
            strumento di hash Keccak-256
          </ToolLink>
          , oppure il{" "}
          <ToolLink id="function-selector" locale="it">
            calcolatore del selettore di funzione
          </ToolLink>{" "}
          e lo{" "}
          <ToolLink id="event-topic" locale="it">
            strumento per i topic degli eventi
          </ToolLink>{" "}
          per i primi 4 byte e l&apos;hash completo di una firma Solidity.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Gli hash vengono calcolati nel tuo browser con la libreria crypto-js. Il tuo testo non
          viene inviato a un server né salvato. Se ti servono valori casuali anziché impronte di un
          input noto, il{" "}
          <ToolLink id="random-string-generator" locale="it">
            generatore di stringhe casuali
          </ToolLink>{" "}
          crea token esadecimali o alfanumerici.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero un hash SHA-256 online?",
      answer:
        "Scrivi o incolla il tuo testo in Testo di input. Il digest SHA-256 compare mentre scrivi, insieme a MD5, SHA-1 e SHA-512, e ognuno ha un pulsante di copia.",
    },
    {
      question: "Perché il mio hash è diverso da quello stampato dal terminale?",
      answer:
        "Di solito perché l'input non è esattamente lo stesso. echo aggiunge un a capo finale, quindi usa printf o echo -n. Anche spazi in più, maiuscole diverse e una codifica del testo diversa cambiano l'hash. Questo strumento calcola l'hash del testo in UTF-8.",
    },
    {
      question: "MD5 o SHA-1 sono ancora sicuri?",
      answer:
        "Entrambi vanno bene per rilevare la corruzione accidentale, ma per entrambi esistono attacchi di collisione pratici, quindi non usarli per firme, certificati o qualsiasi cosa un attaccante potrebbe manomettere. Usa invece SHA-256 o SHA-512.",
    },
    {
      question: "Posso calcolare l'hash di un file con questo strumento?",
      answer:
        "No, calcola l'hash solo di testo. Per un file, esegui shasum -a 256 o sha256sum su macOS e Linux, oppure Get-FileHash in Windows PowerShell.",
    },
    {
      question: "Un hash si può invertire?",
      answer:
        "Non direttamente: le funzioni di hash sono unidirezionali. Però gli input brevi o comuni, come le password semplici, si possono trovare tirando a indovinare e confrontando, ed è per questo che gli hash semplici non sono un modo sicuro per memorizzare le password.",
    },
  ],
};
