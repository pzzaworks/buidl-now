import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur XML vers JSON, et de JSON vers XML",
  features: [
    "Convertit le XML en JSON pendant la saisie, avec l'analyseur XML du navigateur",
    "Attributs placés dans un objet @attributes, texte voisin d'attributs ou d'éléments enfants dans #text",
    "Éléments enfants répétés regroupés en tableaux",
    "Reconvertit le JSON en XML indenté et échappé",
    "Affiche le rapport de l'analyseur pour un XML mal formé",
    "Bouton d'inversion pour changer de sens",
  ],
  body: (
    <>
      <Section title="Convertir du XML en JSON">
        <P>
          Collez du XML dans le champ <strong>XML</strong> et le champ <strong>JSON</strong>{" "}
          ci-dessous se remplit pendant la saisie, mis en forme avec 2 espaces. Cela fonctionne
          aussi dans l&apos;autre sens : modifiez le JSON et le XML est reconstruit. Le bouton
          rond <strong>Inverser</strong> entre les champs change le sens : le champ du bas
          passe en haut comme source et est de nouveau converti, de sorte que le champ du bas
          correspond toujours à celui du haut.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="Correspondance entre XML et JSON">
        <P>
          XML et JSON n&apos;ont pas le même modèle de données : XML a des attributs, du texte
          mixte et des éléments ordonnés aux noms répétés, tandis que JSON a des objets, des
          tableaux et des valeurs typées. Il n&apos;existe pas de correspondance standard unique
          entre les deux. Cet outil applique les règles suivantes :
        </P>
        <Table
          caption="Règles de correspondance XML vers JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Élément racine", "Un objet avec une seule clé, le nom de la racine"],
            ["Élément contenant uniquement du texte", <span key="t">Une chaîne : <C>{`"title": "Dune"`}</C></span>],
            ["Élément vide", <span key="e">Une chaîne vide : <C>{`<b/>`}</C> donne <C>{`"b": ""`}</C></span>],
            ["Attributs", <span key="a">Un objet <C>@attributes</C> de chaînes</span>],
            ["Texte dans un élément qui a des attributs ou des éléments enfants", <span key="x">Une clé <C>#text</C></span>],
            ["Élément enfant présent une seule fois", "Une clé contenant sa valeur"],
            ["Élément enfant répété", "Une clé contenant un tableau de valeurs"],
          ]}
        />
        <Pre label="Texte à côté d'attributs">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Chaque valeur est une chaîne, y compris les nombres comme <C>&quot;9.99&quot;</C> et{" "}
          <C>&quot;42&quot;</C>, car XML n&apos;a pas de type numérique. Convertissez-les dans
          votre propre code si vous avez besoin de nombres.
        </P>
      </Section>

      <Section title="Cas particuliers à surveiller">
        <List>
          <Item>
            <strong>Un élément ou plusieurs.</strong> Un enfant présent une seule fois est une
            valeur, le même enfant présent deux fois est un tableau. Le code qui lit le JSON doit
            accepter les deux, sinon un flux avec un seul <C>&lt;tag&gt;</C> le cassera.
          </Item>
          <Item>
            <strong>Contenu mixte.</strong> Le texte situé entre des éléments enfants va sous{" "}
            <C>#text</C>, chaque morceau étant rogné puis joint avec un espace :{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> devient{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. La position du texte par rapport
            aux éléments enfants n&apos;est pas conservée, cette correspondance convient donc
            mieux au XML de données qu&apos;aux documents comme le XHTML.
          </Item>
          <Item>
            <strong>Commentaires et CDATA.</strong> Les commentaires sont ignorés. Le contenu CDATA
            est conservé en texte brut : <C>{`<a><![CDATA[x < y]]></a>`}</C> donne{" "}
            <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Espaces.</strong> Le texte est rogné aux deux extrémités.
          </Item>
          <Item>
            <strong>Espaces de noms.</strong> Les noms préfixés comme <C>soap:Body</C> sont
            conservés tels qu&apos;écrits, et les déclarations <C>xmlns</C> apparaissent comme des
            attributs ordinaires.
          </Item>
          <Item>
            <strong>XML mal formé.</strong> Le message commence par <C>XML invalide :</C> suivi du
            rapport propre au navigateur, qui nomme le problème, par exemple une balise non
            fermée. La formulation diffère entre Chrome, Firefox et Safari.
          </Item>
        </List>
        <P>
          L&apos;analyseur est le{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          du navigateur en mode XML, qui impose la bonne formation telle que définie dans{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Pour trouver la ligne exacte
          d&apos;une erreur de syntaxe, passez le document dans le{" "}
          <ToolLink id="xml-formatter" locale="fr">formateur XML</ToolLink>.
        </P>
      </Section>

      <Section title="Convertir du JSON en XML">
        <P>
          Saisir dans le champ JSON reconstruit le XML avec une indentation de 2 espaces, en
          appliquant les mêmes règles en sens inverse : <C>@attributes</C> devient des
          attributs, <C>#text</C> devient le texte, un tableau devient des éléments répétés et{" "}
          <C>null</C> devient une balise auto-fermante. Dans le texte, <C>&amp;</C>,{" "}
          <C>&lt;</C> et <C>&gt;</C> sont écrits <C>&amp;amp;</C>, <C>&amp;lt;</C> et{" "}
          <C>&amp;gt;</C>, et les valeurs d&apos;attribut échappent aussi <C>&quot;</C> en{" "}
          <C>&amp;quot;</C>, de sorte que le résultat est toujours bien formé.
        </P>
        <Pre label="JSON vers XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Texte et attributs échappés">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML a un seul élément racine. Un objet JSON avec une seule clé de premier niveau
            utilise cette clé comme racine. Avec plusieurs clés de premier niveau, ou une clé
            contenant un tableau, les éléments sont enveloppés dans <C>&lt;root&gt;</C> :{" "}
            <C>{`{"a":1,"b":2}`}</C> donne <C>{`<root>`}</C> contenant <C>{`<a>1</a>`}</C> et{" "}
            <C>{`<b>2</b>`}</C>. Un tableau de premier niveau est enveloppé de la même façon, avec
            un <C>&lt;item&gt;</C> par entrée.
          </Item>
          <Item>
            <C>#text</C> à côté d&apos;éléments enfants est écrit sur sa propre ligne avant
            eux : <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> donne <C>{`<p>`}</C> avec
            la ligne <C>Hello !</C> suivie de <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>
            Les clés doivent être des noms XML valides ; une clé contenant un espace produit
            une balise invalide.
          </Item>
        </List>
      </Section>

      <Section title="Fonctionne dans votre navigateur">
        <P>
          Les deux sens de conversion s&apos;exécutent dans votre navigateur ; le XML est
          analysé par l&apos;analyseur intégré du navigateur et rien n&apos;est envoyé à un
          serveur ni stocké.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Le <ToolLink id="xml-formatter" locale="fr">formateur XML</ToolLink> indente le XML et
            vérifie qu&apos;il est bien formé.
          </Item>
          <Item>
            Le <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> valide le côté
            JSON, et <ToolLink id="json-path" locale="fr">JSON path</ToolLink> extrait des valeurs
            isolées du résultat.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="fr">JSON vers YAML</ToolLink> et{" "}
            <ToolLink id="csv-json" locale="fr">CSV vers JSON</ToolLink> couvrent d&apos;autres
            formats de données.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du XML en JSON ?",
      answer:
        "Collez le XML dans le champ XML et le JSON apparaît en dessous pendant la saisie. Les attributs vont dans un objet @attributes, les éléments répétés deviennent des tableaux et les éléments ne contenant que du texte deviennent des chaînes.",
    },
    {
      question: "Comment les attributs XML sont-ils représentés en JSON ?",
      answer:
        "Sous une clé @attributes de l'objet de l'élément, sous forme de chaînes. Si l'élément contient aussi du texte, celui-ci va sous une clé #text à côté.",
    },
    {
      question: "Pourquoi les nombres sont-ils des chaînes dans le JSON produit ?",
      answer:
        "XML n'a pas de types de données pour le contenu des éléments ni pour les attributs, donc chaque valeur est du texte. Le convertisseur les garde sous forme de chaînes plutôt que de deviner lesquelles sont des nombres.",
    },
    {
      question: "Pourquoi un champ est-il parfois un tableau et parfois non ?",
      answer:
        "Un élément enfant présent une seule fois devient une valeur simple, et un élément présent plusieurs fois devient un tableau. Le code qui lit le JSON doit gérer les deux formes.",
    },
    {
      question: "Puis-je reconvertir du JSON en XML ?",
      answer:
        "Oui. Saisissez ou collez du JSON dans le champ JSON, ou cliquez sur Inverser pour placer le JSON en haut. Une seule clé de premier niveau devient l'élément racine, plusieurs clés sont enveloppées dans un élément <root>, et les caractères &, < et > des valeurs sont échappés pour que le XML soit bien formé.",
    },
  ],
};
