import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "IP-Adress- und Subnetz-Rechner",
  features: [
    "Subnetzmaske, Wildcard-Maske, Netzwerk- und Broadcast-Adresse aus einer IPv4-Adresse und einem Präfix",
    "Erster und letzter nutzbarer Host, Gesamtzahl der Adressen und Anzahl nutzbarer Hosts",
    "Behandlung von /31 und /32 nach RFC 3021",
    "Klassenbasierte Adressklasse (A bis E)",
    "Adresstyp aus der IANA-Registry für Spezialadressen: privat, CGNAT, Dokumentation, Loopback, Link-lokal, Multicast, reserviert, Broadcast oder öffentlich",
    "Binärdarstellung der Adresse und der Subnetzmaske",
  ],
  body: (
    <>
      <Section title="Ein Subnetz aus einer IP-Adresse berechnen">
        <P>
          Gib eine IPv4-Adresse in <strong>IP-Adresse</strong> ein und klicke auf{" "}
          <strong>Berechnen</strong>. Die Präfixlänge kannst du direkt an die Adresse anhängen
          (<C>192.168.1.100/24</C>) oder in <strong>CIDR-Präfix (optional)</strong> eintragen. Sind beide
          ausgefüllt, gewinnt das Präfix nach dem Schrägstrich, und ist keines angegeben, verwendet
          das Tool <C>/24</C>. <C>8.8.8.8</C> allein wird also als <C>8.8.8.8/24</C> berechnet.
        </P>
        <P>Das Ergebnis ist auf vier Bereiche verteilt:</P>
        <List>
          <Item>
            <strong>Netzwerkinformationen</strong>: die Adresse mit ihrem Präfix, die Subnetzmaske,
            die Wildcard-Maske, die Netzwerk- und Broadcast-Adresse und die klassenbasierte
            IP-Klasse.
          </Item>
          <Item>
            <strong>Host-Bereich</strong>: der erste und letzte Host, die Gesamtzahl der Adressen im
            Block und wie viele davon für Hosts nutzbar sind.
          </Item>
          <Item>
            <strong>Adresstyp</strong>: ob die eingegebene Adresse öffentlich ist oder in einem
            Spezialblock liegt, etwa im privaten, CGNAT-, Dokumentations- oder Loopback-Bereich.
          </Item>
          <Item>
            <strong>Binärdarstellung</strong>: die Adresse und die Maske als 32 Bit in vier durch
            Punkte getrennten Oktetten, damit du siehst, wo der Netzwerkteil endet.
          </Item>
        </List>
        <P>
          Für <C>192.168.1.100/24</C> stellt die Binäransicht beide nebeneinander. Die 24 Einsen
          der Maske decken die ersten drei Oktette ab, also den Netzwerkteil; das letzte Oktett ist
          der Host-Teil:
        </P>
        <Pre label="Binärdarstellung">{`
IP-Adresse    11000000.10101000.00000001.01100100
Subnetzmaske  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="So werden die Werte berechnet">
        <P>
          Eine Präfixlänge <C>/n</C> bedeutet, dass die ersten <C>n</C> der 32 Bit das Netzwerk
          kennzeichnen. Alles andere folgt daraus, wie in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR) beschrieben:
        </P>
        <List>
          <Item>
            <strong>Subnetzmaske</strong>: <C>n</C> Einsen, gefolgt von Nullen. <C>/20</C> ist{" "}
            <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Wildcard-Maske</strong>: die Maske mit jedem Bit umgekehrt, <C>0.0.15.255</C>{" "}
            für <C>/20</C>. Cisco-ACLs und OSPF-network-Anweisungen erwarten diese Form statt einer
            Maske.
          </Item>
          <Item>
            <strong>Netzwerkadresse</strong>: die Adresse AND die Maske, sodass alle Host-Bits null
            sind.
          </Item>
          <Item>
            <strong>Broadcast-Adresse</strong>: die Netzwerkadresse mit allen Host-Bits auf eins.
          </Item>
          <Item>
            <strong>Adressen insgesamt</strong>: <C>2^(32 - n)</C>. <strong>Nutzbare Hosts</strong>{" "}
            ist diese Zahl minus 2, weil Netzwerk- und Broadcast-Adresse keinen Hosts zugewiesen
            werden.
          </Item>
        </List>
        <Table
          caption="Beispielhafte Subnetzberechnungen"
          head={["Eingabe", "Maske", "Netzwerk", "Broadcast", "Host-Bereich", "Gesamt / nutzbar"]}
          rows={prefixRows}
        />
        <P>
          Die eingegebene Adresse muss nicht die Netzwerkadresse sein. <C>172.20.3.4/20</C> ist ein
          Host innerhalb von <C>172.20.0.0/20</C>, und das Tool gibt diesen Block aus.
        </P>
      </Section>

      <Section title="/31 und /32 sind Sonderfälle">
        <P>
          Bei den kleinsten Blöcken ergibt es keinen Sinn, zwei Adressen abzuziehen, daher
          behandelt das Tool sie so wie Router. Ein <C>/31</C> hat zwei Adressen, und beide sind
          nutzbar: <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> erlaubt das
          auf Punkt-zu-Punkt-Verbindungen, wo keine Broadcast-Adresse nötig ist. Ein <C>/32</C>{" "}
          ist eine einzelne Host-Route, verwendet für Loopback-Interfaces und in Firewall-Regeln.
          In beiden Fällen ist der erste Host die Netzwerkadresse und der letzte Host die
          Broadcast-Adresse.
        </P>
        <P>
          Ein <C>/30</C> ist der klassische Punkt-zu-Punkt-Block: vier Adressen, davon zwei
          nutzbar. Mit <C>/31</C> sparst du auf jeder Verbindung die Hälfte des Adressraums.
        </P>
      </Section>

      <Section title="Adressklasse und Adresstyp">
        <P>
          Die <strong>IP-Klasse</strong> ergibt sich aus dem ersten Oktett nach dem alten
          klassenbasierten Schema: A unter 128, B von 128 bis 191, C von 192 bis 223, D (Multicast)
          von 224 bis 239 und E (reserviert) ab 240. CIDR hat die Klassen beim Routing abgelöst,
          die Klasse sagt dir also nur, welche Standardmaske ein altes System annehmen würde. Ein
          Netzwerk <C>10.1.2.3/16</C> wird trotzdem als Klasse A angezeigt.
        </P>
        <P>
          <strong>Adresstyp</strong> betrachtet die eingegebene Adresse (nicht den Rest des
          Blocks) und prüft sie gegen die{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            IANA-Registry der IPv4-Spezialadressen
          </Ext>{" "}
          und den Multicast-Bereich:
        </P>
        <Table
          caption="Adresstypen, die der Rechner erkennt"
          head={["Angezeigt als", "Bereich", "Definiert in"]}
          rows={[
            ["Dieses Netzwerk", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Privat (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Gemeinsam genutzter Adressraum (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-lokal", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Privat (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["IETF-Protokollzuweisungen", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Dokumentation (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Privat (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Benchmarking", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Dokumentation (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Dokumentation (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Reserviert", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Begrenzter Broadcast", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Öffentlich", "alles andere", ""],
          ]}
        />
        <P>
          Alles außer Öffentlich ist kein gewöhnlicher Unicast-Adressraum im Internet.{" "}
          <C>100.64.1.1</C> erscheint zum Beispiel als{" "}
          <C>Gemeinsam genutzter Adressraum (CGNAT)</C>, der Bereich, den Provider hinter ihrem NAT
          nutzen, <C>192.0.2.10</C> erscheint als <C>Dokumentation (192.0.2.0/24)</C> und{" "}
          <C>0.0.0.0</C> als <C>Dieses Netzwerk</C>. Einige kleine Blöcke, die die Registry als
          global erreichbar führt, etwa die AS112-Blöcke, werden als Öffentlich angezeigt.
        </P>
      </Section>

      <Section title="Eingaberegeln und Fehler">
        <List>
          <Item>
            Nur IPv4. Eine IPv6-Adresse wie <C>2001:db8::1</C> ergibt{" "}
            <C>Ungültiges IP-Adressformat. Verwende das Format: x.x.x.x</C>; mit einem Präfix wie{" "}
            <C>/64</C> bekommst du zuerst <C>CIDR muss zwischen 0 und 32 liegen</C>.
          </Item>
          <Item>
            Die Adresse braucht genau vier Oktette von 0 bis 255, nur mit Dezimalziffern
            geschrieben. <C>192.168.1/24</C>, <C>192.168.1.300</C> und <C>192.168.1.1abc</C> werden
            mit demselben Formatfehler abgelehnt. Auch das Präfix muss aus Ziffern bestehen:{" "}
            <C>10.1.2.3/24abc</C> ergibt <C>CIDR muss zwischen 0 und 32 liegen</C>.
          </Item>
          <Item>
            Führende Nullen werden dezimal gelesen: <C>010.000.000.001/8</C> ist <C>10.0.0.1</C>.
            Manche Systemfunktionen wie <C>inet_aton</C> lesen eine führende Null als Oktalzahl,
            vermeide also aufgefüllte Nullen in Konfigurationsdateien.
          </Item>
          <Item>
            Ein leeres Feld ergibt <C>Bitte gib eine IP-Adresse ein</C>.{" "}
            <strong>Zurücksetzen</strong> leert beide Felder und das Ergebnis.
          </Item>
        </List>
        <P>
          Die Berechnung ist reine Bit-Arithmetik in deinem Browser. Die Adresse wird nirgendwohin
          gesendet, du kannst also bedenkenlos interne Bereiche einfügen.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um die CIDR-Blöcke für eine Start- und Endadresse aufzulisten oder einen Block in
          kleinere Subnetze aufzuteilen, nutze den{" "}
          <ToolLink id="cidr-calculator" locale="de">
            CIDR-Rechner
          </ToolLink>
          . Um ein einzelnes Oktett oder eine Maske zwischen Binär, Dezimal und Hex umzurechnen,
          nutze den{" "}
          <ToolLink id="number-base" locale="de">
            Zahlenbasis-Konverter
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie finde ich die Netzwerkadresse einer IP?",
      answer:
        "Wende die Subnetzmaske mit einem bitweisen AND auf die Adresse an, wodurch alle Host-Bits auf null gesetzt werden. Für 172.20.3.4/20 ist die Maske 255.255.240.0 und die Netzwerkadresse 172.20.0.0. Gib Adresse und Präfix in den Rechner ein, um sie direkt zu erhalten.",
    },
    {
      question: "Wie viele nutzbare Hosts hat ein /24?",
      answer:
        "Ein /24 hat 256 Adressen. Netzwerkadresse und Broadcast-Adresse sind reserviert, es bleiben also 254 nutzbare Hosts, zum Beispiel 192.168.1.1 bis 192.168.1.254 in 192.168.1.0/24.",
    },
    {
      question: "Warum zeigt ein /31 zwei nutzbare Hosts?",
      answer:
        "RFC 3021 erlaubt /31-Netze auf Punkt-zu-Punkt-Verbindungen, wo keine Netzwerk- oder Broadcast-Adresse nötig ist, sodass beide Adressen vergeben werden können. Der Rechner folgt dieser Regel für /31 und behandelt ein /32 als einen nutzbaren Host.",
    },
    {
      question: "Was ist eine Wildcard-Maske?",
      answer:
        "Das ist die Subnetzmaske mit jedem Bit invertiert: 0-Bits markieren den Teil, der übereinstimmen muss, 1-Bits den Teil, der variieren darf. Für ein /24 ist die Maske 255.255.255.0 und die Wildcard-Maske 0.0.0.255. Cisco-Access-Listen und OSPF-Konfigurationen verwenden sie.",
    },
    {
      question: "Unterstützt der Rechner IPv6?",
      answer:
        "Nein. Er arbeitet mit IPv4-Adressen und Präfixen von /0 bis /32. Eine IPv6-Adresse wird mit einem Fehler zum ungültigen Format abgelehnt.",
    },
  ],
};
