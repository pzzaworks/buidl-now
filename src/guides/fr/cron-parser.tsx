import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Toutes les 5 minutes", "10:10, 10:15, 10:20 le 15 janv."],
  ["30 3 * * *", "Chaque jour à 03:30", "16, 17, 18 janv. à 03:30"],
  ["0 9 * * 1-5", "En semaine à 09:00", "Ven. 16 janv., lun. 19 janv., mar. 20 janv. à 09:00"],
  ["0 0 1 * *", "Minuit le 1er de chaque mois", "1er févr., 1er mars, 1er avr. à 00:00"],
  ["0 */6 * * *", "Toutes les 6 heures, à l'heure pile", "15 janv. 12:00, 15 janv. 18:00, 16 janv. 00:00"],
  ["*/15 9-17 * * 1-5", "Toutes les 15 minutes, de 09:00 à 17:45, en semaine", "10:15, 10:30, 10:45 le 15 janv."],
  ["0 0 1,15 * *", "Minuit le 1er et le 15", "1er févr., 15 févr., 1er mars"],
  ["0 12 * * SUN", "Le dimanche à midi", "18 janv., 25 janv., 1er févr. à 12:00"],
  ["0 0 L * *", "Minuit le dernier jour du mois", "31 janv., 28 févr., 31 mars"],
  ["0 0 * * 5L", "Minuit le dernier vendredi du mois", "30 janv., 27 févr., 27 mars"],
  ["0 0 * * 1#1", "Minuit le premier lundi du mois", "2 févr., 2 mars, 6 avr."],
  ["@weekly", "Le dimanche à minuit", "18 janv., 25 janv., 1er févr."],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Analyseur d'expressions cron",
  features: [
    "Description en langage courant d'une expression cron",
    "Les 1 à 20 prochaines exécutions en ISO 8601 UTC",
    "Expressions à 5 champs et à 6 champs (secondes)",
    "Plages, listes, pas, L, #, H et macros du type @daily",
    "Préréglages en un clic pour les planifications courantes",
  ],
  body: (
    <>
      <Section title="Analyser une expression cron">
        <P>
          Saisissez ou collez une expression comme <C>*/5 * * * *</C>, choisissez combien
          d&apos;exécutions à venir vous voulez (de 1 à 20) et appuyez sur{" "}
          <strong>Analyser l&apos;expression</strong>. Vous obtenez une description de la
          planification sur une ligne et les prochaines exécutions sous forme de timestamps
          ISO 8601 en UTC, prêts à copier. Une expression invalide affiche à la place l&apos;erreur
          de l&apos;analyseur, par exemple{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          La planification est calculée avec la bibliothèque open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (version 5.4)
          dans votre navigateur, dans le fuseau horaire local de celui-ci, puis affichée en UTC.
          L&apos;outil n&apos;envoie l&apos;expression à aucun serveur et ne l&apos;enregistre pas.
          La description couvre les minutes, les heures, les jours, les mois et les jours de la
          semaine ; pour les formes qu&apos;elle ne sait pas formuler (une valeur de secondes
          autre que 0, <C>L</C>, <C>#</C> ou les deux champs de jour renseignés), elle indique
          « S&apos;exécute selon la planification » et c&apos;est la liste des exécutions qui fait
          foi. Pour{" "}
          <ToolLink id="cron-generator" locale="fr">construire une expression cron visuellement</ToolLink>,
          utilisez le générateur, puis collez le résultat ici.
        </P>
      </Section>

      <Section title="Aide-mémoire de la syntaxe cron">
        <P>
          Une expression standard comporte cinq champs séparés par des espaces. Si vous en
          donnez six, le premier correspond aux secondes.
        </P>
        <Table
          head={["Champ", "Valeurs autorisées", "Remarques"]}
          rows={[
            ["Seconde (facultative, 6 champs uniquement)", "0-59", "Premier champ quand il y en a six"],
            ["Minute", "0-59", ""],
            ["Heure", "0-23", "Horloge de 24 heures"],
            ["Jour du mois", "1-31", <>Aussi <C>L</C></>],
            ["Mois", "1-12", <><C>JAN</C>-<C>DEC</C> fonctionnent aussi</>],
            ["Jour de la semaine", "0-7", <>0 et 7 désignent le dimanche ; <C>SUN</C>-<C>SAT</C> fonctionnent aussi</>],
          ]}
        />
        <Table
          head={["Syntaxe", "Signification", "Exemple"]}
          rows={[
            [<C key="c">*</C>, "N'importe quelle valeur", <><C>* * * * *</C> chaque minute</>],
            [<C key="c">?</C>, "N'importe quelle valeur (alias de *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Liste", <><C>0 0 1,15 * *</C> le 1er et le 15</>],
            [<C key="c">-</C>, "Plage", <><C>0 9 * * 1-5</C> du lundi au vendredi</>],
            [<C key="c">/</C>, "Pas", <><C>*/5</C> une valeur sur 5 ; <C>5/15</C> signifie 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Dernier", <><C>L</C> dans le jour du mois désigne le dernier jour ; <C>5L</C> dans le jour de la semaine désigne le dernier vendredi</>],
            [<C key="c">#</C>, "N-ième jour de la semaine du mois", <><C>1#1</C> premier lundi, <C>2#3</C> troisième mardi</>],
            [<C key="c">H</C>, "Une valeur choisie pour vous", <><C>H 3 * * *</C> s&apos;exécute une fois dans l&apos;heure 3 ; ici, la minute est tirée au hasard à chaque analyse</>],
          ]}
        />
        <P>
          Macros : <C>@yearly</C> (identique à <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, ainsi que <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> et <C>@weekends</C>. Elles doivent être en minuscules. <C>@reboot</C>,{" "}
          <C>@midnight</C> et le <C>W</C> de Quartz (jour ouvré le plus proche) ne sont pas pris
          en charge et renvoient une erreur.
        </P>
      </Section>

      <Section title="Exemples cron courants">
        <P>
          Les trois prochaines exécutions de chaque expression, comptées à partir du 2026-01-15
          10:07 UTC (un jeudi) avec le fuseau horaire réglé sur UTC. Cliquez sur un préréglage
          dans l&apos;outil ou collez n&apos;importe quelle ligne pour la vérifier avec votre
          propre horloge.
        </P>
        <Table head={["Expression", "Signification", "3 prochaines exécutions (UTC)"]} rows={exampleRows} />
        <P>
          Un piège : quand le jour du mois et le jour de la semaine sont tous deux renseignés,
          cron s&apos;exécute dès que <em>l&apos;un ou l&apos;autre</em> correspond.{" "}
          <C>0 0 1-7 * 1</C> ne signifie pas « le premier lundi » ; l&apos;expression se
          déclenche chaque lundi et chacun des jours 1 à 7 (19 janv., 26 janv., 1er févr.,
          2 févr.). Utilisez <C>0 0 * * 1#1</C> pour le premier lundi.
        </P>
      </Section>

      <Section title="5 champs, 6 champs (secondes) ou Quartz">
        <List>
          <Item>
            <strong>Cron Unix (5 champs)</strong> : minute, heure, jour du mois, mois, jour de la
            semaine. C&apos;est ce qu&apos;utilisent les fichiers crontab, et la plus petite unité
            est la minute.
          </Item>
          <Item>
            <strong>6 champs avec les secondes en premier</strong> : utilisé par cron-parser et
            plusieurs autres planificateurs JavaScript. <C>0 30 9 * * *</C> correspond à 09:30:00
            chaque jour, et <C>*/10 * * * * *</C> s&apos;exécute toutes les 10 secondes (10:07:10,
            10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java) : 6 ou 7 champs, les secondes en premier et une année facultative en dernier.
            L&apos;un des deux champs de jour doit valoir <C>?</C>, et le jour de la semaine va de
            1 à 7, 1 désignant le dimanche.
          </Item>
        </List>
        <P>
          Cet analyseur lit la numérotation Unix, donc une expression Quartz collée peut
          signifier autre chose : en Quartz, <C>0 0 12 ? * 2</C> correspond au lundi à midi, mais
          ici le jour 2 est le mardi. Une expression à 7 champs avec une année est rejetée avec
          « too many fields ». Avant de copier une planification d&apos;un système à
          l&apos;autre, vérifiez le dialecte utilisé par la cible.
        </P>
      </Section>

      <Section title="Fuseaux horaires et heure d'été">
        <P>
          Un démon cron évalue l&apos;expression dans son propre fuseau horaire, qui est UTC sur
          de nombreux serveurs et planificateurs hébergés. <C>0 9 * * *</C> sur une machine en UTC
          s&apos;exécute à 09:00 UTC, soit 04:00 à New York en hiver. Cet outil évalue
          l&apos;expression dans le fuseau horaire de votre navigateur et affiche l&apos;UTC : sur
          un ordinateur portable réglé sur Berlin en janvier, <C>0 9 * * *</C> affiche donc{" "}
          <C>08:00:00.000Z</C>. Si votre serveur tourne en UTC, ne lisez la partie heure du
          résultat comme l&apos;heure d&apos;exécution sur le serveur que si votre propre horloge
          est aussi en UTC.
        </P>
        <P>
          L&apos;heure d&apos;été décale les planifications locales par rapport à l&apos;UTC. Avec
          le fuseau horaire réglé sur <C>America/New_York</C>, <C>0 9 * * *</C> s&apos;exécute à
          14:00Z jusqu&apos;au 7 mars 2026 et à 13:00Z à partir du 8 mars. Cette nuit-là, 02:30
          n&apos;existe pas, et cron-parser exécute <C>30 2 * * *</C> à 03:30 heure locale à la
          place ; le 1er novembre 2026, quand 01:30 survient deux fois, il n&apos;exécute{" "}
          <C>30 1 * * *</C> qu&apos;une seule fois. D&apos;autres implémentations de cron gèrent
          ces heures différemment : gardez donc vos tâches hors de la plage 01:00 à 03:00 ou
          planifiez-les en UTC. Pour comparer les exécutions avec des logs, vous pouvez{" "}
          <ToolLink id="epoch-converter" locale="fr">convertir les heures d&apos;exécution en timestamps Unix</ToolLink>.
        </P>
      </Section>

      <Section title="Analyser cron dans du code">
        <P>
          La même bibliothèque fonctionne dans Node.js. Passez <C>tz</C> pour fixer le fuseau
          horaire et <C>currentDate</C> pour commencer à compter à partir d&apos;un instant
          précis :
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          En Python, <Ext href="https://pypi.org/project/croniter/">croniter</Ext> fait le même
          travail :
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Un <C>try</C>/<C>catch</C> autour de <C>CronExpressionParser.parse</C> sert aussi de
          validateur : la fonction lève une exception pour les valeurs hors plage, les caractères
          inconnus et plus de six champs. Le format est présenté plus en détail sur{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipédia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment lire une expression cron ?",
      answer:
        "Lisez les cinq champs de gauche à droite : minute, heure, jour du mois, mois et jour de la semaine. Une étoile signifie n'importe quelle valeur, donc 30 3 * * * correspond à la minute 30 de l'heure 3 chaque jour, c'est-à-dire 03:30 tous les jours. S'il y a six champs, le premier correspond aux secondes.",
    },
    {
      question: "Que signifie */5 dans cron ?",
      answer:
        "C'est un pas : une valeur sur cinq du champ, en partant de la plus petite. Dans le champ des minutes, */5 désigne les minutes 0, 5, 10 et ainsi de suite jusqu'à 55, donc la tâche s'exécute toutes les 5 minutes. Une valeur de départ change le décalage : 5/15 désigne les minutes 5, 20, 35 et 50.",
    },
    {
      question: "Comment voir les prochaines exécutions d'une tâche cron ?",
      answer:
        "Collez l'expression dans l'analyseur ci-dessus, choisissez le nombre d'exécutions voulu (jusqu'à 20) et appuyez sur Analyser l'expression. L'outil liste les exécutions à venir sous forme de timestamps ISO 8601 en UTC, calculées dans le fuseau horaire de votre navigateur. Dans du code, take() de cron-parser ou get_next() de croniter renvoient la même liste.",
    },
    {
      question: "Quelle est la différence entre cron à 5 champs et à 6 champs ?",
      answer:
        "Une expression à 5 champs commence par les minutes, donc l'intervalle le plus court est d'une minute. Une expression à 6 champs ajoute un champ des secondes en tête, ce que prennent en charge des bibliothèques comme cron-parser : 0 30 9 * * * correspond à 09:30:00 chaque jour. Quartz place aussi les secondes en premier et autorise un septième champ pour l'année.",
    },
    {
      question: "Cron utilise-t-il l'UTC ou l'heure locale ?",
      answer:
        "Cron utilise le fuseau horaire de la machine ou du service qui l'exécute, et de nombreux serveurs et planificateurs hébergés utilisent l'UTC. Cet outil évalue l'expression dans le fuseau horaire de votre navigateur et affiche les résultats en UTC. Si une tâche se déclenche à une heure inattendue, comparez le fuseau horaire du serveur avec celui que vous aviez en tête.",
    },
    {
      question: "Que signifient L et # dans cron ?",
      answer:
        "L signifie dernier : L dans le champ du jour du mois désigne le dernier jour du mois, et 5L dans le champ du jour de la semaine désigne le dernier vendredi. # choisit le n-ième jour de la semaine du mois, donc 1#1 est le premier lundi et 2#3 le troisième mardi. Ce sont deux extensions que le crontab Unix classique n'accepte pas, mais que cron-parser accepte.",
    },
  ],
};
