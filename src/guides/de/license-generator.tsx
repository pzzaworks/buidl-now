import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generator für Open-Source-Lizenzen",
  features: [
    "Acht Lizenzen: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense und MPL 2.0",
    "Übersicht über Berechtigungen, Bedingungen und Einschränkungen jeder Lizenz",
    "Vollständige, wortgetreue Lizenztexte von gnu.org, mozilla.org, apache.org und aus den Vorlagen von GitHub",
    "Jahr und Urheberrechtsinhaber werden dort eingesetzt, wo die jeweilige Lizenz sie erwartet",
    "Hinweis pro Datei für Apache 2.0, GPL 3.0 und MPL 2.0",
    "Den LICENSE-Text mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine LICENSE-Datei generieren">
        <P>
          Wähle unter <strong>Lizenz auswählen</strong> eine Lizenz, prüfe das{" "}
          <strong>Jahr</strong> (es steht anfangs auf dem aktuellen Jahr), gib den{" "}
          <strong>Autor / Urheberrechtsinhaber</strong> ein und drücke dann{" "}
          <strong>Lizenz generieren</strong>. Der Text erscheint unter{" "}
          <strong>Generierte LICENSE</strong> mit einem Kopier-Button. Speichere ihn als{" "}
          <C>LICENSE</C> (oder <C>LICENSE.md</C>, <C>LICENSE.txt</C>) im Wurzelverzeichnis deines
          Repositorys, wo GitHub und Paket-Registries danach suchen.
        </P>
        <Pre label="MIT License, erste Zeilen">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Jede Lizenz ist der vollständige Text, genau so, wie ihr Herausgeber ihn verbreitet,
          mit einem Zeilenumbruch am Ende, damit GitHub und Lizenzscanner sie erkennen. Beide
          Felder werden exakt so eingesetzt, wie du sie eingibst, ein Zeitraum wie{" "}
          <C>2019-2024</C> ergibt also <C>Copyright (c) 2019-2024 Example Labs</C>. Lässt du den
          Autor leer, steht im Text <C>[Author Name]</C>, und ein leeres Jahr wird durch das
          aktuelle Jahr ersetzt. Wenn du die Lizenz oder die Felder änderst, wird ein bereits
          generierter Text nicht aktualisiert; drücke erneut Lizenz generieren.{" "}
          <strong>Zurücksetzen</strong> stellt MIT, das aktuelle Jahr und einen leeren Autor
          wieder her.
        </P>
      </Section>

      <Section title="Die Lizenzen vergleichen">
        <P>
          Über den Feldern fasst das Tool die ausgewählte Lizenz in drei Listen zusammen:{" "}
          <strong>Berechtigungen</strong>, <strong>Bedingungen</strong> und{" "}
          <strong>Einschränkungen</strong>. Dieselben Daten nebeneinander:
        </P>
        <Table
          caption="Angebotene Lizenzen und ihre wichtigsten Bedingungen"
          head={["Lizenz", "SPDX-ID", "Art", "Bedingungen", "Patentgewährung"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permissiv", "Lizenz- und Urheberrechtshinweis beibehalten", "Nein"],
            ["ISC License", <C key="s">ISC</C>, "Permissiv", "Lizenz- und Urheberrechtshinweis beibehalten", "Nein"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permissiv", "Lizenz- und Urheberrechtshinweis beibehalten", "Nein"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permissiv", "Wie 2-Clause, dazu keine Werbung mit deinem Namen", "Nein"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permissiv", "Hinweise beibehalten, Änderungen kennzeichnen", "Ja"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Schwaches Copyleft (pro Datei)", "Geänderte Dateien unter MPL weitergeben", "Ja"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Starkes Copyleft", "Vollständigen Quellcode unter GPL weitergeben, Änderungen kennzeichnen", "Ja"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Widmung an die Public Domain", "Keine", "Nein"],
          ]}
        />
        <P>
          Jede Lizenz in der Liste schließt Gewährleistung und Haftung aus. Apache 2.0 und MPL 2.0
          führen außerdem die Markennutzung als Einschränkung auf: Die Lizenz deckt den Code ab,
          nicht deinen Projektnamen oder dein Logo. Die genauen Bedingungen findest du in den
          vollständigen Texten auf der{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> oder bei der{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, und{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> erklärt die
          Abwägungen in einfacher Sprache.
        </P>
      </Section>

      <Section title="Wohin Jahr und Autor kommen">
        <P>
          Die Texte stammen von den Herausgebern:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          und, für die kurzen Lizenzen, aus den Vorlagen, die GitHub auf{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> verwendet. Nur die
          Felder, die diese Vorlagen markieren, werden ausgefüllt; sonst wird nichts geändert.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause und BSD 3-Clause</strong> haben weit oben eine
            Copyright-Zeile, die Jahr und Autor erhält.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> ist der vollständige Text einschließlich des Anhangs „How
            to apply the Apache License to your work“. Der Anhang fordert dich auf, seine Felder{" "}
            <C>[yyyy]</C> und <C>[name of copyright owner]</C> zu ersetzen, daher erhalten sie
            Jahr und Autor, genau wie bei GitHub.
          </Item>
          <Item>
            <strong>GPL 3.0 und MPL 2.0</strong> müssen unverändert verbreitet werden, daher
            werden Jahr und Autor nicht in sie hineingeschrieben. Sie kommen in den Hinweis
            unterhalb des Lizenztexts.
          </Item>
          <Item>
            <strong>The Unlicense</strong> hat überhaupt keine Copyright-Zeile.
          </Item>
        </List>
        <P>
          Für Apache 2.0, GPL 3.0 und MPL 2.0 enthält ein zweites Feld,{" "}
          <strong>Hinweis für den Anfang jeder Quelldatei</strong>, den Hinweis, den die Lizenz
          selbst als Kommentar am Anfang jeder Quelldatei verlangt. Er ist aus dem eigenen Anhang
          der Lizenz kopiert (Exhibit A bei der MPL), mit deinem Jahr und Namen ausgefüllt. Bei
          GPL 3.0 ist die erste Zeile weiterhin der Platzhalter der Lizenz für einen einzeiligen
          Namen und eine Beschreibung deines Programms; ersetze ihn durch deinen eigenen.
        </P>
        <Pre label="GPL-3.0-Hinweis, erste Zeilen">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL-2.0-Hinweis">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          Exhibit A der MPL hat keine eigene Copyright-Zeile, erlaubt aber „additional accurate
          notices of copyright ownership“, und daher stammt die erste Zeile.
        </P>
      </Section>

      <Section title="Details, über die man leicht stolpert">
        <List>
          <Item>
            <strong>Die Copyright-Zeile unterscheidet sich je nach Lizenz.</strong> MIT und ISC
            schreiben <C>Copyright (c) 2024 Example Labs</C>; beide BSD-Varianten fügen ein Komma
            ein, <C>Copyright (c) 2024, Example Labs</C>; Apache schreibt{" "}
            <C>Copyright 2024 Example Labs</C> und der GPL-Hinweis{" "}
            <C>Copyright (C) 2024  Example Labs</C> mit zwei Leerzeichen. Behalte die Form bei,
            die die Lizenz verwendet.
          </Item>
          <Item>
            <strong>The Unlicense ignoriert Jahr und Autor.</strong> Sie widmet das Werk der
            Public Domain, daher gibt es keine Copyright-Zeile zum Ausfüllen. Manche
            Rechtsordnungen erkennen Widmungen an die Public Domain nicht an; wenn das wichtig ist,
            sind MIT oder{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> gängige
            Alternativen.
          </Item>
          <Item>
            <strong>Wer ist der Urheberrechtsinhaber?</strong> Trage die Person oder Organisation
            ein, der der Code gehört. Arbeit für einen Arbeitgeber gehört oft dem Arbeitgeber.
          </Item>
          <Item>
            <strong>Die Lizenz später zu wechseln</strong> erfordert die Zustimmung aller, die
            Urheberrechte am Code halten, und das wird mit jedem neuen Mitwirkenden schwieriger.
            Entscheide dich, bevor du Beiträge von außen annimmst.
          </Item>
        </List>
        <P>
          Diese Seite generiert Lizenztexte; sie ist keine Rechtsberatung. Bei kommerziellem
          Code oder Code, der einem Unternehmen gehört, sprich mit der Person, die sich bei dir um
          rechtliche Fragen kümmert.
        </P>
      </Section>

      <Section title="Die Lizenz im Projekt angeben">
        <P>
          Neben der LICENSE-Datei lesen Paketmanager und Scanner einen{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX-Identifier</Ext>.
          Verwende die IDs aus der Tabelle oben:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Kopfzeile einer Quelldatei (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Der Solidity-Compiler warnt, wenn eine Quelldatei keinen Kommentar{" "}
          <C>SPDX-License-Identifier</C> hat, daher tragen Smart-Contract-Repositorys ihn meist in
          der ersten Zeile jeder <C>.sol</C>-Datei. Erwähne die Lizenz auch in deiner README; der{" "}
          <ToolLink id="readme-generator" locale="de">
            README-Generator
          </ToolLink>{" "}
          fügt einen Abschnitt „License“ hinzu, und der{" "}
          <ToolLink id="gitignore-generator" locale="de">
            .gitignore-Generator
          </ToolLink>{" "}
          deckt die andere Datei ab, die die meisten neuen Repositorys brauchen.
        </P>
      </Section>

      <Section title="Läuft in deinem Browser">
        <P>
          Alle Lizenztexte sind in die Seite eingebettet und werden per JavaScript in deinem
          Browser ausgefüllt. Name und Jahr, die du eingibst, werden weder an einen Server
          gesendet noch gespeichert.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie füge ich meinem Projekt eine Lizenz hinzu?",
      answer:
        "Wähle eine Lizenz, gib das Jahr und den Urheberrechtsinhaber ein, drücke Lizenz generieren und speichere den Text als LICENSE im Wurzelverzeichnis deines Repositorys. Bei Apache 2.0, GPL 3.0 und MPL 2.0 kopierst du zusätzlich den generierten Hinweis als Kommentar an den Anfang jeder Quelldatei.",
    },
    {
      question: "Was ist der Unterschied zwischen MIT und Apache 2.0?",
      answer:
        "Beide sind permissiv. MIT ist kurz und verlangt nur, dass der Urheberrechts- und Lizenzhinweis erhalten bleibt. Apache 2.0 ergänzt eine ausdrückliche Patentgewährung durch die Mitwirkenden, verlangt, dass geänderte Dateien als geändert gekennzeichnet werden, und stellt klar, dass die Lizenz keine Markenrechte gewährt.",
    },
    {
      question: "Welche Lizenz verpflichtet andere, ihre Änderungen weiterzugeben?",
      answer:
        "GPL 3.0 verlangt von jedem, der die Software oder ein abgeleitetes Werk verbreitet, den vollständigen Quellcode unter GPL 3.0 freizugeben. MPL 2.0 ist schwächer: Nur geänderte Dateien, die unter MPL standen, müssen unter MPL bleiben. MIT, BSD, ISC, Apache 2.0 und die Unlicense verlangen keine Weitergabe von Änderungen.",
    },
    {
      question: "Warum enthält die Unlicense meinen Namen nicht?",
      answer:
        "Die Unlicense widmet das Werk der Public Domain, daher hat sie keine Copyright-Zeile. Das Tool ignoriert bei ihr die Felder für Jahr und Autor.",
    },
  ],
};
