import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Listen vergleichen: Unterschiede zwischen zwei Listen finden",
  features: [
    "Elemente nur in Liste 1, nur in Liste 2 und in beiden Listen",
    "Ein Element pro Zeile, umgebende Leerzeichen werden entfernt und leere Zeilen ignoriert",
    "Duplikate erscheinen in jedem Ergebnis nur einmal",
    "Anzahl der Elemente für jedes Ergebnis",
    "Jedes Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Zwei Listen vergleichen">
        <P>
          Füge eine Liste in <strong>Liste 1</strong> und eine andere in <strong>Liste 2</strong>{" "}
          ein, ein Element pro Zeile, und drücke <strong>Listen vergleichen</strong>. Du erhältst
          drei Ergebnisse, jeweils mit der Anzahl der Elemente und einem Kopier-Button:{" "}
          <strong>Nur in Liste 1</strong>, <strong>Nur in Liste 2</strong> und{" "}
          <strong>In beiden Listen</strong>.
        </P>
        <P>Die Regeln sind einfach und exakt:</P>
        <List>
          <Item>
            Jede Zeile ist ein Element. Leerzeichen und Tabs am Anfang und Ende einer Zeile
            werden entfernt.
          </Item>
          <Item>Leere Zeilen werden ignoriert.</Item>
          <Item>
            Der Abgleich ist exakt und beachtet Groß-/Kleinschreibung: <C>Bob@example.com</C> und{" "}
            <C>bob@example.com</C> sind verschiedene Elemente.
          </Item>
          <Item>
            Duplikate werden aus den Ergebnissen entfernt. Jedes Ergebnis führt ein Element einmal
            auf, in der Reihenfolge, in der es zuerst in seiner Liste vorkommt (In beiden Listen
            folgt der Reihenfolge von Liste 1).
          </Item>
        </List>
        <P>
          Der Vergleich läuft in deinem Browser; das Tool sendet und speichert deine Listen
          nicht.
        </P>
      </Section>

      <Section title="Zwei Listen in 3 Schritten vergleichen">
        <List ordered>
          <Item>Füge die erste Liste in Liste 1 ein, ein Element pro Zeile.</Item>
          <Item>Füge die zweite Liste in Liste 2 ein.</Item>
          <Item>
            Drücke <strong>Listen vergleichen</strong> und kopiere dann das gewünschte Ergebnis
            mit dem Kopier-Symbol neben seiner Überschrift. <strong>Zurücksetzen</strong> leert
            beide Listen.
          </Item>
        </List>
      </Section>

      <Section title="Nur in Liste 1, nur in Liste 2, in beiden">
        <P>
          Die drei Ergebnisse sind einfache Mengenoperationen. Ist A Liste 1 und B Liste 2, dann
          ist <strong>Nur in Liste 1</strong> die Differenz A minus B,{" "}
          <strong>Nur in Liste 2</strong> ist B minus A, und <strong>In beiden Listen</strong> ist
          die Schnittmenge von A und B. Die beiden „Nur“-Ergebnisse zusammen bilden die
          symmetrische Differenz: alle Elemente, die in genau einer der Listen stehen.
        </P>
        <Pre label="Beispiel">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          In einem Venn-Diagramm liegt <C>apple</C> nur im linken Kreis, <C>grape</C> nur im
          rechten, und <C>banana</C> und <C>orange</C> liegen in der Überschneidung.
        </P>
      </Section>

      <Section title="Typische Anwendungen">
        <P>
          Typische Aufgaben: herausfinden, welche Newsletter-Abonnenten in einem CRM-Export
          fehlen, welche SKUs im Lagerbericht stehen, aber nicht im Shop, oder welche
          Benutzernamen zwischen zwei Exporten einer Gruppe beigetreten sind oder sie verlassen
          haben. Hier eine E-Mail-Liste mit dem üblichen Durcheinander, einem verirrten
          Leerzeichen, einer Wiederholung und unterschiedlicher Groß-/Kleinschreibung:
        </P>
        <Pre label="E-Mail-Listen">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          Das eingerückte Duplikat von <C>alice@example.com</C> wird getrimmt und nur einmal
          aufgeführt, aber <C>Bob@example.com</C> und <C>bob@example.com</C> stimmen nicht
          überein, weil sich die Groß-/Kleinschreibung unterscheidet. Wie du das behebst, steht in
          den Tipps weiter unten.
        </P>
        <SubSection title="Spalten aus Excel oder Google Sheets vergleichen">
          <P>
            Markiere eine Spalte in deiner Tabelle, kopiere sie und füge sie in Liste 1 ein; mach
            dasselbe mit der anderen Spalte für Liste 2. Jede Zelle landet in einer eigenen Zeile,
            und Windows-Zeilenenden werden korrekt behandelt, weil jede Zeile getrimmt wird.
            Kopiere immer nur eine Spalte: Wenn du mehrere Spalten kopierst, wird jede Zeile mit
            Tabs zwischen den Zellen als eine Zeile eingefügt, und die ganze Zeile wird zu einem
            einzigen Element.
          </P>
        </SubSection>
        <SubSection title="Listen von Wallet-Adressen vergleichen">
          <P>
            Eine Allowlist mit Token-Inhabern oder Airdrop-Empfängern zu vergleichen funktioniert
            genauso, mit einem Haken. Ethereum-Adressen werden oft im gemischt geschriebenen{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55-Prüfsummenformat</Ext>{" "}
            angegeben, während viele Exporte Kleinbuchstaben verwenden.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> und seine kleingeschriebene Form sind
            dieselbe Adresse, aber unterschiedlicher Text, daher stimmen sie nicht überein.
            Wandle beide Listen vorher mit dem{" "}
            <ToolLink id="case-converter" locale="de">
              Schreibweisen-Konverter
            </ToolLink>{" "}
            in Kleinbuchstaben um. Um die Prüfsummenform einer einzelnen Adresse zu prüfen oder zu
            erzeugen, nutze das Tool{" "}
            <ToolLink id="address-checksum" locale="de">
              Adress-Prüfsumme
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Tipps für saubere Ergebnisse">
        <Table
          caption="Häufige Probleme und Lösungen"
          head={["Problem", "Lösung"]}
          rows={[
            [
              "Dasselbe Element in unterschiedlicher Groß-/Kleinschreibung",
              <>
                Vorher die{" "}
                <ToolLink id="case-converter" locale="de">
                  Groß-/Kleinschreibung
                </ToolLink>{" "}
                beider Listen vereinheitlichen
              </>,
            ],
            [
              "Kommagetrennte Liste in einer Zeile",
              "Ersetze vorher in deinem Editor jedes Komma durch einen Zeilenumbruch; eine ganze Zeile zählt als ein Element",
            ],
            [
              "Ergebnisse werden in alphabetischer Reihenfolge gebraucht",
              <>
                Füge das Ergebnis in den{" "}
                <ToolLink id="line-sorter" locale="de">
                  Zeilen-Sortierer
                </ToolLink>{" "}
                ein
              </>,
            ],
            [
              "Duplikate innerhalb einer Liste",
              <>
                Die Ergebnisse sind bereits dedupliziert; um eine einzelne Liste zu bereinigen,
                nutze{" "}
                <ToolLink id="remove-duplicates" locale="de">
                  Duplikate entfernen
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Nur Leerzeichen an den Enden einer Zeile werden entfernt. Leerzeichen innerhalb eines
          Elements zählen weiterhin, daher stimmt <C>New  York</C> mit zwei Leerzeichen nicht mit{" "}
          <C>New York</C> überein.
        </P>
      </Section>

      <Section title="Listenvergleich oder Textvergleich">
        <P>
          Der Listenvergleich ignoriert Reihenfolge und Position: Er fragt nur, ob ein Element in
          der anderen Liste vorkommt. Genau das willst du bei Mengen wie E-Mails, IDs oder
          Adressen. Wenn die Reihenfolge wichtig ist, etwa bei zwei Versionen eines Dokuments,
          eines Vertrags oder einer Konfigurationsdatei, nutze das{" "}
          <ToolLink id="text-comparer" locale="de">
            Tool zum Vergleichen von Texten, bei denen die Reihenfolge zählt
          </ToolLink>
          , das hinzugefügte und entfernte Wörter oder Zeichen direkt an Ort und Stelle
          hervorhebt.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie vergleiche ich zwei Listen und finde die Unterschiede?",
      answer:
        "Füge jede Liste in ihr Feld ein, ein Element pro Zeile, und drücke Listen vergleichen. Nur in Liste 1 und Nur in Liste 2 zeigen die Elemente, die in der jeweils anderen Liste fehlen, jeweils mit Anzahl und Kopier-Button.",
    },
    {
      question: "Wie finde ich Elemente, die in beiden Listen stehen?",
      answer:
        "Nachdem du Listen vergleichen gedrückt hast, zeigt das Ergebnis In beiden Listen jedes Element, das in beiden Listen vorkommt, jeweils einmal und in der Reihenfolge von Liste 1. Das ist die Schnittmenge der beiden Listen.",
    },
    {
      question: "Beachtet der Vergleich die Groß-/Kleinschreibung?",
      answer:
        "Ja. Elemente müssen exakt übereinstimmen, daher sind Apple und apple verschieden. Wandle beide Listen vorher mit dem Schreibweisen-Konverter in dieselbe Schreibweise um, wenn die Groß-/Kleinschreibung keine Rolle spielen soll.",
    },
    {
      question: "Kann ich kommagetrennte Listen vergleichen?",
      answer:
        "Nicht direkt: Jede Zeile ist ein Element, daher wird eine kommagetrennte Zeile als einzelnes Element behandelt. Ersetze die Kommas vorher durch Zeilenumbrüche, zum Beispiel mit Suchen und Ersetzen in deinem Editor.",
    },
    {
      question: "Wie vergleiche ich zwei Excel-Spalten online?",
      answer:
        "Kopiere eine Spalte aus Excel oder Google Sheets und füge sie in Liste 1 ein, füge dann die andere Spalte in Liste 2 ein und drücke Listen vergleichen. Jede Zelle wird zu einer Zeile; kopiere immer nur eine Spalte, weil eine Zeile mit mehreren Spalten als einzelnes Element behandelt wird.",
    },
    {
      question: "Werden Duplikate entfernt?",
      answer:
        "Ja, in den Ergebnissen. Kommt ein Element mehrmals in einer Liste vor, wird es im passenden Ergebnis einmal aufgeführt. Deine Eingabe wird nicht verändert.",
    },
  ],
};
