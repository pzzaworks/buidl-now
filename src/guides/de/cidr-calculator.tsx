import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16.777.216", "16.777.214"],
  ["/16", "255.255.0.0", "65.536", "65.534"],
  ["/20", "255.255.240.0", "4.096", "4.094"],
  ["/22", "255.255.252.0", "1.024", "1.022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (Punkt-zu-Punkt)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "CIDR-Rechner: Bereiche, Blöcke und Subnetz-Aufteilung",
  features: [
    "Einen CIDR-Block in erste und letzte Adresse, Subnetzmaske und Größe umrechnen",
    "Eine IPv4-Start- und -Endadresse in die kürzeste Liste von CIDR-Blöcken umrechnen",
    "Einen CIDR-Block in gleich große Subnetze mit längerem Präfix aufteilen, 256 pro Seite",
    "Anzahl nutzbarer Hosts pro Subnetz, mit Behandlung von /31 und /32",
    "Kurzreferenz gängiger Präfixgrößen",
  ],
  body: (
    <>
      <Section title="Drei CIDR-Umrechnungen an einem Ort">
        <P>Der Rechner hat drei unabhängige Bereiche, jeder mit eigenem Button:</P>
        <List>
          <Item>
            <strong>CIDR in IP-Bereich</strong>: Gib einen Block wie <C>10.0.0.0/8</C> ein und
            klicke auf <strong>In Bereich konvertieren</strong>, um <strong>Start-IP</strong>,{" "}
            <strong>End-IP</strong>, <strong>Subnetzmaske</strong> und{" "}
            <strong>Adressen insgesamt</strong> zu erhalten.
          </Item>
          <Item>
            <strong>IP-Bereich in CIDR</strong>: Gib eine Start- und eine Endadresse ein und
            klicke auf <strong>In CIDR konvertieren</strong>, um die Liste der Blöcke zu
            erhalten, die genau diesen Bereich abdeckt.
          </Item>
          <Item>
            <strong>CIDR in kleinere Subnetze aufteilen</strong>: Gib einen Block und ein{" "}
            <strong>Neues Präfix</strong> ein und klicke auf <strong>Subnetz aufteilen</strong>,
            um jedes Subnetz dieser Größe innerhalb des Blocks aufzulisten.
          </Item>
        </List>
        <P>
          Fehler aus allen Bereichen erscheinen in einem Banner oben im Tool, und{" "}
          <strong>Alle zurücksetzen</strong> leert alle drei Bereiche auf einmal. Alles wird in
          deinem Browser mit 32-Bit-Integer-Arithmetik berechnet; keine Adresse verlässt die
          Seite.
        </P>
      </Section>

      <Section title="CIDR-Notation in Kürze">
        <P>
          Ein CIDR-Block ist eine IPv4-Adresse, gefolgt von einer Präfixlänge:{" "}
          <C>192.168.1.0/24</C> bedeutet, dass die ersten 24 Bit fest sind und die letzten 8
          jeden Wert annehmen können, was 2^8 = 256 Adressen ergibt. Das Format ist in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> definiert. Jeder
          Schritt nach unten bei der Präfixlänge verdoppelt den Block, und ein Block beginnt
          immer bei einem Vielfachen seiner eigenen Größe.
        </P>
        <Table
          caption="Gängige IPv4-Präfixgrößen"
          head={["Präfix", "Subnetzmaske", "Adressen", "Nutzbare Hosts"]}
          rows={prefixRows}
        />
        <P>
          Das Tool zeigt eine kürzere Version dieser Tabelle unter{" "}
          <strong>Kurzreferenz</strong>. Nutzbare Hosts sind die Gesamtzahl minus Netzwerk- und
          Broadcast-Adresse, außer bei <C>/31</C>, wo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> auf
          Punkt-zu-Punkt-Verbindungen beide Adressen zulässt, und bei <C>/32</C>, einem einzelnen
          Host.
        </P>
      </Section>

      <Section title="CIDR in IP-Bereich">
        <P>
          Der Adressteil muss nicht der Anfang des Blocks sein. Das Tool maskiert zuerst die
          Host-Bits, sodass eine Host-Adresse den Block zeigt, zu dem sie gehört:
        </P>
        <Pre label="In Bereich konvertieren">{`
192.168.1.77/26

Start IP         192.168.1.64
End IP           192.168.1.127
Subnet Mask      255.255.255.192
Total Addresses  64
`}</Pre>
        <P>
          Ohne Schrägstrich und Präfix wird die Eingabe mit{" "}
          <C>Ungültige CIDR-Notation. Verwende das Format: x.x.x.x/prefix</C> abgelehnt. Die
          Adresse braucht vier Oktette von 0 bis 255 in einfachen Dezimalziffern, daher wird
          auch <C>192.168.1.1abc/24</C> abgelehnt, und das Präfix muss zwischen 0 und 32 liegen.
        </P>
      </Section>

      <Section title="IP-Bereich in CIDR-Blöcke">
        <P>
          Firewall-Regeln, Cloud-Security-Groups und Allowlists akzeptieren oft nur CIDR-Blöcke.
          Liegt ein Bereich nicht auf einer Zweierpotenz-Grenze, braucht es mehrere Blöcke, um
          ihn abzudecken. Das Tool geht von der Startadresse aus und wählt jedes Mal den größten
          ausgerichteten Block, der noch vor die Endadresse passt:
        </P>
        <Pre label="In CIDR konvertieren: 10.0.0.5 bis 10.0.0.20">{`
CIDR Blocks (5)
10.0.0.5/32 (1 address)
10.0.0.6/31 (2 addresses)
10.0.0.8/29 (8 addresses)
10.0.0.16/30 (4 addresses)
10.0.0.20/32 (1 address)
`}</Pre>
        <P>
          Die fünf Blöcke ergeben zusammen die 16 Adressen von <C>.5</C> bis <C>.20</C>, ohne
          Lücken und ohne Überlappung. Ein ausgerichteter Bereich fällt zu einem einzigen Block
          zusammen: <C>192.168.0.0</C> bis <C>192.168.3.255</C> ergibt{" "}
          <C>192.168.0.0/22 (1.024 Adressen)</C>. Bereiche dürfen jede Grenze überschreiten,
          auch die Mitte des Adressraums: <C>127.255.255.254</C> bis <C>128.0.0.1</C> ergibt{" "}
          <C>127.255.255.254/31</C> und <C>128.0.0.0/31</C>, und der gesamte Raum von{" "}
          <C>0.0.0.0</C> bis <C>255.255.255.255</C> ist <C>0.0.0.0/0</C>. Eine Startadresse, die
          höher als die Endadresse ist, ergibt <C>Ungültiger IP-Bereich</C>, und ein leeres Feld
          ergibt <C>Bitte gib sowohl die Start- als auch die End-IP-Adresse ein</C>.
        </P>
      </Section>

      <Section title="Einen Block in Subnetze aufteilen">
        <P>
          Durch Aufteilen entsteht ein Adressplan: ein VPC in Subnetze pro Zone, ein Standortblock
          in VLANs. Der Schritt von Präfix <C>/p</C> zu <C>/n</C> erzeugt 2^(n - p) Subnetze mit
          je 2^(32 - n) Adressen. Jede Zeile zeigt das Subnetz, seine erste und letzte Adresse
          und die Anzahl nutzbarer Hosts:
        </P>
        <Pre label="Subnetz aufteilen: 10.0.0.0/16 in /18">{`
Resultierende Subnetze (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 nutzbar)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 nutzbar)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 nutzbar)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 nutzbar)
`}</Pre>
        <List>
          <Item>
            Das neue Präfix muss länger als das aktuelle sein. Ein <C>/24</C> in <C>/24</C>{" "}
            aufzuteilen liefert{" "}
            <C>Ungültige CIDR oder Präfix. Das neue Präfix muss größer als das aktuelle Präfix sein.</C>
          </Item>
          <Item>
            Ein leeres <strong>Neues Präfix</strong> ergibt{" "}
            <C>Bitte gib eine gültige Präfixlänge ein</C>.
          </Item>
          <Item>
            Eine Host-Adresse wird zuerst auf ihr Netzwerk reduziert: <C>10.0.0.77/24</C> in{" "}
            <C>/25</C> aufgeteilt ergibt <C>10.0.0.0/25</C> und <C>10.0.0.128/25</C>, mit je 126
            nutzbaren Adressen.
          </Item>
          <Item>
            Beim Aufteilen in <C>/31</C> werden gemäß RFC 3021 2 nutzbare Adressen pro Subnetz
            gezählt.
          </Item>
          <Item>
            Große Aufteilungen werden mit 256 Subnetzen pro Seite angezeigt. <C>10.0.0.0/8</C> in{" "}
            <C>/30</C> aufzuteilen ergibt <C>Resultierende Subnetze (4.194.304)</C> und beginnt
            mit <C>1 bis 256 von 4.194.304</C>; mit <strong>Zurück</strong>,{" "}
            <strong>Weiter</strong> oder dem Feld <strong>Seite</strong> (hier 1 bis 16.384)
            bewegst du dich durch die Liste. Seite 16.384 endet bei <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Cloud-Anbieter reservieren zusätzlich zu Netzwerk- und Broadcast-Adresse einige
          Adressen in jedem Subnetz. AWS zum Beispiel{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            reserviert fünf pro Subnetz
          </Ext>
          , ein <C>/24</C> hat dort also 251 nutzbare Adressen, nicht 254.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Für eine einzelne Adresse mit Wildcard-Maske, Adressklasse, Adresstyp und Binäransicht
          nutze den <ToolLink id="ip-calculator" locale="de">IP-Adressrechner</ToolLink>. Um eine
          Maske oder ein Oktett binär oder hexadezimal zu prüfen, nutze den{" "}
          <ToolLink id="number-base" locale="de">Zahlensystem-Konverter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie viele IP-Adressen enthält ein CIDR-Block?",
      answer:
        "2 hoch (32 minus Präfixlänge). Ein /24 hat 256 Adressen, ein /16 hat 65.536 und ein /8 hat 16.777.216. Nutzbare Hosts sind zwei weniger, außer bei /31 und /32.",
    },
    {
      question: "Wie wandle ich einen IP-Bereich in CIDR um?",
      answer:
        "Gib Start- und Endadresse unter IP-Bereich in CIDR ein und klicke auf In CIDR konvertieren. Das Tool liefert die kürzeste Liste ausgerichteter Blöcke, die den Bereich exakt abdeckt. Für 10.0.0.5 bis 10.0.0.20 sind das 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 und 10.0.0.20/32.",
    },
    {
      question: "Wie teile ich ein /24 in kleinere Subnetze auf?",
      answer:
        "Wähle ein längeres Präfix: Ein /25 ergibt 2 Subnetze mit 128 Adressen, ein /26 ergibt 4 mit 64 und ein /27 ergibt 8 mit 32. Gib im Tool 192.168.1.0/24 mit Neues Präfix 26 ein, um 192.168.1.0/26, .64/26, .128/26 und .192/26 zu erhalten, jeweils mit 62 nutzbaren Hosts.",
    },
    {
      question: "Was ist die erste und letzte IP von 10.0.0.0/8?",
      answer:
        "Die erste Adresse ist 10.0.0.0 und die letzte 10.255.255.255, mit der Subnetzmaske 255.0.0.0 und insgesamt 16.777.216 Adressen.",
    },
  ],
};
