import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de Lorem Ipsum : texte de remplissage en paragraphes, phrases ou mots",
  features: [
    "Génère du texte de remplissage en paragraphes, phrases ou mots",
    "Quantité à générer au choix, de 1 à 100",
    "Ouverture classique en option : Lorem ipsum dolor sit amet",
    "Copie du texte généré en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Générer du texte de remplissage">
        <P>
          Indiquez un <strong>Nombre</strong>, choisissez un <strong>Type</strong> (
          <strong>Paragraphes</strong>, <strong>Phrases</strong> ou <strong>Mots</strong>) et
          cliquez sur <strong>Générer du Lorem Ipsum</strong>. Le résultat apparaît dans{" "}
          <strong>Texte généré</strong> avec un bouton de copie. La page s&apos;ouvre avec 3
          paragraphes sélectionnés et l&apos;option{" "}
          <strong>Commencer par &quot;Lorem ipsum dolor sit amet&quot;</strong> cochée : un seul
          clic vous donne donc trois paragraphes qui commencent de la manière habituelle.
        </P>
        <P>
          Chaque clic génère un nouveau texte. Les mots sont tirés au hasard dans le vocabulaire
          du passage classique (62 mots latins comme <C>dolor</C>, <C>tempor</C> et{" "}
          <C>exercitation</C>) : le résultat ressemble à du Lorem Ipsum mais ne reprend pas le
          passage original mot pour mot.
        </P>
      </Section>

      <Section title="Paragraphes, phrases et mots">
        <Table
          caption="Ce que produit chaque type"
          head={["Type", "Signification du nombre", "Forme du résultat"]}
          rows={[
            [
              "Paragraphes",
              "Nombre de paragraphes",
              "3 à 6 phrases chacun, paragraphes séparés par une ligne vide",
            ],
            [
              "Phrases",
              "Nombre de phrases",
              "5 à 14 mots chacune, premier mot en majuscule, terminée par un point, phrases reliées par une espace",
            ],
            [
              "Mots",
              "Nombre de mots",
              "Mots séparés par des espaces, le premier en majuscule et un point à la fin",
            ],
          ]}
        />
        <P>
          Les phrases aléatoires ne contiennent aucune virgule, et un même mot peut apparaître
          deux fois de suite. Cela suffit pour vérifier une mise en page, mais le texte ne
          ressemblera pas à de la vraie prose si on le lit de près.
        </P>
      </Section>

      <Section title="L'ouverture classique">
        <P>
          Quand <strong>Commencer par &quot;Lorem ipsum dolor sit amet&quot;</strong> est coché,
          le résultat commence par la célèbre première phrase. La part que vous en obtenez dépend
          du type :
        </P>
        <List>
          <Item>
            <strong>Phrases</strong> : la première phrase est toujours{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> et les suivantes sont
            aléatoires. Un nombre de 1 donne exactement cette phrase.
          </Item>
          <Item>
            <strong>Paragraphes</strong> : le premier paragraphe commence par la même phrase,
            suivie de trois phrases aléatoires. Les paragraphes suivants sont entièrement
            aléatoires.
          </Item>
          <Item>
            <strong>Mots</strong> : les cinq premiers mots viennent de l&apos;ouverture et sont
            coupés selon le nombre demandé : 3 mots donnent <C>Lorem ipsum dolor.</C> et 5 mots
            donnent <C>Lorem ipsum dolor sit amet.</C> À partir de 6 mots, des mots aléatoires
            suivent la virgule de la phrase originale :
          </Item>
        </List>
        <Pre label="Mots, nombre 7 (les deux derniers mots sont aléatoires)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Décochez l&apos;option pour obtenir un texte aléatoire dès le premier mot, ce qui est
          utile quand plusieurs textes de remplissage d&apos;une même page ne doivent pas tous
          commencer de la même façon.
        </P>
      </Section>

      <Section title="Limites du nombre">
        <P>
          Le nombre doit être un entier de 1 à 100. Un champ vide, <C>0</C>, un nombre négatif,
          une fraction comme <C>2.5</C> ou un nombre supérieur à 100 saisi à la main affiche{" "}
          <strong>Saisissez un nombre entier entre 1 et 100.</strong> sous le champ, et aucun
          texte n&apos;est généré. Pour plus de 100 paragraphes, générez deux fois et combinez les
          résultats.
        </P>
      </Section>

      <Section title="D'où vient le Lorem Ipsum">
        <P>
          Le Lorem Ipsum est du latin brouillé tiré du <em>De finibus bonorum et malorum</em> de
          Cicéron (45 av. J.-C.). Il s&apos;est répandu comme texte de remplissage grâce aux
          feuilles de transfert Letraset dans les années 1960, puis aux logiciels de PAO, et il
          reste le texte de remplissage par défaut de nombreux outils de design. Comme il
          n&apos;est pas lisible, on juge la typographie et la mise en page plutôt que le
          contenu. Consultez{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum sur Wikipédia</Ext>{" "}
          pour son histoire et le passage original.
        </P>
        <P>
          Le texte de remplissage a ses limites. Le vrai texte est généralement plus long ou plus
          court, utilise des mots plus longs dans certaines langues et contient des titres, des
          listes et des liens. Avant la mise en ligne, remplacez chaque texte de remplissage : du
          Lorem Ipsum oublié sur une page en production est une erreur courante, et les lecteurs
          d&apos;écran le lisent à voix haute comme du charabia.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Vérifiez la longueur, le nombre de mots et le temps de lecture de votre texte de
            remplissage ou de votre vrai texte avec l&apos;
            <ToolLink id="text-analyzer" locale="fr">
              analyseur de texte
            </ToolLink>
            .
          </Item>
          <Item>
            Coupez un texte à un nombre fixe de caractères avec le{" "}
            <ToolLink id="string-truncator" locale="fr">
              tronqueur de chaîne
            </ToolLink>
            .
          </Item>
          <Item>
            Pour des identifiants aléatoires ou des chaînes de test plutôt que de la prose,
            utilisez le{" "}
            <ToolLink id="random-string-generator" locale="fr">
              générateur de chaîne aléatoire
            </ToolLink>
            .
          </Item>
          <Item>
            Déposez le texte dans un brouillon Markdown et vérifiez le résultat avec l&apos;
            <ToolLink id="markdown-preview" locale="fr">
              aperçu Markdown
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Le texte est généré dans votre navigateur avec <C>Math.random()</C> de JavaScript. Rien
          n&apos;est envoyé à un serveur ni enregistré. <C>Math.random()</C> convient pour du
          texte de remplissage, mais pas pour quoi que ce soit de secret, comme des mots de passe
          ou des clés.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer du texte Lorem Ipsum ?",
      answer:
        "Saisissez un nombre, choisissez Paragraphes, Phrases ou Mots, puis cliquez sur Générer du Lorem Ipsum. Le texte apparaît dans Texte généré avec un bouton de copie. Cliquez à nouveau sur le bouton pour obtenir une nouvelle version aléatoire.",
    },
    {
      question: "Quelle est la longueur d'un paragraphe généré ?",
      answer:
        "Chaque paragraphe aléatoire compte 3 à 6 phrases, et chaque phrase 5 à 14 mots. Le premier paragraphe avec l'ouverture classique compte 4 phrases : Lorem ipsum dolor sit amet, consectetur adipiscing elit. suivie de trois phrases aléatoires.",
    },
    {
      question: "Puis-je obtenir un texte qui ne commence pas par Lorem ipsum ?",
      answer:
        "Oui. Décochez Commencer par \"Lorem ipsum dolor sit amet\" avant de générer, et le résultat est aléatoire dès le premier mot.",
    },
    {
      question: "Que signifie Lorem Ipsum ?",
      answer:
        "C'est du latin brouillé tiré du De finibus bonorum et malorum de Cicéron, écrit en 45 av. J.-C. La plupart des mots sont latins, certains tronqués, et le texte généré n'a aucun sens, et c'est voulu : les lecteurs se concentrent sur la mise en page plutôt que sur le contenu.",
    },
  ],
};
