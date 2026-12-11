import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx. The descriptions are the
// Slovak strings the tool renders (catalog phrases plus Intl month and weekday names).

const exampleRows = [
  ["*/15 * * * *", "Každých 15 minút", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "v minúte 0, v hodine 9, v pracovné dni 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "v minúte 0, každé 2 hodiny", "0 */2 * * *"],
  ["30 4 1,15 * *", "v minúte 30, v hodine 4, v deň 1,15 v mesiaci", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "v minúte 0, v hodine 12, v mesiacoch 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "v minúte 5, v hodine 4, v nedeľu", "5 4 * * 0"],
  ["@weekly", "v minúte 0, v hodine 0, v nedeľu", "0 0 * * 0"],
  ["@yearly", "v minúte 0, v hodine 0, v deň 1 v mesiaci, v januári", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Beží podľa harmonogramu", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: vysvetlenie plánu crontab",
  features: [
    "Popis 5-poľového plánu crontab zrozumiteľnou rečou",
    "Rozpis polí s názvami a makrami prevedenými na čísla",
    "Nasledujúcich 5 časov spustenia v ISO 8601 UTC",
    "Štandardné makrá: @yearly, @annually, @monthly, @weekly, @daily a @hourly",
    "Dvanásť bežných výrazov, ktoré načítate jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vysvetlite riadok crontab">
        <P>
          Do poľa <strong>Cron výraz</strong> napíšte päť polí plánu z riadka crontab a stlačte{" "}
          <strong>Analyzovať výraz</strong> alebo Enter. Príkazovú časť vynechajte:{" "}
          <C>30 4 1,15 * *</C>, nie <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. Výsledok má tri
          časti:
        </P>
        <List>
          <Item>jednoriadkový popis plánu;</Item>
          <Item>
            <strong>Rozpis polí</strong>, ktorý ukazuje každé z piatich polí pod jeho názvom
            (minúta, hodina, deň v mesiaci, mesiac, deň v týždni) po normalizácii, teda tak, ako
            sa uplatnia;
          </Item>
          <Item>
            <strong>Nasledujúcich 5 časov spustenia (UTC)</strong> ako časové pečiatky ISO 8601.
          </Item>
        </List>
        <P>
          Zoznam <strong>Bežné Cron výrazy</strong> jedným kliknutím načíta jeden z dvanástich
          typických plánov, každý označený svojím popisom. Analýza používa open source knižnicu{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> vo vašom
          prehliadači; nič sa neposiela na server.
        </P>
      </Section>

      <Section title="Päť polí crontab">
        <Pre label="Riadok crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Každé pole prijíma <C>*</C> pre akúkoľvek hodnotu, číslo, zoznam (<C>1,15</C>), rozsah (
          <C>1-5</C>) alebo krok (<C>*/15</C>, <C>0-20/2</C>). Pri názvoch mesiacov a dní v týždni
          sa nerozlišujú veľké a malé písmená. Formát opisuje manuálová stránka{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> a pre
          základ podľa POSIX aj špecifikácia{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , ktorá nezahŕňa názvy, kroky ani makrá.
        </P>
      </Section>

      <Section title="Ukážkové plány">
        <P>
          Popis a normalizované polia, ktoré nástroj pre jednotlivé výrazy zobrazí. Názvy sa
          menia na čísla, <C>7</C> sa pre nedeľu mení na <C>0</C> a makrá sa rozvinú:
        </P>
        <Table
          caption="Príklady crontab s popisom a rozpisom polí z nástroja"
          head={["Výraz", "Popis", "Rozpis polí"]}
          rows={exampleRows}
        />
        <P>
          Popisy sa skladajú z krátkych fráz a pokrývajú obyčajné čísla, zoznamy, rozsahy a kroky{" "}
          <C>*/n</C>. Pri tvaroch mimo toho, ako je rozsah s krokom (<C>0-20/2</C>), <C>L</C>,{" "}
          <C>#</C> alebo plán, ktorý nastavuje obe denné polia, nástroj namiesto hádania napíše{" "}
          <C>Beží podľa harmonogramu</C> a na kontrolu slúži zoznam spustení.
        </P>
      </Section>

      <Section title="Nasledujúce časy spustenia a časové pásma">
        <P>
          Spustenia sa počítajú v miestnom časovom pásme vášho prehliadača a vypisujú sa v UTC. Pri
          spustení o 10:07 UTC vypíše <C>*/15 * * * *</C>:
        </P>
        <Pre label="Nasledujúcich 5 časov spustenia (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Pri pevne daných hodinách na pásme záleží. Démon cron na serveri používa časové pásmo
          servera (často UTC), takže <C>0 9 * * *</C> tam beží o 09:00. V prehliadači nastavenom v
          zime na Berlín nástroj vypíše ten istý výraz o <C>08:00:00.000Z</C>, pretože vyhodnocuje
          09:00 berlínskeho času. Časy v UTC porovnávajte s hodinami servera, nie so svojimi.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Deň v mesiaci a deň v týždni spolu</strong>: cron sa spustí, keď zodpovedá
            ktorékoľvek z polí. <C>0 0 1-7 * 1</C> sa spustí každý pondelok a aj v každý z dní 1
            až 7, nielen v prvý pondelok, a nástroj to pod popisom uvedie. Pole, ktoré pokrýva
            všetky dni, napríklad <C>1-31</C>, preto robí plán denným: <C>0 0 1-31 * 1</C> sa
            zobrazí ako <C>0 0 * * *</C>, <C>O polnoci každý deň</C>.
          </Item>
          <Item>
            <strong>
              Denné pole začínajúce znakom <C>*</C>
            </strong>{" "}
            pravidlo obráti. Vixie cron a cronie potom spúšťajú úlohu iba v dni, ktoré zodpovedajú
            obom poliam, takže <C>0 0 */2 * 1</C> sa spustí v pondelky, ktoré pripadnú na nepárny
            deň v mesiaci (v januári 2026 5. a 19.), nie v každý pondelok a každý nepárny deň.
            Zoznam spustení sa týmto pravidlom riadi, samotný cron-parser však nie.
          </Item>
          <Item>
            <strong>Šesť polí</strong>: crontab nemá pole pre sekundy, takže{" "}
            <C>0 30 9 * * *</C> sa odmietne so správou{" "}
            <C>
              Plán crontab má presne 5 polí (minúta hodina deň-v-mesiaci mesiac deň-v-týždni) alebo
              je to makro, napríklad @daily.
            </C>{" "}
            Tá istá správa sa zobrazí pre <C>@reboot</C>, ktoré nemá žiadny plán na zobrazenie, a
            pre makrá, ktoré cron nedefinuje, napríklad <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Hodnoty mimo rozsahu</strong>: <C>60 * * * *</C> vráti{" "}
            <C>Constraint error, got value 60 expected range 0-59</C> a <C>0 0 * * 8</C> vráti{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Nepodporované znaky</strong>: <C>a b c d e</C> vráti{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Rozšírenia</strong>: nástroj prijíma aj rozšírenia knižnice cron-parser{" "}
            <C>L</C>, <C>#</C> a <C>?</C>. Štandardný Vixie cron a cronie ich nepodporujú, preto
            takéto plány otestujte na systéme, ktorý ich bude spúšťať.
          </Item>
          <Item>
            <strong>Znaky percenta</strong>: v príkazovej časti skutočného riadka crontab začína
            neescapovaný <C>%</C> štandardný vstup, takže <C>date +%F</C> treba zapísať ako{" "}
            <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Pre až 20 časov spustenia, 6-poľové výrazy so sekundami a úplnú referenciu syntaxe
          použite{" "}
          <ToolLink id="cron-parser" locale="sk">
            parser cron výrazov
          </ToolLink>
          . Ak chcete výraz poskladať z rozbaľovacích ponúk namiesto písania, použite{" "}
          <ToolLink id="cron-generator" locale="sk">
            generátor cron výrazov
          </ToolLink>
          . Na porovnanie času spustenia s Unix timestampom vo vašich logoch použite{" "}
          <ToolLink id="epoch-converter" locale="sk">
            prevodník epoch timestampov
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo znamená */15 * * * * v crontab?",
      answer:
        "Spúšťa sa každých 15 minút: v minútach 0, 15, 30 a 45 každej hodiny, každý deň. */15 v poli minút je krok cez celý rozsah 0-59.",
    },
    {
      question: "Ako spúšťať cron úlohu iba v pracovné dni?",
      answer:
        "Do poľa dňa v týždni dajte 1-5 (alebo MON-FRI). 0 9 * * 1-5 sa spúšťa o 09:00 od pondelka do piatka, čo nástroj opíše ako v minúte 0, v hodine 9, v pracovné dni 1-5.",
    },
    {
      question: "Je nedeľa v crone 0 alebo 7?",
      answer:
        "Oboje. Deň v týždni 0 aj 7 je nedeľa a nástroj v rozpise polí normalizuje 7 na 0. Pondelok je 1 a sobota je 6.",
    },
    {
      question: "Prečo nástroj odmieta môj 6-poľový výraz?",
      answer:
        "Riadok crontab má presne päť polí plánu, počnúc minútou. Šieste pole pre sekundy je funkcia niektorých knižníc a plánovačov, nie cronu. Na 6-poľové výrazy použite Parser cron výrazov na tejto stránke.",
    },
    {
      question: "Aké časové pásmo cron používa?",
      answer:
        "Časové pásmo počítača alebo služby, na ktorej beží démon cron, čo je na mnohých serveroch UTC. Tento nástroj vyhodnocuje plán v časovom pásme vášho prehliadača a spustenia vypisuje v UTC, preto si pred spoliehaním sa na pevnú hodinu overte pásmo servera.",
    },
  ],
};
