import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur CSV vers JSON, et JSON vers CSV",
  features: [
    "Convertissez du CSV en tableau JSON d'objets au fil de la saisie",
    "Reconvertissez un tableau JSON d'objets en CSV",
    "Délimiteur virgule, point-virgule ou tabulation",
    "Première ligne comme en-têtes, ou noms générés column1, column2",
    "Champs entre guillemets avec délimiteurs, guillemets doublés et sauts de ligne",
    "Bouton d'inversion pour changer de sens",
  ],
  body: (
    <>
      <Section title="Convertir du CSV en JSON">
        <P>
          Collez du CSV dans le champ <strong>CSV</strong> et un tableau JSON apparaît dans le
          champ <strong>JSON</strong> au fil de la saisie, un objet par ligne, mis en forme avec 2
          espaces. Modifier le champ JSON convertit dans l&apos;autre sens. Deux groupes
          d&apos;options se trouvent au-dessus des champs :
        </P>
        <List>
          <Item>
            <strong>Délimiteur</strong> : <strong>Virgule (,)</strong>,{" "}
            <strong>Point-virgule (;)</strong> ou <strong>Tabulation</strong>. Il s&apos;applique
            dans les deux sens.
          </Item>
          <Item>
            <strong>Première ligne</strong> : <strong>Contient des en-têtes</strong> utilise la
            première ligne comme noms de propriétés ; <strong>Sans en-têtes</strong> la traite
            comme des données et nomme les colonnes <C>column1</C>, <C>column2</C> et ainsi de
            suite.
          </Item>
        </List>
        <P>
          Changer une option relance la conversion à partir du dernier champ modifié. Le bouton
          rond <strong>Inverser</strong> change le sens : le champ du bas passe en haut comme
          source et est converti à nouveau, de sorte que le champ du bas correspond toujours à
          celui du haut. Inverser <C>{`name,note`}</C> et <C>{`Ada," hi, there "`}</C> place le
          tableau JSON en haut et réécrit les deux mêmes lignes CSV en dessous.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Règles de guillemets en CSV">
        <P>
          Le CSV n&apos;a pas de norme stricte, mais la plupart des outils suivent la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext> : un champ qui
          contient le délimiteur ou un guillemet double est entouré de guillemets doubles, et un
          guillemet à l&apos;intérieur est écrit deux fois. Le convertisseur lit et écrit les
          champs de cette façon, comme le montre l&apos;exemple ci-dessus :{" "}
          <C>&quot;Turing, Alan&quot;</C> reste une seule valeur et{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> devient <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          L&apos;option point-virgule sert aux fichiers issus de tableurs dans les langues qui
          utilisent la virgule comme séparateur décimal. Avec <strong>Point-virgule (;)</strong>{" "}
          sélectionné, les virgules décimales restent à l&apos;intérieur de leurs valeurs :
        </P>
        <Pre label="Point-virgule (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Cas limites">
        <Table
          caption="Comment le convertisseur traite les CSV inhabituels"
          head={["Entrée", "Résultat"]}
          rows={[
            ["Toute valeur", <span key="s">Une chaîne, y compris les nombres : <C>&quot;1815&quot;</C></span>],
            ["Espaces autour d'une valeur sans guillemets", "Supprimés"],
            ["Espaces dans une valeur entre guillemets", <span key="q">Conservés : <C>&quot; Ada &quot;</C> reste <C>&quot; Ada &quot;</C></span>],
            ["Ligne avec moins de cellules que l'en-tête", <span key="f">Les cellules manquantes deviennent <C>&quot;&quot;</C></span>],
            ["Ligne avec plus de cellules que l'en-tête", <span key="m">Conservées sous <C>column3</C>, <C>column4</C> et ainsi de suite, selon leur position</span>],
            ["Saut de ligne dans un champ entre guillemets", "Conservé dans la valeur"],
            ["Lignes vides et fins de ligne Windows (CRLF)", "Les lignes vides sont ignorées, CRLF fonctionne comme LF"],
            ["Un guillemet jamais fermé", <C key="u">Guillemet non fermé : le champ entre guillemets qui commence à la ligne 2 ne se termine jamais</C>],
            ["Entrée vide ou composée uniquement d'espaces", <C key="e">L&apos;entrée CSV est vide</C>],
          ]}
        />
        <P>
          Les sauts de ligne comptent pour les exports avec des colonnes de texte libre, comme
          des commentaires ou des adresses. Un champ entre guillemets peut s&apos;étendre sur
          plusieurs lignes et donner quand même une seule valeur :
        </P>
        <Pre label="Saut de ligne entre guillemets">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Les cellules au-delà de l&apos;en-tête ne sont pas supprimées. La ligne <C>1,2,3</C>{" "}
          sous l&apos;en-tête <C>a,b</C> donne <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>,
          donc une ligne avec un délimiteur sans guillemets se remarque au lieu de perdre des
          données en silence. Si un guillemet ouvre un champ sans jamais se fermer, le
          convertisseur s&apos;arrête en indiquant la ligne où le guillemet a commencé, plutôt
          que de lire le reste du fichier comme une seule valeur.
        </P>
      </Section>

      <Section title="Convertir du JSON en CSV">
        <P>
          Collez un tableau JSON d&apos;objets dans le champ JSON. La ligne d&apos;en-tête liste
          toutes les clés trouvées dans n&apos;importe quel objet, dans l&apos;ordre de leur
          première apparition, et les objets sans une clé donnée reçoivent une cellule vide. Les
          valeurs qui contiennent le délimiteur, un guillemet double, un saut de ligne ou des
          espaces à l&apos;une ou l&apos;autre extrémité sont mises entre guillemets, de sorte que
          relire le CSV redonne les mêmes chaînes.
        </P>
        <Pre label="JSON vers CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Les tableaux et objets imbriqués sont écrits sous forme de texte JSON compact dans une
          seule cellule, donc aucune donnée n&apos;est perdue ; relire ce CSV redonne le texte
          JSON sous forme de chaîne. Les éléments de tableau qui ne sont pas des objets, comme{" "}
          <C>[1,&quot;two&quot;,null]</C>, vont dans une colonne <C>value</C> à raison d&apos;une
          ligne chacun, et une valeur vide dans un fichier à une seule colonne est écrite{" "}
          <C>&quot;&quot;</C> pour que la ligne ne soit pas prise pour une ligne vide. Avec{" "}
          <strong>Tabulation</strong> sélectionné, <C>{`[{"name":"Ada","born":1815}]`}</C> donne
          un en-tête séparé par des tabulations <C>name</C>, <C>born</C> et la ligne <C>Ada</C>,{" "}
          <C>1815</C>, qui se colle directement dans les cellules d&apos;un tableur.
        </P>
        <P>
          Une valeur JSON qui n&apos;est pas un tableau affiche{" "}
          <C>Le JSON doit être un tableau d&apos;objets</C>, un tableau vide affiche{" "}
          <C>Le tableau JSON est vide</C>, et un JSON invalide affiche le message de
          l&apos;analyseur du navigateur.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;analyse et la conversion s&apos;exécutent dans votre navigateur. L&apos;outil
          n&apos;envoie ni n&apos;enregistre les données, il convient donc aux exports contenant
          des fiches clients ou des chiffres internes, sur un appareil de confiance.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="fr">JSON vers CSV</ToolLink> est un convertisseur
            à sens unique avec un bouton de conversion et une sortie séparée par des virgules.
          </Item>
          <Item>
            Le <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> valide le JSON
            avant de le convertir, et le{" "}
            <ToolLink id="json-path" locale="fr">chercheur de chemin JSON</ToolLink> extrait le
            tableau d&apos;une réponse plus large.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="fr">JSON vers YAML</ToolLink> et{" "}
            <ToolLink id="json-toon" locale="fr">JSON vers TOON</ToolLink> écrivent les mêmes
            enregistrements dans d&apos;autres formats.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="fr">Supprimer les doublons</ToolLink> et le{" "}
            <ToolLink id="line-sorter" locale="fr">trieur de lignes</ToolLink> nettoient une
            colonne de valeurs.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du CSV en JSON ?",
      answer:
        "Collez le CSV dans le champ CSV. Avec Contient des en-têtes sélectionné, la première ligne fournit les noms de propriétés et chaque ligne suivante devient un objet dans un tableau JSON. Choisissez Point-virgule (;) ou Tabulation si votre fichier utilise un autre délimiteur.",
    },
    {
      question: "Pourquoi les nombres sont-ils des chaînes dans la sortie JSON ?",
      answer:
        "Le CSV n'a pas de types de données, donc le convertisseur garde chaque valeur sous forme de chaîne, par exemple \"1815\". Convertissez en nombres les champs dont vous avez besoin dans votre propre code.",
    },
    {
      question: "Et si mon CSV n'a pas de ligne d'en-tête ?",
      answer:
        "Sélectionnez Sans en-têtes. La première ligne est alors traitée comme des données et les propriétés sont nommées column1, column2 et ainsi de suite, jusqu'à la ligne la plus large.",
    },
    {
      question: "Le convertisseur gère-t-il les virgules et les guillemets dans les valeurs ?",
      answer:
        "Oui. Une valeur entourée de guillemets doubles peut contenir le délimiteur, et deux guillemets doubles à l'intérieur en représentent un seul. Une valeur entre guillemets peut aussi s'étendre sur plusieurs lignes et rester une seule valeur.",
    },
    {
      question: "Puis-je aussi convertir du JSON en CSV ici ?",
      answer:
        "Oui. Collez un tableau JSON d'objets dans le champ JSON. L'en-tête liste toutes les clés de n'importe quel objet, les valeurs manquantes sont vides, les tableaux et objets imbriqués sont écrits sous forme de texte JSON et le délimiteur sélectionné est utilisé. Inverser place le champ JSON en haut.",
    },
  ],
};
