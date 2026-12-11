import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codes de statut HTTP : référence consultable",
  features: [
    "62 codes de statut HTTP de 100 à 511 avec leurs reason phrases",
    "Recherche par code, nom ou description",
    "Filtre par classe : 1xx, 2xx, 3xx, 4xx et 5xx",
    "Courte description de chaque code au clic",
  ],
  body: (
    <>
      <Section title="Rechercher un code de statut HTTP">
        <P>
          Tapez dans <strong>Rechercher des codes de statut</strong> pour réduire la liste, ou
          utilisez les boutons <strong>Filtrer par catégorie</strong> pour n&apos;afficher qu&apos;une
          classe. Un compteur indique combien de codes correspondent, par exemple{" "}
          <strong>Affichage de 10 sur 62 codes de statut</strong>. Cliquez sur un code pour déplier
          sa description et cliquez de nouveau pour la replier.{" "}
          <strong>Réinitialiser les filtres</strong> efface la recherche et la catégorie.
        </P>
        <P>La recherche trouve n&apos;importe quelle partie du code, de la reason phrase ou de la description :</P>
        <Table
          caption="Exemples de recherches et codes renvoyés"
          head={["Recherche", "Résultats"]}
          rows={[
            [<C key="q">40</C>, "400 à 409 (10 codes)"],
            [<C key="q">5</C>, "Tous les codes qui contiennent un 5 : 205, 305, 405, 415, 425, 451 et les 11 codes de 500 à 511"],
            [<C key="q">auth</C>, "203, 401, 407 et 511"],
            [<C key="q">redirect</C>, "307 et 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Comme les descriptions sont recherchées en texte brut, un mot court peut correspondre à
          l&apos;intérieur d&apos;un mot plus long : <C>limit</C> trouve 429 Too Many Requests, mais
          aussi 413, dont la description contient « limites ». Les espaces autour de la requête sont
          ignorées, donc un <C> 404 </C> collé trouve quand même 404.
        </P>
      </Section>

      <Section title="Les cinq classes de statut">
        <P>
          Le premier chiffre d&apos;un code de statut indique sa classe.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, section 15</Ext>{" "}
          définit les cinq classes et la plupart des codes. Un client qui reçoit un code qu&apos;il ne
          connaît pas doit le traiter comme le code x00 de la même classe : un 4xx inconnu est donc
          traité comme un 400.
        </P>
        <Table
          caption="Classes de statut HTTP"
          head={["Classe", "Signification", "Codes dans l'outil"]}
          rows={[
            ["1xx Information", "Réponse intermédiaire ; la réponse finale suit", "4"],
            ["2xx Succès", "La requête a été reçue, comprise et acceptée", "10"],
            ["3xx Redirection", "Le client doit faire une étape de plus, généralement suivre Location", "8"],
            ["4xx Erreur client", "La requête est incorrecte ou non autorisée", "29"],
            ["5xx Erreur serveur", "Le serveur a échoué sur une requête qui semblait valide", "11"],
          ]}
        />
        <P>
          Plusieurs codes viennent d&apos;autres RFC : 102, 207, 208, 423, 424, 507 et 508 de WebDAV
          et de ses extensions, 103 de RFC 8297, 425 de RFC 8470, et 428, 429, 431 et 511 de RFC 6585.
          Le{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            registre IANA des codes de statut
          </Ext>{" "}
          liste chaque code enregistré avec le document qui le définit.
        </P>
      </Section>

      <Section title="Codes faciles à confondre">
        <List>
          <Item>
            <strong>401 ou 403.</strong> 401 signifie que la requête n&apos;a pas d&apos;identifiants
            valides et s&apos;accompagne d&apos;un en-tête <C>WWW-Authenticate</C> ; se connecter peut
            aider. 403 signifie que le serveur sait qui vous êtes, ou que cela ne l&apos;intéresse
            pas, et refuse quand même.
          </Item>
          <Item>
            <strong>301 et 302 ou 308 et 307.</strong> Les quatre redirigent. Avec 301 et 302, les
            clients peuvent transformer un POST en GET en suivant la redirection ; 308 (permanent) et
            307 (temporaire) exigent la même méthode et le même corps. 303 signifie toujours
            « récupérez le résultat avec GET ».
          </Item>
          <Item>
            <strong>400 ou 422.</strong> 400 concerne une requête que le serveur ne peut pas
            analyser. 422 concerne une requête bien formée dont le contenu échoue à la validation,
            comme un corps JSON auquel il manque un champ obligatoire.
          </Item>
          <Item>
            <strong>404 ou 410.</strong> 404 dit qu&apos;il n&apos;y a rien à cet endroit pour
            l&apos;instant. 410 dit que la ressource a été supprimée volontairement et ne reviendra
            pas, ce qui permet aux caches et aux robots d&apos;indexation de l&apos;oublier.
          </Item>
          <Item>
            <strong>502, 503 et 504.</strong> 502 et 504 viennent d&apos;une passerelle ou d&apos;un
            proxy : le serveur en amont a envoyé une réponse invalide (502) ou aucune réponse à temps
            (504). 503 signifie que le service lui-même est surchargé ou en maintenance, souvent avec
            un en-tête <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> n&apos;est pas une erreur. Il répond à une requête
            conditionnelle (<C>If-None-Match</C> ou <C>If-Modified-Since</C>) et indique au client
            d&apos;utiliser sa copie en cache.
          </Item>
        </List>
      </Section>

      <Section title="Les noms de RFC 9110">
        <P>
          Les reason phrases suivent RFC 9110. Deux d&apos;entre elles ont été renommées par rapport
          aux formules que beaucoup de serveurs et de frameworks envoient encore, et l&apos;outil
          affiche l&apos;ancien nom à côté du nouveau. Les deux noms sont recherchables, donc{" "}
          <C>payload</C> et <C>Content Too Large</C> trouvent chacun 413 :
        </P>
        <Table
          caption="Reason phrases renommées dans RFC 9110"
          head={["Code", "Nom dans RFC 9110", "Ancien nom"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          L&apos;outil liste 418 sous le nom I&apos;m a Teapot, issu de la RFC 2324 du poisson
          d&apos;avril ; RFC 9110 marque 418 comme (Unused) et réservé. La reason phrase est de toute
          façon informative : les clients agissent sur le numéro, et HTTP/2 et HTTP/3 n&apos;envoient
          aucune phrase. Le code 306 (inutilisé) n&apos;est pas listé, pas plus que les codes propres
          à certains éditeurs comme le 499 de nginx ou la plage 52x de Cloudflare, qui ne figurent pas
          dans le registre IANA.
        </P>
      </Section>

      <Section title="Vérifier le code de statut d'une URL">
        <P>
          Cette référence n&apos;envoie pas de requêtes. Pour voir ce qu&apos;un serveur renvoie
          réellement, utilisez curl ou votre propre code :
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
          Notez que <C>fetch</C> ne lève pas d&apos;exception sur les réponses 4xx ou 5xx ; il ne
          rejette qu&apos;en cas d&apos;erreur réseau, donc vérifiez vous-même <C>res.ok</C> ou{" "}
          <C>res.status</C>.
        </P>
      </Section>

      <Section title="Confidentialité et outils associés">
        <P>
          La liste est fournie avec la page, et la recherche comme le filtrage s&apos;exécutent dans
          votre navigateur. Rien de ce que vous tapez n&apos;est envoyé nulle part. Quand vous déboguez
          une réponse d&apos;API, le{" "}
          <ToolLink id="json-formatter" locale="fr">
            formateur JSON
          </ToolLink>{" "}
          rend le corps lisible, le{" "}
          <ToolLink id="jwt-decoder" locale="fr">
            décodeur JWT
          </ToolLink>{" "}
          aide face à un 401 causé par un jeton expiré, et l&apos;
          <ToolLink id="url-encoder" locale="fr">
            encodeur d&apos;URL
          </ToolLink>{" "}
          corrige les erreurs 400 causées par des caractères non échappés dans une query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle est la différence entre 401 et 403 ?",
      answer:
        "401 Unauthorized signifie que la requête n'a pas d'identifiants valides, et le serveur envoie un en-tête WWW-Authenticate pour que le client puisse s'authentifier. 403 Forbidden signifie que le serveur a compris la requête et la refuse, et renvoyer des identifiants n'y changera rien.",
    },
    {
      question: "Faut-il utiliser 301 ou 308 pour une redirection permanente ?",
      answer:
        "Les deux sont permanents. Avec 301, les clients peuvent transformer un POST en GET en suivant la redirection. 308 oblige le client à répéter la même méthode et le même corps : utilisez donc 308 pour les endpoints d'API qui reçoivent des POST, PUT ou DELETE, et 301 pour de simples déplacements de pages.",
    },
    {
      question: "Quand une API doit-elle renvoyer 422 plutôt que 400 ?",
      answer:
        "Renvoyez 400 quand la requête ne peut pas être analysée, par exemple un JSON cassé ou un en-tête mal formé. Renvoyez 422 quand la requête est bien formée mais que son contenu est invalide, comme un champ obligatoire manquant ou une valeur hors limites.",
    },
    {
      question: "Quelle est la différence entre 502, 503 et 504 ?",
      answer:
        "502 Bad Gateway et 504 Gateway Timeout viennent d'un proxy ou d'un répartiteur de charge : le serveur en amont a envoyé une réponse invalide (502) ou aucune réponse à temps (504). 503 Service Unavailable signifie que le service lui-même ne peut pas traiter de requêtes pour le moment, par exemple pendant une maintenance ou une surcharge.",
    },
    {
      question: "Pourquoi je ne trouve pas un code de statut dans la liste ?",
      answer:
        "La liste contient 62 codes de 100 à 511, tous issus du registre IANA. Les codes propres à certains éditeurs, comme le 499 de nginx ou les codes 520 à 527 de Cloudflare, ne sont pas enregistrés et ne sont pas inclus. Les codes renommés dans RFC 9110 se trouvent par l'un ou l'autre nom : Payload Too Large et Content Too Large trouvent tous deux 413.",
    },
  ],
};
