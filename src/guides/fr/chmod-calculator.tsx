import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Aucun accès"],
  ["1", "--x", "Exécution seule"],
  ["2", "-w-", "Écriture seule"],
  ["3", "-wx", "Écriture et exécution"],
  ["4", "r--", "Lecture seule"],
  ["5", "r-x", "Lecture et exécution"],
  ["6", "rw-", "Lecture et écriture"],
  ["7", "rwx", "Lecture, écriture et exécution"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Calculateur chmod : permissions de fichiers en octal et en symbolique",
  features: [
    "Définissez lecture, écriture et exécution pour le propriétaire, le groupe et les autres avec des cases à cocher",
    "Convertissez un mode octal à 3 ou 4 chiffres en notation rwx et inversement",
    "Bits setuid, setgid et sticky, avec s, S, t et T en forme symbolique",
    "Erreurs claires pour les saisies illisibles",
    "Commande chmod prête à copier",
    "Préréglages pour 755, 644, 777, 700, 600 et 444",
    "Tableau de détail des permissions par rôle",
  ],
  body: (
    <>
      <Section title="Calculer une valeur chmod">
        <P>
          Le calculateur synchronise trois vues des mêmes permissions. Cochez les cases{" "}
          <strong>Lecture (r)</strong>, <strong>Écriture (w)</strong> et{" "}
          <strong>Exécution (x)</strong> pour <strong>Propriétaire (User)</strong>,{" "}
          <strong>Groupe</strong> et <strong>Autres (World)</strong>, saisissez trois ou quatre
          chiffres dans <strong>Numérique (octal)</strong>, ou saisissez neuf caractères dans{" "}
          <strong>Symbolique</strong>. Quelle que soit la vue modifiée, les deux autres suivent.
        </P>
        <P>
          Sous les champs, <strong>chmod Commande</strong> affiche la commande à exécuter, par
          exemple <C>chmod 640 filename</C> ; copiez-la et remplacez <C>filename</C> par votre
          chemin. Les boutons <strong>Préréglages courants</strong> chargent 755, 644, 777, 700,
          600 et 444, <strong>Réinitialiser par défaut (755)</strong> revient à{" "}
          <C>rwxr-xr-x</C>, et le tableau <strong>Détail des permissions</strong> liste chaque
          rôle avec ses bits 4, 2 et 1, son chiffre et son triplet rwx.
        </P>
      </Section>

      <Section title="Fonctionnement des permissions octales">
        <P>
          Chacun des trois rôles reçoit un chiffre octal, obtenu en additionnant lecture (4),
          écriture (2) et exécution (1). Le premier chiffre correspond au propriétaire du fichier,
          le deuxième à son groupe, le troisième à tous les autres. Saisir <C>640</C> donne{" "}
          <C>rw-r-----</C> : le propriétaire peut lire et écrire (4 + 2), le groupe peut lire (4)
          et les autres n&apos;ont rien (0). Saisir <C>rwxr-x---</C> dans Symbolique donne{" "}
          <C>750</C>.
        </P>
        <Table caption="Chiffres de permission octaux" head={["Chiffre", "Symbolique", "Signification"]} rows={digitRows} />
        <P>
          Le format est défini par POSIX ; consultez la{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            spécification de chmod
          </Ext>{" "}
          et le{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            manuel GNU coreutils
          </Ext>{" "}
          pour la syntaxe complète.
        </P>
      </Section>

      <Section title="Valeurs de permission courantes">
        <Table
          caption="Valeurs chmod courantes et leurs usages"
          head={["Octal", "Symbolique", "Usage typique"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Répertoires, scripts et binaires que tout le monde peut exécuter"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Fichiers ordinaires : pages web, configuration, code source"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Répertoires privés comme ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Secrets : clés privées SSH, fichiers .env, tokens"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Fichiers que personne ne doit modifier"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "N'importe qui peut le modifier ou le remplacer ; à éviter"],
          ]}
        />
        <P>
          Recourir à 777 pour corriger une erreur « permission denied » masque généralement le
          vrai problème, le plus souvent un mauvais propriétaire ou un mauvais groupe. Vérifiez-les
          avec <C>ls -l</C> et corrigez-les avec <C>chown</C> avant d&apos;élargir le mode.
          OpenSSH refuse aussi d&apos;utiliser une clé privée lisible par d&apos;autres
          utilisateurs, les clés exigent donc 600 (ou 400).
        </P>
      </Section>

      <Section title="Fichiers et répertoires">
        <P>Les mêmes bits ont un sens différent sur un répertoire :</P>
        <List>
          <Item>
            <strong>r</strong> liste les noms du répertoire.
          </Item>
          <Item>
            <strong>w</strong> crée, renomme et supprime des entrées dans le répertoire (avec x).
          </Item>
          <Item>
            <strong>x</strong> permet d&apos;entrer dans le répertoire et d&apos;atteindre les
            fichiers qu&apos;il contient. Sans x, le droit de lecture seul donne les noms mais pas
            les fichiers.
          </Item>
        </List>
        <P>
          C&apos;est pourquoi les répertoires sont généralement en 755 ou 700 et les fichiers en
          644 ou 600. Un <C>chmod -R 644</C> récursif retire x de tous les répertoires et vous en
          bloque l&apos;accès. Utilisez un <C>X</C> majuscule, qui n&apos;ajoute l&apos;exécution
          qu&apos;aux répertoires et aux fichiers qui l&apos;ont déjà :
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid et le sticky bit">
        <P>
          Un quatrième chiffre octal placé devant les trois autres contient les bits spéciaux :
          setuid (4), setgid (2) et sticky (1). Saisissez un mode à 4 chiffres dans{" "}
          <strong>Numérique (octal)</strong> ou cochez les cases <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong> et <strong>Sticky (1)</strong> sous{" "}
          <strong>Bits spéciaux</strong>. Lorsqu&apos;aucun bit spécial n&apos;est défini, le
          mode s&apos;affiche sur trois chiffres, donc <C>0755</C> donne{" "}
          <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Bits de permission spéciaux"
          head={["Octal", "Symbolique", "Signification"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid : le programme s'exécute en tant que propriétaire du fichier (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid : s'exécute avec le groupe du fichier ; sur un répertoire, les nouveaux fichiers héritent de son groupe"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky sur un répertoire partagé comme /tmp : seul le propriétaire d'un fichier peut le supprimer"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid sans exécution, affiché avec un S majuscule (généralement une erreur)"],
          ]}
        />
        <P>
          En forme symbolique, les bits spéciaux remplacent la lettre d&apos;exécution d&apos;un
          rôle : <C>s</C> à la position du propriétaire pour setuid, <C>s</C> à la position du
          groupe pour setgid et <C>t</C> à la dernière position pour sticky. Une lettre minuscule
          signifie que l&apos;exécution est aussi activée, un <C>S</C> ou un <C>T</C> majuscule
          qu&apos;elle ne l&apos;est pas, donc <C>rwxrwxrwT</C> vaut <C>1776</C>. GNU chmod
          conserve les bits setuid et setgid d&apos;un répertoire quand vous donnez un mode à 3
          chiffres ; effacez-les avec un zéro initial explicite comme <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Ce que le calculateur ne couvre pas">
        <List>
          <Item>
            <strong>Les modes symboliques relatifs.</strong> <C>u+x</C>, <C>g-w</C> ou <C>a=r</C>{" "}
            font partie de la syntaxe de chmod, mais le champ Symbolique n&apos;accepte que la
            forme à neuf caractères <C>rwxr-xr-x</C>, en minuscules à part <C>S</C> et <C>T</C>.
          </Item>
          <Item>
            <strong>Le caractère de type de fichier.</strong> <C>ls -l</C> affiche dix caractères,
            comme <C>-rw-r--r--</C> ou <C>drwxr-xr-x</C>. Collez uniquement les neuf derniers.
          </Item>
        </List>
        <P>
          Chaque position symbolique n&apos;accepte que sa propre lettre ou <C>-</C>, donc{" "}
          <C>wr-r--r--</C> est rejeté au lieu d&apos;être interprété autrement. Une saisie qui ne
          convient pas (un chiffre supérieur à 7, moins de trois chiffres, des lettres au mauvais
          endroit, <C>RWX</C> en majuscules) affiche une erreur sous le champ, comme{" "}
          <C>Mode invalide : saisissez 3 ou 4 chiffres octaux (0-7), comme 755 ou 4755.</C>, et
          les autres vues conservent la dernière valeur valide jusqu&apos;à ce que la saisie soit
          corrigée.
        </P>
        <P>
          Les nouveaux fichiers reçoivent leur mode du <C>umask</C> du processus : avec le umask
          courant <C>022</C>, les fichiers démarrent à 644 (666 avec 022 masqué) et les répertoires à
          755.
        </P>
      </Section>

      <Section title="Confidentialité et outils associés">
        <P>
          Tout est calculé dans votre navigateur ; rien de ce que vous saisissez n&apos;est envoyé
          nulle part. Pour d&apos;autres conversions en octal, binaire ou hex, utilisez le{" "}
          <ToolLink id="number-base" locale="fr">
            convertisseur de base numérique
          </ToolLink>
          . Lorsque vous configurez un serveur, le{" "}
          <ToolLink id="crontab-guru" locale="fr">
            Crontab Guru
          </ToolLink>{" "}
          explique les planifications cron et le{" "}
          <ToolLink id="cidr-calculator" locale="fr">
            calculateur CIDR
          </ToolLink>{" "}
          calcule les plages du pare-feu.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Que signifie chmod 755 ?",
      answer:
        "755 correspond à rwxr-xr-x : le propriétaire peut lire, écrire et exécuter (7 = 4 + 2 + 1), tandis que le groupe et tous les autres peuvent lire et exécuter (5 = 4 + 1) mais pas écrire. C'est le mode habituel des répertoires et des scripts ou programmes que d'autres peuvent exécuter.",
    },
    {
      question: "Quelle est la différence entre chmod 644 et 755 ?",
      answer:
        "Les deux ne permettent l'écriture qu'au propriétaire. 644 (rw-r--r--) ne donne le droit d'exécution à personne, ce qui convient aux fichiers ordinaires. 755 (rwxr-xr-x) ajoute l'exécution pour tout le monde, ce dont un répertoire a besoin pour qu'on puisse y entrer et un script pour être exécuté.",
    },
    {
      question: "Comment convertir des permissions rwx en nombres ?",
      answer:
        "Découpez les neuf caractères en trois groupes de trois et ajoutez 4 pour r, 2 pour w et 1 pour x dans chaque groupe. rw-r----- donne 6, 4 et 0, donc 640. Saisissez la chaîne dans le champ Symbolique et le calculateur affiche le nombre et la commande chmod.",
    },
    {
      question: "Le calculateur prend-il en charge setuid, setgid et le sticky bit ?",
      answer:
        "Oui. Saisissez un mode à 4 chiffres comme 4755, 2755 ou 1777, cochez la case Setuid (4), Setgid (2) ou Sticky (1), ou saisissez s, S, t ou T aux positions d'exécution du champ Symbolique. 4755 s'affiche rwsr-xr-x et 1777 rwxrwxrwt.",
    },
    {
      question: "Pourquoi chmod 777 est-il une mauvaise idée ?",
      answer:
        "777 permet à chaque utilisateur du système de modifier ou de remplacer le fichier et, pour un répertoire, d'y supprimer n'importe quel fichier. Il corrige rarement la vraie cause d'une erreur de permission, qui est généralement un mauvais propriétaire ou un mauvais groupe. Corrigez la propriété avec chown et utilisez plutôt 755 ou 644.",
    },
  ],
};
