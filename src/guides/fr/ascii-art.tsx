import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Générateur de texte en art ASCII",
  features: [
    "Transformez du texte en bannières ASCII au fil de la saisie",
    "10 polices FIGlet : Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block et Lean",
    "Sortie en texte brut à copier dans du code, des README et des terminaux",
    "Panneau d'aperçu sombre",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Créer de l'art ASCII à partir de texte">
        <P>
          Saisissez un mot ou une courte ligne dans <strong>Saisie de texte</strong> et choisissez
          une police sous <strong>Style de police</strong>. L&apos;art apparaît au fil de la saisie
          dans <strong>Sortie art ASCII</strong>, qui dispose d&apos;un bouton de copie, et une
          seconde fois dans un panneau <strong>Aperçu</strong> en texte clair sur fond sombre, à
          peu près comme dans un terminal. <strong>Réinitialiser</strong> efface le texte et
          revient à la police Standard.
        </P>
        <P>
          La sortie est du texte brut composé de caractères ordinaires du clavier comme <C>_</C>,{" "}
          <C>|</C>, <C>/</C> et <C>#</C>, elle se colle donc partout où s&apos;affiche une police
          à chasse fixe. Voici <C>Hi</C> dans la police Standard, collé dans un commentaire
          JavaScript :
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>Le même mot en Small et en Mini, sous forme de commentaires shell :</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Les polices">
        <P>
          L&apos;art est dessiné par{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, un portage JavaScript
          de <Ext href="http://www.figlet.org/">FIGlet</Ext>, le programme qui crée des bannières
          de texte depuis 1991. Chaque police est un fichier de police FIGlet qui définit chaque
          caractère comme un petit bloc de lignes, avec des règles indiquant comment les lettres
          voisines peuvent se chevaucher. L&apos;outil utilise l&apos;espacement par défaut de
          chaque police.
        </P>
        <Table
          caption="Les dix polices et la hauteur de leur sortie"
          head={["Police", "Aspect", "Lignes pour Hi"]}
          rows={[
            ["Standard", "L'aspect FIGlet classique, dessiné avec | et _", "6"],
            ["Small", "Une version compacte de Standard", "5"],
            ["Mini", "Deux lignes de traits, la plus petite police ici", "4"],
            ["Big", "Une version plus haute de Standard", "8"],
            ["Doom", "Des lettres hautes comme Big, avec des angles biseautés", "8"],
            ["Slant", "Des lettres italiques penchées vers la droite, dessinées avec / et _", "6"],
            ["Banner", "Des lettres dessinées avec des caractères #", "8"],
            ["Block", "Des lettres dessinées avec des traits _|", "8"],
            ["Lean", "Des lettres inclinées dessinées avec des traits _/", "8"],
            ["Script", "Des lettres fines, façon écriture manuscrite", "7"],
          ]}
        />
        <P>
          Le nombre de lignes inclut les lignes vides de remplissage que certaines polices
          ajoutent au-dessus ou en dessous des lettres. Toutes les polices sont plus larges que le
          texte brut, vérifiez donc la largeur d&apos;un texte long avant de le coller dans un
          terminal qui revient à la ligne à 80 colonnes.
        </P>
      </Section>

      <Section title="Caractères qui ne s'affichent pas">
        <P>
          Les polices FIGlet couvrent les caractères ASCII imprimables, et certaines ajoutent
          quelques lettres accentuées. Les caractères qu&apos;une police ne définit pas sont
          ignorés sans erreur :
        </P>
        <List>
          <Item>
            Les emoji disparaissent : dans <C>Hello 😀 World</C>, seuls les deux mots et les
            espaces autour de l&apos;emoji sont dessinés.
          </Item>
          <Item>
            Les symboles hors ASCII, comme <C>€</C> dans la police Standard, ne produisent aucune
            sortie lorsqu&apos;ils constituent la seule saisie.
          </Item>
          <Item>Les écritures non latines comme le cyrillique, le grec ou le chinois ne sont pas dessinées.</Item>
        </List>
        <P>
          Chaque ligne d&apos;art a aussi besoin d&apos;une police à chasse fixe pour
          s&apos;aligner. Avec des polices proportionnelles, comme dans la plupart des messageries
          et traitements de texte, les lettres se désagrègent. Placez l&apos;art dans un bloc de
          code (trois backticks en Markdown) lorsque vous le collez dans un README, une issue ou
          un chat.
        </P>
      </Section>

      <Section title="Où les bannières ASCII sont utilisées">
        <List>
          <Item>
            <strong>Les outils CLI et les serveurs</strong> en affichent une au démarrage avec le
            nom et la version.
          </Item>
          <Item>
            <strong>Les fichiers source</strong> s&apos;en servent comme en-têtes de section dans
            les longs fichiers de configuration ou comme signature en haut d&apos;un contrat ou
            d&apos;un script.
          </Item>
          <Item>
            <strong>Les README</strong> s&apos;en servent comme logo textuel qui fonctionne sans
            images.
          </Item>
          <Item>
            <strong>Les logs</strong> s&apos;en servent pour marquer le début d&apos;un déploiement
            ou d&apos;une série de tests, afin de les retrouver facilement en faisant défiler.
          </Item>
        </List>
        <P>
          Le rendu se fait dans votre navigateur avec des polices intégrées à la page ; le texte
          n&apos;est envoyé nulle part.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="fr">
              Table ASCII
            </ToolLink>{" "}
            pour consulter les codes des caractères.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="fr">
              Générateur de README
            </ToolLink>{" "}
            pour construire le reste du README autour de votre bannière.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="fr">
              Traducteur de code Morse
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="binary-text" locale="fr">
              convertisseur de texte en binaire
            </ToolLink>{" "}
            pour d&apos;autres façons d&apos;écrire du texte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer de l'art ASCII à partir de texte ?",
      answer:
        "Saisissez votre texte, choisissez l'une des 10 polices et copiez le résultat depuis Sortie art ASCII. L'art se met à jour au fil de la saisie.",
    },
    {
      question: "Qu'est-ce que FIGlet ?",
      answer:
        "FIGlet est un programme de 1991 qui dessine de grandes lettres à partir de caractères ordinaires à l'aide de fichiers de police. Cet outil utilise figlet.js, un portage JavaScript, avec 10 polices FIGlet intégrées.",
    },
    {
      question: "Pourquoi certains caractères n'apparaissent-ils pas ?",
      answer:
        "Les polices FIGlet ne définissent que l'ASCII imprimable et quelques lettres supplémentaires. Les emoji, la plupart des symboles hors ASCII et les écritures non latines sont ignorés sans erreur.",
    },
    {
      question: "Pourquoi mon art ASCII semble-t-il cassé après le collage ?",
      answer:
        "L'art ASCII a besoin d'une police à chasse fixe. Collez-le dans un bloc de code ou un terminal ; avec des polices proportionnelles, les colonnes ne sont plus alignées.",
    },
  ],
};
