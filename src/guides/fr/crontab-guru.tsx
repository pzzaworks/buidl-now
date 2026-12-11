import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Toutes les 15 minutes", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "à la minute 0, à l'heure 9, les jours de semaine 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "à la minute 0, toutes les 2 heures", "0 */2 * * *"],
  ["30 4 1,15 * *", "à la minute 30, à l'heure 4, le jour 1,15 du mois", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "à la minute 0, à l'heure 12, aux mois 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "à la minute 5, à l'heure 4, le dimanche", "5 4 * * 0"],
  ["@weekly", "à la minute 0, à l'heure 0, le dimanche", "0 0 * * 0"],
  ["@yearly", "à la minute 0, à l'heure 0, le jour 1 du mois, en janvier", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "S'exécute selon la planification", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru : expliquer une planification crontab",
  features: [
    "Description en langage courant d'une planification crontab à 5 champs",
    "Détail des champs, avec noms et macros normalisés en nombres",
    "Les 5 prochaines exécutions en ISO 8601 UTC",
    "Macros standard : @yearly, @annually, @monthly, @weekly, @daily et @hourly",
    "Douze expressions courantes à charger en un clic",
  ],
  body: (
    <>
      <Section title="Expliquer une ligne crontab">
        <P>
          Saisissez les cinq champs de planification d&apos;une ligne crontab dans{" "}
          <strong>Expression cron</strong> et appuyez sur{" "}
          <strong>Analyser l&apos;expression</strong> ou sur Entrée. Laissez de côté la partie
          commande : <C>30 4 1,15 * *</C>, et non <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>.
          Le résultat comporte trois parties :
        </P>
        <List>
          <Item>une description de la planification sur une ligne ;</Item>
          <Item>
            le <strong>Détail des champs</strong>, qui affiche chacun des cinq champs sous son nom
            (minute, heure, jour du mois, mois, jour de la semaine) après normalisation, tels
            qu&apos;ils s&apos;appliquent ;
          </Item>
          <Item>
            les <strong>5 prochaines exécutions (UTC)</strong> sous forme de timestamps ISO 8601.
          </Item>
        </List>
        <P>
          La liste <strong>Expressions cron courantes</strong> charge d&apos;un clic l&apos;une de
          douze planifications typiques, chacune étiquetée avec sa description. L&apos;analyse
          utilise la bibliothèque open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> dans votre
          navigateur ; rien n&apos;est envoyé à un serveur.
        </P>
      </Section>

      <Section title="Les cinq champs de crontab">
        <Pre label="ligne crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Chaque champ accepte <C>*</C> pour n&apos;importe quelle valeur, un nombre, une liste (
          <C>1,15</C>), une plage (<C>1-5</C>) ou un pas (<C>*/15</C>, <C>0-20/2</C>). Les noms
          des mois et des jours de la semaine ne tiennent pas compte de la casse. Le format est
          décrit dans la page de manuel{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> et,
          pour la base POSIX, dans la spécification{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , qui n&apos;inclut ni les noms, ni les pas, ni les macros.
        </P>
      </Section>

      <Section title="Exemples de planifications">
        <P>
          La description et les champs normalisés que l&apos;outil affiche pour chaque
          expression. Les noms deviennent des nombres, <C>7</C> devient <C>0</C> pour le dimanche
          et les macros sont développées :
        </P>
        <Table
          caption="Exemples crontab avec la description et le détail des champs affichés par l'outil"
          head={["Expression", "Description", "Détail des champs"]}
          rows={exampleRows}
        />
        <P>
          Les descriptions sont construites à partir de courtes expressions et couvrent les
          nombres simples, les listes, les plages et les pas <C>*/n</C>. Pour les formes qui
          sortent de ce cadre, comme une plage avec un pas (<C>0-20/2</C>), <C>L</C>, <C>#</C>, ou
          une planification qui renseigne les deux champs de jour, l&apos;outil affiche{" "}
          <C>S&apos;exécute selon la planification</C> au lieu de deviner, et c&apos;est la liste
          des exécutions qu&apos;il faut vérifier.
        </P>
      </Section>

      <Section title="Prochaines exécutions et fuseaux horaires">
        <P>
          Les exécutions sont calculées dans le fuseau horaire local de votre navigateur et
          affichées en UTC. Lancé à 10:07 UTC, <C>*/15 * * * *</C> affiche :
        </P>
        <Pre label="5 prochaines exécutions (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Pour des heures fixes, le fuseau compte. Le démon cron d&apos;un serveur utilise le
          fuseau horaire du serveur (souvent UTC), donc <C>0 9 * * *</C> s&apos;y exécute à 09:00.
          Dans un navigateur réglé sur Berlin en hiver, l&apos;outil affiche la même expression à{" "}
          <C>08:00:00.000Z</C>, car il évalue 09:00 heure de Berlin. Comparez les heures UTC avec
          l&apos;horloge du serveur, pas avec la vôtre.
        </P>
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Jour du mois et jour de la semaine ensemble</strong> : cron s&apos;exécute dès
            que l&apos;un des deux champs correspond. <C>0 0 1-7 * 1</C> se déclenche chaque lundi
            et chacun des jours 1 à 7, pas seulement le premier lundi, et l&apos;outil le signale
            sous la description. Un champ qui couvre tous les jours, comme <C>1-31</C>, rend donc
            la planification quotidienne : <C>0 0 1-31 * 1</C> s&apos;affiche comme{" "}
            <C>0 0 * * *</C>, <C>À minuit chaque jour</C>.
          </Item>
          <Item>
            <strong>Un champ de jour qui commence par <C>*</C></strong> inverse la règle. Vixie
            cron et cronie ne s&apos;exécutent alors que les jours qui correspondent aux deux
            champs, donc <C>0 0 */2 * 1</C> se déclenche les lundis qui tombent un jour impair du
            mois (en janvier 2026, le 5 et le 19), et non chaque lundi et chaque jour impair. La
            liste des exécutions suit cette règle, ce que cron-parser seul ne fait pas.
          </Item>
          <Item>
            <strong>Six champs</strong> : crontab n&apos;a pas de champ des secondes, donc{" "}
            <C>0 30 9 * * *</C> est rejeté avec{" "}
            <C>
              Une planification crontab comporte exactement 5 champs (minute heure jour-du-mois mois
              jour-de-la-semaine) ou est une macro comme @daily.
            </C>{" "}
            Le même message apparaît pour <C>@reboot</C>, qui n&apos;a aucune planification à
            afficher, et pour les macros que cron ne définit pas, comme <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Valeurs hors plage</strong> : <C>60 * * * *</C> donne{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, et <C>0 0 * * 8</C> donne{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Caractères non pris en charge</strong> : <C>a b c d e</C> donne{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Extensions</strong> : l&apos;outil accepte aussi les extensions de
            cron-parser <C>L</C>, <C>#</C> et <C>?</C>. Vixie cron et cronie standard ne les
            acceptent pas, alors testez ces planifications sur le système qui les exécutera.
          </Item>
          <Item>
            <strong>Signes pourcentage</strong> : dans la partie commande d&apos;une vraie ligne
            crontab, un <C>%</C> non échappé ouvre l&apos;entrée standard, donc <C>date +%F</C>{" "}
            doit s&apos;écrire <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour obtenir jusqu&apos;à 20 exécutions, des expressions à 6 champs avec secondes et la
          référence complète de la syntaxe, utilisez{" "}
          <ToolLink id="cron-parser" locale="fr">l&apos;analyseur d&apos;expressions cron</ToolLink>
          . Pour construire une expression avec des listes déroulantes au lieu de la saisir,
          utilisez le <ToolLink id="cron-generator" locale="fr">générateur cron</ToolLink>. Pour
          comparer une heure d&apos;exécution avec un timestamp Unix dans vos logs, utilisez le{" "}
          <ToolLink id="epoch-converter" locale="fr">convertisseur epoch</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Que signifie */15 * * * * dans crontab ?",
      answer:
        "La tâche s'exécute toutes les 15 minutes : aux minutes 0, 15, 30 et 45 de chaque heure, tous les jours. Le */15 dans le champ des minutes est un pas sur toute la plage 0-59.",
    },
    {
      question: "Comment exécuter une tâche cron uniquement en semaine ?",
      answer:
        "Mettez 1-5 (ou MON-FRI) dans le champ du jour de la semaine. 0 9 * * 1-5 s'exécute à 09:00 du lundi au vendredi, ce que l'outil décrit comme à la minute 0, à l'heure 9, les jours de semaine 1-5.",
    },
    {
      question: "Dans cron, dimanche vaut-il 0 ou 7 ?",
      answer:
        "Les deux. Les jours de la semaine 0 et 7 désignent le dimanche, et l'outil normalise 7 en 0 dans le détail des champs. Le lundi vaut 1 et le samedi 6.",
    },
    {
      question: "Pourquoi l'outil rejette-t-il mon expression à 6 champs ?",
      answer:
        "Une ligne crontab comporte exactement cinq champs de planification, en commençant par la minute. Un sixième champ pour les secondes est une fonctionnalité de certaines bibliothèques et de certains planificateurs, pas de cron. Utilisez l'Analyseur d'expressions CRON de ce site pour les expressions à 6 champs.",
    },
    {
      question: "Quel fuseau horaire cron utilise-t-il ?",
      answer:
        "Le fuseau horaire de la machine ou du service qui exécute le démon cron, qui est UTC sur de nombreux serveurs. Cet outil évalue la planification dans le fuseau horaire de votre navigateur et liste les exécutions en UTC : vérifiez donc le fuseau du serveur avant de vous fier à une heure fixe.",
    },
  ],
};
