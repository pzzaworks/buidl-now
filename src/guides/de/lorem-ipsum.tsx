import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem-Ipsum-Generator: Platzhaltertext als Absätze, Sätze oder Wörter",
  features: [
    "Platzhaltertext als Absätze, Sätze oder Wörter generieren",
    "Wähle, wie viele generiert werden, von 1 bis 100",
    "Optional der klassische Anfang: Lorem ipsum dolor sit amet",
    "Den generierten Text mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Platzhaltertext generieren">
        <P>
          Lege eine <strong>Anzahl</strong> fest, wähle einen <strong>Typ</strong> (
          <strong>Absätze</strong>, <strong>Sätze</strong> oder <strong>Wörter</strong>) und
          drücke <strong>Lorem Ipsum generieren</strong>. Das Ergebnis erscheint unter{" "}
          <strong>Generierter Text</strong> mit einem Kopier-Button. Beim Öffnen der Seite sind 3
          Absätze ausgewählt und die Option{" "}
          <strong>Mit &quot;Lorem ipsum dolor sit amet&quot; beginnen</strong> ist angehakt, ein
          Klick liefert also drei Absätze, die auf die bekannte Weise beginnen.
        </P>
        <P>
          Jeder Klick erzeugt neuen Text. Die Wörter werden zufällig aus dem Wortschatz der
          klassischen Passage gewählt (62 lateinische Wörter wie <C>dolor</C>, <C>tempor</C> und{" "}
          <C>exercitation</C>), daher sieht die Ausgabe wie Lorem Ipsum aus, wiederholt die
          Originalpassage aber nicht Wort für Wort.
        </P>
      </Section>

      <Section title="Absätze, Sätze und Wörter">
        <Table
          caption="Was jeder Typ erzeugt"
          head={["Typ", "Anzahl bedeutet", "Form der Ausgabe"]}
          rows={[
            [
              "Absätze",
              "Anzahl der Absätze",
              "Je 3 bis 6 Sätze, Absätze durch eine Leerzeile getrennt",
            ],
            [
              "Sätze",
              "Anzahl der Sätze",
              "Je 5 bis 14 Wörter, erstes Wort großgeschrieben, Punkt am Ende, durch ein Leerzeichen verbunden",
            ],
            [
              "Wörter",
              "Anzahl der Wörter",
              "Wörter durch Leerzeichen getrennt, das erste großgeschrieben und ein Punkt am Ende",
            ],
          ]}
        />
        <P>
          Zufällige Sätze enthalten keine Kommas, und dasselbe Wort kann zweimal hintereinander
          vorkommen. Zum Prüfen eines Layouts ist das in Ordnung, aber aus der Nähe sieht der Text
          deshalb nicht wie echte Prosa aus.
        </P>
      </Section>

      <Section title="Der klassische Anfang">
        <P>
          Ist <strong>Mit &quot;Lorem ipsum dolor sit amet&quot; beginnen</strong> angehakt,
          beginnt die Ausgabe mit dem bekannten ersten Satz. Wie viel davon du bekommst, hängt vom
          Typ ab:
        </P>
        <List>
          <Item>
            <strong>Sätze</strong>: Der erste Satz ist immer{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> und der Rest ist
            zufällig. Eine Anzahl von 1 liefert genau diesen Satz.
          </Item>
          <Item>
            <strong>Absätze</strong>: Der erste Absatz beginnt mit demselben Satz, gefolgt von drei
            zufälligen Sätzen. Spätere Absätze sind vollständig zufällig.
          </Item>
          <Item>
            <strong>Wörter</strong>: Die ersten fünf Wörter stammen aus dem Anfang und werden auf
            die Anzahl gekürzt, 3 Wörter ergeben also <C>Lorem ipsum dolor.</C> und 5 Wörter{" "}
            <C>Lorem ipsum dolor sit amet.</C> Ab 6 Wörtern folgen zufällige Wörter auf das Komma
            des Originalsatzes:
          </Item>
        </List>
        <Pre label="Wörter, Anzahl 7 (die letzten beiden Wörter sind zufällig)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Entferne den Haken, um Text zu erhalten, der schon ab dem ersten Wort zufällig ist. Das
          ist praktisch, wenn mehrere Platzhalter auf einer Seite nicht alle gleich beginnen
          sollen.
        </P>
      </Section>

      <Section title="Grenzen der Anzahl">
        <P>
          Die Anzahl muss eine ganze Zahl von 1 bis 100 sein. Ein leeres Feld, <C>0</C>, eine
          negative Zahl, ein Bruch wie <C>2.5</C> oder eine von Hand eingegebene Zahl über 100
          zeigt <strong>Gib eine ganze Zahl von 1 bis 100 ein.</strong> unter dem Feld an, und es
          wird kein Text generiert. Für mehr als 100 Absätze generierst du zweimal und fügst die
          Ergebnisse zusammen.
        </P>
      </Section>

      <Section title="Woher Lorem Ipsum stammt">
        <P>
          Lorem Ipsum ist verfremdetes Latein aus Ciceros <em>De finibus bonorum et
          malorum</em> (45 v. Chr.). Als Fülltext verbreitete es sich in den 1960er-Jahren über
          Letraset-Abreibebögen und danach über Desktop-Publishing-Software, und es ist bis heute
          der Standardplatzhalter in vielen Designtools. Weil es nicht lesbar ist, beurteilen
          Betrachter die Typografie und das Layout statt des Inhalts. Die Geschichte und die
          Originalpassage findest du unter{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum auf Wikipedia</Ext>.
        </P>
        <P>
          Platzhaltertext hat Grenzen. Echte Texte sind meist länger oder kürzer, verwenden in
          manchen Sprachen längere Wörter und enthalten Überschriften, Listen und Links. Ersetze
          vor dem Launch jeden Platzhalter: Lorem Ipsum auf einer Live-Seite ist ein häufiger
          Fehler, und Screenreader lesen es als Unsinn vor.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Prüfe Länge, Wortanzahl und Lesezeit deines Platzhalters oder echten Texts mit der{" "}
            <ToolLink id="text-analyzer" locale="de">
              Textanalyse
            </ToolLink>
            .
          </Item>
          <Item>
            Kürze Text mit dem{" "}
            <ToolLink id="string-truncator" locale="de">
              Zeichenketten-Kürzer
            </ToolLink>{" "}
            auf eine feste Anzahl Zeichen.
          </Item>
          <Item>
            Für zufällige Bezeichner oder Teststrings statt Prosa nutze den{" "}
            <ToolLink id="random-string-generator" locale="de">
              Zufallszeichenketten-Generator
            </ToolLink>
            .
          </Item>
          <Item>
            Setze den Text in einen Markdown-Entwurf ein und prüfe das Ergebnis mit der{" "}
            <ToolLink id="markdown-preview" locale="de">
              Markdown-Vorschau
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der Text wird in deinem Browser mit <C>Math.random()</C> aus JavaScript generiert.
          Nichts wird an einen Server gesendet oder gespeichert. <C>Math.random()</C> reicht für
          Fülltext, aber nicht für Geheimes wie Passwörter oder Schlüssel.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie generiere ich Lorem-Ipsum-Text?",
      answer:
        "Gib eine Anzahl ein, wähle Absätze, Sätze oder Wörter und drücke Lorem Ipsum generieren. Der Text erscheint unter Generierter Text mit einem Kopier-Button. Drücke den Button erneut für eine neue zufällige Version.",
    },
    {
      question: "Wie lang ist ein generierter Absatz?",
      answer:
        "Jeder zufällige Absatz hat 3 bis 6 Sätze, und jeder Satz hat 5 bis 14 Wörter. Der erste Absatz mit dem klassischen Anfang hat 4 Sätze: Lorem ipsum dolor sit amet, consectetur adipiscing elit. gefolgt von drei zufälligen.",
    },
    {
      question: "Kann ich Text bekommen, der nicht mit Lorem ipsum beginnt?",
      answer:
        "Ja. Entferne vor dem Generieren den Haken bei Mit \"Lorem ipsum dolor sit amet\" beginnen, dann ist die Ausgabe ab dem ersten Wort zufällig.",
    },
    {
      question: "Was bedeutet Lorem Ipsum?",
      answer:
        "Es ist verfremdetes Latein aus Ciceros De finibus bonorum et malorum, geschrieben 45 v. Chr. Die meisten Wörter sind lateinisch, manche abgeschnitten, und der generierte Text hat keine Bedeutung. Genau darum geht es: Leser konzentrieren sich auf das Layout statt auf den Inhalt.",
    },
  ],
};
