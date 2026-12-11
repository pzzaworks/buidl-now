import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Nessun accesso"],
  ["1", "--x", "Solo esecuzione"],
  ["2", "-w-", "Solo scrittura"],
  ["3", "-wx", "Scrittura ed esecuzione"],
  ["4", "r--", "Solo lettura"],
  ["5", "r-x", "Lettura ed esecuzione"],
  ["6", "rw-", "Lettura e scrittura"],
  ["7", "rwx", "Lettura, scrittura ed esecuzione"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Calcolatore chmod: permessi dei file in ottale e in forma simbolica",
  features: [
    "Imposta lettura, scrittura ed esecuzione per proprietario, gruppo e altri con le caselle",
    "Converte una modalità ottale a 3 o 4 cifre in notazione rwx e viceversa",
    "Bit setuid, setgid e sticky, con s, S, t e T in forma simbolica",
    "Errori chiari per gli input che non si possono interpretare",
    "Comando chmod pronto da copiare",
    "Preset per 755, 644, 777, 700, 600 e 444",
    "Tabella con il dettaglio dei permessi per ruolo",
  ],
  body: (
    <>
      <Section title="Calcolare un valore chmod">
        <P>
          Il calcolatore mantiene sincronizzate tre viste degli stessi permessi. Spunta le caselle{" "}
          <strong>Lettura (r)</strong>, <strong>Scrittura (w)</strong> ed{" "}
          <strong>Esecuzione (x)</strong> per <strong>Proprietario (User)</strong>,{" "}
          <strong>Gruppo</strong> e <strong>Altri (World)</strong>, scrivi tre o quattro cifre in{" "}
          <strong>Numerico (ottale)</strong>, oppure scrivi nove caratteri in{" "}
          <strong>Simbolico</strong>. Qualunque vista tu modifichi, le altre due si adeguano.
        </P>
        <P>
          Sotto gli input, <strong>Comando chmod</strong> mostra il comando da eseguire, per
          esempio <C>chmod 640 filename</C>; copialo e sostituisci <C>filename</C> con il tuo
          percorso. I pulsanti di <strong>Preset comuni</strong> caricano 755, 644, 777, 700, 600
          e 444, <strong>Ripristina i valori predefiniti (755)</strong> torna a{" "}
          <C>rwxr-xr-x</C>, e la tabella <strong>Dettaglio dei permessi</strong> elenca ogni
          ruolo con i suoi bit 4, 2 e 1, la sua cifra e la sua terna rwx.
        </P>
      </Section>

      <Section title="Come funzionano i permessi ottali">
        <P>
          Ciascuno dei tre ruoli riceve una cifra ottale, ottenuta sommando lettura (4), scrittura
          (2) ed esecuzione (1). La prima cifra è il proprietario del file, la seconda il suo
          gruppo, la terza tutti gli altri. Scrivere <C>640</C> dà <C>rw-r-----</C>: il
          proprietario può leggere e scrivere (4 + 2), il gruppo può leggere (4) e gli altri non
          hanno nulla (0). Scrivere <C>rwxr-x---</C> in Simbolico dà <C>750</C>.
        </P>
        <Table caption="Cifre dei permessi ottali" head={["Cifra", "Simbolico", "Significato"]} rows={digitRows} />
        <P>
          Il formato è definito da POSIX; consulta la{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            specifica di chmod
          </Ext>{" "}
          e il{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            manuale di GNU coreutils
          </Ext>{" "}
          per la sintassi completa.
        </P>
      </Section>

      <Section title="Valori di permesso comuni">
        <Table
          caption="Valori chmod comuni e dove si usano"
          head={["Ottale", "Simbolico", "Uso tipico"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Directory, script e binari che chiunque può eseguire"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "File normali: pagine web, configurazione, codice sorgente"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Directory private come ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Segreti: chiavi private SSH, file .env, token"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "File che nessuno dovrebbe modificare"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Chiunque può modificarlo o sostituirlo; da evitare"],
          ]}
        />
        <P>
          Ricorrere a 777 per risolvere un errore «permission denied» di solito nasconde il vero
          problema, che il più delle volte è il proprietario o il gruppo sbagliato. Controllali
          con <C>ls -l</C> e correggili con <C>chown</C> prima di allargare la modalità. OpenSSH
          inoltre si rifiuta di usare una chiave privata che altri utenti possono leggere, quindi
          le chiavi richiedono 600 (o 400).
        </P>
      </Section>

      <Section title="File e directory">
        <P>Gli stessi bit hanno significati diversi su una directory:</P>
        <List>
          <Item>
            <strong>r</strong> elenca i nomi presenti nella directory.
          </Item>
          <Item>
            <strong>w</strong> crea, rinomina ed elimina le voci al suo interno (insieme a x).
          </Item>
          <Item>
            <strong>x</strong> ti permette di entrare nella directory e raggiungere i file al suo
            interno. Senza x, il solo permesso di lettura ti dà i nomi ma non i file.
          </Item>
        </List>
        <P>
          Ecco perché le directory di solito sono 755 o 700 e i file 644 o 600. Un{" "}
          <C>chmod -R 644</C> ricorsivo toglie x da ogni directory e te ne chiude fuori. Usa una{" "}
          <C>X</C> maiuscola, che aggiunge l&apos;esecuzione solo alle directory e ai file che ce
          l&apos;hanno già:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid e lo sticky bit">
        <P>
          Una quarta cifra ottale davanti alle altre tre contiene i bit speciali: setuid (4),
          setgid (2) e sticky (1). Scrivi una modalità a 4 cifre in{" "}
          <strong>Numerico (ottale)</strong> o spunta le caselle <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong> e <strong>Sticky (1)</strong> sotto{" "}
          <strong>Bit speciali</strong>. Quando nessun bit speciale è impostato la modalità viene
          mostrata con tre cifre, quindi <C>0755</C> dà <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Bit di permesso speciali"
          head={["Ottale", "Simbolico", "Significato"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: il programma viene eseguito come il proprietario del file (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: viene eseguito come il gruppo del file; su una directory, i nuovi file ne ereditano il gruppo"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky su una directory condivisa come /tmp: solo il proprietario di un file può eliminarlo"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid senza esecuzione, mostrato con una S maiuscola (di solito un errore)"],
          ]}
        />
        <P>
          In forma simbolica i bit speciali sostituiscono la lettera di esecuzione di un ruolo:{" "}
          <C>s</C> nella posizione del proprietario per setuid, <C>s</C> nella posizione del
          gruppo per setgid e <C>t</C> nell&apos;ultima posizione per sticky. Una lettera
          minuscola significa che è impostata anche l&apos;esecuzione, una <C>S</C> o una{" "}
          <C>T</C> maiuscola che non lo è, quindi <C>rwxrwxrwT</C> è <C>1776</C>. GNU chmod
          mantiene i bit setuid e setgid di una directory quando indichi una modalità a 3 cifre;
          azzerali con uno zero iniziale esplicito, come <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Cosa non copre il calcolatore">
        <List>
          <Item>
            <strong>Modalità simboliche relative.</strong> <C>u+x</C>, <C>g-w</C> o <C>a=r</C>{" "}
            sono sintassi di chmod, ma il campo Simbolico accetta solo la forma a nove caratteri{" "}
            <C>rwxr-xr-x</C>, in minuscolo tranne <C>S</C> e <C>T</C>.
          </Item>
          <Item>
            <strong>Il carattere del tipo di file.</strong> <C>ls -l</C> stampa dieci caratteri,
            come <C>-rw-r--r--</C> o <C>drwxr-xr-x</C>. Incolla solo gli ultimi nove.
          </Item>
        </List>
        <P>
          Ogni posizione simbolica accetta solo la propria lettera o <C>-</C>, quindi{" "}
          <C>wr-r--r--</C> viene rifiutato invece di essere interpretato come qualcos&apos;altro.
          Un input che non rientra nel formato (una cifra superiore a 7, meno di tre cifre,
          lettere nella posizione sbagliata, <C>RWX</C> maiuscolo) mostra un errore sotto il
          campo, come{" "}
          <C>Modalità non valida: inserisci 3 o 4 cifre ottali (0-7), come 755 o 4755.</C>, e le
          altre viste mantengono l&apos;ultimo valore valido finché l&apos;input non viene
          corretto.
        </P>
        <P>
          I nuovi file ricevono la loro modalità dall&apos;<C>umask</C> del processo: con la umask
          comune <C>022</C>, i file partono da 644 (666 con 022 mascherato) e le directory da 755.
        </P>
      </Section>

      <Section title="Privacy e strumenti correlati">
        <P>
          Tutto viene calcolato nel tuo browser; nulla di ciò che scrivi viene inviato altrove.
          Per altre conversioni in ottale, binario o esadecimale usa il{" "}
          <ToolLink id="number-base" locale="it">Convertitore di base numerica</ToolLink>. Quando
          configuri un server, il <ToolLink id="crontab-guru" locale="it">Crontab Guru</ToolLink>{" "}
          spiega le pianificazioni cron e il{" "}
          <ToolLink id="cidr-calculator" locale="it">Calcolatore CIDR</ToolLink> calcola gli
          intervalli per il firewall.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cosa significa chmod 755?",
      answer:
        "755 è rwxr-xr-x: il proprietario può leggere, scrivere ed eseguire (7 = 4 + 2 + 1), mentre il gruppo e tutti gli altri possono leggere ed eseguire (5 = 4 + 1) ma non scrivere. È la modalità abituale per le directory e per script o programmi che altri possono eseguire.",
    },
    {
      question: "Qual è la differenza tra chmod 644 e 755?",
      answer:
        "Entrambi permettono di scrivere solo al proprietario. 644 (rw-r--r--) non dà a nessuno il permesso di esecuzione, il che va bene per i file normali. 755 (rwxr-xr-x) aggiunge l'esecuzione per tutti, che serve a una directory per potervi entrare e a uno script per poter essere eseguito.",
    },
    {
      question: "Come converto i permessi rwx in numeri?",
      answer:
        "Dividi i nove caratteri in tre gruppi da tre e in ogni gruppo somma 4 per r, 2 per w e 1 per x. rw-r----- diventa 6, 4 e 0, quindi 640. Scrivi la stringa nel campo Simbolico e il calcolatore mostra il numero e il comando chmod.",
    },
    {
      question: "Il calcolatore supporta setuid, setgid e lo sticky bit?",
      answer:
        "Sì. Scrivi una modalità a 4 cifre come 4755, 2755 o 1777, spunta la casella Setuid (4), Setgid (2) o Sticky (1), oppure scrivi s, S, t o T nelle posizioni di esecuzione del campo Simbolico. 4755 viene mostrato come rwsr-xr-x e 1777 come rwxrwxrwt.",
    },
    {
      question: "Perché chmod 777 è una cattiva idea?",
      answer:
        "777 permette a ogni utente del sistema di modificare o sostituire il file e, per una directory, di eliminare qualsiasi file al suo interno. Raramente risolve la vera causa di un errore di permessi, che di solito è il proprietario o il gruppo sbagliato. Correggi la proprietà con chown e usa invece 755 o 644.",
    },
  ],
};
