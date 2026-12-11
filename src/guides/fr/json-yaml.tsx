import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Convertisseur JSON vers YAML, et YAML vers JSON",
  features: [
    "Convertit le JSON en YAML de style bloc pendant la saisie",
    "Reconvertit le YAML en JSON avec une indentation de 2 espaces",
    "Édition dans les deux sens : tapez dans l'un ou l'autre champ",
    "Met entre guillemets les chaînes qui seraient sinon lues comme des nombres, des booléens, null ou des dates",
    "Lecture complète du YAML 1.2 : listes de mappings, style flow, commentaires, chaînes en bloc, ancres et clés de fusion",
    "Messages d'erreur avec ligne et colonne",
    "Bouton d'inversion pour changer de sens et convertir",
  ],
  body: (
    <>
      <Section title="Convertir entre JSON et YAML">
        <P>
          La page comporte deux champs, <strong>JSON</strong> en haut et <strong>YAML</strong> en
          dessous. Tapez ou collez dans l&apos;un ou l&apos;autre et le second se met à jour pendant la
          saisie. Le JSON devient du YAML avec 2 espaces d&apos;indentation par niveau ; le YAML
          devient du JSON mis en forme avec 2 espaces.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Les objets deviennent des blocs <C>key: value</C> indentés et les tableaux des listes
          d&apos;éléments <C>- </C>. Un objet dans un tableau commence sur la ligne du tiret :
        </P>
        <Pre label="Tableau d'objets">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Le bouton rond entre les champs, <strong>Inverser</strong>, change de sens : le champ YAML
          passe en haut, et le JSON en dessous est reconverti à partir de ce YAML. Cliquez de nouveau
          pour remettre le JSON en haut. Les deux champs restent modifiables dans les deux cas.
        </P>
      </Section>

      <Section title="JSON et YAML en bref">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> utilise des accolades, des
          crochets et des chaînes entre guillemets. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>{" "}
          décrit les mêmes données avec de l&apos;indentation et a été conçu comme un sur-ensemble de
          JSON, si bien que la plupart des parseurs YAML lisent aussi le JSON. Le YAML de style bloc
          est ce que l&apos;on écrit généralement à la main dans les fichiers de configuration. Le
          tableau montre la correspondance des principaux éléments :
        </P>
        <Table
          caption="JSON et YAML écrit par cet outil"
          head={["JSON", "YAML écrit par l'outil"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Les chaînes gardent leur type">
        <P>
          Les chaînes simples sont écrites sans guillemets. Une chaîne qu&apos;un parseur YAML lirait
          comme autre chose, ou qui contient de la syntaxe YAML, est écrite entre guillemets simples
          pour rester une chaîne quand le YAML est relu :
        </P>
        <Pre label="Chaînes qui ont besoin de guillemets">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> serait sinon le nombre 1, et <C>&apos;yes&apos;</C> et{" "}
            <C>&apos;2024-01-01&apos;</C> sont entre guillemets parce que les parseurs YAML 1.1,
            encore utilisés par de nombreux outils, les lisent comme un booléen et une date.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> est entre guillemets parce qu&apos;un deux-points suivi d&apos;une
            espace commencerait un nouveau mapping.
          </Item>
          <Item>
            Les chaînes, tableaux et objets vides sont écrits <C>&apos;&apos;</C>, <C>[]</C> et{" "}
            <C>{`{}`}</C>, pour qu&apos;ils ne deviennent pas <C>null</C>.
          </Item>
        </List>
        <P>Une chaîne avec des retours à la ligne devient un bloc littéral :</P>
        <Pre label="Chaîne multiligne">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Un JSON invalide affiche le message du parseur du navigateur, par exemple{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          pour <C>{`{"name": "Ada",}`}</C> dans les navigateurs basés sur Chromium.
        </P>
      </Section>

      <Section title="Lire du YAML">
        <P>
          Le sens YAML vers JSON utilise un parseur YAML 1.2 complet (js-yaml avec le schéma core).
          Les listes de mappings, les collections flow et les commentaires après une valeur
          fonctionnent tous :
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Chaînes en bloc, ancres et clés de fusion">
          <P>
            <C>|</C> conserve les retours à la ligne et <C>&gt;</C> replie les lignes en une seule,
            donc <C>folded: &gt;</C> sur les lignes <C>one</C> et <C>two</C> donne{" "}
            <C>&quot;one two\n&quot;</C> tandis que <C>literal: |</C> donne{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Les ancres, les alias et les clés de fusion{" "}
            <C>&lt;&lt;</C>, courants dans les fichiers Docker Compose et de CI, sont résolus :
          </P>
          <Pre label="Clé de fusion">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Comment les valeurs sont typées">
          <List>
            <Item>
              Les guillemets ne sont retirés qu&apos;autour d&apos;une valeur entière, donc{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> donne <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Les nombres sans guillemets sont des nombres : <C>version: 1.10</C> donne <C>1.1</C>.
              Mettez-le entre guillemets, <C>&quot;1.10&quot;</C>, pour conserver le texte.
            </Item>
            <Item>
              Le schéma core de YAML 1.2 est utilisé, donc <C>yes</C>, <C>no</C>, <C>on</C> et{" "}
              <C>off</C> restent des chaînes, et les dates comme <C>2024-01-01</C> restent des
              chaînes au lieu d&apos;être converties en horodatages.
            </Item>
            <Item>
              <C>.inf</C> et <C>.nan</C> n&apos;ont pas d&apos;équivalent JSON et deviennent{" "}
              <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Erreurs">
          <P>
            Les erreurs de syntaxe indiquent la ligne et la colonne, avec les lignes fautives
            affichées en dessous. Une clé répétée dans le même mapping est une erreur, comme
            l&apos;exige la spécification YAML : <C>a: 1</C> suivi de <C>a: 2</C> donne{" "}
            <C>Ligne 2, colonne 1 : duplicated mapping key</C>. Le champ JSON contient une seule
            valeur, donc un fichier contenant plusieurs documents séparés par <C>---</C> donne{" "}
            <C>expected a single document in the stream, but found more</C> ; le{" "}
            <ToolLink id="yaml-validator" locale="fr">
              validateur YAML
            </ToolLink>{" "}
            lit ce type de fichier comme un tableau.
          </P>
        </SubSection>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Les deux sens s&apos;exécutent dans votre navigateur. L&apos;outil n&apos;envoie aucune
          requête réseau avec votre saisie et ne la stocke pas : les fichiers de configuration
          contenant des noms d&apos;hôtes ou des réglages internes restent sur votre appareil.
          Retirez tout de même les secrets, comme les clés d&apos;API, d&apos;un fichier avant de le
          coller où que ce soit sur un ordinateur partagé.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="fr">
              Formateur JSON
            </ToolLink>{" "}
            valide et met en forme le côté JSON.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="fr">
              Validateur YAML
            </ToolLink>{" "}
            vérifie un fichier YAML, y compris les fichiers contenant plusieurs documents.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="fr">
              TOML vers JSON
            </ToolLink>{" "}
            couvre l&apos;autre format de configuration courant.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="fr">
              XML vers JSON
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="csv-json" locale="fr">
              CSV vers JSON
            </ToolLink>{" "}
            convertissent des données depuis d&apos;autres formats.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="fr">
              Comparateur de texte
            </ToolLink>{" "}
            montre ce qui a changé entre deux versions d&apos;une configuration.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du JSON en YAML ?",
      answer:
        "Collez le JSON dans le champ JSON. Le champ YAML se remplit pendant la saisie, avec une indentation de 2 espaces, les objets en blocs key: value et les tableaux en listes à tirets. Les chaînes qui changeraient de type, comme \"1.0\" ou \"yes\", sont mises entre guillemets.",
    },
    {
      question: "Puis-je convertir du YAML en JSON avec cet outil ?",
      answer:
        "Oui. Tapez ou collez du YAML dans le champ YAML, ou cliquez sur Inverser pour le placer en haut. L'outil utilise un parseur YAML 1.2 complet, donc les listes de mappings, le style flow comme [a, b], les commentaires, les chaînes en bloc | et >, les ancres et les clés de fusion fonctionnent tous. Les clés en double et les erreurs de syntaxe sont signalées avec leur ligne et leur colonne.",
    },
    {
      question: "Pourquoi ma chaîne est-elle entre guillemets dans le YAML ?",
      answer:
        "Sans guillemets, un parseur YAML la lirait comme un autre type ou comme de la syntaxe YAML : \"1.0\" comme un nombre, \"yes\" comme un booléen en YAML 1.1, \"2024-01-01\" comme une date, \"a: b\" comme un mapping imbriqué. Les guillemets la gardent sous forme de chaîne quand le YAML est relu.",
    },
    {
      question: "YAML est-il un sur-ensemble de JSON ?",
      answer:
        "YAML 1.2 a été conçu pour qu'un JSON valide soit aussi un YAML valide, si bien que la plupart des parseurs YAML peuvent lire directement du JSON. Convertir en YAML de style bloc est surtout une question de lisibilité.",
    },
  ],
};
