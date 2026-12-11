import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur TOML vers JSON, et de JSON vers TOML",
  features: [
    "TOML vers JSON pendant la saisie, indenté avec 2 espaces",
    "JSON vers TOML pendant la saisie, avec tables et tableaux de tables",
    "Analyse TOML 1.0, y compris les tableaux de types mixtes, les heures locales et les entiers 64 bits",
    "Erreurs d'analyse qui citent la ligne fautive avec un caret sous le problème",
    "Bouton d'inversion pour échanger le contenu des deux champs",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir TOML et JSON dans les deux sens">
        <P>
          Collez du TOML dans le champ <strong>TOML</strong> et le champ <strong>JSON</strong>{" "}
          ci-dessous se remplit pendant la saisie, indenté avec 2 espaces. Cela fonctionne aussi
          dans l&apos;autre sens : modifiez le JSON et le TOML est réécrit. Le bouton rond{" "}
          <strong>Inverser</strong> échange les deux textes sans les convertir. Lorsque le texte en
          cours de saisie ne peut pas être analysé, l&apos;erreur apparaît entre les champs et
          l&apos;autre côté conserve son dernier résultat valide.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Chaque en-tête <C>[table]</C> devient un objet JSON imbriqué, et les tables en ligne comme{" "}
          <C>{"{ version = \"1.0\" }"}</C> deviennent elles aussi des objets. Un tableau de tables,
          écrit sous forme d&apos;en-têtes <C>[[servers]]</C> répétés, devient un tableau JSON
          d&apos;objets.
        </P>
      </Section>

      <Section title="JSON vers TOML">
        <P>
          Les valeurs simples viennent en premier, puis une <C>[section]</C> par objet imbriqué, et
          les tableaux d&apos;objets deviennent des blocs <C>[[array]]</C> :
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Les nombres sont écrits en chiffres simples, donc <C>8080</C> reste <C>8080</C>. TOML
          n&apos;a pas de null, donc un <C>null</C> n&apos;importe où dans le JSON interrompt la
          conversion avec un message qui le désigne, par exemple{" "}
          <C>TOML n&apos;a pas de valeur null. Supprimez servers[0].ip ou donnez-lui une valeur.</C>{" "}
          Supprimez la clé ou donnez-lui une valeur, comme une chaîne vide.
        </P>
      </Section>

      <Section title="Correspondance entre les types TOML et JSON">
        <P>
          TOML a plus de types que JSON, donc certaines valeurs changent de forme à la sortie.
          L&apos;analyseur est <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>,
          qui implémente <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, y compris les
          tableaux qui mélangent les types comme <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Valeurs TOML et le JSON produit par cet outil"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Les dates et heures deviennent des chaînes qui conservent leur forme d&apos;origine :
          une date-heure avec décalage garde son décalage, et les date-heures, dates et heures
          locales restent locales, avec les millisecondes ajoutées. <C>inf</C> et <C>nan</C>{" "}
          n&apos;ont pas de forme JSON et ressortent en <C>null</C>.
        </P>
        <P>
          Les entiers TOML font 64 bits, donc des valeurs comme <C>-9223372036854775808</C> sont
          écrites dans le JSON avec tous leurs chiffres. De nombreux lecteurs JSON, dont{" "}
          <C>JSON.parse</C> de JavaScript, arrondissent les entiers au-delà de 2^53 ; lisez
          donc ces valeurs avec un analyseur qui conserve les grands entiers, ou traitez-les comme
          du texte.
        </P>
      </Section>

      <Section title="Erreurs et cas particuliers">
        <P>
          Les erreurs TOML indiquent d&apos;abord le problème, puis citent les lignes autour avec
          leurs numéros et un caret sous la colonne :
        </P>
        <Pre label="Erreur TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Définir deux fois la même clé, comme <C>a = 1</C> suivi de <C>a = 2</C>, donne{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Niveau supérieur.</strong> Un document TOML est toujours une table, donc le
            JSON doit être un objet. <C>[1,2]</C> donne{" "}
            <C>Un document TOML est une table : le JSON doit donc être un objet.</C>
          </Item>
          <Item>
            <strong>Les flottants qui ont l&apos;air entiers.</strong> <C>{`{"n":1.0}`}</C> devient{" "}
            <C>n = 1</C>, un entier, car JSON ne conserve pas la différence entre 1.0 et 1.
          </Item>
          <Item>
            <strong>Clés pointées.</strong> <C>a.b.c = 1</C> se développe en objets
            imbriqués : <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Un JSON invalide affiche le message de l&apos;analyseur du navigateur lui-même, par
          exemple <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. Le{" "}
          <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> aide à trouver
          l&apos;endroit fautif.
        </P>
      </Section>

      <Section title="Où l'on rencontre TOML">
        <P>
          Le <C>Cargo.toml</C> de Rust, le <C>pyproject.toml</C> de Python, le{" "}
          <C>foundry.toml</C> de Foundry ainsi que les configurations Hugo et Netlify sont tous en
          TOML. En convertir un en JSON est un moyen rapide de voir sa structure réelle, de
          vérifier en quoi se développe une clé pointée comme <C>a.b.c = 1</C>, ou de transmettre
          les valeurs à un script qui ne lit que du JSON. Pour les configurations YAML, utilisez{" "}
          <ToolLink id="json-yaml" locale="fr">JSON vers YAML</ToolLink> ou vérifiez la syntaxe avec
          le <ToolLink id="yaml-validator" locale="fr">validateur YAML</ToolLink>.
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          L&apos;analyse et la conversion s&apos;exécutent dans votre navigateur. L&apos;outil
          n&apos;envoie rien sur le réseau et ne conserve rien, donc les fichiers de configuration
          contenant des noms d&apos;hôte ou des clés restent sur votre appareil. Retirez les vrais
          secrets d&apos;une configuration avant de la coller dans un endroit que vous ne contrôlez
          pas.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du TOML en JSON ?",
      answer:
        "Collez le TOML dans le champ TOML. Le JSON apparaît en dessous pendant la saisie, avec les tables sous forme d'objets imbriqués et les tableaux de tables sous forme de tableaux d'objets.",
    },
    {
      question: "Quelle version de TOML le convertisseur prend-il en charge ?",
      answer:
        "TOML 1.0. Les tableaux qui mélangent les types comme [1, \"x\"], les heures locales comme 07:32:00 et les entiers 64 bits sont tous lus, et les entiers au-delà de 2^53 conservent tous leurs chiffres dans le JSON.",
    },
    {
      question: "Que deviennent les valeurs null lors de la conversion de JSON vers TOML ?",
      answer:
        "TOML n'a pas de null, donc la conversion s'arrête avec un message qui désigne le premier null, comme servers[0].ip. Supprimez cette clé ou donnez-lui une valeur, puis le TOML apparaît.",
    },
    {
      question: "Comment les dates TOML sont-elles converties en JSON ?",
      answer:
        "Elles deviennent des chaînes qui conservent leur forme d'origine. Une date-heure avec décalage comme 1979-05-27T00:32:00-07:00 donne 1979-05-27T00:32:00.000-07:00, et une date simple reste 1979-05-27.",
    },
    {
      question: "Mon fichier de configuration est-il envoyé à un serveur ?",
      answer: "Non. La conversion s'exécute dans votre navigateur, et l'outil n'envoie ni ne stocke votre saisie.",
    },
  ],
};
