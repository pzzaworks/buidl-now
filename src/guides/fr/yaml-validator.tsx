import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Validateur YAML : vérifier du YAML et le voir en JSON",
  features: [
    "Vérifie le YAML 1.2 et affiche le résultat analysé en JSON",
    "Mappings, listes, listes de mappings et collections flow",
    "Chaînes en bloc littérales et repliées (| et >)",
    "Ancres, alias et clés de fusion <<",
    "Plusieurs documents séparés par --- affichés sous forme de tableau JSON",
    "Clés en double et erreurs de syntaxe signalées avec la ligne et la colonne",
    "Copie du JSON en un clic",
  ],
  body: (
    <>
      <Section title="Valider du YAML">
        <P>
          Collez du YAML dans <strong>Entrée YAML</strong> et cliquez sur{" "}
          <strong>Valider le YAML</strong>. Un bandeau vert <strong>YAML valide</strong> signifie
          que le texte a été analysé, et le résultat apparaît en dessous sous{" "}
          <strong>Analysé en JSON</strong>, indenté avec 2 espaces et prêt à être copié. Un
          bandeau rouge <strong>YAML invalide</strong> s&apos;accompagne d&apos;un message qui
          indique la ligne et la colonne, ainsi que les lignes autour du problème.{" "}
          <strong>Réinitialiser</strong> efface tout.
        </P>
        <Pre label="Entrée YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Analysé en JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Voir le JSON est le moyen le plus rapide de confirmer que le YAML signifie bien ce que
          vous pensez : ici, <C>8080</C> est devenu un nombre, <C>true</C> un booléen et{" "}
          <C>~</C> un null, et l&apos;indentation a fait de <C>host</C>, <C>port</C> et{" "}
          <C>debug</C> des enfants de <C>server</C>.
        </P>
      </Section>

      <Section title="Ce que le validateur comprend">
        <P>
          L&apos;outil analyse avec js-yaml, une implémentation complète de la{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">spécification YAML 1.2</Ext>, en utilisant le
          schéma core plus les clés de fusion <C>&lt;&lt;</C>. Cela couvre ce qu&apos;utilisent
          les manifestes Kubernetes, les workflows GitHub Actions et les fichiers Docker
          Compose :
        </P>
        <List>
          <Item>
            <strong>Listes</strong> : <C>hobbies:</C> suivi de <C>{"  - reading"}</C> et{" "}
            <C>{"  - coding"}</C> donne <C>{`"hobbies": ["reading", "coding"]`}</C>. Les listes
            de mappings, les listes de premier niveau et les listes écrites au même niveau
            d&apos;indentation que leur clé fonctionnent aussi.
          </Item>
          <Item>
            <strong>Collections flow</strong> : <C>tags: [a, b]</C> donne un tableau et{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> un objet.
          </Item>
          <Item>
            <strong>Commentaires</strong> : tout ce qui suit un <C>#</C> précédé d&apos;un
            espace jusqu&apos;à la fin de la ligne est ignoré, donc{" "}
            <C>port: 8080 # comment</C> donne le nombre <C>8080</C>.
          </Item>
          <Item>
            <strong>Chaînes en bloc</strong> : <C>|</C> conserve les sauts de ligne et{" "}
            <C>&gt;</C> replie les lignes en une seule, donc <C>&gt;</C> appliqué aux lignes{" "}
            <C>line one</C> et <C>line two</C> donne <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Ancres et clés de fusion</strong> : <C>&lt;&lt;: *base</C> copie les
            clés du mapping ancré avec <C>&amp;base</C>, et les clés écrites à côté
            l&apos;emportent.
          </Item>
          <Item>
            <strong>Plusieurs documents</strong> : une ligne <C>---</C> commence un nouveau
            document. Un document unique est affiché comme sa valeur JSON ; <C>a: 1</C>,{" "}
            <C>---</C>, <C>b: 2</C> est affiché sous la forme <C>{`[{"a": 1}, {"b": 2}]`}</C>{" "}
            avec la mention <C>2 documents, affichés sous forme de tableau JSON</C>.
          </Item>
        </List>
        <P>
          Toute valeur YAML est un document valide, donc une simple phrase comme{" "}
          <C>just text</C> est valide et s&apos;analyse comme la chaîne{" "}
          <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Messages d'erreur">
        <P>
          Les erreurs proviennent de l&apos;analyseur et sont affichées avec une ligne et une
          colonne numérotées à partir de 1, suivies des lignes autour du problème avec un caret
          sous l&apos;endroit exact. Pour <C>a: 1</C> suivi de <C>a: 2</C> :
        </P>
        <Pre label="YAML invalide">{`Ligne 2, colonne 1 : duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Messages d'erreur courants et leur cause"
          head={["Entrée", "Message"]}
          rows={[
            [
              <>
                <C>a: 1</C>, puis <C>a: 2</C>
              </>,
              <C key="m">Ligne 2, colonne 1 : duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Ligne 1, colonne 5 : bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, puis <C>{" c: 2"}</C>
              </>,
              <C key="m">Ligne 3, colonne 2 : bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Ligne 2, colonne 1 : unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Ligne 2, colonne 1 : unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Ligne 1, colonne 12 : unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Les clés en double sont refusées car la spécification YAML les interdit ; de
          nombreux analyseurs gardent silencieusement la dernière valeur, ce qui masque des
          erreurs dans les longs fichiers de configuration. Un message qui pointe au-delà de la
          fin de la saisie, comme la ligne 2 d&apos;un fichier d&apos;une seule ligne, signifie
          que l&apos;analyseur a atteint la fin alors que quelque chose était encore ouvert,
          généralement un crochet ou un guillemet.
        </P>
      </Section>

      <Section title="Surprises de typage à surveiller">
        <P>
          YAML devine les types d&apos;après l&apos;apparence d&apos;une valeur, et la sortie JSON
          rend ces suppositions visibles. Les valeurs sans guillemets qui ressemblent à des
          nombres deviennent des nombres, ce qui piège souvent avec des valeurs qui sont en
          réalité du texte :
        </P>
        <Table
          caption="Valeurs qui changent de type"
          head={["YAML", "Analysé comme", "Correction"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Les mots comme <C>yes</C>, <C>no</C>, <C>on</C> et <C>off</C> restent ici des chaînes,
          comme en YAML 1.2, et les dates comme <C>2024-01-01</C> restent elles aussi des
          chaînes. Les anciens analyseurs YAML 1.1, encore courants dans certains outils, les
          lisent comme des booléens et des dates, mettez-les donc entre guillemets si un fichier
          est partagé entre plusieurs outils. Les guillemets ne sont retirés qu&apos;autour
          d&apos;une valeur entière : <C>title: &quot;It&apos;s fine&quot;</C> donne{" "}
          <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          L&apos;analyse s&apos;exécute dans votre navigateur. Le YAML n&apos;est ni envoyé ni
          stocké, donc une configuration contenant des noms d&apos;hôte, des ports ou des
          identifiants reste sur votre machine. Retirez malgré tout les vrais secrets avant de
          coller une configuration où que ce soit.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="fr">Convertisseur JSON vers YAML</ToolLink> pour
            convertir dans les deux sens pendant la saisie.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="fr">Formateur JSON</ToolLink> pour valider et
            formater la sortie JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="fr">Convertisseur TOML vers JSON</ToolLink> pour les
            fichiers de configuration TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="fr">Formateur XML</ToolLink> pour les
            configurations XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="fr">Comparateur de textes</ToolLink> pour comparer
            deux versions d&apos;une configuration.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment valider du YAML en ligne ?",
      answer:
        "Collez le YAML et cliquez sur Valider le YAML. S'il est analysé, l'outil affiche YAML valide et le résultat en JSON ; sinon, il affiche YAML invalide avec la ligne et la colonne du problème et les lignes qui l'entourent.",
    },
    {
      question: "Le validateur prend-il en charge les listes YAML ?",
      answer:
        "Oui. Les listes en bloc avec tirets, les listes de mappings, les listes de premier niveau et les listes flow comme [a, b] sont toutes analysées et affichées sous forme de tableaux JSON.",
    },
    {
      question: "Détecte-t-il les clés en double ?",
      answer:
        "Oui. Une clé répétée dans le même mapping est signalée par duplicated mapping key avec sa ligne et sa colonne, car la spécification YAML ne l'autorise pas.",
    },
    {
      question: "Pourquoi mon numéro de version est-il passé de 1.10 à 1.1 ?",
      answer:
        "Un 1.10 sans guillemets ressemble à un nombre, il est donc analysé comme le nombre 1.1. Mettez entre guillemets les valeurs qui sont en réalité du texte, comme les versions, les codes postaux et les chaînes hex.",
    },
    {
      question: "Puis-je valider un fichier contenant plusieurs documents YAML ?",
      answer:
        "Oui. Les documents séparés par --- sont tous analysés, et le résultat est affiché sous forme de tableau JSON avec une entrée par document.",
    },
  ],
};
