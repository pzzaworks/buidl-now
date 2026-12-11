import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor cron výrazov",
  features: [
    "Zostavenie 5-poľového cron výrazu z rozbaľovacích zoznamov",
    "Šesť predvolieb na jedno kliknutie pre bežné plány",
    "Kroky pre minúty a hodiny, sady pracovných dní a víkendov",
    "Popis výrazu v bežnom jazyku",
    "Kopírovanie výrazu jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Zostavte cron výraz z rozbaľovacích zoznamov">
        <P>
          Vyberte hodnotu v každom z piatich rozbaľovacích zoznamov, <strong>Minúta</strong>,{" "}
          <strong>Hodina</strong>, <strong>Deň v mesiaci</strong>, <strong>Mesiac</strong> a{" "}
          <strong>Deň v týždni</strong>, a pole <strong>Cron výraz</strong> sa priebežne
          aktualizuje, s tlačidlom na kopírovanie vedľa. Pod ním pole{" "}
          <strong>Ľudsky čitateľný popis</strong> prečíta výraz späť v bežnom jazyku, takže si
          overíte, že ste zostavili to, čo ste chceli. Každé pole začína na{" "}
          <strong>Každý (*)</strong>, čo dá <C>* * * * *</C>, „Každú minútu“, a{" "}
          <strong>Obnoviť na predvolené</strong> vás tam vráti.
        </P>
        <P>
          Rad <strong>Rýchle predvoľby</strong> vyplní všetkých päť polí naraz: Každú minútu,
          Každú hodinu, Každý deň o polnoci, Každý deň napoludnie, Každý pondelok o 9:00 a Každý
          pracovný deň o 9:00. Predvoľba je východiskový bod; ktorýkoľvek zoznam potom môžete
          zmeniť. Napríklad Každý pracovný deň o 9:00 nastaví <C>0 9 * * 1-5</C> s popisom „V
          minúte 0, o 9:00, cez pracovné dni“.
        </P>
      </Section>

      <Section title="Čo ponúka každý zoznam">
        <Table
          caption="Hodnoty dostupné v každom poli"
          head={["Pole", "Možnosti", "Rozsah"]}
          rows={[
            ["Minúta", <>Každý, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> alebo jedna minúta</>, "0-59"],
            ["Hodina", <>Každý, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> alebo jedna hodina</>, "0-23"],
            ["Deň v mesiaci", "Každý alebo jeden deň", "1-31"],
            ["Mesiac", "Každý alebo mesiac podľa názvu (uložený ako jeho číslo)", "1-12"],
            ["Deň v týždni", <>Každý, Pracovné dni (<C>1-5</C>), Víkendy (<C>0,6</C>) alebo jeden deň</>, "0-6, nedeľa je 0"],
          ]}
        />
        <P>
          Zoznam hodín zobrazuje hodnoty ako <C>09:00</C>, aby sa dali ľahko prezerať, ale do
          výrazu sa dostane iba hodina; minúty pochádzajú z poľa Minúta. Takže Minúta 30 s
          Hodinou <C>*/2</C> dá <C>30 */2 * * *</C>, „V minúte 30, každé 2 hodiny“, a Minúta 0,
          Hodina 0, Deň v mesiaci 1 a Mesiac Január dajú <C>0 0 1 1 *</C>, „V minúte 0, o 0:00, v
          1. deň mesiaca, v januári“.
        </P>
        <P>
          Zoznamy pokrývajú jednotlivé hodnoty, niekoľko krokov a dve sady dní v týždni. Samotný
          cron prijíma aj zoznamy ako <C>0,30</C>, rozsahy ako <C>9-17</C>, kroky v ľubovoľnom
          poli a názvy mesiacov či dní. Ak ich chcete použiť, skopírujte vygenerovaný výraz,
          upravte ho ručne a potom ho vložte do{" "}
          <ToolLink id="cron-parser" locale="sk">
            parsera cron výrazov
          </ToolLink>
          , kde uvidíte časy ďalších spustení. Návod k parseru obsahuje aj úplný prehľad syntaxe.
        </P>
      </Section>

      <Section title="Ako správne čítať popis">
        <P>
          Popis sa skladá pole po poli a spája sa čiarkami. Je to rýchla kontrola, nie simulátor
          plánu, ale riadi sa pravidlami, ktoré cron používa pri spúšťaní úlohy:
        </P>
        <List>
          <Item>
            <strong>Krok alebo <C>*</C> v minúte s pevnou hodinou sa spustí viackrát.</strong>{" "}
            <C>*/15 9 * * *</C> má popis „Každých 15 minút, od 9:00 do 9:45“: štyri spustenia, o
            09:00, 09:15, 09:30 a 09:45. <C>* 9 * * *</C> znie „Každú minútu, od 9:00 do 9:59“, 60
            spustení. Pre jedno spustenie nastavte pole Minúta na číslo: Minúta 0 s Hodinou 9 dá{" "}
            <C>0 9 * * *</C>, „V minúte 0, o 9:00“.
          </Item>
          <Item>
            <strong>Krok v minúte s krokom v hodine.</strong> <C>*/15 */2 * * *</C> znie „Každých
            15 minút, každé 2 hodiny“. Platia oba kroky: úloha beží každých 15 minút počas každej
            druhej hodiny, od 00:00 do 00:45, potom od 02:00 do 02:45 a tak ďalej.
          </Item>
          <Item>
            <strong>Deň v mesiaci a deň v týždni spolu znamenajú ktorýkoľvek z nich.</strong>{" "}
            <C>0 0 15 * 1</C> má popis „V minúte 0, o 0:00, v 15. deň mesiaca alebo v pondelok“.
            Štandardný cron ho spustí 15. dňa <em>a</em> každý pondelok: keď sú obmedzené obe
            polia dní, počíta sa deň, ktorý zodpovedá ktorémukoľvek z nich.{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">Manuál crontab(5)</Ext>{" "}
            to výslovne uvádza. Mesiac stále obmedzuje obe, takže <C>0 9 1 1 1-5</C> znie „V
            minúte 0, o 9:00, v 1. deň mesiaca alebo cez pracovné dni, v januári“. Ak chcete
            obmedzovať iba podľa jedného z dvoch polí dní, nechajte druhé na Každý.
          </Item>
          <Item>
            <strong>Časy sa zobrazujú vo formáte jazyka stránky.</strong> V slovenčine je to
            24-hodinový formát: hodina 0 je 0:00 (polnoc) a hodina 12 je 12:00 (poludnie). Samotný
            výraz vždy používa 24-hodinový formát.
          </Item>
        </List>
        <P>
          Ak si nie ste istí, vložte výraz do{" "}
          <ToolLink id="cron-parser" locale="sk">
            parsera
          </ToolLink>{" "}
          alebo do{" "}
          <ToolLink id="crontab-guru" locale="sk">
            Crontab Guru
          </ToolLink>
          , ktoré vypíšu skutočné časy nasledujúcich spustení.
        </P>
      </Section>

      <Section title="Kde výraz použiť">
        <P>
          Výstupom je klasický päťpoľový formát z unixového cronu, opísaný v{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            špecifikácii POSIX crontab
          </Ext>
          . Tých istých päť polí funguje vo väčšine plánovačov, s malými rozdielmi:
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
            Riadok crontabu beží v časovom pásme servera.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              Plány GitHub Actions
            </Ext>{" "}
            bežia vždy v UTC, môžu začať neskôr, keď sú runnery vyťažené, a nespúšťajú sa častejšie
            ako každých 5 minút.
          </Item>
          <Item>
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>{" "}
            používa časové pásmo controllera, pokiaľ nenastavíte <C>timeZone</C>.
          </Item>
          <Item>
            Quartz a Spring očakávajú šesť alebo viac polí, začínajúc sekundami, takže päťpoľový
            výraz z tohto nástroja tam potrebuje úvodnú <C>0</C>. Quartz navyše chce <C>?</C> v
            jednom z dvoch polí dní.
          </Item>
        </List>
        <P>
          Keďže hodina, ktorú vyberiete, sa číta v tom časovom pásme, ktoré používa plánovač,
          rozhodnite o ňom najskôr. 9:00 na serveri v UTC nie je 9:00 vo vašej kancelárii. Ak
          chcete naplánované spustenie previesť na Unix timestamp na porovnanie s logmi, použite{" "}
          <ToolLink id="epoch-converter" locale="sk">
            prevodník epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Beží vo vašom prehliadači">
        <P>
          Výraz aj jeho popis zostavuje JavaScript na stránke, keď meníte zoznamy. Nič sa
          neposiela na server ani neukladá a nástroj nič neplánuje ani nespúšťa: iba napíše text,
          ktorý vložíte do vlastného plánovača.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvorím cron výraz pre každý pracovný deň o 9:00?",
      answer:
        "Stlačte predvoľbu Každý pracovný deň o 9:00 alebo nastavte Minúta na 0, Hodina na 9 a Deň v týždni na Pracovné dni (1-5). Výsledok je 0 9 * * 1-5. Spustí sa o 09:00 v časovom pásme plánovača, do ktorého ho vložíte.",
    },
    {
      question: "Čo znamená */15 v cron výraze?",
      answer:
        "Je to krok: každá 15. hodnota poľa, počnúc najnižšou. V poli minút sa */15 spustí v minútach 0, 15, 30 a 45 každej hodiny, ktorú povolia ostatné polia.",
    },
    {
      question: "Prečo sa moja úloha spúšťa vo viac dňoch, než som čakal?",
      answer:
        "Ak nastavíte Deň v mesiaci aj Deň v týždni, štandardný cron spustí úlohu, keď zodpovedá ktorýkoľvek z nich, a popis to uvádza: 0 0 15 * 1 znie „v 15. deň mesiaca alebo v pondelok“ a spustí sa 15. dňa aj každý pondelok. Ak chcete obmedzovať iba podľa jedného poľa, nechajte druhé na Každý (*).",
    },
    {
      question: "Môžem zostaviť výrazy s rozsahmi alebo zoznamami?",
      answer:
        "Rozbaľovacie zoznamy ponúkajú jednotlivé hodnoty, niekoľko krokov a sady pracovných dní a víkendov. Pre zoznamy ako 0,30 alebo rozsahy ako 9-17 skopírujte výraz, upravte ho ručne a časy spustení si overte v parseri cron výrazov.",
    },
    {
      question: "Používa generátor cronu moje časové pásmo?",
      answer:
        "Nie. Cron výraz nemá vlastné časové pásmo. Hodiny, ktoré zvolíte, sa čítajú v časovom pásme systému, ktorý úlohu spúšťa, čo je na GitHub Actions a mnohých serveroch UTC.",
    },
  ],
};
