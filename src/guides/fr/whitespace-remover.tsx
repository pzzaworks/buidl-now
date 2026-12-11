import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Suppresseur d'espaces : rogner, réduire ou supprimer les espaces",
  features: [
    "Supprime les espaces en début et en fin de chaque ligne",
    "Supprime tous les espaces, y compris les tabulations et les sauts de ligne",
    "Normalisation : réduit les suites d'espaces et supprime les lignes vides",
    "Gère les tabulations et les espaces insécables",
    "Copie du résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Trois façons de nettoyer les espaces">
        <P>
          Collez votre texte dans <strong>Texte d&apos;entrée</strong> et cliquez sur l&apos;un
          des trois boutons. Chacun repart de votre saisie d&apos;origine, vous pouvez donc les
          essayer l&apos;un après l&apos;autre et comparer. Le résultat apparaît dans{" "}
          <strong>Sortie</strong> avec un bouton de copie ; <strong>Réinitialiser</strong>{" "}
          efface tout.
        </P>
        <Table
          caption="Ce que fait chaque bouton"
          head={["Bouton", "Ce qu'il modifie", "Ce qu'il conserve"]}
          rows={[
            [
              <strong key="b">Rogner les lignes</strong>,
              "Supprime les espaces et les tabulations au début et à la fin de chaque ligne",
              "Les sauts de ligne, les lignes vides et l'espacement à l'intérieur d'une ligne",
            ],
            [
              <strong key="b">Tout supprimer</strong>,
              "Efface chaque caractère d'espacement : espaces, tabulations et sauts de ligne",
              "Uniquement les caractères visibles, accolés les uns aux autres",
            ],
            [
              <strong key="b">Normaliser</strong>,
              "Rogne chaque ligne, transforme toute suite d'espaces en un seul espace et supprime les lignes vides",
              "Une ligne par ligne non vide de l'entrée, avec des espaces simples",
            ],
          ]}
        />
      </Section>

      <Section title="Un exemple pour chaque mode">
        <P>
          L&apos;entrée ci-dessous contient une suite de quatre espaces entre deux mots, des
          espaces en fin de ligne, une ligne vide et une tabulation au début et au milieu de la
          troisième ligne. Pour rendre visibles les caractères invisibles, <C>·</C> marque un
          espace et <C>→</C> une tabulation :
        </P>
        <Pre label="Entrée">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Rogner les lignes">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Tout supprimer">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normaliser">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Rogner les lignes a laissé intacts les quatre espaces et la tabulation intérieure, et a
          conservé la ligne vide. Normaliser a remplacé les deux par un seul espace et supprimé la
          ligne vide. Tout supprimer a tout réuni en un seul mot.
        </P>
      </Section>

      <Section title="Quels caractères comptent comme des espaces">
        <P>
          L&apos;outil utilise la définition propre à JavaScript : <C>trim()</C> pour les
          extrémités des lignes et la classe d&apos;expression régulière <C>\s</C> pour tout le
          reste. Les deux couvrent l&apos;espace, la tabulation, le saut de ligne, le retour
          chariot, le saut de page, la tabulation verticale, l&apos;espace insécable (U+00A0) et
          les autres séparateurs d&apos;espace Unicode. La liste complète figure dans la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">table des espaces blancs d&apos;ECMAScript</Ext>{" "}
          et sur la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            page de MDN sur les classes de caractères
          </Ext>
          .
        </P>
        <P>
          Les espaces insécables expliquent souvent pourquoi un texte copié depuis une page web ou
          un traitement de texte ne correspond pas : ils ressemblent à des espaces normaux
          mais sont un caractère différent. Les trois modes les traitent comme des espaces, donc
          Normaliser transforme deux d&apos;entre eux à la suite en un seul espace simple.
        </P>
        <P>
          L&apos;espace de largeur nulle (U+200B) n&apos;est <strong>pas</strong> un espace en
          JavaScript et reste en place quel que soit le mode. Si une valeur ne correspond toujours
          pas après le nettoyage, un caractère invisible de ce genre en est une cause
          probable ; l&apos;
          <ToolLink id="unicode-escape" locale="fr">outil d&apos;échappement Unicode</ToolLink> le
          rend visible sous la forme{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Quel mode utiliser">
        <List>
          <Item>
            <strong>Rogner les lignes</strong> pour les listes et les valeurs de configuration
            copiées avec une indentation parasite ou des espaces en fin de ligne, lorsque la
            structure des lignes doit rester exactement la même.
          </Item>
          <Item>
            <strong>Normaliser</strong> pour la prose et les paragraphes copiés : les doubles
            espaces, les tabulations et les lignes vides disparaissent, mais les mots restent
            séparés.
          </Item>
          <Item>
            <strong>Tout supprimer</strong> pour les valeurs qui ne doivent jamais contenir
            d&apos;espaces, comme une chaîne hex, un blob Base64 ou une adresse de wallet coupée
            sur plusieurs lignes. Ne l&apos;utilisez pas sur des phrases, car les mots se
            retrouvent collés.
          </Item>
        </List>
        <P>
          Aucun des modes ne traite l&apos;indentation du code de manière intelligente :
          Normaliser et Rogner les lignes suppriment l&apos;indentation en début de ligne, ce qui
          casse du Python ou du YAML. Utilisez plutôt un formateur pour le code.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Les trois opérations s&apos;exécutent dans votre navigateur. L&apos;outil n&apos;effectue
          aucune requête réseau avec votre texte et ne le stocke pas.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="fr">Supprimez les lignes en double</ToolLink>{" "}
            après le rognage, pour que les lignes qui ne différaient que par un espace final se
            fondent en une seule.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="fr">Comptez les caractères et les mots</ToolLink>{" "}
            avant et après le nettoyage.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="fr">Transformez un titre en slug d&apos;URL</ToolLink>,
            ce qui remplace aussi les espaces.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="fr">Changez la casse</ToolLink> du texte nettoyé.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment supprimer les espaces en trop entre les mots ?",
      answer:
        "Collez le texte et cliquez sur Normaliser. Chaque suite d'espaces ou de tabulations devient un seul espace, chaque ligne est rognée et les lignes vides sont supprimées.",
    },
    {
      question: "Comment supprimer tous les espaces, y compris les sauts de ligne ?",
      answer:
        "Cliquez sur Tout supprimer. Cela efface chaque caractère d'espacement, y compris les espaces, les tabulations, les sauts de ligne et les espaces insécables, et réunit le reste sur une seule ligne.",
    },
    {
      question: "Rogner les lignes supprime-t-il les lignes vides ?",
      answer:
        "Non. Rogner les lignes supprime uniquement les espaces au début et à la fin de chaque ligne et conserve les lignes vides. C'est Normaliser qui supprime les lignes vides.",
    },
    {
      question: "Pourquoi mon texte contient-il encore un caractère invisible après le nettoyage ?",
      answer:
        "Il s'agit probablement d'un espace de largeur nulle (U+200B) ou d'un caractère de format similaire. JavaScript ne les compte pas comme des espaces, donc aucun des modes ne les supprime.",
    },
  ],
};
