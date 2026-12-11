import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur de casse : camelCase, snake_case, kebab-case et plus",
  features: [
    "Huit styles de casse à la fois : MAJUSCULES, minuscules, Casse De Titre, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Découpe les mots sur les espaces, les tirets bas, les traits d'union, les frontières camelCase et les acronymes",
    "Convertit les saisies multilignes ligne par ligne",
    "Conversion en direct pendant la saisie",
    "Copiez chaque résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir du texte dans n'importe quelle casse">
        <P>
          Saisissez ou collez du texte dans <strong>Texte d&apos;entrée</strong> et les huit
          résultats sous <strong>Conversions</strong> se mettent à jour pendant la saisie. Chacun
          a son propre bouton de copie, vous pouvez donc récupérer celui qu&apos;il vous faut sans
          choisir de mode au préalable.
        </P>
        <Table
          caption="Toutes les conversions de user profile data"
          head={["Style", "Résultat pour user profile data", "Courant dans"]}
          rows={[
            ["MAJUSCULES", <C key="r">USER PROFILE DATA</C>, "Titres, libellés"],
            ["minuscules", <C key="r">user profile data</C>, "Normalisation du texte avant comparaison"],
            ["Casse De Titre", <C key="r">User Profile Data</C>, "Titres, éléments de menu"],
            ["camelCase", <C key="r">userProfileData</C>, "Variables et fonctions JavaScript et Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Classes, types, composants React, contrats Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, colonnes SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL, classes CSS, noms de fichiers, options CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Constantes, variables d'environnement"],
          ]}
        />
      </Section>

      <Section title="Deux types de conversion">
        <P>
          Les trois premiers résultats ne changent que la casse des lettres et laissent votre texte
          intact par ailleurs :
        </P>
        <List>
          <Item>
            <strong>MAJUSCULES</strong> et <strong>minuscules</strong> modifient chaque lettre et
            conservent les espaces, la ponctuation et les séparateurs, donc{" "}
            <C>user_id-v2 field</C> devient <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Casse De Titre</strong> met le texte en minuscules, puis met en majuscule la
            première lettre de chaque mot séparé par une espace, en conservant l&apos;espacement
            tel quel. Elle met en majuscule chaque mot, y compris les mots courts comme
            &quot;of&quot; et &quot;the&quot;, et ne découpe pas sur les tirets bas ni les traits
            d&apos;union : <C>user_id-v2 field</C> devient <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Les cinq autres sont des styles d&apos;identifiants. Ils découpent d&apos;abord le texte
          en mots, puis assemblent les mots selon la règle propre au style. Les coupures de mots
          se font aux espaces, aux tirets bas (<C>_</C>), aux traits d&apos;union (<C>-</C>),
          partout où une minuscule ou un chiffre est suivi d&apos;une majuscule, et à la fin
          d&apos;une suite de majuscules suivie d&apos;un mot commençant par une majuscule. Ainsi,{" "}
          <C>user_id-v2 field</C> devient <C>userIdV2Field</C>, <C>user_id_v2_field</C> et{" "}
          <C>user-id-v2-field</C>, et <C>HELLO_WORLD</C> devient <C>helloWorld</C>. L&apos;outil
          est donc pratique pour renommer d&apos;un langage à l&apos;autre, par exemple un{" "}
          <C>balanceOf</C> Solidity en <C>balance_of</C> à la manière de Python.
        </P>
      </Section>

      <Section title="Acronymes, nombres et ponctuation">
        <P>
          Les acronymes et les nombres sont découpés comme le font la plupart des bibliothèques de
          nommage. Un acronyme devient un seul mot, il s&apos;écrit donc avec une seule majuscule
          en camelCase et en PascalCase :
        </P>
        <Table
          caption="Découpage des acronymes, des nombres et de la ponctuation"
          head={["Saisie", "camelCase", "snake_case", "Pourquoi"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Un acronyme final devient un seul mot"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Idem : l'acronyme passe en minuscules après sa première lettre"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Une suite de majuscules s'arrête avant le mot suivant commençant par une majuscule"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Idem, avec l'acronyme au milieu"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Un chiffre suivi d'une majuscule commence un nouveau mot"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Un chiffre après une lettre reste dans le même mot"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Les points ne sont pas des séparateurs"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Les apostrophes sont conservées"],
          ]}
        />
        <P>
          Les points et les apostrophes ne sont pas des séparateurs. Remplacez-les d&apos;abord
          par une espace s&apos;ils doivent couper les mots. La Casse De Titre met le reste de
          chaque mot en minuscules, donc <C>getUserID</C> devient <C>Getuserid</C> et{" "}
          <C>iPhone 15 pro</C> devient <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Les lettres accentuées fonctionnent, car l&apos;outil utilise les fonctions de casse de
          JavaScript compatibles avec Unicode : <C>café au lait</C> devient <C>caféAuLait</C> et{" "}
          <C>CAFÉ_AU_LAIT</C>. Les frontières de casse fonctionnent avec les lettres de toutes les
          écritures, donc <C>étatCivil</C> devient <C>état_civil</C>.
        </P>
        <P>
          Les saisies multilignes sont converties ligne par ligne, et les résultats conservent les
          sauts de ligne, vous pouvez donc coller une liste de noms et tous les convertir
          d&apos;un coup. Les lignes vides restent vides. Les trois lignes <C>user id</C>,{" "}
          <C>XMLHttpRequest</C> et <C>balanceOf</C> deviennent <C>user_id</C>,{" "}
          <C>xml_http_request</C> et <C>balance_of</C> en snake_case, toujours une par ligne.
        </P>
      </Section>

      <Section title="Conventions de nommage par langage">
        <P>
          La plupart des guides de style fixent la casse par type de nom plutôt que par projet.
          Deux à connaître : le{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            guide de style Solidity
          </Ext>{" "}
          utilise CapWords (PascalCase) pour les contrats, les events et les structs, mixedCase
          (camelCase) pour les fonctions et les variables et UPPER_CASE_WITH_UNDERSCORES pour les
          constantes. <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext>{" "}
          utilise snake_case pour les fonctions et variables Python et CapWords pour les classes.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Toutes les conversions sont des opérations sur des chaînes dans votre navigateur.
          L&apos;outil n&apos;envoie aucune requête réseau contenant votre texte et ne le conserve
          pas.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Créez un slug compatible avec les URL à partir d&apos;un titre avec le{" "}
            <ToolLink id="slug-generator" locale="fr">
              générateur de slug
            </ToolLink>
            .
          </Item>
          <Item>
            Comptez les mots et les caractères avec l&apos;
            <ToolLink id="text-analyzer" locale="fr">
              analyseur de texte
            </ToolLink>
            .
          </Item>
          <Item>
            Obtenez le sélecteur d&apos;une fonction Solidity renommée avec l&apos;outil{" "}
            <ToolLink id="function-selector" locale="fr">
              sélecteur de fonction
            </ToolLink>
            . Changer la casse d&apos;un nom de fonction change son sélecteur.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du camelCase en snake_case ?",
      answer:
        "Collez le nom dans Texte d'entrée et copiez le résultat snake_case. L'outil coupe les mots là où une minuscule est suivie d'une majuscule, donc balanceOf devient balance_of.",
    },
    {
      question: "Quelle est la différence entre camelCase et PascalCase ?",
      answer:
        "Les deux assemblent les mots sans séparateur et mettent une majuscule à chaque mot. camelCase garde le premier mot en minuscules (userProfileData), PascalCase lui met aussi une majuscule (UserProfileData).",
    },
    {
      question: "Comment les acronymes comme XMLHttpRequest sont-ils découpés ?",
      answer:
        "Une suite de majuscules forme un seul mot, et elle s'arrête avant la dernière majuscule lorsque celle-ci commence un mot en minuscules. XMLHttpRequest devient xml_http_request en snake_case et xmlHttpRequest en camelCase, et getUserID devient get_user_id.",
    },
    {
      question: "La Casse De Titre suit-elle les règles AP ou Chicago ?",
      answer:
        "Non. Elle met en majuscule la première lettre de chaque mot séparé par une espace, mots courts compris, et met le reste de chaque mot en minuscules.",
    },
  ],
};
