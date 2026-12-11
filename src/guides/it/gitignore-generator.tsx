import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di .gitignore",
  features: [
    "16 template per linguaggi, framework, sistemi operativi, editor e strumenti",
    "Combina quanti template vuoi in un unico .gitignore",
    "Le regole ripetute tra i template vengono rimosse",
    "Scorciatoie Seleziona tutto e Deseleziona tutto",
    "Ogni template mantiene un commento di intestazione che ne indica l'origine",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Genera un file .gitignore">
        <P>
          Spunta i template adatti al tuo progetto sotto <strong>Seleziona i template</strong> e
          premi <strong>Genera .gitignore</strong>. Il risultato compare in{" "}
          <strong>.gitignore generato</strong> con un pulsante di copia; salvalo come file
          chiamato <C>.gitignore</C> nella radice del tuo repository. Quando la pagina si apre sono
          già spuntati Node.js, macOS e VS Code, che coprono un tipico progetto JavaScript su Mac.
        </P>
        <P>
          Ogni template inizia con un commento come <C># Node.js</C> e i template sono separati da
          una riga vuota, così puoi ancora vedere da dove proviene ogni regola. Compaiono
          nell&apos;ordine in cui li hai spuntati, non nell&apos;ordine sullo schermo. Deseleziona
          tutto, poi VS Code, poi Linux dà:
        </P>
        <Pre label=".gitignore generato">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          L&apos;output non segue le caselle di controllo in tempo reale. Dopo aver cambiato la
          selezione, premi di nuovo Genera .gitignore. Se non è spuntato nulla, l&apos;output viene
          svuotato.
        </P>
      </Section>

      <Section title="Template disponibili">
        <Table
          caption="Template per categoria"
          head={["Categoria", "Template"]}
          rows={[
            ["Linguaggi", "Node.js, Python, Java, Go, Rust"],
            ["Framework", "React, Vue, Next.js"],
            ["Sistemi operativi", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Strumenti", "Docker, Terraform"],
          ]}
        />
        <P>
          I template sono elenchi brevi e curati nello spirito della raccolta{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> di GitHub, non sue
          copie, e seguono le sue scelte su cosa resta tracciato: Rust non ignora{" "}
          <C>Cargo.lock</C> e Go non ignora <C>vendor/</C>. Una buona combinazione è un linguaggio,
          l&apos;eventuale framework, i sistemi operativi usati dal tuo team e i relativi editor. I
          file di sistema operativo ed editor sono adatti anche a un file di ignore globale (vedi
          sotto), così non devono stare in ogni repository.
        </P>
      </Section>

      <Section title="Controlla il risultato prima di fare il commit">
        <P>
          Un file generato è un punto di partenza. Leggilo una volta, perché alcune regole
          potrebbero non adattarsi al tuo progetto:
        </P>
        <List>
          <Item>
            <strong>Rust ignora solo l&apos;output della build.</strong> <C>/target/</C> e{" "}
            <C>/debug/</C> sono ancorati alla radice del repository, come li scrive{" "}
            <C>cargo new</C>, quindi una cartella di modulo <C>src/debug</C> non viene esclusa.{" "}
            <C>Cargo.lock</C> resta tracciato: le{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              FAQ di Cargo
            </Ext>{" "}
            consigliano di fare il commit di questo file per impostazione predefinita, sia per le
            librerie sia per le applicazioni. Un crate fuori da un workspace con la propria cartella{" "}
            <C>target</C> ha bisogno di una regola apposita.
          </Item>
          <Item>
            <strong>Docker ignora solo gli override locali di Compose</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> e le loro varianti{" "}
            <C>.yml</C>/<C>.yaml</C>. Compose unisce automaticamente un file di override a{" "}
            <C>compose.yaml</C>, il che lo rende il posto abituale per porte e mount specifici di
            ogni sviluppatore. Il tuo <C>compose.yaml</C> o <C>docker-compose.yml</C> resta
            tracciato. Se il tuo team fa il commit di un override condiviso, elimina quelle righe.
          </Item>
          <Item>
            <strong>
              Python ignora <C>lib/</C>, <C>build/</C> e <C>dist/</C>.
            </strong>{" "}
            Se il tuo codice sorgente si trova in una cartella chiamata <C>lib</C>, quei file
            resteranno fuori da Git senza alcun avviso.
          </Item>
          <Item>
            <strong>Java ignora gli archivi</strong> come <C>*.jar</C>, <C>*.zip</C> e{" "}
            <C>*.tar.gz</C>, ma reinclude <C>gradle-wrapper.jar</C>, che serve al Gradle wrapper.
          </Item>
          <Item>
            <strong>I template che si sovrappongono vengono deduplicati.</strong> Una regola già
            aggiunta da un template precedente viene omessa, così come un blocco di commento le cui
            regole erano tutte ripetute; ogni template mantiene la sua intestazione{" "}
            <C># Name</C>. Con Seleziona tutto, <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C> e{" "}
            <C>*~</C> compaiono una sola volta ciascuno. Poiché Git applica l&apos;ultima regola che
            corrisponde, una ripetizione viene mantenuta quando una regola <C>!</C> tra le due
            copie potrebbe corrispondere agli stessi file: con Vue e poi VS Code,{" "}
            <C>.vscode/*</C> e <C>!.vscode/extensions.json</C> compaiono entrambi due volte, e il
            risultato è lo stesso che si avrebbe mantenendo ogni riga.
          </Item>
        </List>
        <P>
          I template Node.js e Python ignorano i file <C>.env</C>, e Node.js ignora anche{" "}
          <C>.env.local</C> e le varianti <C>.local</C> per ambiente. Mantieni quelle righe:
          impediscono che le credenziali finiscano nella tua cronologia. Se condividi un modello
          come <C>.env.example</C>, questi pattern non lo intercettano e verrà incluso nel commit.
        </P>
      </Section>

      <Section title="Come funzionano i pattern di .gitignore">
        <P>
          Le regole sono definite nella{" "}
          <Ext href="https://git-scm.com/docs/gitignore">documentazione di gitignore</Ext>. Quelle
          che incontrerai nel file generato:
        </P>
        <Table
          caption="Sintassi dei pattern di gitignore"
          head={["Pattern", "Significato", "Esempio dai template"]}
          rows={[
            [<C key="p">*</C>, "Qualsiasi carattere tranne /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Qualsiasi numero di directory", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Esattamente un carattere tranne /", "Nessuno; utile per nomi come log?.txt"],
            [<C key="p">[abc]</C>, "Un carattere dell'insieme o dell'intervallo", <C key="e">*.py[cod]</C>],
            ["/ finale", "Corrisponde solo alle directory", <C key="e">node_modules/</C>],
            ["/ iniziale", "Ancorato alla cartella del .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Reinclude un file escluso da una regola precedente", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Riga di commento", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Una regola <C>!</C> non può riportare dentro un file la cui directory padre è ignorata,
          perché Git non guarda mai dentro una directory esclusa. Ecco perché il template VS Code
          ignora <C>.vscode/*</C> (il contenuto) anziché <C>.vscode/</C> (la cartella): in questo
          modo i file di impostazioni condivisi possono essere reinclusi.
        </P>
      </Section>

      <Section title="File già tracciati">
        <P>
          <C>.gitignore</C> riguarda solo i file non tracciati. Se un file è stato incluso in un
          commit prima che aggiungessi la regola, Git continua a tracciarlo. Rimuovilo
          dall&apos;indice mantenendolo sul disco, poi fai il commit:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Se il file conteneva un segreto, rimuoverlo ora non lo elimina dalla cronologia: ruota
          il segreto. Per i file personali che non dovrebbero mai stare in nessun repository,
          imposta un file di ignore globale con{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C>, e per le regole che
          servono solo a te in un singolo repository, usa <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Privato e offline">
        <P>
          I template sono inclusi nella pagina e combinati da JavaScript nel tuo browser. Nulla
          della tua selezione viene inviato a un server. Mentre configuri un nuovo repository
          potrebbero servirti anche un{" "}
          <ToolLink id="readme-generator" locale="it">
            generatore di README
          </ToolLink>{" "}
          e un{" "}
          <ToolLink id="license-generator" locale="it">
            generatore di file LICENSE
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo un file .gitignore?",
      answer:
        "Spunta i template per il tuo linguaggio, framework, sistema operativo ed editor, premi Genera .gitignore, copia il risultato e salvalo come .gitignore nella radice del tuo repository.",
    },
    {
      question: "Perché un file è ancora tracciato dopo che l'ho aggiunto a .gitignore?",
      answer:
        "Un .gitignore si applica solo ai file non tracciati. Esegui git rm --cached sul file (o git rm -r --cached su una cartella) e fai il commit; il file resta sul disco ma Git smette di tracciarlo.",
    },
    {
      question: "Devo fare il commit dei file .env?",
      answer:
        "No. Di solito contengono credenziali. I template Node.js e Python ignorano .env, e Node.js ignora anche .env.local e le sue varianti. Fai invece il commit di un .env.example con valori fittizi.",
    },
    {
      question: "Posso combinare più template?",
      answer:
        "Sì. Spuntane quanti te ne servono. Vengono uniti nell'ordine in cui li hai spuntati, ognuno con il proprio commento di intestazione, e una regola già aggiunta da un template precedente viene omessa, a meno che una negazione nel mezzo renda rilevante la ripetizione.",
    },
  ],
};
