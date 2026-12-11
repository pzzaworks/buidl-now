import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur d'expressions cron",
  features: [
    "Construisez une expression cron à 5 champs à partir de listes déroulantes",
    "Six préréglages en un clic pour les planifications courantes",
    "Pas pour les minutes et les heures, ensembles jours de semaine et week-end",
    "Description en langage courant de l'expression",
    "Copiez l'expression en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Construire une expression cron avec des listes déroulantes">
        <P>
          Choisissez une valeur dans chacune des cinq listes déroulantes, <strong>Minute</strong>,{" "}
          <strong>Heure</strong>, <strong>Jour du mois</strong>, <strong>Mois</strong> et{" "}
          <strong>Jour de la semaine</strong>, et le champ <strong>Expression cron</strong> se met
          à jour au fur et à mesure, avec un bouton de copie à côté. En dessous, l&apos;encadré{" "}
          <strong>Description lisible</strong> relit l&apos;expression en langage courant, pour
          que vous puissiez vérifier que vous avez construit ce que vous vouliez. Chaque champ
          démarre sur <strong>Chaque (*)</strong>, ce qui donne <C>* * * * *</C>, « Chaque
          minute », et <strong>Réinitialiser par défaut</strong> vous y ramène.
        </P>
        <P>
          La rangée <strong>Préréglages rapides</strong> remplit les cinq champs d&apos;un coup :
          Chaque minute, Chaque heure, Chaque jour à minuit, Chaque jour à midi, Chaque lundi à 9 h
          et Chaque jour de semaine à 9 h. Un préréglage n&apos;est qu&apos;un point de départ ;
          modifiez ensuite n&apos;importe quelle liste. Par exemple, Chaque jour de semaine à 9 h
          définit <C>0 9 * * 1-5</C>, décrit comme « À la minute 0, à 9:00, en semaine ».
        </P>
      </Section>

      <Section title="Ce que propose chaque liste déroulante">
        <Table
          caption="Valeurs disponibles dans chaque champ"
          head={["Champ", "Options", "Plage"]}
          rows={[
            ["Minute", <>Chaque, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C>, ou une minute précise</>, "0-59"],
            ["Heure", <>Chaque, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C>, ou une heure précise</>, "0-23"],
            ["Jour du mois", "Chaque, ou un jour précis", "1-31"],
            ["Mois", "Chaque, ou un mois par son nom (enregistré sous son numéro)", "1-12"],
            ["Jour de la semaine", <>Chaque, Jours de semaine (<C>1-5</C>), Week-ends (<C>0,6</C>), ou un jour précis</>, "0-6, dimanche vaut 0"],
          ]}
        />
        <P>
          La liste des heures affiche les valeurs sous la forme <C>09:00</C> pour faciliter la
          lecture, mais seule l&apos;heure entre dans l&apos;expression ; les minutes viennent du
          champ Minute. Ainsi, Minute 30 avec Heure <C>*/2</C> donne <C>30 */2 * * *</C>, « À la
          minute 30, toutes les 2 heures », et Minute 0, Heure 0, Jour du mois 1 et Mois Janvier
          donnent <C>0 0 1 1 *</C>, « À la minute 0, à 0:00, le 1 du mois, en janvier ».
        </P>
        <P>
          Les listes couvrent les valeurs uniques, quelques pas et les deux ensembles de jours.
          Cron lui-même accepte aussi des listes comme <C>0,30</C>, des plages comme <C>9-17</C>,
          des pas sur n&apos;importe quel champ et des noms de mois ou de jours. Pour les utiliser,
          copiez l&apos;expression générée, modifiez-la à la main, puis collez-la dans{" "}
          <ToolLink id="cron-parser" locale="fr">l&apos;analyseur d&apos;expressions cron</ToolLink>{" "}
          pour voir les prochaines exécutions. Le guide de l&apos;analyseur contient aussi
          l&apos;aide-mémoire complet de la syntaxe.
        </P>
      </Section>

      <Section title="Bien lire la description">
        <P>
          La description est construite champ par champ et assemblée avec des virgules. C&apos;est
          une vérification rapide, pas un simulateur de planification, mais elle suit les règles
          qu&apos;applique cron quand il exécute la tâche :
        </P>
        <List>
          <Item>
            <strong>Une minute avec un pas ou <C>*</C> et une heure fixe s&apos;exécute plusieurs fois.</strong>{" "}
            <C>*/15 9 * * *</C> est décrit comme « Toutes les 15 minutes, de 9:00 à 9:45 » :
            quatre exécutions, à 09:00, 09:15, 09:30 et 09:45. <C>* 9 * * *</C> donne « Chaque
            minute, de 9:00 à 9:59 », soit 60 exécutions. Pour une seule exécution, mettez un
            nombre dans le champ Minute : Minute 0 avec Heure 9 donne <C>0 9 * * *</C>, « À la
            minute 0, à 9:00 ».
          </Item>
          <Item>
            <strong>Une minute avec un pas et une heure avec un pas.</strong>{" "}
            <C>*/15 */2 * * *</C> donne « Toutes les 15 minutes, toutes les 2 heures ». Les deux
            pas s&apos;appliquent : la tâche s&apos;exécute toutes les 15 minutes pendant une heure
            sur deux, de 00:00 à 00:45, puis de 02:00 à 02:45, et ainsi de suite.
          </Item>
          <Item>
            <strong>Jour du mois et jour de la semaine ensemble signifient l&apos;un ou l&apos;autre.</strong>{" "}
            <C>0 0 15 * 1</C> est décrit comme « À la minute 0, à 0:00, le 15 du mois ou le
            lundi ». Le cron standard l&apos;exécute le 15 <em>et</em> chaque lundi : quand les deux
            champs de jour sont restreints, un jour qui correspond à l&apos;un ou à l&apos;autre
            compte. Le{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">manuel crontab(5)</Ext>{" "}
            le précise. Un mois limite quand même les deux, donc <C>0 9 1 1 1-5</C> donne « À la
            minute 0, à 9:00, le 1 du mois ou en semaine, en janvier ». Laissez l&apos;un des deux
            champs de jour sur Chaque pour ne restreindre que par l&apos;autre.
          </Item>
          <Item>
            <strong>Les heures suivent le format de votre langue.</strong> En français, elles
            s&apos;affichent sur 24 heures : l&apos;heure 0 donne 0:00 (minuit) et l&apos;heure 12
            donne 12:00 (midi). L&apos;expression elle-même utilise toujours l&apos;horloge de
            24 heures.
          </Item>
        </List>
        <P>
          En cas de doute, collez l&apos;expression dans{" "}
          <ToolLink id="cron-parser" locale="fr">l&apos;analyseur</ToolLink> ou dans{" "}
          <ToolLink id="crontab-guru" locale="fr">Crontab Guru</ToolLink>, qui listent les
          prochaines exécutions réelles.
        </P>
      </Section>

      <Section title="Où utiliser l'expression">
        <P>
          Le résultat suit le format classique à cinq champs du cron Unix, décrit dans la{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            spécification POSIX de crontab
          </Ext>
          . Les mêmes cinq champs fonctionnent dans la plupart des planificateurs, avec de petites
          différences :
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Une ligne de crontab s&apos;exécute dans le fuseau horaire du serveur. Les{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              planifications GitHub Actions
            </Ext>{" "}
            s&apos;exécutent toujours en UTC, peuvent démarrer en retard quand les runners sont
            occupés et ne tournent pas plus souvent que toutes les 5 minutes.
          </Item>
          <Item>
            Un{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              CronJob Kubernetes
            </Ext>{" "}
            utilise le fuseau horaire du contrôleur, sauf si vous définissez <C>timeZone</C>.
          </Item>
          <Item>
            Quartz et Spring attendent six champs ou plus, en commençant par les secondes : une
            expression à cinq champs issue de cet outil doit donc y recevoir un <C>0</C> en tête.
            Quartz veut aussi <C>?</C> dans l&apos;un des deux champs de jour.
          </Item>
        </List>
        <P>
          Comme l&apos;heure choisie est lue dans le fuseau horaire du planificateur, quel
          qu&apos;il soit, décidez-en d&apos;abord. 9 h sur un serveur en UTC n&apos;est pas 9 h
          dans votre bureau. Pour transformer une exécution prévue en timestamp Unix à comparer
          avec des logs, utilisez le{" "}
          <ToolLink id="epoch-converter" locale="fr">convertisseur epoch</ToolLink>.
        </P>
      </Section>

      <Section title="Fonctionne dans votre navigateur">
        <P>
          L&apos;expression et sa description sont construites par du JavaScript dans la page à
          mesure que vous modifiez les listes. Rien n&apos;est envoyé à un serveur ni enregistré,
          et l&apos;outil ne planifie ni n&apos;exécute rien : il écrit seulement le texte que vous
          collez dans votre propre planificateur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer une expression cron pour chaque jour de semaine à 9 h ?",
      answer:
        "Appuyez sur le préréglage Chaque jour de semaine à 9 h, ou réglez Minute sur 0, Heure sur 9 et Jour de la semaine sur Jours de semaine (1-5). Le résultat est 0 9 * * 1-5. Il s'exécute à 09:00 dans le fuseau horaire du planificateur dans lequel vous le collez.",
    },
    {
      question: "Que signifie */15 dans une expression cron ?",
      answer:
        "C'est un pas : une valeur sur 15 du champ, en partant de la plus petite. Dans le champ des minutes, */15 s'exécute aux minutes 0, 15, 30 et 45 de chaque heure autorisée par les autres champs.",
    },
    {
      question: "Pourquoi ma tâche s'exécute-t-elle plus de jours que prévu ?",
      answer:
        "Si vous définissez à la fois Jour du mois et Jour de la semaine, le cron standard exécute la tâche dès que l'un des deux correspond, et la description le dit : 0 0 15 * 1 donne « le 15 du mois ou le lundi » et s'exécute le 15 et chaque lundi. Laissez l'un des deux champs sur Chaque (*) pour ne restreindre que par l'autre.",
    },
    {
      question: "Puis-je construire des expressions avec des plages ou des listes ?",
      answer:
        "Les listes déroulantes proposent des valeurs uniques, quelques pas et les ensembles jours de semaine et week-end. Pour des listes comme 0,30 ou des plages comme 9-17, copiez l'expression, modifiez-la à la main et vérifiez les exécutions avec l'analyseur d'expressions cron.",
    },
    {
      question: "Le générateur cron utilise-t-il mon fuseau horaire ?",
      answer:
        "Non. Une expression cron n'a pas de fuseau horaire propre. Les heures choisies sont lues dans le fuseau horaire du système qui exécute la tâche, c'est-à-dire UTC sur GitHub Actions et sur de nombreux serveurs.",
    },
  ],
};
