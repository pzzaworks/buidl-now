import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Každých 5 minút", "10:10, 10:15, 10:20 dňa 15. 1."],
  ["30 3 * * *", "Denne o 03:30", "16., 17., 18. 1. o 03:30"],
  ["0 9 * * 1-5", "Pracovné dni o 09:00", "pi 16. 1., po 19. 1., ut 20. 1. o 09:00"],
  ["0 0 1 * *", "Polnoc 1. dňa každého mesiaca", "1. 2., 1. 3., 1. 4. o 00:00"],
  ["0 */6 * * *", "Každých 6 hodín, vždy o celej", "15. 1. 12:00, 15. 1. 18:00, 16. 1. 00:00"],
  ["*/15 9-17 * * 1-5", "Každých 15 minút, 09:00 až 17:45, pracovné dni", "10:15, 10:30, 10:45 dňa 15. 1."],
  ["0 0 1,15 * *", "Polnoc 1. a 15. dňa", "1. 2., 15. 2., 1. 3."],
  ["0 12 * * SUN", "Nedele na poludnie", "18. 1., 25. 1., 1. 2. o 12:00"],
  ["0 0 L * *", "Polnoc posledného dňa mesiaca", "31. 1., 28. 2., 31. 3."],
  ["0 0 * * 5L", "Polnoc posledného piatku v mesiaci", "30. 1., 27. 2., 27. 3."],
  ["0 0 * * 1#1", "Polnoc prvého pondelka v mesiaci", "2. 2., 2. 3., 6. 4."],
  ["@weekly", "Nedele o polnoci", "18. 1., 25. 1., 1. 2."],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Parser cron výrazov",
  features: [
    "Popis cron výrazu zrozumiteľnou rečou",
    "Nasledujúcich 1 až 20 časov spustenia v ISO 8601 UTC",
    "Výrazy s 5 poľami aj so 6 poľami (sekundy)",
    "Rozsahy, zoznamy, kroky, L, #, H a makrá v štýle @daily",
    "Predvoľby bežných harmonogramov na jedno kliknutie",
  ],
  body: (
    <>
      <Section title="Analyzujte cron výraz">
        <P>
          Napíšte alebo vložte výraz, napríklad <C>*/5 * * * *</C>, vyberte, koľko nasledujúcich
          spustení chcete vidieť (1 až 20), a stlačte <strong>Analyzovať výraz</strong>. Dostanete
          jednoriadkový popis harmonogramu a nasledujúce časy spustenia ako časové značky ISO 8601
          v UTC, pripravené na skopírovanie. Pri neplatnom výraze sa namiesto toho zobrazí chyba
          parsera, napríklad <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          Harmonogram sa počíta pomocou open source knižnice{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (verzia 5.4) vo
          vašom prehliadači, v miestnom časovom pásme prehliadača, a potom sa vypíše v UTC. Nástroj
          výraz neodosiela na server ani ho neukladá. Popis pokrýva minúty, hodiny, dni, mesiace a
          dni v týždni; pri tvaroch, pre ktoré nemá vetu (hodnota sekúnd iná ako 0, <C>L</C>,{" "}
          <C>#</C> alebo nastavené obe polia dňa), napíše „Beží podľa harmonogramu“ a smerodajný je
          zoznam spustení. Ak chcete{" "}
          <ToolLink id="cron-generator" locale="sk">zostaviť cron výraz vizuálne</ToolLink>,
          použite generátor a výsledok vložte sem.
        </P>
      </Section>

      <Section title="Ťahák syntaxe cronu">
        <P>
          Štandardný výraz má päť polí oddelených medzerami. Ak ich zadáte šesť, prvé z nich sú
          sekundy.
        </P>
        <Table
          head={["Pole", "Povolené hodnoty", "Poznámky"]}
          rows={[
            ["Sekunda (voliteľné, iba pri 6 poliach)", "0-59", "Prvé pole, keď je ich šesť"],
            ["Minúta", "0-59", ""],
            ["Hodina", "0-23", "24-hodinový formát"],
            ["Deň v mesiaci", "1-31", <>Aj <C>L</C></>],
            ["Mesiac", "1-12", <>Fungujú aj <C>JAN</C>-<C>DEC</C></>],
            ["Deň v týždni", "0-7", <>0 aj 7 je nedeľa; fungujú aj <C>SUN</C>-<C>SAT</C></>],
          ]}
        />
        <Table
          head={["Syntax", "Význam", "Príklad"]}
          rows={[
            [<C key="c">*</C>, "Ľubovoľná hodnota", <><C>* * * * *</C> každú minútu</>],
            [<C key="c">?</C>, "Ľubovoľná hodnota (alias pre *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Zoznam", <><C>0 0 1,15 * *</C> 1. a 15. dňa</>],
            [<C key="c">-</C>, "Rozsah", <><C>0 9 * * 1-5</C> od pondelka do piatku</>],
            [<C key="c">/</C>, "Krok", <><C>*/5</C> každá 5. hodnota; <C>5/15</C> znamená 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Posledný", <><C>L</C> v dni mesiaca je posledný deň; <C>5L</C> v dni týždňa je posledný piatok</>],
            [<C key="c">#</C>, "N-tý deň v týždni v mesiaci", <><C>1#1</C> prvý pondelok, <C>2#3</C> tretí utorok</>],
            [<C key="c">H</C>, "Hodnota vybraná za vás", <><C>H 3 * * *</C> beží raz v hodine 3; tu je minúta pri každej analýze náhodná</>],
          ]}
        />
        <P>
          Makrá: <C>@yearly</C> (to isté ako <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C> a navyše <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> a <C>@weekends</C>. Musia byť napísané malými písmenami.{" "}
          <C>@reboot</C>, <C>@midnight</C> a <C>W</C> z Quartzu (najbližší pracovný deň) nie sú
          podporované a vrátia chybu.
        </P>
      </Section>

      <Section title="Bežné príklady cronu">
        <P>
          Nasledujúce tri spustenia každého výrazu, počítané od 2026-01-15 10:07 UTC (štvrtok) s
          časovým pásmom nastaveným na UTC. Kliknite na predvoľbu v nástroji alebo vložte
          ktorýkoľvek riadok a porovnajte ho s vlastnými hodinami.
        </P>
        <Table head={["Výraz", "Význam", "Nasledujúce 3 spustenia (UTC)"]} rows={exampleRows} />
        <P>
          Jedna pasca: keď je nastavený deň v mesiaci aj deň v týždni, cron sa spustí, keď sa
          zhoduje <em>ktorýkoľvek</em> z nich. <C>0 0 1-7 * 1</C> nie je „prvý pondelok“; spustí sa
          každý pondelok a aj v každý z dní 1 až 7 (19. 1., 26. 1., 1. 2., 2. 2.). Pre prvý
          pondelok použite <C>0 0 * * 1#1</C>.
        </P>
      </Section>

      <Section title="5 polí vs. 6 polí (sekundy) vs. Quartz">
        <List>
          <Item>
            <strong>Unix cron (5 polí)</strong>: minúta, hodina, deň v mesiaci, mesiac, deň v
            týždni. Toto používajú súbory crontab a najmenšou jednotkou je jedna minúta.
          </Item>
          <Item>
            <strong>6 polí so sekundami na začiatku</strong>: používa ich cron-parser a niekoľko
            ďalších plánovačov v JavaScripte. <C>0 30 9 * * *</C> je každý deň 09:30:00 a{" "}
            <C>*/10 * * * * *</C> beží každých 10 sekúnd (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 alebo 7 polí, sekundy na začiatku a voliteľný rok na konci. Jedno z dvoch
            polí dňa musí byť <C>?</C> a deň v týždni ide od 1 do 7, pričom 1 je nedeľa.
          </Item>
        </List>
        <P>
          Tento parser číta číslovanie z Unixu, takže vložený výraz z Quartzu môže znamenať niečo
          iné: Quartz <C>0 0 12 ? * 2</C> je pondelok na poludnie, ale tu je deň 2 utorok. Výraz
          so 7 poľami a rokom sa odmietne s chybou „too many fields“. Skôr než harmonogram
          skopírujete medzi systémami, overte si, ktorý dialekt cieľový systém používa.
        </P>
      </Section>

      <Section title="Časové pásma a letný čas">
        <P>
          Cron démon vyhodnocuje výraz vo svojom vlastnom časovom pásme, ktoré je na mnohých
          serveroch a hostovaných plánovačoch UTC. <C>0 9 * * *</C> na stroji v UTC beží o 09:00
          UTC, čo je v zime 04:00 v New Yorku. Tento nástroj vyhodnocuje výraz v časovom pásme
          vášho prehliadača a vypisuje UTC, takže na notebooku nastavenom v januári na Berlín{" "}
          <C>0 9 * * *</C> vypíše <C>08:00:00.000Z</C>. Ak váš server beží v UTC, hodinu vo
          výstupe môžete brať ako hodinu, kedy tam úloha pobeží, iba ak sú aj vaše hodiny v UTC.
        </P>
        <P>
          Letný čas posúva miestne harmonogramy voči UTC. S časovým pásmom nastaveným na{" "}
          <C>America/New_York</C> beží <C>0 9 * * *</C> do 7. marca 2026 o 14:00Z a od 8. marca o
          13:00Z. V tú noc čas 02:30 neexistuje a cron-parser spustí <C>30 2 * * *</C> namiesto
          toho o 03:30 miestneho času; 1. novembra 2026, keď čas 01:30 nastane dvakrát, spustí{" "}
          <C>30 1 * * *</C> iba raz. Iné implementácie cronu tieto hodiny riešia inak, preto
          úlohy nedávajte do okna od 01:00 do 03:00 alebo plánujte v UTC. Na porovnanie spustení s
          logmi môžete{" "}
          <ToolLink id="epoch-converter" locale="sk">previesť časy spustenia na Unix časové značky</ToolLink>.
        </P>
      </Section>

      <Section title="Analýza cronu v kóde">
        <P>
          Rovnaká knižnica beží v Node.js. Odovzdajte <C>tz</C> na pevné nastavenie časového pásma
          a <C>currentDate</C> na počítanie od pevného okamihu:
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
          V Pythone robí rovnakú prácu{" "}
          <Ext href="https://pypi.org/project/croniter/">croniter</Ext>:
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
          Blok <C>try</C>/<C>catch</C> okolo <C>CronExpressionParser.parse</C> poslúži zároveň
          ako validátor: vyhodí výnimku pri hodnotách mimo rozsahu, neznámych znakoch a viac ako
          šiestich poliach. Viac o formáte nájdete na{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipédii</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako čítať cron výraz?",
      answer:
        "Čítajte päť polí zľava doprava: minúta, hodina, deň v mesiaci, mesiac a deň v týždni. Hviezdička znamená ľubovoľnú hodnotu, takže 30 3 * * * je minúta 30 hodiny 3 v každý deň, teda denne o 03:30. Ak je polí šesť, prvé z nich sú sekundy.",
    },
    {
      question: "Čo znamená */5 v crone?",
      answer:
        "Je to krok: každá piata hodnota poľa, počnúc najnižšou. V poli minút */5 znamená minúty 0, 5, 10 a tak ďalej až po 55, takže úloha beží každých 5 minút. Počiatočná hodnota mení posun: 5/15 znamená minúty 5, 20, 35 a 50.",
    },
    {
      question: "Ako zobraziť nasledujúce časy spustenia cron úlohy?",
      answer:
        "Vložte výraz do parsera vyššie, vyberte, koľko spustení chcete (najviac 20), a stlačte Analyzovať výraz. Nástroj vypíše nadchádzajúce spustenia ako časové značky ISO 8601 v UTC, vypočítané v časovom pásme vášho prehliadača. V kóde vráti rovnaký zoznam take() z cron-parser alebo get_next() z croniter.",
    },
    {
      question: "Aký je rozdiel medzi cronom s 5 poľami a so 6 poľami?",
      answer:
        "Výraz s 5 poľami začína minútami, takže najkratší interval je jedna minúta. Výraz so 6 poľami pridáva na začiatok pole sekúnd, ktoré podporujú knižnice ako cron-parser: 0 30 9 * * * je každý deň 09:30:00. Quartz tiež dáva sekundy na začiatok a povoľuje siedme pole pre rok.",
    },
    {
      question: "Používa cron UTC alebo miestny čas?",
      answer:
        "Cron používa časové pásmo stroja alebo služby, ktorá ho spúšťa, a mnohé servery a hostované plánovače používajú UTC. Tento nástroj vyhodnocuje výraz v časovom pásme vášho prehliadača a výsledky vypisuje v UTC. Ak sa úloha spustí v nečakanú hodinu, porovnajte časové pásmo servera s tým, ktoré ste mali na mysli.",
    },
    {
      question: "Čo znamenajú L a # v crone?",
      answer:
        "L znamená posledný: L v poli dňa v mesiaci je posledný deň mesiaca a 5L v poli dňa v týždni je posledný piatok. # vyberá n-tý deň v týždni v mesiaci, takže 1#1 je prvý pondelok a 2#3 tretí utorok. Obe sú rozšírenia, ktoré klasický unixový crontab neprijíma, cron-parser však áno.",
    },
  ],
};
