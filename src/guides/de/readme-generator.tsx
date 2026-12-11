import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README-Generator für README.md-Dateien",
  features: [
    "Drei Vorlagenstile: Minimal, Standard und Detailliert",
    "Felder für Projektname, Autor, Beschreibung und Feature-Liste",
    "Eigene Installations- und Verwendungsbefehle",
    "Lizenzauswahl: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC oder Unlicense",
    "Inhaltsverzeichnis und Lizenz-Badge im Stil Detailliert",
    "Markdown mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Eine README.md generieren">
        <P>
          Wähle einen <strong>Vorlagenstil</strong>, fülle die Felder aus und klicke auf{" "}
          <strong>README generieren</strong>. Das Markdown erscheint in{" "}
          <strong>Generierte README.md</strong> mit einem Kopier-Button; speichere es als{" "}
          <C>README.md</C> im Root deines Repositorys. <strong>Projektname</strong> ist das einzige
          Pflichtfeld. Ist es leer, leert ein Klick auf README generieren die Ausgabe, statt eine
          Datei zu erzeugen.
        </P>
        <P>
          <strong>Installationsbefehl</strong> und <strong>Verwendungsbefehl</strong> starten mit{" "}
          <C>npm install</C> und <C>npm start</C>, und <strong>Lizenz</strong> steht anfangs auf
          MIT. Schreib in <strong>Features</strong> ein Feature pro Zeile: Jede Zeile wird zu einem
          Markdown-Aufzählungspunkt, umgebende Leerzeichen werden entfernt und leere Zeilen
          übersprungen. Hier ist der Stil Minimal für einen kleinen Indexer:
        </P>
        <Pre label="Minimal">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          Die Ausgabe ist eine Momentaufnahme. Ein Wechsel des Stils oder das Bearbeiten eines
          Felds ändert sie nicht, bis du erneut auf README generieren klickst.{" "}
          <strong>Zurücksetzen</strong> setzt die Felder auf ihre Standardwerte zurück und leert
          die Ausgabe, behält aber den gewählten Stil.
        </P>
      </Section>

      <Section title="Minimal, Standard oder Detailliert">
        <Table
          caption="Abschnitte in jedem Vorlagenstil"
          head={["Stil", "Abschnitte nach Titel und Beschreibung", "Nutzt Autor und Features"]}
          rows={[
            ["Minimal", "Installation, Usage, License", "Nein"],
            ["Standard", "Features, Installation, Usage, Contributing, License, Author", "Ja"],
            [
              "Detailliert",
              "Lizenz-Badge, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Ja",
            ],
          ]}
        />
        <P>
          Minimal passt zu Skripten und kleinen Paketen. Standard ist eine vernünftige Vorgabe für
          die meisten Open-Source-Projekte. Detailliert ist ein vollständiges Gerüst: Es fügt
          Schritte für Klonen und <C>cd</C> hinzu, die aus dem Projektnamen gebildet werden (in
          Kleinbuchstaben, Leerzeichen werden zu Bindestrichen, aus „Transfer Indexer“ wird also{" "}
          <C>transfer-indexer</C>), ein Table of Contents, das auf jede Überschrift verlinkt, und
          einen nummerierten Ablauf für Beiträge.
        </P>
      </Section>

      <Section title="Platzhalter, die du ersetzen musst">
        <P>
          Die Stile Standard und Detailliert füllen Lücken mit Beispieltext, damit die Struktur
          vollständig ist. Durchsuche die Ausgabe vor dem Veröffentlichen nach diesen Stellen:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C>, wenn das Feld Features
            leer ist, und <C>Your Name</C>, wenn Autor leer ist.
          </Item>
          <Item>
            In Detailliert: <C>github.com/username/...</C> in der Clone-URL, die GitHub- und
            Twitter-Handles <C>@username</C>, die Voraussetzungen <C>Node.js &gt;= 18.0.0</C> und{" "}
            <C>npm &gt;= 9.0.0</C>, die Beispielvariablen in <C>.env</C> und der Beispiel-Endpunkt{" "}
            <C>GET /api/example</C>. Lösche die Abschnitte, die nicht zutreffen; eine Bibliothek
            ohne HTTP-API braucht keine API Reference.
          </Item>
          <Item>
            Der Abschnitt Testing nennt immer <C>npm test</C>, egal wie deine Installations- und
            Verwendungsbefehle lauten.
          </Item>
        </List>
        <P>
          Feldwerte werden so eingefügt, wie sie geschrieben sind, ohne Escaping, daher wird
          Markdown in deiner Beschreibung (Links, <C>**bold**</C>, Inline-Code) gerendert, wenn
          jemand die README ansieht. Das ist nützlich, aber ein verirrtes <C>#</C> oder <C>*</C> am
          Zeilenanfang wird zu einer Überschrift oder einem Aufzählungspunkt.
        </P>
      </Section>

      <Section title="Das Lizenz-Badge im Stil Detailliert">
        <P>
          Detailliert beginnt mit einem{" "}
          <Ext href="https://shields.io/badges/static-badge">statischen Shields.io-Badge</Ext>, das
          aus dem Lizenznamen gebaut wird:
        </P>
        <Pre label="Apache 2.0 ausgewählt">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields liest den Pfad als <C>label-message-color</C>, getrennt durch einfache
          Bindestriche, also muss ein Bindestrich im Lizenznamen als <C>--</C> geschrieben werden
          (und ein Unterstrich als <C>__</C>). Das erledigt der Generator für dich: Aus{" "}
          <C>Apache-2.0</C> wird <C>Apache--2.0</C> und aus <C>BSD-3-Clause</C> wird{" "}
          <C>BSD--3--Clause</C>, und auf dem Badge steht trotzdem „license: Apache-2.0“. MIT, ISC
          und Unlicense haben keinen Bindestrich und werden unverändert verwendet.
        </P>
      </Section>

      <Section title="Was eine README nützlich macht">
        <P>
          GitHub zeigt die README auf der Repository-Seite an und{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            beschreibt, was eine README abdecken sollte
          </Ext>
          : was das Projekt macht, warum es nützlich ist, wie man loslegt, wo man Hilfe bekommt und
          wer es pflegt. Die generierten Abschnitte bilden diese Liste ab. Ein paar Dinge können
          die Vorlagen nicht wissen, und du solltest sie ergänzen: ein einzeiliges Beispiel echter
          Ausgabe, unterstützte Versionen oder Chains und den Status des Projekts.
        </P>
        <P>
          Die Datei ist{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, das{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> um Tabellen und umzäunte
          Codeblöcke erweitert. Um vor dem Pushen zu sehen, wie sie gerendert wird, füge sie in die{" "}
          <ToolLink id="markdown-preview" locale="de">Markdown-Vorschau</ToolLink> ein oder wandle
          sie mit <ToolLink id="markdown-html" locale="de">Markdown zu HTML</ToolLink> in HTML um.
        </P>
      </Section>

      <Section title="Kombiniere sie mit LICENSE und .gitignore">
        <P>
          Die README nennt die Lizenz nur. Der rechtliche Text gehört in eine separate{" "}
          <C>LICENSE</C>-Datei, auf die der Stil Detailliert bereits verlinkt: Erstelle sie mit dem{" "}
          <ToolLink id="license-generator" locale="de">Lizenz-Generator</ToolLink>. Für ein neues
          Repository deckt der{" "}
          <ToolLink id="gitignore-generator" locale="de">.gitignore-Generator</ToolLink> die dritte
          Datei ab, mit der die meisten Projekte starten.
        </P>
        <P>
          Alles wird von JavaScript in deinem Browser erzeugt. Die Projektdetails, die du eingibst,
          werden weder an einen Server gesendet noch gespeichert, und beim Schließen des Tabs gehen
          sie verloren.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich eine README.md-Datei?",
      answer:
        "Wähle einen Vorlagenstil, gib mindestens einen Projektnamen ein, füge Beschreibung, Features und Befehle hinzu und klicke auf README generieren. Kopiere das Markdown und speichere es als README.md im Root deines Repositorys.",
    },
    {
      question: "Welchen README-Stil sollte ich wählen?",
      answer:
        "Minimal liefert nur Installation, Verwendung und Lizenz. Standard ergänzt Abschnitte für Features, Beiträge und Autor. Detailliert ergänzt ein Badge, ein Inhaltsverzeichnis, Voraussetzungen, Konfiguration, API-Referenz und Tests, mit Platzhaltertext, den du ersetzen musst.",
    },
    {
      question: "Warum enthält die Badge-URL Apache--2.0?",
      answer:
        "Shields.io trennt Label, Nachricht und Farbe des Badges durch einfache Bindestriche, deshalb muss ein Bindestrich im Lizenznamen verdoppelt werden. Der Generator schreibt Apache-2.0 als Apache--2.0, GPL-3.0 als GPL--3.0 und BSD-3-Clause als BSD--3--Clause, und das Badge zeigt den Namen mit einfachen Bindestrichen.",
    },
    {
      question: "Erstellt der README-Generator auch die LICENSE-Datei?",
      answer:
        "Nein. Er erwähnt die Lizenz nur in der README. Nutze den Lizenz-Generator, um die LICENSE-Datei selbst zu erstellen.",
    },
  ],
};
