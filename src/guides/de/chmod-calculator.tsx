import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Kein Zugriff"],
  ["1", "--x", "Nur ausführen"],
  ["2", "-w-", "Nur schreiben"],
  ["3", "-wx", "Schreiben und ausführen"],
  ["4", "r--", "Nur lesen"],
  ["5", "r-x", "Lesen und ausführen"],
  ["6", "rw-", "Lesen und schreiben"],
  ["7", "rwx", "Lesen, schreiben und ausführen"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "chmod-Rechner: Dateiberechtigungen oktal und symbolisch",
  features: [
    "Lesen, Schreiben und Ausführen für Eigentümer, Gruppe und Andere per Checkbox setzen",
    "Einen 3- oder 4-stelligen Oktalmodus in rwx-Notation umwandeln und zurück",
    "Setuid-, Setgid- und Sticky-Bits, mit s, S, t und T in symbolischer Form",
    "Klare Fehlermeldungen bei Eingaben, die sich nicht lesen lassen",
    "Kopierfertiger chmod-Befehl",
    "Presets für 755, 644, 777, 700, 600 und 444",
    "Tabelle mit der Aufschlüsselung der Berechtigungen pro Rolle",
  ],
  body: (
    <>
      <Section title="Einen chmod-Wert ermitteln">
        <P>
          Der Rechner hält drei Ansichten derselben Berechtigungen synchron. Hake die Felder{" "}
          <strong>Lesen (r)</strong>, <strong>Schreiben (w)</strong> und{" "}
          <strong>Ausführen (x)</strong> für <strong>Eigentümer (User)</strong>,{" "}
          <strong>Gruppe</strong> und <strong>Andere (World)</strong> an, tippe drei oder vier
          Ziffern in <strong>Numerisch (Oktal)</strong> oder neun Zeichen in{" "}
          <strong>Symbolisch</strong>. Welche du auch änderst, die anderen beiden ziehen nach.
        </P>
        <P>
          Unter den Eingaben zeigt <strong>chmod-Befehl</strong> den auszuführenden Befehl, zum
          Beispiel <C>chmod 640 filename</C>; kopiere ihn und ersetze <C>filename</C> durch
          deinen Pfad. Die Buttons unter <strong>Gängige Presets</strong> laden 755, 644, 777,
          700, 600 und 444, <strong>Auf Standard zurücksetzen (755)</strong> kehrt zu{" "}
          <C>rwxr-xr-x</C> zurück, und die Tabelle <strong>Berechtigungsaufschlüsselung</strong>{" "}
          listet jede Rolle mit ihren Bits 4, 2 und 1, ihrer Ziffer und ihrem rwx-Triplett auf.
        </P>
      </Section>

      <Section title="So funktionieren oktale Berechtigungen">
        <P>
          Jede der drei Rollen bekommt eine Oktalziffer, gebildet durch Addition von Lesen (4),
          Schreiben (2) und Ausführen (1). Die erste Ziffer steht für den Eigentümer der Datei,
          die zweite für ihre Gruppe, die dritte für alle anderen. Die Eingabe <C>640</C> ergibt{" "}
          <C>rw-r-----</C>: Der Eigentümer darf lesen und schreiben (4 + 2), die Gruppe darf
          lesen (4), und alle anderen bekommen nichts (0). Die Eingabe <C>rwxr-x---</C> in
          Symbolisch ergibt <C>750</C>.
        </P>
        <Table caption="Oktale Berechtigungsziffern" head={["Ziffer", "Symbolisch", "Bedeutung"]} rows={digitRows} />
        <P>
          Das Format ist durch POSIX definiert; die vollständige Syntax findest du in der{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod-Spezifikation
          </Ext>{" "}
          und im{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU-coreutils-Handbuch
          </Ext>
          .
        </P>
      </Section>

      <Section title="Gängige Berechtigungswerte">
        <Table
          caption="Gängige chmod-Werte und wo sie verwendet werden"
          head={["Oktal", "Symbolisch", "Typische Verwendung"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Verzeichnisse, Skripte und Programme, die alle ausführen dürfen"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Normale Dateien: Webseiten, Konfiguration, Quellcode"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Private Verzeichnisse wie ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Geheimnisse: private SSH-Schlüssel, .env-Dateien, Tokens"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Dateien, die niemand ändern soll"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Jeder kann sie ändern oder ersetzen; vermeiden"],
          ]}
        />
        <P>
          Wer zu 777 greift, um einen „permission denied“-Fehler zu beheben, verdeckt meist das
          eigentliche Problem, das am häufigsten ein falscher Eigentümer oder eine falsche Gruppe
          ist. Prüfe sie mit <C>ls -l</C> und korrigiere sie mit <C>chown</C>, bevor du den Modus
          erweiterst. OpenSSH weigert sich außerdem, einen privaten Schlüssel zu verwenden, den
          andere Benutzer lesen können, Schlüssel brauchen also 600 (oder 400).
        </P>
      </Section>

      <Section title="Dateien und Verzeichnisse">
        <P>Dieselben Bits bedeuten bei einem Verzeichnis etwas anderes:</P>
        <List>
          <Item>
            <strong>r</strong> listet die Namen im Verzeichnis auf.
          </Item>
          <Item>
            <strong>w</strong> legt darin Einträge an, benennt sie um und löscht sie (zusammen
            mit x).
          </Item>
          <Item>
            <strong>x</strong> lässt dich das Verzeichnis betreten und die Dateien darin
            erreichen. Ohne x liefert reines Leserecht dir zwar die Namen, aber nicht die Dateien.
          </Item>
        </List>
        <P>
          Deshalb haben Verzeichnisse meist 755 oder 700 und Dateien 644 oder 600. Ein rekursives{" "}
          <C>chmod -R 644</C> entfernt x von jedem Verzeichnis und sperrt dich aus. Nutze ein
          großes <C>X</C>, das Ausführen nur bei Verzeichnissen und bei Dateien hinzufügt, die es
          bereits haben:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, Setgid und das Sticky-Bit">
        <P>
          Eine vierte Oktalziffer vor den anderen drei enthält die Sonderbits: Setuid (4),
          Setgid (2) und Sticky (1). Tippe einen 4-stelligen Modus in{" "}
          <strong>Numerisch (Oktal)</strong> oder hake unter <strong>Sonderbits</strong> die
          Felder <strong>Setuid (4)</strong>, <strong>Setgid (2)</strong> und{" "}
          <strong>Sticky (1)</strong> an. Ist kein Sonderbit gesetzt, wird der Modus mit drei
          Ziffern angezeigt, sodass <C>0755</C> den Befehl <C>chmod 755 filename</C> ergibt.
        </P>
        <Table
          caption="Spezielle Berechtigungsbits"
          head={["Oktal", "Symbolisch", "Bedeutung"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: Das Programm läuft als Eigentümer der Datei (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: läuft als Gruppe der Datei; bei einem Verzeichnis erben neue Dateien seine Gruppe"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky bei einem gemeinsamen Verzeichnis wie /tmp: Nur der Eigentümer einer Datei kann sie löschen"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid ohne Ausführen, angezeigt als großes S (meist ein Fehler)"],
          ]}
        />
        <P>
          In symbolischer Form ersetzen die Sonderbits den Ausführen-Buchstaben einer Rolle:{" "}
          <C>s</C> an der Eigentümerposition für Setuid, <C>s</C> an der Gruppenposition für
          Setgid und <C>t</C> an der letzten Position für Sticky. Ein Kleinbuchstabe bedeutet,
          dass Ausführen ebenfalls gesetzt ist, ein großes <C>S</C> oder <C>T</C> bedeutet, dass
          es nicht gesetzt ist, sodass <C>rwxrwxrwT</C> gleich <C>1776</C> ist. GNU chmod behält
          die Setuid- und Setgid-Bits eines Verzeichnisses, wenn du einen 3-stelligen Modus
          angibst; lösche sie mit einer expliziten führenden Null wie <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Was der Rechner nicht abdeckt">
        <List>
          <Item>
            <strong>Relative symbolische Modi.</strong> <C>u+x</C>, <C>g-w</C> oder <C>a=r</C>{" "}
            sind chmod-Syntax, aber das Feld Symbolisch akzeptiert nur die neunstellige Form{" "}
            <C>rwxr-xr-x</C>, kleingeschrieben bis auf <C>S</C> und <C>T</C>.
          </Item>
          <Item>
            <strong>Das Dateityp-Zeichen.</strong> <C>ls -l</C> gibt zehn Zeichen aus, etwa{" "}
            <C>-rw-r--r--</C> oder <C>drwxr-xr-x</C>. Füge nur die letzten neun ein.
          </Item>
        </List>
        <P>
          Jede symbolische Position akzeptiert nur ihren eigenen Buchstaben oder <C>-</C>, daher
          wird <C>wr-r--r--</C> abgelehnt, statt als etwas anderes gelesen zu werden. Eingaben,
          die nicht passen (eine Ziffer über 7, weniger als drei Ziffern, Buchstaben an der
          falschen Stelle, großgeschriebenes <C>RWX</C>), zeigen eine Fehlermeldung unter dem
          Feld, etwa{" "}
          <C>Ungültiger Modus: Gib 3 oder 4 Oktalziffern (0-7) ein, z. B. 755 oder 4755.</C>,
          und die anderen Ansichten behalten den letzten gültigen Wert, bis die Eingabe
          korrigiert ist.
        </P>
        <P>
          Neue Dateien erhalten ihren Modus aus der <C>umask</C> des Prozesses: Mit der üblichen
          umask <C>022</C> starten Dateien bei 644 (666 mit ausmaskiertem 022) und Verzeichnisse
          bei 755.
        </P>
      </Section>

      <Section title="Datenschutz und verwandte Tools">
        <P>
          Alles wird in deinem Browser berechnet; nichts, was du eintippst, wird irgendwohin
          gesendet. Für andere Oktal-, Binär- oder Hex-Umrechnungen nutze den{" "}
          <ToolLink id="number-base" locale="de">Zahlensystem-Konverter</ToolLink>. Wenn du einen
          Server einrichtest, erklärt dir{" "}
          <ToolLink id="crontab-guru" locale="de">Crontab Guru</ToolLink> Cron-Zeitpläne, und der{" "}
          <ToolLink id="cidr-calculator" locale="de">CIDR-Rechner</ToolLink> ermittelt
          Firewall-Bereiche.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was bedeutet chmod 755?",
      answer:
        "755 ist rwxr-xr-x: Der Eigentümer darf lesen, schreiben und ausführen (7 = 4 + 2 + 1), während die Gruppe und alle anderen lesen und ausführen (5 = 4 + 1), aber nicht schreiben dürfen. Das ist der übliche Modus für Verzeichnisse und für Skripte oder Programme, die andere ausführen dürfen.",
    },
    {
      question: "Was ist der Unterschied zwischen chmod 644 und 755?",
      answer:
        "Bei beiden darf nur der Eigentümer schreiben. 644 (rw-r--r--) gibt niemandem Ausführrechte, was zu normalen Dateien passt. 755 (rwxr-xr-x) fügt Ausführen für alle hinzu, was ein Verzeichnis braucht, um betreten zu werden, und ein Skript, um ausgeführt zu werden.",
    },
    {
      question: "Wie wandle ich rwx-Berechtigungen in Zahlen um?",
      answer:
        "Teile die neun Zeichen in drei Gruppen zu je drei und addiere in jeder Gruppe 4 für r, 2 für w und 1 für x. Aus rw-r----- wird 6, 4 und 0, also 640. Tippe den String in das Feld Symbolisch, und der Rechner zeigt die Zahl und den chmod-Befehl.",
    },
    {
      question: "Unterstützt der Rechner Setuid, Setgid und das Sticky-Bit?",
      answer:
        "Ja. Tippe einen 4-stelligen Modus wie 4755, 2755 oder 1777 ein, hake das Feld Setuid (4), Setgid (2) oder Sticky (1) an oder tippe s, S, t oder T an den Ausführen-Positionen des Feldes Symbolisch. 4755 wird als rwsr-xr-x angezeigt und 1777 als rwxrwxrwt.",
    },
    {
      question: "Warum ist chmod 777 eine schlechte Idee?",
      answer:
        "777 erlaubt jedem Benutzer des Systems, die Datei zu ändern oder zu ersetzen, und bei einem Verzeichnis, jede Datei darin zu löschen. Die eigentliche Ursache eines Berechtigungsfehlers, meist ein falscher Eigentümer oder eine falsche Gruppe, behebt es selten. Korrigiere die Eigentümerschaft mit chown und nutze stattdessen 755 oder 644.",
    },
  ],
};
