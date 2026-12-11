import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.
// The German catalog descriptions differ from the English ones, so the "auth" row and the
// substring example were checked against the de descriptions instead.

export const guide: ToolGuide = {
  heading: "HTTP-Statuscodes: durchsuchbare Referenz",
  features: [
    "62 HTTP-Statuscodes von 100 bis 511 mit Reason Phrases",
    "Suche nach Code, Name oder Beschreibung",
    "Filter nach Klasse: 1xx, 2xx, 3xx, 4xx und 5xx",
    "Kurzbeschreibung jedes Codes per Klick",
  ],
  body: (
    <>
      <Section title="Einen HTTP-Statuscode nachschlagen">
        <P>
          Tippe in <strong>Statuscodes suchen</strong>, um die Liste einzugrenzen, oder nutze die
          Buttons unter <strong>Nach Kategorie filtern</strong>, um nur eine Klasse anzuzeigen. Ein
          Zähler zeigt, wie viele Codes passen, etwa{" "}
          <strong>10 von 62 Statuscodes werden angezeigt</strong>. Klicke auf einen Code, um seine
          Beschreibung aufzuklappen, und klicke erneut, um sie einzuklappen.{" "}
          <strong>Filter zurücksetzen</strong> leert die Suche und die Kategorie.
        </P>
        <P>Die Suche findet jeden Teil des Codes, der Reason Phrase oder der Beschreibung:</P>
        <Table
          caption="Beispielsuchen und die gefundenen Codes"
          head={["Suche", "Treffer"]}
          rows={[
            [<C key="q">40</C>, "400 bis 409 (10 Codes)"],
            [<C key="q">5</C>, "Jeder Code mit einer 5: 205, 305, 405, 415, 425, 451 und alle 11 Codes von 500 bis 511"],
            [<C key="q">auth</C>, "203, 401, 407 und 511"],
            [<C key="q">redirect</C>, "307 und 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Weil Beschreibungen als reiner Text durchsucht werden, kann ein kurzes Wort innerhalb
          eines längeren passen: <C>zeit</C> findet 408 Request Timeout, aber auch 429 und 504,
          deren Beschreibungen „Zeitraum“ und „rechtzeitig“ enthalten. Leerzeichen um die Suche
          werden ignoriert, daher findet ein eingefügtes <C> 404 </C> trotzdem 404.
        </P>
      </Section>

      <Section title="Die fünf Statusklassen">
        <P>
          Die erste Ziffer eines Statuscodes ist seine Klasse.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, Abschnitt 15</Ext>{" "}
          definiert die fünf Klassen und die meisten Codes. Ein Client, der einen unbekannten Code
          erhält, muss ihn wie den x00-Code derselben Klasse behandeln, ein unbekannter 4xx wird
          also wie 400 behandelt.
        </P>
        <Table
          caption="HTTP-Statusklassen"
          head={["Klasse", "Bedeutung", "Codes im Tool"]}
          rows={[
            ["1xx Informativ", "Vorläufige Antwort; die endgültige folgt", "4"],
            ["2xx Erfolgreich", "Die Anfrage wurde empfangen, verstanden und angenommen", "10"],
            ["3xx Umleitung", "Der Client muss einen weiteren Schritt tun, meist Location folgen", "8"],
            ["4xx Client-Fehler", "Die Anfrage ist falsch oder nicht erlaubt", "29"],
            ["5xx Server-Fehler", "Der Server ist an einer scheinbar gültigen Anfrage gescheitert", "11"],
          ]}
        />
        <P>
          Mehrere Codes stammen aus anderen RFCs: 102, 207, 208, 423, 424, 507 und 508 aus WebDAV
          und seinen Erweiterungen, 103 aus RFC 8297, 425 aus RFC 8470 sowie 428, 429, 431 und 511
          aus RFC 6585. Die{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA-Registry der Statuscodes
          </Ext>{" "}
          listet jeden registrierten Code mit seinem definierenden Dokument.
        </P>
      </Section>

      <Section title="Codes, die man leicht verwechselt">
        <List>
          <Item>
            <strong>401 vs. 403.</strong> 401 bedeutet, dass die Anfrage keine gültigen
            Zugangsdaten hat, und kommt mit einem <C>WWW-Authenticate</C>-Header; ein Login kann
            helfen. 403 bedeutet, dass der Server weiß, wer du bist, oder es ihm egal ist, und
            trotzdem ablehnt.
          </Item>
          <Item>
            <strong>301 und 302 vs. 308 und 307.</strong> Alle vier leiten um. Bei 301 und 302
            dürfen Clients beim Folgen der Umleitung aus einem POST ein GET machen; 308 (dauerhaft)
            und 307 (vorübergehend) verlangen dieselbe Methode und denselben Body. 303 bedeutet
            immer „hole das Ergebnis per GET“.
          </Item>
          <Item>
            <strong>400 vs. 422.</strong> 400 steht für eine Anfrage, die der Server nicht parsen
            kann. 422 steht für eine wohlgeformte Anfrage, deren Inhalt die Validierung nicht
            besteht, etwa ein JSON-Body ohne ein Pflichtfeld.
          </Item>
          <Item>
            <strong>404 vs. 410.</strong> 404 sagt, dass dort gerade nichts ist. 410 sagt, dass es
            absichtlich entfernt wurde und nicht zurückkommt, sodass Caches und Crawler es
            verwerfen können.
          </Item>
          <Item>
            <strong>502, 503 und 504.</strong> 502 und 504 kommen von einem Gateway oder Proxy:
            Der Upstream hat eine ungültige Antwort (502) oder nicht rechtzeitig eine Antwort (504)
            gesendet. 503 bedeutet, dass der Dienst selbst überlastet oder wegen Wartung nicht
            erreichbar ist, oft mit einem <C>Retry-After</C>-Header.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> ist kein Fehler. Der Code beantwortet eine bedingte
            Anfrage (<C>If-None-Match</C> oder <C>If-Modified-Since</C>) und sagt dem Client, dass
            er seine Kopie aus dem Cache verwenden soll.
          </Item>
        </List>
      </Section>

      <Section title="Namen aus RFC 9110">
        <P>
          Die Reason Phrases folgen RFC 9110. Zwei davon wurden gegenüber den Phrasen umbenannt,
          die viele Server und Frameworks noch senden, und das Tool zeigt den alten Namen neben dem
          neuen. Beide Namen sind durchsuchbar, daher finden <C>payload</C> und{" "}
          <C>Content Too Large</C> jeweils 413:
        </P>
        <Table
          caption="In RFC 9110 umbenannte Reason Phrases"
          head={["Code", "Name in RFC 9110", "Älterer Name"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          Das Tool führt 418 als I&apos;m a Teapot, aus dem Aprilscherz-RFC 2324; RFC 9110
          kennzeichnet 418 als (Unused) und reserviert. Die Reason Phrase ist ohnehin nur
          informativ: Clients reagieren auf die Zahl, und HTTP/2 und HTTP/3 senden überhaupt keine
          Phrase. Code 306 (unbenutzt) ist nicht aufgeführt, ebenso wenig Herstellercodes wie
          nginx 499 oder der Cloudflare-Bereich 52x, die nicht in der IANA-Registry stehen.
        </P>
      </Section>

      <Section title="Den Statuscode einer URL prüfen">
        <P>
          Diese Referenz sendet keine Anfragen. Um zu sehen, was ein Server tatsächlich
          zurückgibt, nutze curl oder deinen eigenen Code:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          Beachte, dass <C>fetch</C> bei 4xx- oder 5xx-Antworten keinen Fehler wirft; es lehnt nur
          bei Netzwerkfehlern ab, prüfe also <C>res.ok</C> oder <C>res.status</C> selbst.
        </P>
      </Section>

      <Section title="Datenschutz und verwandte Tools">
        <P>
          Die Liste wird mit der Seite ausgeliefert, und Suchen und Filtern laufen in deinem
          Browser. Nichts, was du eintippst, wird irgendwohin gesendet. Wenn du eine API-Antwort
          debuggst, macht der{" "}
          <ToolLink id="json-formatter" locale="de">
            JSON-Formatter
          </ToolLink>{" "}
          den Body lesbar, der{" "}
          <ToolLink id="jwt-decoder" locale="de">
            JWT-Decoder
          </ToolLink>{" "}
          hilft bei einem 401 durch ein abgelaufenes Token, und der{" "}
          <ToolLink id="url-encoder" locale="de">
            URL-Encoder
          </ToolLink>{" "}
          behebt 400-Fehler durch nicht maskierte Zeichen in einem Query-String.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist der Unterschied zwischen 401 und 403?",
      answer:
        "401 Unauthorized bedeutet, dass die Anfrage keine gültigen Zugangsdaten hat, und der Server sendet einen WWW-Authenticate-Header, damit sich der Client authentifizieren kann. 403 Forbidden bedeutet, dass der Server die Anfrage verstanden hat und sie ablehnt, und erneut gesendete Zugangsdaten ändern daran nichts.",
    },
    {
      question: "Sollte ich für eine dauerhafte Umleitung 301 oder 308 verwenden?",
      answer:
        "Beide sind dauerhaft. Bei 301 dürfen Clients beim Folgen aus einem POST ein GET machen. 308 verlangt, dass der Client dieselbe Methode und denselben Body wiederholt. Nimm also 308 für API-Endpunkte, die POST, PUT oder DELETE empfangen, und 301 für einfache Seitenumzüge.",
    },
    {
      question: "Wann sollte eine API 422 statt 400 zurückgeben?",
      answer:
        "Gib 400 zurück, wenn die Anfrage nicht geparst werden kann, zum Beispiel bei kaputtem JSON oder einem fehlerhaften Header. Gib 422 zurück, wenn die Anfrage wohlgeformt, ihr Inhalt aber ungültig ist, etwa bei einem fehlenden Pflichtfeld oder einem Wert außerhalb des zulässigen Bereichs.",
    },
    {
      question: "Was ist der Unterschied zwischen 502, 503 und 504?",
      answer:
        "502 Bad Gateway und 504 Gateway Timeout kommen von einem Proxy oder Load Balancer: Der Upstream-Server hat eine ungültige Antwort (502) oder nicht rechtzeitig eine Antwort (504) gesendet. 503 Service Unavailable bedeutet, dass der Dienst selbst gerade keine Anfragen bearbeiten kann, zum Beispiel wegen Wartung oder Überlastung.",
    },
    {
      question: "Warum finde ich einen Statuscode nicht in der Liste?",
      answer:
        "Die Liste enthält 62 Codes von 100 bis 511, alle aus der IANA-Registry. Herstellercodes wie nginx 499 oder Cloudflare 520 bis 527 sind nicht registriert und nicht enthalten. In RFC 9110 umbenannte Codes findest du unter beiden Namen: Payload Too Large und Content Too Large finden beide 413.",
    },
  ],
};
