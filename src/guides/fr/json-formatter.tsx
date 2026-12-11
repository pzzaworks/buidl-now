import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Formateur et validateur JSON en ligne",
  features: [
    "Mise en forme lisible du JSON avec une indentation de 2 espaces",
    "Minification du JSON sur une seule ligne",
    "Validation du JSON avec le message d'erreur du parseur",
    "Nombres, échappements de chaînes et ordre des clés conservés exactement tels qu'écrits",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater, minifier ou valider du JSON">
        <P>
          Collez du JSON dans <strong>Saisie JSON</strong> et cliquez sur{" "}
          <strong>Formater (soigné)</strong> pour l&apos;indenter de 2 espaces par niveau, ou sur{" "}
          <strong>Minifier</strong> pour le mettre sur une seule ligne sans espace superflu. Les deux
          boutons valident d&apos;abord. Une entrée valide affiche <strong>JSON valide</strong> et le
          résultat, avec un bouton de copie. Une entrée invalide affiche{" "}
          <strong>JSON invalide :</strong> suivi du message du parseur de votre navigateur, pour que
          vous sachiez ce qui a cassé et où.
        </P>
        <P>
          La validation utilise <C>JSON.parse</C>, intégré au navigateur, qui suit la norme JSON (
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). La sortie est ensuite
          produite à partir de votre texte d&apos;origine, et non des valeurs analysées : les nombres,
          les échappements de chaînes comme <C>é</C> et l&apos;ordre des clés ressortent
          exactement tels que vous les avez écrits. C&apos;est important pour les grands entiers : un
          aller-retour parse puis stringify transformerait <C>9007199254740993</C> en{" "}
          <C>9007199254740992</C>.
        </P>
        <Pre label="Formater (soigné)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Erreurs JSON courantes et corrections">
        <P>
          La plupart des JSON invalides viennent de l&apos;écriture d&apos;une syntaxe d&apos;objet
          JavaScript, ou d&apos;un texte passé par un traitement de texte. Les messages ci-dessous sont
          ceux qu&apos;affichent les navigateurs basés sur Chromium et Node.js (qui utilisent tous deux
          le moteur V8) pour chaque exemple. Firefox et Safari les formulent autrement, et la
          formulation peut changer d&apos;une version de navigateur à l&apos;autre, mais la cause reste
          la même.
        </P>
        <Table
          caption="Erreurs JSON courantes, message de V8 et correction"
          head={["Problème", "Entrée invalide", "Message (Chromium, Node.js)", "Correction"]}
          rows={[
            [
              "Virgule finale",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Supprimez la virgule après le dernier élément",
            ],
            [
              "Guillemets simples",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Utilisez des guillemets doubles pour les clés et les chaînes",
            ],
            [
              "Clé sans guillemets",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Mettez chaque clé entre guillemets : \"name\"",
            ],
            [
              "Commentaire",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Retirez les commentaires // et /* */ ; JSON n'en a pas",
            ],
            [
              "NaN ou undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Utilisez null, un nombre ou une chaîne",
            ],
            [
              "Guillemets typographiques",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Remplacez les guillemets courbes par des guillemets doubles droits",
            ],
            [
              "Virgule manquante",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Ajoutez une virgule entre les membres",
            ],
            [
              "Entrée tronquée",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Copiez la réponse complète, y compris les crochets fermants",
            ],
            [
              "Accolade fermante en trop",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Supprimez ce qui suit la valeur de premier niveau",
            ],
          ]}
        />
        <P>
          <strong>Lire la position.</strong> La position est un index de caractère qui commence à
          zéro, tandis que la ligne et la colonne sont comptées à partir de 1 : la position 29 est
          donc le 30e caractère. Allez-y dans votre éditeur et regardez juste avant : une virgule
          finale, par exemple, est signalée au niveau de l&apos;accolade fermante qui la suit. Les
          anciennes versions de Chrome et de Node.js utilisaient une forme plus courte comme{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Caractères invisibles.</strong> Un fichier enregistré avec une marque d&apos;ordre
          des octets (BOM) commence par le caractère invisible U+FEFF, que <C>JSON.parse</C> rejette
          avec <C>Unexpected token</C> et un guillemet qui semble ne rien afficher. Supprimez le
          premier caractère ou réenregistrez le fichier en UTF-8 sans BOM.
        </P>
      </Section>

      <Section title="Mise en forme lisible ou minification">
        <P>
          La mise en forme lisible s&apos;adresse aux humains : relire une réponse d&apos;API, lire une
          configuration ou committer un fichier dont d&apos;autres feront le diff. La minification
          s&apos;adresse aux machines : elle supprime chaque espace et chaque retour à la ligne en
          dehors des chaînes, ce qui allège les payloads, les fixtures et les variables
          d&apos;environnement et garde une valeur sur une seule ligne. L&apos;exemple ci-dessus fait 83
          caractères minifié et 113 caractères mis en forme, environ 36 % de plus pour les mêmes
          données. L&apos;écart augmente avec l&apos;imbrication, car chaque niveau ajoute deux espaces
          à chaque ligne qu&apos;il contient.
        </P>
        <P>
          Les deux opérations ne modifient que les espaces entre les tokens. Les valeurs, l&apos;ordre
          des clés et les clés en double restent tels quels ; les clés ne sont pas triées.
        </P>
      </Section>

      <Section title="Travailler avec des réponses d'API">
        <List ordered>
          <Item>
            Dans les outils de développement de votre navigateur, ouvrez l&apos;onglet Réseau,
            sélectionnez la requête et copiez sa réponse.
          </Item>
          <Item>
            Collez-la ici et cliquez sur Formater (soigné) pour la lire, ou pour voir pourquoi
            l&apos;analyse échoue.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="fr">
              Interrogez le JSON avec un chemin
            </ToolLink>{" "}
            pour extraire le champ dont vous avez besoin, ou affichez un tableau d&apos;objets sous
            forme de grille avec{" "}
            <ToolLink id="json-to-table" locale="fr">
              JSON vers tableau
            </ToolLink>
            .
          </Item>
          <Item>
            Convertissez-la avec{" "}
            <ToolLink id="json-yaml" locale="fr">
              JSON vers YAML
            </ToolLink>{" "}
            ou{" "}
            <ToolLink id="csv-json" locale="fr">
              CSV vers JSON
            </ToolLink>{" "}
            quand un autre système a besoin d&apos;un autre format.
          </Item>
          <Item>
            Pour voir ce qui a changé entre deux réponses, formatez-les toutes les deux, puis{" "}
            <ToolLink id="text-comparer" locale="fr">
              comparez les deux documents JSON
            </ToolLink>
            . Les formater d&apos;abord leur donne la même mise en page, si bien que seuls les vrais
            changements apparaissent.
          </Item>
        </List>
        <P>
          Vous travaillez plutôt avec du XML ? Le{" "}
          <ToolLink id="xml-formatter" locale="fr">
            formateur XML
          </ToolLink>{" "}
          indente le XML et vérifie qu&apos;il est bien formé.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          La mise en forme et la validation s&apos;exécutent dans votre navigateur avec le parseur
          JSON intégré. L&apos;outil n&apos;envoie aucune requête réseau avec votre saisie, ne la
          stocke pas et ne propose aucun lien d&apos;enregistrement ou de partage : rien de ce que vous
          collez ne devient accessible via une URL publique. Il convient donc aux réponses contenant
          des jetons, des noms d&apos;hôtes internes ou des données clients, tant que vous faites
          confiance à l&apos;appareil que vous utilisez.
        </P>
      </Section>

      <Section title="JSON pour les développeurs Web3">
        <P>
          Les ABI de contrats, les artefacts de compilation et les métadonnées NFT sont tous en JSON.
          Formatez une ABI pour trouver la signature d&apos;une fonction ou d&apos;un événement, puis
          encodez ou décodez des appels avec l&apos;
          <ToolLink id="abi-encoder" locale="fr">
            encodeur ABI
          </ToolLink>
          . Pour les métadonnées de tokens, cette page vérifie la syntaxe, et le{" "}
          <ToolLink id="nft-metadata-validator" locale="fr">
            validateur de métadonnées NFT
          </ToolLink>{" "}
          vérifie les champs qu&apos;attendent les marketplaces, comme name, image et attributes.
        </P>
        <P>
          Comme la sortie conserve chaque nombre tel qu&apos;il est écrit, des valeurs comme le
          maximum d&apos;un <C>uint256</C> ou un solde en wei survivent au formatage chiffre pour
          chiffre, même lorsqu&apos;elles sont stockées comme nombres JSON plutôt que comme chaînes.
          Votre propre code doit quand même y faire attention : un simple <C>JSON.parse</C> en
          JavaScript transforme ces nombres en valeurs à virgule flottante et perd en précision
          au-delà de 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater du JSON en ligne ?",
      answer:
        "Collez votre JSON dans le champ d'entrée et cliquez sur Formater (soigné). L'outil le valide et l'affiche avec une indentation de 2 espaces, prêt à copier. Cliquez plutôt sur Minifier pour l'obtenir sur une seule ligne.",
    },
    {
      question: "Pourquoi mon JSON est-il invalide ?",
      answer:
        "Les causes les plus fréquentes sont une virgule finale, des guillemets simples, des clés sans guillemets, des commentaires, des valeurs comme NaN ou undefined, des guillemets typographiques venus d'un traitement de texte et une entrée tronquée. Le message d'erreur indique la position du problème ; regardez ce caractère et celui juste avant.",
    },
    {
      question: "JSON autorise-t-il les virgules finales ou les commentaires ?",
      answer:
        "Non. Le JSON standard (RFC 8259) n'autorise ni l'un ni l'autre, et JSON.parse rejette les deux. Des formats comme JSON5 ou JSONC les acceptent, mais ils nécessitent leur propre parseur.",
    },
    {
      question: "Quelle est la différence entre formater et minifier du JSON ?",
      answer:
        "Formater ajoute des retours à la ligne et une indentation pour que les humains puissent lire la structure. Minifier supprime tous les espaces en dehors des chaînes pour rendre les données aussi légères que possible. Les deux conservent les mêmes valeurs.",
    },
    {
      question: "Est-il sûr de coller du JSON dans un formateur en ligne ?",
      answer:
        "Avec cet outil, le JSON est analysé et formaté par JavaScript dans votre navigateur, il n'est ni envoyé à un serveur ni stocké, et il n'y a pas de liens de partage. Évitez tout de même de coller des secrets actifs sur un ordinateur partagé ou peu fiable.",
    },
    {
      question: "Comment valider du JSON ?",
      answer:
        "Collez-le et cliquez sur Formater (soigné) ou Minifier. Une entrée valide affiche JSON valide ; une entrée invalide affiche le message d'erreur du parseur avec la position du problème. Cela vérifie la syntaxe JSON, pas un JSON Schema.",
    },
  ],
};
