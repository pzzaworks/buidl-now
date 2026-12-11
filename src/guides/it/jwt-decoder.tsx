import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Decoder JWT: leggi header e payload di un JSON Web Token",
  features: [
    "Decodifica un JWT appena lo incolli",
    "Header e payload mostrati come JSON formattato, con pulsanti per copiare",
    "Timestamp iat, exp e nbf mostrati come date nella tua ora locale",
    "Segmenti Base64url grezzi e firma visibili",
    "Errori chiari per i token malformati",
    "Funziona nel tuo browser; il token non viene mai inviato da nessuna parte",
  ],
  body: (
    <>
      <Section title="Decodifica un JWT">
        <P>
          Incolla un token in <strong>Token JWT</strong>. Viene decodificato subito, senza
          pulsanti da premere, in tre pannelli:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: il segmento codificato e il JSON decodificato, di solito
            l&apos;algoritmo di firma (<C>alg</C>) e il tipo (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: il segmento codificato, i claim decodificati come JSON e
            un elenco <strong>Claim temporali</strong> che trasforma <C>iat</C>, <C>exp</C> e{" "}
            <C>nbf</C> in date leggibili nel fuso orario e nel formato locali del tuo browser.
          </Item>
          <Item>
            <strong>Firma</strong>: il terzo segmento, così come compare nel token.
          </Item>
        </List>
        <Pre label="Token JWT">{exampleJwt}</Pre>
        <Pre label="Header, decodificato">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, decodificato">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Qui <C>iat</C> vale 1516239022, cioè 2018-01-18 01:30:22 UTC; l&apos;elenco Claim
          temporali lo mostra come <strong>Emesso il (iat)</strong> nel tuo fuso orario.
        </P>
      </Section>

      <Section title="Com'è fatto un JWT">
        <P>
          Un JSON Web Token, definito nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, è composto da tre
          segmenti Base64url separati da punti: <C>header.payload.signature</C>. Header e payload
          sono oggetti JSON. La firma viene calcolata sui primi due segmenti con l&apos;algoritmo
          indicato nell&apos;header, secondo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url è Base64 con <C>-</C> e <C>_</C> al posto di <C>+</C> e <C>/</C> e senza il
          padding <C>=</C>; il decoder ripristina il padding prima di decodificare.
        </P>
        <Table
          caption="Claim JWT registrati"
          head={["Claim", "Nome", "Significato"]}
          rows={[
            [<C key="c">iss</C>, "Issuer", "Chi ha creato e firmato il token"],
            [<C key="c">sub</C>, "Subject", "A chi si riferisce il token, di solito un ID utente"],
            [<C key="c">aud</C>, "Audience", "Il servizio a cui è destinato il token"],
            [<C key="c">exp</C>, "Expiration time", "Secondi Unix dopo i quali il token va rifiutato"],
            [<C key="c">nbf</C>, "Not before", "Secondi Unix prima dei quali il token va rifiutato"],
            [<C key="c">iat</C>, "Issued at", "Secondi Unix in cui il token è stato creato"],
            [<C key="c">jti</C>, "JWT ID", "Un ID univoco, usato per rilevare i replay"],
          ]}
        />
        <P>
          I tre claim temporali sono in secondi, non in millisecondi. Per controllarne uno a mano,
          incollalo nel{" "}
          <ToolLink id="epoch-converter" locale="it">
            convertitore di timestamp Epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Decodificare non è verificare">
        <P>
          Questo strumento si limita a decodificare. Non controlla la firma e non confronta{" "}
          <C>exp</C> o <C>nbf</C> con l&apos;ora attuale, quindi un token contraffatto o scaduto
          si decodifica bene quanto uno valido. Chiunque abbia un token può leggerne il payload
          allo stesso modo, il che significa:
        </P>
        <List>
          <Item>
            Non mettere mai segreti, password o dati personali sensibili nel payload di un JWT, a
            meno che il token non sia anche cifrato (JWE).
          </Item>
          <Item>
            Non fidarti mai dei claim sul server senza verificare la firma con una libreria
            mantenuta, e fissa gli algoritmi che accetti. I token con{" "}
            <C>{`"alg": "none"`}</C> o con un algoritmo inatteso vanno rifiutati.
          </Item>
          <Item>
            Controlla <C>exp</C>, <C>nbf</C>, <C>iss</C> e <C>aud</C> a ogni richiesta. La{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, le best current
            practice per i JWT, elenca gli attacchi più comuni.
          </Item>
        </List>
      </Section>

      <Section title="Messaggi di errore e insidie">
        <Table
          caption="Errori del decoder e la loro causa abituale"
          head={["Messaggio", "Causa abituale"]}
          rows={[
            [
              <C key="m">
                Formato JWT non valido. Un JWT deve avere esattamente 3 parti separate da punti.
              </C>,
              "È stata copiata solo una parte del token, oppure è un token JWE cifrato, che ha 5 parti",
            ],
            [
              <C key="m">Codifica base64 non valida</C>,
              "Il token ha ancora il prefisso Bearer di un header Authorization, oppure un segmento è stato tagliato",
            ],
            [
              <C key="m">JSON non valido nell&apos;header</C>,
              "Il primo segmento si decodifica, ma non in JSON",
            ],
            [
              <C key="m">JSON non valido nel payload</C>,
              "Il secondo segmento si decodifica, ma non in JSON",
            ],
          ]}
        />
        <P>
          Incolla solo il token: copia ciò che segue <C>Bearer </C> nell&apos;header, non
          l&apos;intero valore dell&apos;header. Una firma vuota, come in un token non protetto
          che termina con un punto, viene accettata e mostrata vuota.
        </P>
        <P>
          Header e payload vengono letti come UTF-8, come richiede la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>, quindi i
          claim con accenti, altri sistemi di scrittura o emoji appaiono così come sono stati
          scritti: un payload con <C>{`"name": "José Müller"`}</C> mostra <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Un JWT di solito è una credenziale attiva: chi lo possiede può agire come
          l&apos;utente finché non scade. Questo decoder funziona interamente nel tuo browser. Il
          token non viene inviato a un server, né registrato nei log, né salvato, e non esiste un
          link di condivisione. In ogni caso, quando puoi preferisci token di test o scaduti, e
          tratta un token di produzione incollato come una password.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="it">
              Codificatore e decodificatore Base64
            </ToolLink>{" "}
            per i singoli segmenti.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="it">
              Formattatore JSON
            </ToolLink>{" "}
            per esaminare payload di grandi dimensioni.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="it">
              Convertitore di timestamp Epoch
            </ToolLink>{" "}
            per i valori <C>exp</C>, <C>iat</C> e <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come decodifico un JWT?",
      answer:
        "Incolla il token nel campo Token JWT. Header e payload appaiono subito come JSON formattato, e iat, exp e nbf vengono mostrati anche come date nella tua ora locale.",
    },
    {
      question: "Questo strumento verifica la firma del JWT?",
      answer:
        "No. Decodifica solo header e payload e mostra il segmento della firma. Verifica i token sul server con una libreria JWT e la chiave corretta prima di fidarti di qualsiasi claim.",
    },
    {
      question: "È sicuro incollare qui un JWT?",
      answer:
        "Il token viene decodificato nel tuo browser e non viene inviato a un server né salvato. Un JWT resta comunque una credenziale, quindi preferisci token di test o scaduti e non condividere mai un token attivo.",
    },
    {
      question: "Perché ottengo Codifica base64 non valida?",
      answer:
        "Di solito l'input contiene ancora il prefisso Bearer di un header Authorization, oppure il token è stato tagliato durante la copia. Incolla solo i tre segmenti separati da punti.",
    },
    {
      question: "Cosa significano exp, iat e nbf?",
      answer:
        "Sono timestamp Unix in secondi: exp indica quando il token scade, iat quando è stato emesso e nbf il momento prima del quale non è valido.",
    },
  ],
};
