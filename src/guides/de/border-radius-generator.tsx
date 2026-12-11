import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS-border-radius-Generator für abgerundete Ecken",
  features: [
    "Ein Schieberegler pro Ecke oder alle vier verknüpft",
    "Einheiten px, % und rem, die beim Wechsel umgerechnet werden",
    "12 Presets, von eckigen Ecken bis zu Blob- und Blattformen",
    "Kürzeste border-radius-Kurzschreibweise, mit einem bis vier Werten",
    "Einzelne Ecken-Eigenschaften und eine Tailwind-Klasse",
    "Live-Vorschau mit einstellbarer Farbe und Größe",
  ],
  body: (
    <>
      <Section title="Die Ecken eines Elements abrunden">
        <P>
          Wähle eine <strong>Einheit</strong> (px, % oder rem) und zieh die Schieberegler{" "}
          <strong>Oben links</strong>, <strong>Oben rechts</strong>, <strong>Unten links</strong>{" "}
          und <strong>Unten rechts</strong>. Solange <strong>Alle Ecken verknüpfen</strong>{" "}
          angehakt ist, setzt jeder bewegte Regler alle vier Ecken auf diesen Wert; nimm den
          Haken raus, um jede Ecke einzeln zu formen. Die Regler gehen bei px und % in ganzen
          Zahlen bis 100 und bei rem in Schritten von 0.125rem bis 10, sodass Werte wie{" "}
          <C>0.375rem</C> und <C>0.5rem</C> auf dem Regler liegen.
        </P>
        <P>
          Die <strong>Vorschau</strong> zeigt ein Quadrat in der <strong>Vorschaufarbe</strong>,
          je nach <strong>Vorschaugröße</strong> zwischen 50 und 250px breit. Das Ergebnis gibt
          es in drei Formen. Mit dem Startwert von 12px an jeder Ecke:
        </P>
        <Pre label="CSS-Code / Individuelle Eckeneigenschaften / Tailwind-Klasse">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Wie die Kurzschreibweise aufgebaut ist">
        <P>
          <C>border-radius</C> nimmt einen bis vier Werte an, definiert im{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Fehlende Werte werden von der gegenüberliegenden Ecke übernommen, und das Tool
          schreibt immer die kürzeste Form, die dieselbe Form ergibt:
        </P>
        <Table
          caption="Formen der border-radius-Kurzschreibweise"
          head={["Werte", "Ecken", "Beispiel aus dem Tool"]}
          rows={[
            ["1", "Alle vier", <C key="e">12px</C>],
            ["2", "Oben links und unten rechts, dann oben rechts und unten links", <C key="e">30px 70px</C>],
            ["3", "Oben links, dann oben rechts und unten links, dann unten rechts", <C key="e">20px 12px 4px</C>],
            ["4", "Oben links, oben rechts, unten rechts, unten links (im Uhrzeigersinn)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Achte auf die Reihenfolge. Die Form mit vier Werten läuft im Uhrzeigersinn von oben
          links, aber die Regler auf dem Bildschirm sind als Raster angeordnet, mit Unten links
          vor Unten rechts. Lies die Eckennamen, nicht die Position der Regler, wenn du sie mit
          dem CSS vergleichst.
        </P>
        <P>
          Wenn sich die Ecken unterscheiden, listet das Tailwind-Feld eine Klasse pro Ecke auf,
          zum Beispiel{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Presets">
        <Table
          caption="Presets und das CSS, das sie erzeugen"
          head={["Preset", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Jedes Preset setzt neben seinen Werten auch seine eigene Einheit, egal welche Einheit
          vorher gewählt war, sodass ticket immer <C>8px 8px 0px 0px</C> ergibt. Die Blob- und
          Blattformen nutzen %, damit sie bei jeder Elementgröße ihre Proportionen behalten; die
          anderen nutzen px. Full und pill ergeben dasselbe CSS: full entspricht dem Namen von
          Tailwinds <C>rounded-full</C>, pill benennt die Form, die auf einem breiten Element
          entsteht.
        </P>
        <P>
          Presets mit vier gleichen Ecken lassen <strong>Alle Ecken verknüpfen</strong> so, wie
          du es eingestellt hast. Blob-1, blob-2, ticket und leaf haben ungleiche Ecken, deshalb
          nehmen sie den Haken heraus: Die nächste Reglerbewegung ändert dann nur diese Ecke,
          statt die Form auf einen einzigen Wert zu plätten. Nach ticket ergibt Oben links auf
          16 den Wert <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pille, Kreis und Prozentwerte">
        <P>
          Ein Radius in Prozent wird an der eigenen Größe des Elements gemessen: horizontal an
          seiner Breite und vertikal an seiner Höhe. Auf dem quadratischen Vorschauelement macht{" "}
          <C>50%</C> einen Kreis, auf einem breiten Button aber eine Ellipse, keine Pille. Für
          eine echte Pillenform mit geraden Seiten und runden Enden nutzt das Preset pill eine
          sehr große Länge, <C>9999px</C>. Würden sich die Rundungen benachbarter Ecken
          überlappen, verkleinern Browser alle Radien, bis sie passen, wie in den Regeln der
          Spezifikation zur{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">Eckenüberlappung</Ext>{" "}
          beschrieben, sodass jedes Ende ein Halbkreis wird.
        </P>
      </Section>

      <Section title="Einheiten wechseln">
        <P>
          Beim Wechsel der Einheit wird der Radius umgerechnet, damit die Ecke ihre Größe
          behält. px und rem werden mit der Standard-Root-Schriftgröße von 16px umgerechnet: Die
          anfänglichen <C>12px</C> werden zu <C>0.75rem</C> und wieder zurück. Ein Prozentwert
          hängt von der Größe des Elements ab, die das Tool nicht kennen kann, daher wird % am
          Vorschauquadrat umgerechnet: <C>12px</C> sind <C>8%</C> der standardmäßigen
          150px-Vorschau und <C>6%</C>, wenn die <strong>Vorschaugröße</strong> 200px beträgt.
          Stell die Vorschaugröße auf die Größe deines Elements, bevor du zu % oder von % weg
          wechselst, wenn du einen exakten Wert willst.
        </P>
        <P>
          Prozentwerte sind auf das Reglermaximum von 100% begrenzt, daher werden die{" "}
          <C>9999px</C> des Presets pill zu <C>100%</C>, was einen Kreis oder eine Ellipse statt
          einer Pille zeichnet. Bleib bei Pillen bei px oder rem.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>rem und eine eigene Root-Größe.</strong> Die Umrechnung zwischen px und rem
            geht von einer Root-Schriftgröße von 16px aus. Setzt deine Seite eine andere{" "}
            <C>font-size</C> auf <C>html</C>, wird ein rem-Radius größer oder kleiner als der
            px-Wert, aus dem er stammt.
          </Item>
          <Item>
            <strong>Elliptische Ecken.</strong> Die Schrägstrich-Syntax, etwa <C>50% / 30%</C>,
            setzt unterschiedliche horizontale und vertikale Radien. Das ist gültiges CSS, wird
            von diesem Tool aber nicht erzeugt.
          </Item>
          <Item>
            <strong>Herausragender Inhalt.</strong> Abgerundete Ecken schneiden Kindelemente wie
            Bilder nicht ab. Füge dem abgerundeten Element <C>overflow: hidden</C> hinzu oder
            runde auch das Kindelement ab.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Ein <C>box-shadow</C> folgt den abgerundeten Ecken, füge also als Nächstes Tiefe mit
          dem <ToolLink id="box-shadow-generator" locale="de">Box-Shadow-Generator</ToolLink>{" "}
          hinzu. Füll die Form mit dem{" "}
          <ToolLink id="gradient-generator" locale="de">Verlaufsgenerator</ToolLink> oder erstelle
          ein abgerundetes Website-Icon mit dem{" "}
          <ToolLink id="favicon-generator" locale="de">Favicon-Generator</ToolLink>, der einen
          eigenen Regler für den Eckenradius hat.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das CSS wird in deinem Browser erzeugt und angezeigt. Das Tool stellt keine
          Netzwerkanfrage und speichert nichts; ein Neuladen der Seite setzt es auf 12px zurück.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie runde ich nur einige Ecken ab?",
      answer:
        "Nimm den Haken bei Alle Ecken verknüpfen heraus und bewege den Regler jeder Ecke, die du abrunden willst. Das Feld CSS-Code zeigt dann die kürzeste border-radius-Kurzschreibweise, zum Beispiel 8px 8px 0px 0px für nur oben abgerundete Ecken.",
    },
    {
      question: "In welcher Reihenfolge stehen die vier border-radius-Werte?",
      answer:
        "Im Uhrzeigersinn von oben links: oben links, oben rechts, unten rechts, unten links. Bei zwei Werten gilt der erste für oben links und unten rechts und der zweite für oben rechts und unten links.",
    },
    {
      question: "Wie mache ich mit border-radius einen pillenförmigen Button?",
      answer:
        "Nutze eine sehr große Länge wie 9999px, genau das liefert das Preset pill. Browser verkleinern Radien, die sich überlappen würden, sodass die Enden zu Halbkreisen werden. 50% ergibt auf einem breiten Element eine Ellipse, keine Pille.",
    },
    {
      question: "Kann ich den Border-Radius als Tailwind-Klasse kopieren?",
      answer:
        "Ja. Das Feld Tailwind-Klasse zeigt eine Klasse mit beliebigem Wert wie rounded-[12px], wenn alle Ecken gleich sind, oder je eine Klasse rounded-tl, rounded-tr, rounded-br und rounded-bl pro Ecke, wenn sie sich unterscheiden.",
    },
  ],
};
