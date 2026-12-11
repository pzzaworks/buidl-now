import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de README pour les fichiers README.md",
  features: [
    "Trois styles de modèle : Minimal, Standard et Détaillé",
    "Champs pour le nom du projet, l'auteur, la description et la liste des fonctionnalités",
    "Commandes d'installation et d'utilisation personnalisées",
    "Choix de licence : MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC ou Unlicense",
    "Table des matières et badge de licence dans le style Détaillé",
    "Copie du Markdown en un clic",
  ],
  body: (
    <>
      <Section title="Générer un README.md">
        <P>
          Choisissez un <strong>Style de modèle</strong>, remplissez les champs et cliquez sur{" "}
          <strong>Générer le README</strong>. Le Markdown apparaît dans{" "}
          <strong>README.md généré</strong> avec un bouton de copie ; enregistrez-le sous{" "}
          <C>README.md</C> à la racine de votre dépôt. <strong>Nom du projet *</strong> est le
          seul champ obligatoire. S&apos;il est vide, cliquer sur Générer le README efface la
          sortie au lieu de produire un fichier.
        </P>
        <P>
          <strong>Commande d&apos;installation</strong> et <strong>Commande d&apos;utilisation</strong>{" "}
          valent au départ <C>npm install</C> et <C>npm start</C>, et <strong>Licence</strong>{" "}
          commence sur MIT. Mettez une fonctionnalité par ligne dans{" "}
          <strong>Fonctionnalités (une par ligne)</strong> : chaque ligne devient une puce
          Markdown, les espaces autour sont supprimés et les lignes vides ignorées. Voici le
          style Minimal pour un petit indexeur :
        </P>
        <Pre label="Minimal">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          La sortie est un instantané. Changer de style ou modifier un champ ne la change pas
          tant que vous ne cliquez pas à nouveau sur Générer le README.{" "}
          <strong>Réinitialiser</strong> remet les champs à leurs valeurs par défaut et efface la
          sortie, mais conserve le style sélectionné.
        </P>
      </Section>

      <Section title="Minimal, Standard ou Détaillé">
        <Table
          caption="Sections de chaque style de modèle"
          head={["Style", "Sections après le titre et la description", "Utilise l'auteur et les fonctionnalités"]}
          rows={[
            ["Minimal", "Installation, Usage, License", "Non"],
            ["Standard", "Features, Installation, Usage, Contributing, License, Author", "Oui"],
            [
              "Détaillé",
              "Badge de licence, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Oui",
            ],
          ]}
        />
        <P>
          Minimal convient aux scripts et aux petits paquets. Standard est un choix par défaut
          raisonnable pour la plupart des projets open source. Détaillé est un squelette
          complet : il ajoute des étapes de clonage et de <C>cd</C> construites à partir du nom
          du projet (en minuscules, espaces remplacés par des tirets, donc « Transfer Indexer »
          devient <C>transfer-indexer</C>), une Table of Contents qui renvoie vers chaque titre,
          et un processus de contribution numéroté.
        </P>
      </Section>

      <Section title="Les textes d'exemple à remplacer">
        <P>
          Les styles Standard et Détaillé comblent les manques avec du texte d&apos;exemple pour
          que la structure soit complète. Cherchez ces éléments dans la sortie avant de publier :
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> quand le champ des
            fonctionnalités est vide, et <C>Your Name</C> quand Auteur est vide.
          </Item>
          <Item>
            Dans Détaillé : <C>github.com/username/...</C> dans l&apos;URL de clonage, les
            identifiants GitHub et Twitter <C>@username</C>, les prérequis{" "}
            <C>Node.js &gt;= 18.0.0</C> et <C>npm &gt;= 9.0.0</C>, les variables{" "}
            <C>.env</C> d&apos;exemple et l&apos;endpoint d&apos;exemple{" "}
            <C>GET /api/example</C>. Supprimez les sections qui ne s&apos;appliquent pas ; une
            bibliothèque sans API HTTP n&apos;a pas besoin d&apos;API Reference.
          </Item>
          <Item>
            La section Testing indique toujours <C>npm test</C>, quelles que soient vos commandes
            d&apos;installation et d&apos;utilisation.
          </Item>
        </List>
        <P>
          Les valeurs des champs sont insérées telles quelles, sans échappement, donc le Markdown
          de votre description (liens, <C>**bold**</C>, code inline) est rendu quand le README
          est affiché. C&apos;est pratique, mais un <C>#</C> ou un <C>*</C> égaré en début de
          ligne se transformera en titre ou en puce.
        </P>
      </Section>

      <Section title="Le badge de licence du style Détaillé">
        <P>
          Détaillé commence par un{" "}
          <Ext href="https://shields.io/badges/static-badge">badge statique Shields.io</Ext>{" "}
          construit à partir du nom de la licence :
        </P>
        <Pre label="Apache 2.0 sélectionnée">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields lit le chemin comme <C>label-message-color</C> séparés par des tirets simples,
          donc un tiret dans le nom de la licence doit s&apos;écrire <C>--</C> (et un underscore{" "}
          <C>__</C>). Le générateur s&apos;en charge pour vous : <C>Apache-2.0</C> devient{" "}
          <C>Apache--2.0</C> et <C>BSD-3-Clause</C> devient <C>BSD--3--Clause</C>, et le badge
          affiche toujours « license: Apache-2.0 ». MIT, ISC et Unlicense n&apos;ont pas de
          tiret et sont utilisés tels quels.
        </P>
      </Section>

      <Section title="Ce qui rend un README utile">
        <P>
          GitHub affiche le README sur la page du dépôt et{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            décrit ce qu&apos;un README doit couvrir
          </Ext> : ce que fait le projet, pourquoi il est utile, comment démarrer, où obtenir de
          l&apos;aide et qui le maintient. Les sections générées correspondent à cette liste.
          Quelques éléments que les modèles ne peuvent pas connaître et que vous devriez
          ajouter : un exemple d&apos;une ligne de sortie réelle, les versions ou chaînes prises
          en charge, et l&apos;état du projet.
        </P>
        <P>
          Le fichier est en{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, qui ajoute
          les tableaux et les blocs de code délimités à{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. Pour voir son rendu avant de
          pousser, collez-le dans l&apos;
          <ToolLink id="markdown-preview" locale="fr">aperçu Markdown</ToolLink>, ou
          convertissez-le en HTML avec{" "}
          <ToolLink id="markdown-html" locale="fr">Markdown vers HTML</ToolLink>.
        </P>
      </Section>

      <Section title="À associer à un LICENSE et un .gitignore">
        <P>
          Le README ne fait que nommer la licence. Le texte juridique a sa place dans un fichier{" "}
          <C>LICENSE</C> séparé, vers lequel le style Détaillé pointe déjà : créez-le avec le{" "}
          <ToolLink id="license-generator" locale="fr">générateur de licence</ToolLink>. Pour un
          nouveau dépôt, le{" "}
          <ToolLink id="gitignore-generator" locale="fr">générateur de .gitignore</ToolLink>{" "}
          couvre le troisième fichier par lequel commencent la plupart des projets.
        </P>
        <P>
          Tout est généré par JavaScript dans votre navigateur. Les détails du projet que vous
          saisissez ne sont ni envoyés à un serveur ni stockés, et fermer l&apos;onglet les fait
          disparaître.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer un fichier README.md ?",
      answer:
        "Choisissez un style de modèle, saisissez au moins un nom de projet, ajoutez une description, des fonctionnalités et des commandes, puis cliquez sur Générer le README. Copiez le Markdown et enregistrez-le sous README.md à la racine de votre dépôt.",
    },
    {
      question: "Quel style de README choisir ?",
      answer:
        "Minimal ne contient que l'installation, l'utilisation et la licence. Standard ajoute les sections fonctionnalités, contribution et auteur. Détaillé ajoute un badge, une table des matières, les prérequis, la configuration, la référence d'API et les tests, avec du texte d'exemple à remplacer.",
    },
    {
      question: "Pourquoi l'URL du badge contient-elle Apache--2.0 ?",
      answer:
        "Shields.io sépare le libellé, le message et la couleur du badge par des tirets simples, donc un tiret dans le nom de la licence doit être doublé. Le générateur écrit Apache-2.0 sous la forme Apache--2.0, GPL-3.0 sous la forme GPL--3.0 et BSD-3-Clause sous la forme BSD--3--Clause, et le badge affiche le nom avec des tirets simples.",
    },
    {
      question: "Le générateur de README crée-t-il aussi le fichier LICENSE ?",
      answer:
        "Non. Il mentionne seulement la licence dans le README. Utilisez le générateur de licence pour créer le fichier LICENSE lui-même.",
    },
  ],
};
