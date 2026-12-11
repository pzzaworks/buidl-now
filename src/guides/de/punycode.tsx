import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Punycode-Konverter für internationalisierte Domainnamen",
  features: [
    "Unicode-Domainnamen in die Punycode-Form (xn--) umwandeln",
    "xn---Labels zurück in Unicode dekodieren",
    "Umwandlung Label für Label; ASCII-Labels bleiben, wie sie sind",
    "Ganze URL oder E-Mail-Adresse einfügen: Nur der Hostname wird umgewandelt",
    "Klare Fehlermeldungen bei ungültigen xn---Labels und unzulässigen Zeichen",
    "Punycode-Algorithmus nach RFC 3492, einschließlich Emoji und anderer Nicht-BMP-Zeichen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Einen Domainnamen umwandeln">
        <P>
          Wähle <strong>Kodieren (Unicode zu Punycode)</strong> oder{" "}
          <strong>Dekodieren (Punycode zu Unicode)</strong>, gib einen Domainnamen ein und klicke
          auf <strong>In Punycode kodieren</strong> oder <strong>In Unicode dekodieren</strong>.
          Das Ergebnis erscheint darunter mit einem Kopier-Button. <strong>Zurücksetzen</strong>{" "}
          leert Eingabe und Ergebnis.
        </P>
        <Table
          caption="Unicode-Domains und ihre Punycode-Form"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Die Domain wird an den Punkten aufgeteilt, und jedes Label wird einzeln umgewandelt.
          Labels, die schon reines ASCII sind, etwa <C>de</C> oder <C>example</C>, bleiben
          unverändert. Beim Dekodieren wird jedes Label umgewandelt, das mit <C>xn--</C> beginnt,
          der Rest bleibt unberührt.
        </P>
      </Section>

      <Section title="Wie Punycode funktioniert">
        <P>
          Das DNS transportiert nur Buchstaben, Ziffern und Bindestriche. Internationalisierte
          Domainnamen (IDNs) umgehen das, indem sie jedes Nicht-ASCII-Label in einer ASCII-Form
          speichern, die in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> definiert ist
          und von{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext> verwendet
          wird:
        </P>
        <List ordered>
          <Item>
            Zuerst werden alle ASCII-Zeichen des Labels kopiert, gefolgt von einem Bindestrich:{" "}
            <C>münchen</C> beginnt mit <C>mnchen-</C>.
          </Item>
          <Item>
            Die Nicht-ASCII-Zeichen und ihre Positionen werden als kompakte Zahl kodiert, die mit{" "}
            <C>a-z</C> und <C>0-9</C> geschrieben wird: Hier bedeutet <C>3ya</C> „füge ü an
            Position 1 ein“.
          </Item>
          <Item>
            Das Präfix <C>xn--</C> markiert das Label als kodiert, daraus wird{" "}
            <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Ein Label, das komplett in einer anderen Schrift geschrieben ist, hat keinen ASCII-Teil
          und keinen trennenden Bindestrich, wie bei <C>xn--r8jz45g</C> für <C>例え</C>. Das Tool
          verarbeitet auch Zeichen außerhalb der Basic Multilingual Plane: <C>😀.example</C> wird zu{" "}
          <C>xn--e28h.example</C> kodiert, auch wenn die meisten Registries keine Emoji-Domains
          annehmen.
        </P>
      </Section>

      <Section title="URLs, E-Mail-Adressen und Listen">
        <P>
          Du kannst eine ganze URL oder eine E-Mail-Adresse einfügen. Nur der Hostname wird
          umgewandelt; Schema, Benutzername, Port, Pfad, Query und Fragment bleiben genau so, wie
          du sie eingegeben hast:
        </P>
        <Table
          caption="Hostnamen in URLs und Adressen"
          head={["Eingabe", "Ergebnis"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Der Pfad wird nicht prozentkodiert, Nicht-ASCII-Text nach dem Host bleibt also, wie er
          ist; für diesen Teil nimmst du den{" "}
          <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink>. Gib eine Domain oder URL
          pro Zeile ein, um mehrere auf einmal umzuwandeln. Das Dekodieren funktioniert genauso,{" "}
          <C>https://xn--mnchen-3ya.de/path</C> wird also zu <C>https://münchen.de/path</C>{" "}
          dekodiert.
        </P>
      </Section>

      <Section title="Ungültige Labels">
        <P>
          Beim Dekodieren wird jedes <C>xn--</C>-Label geprüft, und statt es unverändert
          zurückzugeben, zeigt das Tool einen Fehler mit dem Namen des Labels. Ein Label wird
          abgelehnt, wenn:
        </P>
        <List>
          <Item>
            es Zeichen enthält, die keine Punycode-Ziffern sind, wie in <C>xn--zz!.com</C>:{" "}
            <C>Label xn--zz!: Ungültiger Punycode: Ungültige Ziffer</C>;
          </Item>
          <Item>
            es abgeschnitten ist, wie in <C>xn--mnchen-3y.de</C>:{" "}
            <C>Unerwartetes Ende der Eingabe</C>;
          </Item>
          <Item>
            es zu einem Zeichen dekodiert, das keine Domain enthalten darf, etwa einem
            Steuerzeichen: <C>xn--a</C> ist gültiger Punycode für U+0080, also meldet das Tool{" "}
            <C>U+0080 ist in einem Domainnamen nicht erlaubt</C>;
          </Item>
          <Item>
            es zu reinem ASCII dekodiert, wie in <C>xn--abc-.com</C>, das ohne das Präfix
            geschrieben werden muss;
          </Item>
          <Item>es nicht die Standardkodierung des Texts ist, zu dem es dekodiert.</Item>
        </List>
        <P>
          Beim Kodieren gilt dieselbe Zeichenprüfung, daher meldet <C>mün chen.de</C>, dass
          U+0020, das Leerzeichen, nicht erlaubt ist.
        </P>
      </Section>

      <Section title="Was der Konverter nicht macht">
        <P>
          Das Tool wendet den Punycode-Algorithmus mit den oben genannten Prüfungen an, nicht die
          vollständige IDNA-Verarbeitung, die ein Browser oder Registrar durchführt:
        </P>
        <List>
          <Item>
            <strong>Groß-/Kleinschreibung wird nur in kodierten Labels angeglichen.</strong> Ein
            Label mit Nicht-ASCII-Zeichen wird vor dem Kodieren in Kleinbuchstaben umgewandelt,
            ASCII-Labels behalten aber ihre Schreibweise: <C>MÜNCHEN.DE</C> ergibt{" "}
            <C>xn--mnchen-3ya.DE</C>. DNS ignoriert die Groß-/Kleinschreibung, es funktioniert also
            trotzdem, aber Kleinschreibung ist die übliche Form.
          </Item>
          <Item>
            <strong>Keine Normalisierung und keine Registry-Regeln.</strong> Die Eingabe wird
            weder nach NFC normalisiert noch so gemappt, wie es{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> verlangt, und auch nicht
            auf gemischte Schriften oder die Grenze von 63 Zeichen pro Label geprüft. Ein Ergebnis
            dieses Tools kann daher ein Name sein, den keine Registry vergeben würde.
          </Item>
        </List>
      </Section>

      <Section title="Doppelgänger-Domains erkennen">
        <P>
          Manche Buchstaben aus anderen Schriften sehen genauso aus wie lateinische. Das kyrillische{" "}
          <C>а</C> (U+0430) sieht aus wie ein lateinisches <C>a</C>, also ist <C>аpple.com</C>{" "}
          damit geschrieben eine andere Domain: Dieses Tool kodiert sie als{" "}
          <C>xn--pple-43d.com</C>. Angreifer registrieren solche Namen für Phishing, eine Technik,
          die als IDN-Homograph-Angriff bekannt ist.
        </P>
        <P>
          Wenn du den Punycode eines verdächtigen Links dekodierst, siehst du, was er nachahmt:{" "}
          <C>xn--80ak6aa92e.com</C> wird zu <C>аррӏе.com</C> dekodiert, komplett in kyrillischen
          Buchstaben geschrieben. Genau deshalb zeigen Browser bei vielen Namen mit gemischten
          Schriften stattdessen die <C>xn--</C>-Form an. Taucht ein <C>xn--</C>-Name dort auf, wo du
          eine bekannte Marke erwartet hast, dekodiere ihn hier, bevor du ihm vertraust.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Umwandlung läuft in deinem Browser mit einer eingebauten Punycode-Implementierung. Das
          Tool macht keine DNS-Abfrage und keine Netzwerkanfrage und speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink> für Pfad und Query einer
            URL, die Prozentkodierung statt Punycode verwenden.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="de">Unicode-Escape-Konverter</ToolLink>, um den
            Codepoint jedes Zeichens in einem verdächtigen Namen zu sehen.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="de">ENS-Resolver</ToolLink> für Namen des Ethereum
            Name Service, die eigenen Normalisierungsregeln folgen statt IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="de">Slug-Generator</ToolLink> für URL-Pfade, die
            nur aus ASCII bestehen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist Punycode?",
      answer:
        "Punycode, definiert in RFC 3492, ist eine Methode, Unicode-Text nur mit den ASCII-Buchstaben, Ziffern und Bindestrichen zu schreiben, die DNS erlaubt. Internationalisierte Domainnamen speichern jedes Nicht-ASCII-Label in dieser Form mit einem xn---Präfix.",
    },
    {
      question: "Was bedeutet xn-- in einem Domainnamen?",
      answer:
        "Es kennzeichnet ein Label, das mit Punycode kodiert wurde. Dekodiere es, um den ursprünglichen Unicode-Namen zu sehen, zum Beispiel ist xn--mnchen-3ya.de gleich münchen.de.",
    },
    {
      question: "Wie wandle ich einen IDN in Punycode um?",
      answer:
        "Wähle Kodieren (Unicode zu Punycode), gib die Domain oder eine ganze URL ein und klicke auf In Punycode kodieren. Jedes Nicht-ASCII-Label des Hostnamens wird zu einem xn---Label, während ASCII-Labels und der Rest einer URL gleich bleiben.",
    },
    {
      question: "Kann Punycode Phishing-Domains entlarven?",
      answer:
        "Ja. Doppelgänger-Domains verwenden oft Buchstaben aus anderen Schriften, die lateinischen ähneln. Das Dekodieren der xn---Form zeigt die echten Zeichen, zum Beispiel wird xn--80ak6aa92e.com zu einem Namen in kyrillischen Buchstaben dekodiert, der wie apple.com aussieht.",
    },
  ],
};
