import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Encodeur et décodeur d'URL (encodage pourcent)",
  features: [
    "Encode en pourcentage du texte destiné à un composant d'URL",
    "Décode le texte encodé en pourcentage en caractères lisibles",
    "Encodage UTF-8 pour les lettres accentuées, les caractères CJK et les emoji",
    "Deux zones modifiables, pour encoder et décoder dans les deux sens",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Encoder ou décoder un composant d'URL">
        <P>
          Saisissez du texte dans <strong>Texte décodé</strong> et cliquez sur{" "}
          <strong>Encoder</strong> pour remplir <strong>Texte encodé en URL</strong>. Collez une
          valeur encodée dans la zone du bas et cliquez sur <strong>Décoder</strong> pour obtenir
          le texte lisible dans celle du haut. Les deux zones restent modifiables ;{" "}
          <strong>Réinitialiser</strong> les vide.
        </P>
        <Table
          caption="Exemples d'encodage d'URL"
          head={["Décodé", "Encodé"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          L&apos;outil utilise les fonctions JavaScript{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          et{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          . Il est conçu pour traiter un seul morceau d&apos;URL à la fois : la valeur
          d&apos;un paramètre de requête, un segment de chemin ou un fragment.
        </P>
      </Section>

      <Section title="Comment fonctionne l'encodage pourcent">
        <P>
          Une URL ne peut contenir qu&apos;un ensemble limité de caractères ASCII, et certains
          d&apos;entre eux, comme <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> et <C>#</C>, lui
          donnent sa structure. L&apos;encodage pourcent, défini dans la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, écrit tout
          autre octet sous la forme <C>%</C> suivi de deux chiffres hex. Le texte est d&apos;abord
          converti en octets UTF-8, donc <C>é</C> (2 octets) devient <C>%C3%A9</C> et l&apos;emoji{" "}
          <C>😀</C> (4 octets) devient <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Restent tels quels : <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> et{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Tous les autres caractères sont encodés, y compris tous
          les caractères structurels, et c&apos;est bien le but : une valeur comme{" "}
          <C>a+b=c&amp;d</C> reste un seul paramètre au lieu d&apos;être découpée en plusieurs.
        </P>
        <P>
          La RFC 3986 ne liste que <C>- _ . ~</C> comme toujours sûrs. Les cinq caractères
          supplémentaires <C>{"! * ' ( )"}</C> sont autorisés presque partout mais ont une
          signification réservée dans certains schémas. Si une API signe les requêtes avec un
          encodage RFC 3986 strict, comme le font OAuth 1.0 et AWS Signature Version 4, encodez
          aussi ces cinq-là.
        </P>
      </Section>

      <Section title="Espaces : %20 ou + ?">
        <P>
          Cet outil écrit une espace sous la forme <C>%20</C> et décode <C>+</C> comme un signe
          plus littéral : <C>a+b%20c</C> se décode en <C>a+b c</C>. C&apos;est correct pour
          les chemins et pour la plupart des API.
        </P>
        <P>
          Les formulaires HTML et <C>URLSearchParams</C> utilisent un autre format,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , dans lequel une espace s&apos;écrit <C>+</C>. Pour décoder une query string copiée
          depuis l&apos;envoi d&apos;un formulaire, remplacez d&apos;abord chaque <C>+</C> par une
          espace, ou décodez-la dans le code :
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Encoder une URL entière.</strong> Comme l&apos;outil encode aussi <C>:</C>,{" "}
            <C>/</C> et <C>?</C>, <C>https://example.com/a b?q=1</C> devient{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, qui n&apos;est plus un lien
            fonctionnel. N&apos;encodez que les valeurs que vous insérez, puis assemblez
            l&apos;URL.
          </Item>
          <Item>
            <strong>Saisie mal formée au décodage.</strong> Un <C>%</C> isolé comme dans{" "}
            <C>100%</C>, une séquence tronquée comme <C>%E0%A4%A</C>, ou un octet qui n&apos;est
            pas de l&apos;UTF-8 valide comme l&apos;ancienne forme Latin-1 <C>caf%E9</C> ne
            peuvent pas être décodés. La zone Texte décodé est alors vidée au lieu d&apos;afficher
            une erreur.
          </Item>
          <Item>
            <strong>Double encodage.</strong> Encoder une valeur déjà encodée transforme{" "}
            <C>%20</C> en <C>%2520</C>. Si vous voyez <C>%25</C> dans une URL, décodez une fois et
            vérifiez si elle a été encodée deux fois.
          </Item>
        </List>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          L&apos;encodage et le décodage s&apos;exécutent dans votre navigateur avec les fonctions
          JavaScript intégrées. L&apos;outil n&apos;envoie rien sur le réseau et ne stocke rien, ce
          qui compte lorsque l&apos;URL contient des tokens, des paramètres signés ou des adresses
          e-mail.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="fr">Encodeur d&apos;entités HTML</ToolLink> pour du
            texte placé dans du HTML plutôt que dans une URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="fr">Encodeur Base64</ToolLink> pour du texte sûr
            pour les données binaires.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="fr">Convertisseur Punycode</ToolLink> pour les noms de
            domaine internationaux, qui utilisent leur propre encodage au lieu de l&apos;encodage
            pourcent.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="fr">Générateur de slug</ToolLink> pour des chemins
            d&apos;URL lisibles qui ne nécessitent aucun encodage.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment encoder une chaîne pour une URL ?",
      answer:
        "Saisissez-la dans Texte décodé et cliquez sur Encoder. Chaque caractère, sauf les lettres, les chiffres et - _ . ! ~ * ' ( ), est remplacé par % suivi de la valeur hex de ses octets UTF-8, donc une espace devient %20.",
    },
    {
      question: "Pourquoi un + reste-t-il un + au décodage ?",
      answer:
        "En encodage pourcent, un + est un signe plus littéral. Seul l'encodage des formulaires HTML utilise + pour une espace. Remplacez + par une espace avant de décoder des données de formulaire, ou utilisez URLSearchParams dans le code.",
    },
    {
      question: "Faut-il encoder une URL entière avec cet outil ?",
      answer:
        "Non. Il encode aussi : / ? & = et #, ce qui casse la structure de l'URL. Encodez chaque valeur de paramètre ou segment de chemin séparément, puis construisez l'URL.",
    },
    {
      question: "Pourquoi le résultat décodé est-il vide ?",
      answer:
        "La saisie n'est pas un encodage pourcent valide : un % qui n'est pas suivi de deux chiffres hex, une séquence tronquée, ou des octets qui ne sont pas de l'UTF-8 valide. Corrigez la saisie et cliquez de nouveau sur Décoder.",
    },
  ],
};
