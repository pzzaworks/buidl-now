import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Tronqueur de chaîne : raccourcir un texte avec des points de suspension",
  features: [
    "Tronque le texte à une longueur maximale, marque de troncature comprise",
    "Marque de troncature à la fin, au milieu ou au début",
    "Limites de mots facultatives, pour ne pas couper les mots en deux",
    "Caractères de troncature personnalisés, comme …",
    "Longueurs d'entrée et de sortie affichées en direct, un emoji comptant pour un caractère",
    "Copie du résultat en un clic",
  ],
  body: (
    <>
      <Section title="Tronquer une chaîne">
        <P>
          Collez du texte dans <strong>Entrée de texte</strong> et réglez{" "}
          <strong>Longueur maximale</strong> (50 par défaut). Le résultat apparaît dans{" "}
          <strong>Texte tronqué</strong> pendant la saisie, et une ligne au-dessus des options
          affiche la longueur d&apos;entrée et la longueur de sortie en caractères. Un texte qui
          tient déjà dans la limite est renvoyé inchangé.
        </P>
        <P>Les autres réglages :</P>
        <List>
          <Item>
            <strong>Caractère(s) de troncature</strong> : ce qui marque la coupure, <C>...</C> par
            défaut. Vous pouvez utiliser le caractère unique <C>…</C> (U+2026) pour économiser
            deux caractères, ou n&apos;importe quel autre marqueur. Un champ vide revient à{" "}
            <C>...</C>.
          </Item>
          <Item>
            <strong>Position de la troncature</strong> : <strong>Fin</strong> garde le début,{" "}
            <strong>Début</strong> garde la fin, et <strong>Milieu</strong> garde les deux
            extrémités.
          </Item>
          <Item>
            <strong>Respecter les limites de mots (éviter de couper les mots)</strong>, activé par
            défaut, déplace la coupure sur un espace pour qu&apos;aucun mot ne soit coupé.
          </Item>
        </List>
        <P>
          La marque de troncature compte dans la limite, donc une Longueur maximale de 20 donne
          toujours au plus 20 caractères, marqueur compris. <strong>Réinitialiser</strong> efface
          le texte et rétablit toutes les valeurs par défaut.
        </P>
      </Section>

      <Section title="Fin, milieu et début comparés">
        <P>
          Toutes les lignes ci-dessous raccourcissent{" "}
          <C>The quick brown fox jumps over the lazy dog</C> (43 caractères) à une Longueur
          maximale de 20 avec le <C>...</C> par défaut :
        </P>
        <Table
          caption="Résultats de troncature selon la position et le réglage des limites de mots"
          head={["Position", "Limites de mots", "Résultat", "Longueur"]}
          rows={[
            ["Fin", "Activé", <C key="r">The quick brown...</C>, "18"],
            ["Fin", "Désactivé", <C key="r">The quick brown f...</C>, "20"],
            ["Milieu", "Activé ou désactivé", <C key="r">The quick...lazy dog</C>, "20"],
            ["Début", "Activé", <C key="r">...the lazy dog</C>, "15"],
            ["Début", "Désactivé", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Avec les limites de mots activées, le résultat peut être plus court que la limite :
          l&apos;outil sacrifie quelques caractères plutôt que de laisser traîner un{" "}
          <C>f...</C>. Il ne déplace la coupure que lorsqu&apos;un espace est raisonnablement
          proche. À la fin, le dernier espace doit se situer au-delà des premiers 30 % de la
          limite ; sinon, le mot est coupé là où tombe la limite, donc un mot très long ou une URL
          est quand même tronqué.
        </P>
        <P>
          Avec <C>…</C> comme marque de troncature, le résultat Fin devient{" "}
          <C>The quick brown…</C>, soit 16 caractères.
        </P>
      </Section>

      <Section title="Quand utiliser chaque position">
        <List>
          <Item>
            <strong>Fin</strong> pour les titres, les aperçus, les meta descriptions et les
            cellules de tableau, où le début porte le sens.
          </Item>
          <Item>
            <strong>Milieu</strong> pour les identifiants dont les deux extrémités comptent, comme
            les chemins de fichiers, les hashs de transaction et les adresses de wallet.
          </Item>
          <Item>
            <strong>Début</strong> pour les valeurs dont la fin compte le plus, comme la fin
            d&apos;un long chemin ou d&apos;une ligne de log.
          </Item>
        </List>
        <P>
          Une adresse Ethereum de 42 caractères raccourcie au milieu à 13 caractères garde le
          préfixe <C>0x</C> avec trois caractères de plus, et les cinq derniers :
        </P>
        <Pre label="Adresse, puis Milieu à une Longueur maximale de 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Quand vous affichez une adresse raccourcie, gardez la valeur complète disponible pour
          la copie, et comparez plus que les caractères visibles avant d&apos;envoyer des fonds.
          Les adresses sosies sont construites pour correspondre aux premiers et derniers
          caractères.
        </P>
      </Section>

      <Section title="Cas particuliers">
        <List>
          <Item>
            <strong>Les emoji et les lettres accentuées comptent pour un caractère.</strong> Les
            longueurs sont comptées en caractères tels que vous les voyez (grapheme clusters,
            trouvés avec{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), et non en unités de code UTF-16, donc <C>Hi 😀😀😀 there</C> s&apos;affiche comme
            12 caractères, et une coupure ne tombe jamais au milieu d&apos;un emoji. À une
            Longueur maximale de 7, en Fin, avec les limites de mots désactivées, il devient{" "}
            <C>Hi 😀...</C>. Un emoji de famille comme <C>👨‍👩‍👧</C>, construit à partir de
            plusieurs points de code, compte aussi pour un et est gardé ou supprimé en entier :{" "}
            <C>👨‍👩‍👧 family photo</C> à une Longueur maximale de 6 donne <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>Le résultat ne dépasse jamais la Longueur maximale.</strong> Quand la limite
            n&apos;est pas plus longue que la marque de troncature, il n&apos;y a pas de place
            pour le texte, donc la marque elle-même est coupée à la limite, comme le fait CSS{" "}
            <C>text-overflow</C> : une Longueur maximale de 2 donne <C>..</C> et 3 donne{" "}
            <C>...</C>. En mode Milieu, un caractère impair va au début, donc une Longueur
            maximale de 4 donne <C>T...</C> et 5 donne <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 ou une Longueur maximale vide signifie 50.</strong> Le champ revient à sa
            valeur par défaut au lieu de produire une chaîne vide.
          </Item>
          <Item>
            <strong>Les limites en octets sont différentes.</strong> Les colonnes de base de
            données, les segments SMS et certaines API limitent des octets, pas des caractères.
            En UTF-8, les lettres accentuées prennent 2 octets et les emoji 4, donc une chaîne de
            50 caractères peut dépasser largement 50 octets.
          </Item>
        </List>
      </Section>

      <Section title="Tronquer en code et en CSS">
        <P>Pour l&apos;affichage uniquement, CSS peut ajouter les points de suspension sans modifier le texte :</P>
        <Pre label="CSS (une seule ligne)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Voir{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow sur MDN
          </Ext>
          . Tronquez la chaîne elle-même quand la limite fait partie des données, par exemple un
          titre de page, une notification ou un champ avec une longueur maximale.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          La troncature s&apos;exécute dans votre navigateur pendant la saisie. L&apos;outil
          n&apos;envoie ni ne stocke votre texte.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="fr">Comptez les caractères, les mots et les lignes</ToolLink>{" "}
            avant de choisir une limite.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="fr">Générez un slug d&apos;URL</ToolLink> à
            partir d&apos;un titre.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="fr">Réduisez les espaces superflus</ToolLink>{" "}
            d&apos;abord, pour que les espaces n&apos;épuisent pas la limite.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="fr">Vérifiez le checksum d&apos;une adresse Ethereum</ToolLink>{" "}
            avant de la raccourcir pour l&apos;affichage.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "La marque de troncature compte-t-elle dans la longueur maximale ?",
      answer:
        "Oui. Avec une Longueur maximale de 20 et les trois points par défaut, au plus 17 caractères de texte sont conservés, donc le résultat ne dépasse jamais 20 caractères. Si la limite n'est pas plus grande que la marque de troncature, la marque elle-même est raccourcie pour tenir.",
    },
    {
      question: "Comment tronquer sans couper les mots en deux ?",
      answer:
        "Laissez Respecter les limites de mots activé. La coupure recule jusqu'à l'espace le plus proche, donc le résultat peut être plus court de quelques caractères que la limite. The quick brown fox jumps over the lazy dog à 20 caractères devient The quick brown... au lieu de The quick brown f...",
    },
    {
      question: "Comment raccourcir une adresse de wallet ou un hash au milieu ?",
      answer:
        "Choisissez Milieu comme position de la troncature et réglez la longueur voulue. Une adresse Ethereum à une Longueur maximale de 13 devient ses cinq premiers et cinq derniers caractères séparés par ..., par exemple 0x71C...8976F.",
    },
    {
      question: "Comment les emoji et les lettres accentuées sont-ils comptés ?",
      answer:
        "Comme un caractère chacun. L'outil compte les grapheme clusters, les caractères que vous voyez, donc un emoji, un drapeau ou une lettre avec un accent combinant compte une fois et n'est jamais coupé en deux. La propriété length des String en JavaScript compte plutôt les unités de code UTF-16 et donne un nombre plus élevé pour les emoji.",
    },
  ],
};
