import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analyseur de texte : nombre de mots, nombre de caractères et temps de lecture",
  features: [
    "Nombre de caractères avec et sans espaces",
    "Nombre de lignes et de paragraphes",
    "Nombre total de mots et de mots uniques",
    "Longueur moyenne des mots et longueur moyenne des phrases",
    "Ratio type/token (variété du vocabulaire)",
    "Compte les mots dans toutes les langues, lettres accentuées et textes sans espaces compris",
    "Mot le plus long et mot le plus court",
    "Temps de lecture à 200 mots par minute",
    "Fréquences des 15 lettres et chiffres les plus courants",
    "Mise à jour pendant la saisie, dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Analyser un texte">
        <P>
          Tapez ou collez votre texte dans <strong>Saisissez le texte à analyser</strong>. Les
          statistiques apparaissent sous la zone dès qu&apos;il y a du texte et se mettent à jour
          à chaque frappe ; il n&apos;y a aucun bouton à cliquer. Elles sont regroupées en trois
          blocs :
        </P>
        <List>
          <Item>
            <strong>Comptages de base</strong> : Caractères, Caractères (sans espaces), Lignes et
            Paragraphes.
          </Item>
          <Item>
            <strong>Statistiques des mots</strong> : Total des mots, Mots uniques, Longueur
            moyenne des mots, Ratio type/token, Mot le plus long, Mot le plus court, Longueur
            moyenne des phrases et Temps de lecture.
          </Item>
          <Item>
            <strong>Distribution de fréquence des caractères</strong> : les 15 lettres et chiffres
            les plus courants, chacun avec une barre, son nombre d&apos;occurrences et sa part
            parmi toutes les lettres et tous les chiffres.
          </Item>
        </List>
        <P>Voici ce que l&apos;outil indique pour un court texte de deux paragraphes :</P>
        <Pre label="Saisissez le texte à analyser">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Statistiques du texte d'exemple"
          head={["Métrique", "Valeur"]}
          rows={[
            ["Caractères", "81"],
            ["Caractères (sans espaces)", "66"],
            ["Lignes", "3"],
            ["Paragraphes", "2"],
            ["Total des mots", "15"],
            ["Mots uniques", "12"],
            ["Longueur moyenne des mots", "4.20"],
            ["Ratio type/token", "80.0%"],
            ["Mot le plus long", "paragraph (9 caractères)"],
            ["Mot le plus court", "a (1 caractère)"],
            ["Longueur moyenne des phrases", "5.0 mots"],
            ["Temps de lecture", "1 minute"],
            ["Lettres les plus fréquentes", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Comment chaque nombre est compté">
        <Table
          caption="Règles de comptage"
          head={["Métrique", "Règle"]}
          rows={[
            ["Caractères", "Chaque caractère tel que vous le voyez, espaces et sauts de ligne compris ; un emoji compte pour 1"],
            ["Caractères (sans espaces)", "Les caractères moins les espaces, les tabulations et les sauts de ligne"],
            ["Lignes", "Les sauts de ligne plus un, donc un saut de ligne final ajoute une ligne vide"],
            ["Paragraphes", "Les blocs séparés par au moins une ligne vide"],
            ["Mots", "Segmentation Unicode en mots : lettres et chiffres dans n'importe quelle écriture, les apostrophes, tirets et points décimaux restant à l'intérieur du mot"],
            ["Mots uniques", "Mots distincts, sans tenir compte de la casse : The et the sont un seul mot"],
            ["Phrases", "Segmentation Unicode en phrases, donc 3.14, e.g. et les titres comme Mr. et Dr. ne terminent pas une phrase"],
            ["Temps de lecture", "Le nombre total de mots divisé par 200, arrondi à la minute supérieure"],
            ["Fréquence des caractères", "Lettres et chiffres dans n'importe quelle écriture, sans distinction de casse, les 15 premiers"],
          ]}
        />
        <P>
          Le <strong>Ratio type/token</strong> est le nombre de mots uniques (types) divisé par
          le nombre total de mots (tokens), exprimé en pourcentage. C&apos;est une mesure simple
          de la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">diversité lexicale</Ext>, à
          ne pas confondre avec la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">densité lexicale</Ext>, qui
          compte les mots de contenu (noms, verbes, adjectifs) par rapport à l&apos;ensemble des
          mots. Le ratio baisse à mesure que le texte s&apos;allonge, car les mots courants se
          répètent : 201 copies du même mot donnent 0,5 %. Ne le comparez qu&apos;entre des
          textes de longueur similaire.
        </P>
      </Section>

      <Section title="Mots, phrases et caractères dans toutes les langues">
        <P>
          Les mots et les phrases sont trouvés avec les règles de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentation de texte Unicode</Ext>{" "}
          qu&apos;utilisent les navigateurs pour la sélection de mots et les retours à la ligne,
          via{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Les caractères sont comptés de la même façon, comme les caractères que voit un
          lecteur. Quelques exemples :
        </P>
        <Table
          caption="Comment les entrées courantes sont comptées"
          head={["Entrée", "Résultat", "Pourquoi"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Total des mots 2, Mot le plus long e-mail", "Les apostrophes et les tirets à l'intérieur d'un mot le gardent entier"],
            [<C key="i">café</C>, "Total des mots 1, Mot le plus long café (4 caractères)", "Les lettres accentuées sont des lettres, qu'elles soient saisies précomposées ou avec un accent combinant"],
            [<C key="i">Привет мир</C>, "Total des mots 2, Temps de lecture 1 minute", "Toutes les écritures comptent"],
            [<C key="i">你好世界，我是学生</C>, "Total des mots 4", "Le chinois, le japonais et le thaï sont découpés en mots sans espaces"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Total des mots 5, Longueur moyenne des phrases 5.0 mots", "Un point décimal ou une abréviation ne termine pas une phrase"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Total des mots 7, Longueur moyenne des phrases 3.5 mots", "Les titres comme Mr. et Dr. ne terminent pas une phrase"],
            [<C key="i">😀 👍🏽</C>, "Caractères 3, Caractères (sans espaces) 2", "Un emoji, même avec une couleur de peau, est un seul caractère"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Lignes 3", "Le saut de ligne final commence une troisième ligne"],
          ]}
        />
        <P>
          Comme les caractères sont comptés tels qu&apos;ils apparaissent à l&apos;écran, les
          nombres peuvent être inférieurs à la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            propriété length des String
          </Ext>{" "}
          de JavaScript ou à une limite HTML <C>maxlength</C>, qui comptent des unités de code
          UTF-16, où un emoji en occupe 2 ou plus. La détection des phrases connaît les
          abréviations anglaises courantes ; une abréviation inhabituelle suivie d&apos;une
          majuscule peut quand même commencer une nouvelle phrase.
        </P>
      </Section>

      <Section title="Temps de lecture">
        <P>
          Le temps de lecture suppose 200 mots par minute et arrondit toujours à la minute
          supérieure, donc de 1 à 200 mots affichent <strong>1 minute</strong> et 201 mots
          affichent <strong>2 minutes</strong>. Un texte sans mot comptable affiche{" "}
          <strong>0 minutes</strong>. Les lecteurs adultes en anglais lisent généralement les
          textes documentaires un peu plus vite que 200 mots par minute, donc considérez ce
          chiffre comme une estimation prudente pour un article de blog ou un README, pas comme
          une mesure.
        </P>
      </Section>

      <Section title="Outils de texte associés">
        <List>
          <Item>
            Pour un tableau complet de la fréquence de chaque mot, utilisez le{" "}
            <ToolLink id="word-frequency" locale="fr">compteur de fréquence des mots</ToolLink>.
          </Item>
          <Item>
            Pour couper un texte à une limite de caractères, utilisez le{" "}
            <ToolLink id="string-truncator" locale="fr">tronqueur de chaîne</ToolLink>.
          </Item>
          <Item>
            Pour trier ou dédoublonner une liste, utilisez le{" "}
            <ToolLink id="line-sorter" locale="fr">trieur de lignes</ToolLink>.
          </Item>
          <Item>
            Pour remplir une mise en page avec un texte d&apos;exemple de longueur connue,
            utilisez le{" "}
            <ToolLink id="lorem-ipsum" locale="fr">générateur de Lorem Ipsum</ToolLink>.
          </Item>
          <Item>
            Pour comparer deux brouillons, utilisez le{" "}
            <ToolLink id="text-comparer" locale="fr">comparateur de textes</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Tout le comptage se fait dans votre navigateur pendant la saisie. L&apos;outil
          n&apos;effectue aucune requête réseau avec votre texte et ne le stocke pas, donc les
          brouillons, les contrats et les documents internes restent sur votre appareil.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment compter les mots et les caractères d'un texte ?",
      answer:
        "Collez le texte dans Saisissez le texte à analyser. Caractères, Caractères (sans espaces), Lignes, Paragraphes et Total des mots apparaissent immédiatement sous la zone et se mettent à jour pendant que vous modifiez le texte.",
    },
    {
      question: "Comment le temps de lecture est-il calculé ?",
      answer:
        "Le nombre total de mots est divisé par 200 mots par minute et arrondi à la minute supérieure, donc tout texte de 1 à 200 mots se lit en 1 minute.",
    },
    {
      question: "Qu'est-ce que le ratio type/token ?",
      answer:
        "C'est le nombre de mots uniques divisé par le nombre total de mots, affiché en pourcentage, une mesure de la variété du vocabulaire. Il baisse à mesure que le texte s'allonge, donc ne le comparez qu'entre des textes de longueur similaire.",
    },
    {
      question: "Pourquoi mon nombre de mots diffère-t-il de celui de mon traitement de texte ?",
      answer:
        "Cet outil utilise la segmentation Unicode en mots plutôt qu'un découpage sur les espaces, donc la ponctuation, les tirets et les symboles isolés ne sont pas des mots, tandis que don't et e-mail comptent chacun pour un mot. Le texte chinois et japonais est découpé en mots du dictionnaire, alors que certains traitements de texte comptent chaque caractère comme un mot.",
    },
    {
      question: "Comment les emoji sont-ils comptés ?",
      answer:
        "Comme un caractère chacun. L'outil compte les caractères que vous voyez (grapheme clusters), donc un emoji, un drapeau ou un emoji avec une couleur de peau compte une fois, même si la propriété length des String en JavaScript le compte comme deux ou plus.",
    },
  ],
};
