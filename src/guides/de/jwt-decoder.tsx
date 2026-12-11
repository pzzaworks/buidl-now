import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

export const guide: ToolGuide = {
  heading: "JWT-Decoder: Header und Payload eines JSON Web Tokens lesen",
  features: [
    "JWT wird schon beim Einfügen dekodiert",
    "Header und Payload als formatiertes JSON, mit Kopier-Buttons",
    "Zeitstempel iat, exp und nbf als Datum in deiner Ortszeit",
    "Rohe Base64url-Segmente und Signatur werden angezeigt",
    "Klare Fehlermeldungen bei fehlerhaften Tokens",
    "Läuft in deinem Browser; das Token wird nirgendwohin gesendet",
  ],
  body: (
    <>
      <Section title="Ein JWT dekodieren">
        <P>
          Füge ein Token in <strong>JWT-Token</strong> ein. Es wird sofort dekodiert, ohne dass
          du einen Button drücken musst, und in drei Bereiche aufgeteilt:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: das kodierte Segment und das dekodierte JSON, meist mit dem
            Signaturalgorithmus (<C>alg</C>) und dem Typ (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: das kodierte Segment, die dekodierten Claims als JSON und
            eine Liste <strong>Timestamp-Claims</strong>, die <C>iat</C>, <C>exp</C> und{" "}
            <C>nbf</C> in lesbare Datumsangaben in der lokalen Zeitzone und im Format deines
            Browsers umwandelt.
          </Item>
          <Item>
            <strong>Signatur</strong>: das dritte Segment, so wie es im Token steht.
          </Item>
        </List>
        <Pre label="JWT-Token">{exampleJwt}</Pre>
        <Pre label="Header, dekodiert">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, dekodiert">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Hier ist <C>iat</C> 1516239022, also 2018-01-18 01:30:22 UTC; die Liste
          Timestamp-Claims zeigt den Wert als <strong>Ausgestellt am (iat)</strong> in deiner
          eigenen Zeitzone.
        </P>
      </Section>

      <Section title="Wie ein JWT aufgebaut ist">
        <P>
          Ein JSON Web Token, definiert in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, besteht aus drei
          Base64url-Segmenten, getrennt durch Punkte: <C>header.payload.signature</C>. Header und
          Payload sind JSON-Objekte. Die Signatur wird über die ersten beiden Segmente mit dem im
          Header genannten Algorithmus berechnet, nach{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url ist Base64 mit <C>-</C> und <C>_</C> statt <C>+</C> und <C>/</C> und ohne
          das <C>=</C>-Padding; der Decoder ergänzt das Padding vor dem Dekodieren wieder.
        </P>
        <Table
          caption="Registrierte JWT-Claims"
          head={["Claim", "Name", "Bedeutung"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (Aussteller)", "Wer das Token erstellt und signiert hat"],
            [<C key="c">sub</C>, "Subject (Subjekt)", "Um wen es im Token geht, meist eine Benutzer-ID"],
            [<C key="c">aud</C>, "Audience (Empfänger)", "Für welchen Dienst das Token bestimmt ist"],
            [<C key="c">exp</C>, "Expiration time (Ablaufzeit)", "Unix-Sekunden, nach denen das Token abgelehnt werden muss"],
            [<C key="c">nbf</C>, "Not before (nicht vor)", "Unix-Sekunden, vor denen das Token abgelehnt werden muss"],
            [<C key="c">iat</C>, "Issued at (ausgestellt am)", "Unix-Sekunden, zu denen das Token erstellt wurde"],
            [<C key="c">jti</C>, "JWT ID", "Eine eindeutige ID, um Replays zu erkennen"],
          ]}
        />
        <P>
          Die drei Zeit-Claims sind in Sekunden angegeben, nicht in Millisekunden. Um einen davon
          von Hand zu prüfen, füge ihn in den{" "}
          <ToolLink id="epoch-converter" locale="de">
            Epoch-Konverter
          </ToolLink>{" "}
          ein.
        </P>
      </Section>

      <Section title="Dekodieren ist nicht Verifizieren">
        <P>
          Dieses Tool dekodiert nur. Es prüft weder die Signatur noch vergleicht es <C>exp</C>{" "}
          oder <C>nbf</C> mit der aktuellen Zeit, daher wird ein gefälschtes oder abgelaufenes
          Token genauso schön dekodiert wie ein gültiges. Jeder, der ein Token besitzt, kann
          dessen Payload auf die gleiche Weise lesen. Das bedeutet:
        </P>
        <List>
          <Item>
            Lege niemals Geheimnisse, Passwörter oder sensible personenbezogene Daten in eine
            JWT-Payload, außer das Token ist zusätzlich verschlüsselt (JWE).
          </Item>
          <Item>
            Vertraue Claims auf dem Server nie, ohne die Signatur mit einer gepflegten Bibliothek
            zu verifizieren, und lege die akzeptierten Algorithmen fest. Tokens mit{" "}
            <C>{`"alg": "none"`}</C> oder einem unerwarteten Algorithmus müssen abgelehnt werden.
          </Item>
          <Item>
            Prüfe <C>exp</C>, <C>nbf</C>, <C>iss</C> und <C>aud</C> bei jeder Anfrage.{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, die JWT Best
            Current Practices, listet die gängigen Angriffe auf.
          </Item>
        </List>
      </Section>

      <Section title="Fehlermeldungen und Stolperfallen">
        <Table
          caption="Fehler des Decoders und ihre übliche Ursache"
          head={["Meldung", "Übliche Ursache"]}
          rows={[
            [
              <C key="m">
                Ungültiges JWT-Format. Ein JWT muss aus genau 3 durch Punkte getrennten Teilen
                bestehen.
              </C>,
              "Nur ein Teil des Tokens wurde kopiert, oder es ist ein verschlüsseltes JWE-Token mit 5 Teilen",
            ],
            [
              <C key="m">Ungültige base64-Kodierung</C>,
              "Das Token hat noch das Präfix Bearer aus einem Authorization-Header, oder ein Segment wurde abgeschnitten",
            ],
            [<C key="m">Ungültiges JSON im Header</C>, "Das erste Segment lässt sich dekodieren, ergibt aber kein JSON"],
            [<C key="m">Ungültiges JSON in der Payload</C>, "Das zweite Segment lässt sich dekodieren, ergibt aber kein JSON"],
          ]}
        />
        <P>
          Füge nur das Token selbst ein: Kopiere, was im Header nach <C>Bearer </C> steht, nicht
          den ganzen Header-Wert. Eine leere Signatur, wie bei einem ungesicherten Token, das mit
          einem Punkt endet, wird akzeptiert und als leer angezeigt.
        </P>
        <P>
          Header und Payload werden als UTF-8 gelesen, wie es{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          verlangt, daher erscheinen Claims mit Akzenten, anderen Schriften oder Emoji so, wie sie
          geschrieben wurden: Eine Payload mit <C>{`"name": "José Müller"`}</C> zeigt{" "}
          <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Ein JWT ist meist ein aktives Zugangsmerkmal: Wer es besitzt, kann bis zum Ablauf als
          der Benutzer handeln. Dieser Decoder läuft vollständig in deinem Browser. Das Token wird
          nicht an einen Server gesendet, nicht protokolliert und nicht gespeichert, und es gibt
          keinen Teilen-Link. Nutze trotzdem, wenn möglich, Test-Tokens oder abgelaufene Tokens
          und behandle ein eingefügtes Produktions-Token wie ein Passwort.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="de">
              Base64-Encoder und -Decoder
            </ToolLink>{" "}
            für einzelne Segmente.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>
            , um große Payloads zu untersuchen.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="de">
              Epoch-Konverter
            </ToolLink>{" "}
            für Werte von <C>exp</C>, <C>iat</C> und <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie dekodiere ich ein JWT?",
      answer:
        "Füge das Token in das Feld JWT-Token ein. Header und Payload erscheinen sofort als formatiertes JSON, und iat, exp und nbf werden zusätzlich als Datum in deiner Ortszeit angezeigt.",
    },
    {
      question: "Verifiziert dieses Tool die JWT-Signatur?",
      answer:
        "Nein. Es dekodiert nur Header und Payload und zeigt das Signatursegment an. Verifiziere Tokens auf dem Server mit einer JWT-Bibliothek und dem richtigen Schlüssel, bevor du einem Claim vertraust.",
    },
    {
      question: "Ist es sicher, ein JWT hier einzufügen?",
      answer:
        "Das Token wird in deinem Browser dekodiert und weder an einen Server gesendet noch gespeichert. Ein JWT ist trotzdem ein Zugangsmerkmal, nutze also lieber Test-Tokens oder abgelaufene Tokens und gib niemals ein aktives weiter.",
    },
    {
      question: "Warum erhalte ich „Ungültige base64-Kodierung“?",
      answer:
        "Meist enthält die Eingabe noch das Präfix Bearer aus einem Authorization-Header, oder das Token wurde beim Kopieren abgeschnitten. Füge nur die drei durch Punkte getrennten Segmente ein.",
    },
    {
      question: "Was bedeuten exp, iat und nbf?",
      answer:
        "Das sind Unix-Zeitstempel in Sekunden: exp ist der Ablaufzeitpunkt des Tokens, iat der Ausstellungszeitpunkt und nbf der Zeitpunkt, vor dem es nicht gültig ist.",
    },
  ],
};
