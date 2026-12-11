import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codici di stato HTTP: riferimento con ricerca",
  features: [
    "62 codici di stato HTTP da 100 a 511 con le relative reason phrase",
    "Ricerca per codice, nome o descrizione",
    "Filtro per classe: 1xx, 2xx, 3xx, 4xx e 5xx",
    "Breve descrizione di ogni codice al clic",
  ],
  body: (
    <>
      <Section title="Cerca un codice di stato HTTP">
        <P>
          Scrivi in <strong>Cerca codici di stato</strong> per restringere l&apos;elenco, oppure usa
          i pulsanti di <strong>Filtra per categoria</strong> per mostrare una sola classe. Un
          contatore indica quanti codici corrispondono, ad esempio{" "}
          <strong>Visualizzati 10 di 62 codici di stato</strong>. Clicca su un codice per espandere
          la sua descrizione e cliccalo di nuovo per richiuderla.{" "}
          <strong>Reimposta i filtri</strong> cancella la ricerca e la categoria.
        </P>
        <P>La ricerca trova qualsiasi parte del codice, della reason phrase o della descrizione:</P>
        <Table
          caption="Ricerche di esempio e codici restituiti"
          head={["Ricerca", "Corrispondenze"]}
          rows={[
            [<C key="q">40</C>, "Da 400 a 409 (10 codici)"],
            [<C key="q">5</C>, "Ogni codice che contiene un 5: 205, 305, 405, 415, 425, 451 e tutti gli 11 codici da 500 a 511"],
            [<C key="q">auth</C>, "203, 401, 407 e 511"],
            [<C key="q">redirect</C>, "307 e 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Poiché le descrizioni vengono cercate come testo semplice, una parola breve può
          corrispondere all&apos;interno di una più lunga: <C>tempo</C> trova 429 Too Many Requests
          e 504 Gateway Timeout, ma anche 302 e 307, che contengono «temporaneamente» e
          «Temporary». Gli spazi attorno alla ricerca vengono ignorati, quindi un <C> 404 </C>{" "}
          incollato trova comunque 404.
        </P>
      </Section>

      <Section title="Le cinque classi di stato">
        <P>
          La prima cifra di un codice di stato è la sua classe.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, sezione 15</Ext>{" "}
          definisce le cinque classi e la maggior parte dei codici. Un client che riceve un codice
          che non conosce deve trattarlo come il codice x00 della stessa classe, quindi un 4xx
          sconosciuto viene gestito come 400.
        </P>
        <Table
          caption="Classi di stato HTTP"
          head={["Classe", "Significato", "Codici nello strumento"]}
          rows={[
            ["1xx Informativi", "Risposta intermedia; segue quella definitiva", "4"],
            ["2xx Successo", "La richiesta è stata ricevuta, compresa e accettata", "10"],
            ["3xx Reindirizzamento", "Il client deve fare un altro passo, di solito seguire Location", "8"],
            ["4xx Errore del client", "La richiesta è errata o non consentita", "29"],
            ["5xx Errore del server", "Il server ha fallito su una richiesta che sembrava valida", "11"],
          ]}
        />
        <P>
          Diversi codici provengono da altre RFC: 102, 207, 208, 423, 424, 507 e 508 da WebDAV e
          dalle sue estensioni, 103 da RFC 8297, 425 da RFC 8470, e 428, 429, 431 e 511 da RFC
          6585. Il{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            registro IANA dei codici di stato
          </Ext>{" "}
          elenca ogni codice registrato con il documento che lo definisce.
        </P>
      </Section>

      <Section title="Codici facili da confondere">
        <List>
          <Item>
            <strong>401 e 403.</strong> 401 significa che la richiesta non ha credenziali valide e
            arriva con un header <C>WWW-Authenticate</C>; effettuare l&apos;accesso può aiutare. 403
            significa che il server sa chi sei, o non gli interessa, e rifiuta comunque.
          </Item>
          <Item>
            <strong>301 e 302 contro 308 e 307.</strong> Tutti e quattro reindirizzano. Con 301 e
            302, i client possono trasformare un POST in un GET quando seguono il redirect; 308
            (permanente) e 307 (temporaneo) richiedono lo stesso metodo e lo stesso corpo. 303
            significa sempre «recupera il risultato con GET».
          </Item>
          <Item>
            <strong>400 e 422.</strong> 400 è per una richiesta che il server non riesce ad
            analizzare. 422 è per una richiesta ben formata il cui contenuto non supera la
            validazione, come un corpo JSON a cui manca un campo obbligatorio.
          </Item>
          <Item>
            <strong>404 e 410.</strong> 404 dice che al momento lì non c&apos;è nulla. 410 dice che
            la risorsa è stata rimossa di proposito e non tornerà, il che permette a cache e
            crawler di eliminarla.
          </Item>
          <Item>
            <strong>502, 503 e 504.</strong> 502 e 504 provengono da un gateway o da un proxy:
            l&apos;upstream ha inviato una risposta non valida (502) o nessuna risposta in tempo
            (504). 503 significa che il servizio stesso è sovraccarico o in manutenzione, spesso
            con un header <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> non è un errore. Risponde a una richiesta
            condizionale (<C>If-None-Match</C> o <C>If-Modified-Since</C>) e dice al client di
            usare la sua copia in cache.
          </Item>
        </List>
      </Section>

      <Section title="I nomi di RFC 9110">
        <P>
          Le reason phrase seguono RFC 9110. Due di esse sono state rinominate rispetto alle frasi
          che molti server e framework inviano ancora, e lo strumento mostra il vecchio nome
          accanto al nuovo. Entrambi i nomi sono ricercabili, quindi <C>payload</C> e{" "}
          <C>Content Too Large</C> trovano entrambi 413:
        </P>
        <Table
          caption="Reason phrase rinominate in RFC 9110"
          head={["Codice", "Nome in RFC 9110", "Nome precedente"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          Lo strumento elenca 418 come I&apos;m a Teapot, dalla RFC 2324 del pesce d&apos;aprile;
          RFC 9110 contrassegna 418 come (Unused) e riservato. La reason phrase è comunque solo
          informativa: i client agiscono in base al numero, e HTTP/2 e HTTP/3 non inviano alcuna
          frase. Il codice 306 (inutilizzato) non è elencato, e nemmeno i codici dei vendor come
          il 499 di nginx o l&apos;intervallo 52x di Cloudflare, che non sono nel registro IANA.
        </P>
      </Section>

      <Section title="Controlla il codice di stato di un URL">
        <P>
          Questo riferimento non effettua richieste. Per vedere cosa restituisce davvero un
          server, usa curl o il tuo codice:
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
          Nota che <C>fetch</C> non lancia eccezioni sulle risposte 4xx o 5xx; rifiuta solo in
          caso di errori di rete, quindi controlla tu <C>res.ok</C> o <C>res.status</C>.
        </P>
      </Section>

      <Section title="Privacy e strumenti correlati">
        <P>
          L&apos;elenco è incluso nella pagina, e ricerca e filtri avvengono nel tuo browser. Nulla
          di ciò che scrivi viene inviato altrove. Quando fai il debug della risposta di
          un&apos;API, il{" "}
          <ToolLink id="json-formatter" locale="it">
            formattatore JSON
          </ToolLink>{" "}
          rende leggibile il corpo, il{" "}
          <ToolLink id="jwt-decoder" locale="it">
            decodificatore JWT
          </ToolLink>{" "}
          aiuta con un 401 causato da un token scaduto, e il{" "}
          <ToolLink id="url-encoder" locale="it">
            codificatore URL
          </ToolLink>{" "}
          risolve gli errori 400 causati da caratteri senza escape in una query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual è la differenza tra 401 e 403?",
      answer:
        "401 Unauthorized significa che la richiesta non ha credenziali valide, e il server invia un header WWW-Authenticate affinché il client possa autenticarsi. 403 Forbidden significa che il server ha compreso la richiesta e la rifiuta, e inviare di nuovo le credenziali non cambierà le cose.",
    },
    {
      question: "Per un redirect permanente devo usare 301 o 308?",
      answer:
        "Entrambi sono permanenti. Con 301, i client possono trasformare un POST in un GET quando lo seguono. 308 richiede che il client ripeta lo stesso metodo e lo stesso corpo, quindi usa 308 per gli endpoint API che ricevono POST, PUT o DELETE, e 301 per i semplici spostamenti di pagina.",
    },
    {
      question: "Quando un'API dovrebbe restituire 422 invece di 400?",
      answer:
        "Restituisci 400 quando la richiesta non può essere analizzata, ad esempio JSON rotto o un header malformato. Restituisci 422 quando la richiesta è ben formata ma il suo contenuto non è valido, come un campo obbligatorio mancante o un valore fuori intervallo.",
    },
    {
      question: "Qual è la differenza tra 502, 503 e 504?",
      answer:
        "502 Bad Gateway e 504 Gateway Timeout provengono da un proxy o da un load balancer: il server upstream ha inviato una risposta non valida (502) o nessuna risposta in tempo (504). 503 Service Unavailable significa che il servizio stesso non può gestire richieste in questo momento, ad esempio durante una manutenzione o un sovraccarico.",
    },
    {
      question: "Perché non trovo un codice di stato nell'elenco?",
      answer:
        "L'elenco contiene 62 codici da 100 a 511, tutti presi dal registro IANA. I codici dei vendor come il 499 di nginx o quelli di Cloudflare da 520 a 527 non sono registrati e non sono inclusi. I codici rinominati in RFC 9110 si trovano con entrambi i nomi: Payload Too Large e Content Too Large trovano entrambi 413.",
    },
  ],
};
