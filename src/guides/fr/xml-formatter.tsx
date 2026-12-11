import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur XML : indenter et vérifier du XML en ligne",
  features: [
    "Indente le XML avec 2 espaces par niveau",
    "Vérification de la bonne formation avec l'analyseur XML du navigateur",
    "Message d'erreur de l'analyseur à la place de la sortie pour un XML mal formé",
    "Texte, sections CDATA, commentaires et contenu mixte conservés exactement tels qu'écrits",
    "Copie du résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater du XML en ligne">
        <P>
          Collez du XML dans <strong>Entrée XML</strong> et cliquez sur{" "}
          <strong>Formater le XML</strong>. Si le document est bien formé, la zone{" "}
          <strong>XML formaté</strong> l&apos;affiche indenté avec 2 espaces par niveau, prêt à
          être copié. S&apos;il ne l&apos;est pas, vous obtenez le message d&apos;erreur de
          l&apos;analyseur XML de votre navigateur à la place de la sortie, de sorte qu&apos;un
          document cassé n&apos;est jamais « corrigé » en silence.
        </P>
        <P>
          Le formateur ne modifie que les espaces entre les balises. Chaque élément qui ne contient
          que des éléments enfants est réparti sur des lignes indentées. Un élément qui contient
          du texte, une section CDATA ou rien du tout est recopié exactement tel qu&apos;écrit, sur
          une seule ligne, ce qui préserve aussi le contenu mixte comme{" "}
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C>. Les commentaires, les instructions de
          traitement, la déclaration XML et le DOCTYPE sont recopiés tels quels, les attributs
          gardent leur ordre et leurs guillemets, et les entités comme <C>&amp;amp;</C> ne sont pas
          décodées.
        </P>
      </Section>

      <Section title="Comment formater du XML">
        <List ordered>
          <Item>Collez votre XML, minifié ou mal indenté, dans Entrée XML.</Item>
          <Item>Cliquez sur <strong>Formater le XML</strong>.</Item>
          <Item>
            Copiez le résultat depuis XML formaté, ou lisez l&apos;erreur et corrigez
            l&apos;endroit qu&apos;elle indique. <strong>Réinitialiser</strong> vide les deux
            zones.
          </Item>
        </List>
        <P>Une requête SOAP sur une seule ligne, avant et après :</P>
        <Pre label="Entrée">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="XML formaté">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="XML bien formé ou XML valide">
        <P>
          Ces deux termes n&apos;ont pas le même sens dans la{" "}
          <Ext href="https://www.w3.org/TR/xml/">spécification XML</Ext>, et cet outil ne vérifie
          que le premier.
        </P>
        <SubSection title="Ce que signifie « bien formé »">
          <P>
            Un document bien formé respecte les règles de syntaxe XML : exactement un élément
            racine, chaque balise ouvrante fermée par la balise fermante correspondante dans le bon
            ordre (ou écrite sous forme de balise vide comme <C>{"<item/>"}</C>), des valeurs
            d&apos;attribut entre guillemets, aucun attribut répété sur une même balise, et{" "}
            <C>&amp;</C> et <C>&lt;</C> échappés dans le texte. L&apos;outil le vérifie avec le{" "}
            <C>DOMParser</C> intégré au navigateur avant le formatage.
          </P>
        </SubSection>
        <SubSection title="Ce qu'apporte la validation par schéma (XSD/DTD)">
          <P>
            Un document valide est bien formé et correspond en outre à un schéma, XSD ou DTD, qui
            définit quels éléments et attributs peuvent apparaître, dans quel ordre et avec quels
            types de données. Cet outil ne valide pas par rapport à un XSD ou une DTD : un{" "}
            <C>{"<price>cheap</price>"}</C> bien formé passe même si votre schéma exige un
            décimal. Pour cette étape, utilisez un validateur qui gère les schémas, comme{" "}
            <C>xmllint --schema</C> ou votre IDE.
          </P>
        </SubSection>
      </Section>

      <Section title="Erreurs XML courantes et comment les corriger">
        <P>
          Le texte de l&apos;erreur provient de l&apos;analyseur XML de votre navigateur, sa
          formulation varie donc d&apos;un navigateur à l&apos;autre. Une balise non concordante,
          par exemple, est signalée comme « mismatched tag » dans certains navigateurs et comme
          « opening and ending tag mismatch » dans d&apos;autres, tandis que « not well-formed »
          est un message générique pour un caractère que l&apos;analyseur ne peut pas accepter à
          cet endroit, souvent un <C>&amp;</C> ou un <C>&lt;</C> non échappé. La plupart des
          messages indiquent une ligne et une colonne ; regardez à cet endroit et juste
          avant.
        </P>
        <Table
          caption="Erreurs XML courantes, leur cause et leur correction"
          head={["Erreur", "Exemple", "Correction"]}
          rows={[
            [
              "Balise non concordante ou non fermée",
              <C key="e">{"<a><b></a>"}</C>,
              "Fermez les éléments intérieurs avant les éléments extérieurs, dans l'ordre inverse de leur ouverture",
            ],
            [
              "Esperluette non échappée",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Écrivez <C>&amp;amp;</C>
              </>,
            ],
            [
              "Signe inférieur à non échappé",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Écrivez <C>&amp;lt;</C> ou placez le texte dans une section CDATA
              </>,
            ],
            [
              "Entité HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML ne prédéfinit que 5 entités ; utilisez une référence numérique comme{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Absence de racine unique",
              <C key="e">{"<a/><b/>"}</C>,
              "Enveloppez le tout dans un seul élément racine",
            ],
            [
              "Attribut sans guillemets",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Mettez chaque valeur entre guillemets : <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Attribut en double",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Gardez-en un seul",
            ],
            [
              "Texte avant la déclaration XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "La déclaration doit être tout au début ; supprimez tout espace ou toute ligne qui la précède",
            ],
          ]}
        />
      </Section>

      <Section title="Exemples">
        <P>
          Chaque entrée ci-dessous tient sur une ligne ; la sortie est exactement ce que
          renvoie Formater le XML.
        </P>
        <Pre label="Document XML simple">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML avec attributs">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Structure imbriquée">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Un élément RSS. Le HTML contenu dans la section CDATA reste intact :</P>
        <Pre label="Élément RSS">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Un fichier de build de type Maven. Le commentaire obtient sa propre ligne indentée :</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Convertir du XML en JSON ou en YAML">
        <P>
          Une fois le XML bien formé, vous pouvez{" "}
          <ToolLink id="xml-json" locale="fr">convertir le XML en JSON</ToolLink>, puis transformer
          ce JSON en YAML avec <ToolLink id="json-yaml" locale="fr">JSON vers YAML</ToolLink>. Si
          vous travaillez directement en JSON, le{" "}
          <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> le formate et le
          valide de la même façon. Pour voir ce qui a changé entre deux versions d&apos;un fichier,
          formatez les deux et{" "}
          <ToolLink id="diff-viewer" locale="fr">comparez deux fichiers XML ligne par ligne</ToolLink>
           : avec la même indentation des deux côtés, seuls les vrais changements
          apparaissent.
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          L&apos;analyse et le formatage s&apos;exécutent dans votre navigateur avec le{" "}
          <C>DOMParser</C> intégré et du JavaScript simple. L&apos;outil n&apos;effectue aucune
          requête réseau avec votre XML et ne le stocke pas, il convient donc pour des
          configurations, des payloads SOAP ou des fichiers de build contenant des noms d&apos;hôte
          internes, à condition de faire confiance à l&apos;appareil que vous utilisez.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater du XML en ligne ?",
      answer:
        "Collez votre XML dans Entrée XML et cliquez sur Formater le XML. S'il est bien formé, la zone XML formaté l'affiche avec une indentation de 2 espaces et un bouton de copie ; sinon, vous voyez le message d'erreur de l'analyseur.",
    },
    {
      question: "Ce formateur XML valide-t-il par rapport à un XSD ?",
      answer:
        "Non. Il vérifie que le XML est bien formé à l'aide de l'analyseur XML du navigateur, mais il ne valide pas par rapport à un schéma XSD ou DTD. Pour cela, utilisez un validateur qui gère les schémas, comme xmllint, ou votre IDE.",
    },
    {
      question: "Quelle est la différence entre un XML bien formé et un XML valide ?",
      answer:
        "Un XML bien formé respecte les règles de syntaxe : une seule racine, des balises concordantes et correctement imbriquées, des attributs entre guillemets et des caractères spéciaux échappés. Un XML valide est bien formé et correspond en outre à un schéma (XSD ou DTD) qui définit les éléments, attributs et types autorisés.",
    },
    {
      question: "Pourquoi est-ce que j'obtiens des erreurs « mismatched tag » ou « not well-formed » ?",
      answer:
        "Une erreur mismatched tag signifie qu'une balise fermante ne correspond pas au dernier élément ouvert, généralement parce que les balises sont fermées dans le mauvais ordre ou qu'il en manque une. Une erreur not well-formed indique généralement un caractère que l'analyseur ne peut pas accepter à cet endroit, le plus souvent un & ou un < non échappé dans le texte ; écrivez plutôt &amp; et &lt;.",
    },
    {
      question: "Mon XML est-il envoyé quelque part ?",
      answer:
        "Non. Le XML est analysé et formaté par votre navigateur. L'outil ne l'envoie à aucun serveur et ne le stocke pas.",
    },
    {
      question: "Comment convertir du XML en JSON ?",
      answer:
        "Formatez et vérifiez d'abord le XML ici, puis collez-le dans le convertisseur XML vers JSON. À partir du JSON, vous pouvez continuer vers YAML avec l'outil JSON vers YAML.",
    },
  ],
};
