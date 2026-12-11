import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de slug : transformer un titre en slug d'URL",
  features: [
    "Slug adapté aux URL généré pendant la saisie",
    "Séparateur tiret ou underscore",
    "Conversion en minuscules facultative",
    "Translittération des lettres latines accentuées (é en e, ő en o, İ en I, ß en ss, ł en l)",
    "Ponctuation et symboles supprimés, séparateurs répétés fusionnés",
    "Copie du slug en un clic",
  ],
  body: (
    <>
      <Section title="Générer un slug">
        <P>
          Tapez ou collez un titre dans <strong>Entrée de texte</strong>. Le slug apparaît dans{" "}
          <strong>Slug généré</strong> pendant la saisie, avec un bouton de copie ; il n&apos;y a
          aucun bouton à cliquer. <C>Hello World!</C> devient <C>hello-world</C>.
        </P>
        <P>Trois options modifient le résultat, et le slug se met à jour dès que vous en changez une :</P>
        <List>
          <Item>
            <strong>Convertir en minuscules</strong> (activée par défaut). Désactivez-la pour
            garder les majuscules d&apos;origine : <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Translittérer les caractères spéciaux</strong> (activée par défaut). Remplace
            les lettres latines accentuées par des lettres simples avant toute autre étape.
          </Item>
          <Item>
            <strong>Séparateur</strong> : <strong>Tiret (-)</strong> ou{" "}
            <strong>Underscore (_)</strong>. Avec l&apos;underscore, <C>Hello World!</C> devient{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Réinitialiser</strong> efface le texte et laisse vos options telles quelles.
        </P>
      </Section>

      <Section title="Comment le slug est construit">
        <List ordered>
          <Item>
            Les lettres accentuées sont translittérées, si cette option est activée : <C>é</C> en{" "}
            <C>e</C>, <C>ş</C> en <C>s</C>, <C>İ</C> en <C>I</C>, <C>ß</C> en <C>ss</C>, <C>æ</C>{" "}
            en <C>ae</C>, <C>ł</C> en <C>l</C>. Les majuscules restent des majuscules.
          </Item>
          <Item>Le texte est mis en minuscules, si cette option est activée.</Item>
          <Item>
            Tout caractère qui n&apos;est pas une lettre ASCII, un chiffre, un underscore, un tiret
            ou un espace est supprimé. Les apostrophes disparaissent sans laisser de trou, donc{" "}
            <C>Don&apos;t</C> devient <C>dont</C>.
          </Item>
          <Item>
            Chaque suite d&apos;espaces, de tirets et d&apos;underscores devient un seul
            séparateur, et les séparateurs au début et à la fin sont supprimés.
          </Item>
        </List>
        <Table
          caption="Exemples de slugs avec les options par défaut"
          head={["Entrée", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Accents, autres écritures et symboles">
        <P>
          La translittération applique d&apos;abord la décomposition canonique Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), qui sépare une lettre comme{" "}
          <C>é</C>, <C>ő</C> ou <C>İ</C> en sa lettre de base et ses signes diacritiques, puis
          supprime ces signes. Cela couvre toutes les lettres latines accentuées que Unicode sait
          décomposer, dans n&apos;importe quelle langue : <C>Szőlő és bor</C> devient{" "}
          <C>szolo-es-bor</C>. Les lettres sans décomposition passent par une petite table :{" "}
          <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>,{" "}
          <C>ı</C> et quelques autres plus rares, donc <C>Đorđe Łódź</C> devient{" "}
          <C>dorde-lodz</C>. Chaque lettre correspond à une seule forme simple, donc les umlauts
          allemands perdent leurs points au lieu de gagner un <C>e</C> :{" "}
          <C>Ärger über Straße</C> devient <C>arger-uber-strasse</C>, et non{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Quelques résultats faciles à manquer :</P>
        <List>
          <Item>
            <strong>Les majuscules survivent à la translittération.</strong> Avec{" "}
            <strong>Convertir en minuscules</strong> désactivée,{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C> devient <C>Istanbulda-Sehir-Gezisi</C> et{" "}
            <C>Ærø Øl Straße</C> devient <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Les écritures non latines disparaissent complètement.</strong> Le cyrillique,
            le grec, l&apos;arabe, le chinois et les autres écritures ne sont pas translittérés,
            donc <C>Привет мир</C> ne laisse rien et aucun slug n&apos;est affiché. Écrivez un
            titre en alphabet latin pour ces pages, ou gardez l&apos;écriture d&apos;origine et
            laissez le navigateur la percent-encoder.
          </Item>
          <Item>
            <strong>Les symboles ne portent aucun sens.</strong> <C>C++</C> et <C>C#</C>{" "}
            deviennent tous deux <C>c</C>, et <C>&amp;</C> est supprimé au lieu d&apos;être écrit
            en toutes lettres. Écrivez <C>and</C>, <C>plus</C> ou <C>sharp</C> dans le titre si la
            différence compte.
          </Item>
          <Item>
            <strong>Désactiver la translittération supprime les lettres accentuées.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> donne alors <C>crme-brle-caf</C>, donc gardez
            l&apos;option activée sauf si votre entrée est en ASCII simple.
          </Item>
        </List>
      </Section>

      <Section title="Tirets ou underscores ?">
        <P>
          Utilisez des tirets pour les URL. Les{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            recommandations de Google sur la structure des URL
          </Ext>{" "}
          préconisent les tirets plutôt que les underscores pour séparer les mots, et la plupart
          des blogs, CMS et frameworks génèrent des slugs avec tirets. Les underscores sont
          pratiques pour des identifiants qui ne sont pas des URL, comme des noms de fichiers,
          des clés de base de données ou des noms de style variable d&apos;environnement.
        </P>
        <P>
          Les deux séparateurs font partie des caractères non réservés de la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, avec les
          lettres ASCII, les chiffres, le point et le tilde. Comme un slug produit par cet outil
          ne contient que ces caractères, il n&apos;a jamais besoin de percent-encoding et se lit
          de la même façon dans la barre d&apos;adresse, dans les logs et dans les liens.
        </P>
        <P>
          L&apos;outil ne raccourcit pas les slugs et ne supprime pas les mots comme <C>a</C> ou{" "}
          <C>the</C>, donc un titre long donne un slug long. Raccourcissez le titre, ou modifiez
          le slug à la main, si vous voulez une URL compacte.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le slug est calculé dans votre navigateur pendant la saisie. Rien n&apos;est envoyé à un
          serveur ni stocké.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="fr">Convertissez entre camelCase, snake_case et kebab-case</ToolLink>{" "}
            pour les identifiants de code.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="fr">Encodez du texte pour une URL</ToolLink> quand
            vous devez garder des caractères qu&apos;un slug supprimerait.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="fr">Convertissez un nom de domaine internationalisé</ToolLink>{" "}
            en sa forme <C>xn--</C>.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="fr">Nettoyez les espaces</ToolLink> du texte
            source.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce qu'un slug d'URL ?",
      answer:
        "Un slug est la partie lisible d'une URL qui nomme une page, comme hello-world dans example.com/blog/hello-world. Il ne contient généralement que des lettres minuscules, des chiffres et des tirets.",
    },
    {
      question: "Les slugs doivent-ils utiliser des tirets ou des underscores ?",
      answer:
        "Des tirets. Google recommande les tirets plutôt que les underscores pour séparer les mots dans les URL. Cet outil utilise un tiret par défaut et propose une option underscore pour les identifiants qui ne sont pas des URL.",
    },
    {
      question: "Comment les caractères accentués sont-ils traités ?",
      answer:
        "Avec Translittérer les caractères spéciaux activée, les accents sont supprimés par décomposition Unicode, donc é devient e, ő devient o et İ devient I, et les lettres sans décomposition passent par une petite table : par exemple, ß devient ss et ł devient l. Les écritures non latines sont supprimées.",
    },
    {
      question: "Pourquoi mon slug est-il vide ?",
      answer:
        "Tout ce qui n'est pas une lettre ASCII, un chiffre, un espace, un tiret ou un underscore est supprimé. Un titre écrit uniquement en cyrillique, en chinois ou dans une autre écriture non latine, ou uniquement en symboles, ne laisse rien.",
    },
  ],
};
