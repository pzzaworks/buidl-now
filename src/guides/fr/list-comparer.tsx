import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparateur de listes : trouver les différences entre deux listes",
  features: [
    "Éléments uniquement dans la liste 1, uniquement dans la liste 2 et dans les deux listes",
    "Un élément par ligne, espaces de début et de fin supprimés, lignes vides ignorées",
    "Doublons affichés une seule fois dans chaque résultat",
    "Nombre d'éléments pour chaque résultat",
    "Copie de chaque résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Comparer deux listes">
        <P>
          Collez une liste dans <strong>Liste 1</strong> et une autre dans{" "}
          <strong>Liste 2</strong>, un élément par ligne, puis cliquez sur{" "}
          <strong>Comparer les listes</strong>. Vous obtenez trois résultats, chacun avec son
          nombre d&apos;éléments et un bouton de copie :{" "}
          <strong>Uniquement dans la liste 1</strong>,{" "}
          <strong>Uniquement dans la liste 2</strong> et{" "}
          <strong>Dans les deux listes</strong>.
        </P>
        <P>Les règles sont simples et exactes :</P>
        <List>
          <Item>
            Chaque ligne est un élément. Les espaces et tabulations en début et en fin de ligne
            sont supprimés.
          </Item>
          <Item>Les lignes vides sont ignorées.</Item>
          <Item>
            La correspondance est exacte et sensible à la casse : <C>Bob@example.com</C> et{" "}
            <C>bob@example.com</C> sont des éléments différents.
          </Item>
          <Item>
            Les doublons sont retirés des résultats. Chaque résultat affiche un élément une seule
            fois, dans l&apos;ordre de sa première apparition dans sa liste (Dans les deux listes
            suit l&apos;ordre de la liste 1).
          </Item>
        </List>
        <P>
          La comparaison s&apos;exécute dans votre navigateur ; l&apos;outil n&apos;envoie ni
          n&apos;enregistre vos listes.
        </P>
      </Section>

      <Section title="Comparer deux listes en 3 étapes">
        <List ordered>
          <Item>Collez la première liste dans Liste 1, un élément par ligne.</Item>
          <Item>Collez la deuxième liste dans Liste 2.</Item>
          <Item>
            Cliquez sur <strong>Comparer les listes</strong>, puis copiez le résultat dont vous
            avez besoin avec l&apos;icône de copie à côté de son titre.{" "}
            <strong>Réinitialiser</strong> vide les deux listes.
          </Item>
        </List>
      </Section>

      <Section title="Uniquement dans la liste 1, uniquement dans la liste 2, dans les deux">
        <P>
          Les trois résultats sont des opérations ensemblistes de base. Si A est la liste 1 et B
          la liste 2, <strong>Uniquement dans la liste 1</strong> est la différence A moins B,{" "}
          <strong>Uniquement dans la liste 2</strong> est B moins A, et{" "}
          <strong>Dans les deux listes</strong> est l&apos;intersection de A et B. Les deux
          résultats « uniquement » forment ensemble la différence symétrique : tous les éléments
          qui se trouvent dans exactement une des deux listes.
        </P>
        <Pre label="Exemple">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          Dans un diagramme de Venn, <C>apple</C> se trouve uniquement dans le cercle de gauche,{" "}
          <C>grape</C> uniquement dans celui de droite, et <C>banana</C> et <C>orange</C> dans la
          zone commune.
        </P>
      </Section>

      <Section title="Usages courants">
        <P>
          Cas typiques : trouver quels abonnés à la newsletter manquent dans un export du CRM,
          quels SKU figurent dans le rapport de l&apos;entrepôt mais pas dans la boutique, ou
          quels noms d&apos;utilisateur ont rejoint ou quitté un groupe entre deux exports. Voici
          une liste d&apos;e-mails avec le désordre habituel, une espace en trop, une répétition
          et une casse différente :
        </P>
        <Pre label="Listes d'e-mails">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          Le doublon indenté de <C>alice@example.com</C> est nettoyé et affiché une seule fois,
          mais <C>Bob@example.com</C> et <C>bob@example.com</C> ne correspondent pas, car leur
          casse diffère. Consultez les conseils ci-dessous pour corriger cela.
        </P>
        <SubSection title="Comparer des colonnes Excel ou Google Sheets">
          <P>
            Sélectionnez une colonne dans votre tableur, copiez-la et collez-la dans Liste 1 ;
            faites de même avec l&apos;autre colonne pour Liste 2. Chaque cellule arrive sur sa
            propre ligne, et les fins de ligne Windows sont gérées puisque chaque ligne est
            nettoyée. Copiez une colonne à la fois : si vous copiez plusieurs colonnes, chaque
            rangée est collée sur une seule ligne avec des tabulations entre les cellules, et toute
            la rangée devient un seul élément.
          </P>
        </SubSection>
        <SubSection title="Comparer des listes d'adresses de wallets">
          <P>
            Comparer une allowlist aux détenteurs d&apos;un token ou aux bénéficiaires d&apos;un
            airdrop fonctionne de la même manière, avec un piège. Les adresses Ethereum sont
            souvent écrites au format{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">checksum EIP-55</Ext> en casse
            mixte, alors que beaucoup d&apos;exports utilisent des minuscules.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> et sa forme en minuscules sont la
            même adresse mais un texte différent : elles ne correspondent donc pas. Convertissez
            d&apos;abord les deux listes en minuscules avec le{" "}
            <ToolLink id="case-converter" locale="fr">
              convertisseur de casse
            </ToolLink>
            . Pour vérifier ou produire la forme avec checksum d&apos;une adresse donnée, utilisez
            l&apos;
            <ToolLink id="address-checksum" locale="fr">
              outil de checksum d&apos;adresse
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Conseils pour des résultats propres">
        <Table
          caption="Problèmes fréquents et solutions"
          head={["Problème", "Solution"]}
          rows={[
            [
              "Même élément avec une casse différente",
              <>
                <ToolLink id="case-converter" locale="fr">
                  Uniformisez la casse
                </ToolLink>{" "}
                des deux listes au préalable
              </>,
            ],
            [
              "Liste séparée par des virgules sur une seule ligne",
              "Remplacez d'abord chaque virgule par un saut de ligne dans votre éditeur ; une ligne entière compte comme un seul élément",
            ],
            [
              "Résultats nécessaires par ordre alphabétique",
              <>
                Collez le résultat dans le{" "}
                <ToolLink id="line-sorter" locale="fr">
                  trieur de lignes
                </ToolLink>
              </>,
            ],
            [
              "Doublons dans une même liste",
              <>
                Les résultats sont déjà dédoublonnés ; pour nettoyer une seule liste, utilisez{" "}
                <ToolLink id="remove-duplicates" locale="fr">
                  Supprimer les doublons
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Seules les espaces aux extrémités d&apos;une ligne sont supprimées. Les espaces à
          l&apos;intérieur d&apos;un élément comptent toujours : <C>New  York</C> avec deux
          espaces ne correspond pas à <C>New York</C>.
        </P>
      </Section>

      <Section title="Comparer des listes ou comparer des textes">
        <P>
          Le comparateur de listes ignore l&apos;ordre et la position : il vérifie seulement si
          un élément existe dans l&apos;autre liste. C&apos;est ce qu&apos;il vous faut pour des
          ensembles d&apos;éléments comme des e-mails, des ID ou des adresses. Quand l&apos;ordre
          compte, par exemple pour deux versions d&apos;un document, d&apos;un contrat ou
          d&apos;un fichier de configuration, utilisez l&apos;
          <ToolLink id="text-comparer" locale="fr">
            outil de comparaison de textes où l&apos;ordre compte
          </ToolLink>
          , qui met en évidence sur place les mots ou caractères ajoutés et supprimés.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment comparer deux listes et trouver les différences ?",
      answer:
        "Collez chaque liste dans son champ, un élément par ligne, et cliquez sur Comparer les listes. Uniquement dans la liste 1 et Uniquement dans la liste 2 affichent les éléments absents de l'autre liste, chacun avec un compteur et un bouton de copie.",
    },
    {
      question: "Comment trouver les éléments présents dans les deux listes ?",
      answer:
        "Après avoir cliqué sur Comparer les listes, le résultat Dans les deux listes affiche chaque élément présent dans les deux listes, une seule fois, dans l'ordre de la liste 1. C'est l'intersection des deux listes.",
    },
    {
      question: "La comparaison est-elle sensible à la casse ?",
      answer:
        "Oui. Les éléments doivent correspondre exactement : Apple et apple sont donc différents. Si la casse ne doit pas compter, convertissez d'abord les deux listes dans la même casse avec le convertisseur de casse.",
    },
    {
      question: "Puis-je comparer des listes séparées par des virgules ?",
      answer:
        "Pas directement : chaque ligne est un élément, une ligne séparée par des virgules est donc traitée comme un seul élément. Remplacez d'abord les virgules par des sauts de ligne, par exemple avec la fonction rechercher et remplacer de votre éditeur.",
    },
    {
      question: "Comment comparer deux colonnes Excel en ligne ?",
      answer:
        "Copiez une colonne depuis Excel ou Google Sheets et collez-la dans Liste 1, puis collez l'autre colonne dans Liste 2 et cliquez sur Comparer les listes. Chaque cellule devient une ligne ; copiez une colonne à la fois, car une rangée de plusieurs colonnes est traitée comme un seul élément.",
    },
    {
      question: "Les doublons sont-ils supprimés ?",
      answer:
        "Oui, dans les résultats. Si un élément apparaît plusieurs fois dans une liste, il est affiché une seule fois dans le résultat auquel il appartient. Votre saisie n'est pas modifiée.",
    },
  ],
};
