import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import {
  exampleJwt,
  exampleJwtHeader,
  exampleJwtPayload,
} from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx (English strings); the French error
// messages are the fr catalog strings of toolUI.jwt-decoder.

export const guide: ToolGuide = {
  heading: "Décodeur JWT : lire l'en-tête et le payload d'un JSON Web Token",
  features: [
    "Décode un JWT dès que vous le collez",
    "En-tête et payload affichés en JSON formaté, avec boutons de copie",
    "Horodatages iat, exp et nbf affichés sous forme de dates dans votre heure locale",
    "Segments Base64url bruts et signature affichés",
    "Erreurs claires pour les tokens mal formés",
    "Fonctionne dans votre navigateur ; le token n'est jamais envoyé nulle part",
  ],
  body: (
    <>
      <Section title="Décoder un JWT">
        <P>
          Collez un token dans <strong>Token JWT</strong>. Il est décodé immédiatement, sans
          bouton à presser, en trois panneaux :
        </P>
        <List>
          <Item>
            <strong>En-tête</strong> : le segment encodé et le JSON décodé, en général
            l&apos;algorithme de signature (<C>alg</C>) et le type (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong> : le segment encodé, les claims décodés en JSON et une liste{" "}
            <strong>Claims temporels</strong> qui convertit <C>iat</C>, <C>exp</C> et{" "}
            <C>nbf</C> en dates lisibles, dans le fuseau horaire et le format locaux de votre
            navigateur.
          </Item>
          <Item>
            <strong>Signature</strong> : le troisième segment, tel qu&apos;il apparaît dans le
            token.
          </Item>
        </List>
        <Pre label="Token JWT">{exampleJwt}</Pre>
        <Pre label="En-tête, décodé">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, décodé">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Ici, <C>iat</C> vaut 1516239022, soit le 2018-01-18 à 01:30:22 UTC ; la liste Claims
          temporels l&apos;affiche comme <strong>Émis le (iat)</strong> dans votre propre fuseau
          horaire.
        </P>
      </Section>

      <Section title="Comment un JWT est construit">
        <P>
          Un JSON Web Token, défini dans la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, se compose de trois
          segments Base64url séparés par des points : <C>header.payload.signature</C>. L&apos;en-tête
          et le payload sont des objets JSON. La signature est calculée sur les deux premiers
          segments avec l&apos;algorithme indiqué dans l&apos;en-tête, selon{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url est du Base64 qui utilise <C>-</C> et <C>_</C> à la place de <C>+</C> et{" "}
          <C>/</C>, sans le remplissage <C>=</C> ; le décodeur rétablit ce remplissage avant de
          décoder.
        </P>
        <Table
          caption="Claims JWT enregistrés"
          head={["Claim", "Nom", "Signification"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (émetteur)", "Qui a créé et signé le token"],
            [<C key="c">sub</C>, "Subject (sujet)", "La personne concernée par le token, en général un ID utilisateur"],
            [<C key="c">aud</C>, "Audience", "Le service auquel le token est destiné"],
            [<C key="c">exp</C>, "Expiration time (expiration)", "Secondes Unix après lesquelles le token doit être rejeté"],
            [<C key="c">nbf</C>, "Not before (pas avant)", "Secondes Unix avant lesquelles le token doit être rejeté"],
            [<C key="c">iat</C>, "Issued at (émis le)", "Secondes Unix au moment de la création du token"],
            [<C key="c">jti</C>, "JWT ID", "Un ID unique, utilisé pour détecter les rejeux"],
          ]}
        />
        <P>
          Les trois claims temporels sont en secondes, pas en millisecondes. Pour en vérifier un à
          la main, collez-le dans le{" "}
          <ToolLink id="epoch-converter" locale="fr">
            convertisseur d&apos;horodatage Epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Décoder n'est pas vérifier">
        <P>
          Cet outil se contente de décoder. Il ne vérifie pas la signature et ne compare pas{" "}
          <C>exp</C> ou <C>nbf</C> avec l&apos;heure actuelle : un token falsifié ou expiré se
          décode donc aussi proprement qu&apos;un token valide. Quiconque détient un token peut
          lire son payload de la même manière, ce qui signifie :
        </P>
        <List>
          <Item>
            Ne mettez jamais de secrets, de mots de passe ni de données personnelles sensibles
            dans le payload d&apos;un JWT, sauf si le token est aussi chiffré (JWE).
          </Item>
          <Item>
            Ne faites jamais confiance aux claims côté serveur sans vérifier la signature avec une
            bibliothèque maintenue, et fixez les algorithmes que vous acceptez. Les tokens avec{" "}
            <C>{`"alg": "none"`}</C> ou un algorithme inattendu doivent être rejetés.
          </Item>
          <Item>
            Vérifiez <C>exp</C>, <C>nbf</C>, <C>iss</C> et <C>aud</C> à chaque requête. La{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, qui rassemble les
            bonnes pratiques actuelles pour les JWT, liste les attaques courantes.
          </Item>
        </List>
      </Section>

      <Section title="Messages d'erreur et pièges">
        <Table
          caption="Erreurs du décodeur et leur cause habituelle"
          head={["Message", "Cause habituelle"]}
          rows={[
            [
              <C key="m">
                Format JWT invalide. Un JWT doit avoir exactement 3 parties séparées par des
                points.
              </C>,
              "Seule une partie du token a été copiée, ou il s'agit d'un token JWE chiffré, qui a 5 parties",
            ],
            [
              <C key="m">Encodage Base64 invalide</C>,
              "Le token a encore le préfixe Bearer d'un en-tête Authorization, ou un segment a été coupé",
            ],
            [<C key="m">JSON invalide dans l&apos;en-tête</C>, "Le premier segment se décode, mais pas en JSON"],
            [<C key="m">JSON invalide dans le payload</C>, "Le deuxième segment se décode, mais pas en JSON"],
          ]}
        />
        <P>
          Collez le token seul : copiez ce qui suit <C>Bearer </C> dans l&apos;en-tête, pas toute
          la valeur de l&apos;en-tête. Une signature vide, comme dans un token non sécurisé qui se
          termine par un point, est acceptée et affichée vide.
        </P>
        <P>
          L&apos;en-tête et le payload sont lus en UTF-8, comme l&apos;exige la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext> : les
          claims avec des accents, d&apos;autres écritures ou des emoji s&apos;affichent tels
          qu&apos;ils ont été écrits. Un payload avec <C>{`"name": "José Müller"`}</C> affiche{" "}
          <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Un JWT est généralement un identifiant actif : celui qui le détient peut agir au nom de
          l&apos;utilisateur jusqu&apos;à son expiration. Ce décodeur fonctionne entièrement dans
          votre navigateur. Le token n&apos;est pas envoyé à un serveur, ni journalisé, ni
          enregistré, et il n&apos;y a pas de lien de partage. Préférez tout de même des tokens de
          test ou expirés quand c&apos;est possible, et traitez un token de production collé ici
          comme un mot de passe.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="fr">
              Encodeur et décodeur Base64
            </ToolLink>{" "}
            pour les segments isolés.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="fr">
              Formateur JSON
            </ToolLink>{" "}
            pour inspecter les gros payloads.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="fr">
              Convertisseur d&apos;horodatage Epoch
            </ToolLink>{" "}
            pour les valeurs <C>exp</C>, <C>iat</C> et <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment décoder un JWT ?",
      answer:
        "Collez le token dans le champ Token JWT. L'en-tête et le payload apparaissent aussitôt en JSON formaté, et iat, exp et nbf sont aussi affichés sous forme de dates dans votre heure locale.",
    },
    {
      question: "Cet outil vérifie-t-il la signature du JWT ?",
      answer:
        "Non. Il décode uniquement l'en-tête et le payload et affiche le segment de signature. Vérifiez les tokens côté serveur avec une bibliothèque JWT et la bonne clé avant de faire confiance au moindre claim.",
    },
    {
      question: "Puis-je coller un JWT ici sans risque ?",
      answer:
        "Le token est décodé dans votre navigateur et n'est ni envoyé à un serveur ni enregistré. Un JWT reste un identifiant : préférez des tokens de test ou expirés et ne partagez jamais un token actif.",
    },
    {
      question: "Pourquoi est-ce que j'obtiens Encodage Base64 invalide ?",
      answer:
        "L'entrée contient généralement encore le préfixe Bearer d'un en-tête Authorization, ou le token a été tronqué lors de la copie. Collez uniquement les trois segments séparés par des points.",
    },
    {
      question: "Que signifient exp, iat et nbf ?",
      answer:
        "Ce sont des horodatages Unix en secondes : exp indique quand le token expire, iat quand il a été émis et nbf le moment avant lequel il n'est pas valide.",
    },
  ],
};
