import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Worthäufigkeitszähler",
  features: [
    "Zählt schon beim Tippen, wie oft jedes Wort vorkommt",
    "Rangliste mit Anzahl, Prozentanteil und Balken",
    "Optionaler Filter für 119 häufige englische Stoppwörter",
    "Standardmäßig ohne Beachtung der Groß-/Kleinschreibung, optional mit",
    "Filter für die minimale Wortlänge",
    "Funktioniert mit Akzentbuchstaben und jeder Schrift",
    "Zeigt die Top 1 bis 500 Wörter",
  ],
  body: (
    <>
      <Section title="Worthäufigkeit zählen">
        <P>
          Füge Text in <strong>Texteingabe</strong> ein. Die Zählung aktualisiert sich schon beim Tippen. Zwei Boxen
          zeigen <strong>Wörter gesamt</strong> und <strong>Eindeutige Wörter</strong>, und die Liste{" "}
          <strong>Worthäufigkeit</strong> ordnet die Wörter vom häufigsten zum seltensten, jeweils mit seiner
          Anzahl, seinem Anteil an der Gesamtzahl und einem Balken, der relativ zum häufigsten Wort skaliert ist.
        </P>
        <P>Vier Einstellungen bestimmen das Ergebnis:</P>
        <List>
          <Item>
            <strong>Top-N-Wörter anzeigen</strong>: wie viele Zeilen aufgelistet werden, standardmäßig 25, bis zu 500.
            Die Summen darüber umfassen immer alle Wörter.
          </Item>
          <Item>
            <strong>Minimale Wortlänge</strong>: überspringt Wörter, die kürzer sind, standardmäßig 1.
          </Item>
          <Item>
            <strong>Häufige Wörter ignorieren (the, and, is, usw.)</strong>, standardmäßig aktiv: lässt
            119 häufige englische Stoppwörter weg.
          </Item>
          <Item>
            <strong>Groß-/Kleinschreibung beachten</strong>, standardmäßig aus: Wenn aus, werden <C>Cat</C> und <C>cat</C>{" "}
            zusammen gezählt und in Kleinbuchstaben aufgelistet. Wenn an, werden sie getrennt gezählt
            und so aufgelistet, wie sie geschrieben sind.
          </Item>
        </List>
      </Section>

      <Section title="Ein durchgerechnetes Beispiel">
        <Pre label="Text">{wordFrequencySample}</Pre>
        <P>Mit den Standardeinstellungen ergibt das 16 Wörter gesamt und 12 eindeutige Wörter:</P>
        <Table
          caption="Top-Wörter mit Standardeinstellungen"
          head={["Rang", "Wort", "Anzahl", "Anteil"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Daran sieht man einiges darüber, wie Wörter gezählt werden:</P>
        <List>
          <Item>
            <strong>Prozentangaben beziehen sich auf die gezählten Wörter.</strong> Stoppwörter werden zuerst entfernt,
            daher sind 2 von 16 genau 12.5%. Deaktiviere die Stoppwort-Option, und <C>the</C> rückt mit 5 von 26 Wörtern,
            19.2%, auf den ersten Platz.
          </Item>
          <Item>
            <strong>Bei Gleichstand bleibt die Reihenfolge des ersten Auftretens erhalten.</strong> <C>cat</C>, <C>hat</C>,{" "}
            <C>cats</C> und <C>42</C> kommen alle zweimal vor und werden in der Reihenfolge aufgelistet, in der sie zuerst
            auftauchen.
          </Item>
          <Item>
            <strong>Es gibt kein Stemming.</strong> <C>cat</C>, <C>cats</C> und <C>cat&apos;s</C>{" "}
            sind drei verschiedene Wörter, ebenso <C>hat</C> und <C>hats</C>.
          </Item>
          <Item>
            <strong>Zahlen zählen als Wörter</strong>, daher erscheint <C>42</C> in der Liste. Setze
            die Minimale Wortlänge auf 4, und es bleiben nur <C>cats</C> (2), <C>cat&apos;s</C>,{" "}
            <C>cat-lovers</C>, <C>rule</C> und <C>hats</C>: 6 Wörter, 5 eindeutige.
          </Item>
        </List>
      </Section>

      <Section title="Wie Wörter getrennt werden">
        <P>
          Wörter werden mit der Unicode-Wortsegmentierung gefunden, also nach denselben Regeln, mit denen Browser
          bei einem Doppelklick ein Wort markieren. Buchstaben und Ziffern in jeder Schrift gehören zu einem Wort, und der
          Rest ist ein Trennzeichen. Daraus folgt:
        </P>
        <List>
          <Item>
            Verkürzungen und Possessivformen bleiben ganz: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Komposita mit Bindestrich bleiben ganz: <C>Cat-lovers</C> ist ein Wort und wird als{" "}
            <C>cat-lovers</C> aufgelistet.
          </Item>
          <Item>
            Satzzeichen wie Kommas, Punkte, Doppelpunkte und doppelte Anführungszeichen hängen nie an einem Wort.
          </Item>
          <Item>
            <strong>Akzentbuchstaben und andere Schriften sind Teil des Worts.</strong>{" "}
            <C>Café naïve résumé café</C> ergibt <C>café</C> (2), <C>naïve</C> und <C>résumé</C>,
            und <C>Привет мир, привет</C> ergibt <C>привет</C> (2) und <C>мир</C>. Ein Akzent, der als
            separates kombinierendes Zeichen eingegeben wurde, zählt als dasselbe Wort wie der vorkomponierte Buchstabe.
          </Item>
        </List>
      </Section>

      <Section title="Stoppwörter und Groß-/Kleinschreibung">
        <P>
          Stoppwörter sind kurze, häufige Wörter wie Artikel, Pronomen, Präpositionen und
          Hilfsverben (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>,{" "}
          <C>would</C>). Wenn du sie herausfilterst, steigen die thematischen Wörter eines Texts nach oben, und
          das willst du meist bei Keyword-Checks und Inhaltsanalysen. Die Liste ist nur
          englisch.
        </P>
        <P>
          Stoppwörter werden ohne Rücksicht auf Groß-/Kleinschreibung erkannt, selbst wenn <strong>Groß-/Kleinschreibung beachten</strong>{" "}
          an ist, sodass ein großgeschriebenes <C>The</C> am Satzanfang genauso gefiltert wird wie{" "}
          <C>the</C>. Im Beispiel oben zählt der Modus mit Beachtung der Groß-/Kleinschreibung weiterhin 16 Wörter, 12 eindeutige;
          der einzige Unterschied ist, dass <C>Cat-lovers</C> seinen Großbuchstaben behält. Schalte die Beachtung der
          Groß-/Kleinschreibung ein, wenn du Namen oder Akronyme von gewöhnlichen Wörtern unterscheiden musst.
        </P>
      </Section>

      <Section title="Wofür du es nutzen kannst">
        <List>
          <Item>Überstrapazierte Wörter in einem Entwurf, einer README oder in Release Notes aufspüren.</Item>
          <Item>Prüfen, welche Begriffe eine Landingpage oder ein Artikel tatsächlich betont.</Item>
          <Item>
            Die häufigsten Werte in einer eingefügten Spalte finden, etwa Statuscodes, Tags oder
            Event-Namen.
          </Item>
        </List>
        <P>
          Alles läuft beim Tippen in deinem Browser; der Text wird nirgendwohin gesendet und nicht gespeichert.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="de">Textanalyse</ToolLink> für die Anzahl von Zeichen, Wörtern, Sätzen
            und Zeilen.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="de">Doppelte Zeilen entfernen</ToolLink>, um die
            unterschiedlichen Werte einer Liste zu erhalten.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="de">Zeilen sortieren</ToolLink>, von A bis Z oder von Z bis A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="de">Schreibweise von Text umwandeln</ToolLink> vor dem Zählen, wenn du
            bei einheitlich geschriebenem Text mit Beachtung der Groß-/Kleinschreibung zählen willst.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie zähle ich, wie oft jedes Wort vorkommt?",
      answer:
        "Füge den Text in die Eingabe ein. Das Tool listet jedes Wort mit seiner Anzahl und seinem Prozentanteil an der Gesamtzahl auf, das häufigste zuerst, und aktualisiert sich schon beim Tippen.",
    },
    {
      question: "Was sind Stoppwörter?",
      answer:
        "Stoppwörter sind sehr häufige Wörter wie the, and, is und of. Wenn Häufige Wörter ignorieren aktiv ist, werden 119 englische Stoppwörter bei Anzahl und Prozentanteilen weggelassen, damit die aussagekräftigen Wörter hervortreten.",
    },
    {
      question: "Werden cat und cats als dasselbe Wort gezählt?",
      answer:
        "Nein. Das Tool führt kein Stemming durch, daher werden Singular- und Pluralformen, Possessivformen wie cat's und andere Varianten getrennt gezählt.",
    },
    {
      question: "Funktioniert der Wortzähler mit Akzentbuchstaben?",
      answer:
        "Ja. Wörter werden mit der Unicode-Wortsegmentierung gefunden, daher werden café, naïve und Wörter in kyrillischer, griechischer oder anderer Schrift ganz gezählt. Die Stoppwortliste ist nur englisch.",
    },
  ],
};
