import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur JSON vers TOON pour les prompts de LLM",
  features: [
    "Convertit le JSON en TOON pendant la saisie, selon la spécification TOON",
    "Tableaux d'objets ayant les mêmes clés écrits sous forme d'un en-tête suivi de lignes de données",
    "Reconvertit n'importe quel document TOON en JSON, avec vérification des longueurs et des lignes",
    "Conserve l'ordre des clés et garde les valeurs entre guillemets comme \"007\" sous forme de chaînes",
    "Bouton d'inversion pour transformer la sortie en entrée et convertir dans l'autre sens",
  ],
  body: (
    <>
      <Section title="Convertir du JSON en TOON">
        <P>
          Collez du JSON dans le champ <strong>JSON</strong> et le champ <strong>TOON</strong> en
          dessous se remplit pendant la saisie. L&apos;inverse fonctionne aussi : tapez du TOON dans
          le champ du bas et le JSON est reconstruit, mis en forme avec 2 espaces. Le bouton rond{" "}
          <strong>Inverser</strong> change de sens : le TOON passe en haut comme entrée, et le JSON en
          dessous est reconverti à partir de ce TOON. Sous les champs,{" "}
          <strong>À propos du format TOON</strong> résume l&apos;idée derrière le format.
        </P>
        <P>
          Le gain le plus important vient des tableaux d&apos;objets qui partagent tous les mêmes
          clés. Au lieu de répéter chaque clé dans chaque objet, les clés sont déclarées une seule
          fois, suivies d&apos;une ligne de valeurs par objet :
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> est le nombre de lignes et <C>{`{id,name,role}`}</C> liste les champs. Le JSON
          ci-dessus fait 84 caractères, même minifié ; la version TOON en fait 50. Les tokens ne sont
          pas des caractères, mais pour un modèle de langage, les clés, guillemets et accolades
          répétés du JSON coûtent des tokens à chaque ligne, et c&apos;est précisément ce que TOON
          supprime.
        </P>
      </Section>

      <Section title="Qu'est-ce que TOON">
        <P>
          TOON, Token-Oriented Object Notation, est un encodage texte du modèle de données JSON
          destiné à transmettre des données structurées aux grands modèles de langage. Il combine une
          indentation à la YAML pour les objets et des lignes à la CSV pour les tableaux uniformes. Le
          format est décrit dans la{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">spécification TOON</Ext>
          , et cet outil convertit avec son implémentation de référence,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, qui suit la
          version 4.4 de la spécification.
        </P>
        <P>
          Le gain dépend de la forme des données. Les longs tableaux d&apos;enregistrements plats
          ayant les mêmes clés rétrécissent le plus. Les objets profondément imbriqués ou les
          tableaux dont chaque élément a des clés différentes y gagnent peu, et pour ceux-là un
          simple JSON minifié peut être tout aussi compact.
        </P>
      </Section>

      <Section title="Comment le JSON devient du TOON">
        <P>
          La forme de chaque valeur découle de sa structure, comme l&apos;exige la spécification. Les
          clés gardent l&apos;ordre qu&apos;elles ont dans le JSON, et les colonnes des tables suivent
          l&apos;ordre des clés du premier objet :
        </P>
        <Pre label="Tableau de premier niveau">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Formes JSON et TOON écrit par cet outil"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: puis - a: 1 et - b: 2`}</C>],
          ]}
        />
        <P>
          Les objets imbriqués sont indentés de 2 espaces, comme en YAML. Un tableau dont les objets
          ont des clés différentes devient une liste avec un élément <C>- </C> par entrée, le premier
          champ figurant sur la ligne du tiret :
        </P>
        <Pre label="Objets aux clés différentes">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Deux autres formes de table économisent de la place sur des enregistrements structurés.
          Quand une colonne contient des objets qui ont tous les mêmes clés, ces clés vont dans
          l&apos;en-tête et la ligne reste plate. Un objet dont les valeurs sont des objets uniformes
          devient une table à clés, signalée par les deux-points de <C>[2:]</C>, avec la clé de
          l&apos;entrée au début de chaque ligne :
        </P>
        <Pre label="Champs imbriqués et lignes à clés">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Les chaînes ne sont mises entre guillemets que si elles seraient sinon lues comme autre
            chose : chaînes vides, chaînes qui ressemblent à un nombre, à <C>true</C>, <C>false</C> ou{" "}
            <C>null</C>, chaînes contenant une virgule, un deux-points, un guillemet, un crochet ou une
            accolade, et chaînes qui commencent par <C>-</C> ou <C>#</C>. Ainsi,{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> donne les lignes{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> et <C>&quot;008&quot;,&quot;&quot;</C>, et{" "}
            <C>{`{"flag":"true"}`}</C> donne <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Un objet JSON vide donne un document TOON vide, comme l&apos;exige la spécification.
          </Item>
        </List>
      </Section>

      <Section title="Reconvertir du TOON en JSON">
        <P>
          Le champ TOON lit n&apos;importe quel document TOON : lignes clé-valeur comme{" "}
          <C>name: Ada</C>, objets imbriqués, tableaux en ligne, listes et les deux formes de table.
          Les nombres sans guillemets, <C>true</C>, <C>false</C> et <C>null</C> deviennent leurs
          types JSON ; tout le reste reste une chaîne.
        </P>
        <Pre label="TOON vers JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Les valeurs entre guillemets restent des chaînes, tout comme les nombres avec un zéro
            initial : les lignes <C>&quot;007&quot;,&quot;a, b&quot;</C> et <C>008,</C> donnent{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> et <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            Le lecteur est strict, comme l&apos;exige la spécification par défaut. Les lignes
            reposent sur une indentation de 2 espaces, et les longueurs déclarées ainsi que la largeur
            des lignes sont vérifiées.
          </Item>
        </List>
        <Table
          caption="Entrées TOON qui échouent et message obtenu"
          head={["Entrée", "Message"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: avec 2 lignes</C>,
              <C key="m">Échec de l&apos;analyse du TOON : Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x sous users[2]{"{id,name}"}:</C>,
              <C key="m">Échec de l&apos;analyse du TOON : Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada puis name: Bob</C>,
              <C key="m">Échec de l&apos;analyse du TOON : Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Privé par défaut">
        <P>
          La conversion s&apos;exécute dans votre navigateur et n&apos;envoie aucune requête réseau :
          les données que vous préparez pour un prompt ne sont envoyées nulle part tant que vous ne les
          collez pas vous-même dans un modèle.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="fr">
              Formateur JSON
            </ToolLink>{" "}
            valide et minifie le JSON, la référence à laquelle comparer TOON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="fr">
              CSV vers JSON
            </ToolLink>{" "}
            transforme les exports de tableur en tableaux d&apos;objets, la forme que TOON compresse le
            mieux.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="fr">
              JSON vers YAML
            </ToolLink>{" "}
            est l&apos;alternative basée sur l&apos;indentation pour les données imbriquées.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="fr">
              Analyseur de texte
            </ToolLink>{" "}
            compte les caractères et les mots du résultat.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce que TOON ?",
      answer:
        "TOON, Token-Oriented Object Notation, est un encodage texte compact des données JSON pour les prompts de modèles de langage. Il écrit les tableaux d'objets ayant les mêmes clés sous forme d'un en-tête qui liste les champs, comme users[2]{id,name,role}:, suivi d'une ligne séparée par des virgules par objet.",
    },
    {
      question: "De combien TOON est-il plus compact que JSON ?",
      answer:
        "Cela dépend des données. Les grands tableaux d'objets plats aux clés identiques rétrécissent le plus, car les clés ne sont écrites qu'une fois. Dans l'exemple de cette page, 84 caractères de JSON minifié deviennent 50 caractères de TOON. Les données imbriquées ou irrégulières gagnent beaucoup moins.",
    },
    {
      question: "Puis-je reconvertir du TOON en JSON ?",
      answer:
        "Oui. Tapez ou collez du TOON dans le champ TOON et le JSON apparaît au-dessus. Le lecteur suit la spécification TOON en mode strict, donc un mauvais nombre de lignes, une ligne avec trop de cellules ou une clé répétée affiche une erreur avec le numéro de ligne.",
    },
    {
      question: "La sortie est-elle compatible avec d'autres parseurs TOON ?",
      answer:
        "Oui. L'outil utilise l'implémentation de référence de la spécification TOON, version 4.4 : la sortie utilise donc la forme d'en-tête standard, conserve l'ordre des clés et écrit les tableaux de valeurs simples en ligne, comme tags[2]: math,poetry.",
    },
  ],
};
