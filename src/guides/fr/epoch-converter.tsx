import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Convertisseur epoch : timestamp Unix vers date et inversement",
  features: [
    "Heure epoch Unix actuelle en direct",
    "Timestamp Unix vers date ISO 8601 (UTC)",
    "Date vers timestamp Unix",
    "Détection automatique des secondes, millisecondes, microsecondes et nanosecondes",
    "Conversion par lots, un timestamp par ligne",
    "Secondes en jours, heures, minutes et secondes",
  ],
  body: (
    <>
      <Section title="Convertir un timestamp Unix">
        <P>
          L&apos;encadré du haut affiche l&apos;heure epoch Unix actuelle en secondes, mise à jour
          chaque seconde, avec le même instant sous forme de date UTC en dessous. Plus bas se
          trouvent quatre panneaux :
        </P>
        <List>
          <Item>
            <strong>Timestamp et date.</strong> Saisissez ou collez un timestamp et la date
            ISO 8601 apparaît au fil de la saisie, avec l&apos;unité détectée (<C>s</C>,{" "}
            <C>ms</C>, <C>µs</C> ou <C>ns</C>) affichée à côté du champ. Cela fonctionne aussi
            dans l&apos;autre sens : saisissez une date dans le second champ et le timestamp en
            secondes apparaît. Appuyer sur <strong>Timestamp vers date lisible</strong> avec un
            champ vide charge la seconde actuelle.
          </Item>
          <Item>
            <strong>Saisie manuelle de la date.</strong> Renseignez l&apos;année, le mois et le
            jour, et éventuellement l&apos;heure, la minute et la seconde, pour obtenir le
            timestamp en secondes. Ces champs sont lus dans le fuseau horaire local de votre
            navigateur.
          </Item>
          <Item>
            <strong>Conversion par lots.</strong> Collez de nombreux timestamps, un par ligne, et
            convertissez-les tous d&apos;un coup.
          </Item>
          <Item>
            <strong>Secondes en jours, heures, minutes.</strong> Décompose une durée :{" "}
            <C>90061</C> devient <C>1 jours, 1 heures, 1 minutes, 1 secondes</C>.
          </Item>
        </List>
        <P>
          Tout est calculé dans votre navigateur ; l&apos;outil n&apos;envoie ni n&apos;enregistre
          vos timestamps.
        </P>
      </Section>

      <Section title="Secondes ou millisecondes ?">
        <P>
          Un timestamp Unix compte le temps écoulé depuis 1970-01-01T00:00:00Z, mais les systèmes
          comptent dans des unités différentes : les outils Unix et la plupart des API utilisent
          les secondes, JavaScript les millisecondes, et certaines bases de données, certains
          systèmes de tracing et des logs haute résolution utilisent les microsecondes ou les
          nanosecondes. Le convertisseur choisit l&apos;unité d&apos;après la taille du nombre :
        </P>
        <Table
          caption="Unités de timestamp et leur détection"
          head={["Unité", "Chiffres aujourd'hui", "Lu dans cette unité quand la valeur est", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Secondes (s)", "10", "inférieure à 10^11", <C key="e">1704067200</C>],
            ["Millisecondes (ms)", "13", "de 10^11 à 10^14", <C key="e">1704067200000</C>],
            ["Microsecondes (µs)", "16", "de 10^14 à 10^17", <C key="e">1704067200000000</C>],
            ["Nanosecondes (ns)", "19", "10^17 ou plus", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Comparer des ordres de grandeur plutôt que compter des chiffres garantit des valeurs
          courtes et négatives correctes. <C>946684800</C> n&apos;a que 9 chiffres mais est lu en
          secondes et donne <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> est l&apos;epoch
          lui-même, et <C>-86400</C> correspond à un jour plus tôt,{" "}
          <C>1969-12-31T00:00:00.000Z</C>. Une partie décimale est aussi acceptée, donc une
          valeur Python <C>time.time()</C> comme <C>1700000000.123</C> devient{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Deux limites à connaître. Le résultat a une précision à la milliseconde, donc les
          chiffres supplémentaires des microsecondes et nanosecondes sont ignorés :{" "}
          <C>1704067200123456789</C> s&apos;affiche <C>2024-01-01T00:00:00.123Z</C>. Et les plages
          ne se chevauchent qu&apos;aux bords : un timestamp en millisecondes antérieur au
          1973-03-03 (inférieur à 10^11) est lu en secondes, et une valeur en secondes
          postérieure à l&apos;an 5138 serait lue en millisecondes.
        </P>
      </Section>

      <Section title="Obtenir l'epoch actuel dans votre langage">
        <P>
          Chaque ligne indique si elle renvoie des secondes ou des millisecondes ; les confondre
          est le bug de timestamp le plus courant.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 et fuseaux horaires">
        <P>
          Un timestamp Unix n&apos;a pas de fuseau horaire : il désigne un instant unique, le
          même partout. Le convertisseur affiche cet instant au format ISO 8601 en UTC, par
          exemple <C>2024-01-01T00:00:00.000Z</C>. Le <C>Z</C> final signifie UTC (décalage
          nul). Pour le lire en heure locale, ajoutez votre décalage : le même instant correspond
          à 09:00 le 1er janvier à Tokyo (UTC+9) et à 19:00 le 31 décembre à New York (UTC-5).
          Le temps Unix ignore aussi les secondes intercalaires, donc chaque jour dure exactement
          86 400 secondes.
        </P>
        <SubSection title="Comment les dates saisies sont lues">
          <List>
            <Item>
              Avec <C>Z</C> ou un décalage, la date est exacte :{" "}
              <C>2024-01-01T03:00:00+03:00</C> donne <C>1704067200</C>.
            </Item>
            <Item>
              Une date seule, comme <C>2024-01-01</C>, correspond à minuit UTC et donne aussi{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Une date et une heure sans décalage, comme <C>2024-01-01T00:00:00</C>, ainsi que les
              champs de Saisie manuelle de la date, utilisent le fuseau horaire local de votre
              navigateur. Ajoutez <C>Z</C> quand vous voulez dire UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Convertir des timestamps par lots">
        <P>
          Copiez une colonne de timestamps depuis un log, un CSV ou un résultat de base de
          données, collez-la dans Conversion par lots et appuyez sur le bouton. Chaque ligne est
          convertie séparément, avec sa propre détection d&apos;unité, donc secondes et
          millisecondes peuvent être mélangées. Les lignes vides sont ignorées et tout ce qui
          n&apos;est pas un timestamp est marqué Invalide :
        </P>
        <Pre label="Timestamps (un par ligne)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Résultats">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Invalid`}</Pre>
        <P>
          Le résultat a un bouton de copie, pour que vous puissiez recoller la colonne convertie
          dans vos notes ou votre ticket.
        </P>
      </Section>

      <Section title="Le problème de l'an 2038">
        <P>
          De nombreux systèmes anciens stockent le temps Unix sous forme d&apos;entier signé de
          32 bits en secondes. Sa valeur maximale est 2<sup>31</sup> - 1 = <C>2147483647</C>, ce
          qui correspond à <C>2038-01-19T03:14:07.000Z</C>. Une seconde plus tard, le compteur
          repasse à <C>-2147483648</C>, que ces systèmes lisent comme{" "}
          <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          La solution est une valeur de temps sur 64 bits, que les systèmes d&apos;exploitation
          et langages 64 bits modernes utilisent déjà. Le risque se trouve dans les anciens
          appareils 32 bits, les formats de fichiers, les protocoles et les colonnes de bases de
          données : le type <C>TIMESTAMP</C> de MySQL, par exemple, s&apos;arrête au 2038-01-19
          03:14:07 UTC. Les champs non signés de 32 bits durent plus longtemps, jusqu&apos;à{" "}
          <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. Les dates JavaScript ne sont pas
          concernées : elles comptent les millisecondes dans un flottant de 64 bits et vont bien
          au-delà de ces deux dates.
        </P>
      </Section>

      <Section title="Timestamps de blockchain">
        <P>
          Ethereum et les autres chaînes EVM utilisent la même horloge. En Solidity,{" "}
          <C>block.timestamp</C> est l&apos;heure du bloc en secondes Unix sous forme de{" "}
          <C>uint256</C>, vous pouvez donc la coller directement dans le convertisseur. Depuis le
          Merge, les slots d&apos;Ethereum sont espacés de 12 secondes, donc l&apos;écart entre
          deux blocs du mainnet est toujours un multiple de 12 secondes. N&apos;oubliez pas que
          le timestamp appartient au bloc, et non au moment où une transaction a été envoyée.
        </P>
        <P>
          Pour passer d&apos;une hauteur de bloc à son heure, utilisez{" "}
          <ToolLink id="block-timestamp-converter" locale="fr">numéro de bloc vers timestamp</ToolLink>.
          Pour en savoir plus sur l&apos;epoch lui-même, consultez{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">l&apos;article Unix time sur Wikipédia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle est l'heure epoch Unix actuelle ?",
      answer:
        "C'est le nombre de secondes écoulées depuis 1970-01-01T00:00:00Z, et l'encadré en haut de cette page l'affiche en direct, mis à jour chaque seconde. Dans du code, Math.floor(Date.now() / 1000) en JavaScript ou int(time.time()) en Python renvoie la même valeur.",
    },
    {
      question: "Pourquoi mon timestamp a-t-il 13 chiffres ?",
      answer:
        "Il est en millisecondes, l'unité qu'utilise Date.now() en JavaScript. Divisez par 1000 pour obtenir des secondes, ou collez-le tel quel : le convertisseur détecte automatiquement les millisecondes, ainsi que les microsecondes à 16 chiffres et les nanosecondes à 19 chiffres.",
    },
    {
      question: "Comment convertir une heure epoch en date ?",
      answer:
        "Collez le timestamp dans le champ Timestamp Unix et la date ISO 8601 en UTC apparaît au fil de la saisie. Par exemple, 1704067200 devient 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Un timestamp Unix est-il en UTC ?",
      answer:
        "Un timestamp Unix n'a pas de fuseau horaire propre : il compte les secondes depuis minuit UTC le 1er janvier 1970, donc le même nombre désigne le même instant partout. Ce convertisseur l'affiche sous forme de date UTC terminée par Z.",
    },
    {
      question: "Que se passe-t-il en 2038 ?",
      answer:
        "Le 2038-01-19T03:14:07Z, le temps Unix dépasse 2147483647, le plus grand entier signé sur 32 bits. Les systèmes qui stockent encore le temps sur 32 bits repassent à une valeur négative qui se lit comme décembre 1901 ; les systèmes 64 bits ne sont pas concernés.",
    },
    {
      question: "Comment obtenir le timestamp actuel en JavaScript ou en Python ?",
      answer:
        "En JavaScript, Date.now() renvoie des millisecondes et Math.floor(Date.now() / 1000) renvoie des secondes. En Python, int(time.time()) renvoie des secondes et time.time_ns() renvoie des nanosecondes.",
    },
  ],
};
