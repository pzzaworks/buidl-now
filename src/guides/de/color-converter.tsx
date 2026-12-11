import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Farbkonverter: HEX, RGB, HSL und HSV",
  features: [
    "HEX, RGB, HSL oder einen CSS-Farbnamen in alle vier Formate umwandeln",
    "3-, 4-, 6- und 8-stelliges HEX, rgba() und hsla() mit Transparenz",
    "CSS-Syntax mit Kommas oder Leerzeichen, Dezimalwerte",
    "HSV-Ausgabe für Design-Tools",
    "Live-Farbvorschau",
    "Jedes Format mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine Farbe zwischen Formaten umwandeln">
        <P>
          Tippe oder füge eine Farbe in <strong>Farbeingabe</strong> ein und klicke auf{" "}
          <strong>Konvertieren</strong>. Das Tool zeigt eine <strong>Farbvorschau</strong> und
          dieselbe Farbe als <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong> und{" "}
          <strong>HSV</strong>, jeweils mit eigenem Kopier-Button. <strong>Zurücksetzen</strong>{" "}
          leert das Feld und die Ergebnisse.
        </P>
        <P>Die Eingabe kann jede dieser CSS-Farbformen sein:</P>
        <List>
          <Item>
            <strong>HEX</strong> mit 3, 4, 6 oder 8 Ziffern, mit oder ohne <C>#</C>, in Groß-
            oder Kleinschreibung. Die Kurzformen wiederholen jede Ziffer, sodass <C>#F53</C>{" "}
            gleich <C>#FF5533</C> ist, und die vierte bzw. die letzten zwei Ziffern sind der
            Alphakanal.
          </Item>
          <Item>
            <strong>RGB</strong> als <C>rgb()</C> oder <C>rgba()</C>, mit Kanälen von 0 bis 255
            oder als Prozentwerte. Sowohl die Komma-Syntax <C>rgb(255, 87, 51)</C> als auch die
            moderne Leerzeichen-Syntax <C>rgb(255 87 51 / 50%)</C> funktionieren, die
            Schreibweise wird ignoriert, und Dezimalwerte wie <C>rgb(127.5, 0, 0)</C> sind
            erlaubt.
          </Item>
          <Item>
            <strong>HSL</strong> als <C>hsl()</C> oder <C>hsla()</C>, mit einem Farbton in Grad
            (oder mit der Einheit <C>deg</C>, <C>rad</C>, <C>grad</C> oder <C>turn</C>) und
            Sättigung und Helligkeit von 0 bis 100. Die Prozentzeichen sind optional, und
            Dezimalwerte sind erlaubt.
          </Item>
          <Item>
            <strong>Farbnamen</strong>: die 148 benannten Farben von CSS, etwa <C>red</C>,{" "}
            <C>tomato</C> oder <C>RebeccaPurple</C>, dazu <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Eingabe #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Die Funktionen <C>rgb()</C> und <C>hsl()</C> werden überall im Text gefunden, du kannst
          also eine ganze CSS-Deklaration einfügen: <C>color: rgb(1, 2, 3);</C> wird zu{" "}
          <C>#010203</C>. Die HEX-Ausgabe ist immer großgeschrieben mit führendem <C>#</C>, und{" "}
          <C>red</C> ergibt <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL und HSV erklärt">
        <P>
          Alle vier Formate beschreiben dieselben sRGB-Farben, den Farbraum, den das Web
          standardmäßig verwendet. Sie unterscheiden sich darin, wie sie eine Farbe in Zahlen
          zerlegen:
        </P>
        <Table
          caption="Farbformate und was ihre Zahlen bedeuten"
          head={["Format", "Beispiel", "Zahlen", "Typische Verwendung"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Rot, Grün, Blau als je zwei Hex-Ziffern (00 bis FF)", "CSS, Design-Übergabe, Brand Guides"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Rot, Grün, Blau von 0 bis 255", "CSS, Canvas, Bildbibliotheken"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Farbtonwinkel, Sättigung, Helligkeit", "CSS-Themes, hellere oder dunklere Varianten"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Farbtonwinkel, Sättigung, Hellwert (Value)", "Farbwähler in Design- und Mal-Apps"],
          ]}
        />
        <P>
          HEX und RGB sind dieselben Zahlen in verschiedenen Basen: <C>62</C> hex ist 98,{" "}
          <C>7E</C> ist 126 und <C>EA</C> ist 234. HSL und HSV teilen sich den Farbton, einen
          Winkel auf dem Farbkreis, bei dem 0 Rot, 120 Grün und 240 Blau ist, messen die anderen
          beiden Achsen aber unterschiedlich. Bei HSL ist 50 % Helligkeit die reine Farbe und
          100 % Weiß. Bei HSV ist 100 % Hellwert die hellste Version des Farbtons, und Weiß
          braucht 0 % Sättigung. Deshalb hat <C>#627EEA</C> in HSL 76 % Sättigung, in HSV aber
          58 %.
        </P>
        <P>
          CSS unterstützt HEX, <C>rgb()</C> und <C>hsl()</C> direkt; HSV ist keine CSS-Funktion,
          nutze es also nur in Tools, die danach fragen. Die Formate sind im{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext> definiert.
        </P>
      </Section>

      <Section title="Rundung und Hin-und-zurück-Umwandlungen">
        <P>
          RGB, HSL und HSV werden als ganze Zahlen angezeigt, so wie sie in CSS üblicherweise
          geschrieben werden, daher ergibt <C>rgb(127.5, 0, 0)</C> den Wert{" "}
          <C>rgb(128, 0, 0)</C> und <C>#800000</C>. Die Rundung ist gering, aber nicht
          verlustfrei. <C>#FF5733</C> wird zu <C>hsl(11, 100%, 60%)</C>, und die Rückumwandlung
          von <C>hsl(11, 100%, 60%)</C> ergibt <C>#FF5833</C>, eine Stufe daneben im Grünkanal.
          Wenn du eine exakte Markenfarbe brauchst, behalte den HEX- oder RGB-Wert als
          maßgebliche Quelle und behandle HSL als abgeleiteten Wert.
        </P>
        <P>
          Gibst du HSL ein, behält das HSL-Feld deine Zahlen, Dezimalstellen eingeschlossen, und
          HEX, RGB und HSV werden daraus berechnet: <C>hsl(9.5, 100%, 60%)</C> ergibt{" "}
          <C>#FF5333</C>. Der Farbton ist ein Winkel und läuft daher um den Farbkreis herum:{" "}
          <C>hsl(360, 100%, 50%)</C> wird als <C>hsl(0, 100%, 50%)</C> angezeigt und ergibt{" "}
          <C>#FF0000</C>, und <C>hsl(0.5turn 100% 50%)</C> ist <C>hsl(180, 100%, 50%)</C>.
          Grautöne haben keinen Farbton, daher meldet <C>#808080</C> Farbton 0 und Sättigung 0 %.
        </P>
      </Section>

      <Section title="Transparenz">
        <P>
          Hat eine Farbe einen Alphakanal unter 1, behält ihn jede CSS-Ausgabe: HEX bekommt zwei
          zusätzliche Ziffern, RGB wird zu <C>rgba()</C> und HSL zu <C>hsla()</C>. HSV hat kein
          Alpha und zeigt daher die deckende Farbe. Die Vorschau wird mit der Transparenz
          gezeichnet.
        </P>
        <Pre label="Eingabe rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> und <C>rgba(255, 87, 51, 0.5)</C> ergeben dasselbe. Alpha wird als
          Zahl von 0 bis 1 oder als Prozentwert geschrieben, und <C>transparent</C> wird zu{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Eingaben, die der Konverter ablehnt">
        <P>
          Eingaben, die er nicht lesen kann, zeigen{" "}
          <strong>
            Ungültige Farbe. Verwende HEX (#RGB, #RRGGBB, optional mit Alpha), rgb(), rgba(),
            hsl(), hsla() oder einen CSS-Farbnamen.
          </strong>{" "}
          Ein leeres Feld zeigt <strong>Bitte gib einen Farbwert ein</strong>. Werte außerhalb
          ihres Bereichs werden gemeldet statt begrenzt, damit ein Tippfehler die Farbe nicht
          unbemerkt verändert:
        </P>
        <Table
          caption="Abgelehnte Farbeingaben"
          head={["Eingabe", "Warum sie fehlschlägt"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Kanal über 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alpha über 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Sättigung über 100 %"],
            [<C key="i">#12345</C>, "Fünf Hex-Ziffern"],
            [<C key="i">rgb(1, 2)</C>, "Fehlender Kanal"],
          ]}
        />
        <P>
          HSV lässt sich aus den Ergebnissen ablesen, aber nicht als Eingabe tippen, weil es
          keine CSS-Farbfunktion ist.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Umwandlung ist einfache Arithmetik in JavaScript in deinem Browser. Das Tool stellt
          mit deiner Eingabe keine Netzwerkanfrage und speichert sie nicht.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Nimm eine Farbe direkt aus einem Screenshot oder Logo mit dem{" "}
            <ToolLink id="image-color-picker" locale="de">Bild-Farbwähler</ToolLink>.
          </Item>
          <Item>
            Stell mit dem{" "}
            <ToolLink id="color-palette-generator" locale="de">Farbpaletten-Generator</ToolLink>{" "}
            einen Satz passender Farben zusammen oder blende zwei davon im{" "}
            <ToolLink id="gradient-generator" locale="de">CSS-Verlaufsgenerator</ToolLink>{" "}
            ineinander.
          </Item>
          <Item>
            Wandle einen einzelnen Kanal wie <C>EA</C> mit dem{" "}
            <ToolLink id="number-base" locale="de">Zahlensystem-Konverter</ToolLink> zwischen Hex
            und Dezimal um.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich HEX in RGB um?",
      answer:
        "Füge den HEX-Code mit oder ohne # ein und klicke auf Konvertieren. Jedes Paar von Hex-Ziffern ist ein Kanal von 0 bis 255, sodass #FF5733 zu rgb(255, 87, 51) wird. Die Kurzform #F53 wird als #FF5533 gelesen.",
    },
    {
      question: "Was ist der Unterschied zwischen HSL und HSV?",
      answer:
        "Beide nutzen denselben Farbtonwinkel. HSL misst die Helligkeit (Lightness), wobei 50 % die reine Farbe und 100 % Weiß ist. HSV misst den Hellwert (Value), wobei 100 % die hellste Form des Farbtons ist. Dieselbe Farbe hat daher unterschiedliche Sättigungswerte: #627EEA ist hsl(228, 76%, 65%) und hsv(228, 58%, 92%).",
    },
    {
      question: "Warum ergibt die Rückumwandlung von HSL in HEX eine leicht andere Farbe?",
      answer:
        "HSL wird auf ganze Zahlen gerundet, dabei geht etwas Genauigkeit verloren. #FF5733 wird zu hsl(11, 100%, 60%), und dieser HSL-Wert ergibt zurückgewandelt #FF5833. Behalte HEX oder RGB als exakten Wert.",
    },
    {
      question: "Unterstützt der Farbkonverter Alpha, 3-stelliges HEX und Farbnamen?",
      answer:
        "Ja. Er liest 3-, 4-, 6- und 8-stelliges HEX, rgb(), rgba(), hsl() und hsla() in Komma- oder Leerzeichen-Syntax mit Dezimalwerten sowie die 148 CSS-Farbnamen. Eine Farbe mit Alpha wird als 8-stelliges HEX, rgba() und hsla() angezeigt, sodass #FF573380 zu rgba(255, 87, 51, 0.5) wird.",
    },
  ],
};
