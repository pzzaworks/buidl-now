import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore-Generator",
  features: [
    "16 Templates für Sprachen, Frameworks, Betriebssysteme, Editoren und Tools",
    "Beliebig viele Templates zu einer .gitignore kombinieren",
    "Regeln, die in mehreren Templates vorkommen, werden entfernt",
    "Schnellzugriffe „Alle auswählen“ und „Alle abwählen“",
    "Jedes Template behält einen Kommentar-Header mit seiner Herkunft",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine .gitignore-Datei generieren">
        <P>
          Hake unter <strong>Templates auswählen</strong> die Templates an, die zu deinem Projekt
          passen, und klicke auf <strong>.gitignore generieren</strong>. Das Ergebnis erscheint
          unter <strong>Generierte .gitignore</strong> mit einem Kopieren-Button; speichere es als
          Datei namens <C>.gitignore</C> im Wurzelverzeichnis deines Repositorys. Beim Öffnen der
          Seite sind Node.js, macOS und VS Code angehakt, was ein typisches JavaScript-Projekt auf
          einem Mac abdeckt.
        </P>
        <P>
          Jedes Template beginnt mit einem Kommentar wie <C># Node.js</C>, und Templates sind durch
          eine Leerzeile getrennt, sodass du weiterhin siehst, woher jede Regel stammt. Sie
          erscheinen in der Reihenfolge, in der du sie angehakt hast, nicht in der Reihenfolge auf
          dem Bildschirm. „Alle abwählen“, dann VS Code, dann Linux ergibt:
        </P>
        <Pre label="Generierte .gitignore">{`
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
          Die Ausgabe folgt den Checkboxen nicht live. Nachdem du die Auswahl geändert hast, klicke
          erneut auf .gitignore generieren. Ist nichts angehakt, wird die Ausgabe geleert.
        </P>
      </Section>

      <Section title="Verfügbare Templates">
        <Table
          caption="Templates nach Kategorie"
          head={["Kategorie", "Templates"]}
          rows={[
            ["Sprachen", "Node.js, Python, Java, Go, Rust"],
            ["Frameworks", "React, Vue, Next.js"],
            ["Betriebssysteme", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Tools", "Docker, Terraform"],
          ]}
        />
        <P>
          Die Templates sind kurze, kuratierte Listen im Geist der GitHub-Sammlung{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext>, keine Kopien
          davon, und sie folgen deren Entscheidungen darüber, was getrackt bleibt: Rust ignoriert{" "}
          <C>Cargo.lock</C> nicht, und Go ignoriert <C>vendor/</C> nicht. Eine gute Kombination ist
          eine Sprache, gegebenenfalls das Framework, die Betriebssysteme deines Teams und deren
          Editoren. Betriebssystem- und Editor-Dateien passen auch gut in eine globale
          Ignore-Datei (siehe unten), damit sie nicht in jedem Repository stehen müssen.
        </P>
      </Section>

      <Section title="Prüfe das Ergebnis, bevor du es committest">
        <P>
          Eine generierte Datei ist ein Ausgangspunkt. Lies sie einmal durch, denn einige Regeln
          passen vielleicht nicht zu deinem Projekt:
        </P>
        <List>
          <Item>
            <strong>Rust ignoriert nur Build-Ausgaben.</strong> <C>/target/</C> und{" "}
            <C>/debug/</C> sind am Wurzelverzeichnis des Repositorys verankert, so wie{" "}
            <C>cargo new</C> sie schreibt, daher wird ein Modulordner <C>src/debug</C> nicht
            erfasst. <C>Cargo.lock</C> bleibt getrackt: Die{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo-FAQ
            </Ext>{" "}
            empfiehlt, sie standardmäßig zu committen, für Bibliotheken ebenso wie für
            Anwendungen. Ein Crate außerhalb eines Workspace mit eigenem <C>target</C>-Ordner
            braucht eine eigene Regel.
          </Item>
          <Item>
            <strong>Docker ignoriert nur lokale Compose-Overrides</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> und ihre{" "}
            <C>.yml</C>/<C>.yaml</C>-Gegenstücke. Compose führt eine Override-Datei automatisch mit{" "}
            <C>compose.yaml</C> zusammen, was sie zum üblichen Ort für Ports und Mounts einzelner
            Entwickler macht. Deine <C>compose.yaml</C> oder <C>docker-compose.yml</C> bleibt
            getrackt. Wenn dein Team ein gemeinsames Override committet, lösche diese Zeilen.
          </Item>
          <Item>
            <strong>Python ignoriert <C>lib/</C>, <C>build/</C> und <C>dist/</C>.</strong> Liegt
            dein Quellcode in einem Ordner namens <C>lib</C>, bleiben diese Dateien stillschweigend
            außerhalb von Git.
          </Item>
          <Item>
            <strong>Java ignoriert Archive</strong> wie <C>*.jar</C>, <C>*.zip</C> und{" "}
            <C>*.tar.gz</C>, nimmt aber <C>gradle-wrapper.jar</C> wieder auf, das der Gradle
            Wrapper braucht.
          </Item>
          <Item>
            <strong>Überlappende Templates werden dedupliziert.</strong> Eine Regel, die ein
            früheres Template bereits hinzugefügt hat, wird weggelassen, ebenso ein Kommentarblock,
            dessen Regeln alle wiederholt wurden; jedes Template behält seinen{" "}
            <C># Name</C>-Header. Mit „Alle auswählen“ erscheinen <C>.idea/</C>, <C>/build</C>,{" "}
            <C>.DS_Store</C> und <C>*~</C> jeweils einmal. Weil Git die letzte passende Regel
            anwendet, bleibt eine Wiederholung erhalten, wenn eine <C>!</C>-Regel zwischen den
            beiden Kopien auf dieselben Dateien passen könnte: Mit Vue und danach VS Code erscheinen{" "}
            <C>.vscode/*</C> und <C>!.vscode/extensions.json</C> beide zweimal, und das Ergebnis
            ist dasselbe, als wäre jede Zeile erhalten geblieben.
          </Item>
        </List>
        <P>
          Die Templates für Node.js und Python ignorieren <C>.env</C>-Dateien, und Node.js
          ignoriert außerdem <C>.env.local</C> und die umgebungsspezifischen <C>.local</C>
          -Varianten. Behalte diese Zeilen: Sie verhindern, dass Zugangsdaten in deiner Historie
          landen. Wenn du eine Vorlage wie <C>.env.example</C> teilst, passt sie nicht auf diese
          Muster und wird committet.
        </P>
      </Section>

      <Section title="So funktionieren .gitignore-Muster">
        <P>
          Die Regeln sind in der{" "}
          <Ext href="https://git-scm.com/docs/gitignore">gitignore-Dokumentation</Ext> definiert.
          Diese begegnen dir in der generierten Datei:
        </P>
        <Table
          caption="Syntax der gitignore-Muster"
          head={["Muster", "Bedeutung", "Beispiel aus den Templates"]}
          rows={[
            [<C key="p">*</C>, "Beliebige Zeichen außer /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Beliebig viele Verzeichnisse", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Genau ein Zeichen außer /", "Keins; nützlich für Namen wie log?.txt"],
            [<C key="p">[abc]</C>, "Ein Zeichen aus der Menge oder dem Bereich", <C key="e">*.py[cod]</C>],
            ["Abschließender /", "Passt nur auf Verzeichnisse", <C key="e">node_modules/</C>],
            ["Führender /", "Am Ordner der .gitignore verankert", <C key="e">/build</C>],
            [<C key="p">!</C>, "Nimmt eine Datei wieder auf, die eine frühere Regel ausgeschlossen hat", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Kommentarzeile", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Eine <C>!</C>-Regel kann keine Datei zurückholen, deren übergeordnetes Verzeichnis
          ignoriert wird, denn Git schaut nie in ein ausgeschlossenes Verzeichnis hinein. Deshalb
          ignoriert das VS-Code-Template <C>.vscode/*</C> (den Inhalt) statt <C>.vscode/</C> (den
          Ordner): So lassen sich die gemeinsamen Einstellungsdateien wieder aufnehmen.
        </P>
      </Section>

      <Section title="Bereits getrackte Dateien">
        <P>
          <C>.gitignore</C> wirkt nur auf ungetrackte Dateien. Wurde eine Datei committet, bevor du
          die Regel hinzugefügt hast, trackt Git sie weiter. Entferne sie aus dem Index, behalte sie
          aber auf der Festplatte, und committe dann:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Enthielt die Datei ein Secret, entfernt das Löschen sie jetzt nicht aus der Historie:
          Rotiere das Secret. Für persönliche Dateien, die in keinem Repository landen sollen, lege
          mit <C>git config --global core.excludesFile ~/.gitignore_global</C> eine globale
          Ignore-Datei fest, und für Regeln, die nur du in einem Repository brauchst, nutze{" "}
          <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Privat und offline">
        <P>
          Die Templates sind in die Seite eingebaut und werden von JavaScript in deinem Browser
          kombiniert. Nichts über deine Auswahl wird an einen Server gesendet. Beim Einrichten
          eines neuen Repositorys brauchst du vielleicht auch einen{" "}
          <ToolLink id="readme-generator" locale="de">
            README-Generator
          </ToolLink>{" "}
          und einen{" "}
          <ToolLink id="license-generator" locale="de">
            Generator für LICENSE-Dateien
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich eine .gitignore-Datei?",
      answer:
        "Hake die Templates für deine Sprache, dein Framework, dein Betriebssystem und deinen Editor an, klicke auf .gitignore generieren, kopiere das Ergebnis und speichere es als .gitignore im Wurzelverzeichnis deines Repositorys.",
    },
    {
      question: "Warum wird eine Datei noch getrackt, obwohl ich sie zur .gitignore hinzugefügt habe?",
      answer:
        "Eine .gitignore gilt nur für ungetrackte Dateien. Führe git rm --cached für die Datei aus (oder git rm -r --cached für einen Ordner) und committe; die Datei bleibt auf der Festplatte, aber Git trackt sie nicht mehr.",
    },
    {
      question: "Sollte ich .env-Dateien committen?",
      answer:
        "Nein. Sie enthalten meist Zugangsdaten. Die Templates für Node.js und Python ignorieren .env, und Node.js ignoriert außerdem .env.local und dessen Varianten. Committe stattdessen eine .env.example mit Platzhalterwerten.",
    },
    {
      question: "Kann ich mehrere Templates kombinieren?",
      answer:
        "Ja. Hake so viele an, wie du brauchst. Sie werden in der Reihenfolge zusammengefügt, in der du sie angehakt hast, jedes mit eigenem Kommentar-Header, und eine Regel, die ein früheres Template bereits hinzugefügt hat, wird weggelassen, es sei denn, eine Negation dazwischen macht die Wiederholung relevant.",
    },
  ],
};
