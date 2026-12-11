import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de .gitignore",
  features: [
    "16 modèles pour des langages, frameworks, systèmes d'exploitation, éditeurs et outils",
    "Combinez autant de modèles que vous voulez dans un seul .gitignore",
    "Les règles répétées d'un modèle à l'autre sont supprimées",
    "Raccourcis Tout sélectionner et Tout effacer",
    "Chaque modèle garde un en-tête en commentaire qui indique sa source",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Générer un fichier .gitignore">
        <P>
          Cochez les modèles qui correspondent à votre projet sous{" "}
          <strong>Sélectionner des modèles</strong> et cliquez sur{" "}
          <strong>Générer le .gitignore</strong>. Le résultat apparaît dans{" "}
          <strong>.gitignore généré</strong> avec un bouton de copie ; enregistrez-le dans un fichier
          nommé <C>.gitignore</C> à la racine de votre dépôt. Node.js, macOS et VS Code sont cochés à
          l&apos;ouverture de la page, ce qui couvre un projet JavaScript typique sur Mac.
        </P>
        <P>
          Chaque modèle commence par un commentaire comme <C># Node.js</C> et les modèles sont
          séparés par une ligne vide, ce qui permet de voir d&apos;où vient chaque règle. Ils
          apparaissent dans l&apos;ordre où vous les avez cochés, pas dans l&apos;ordre affiché à
          l&apos;écran. Tout effacer, puis VS Code, puis Linux donne :
        </P>
        <Pre label=".gitignore généré">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          La sortie ne suit pas les cases à cocher en direct. Après avoir modifié la sélection,
          cliquez de nouveau sur Générer le .gitignore. Si rien n&apos;est coché, la sortie est vidée.
        </P>
      </Section>

      <Section title="Modèles disponibles">
        <Table
          caption="Modèles par catégorie"
          head={["Catégorie", "Modèles"]}
          rows={[
            ["Langages", "Node.js, Python, Java, Go, Rust"],
            ["Frameworks", "React, Vue, Next.js"],
            ["OS", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Outils", "Docker, Terraform"],
          ]}
        />
        <P>
          Les modèles sont des listes courtes et choisies dans l&apos;esprit de la collection{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> de GitHub, pas des
          copies, et ils suivent ses choix sur ce qui reste suivi : Rust n&apos;ignore pas{" "}
          <C>Cargo.lock</C> et Go n&apos;ignore pas <C>vendor/</C>. Une bonne combinaison comprend un
          langage, le framework s&apos;il y en a un, les systèmes d&apos;exploitation utilisés par votre
          équipe et leurs éditeurs. Les fichiers d&apos;OS et d&apos;éditeur conviennent aussi très bien à
          un fichier d&apos;exclusion global (voir plus bas), ce qui évite de les répéter dans chaque
          dépôt.
        </P>
      </Section>

      <Section title="Relisez le résultat avant de le committer">
        <P>
          Un fichier généré est un point de départ. Relisez-le une fois, car quelques règles
          pourraient ne pas convenir à votre projet :
        </P>
        <List>
          <Item>
            <strong>Rust n&apos;ignore que la sortie de compilation.</strong> <C>/target/</C> et{" "}
            <C>/debug/</C> sont ancrés à la racine du dépôt, comme les écrit <C>cargo new</C>, si
            bien qu&apos;un dossier de module <C>src/debug</C> n&apos;est pas concerné.{" "}
            <C>Cargo.lock</C> reste suivi : la{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              FAQ de Cargo
            </Ext>{" "}
            conseille de le committer par défaut, pour les bibliothèques comme pour les applications.
            Une crate en dehors d&apos;un workspace, avec son propre dossier <C>target</C>, a besoin de
            sa propre règle.
          </Item>
          <Item>
            <strong>Docker n&apos;ignore que les surcharges Compose locales</strong> :{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> et leurs jumeaux en{" "}
            <C>.yml</C>/<C>.yaml</C>. Compose fusionne automatiquement un fichier de surcharge dans{" "}
            <C>compose.yaml</C>, ce qui en fait l&apos;endroit habituel pour les ports et les montages
            propres à chaque développeur. Votre <C>compose.yaml</C> ou <C>docker-compose.yml</C> reste
            suivi. Si votre équipe committe une surcharge partagée, supprimez ces lignes.
          </Item>
          <Item>
            <strong>Python ignore <C>lib/</C>, <C>build/</C> et <C>dist/</C>.</strong> Si votre code
            source se trouve dans un dossier nommé <C>lib</C>, ces fichiers resteront silencieusement
            hors de Git.
          </Item>
          <Item>
            <strong>Java ignore les archives</strong> comme <C>*.jar</C>, <C>*.zip</C> et{" "}
            <C>*.tar.gz</C>, mais réintègre <C>gradle-wrapper.jar</C>, dont le wrapper Gradle a besoin.
          </Item>
          <Item>
            <strong>Les modèles qui se chevauchent sont dédoublonnés.</strong> Une règle déjà ajoutée
            par un modèle précédent est omise, tout comme un bloc de commentaire dont toutes les règles
            étaient des doublons ; chaque modèle garde son en-tête <C># Name</C>. Avec Tout
            sélectionner, <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C> et <C>*~</C> n&apos;apparaissent
            chacun qu&apos;une fois. Comme Git applique la dernière règle qui correspond, un doublon est
            conservé quand une règle <C>!</C> placée entre les deux copies pourrait viser les mêmes
            fichiers : avec Vue puis VS Code, <C>.vscode/*</C> et <C>!.vscode/extensions.json</C>{" "}
            apparaissent tous deux deux fois, et le résultat est le même que si toutes les lignes
            étaient conservées.
          </Item>
        </List>
        <P>
          Les modèles Node.js et Python ignorent les fichiers <C>.env</C>, et Node.js ignore aussi{" "}
          <C>.env.local</C> et les variantes <C>.local</C> propres à chaque environnement. Gardez ces
          lignes : elles empêchent des identifiants de finir dans votre historique. Si vous partagez un
          modèle comme <C>.env.example</C>, il n&apos;est pas visé par ces motifs et sera committé.
        </P>
      </Section>

      <Section title="Comment fonctionnent les motifs .gitignore">
        <P>
          Les règles sont définies dans la{" "}
          <Ext href="https://git-scm.com/docs/gitignore">documentation de gitignore</Ext>. Voici
          celles que vous rencontrerez dans le fichier généré :
        </P>
        <Table
          caption="Syntaxe des motifs gitignore"
          head={["Motif", "Signification", "Exemple tiré des modèles"]}
          rows={[
            [<C key="p">*</C>, "N'importe quels caractères sauf /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "N'importe quel nombre de répertoires", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Exactement un caractère sauf /", "Aucun ; utile pour des noms comme log?.txt"],
            [<C key="p">[abc]</C>, "Un caractère de l'ensemble ou de la plage", <C key="e">*.py[cod]</C>],
            ["/ final", "Ne correspond qu'aux répertoires", <C key="e">node_modules/</C>],
            ["/ initial", "Ancré au dossier du .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Réintègre un fichier exclu par une règle précédente", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Ligne de commentaire", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Une règle <C>!</C> ne peut pas réintégrer un fichier dont le répertoire parent est ignoré,
          car Git ne regarde jamais à l&apos;intérieur d&apos;un répertoire exclu. C&apos;est pourquoi le
          modèle VS Code ignore <C>.vscode/*</C> (le contenu) plutôt que <C>.vscode/</C> (le dossier) :
          les fichiers de paramètres partagés peuvent alors être réintégrés.
        </P>
      </Section>

      <Section title="Fichiers déjà suivis">
        <P>
          <C>.gitignore</C> n&apos;affecte que les fichiers non suivis. Si un fichier a été committé
          avant que vous ajoutiez la règle, Git continue de le suivre. Retirez-le de l&apos;index tout
          en le gardant sur le disque, puis committez :
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Si le fichier contenait un secret, le retirer maintenant ne l&apos;efface pas de
          l&apos;historique : changez ce secret. Pour les fichiers personnels qui ne doivent figurer
          dans aucun dépôt, définissez un fichier d&apos;exclusion global avec{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C>, et pour les règles dont vous
          seul avez besoin dans un dépôt donné, utilisez <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Privé et hors ligne">
        <P>
          Les modèles sont intégrés à la page et combinés par JavaScript dans votre navigateur. Rien
          de votre sélection n&apos;est envoyé à un serveur. Pour configurer un nouveau dépôt, un{" "}
          <ToolLink id="readme-generator" locale="fr">
            générateur de README
          </ToolLink>{" "}
          et un{" "}
          <ToolLink id="license-generator" locale="fr">
            générateur de fichier LICENSE
          </ToolLink>{" "}
          peuvent aussi vous servir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer un fichier .gitignore ?",
      answer:
        "Cochez les modèles correspondant à votre langage, votre framework, votre système d'exploitation et votre éditeur, cliquez sur Générer le .gitignore, copiez le résultat et enregistrez-le sous le nom .gitignore à la racine de votre dépôt.",
    },
    {
      question: "Pourquoi un fichier est-il encore suivi après l'avoir ajouté au .gitignore ?",
      answer:
        "Un .gitignore ne s'applique qu'aux fichiers non suivis. Lancez git rm --cached sur le fichier (ou git rm -r --cached sur un dossier) et committez ; le fichier reste sur le disque mais Git cesse de le suivre.",
    },
    {
      question: "Faut-il committer les fichiers .env ?",
      answer:
        "Non. Ils contiennent généralement des identifiants. Les modèles Node.js et Python ignorent .env, et Node.js ignore aussi .env.local et ses variantes. Committez plutôt un .env.example avec des valeurs factices.",
    },
    {
      question: "Puis-je combiner plusieurs modèles ?",
      answer:
        "Oui. Cochez-en autant que nécessaire. Ils sont assemblés dans l'ordre où vous les avez cochés, chacun avec son propre en-tête en commentaire, et une règle déjà ajoutée par un modèle précédent est omise, sauf si une négation placée entre les deux rend la répétition utile.",
    },
  ],
};
