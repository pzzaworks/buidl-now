import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Prevodník epoch: Unix timestamp na dátum a späť",
  features: [
    "Aktuálny Unix epoch čas naživo",
    "Unix timestamp na dátum ISO 8601 (UTC)",
    "Dátum na Unix timestamp",
    "Automatické rozpoznanie sekúnd, milisekúnd, mikrosekúnd a nanosekúnd",
    "Dávkový prevod, jeden timestamp na riadok",
    "Sekundy na dni, hodiny, minúty a sekundy",
  ],
  body: (
    <>
      <Section title="Preveďte Unix timestamp">
        <P>
          Pole hore ukazuje aktuálny Unix epoch čas v sekundách, ktorý sa mení každú sekundu, a
          pod ním ten istý okamih ako dátum v UTC. Pod ním sú štyri panely:
        </P>
        <List>
          <Item>
            <strong>Timestamp a dátum.</strong> Napíšte alebo vložte timestamp a dátum ISO 8601 sa
            zobrazí už počas písania, pričom vedľa poľa je uvedená rozpoznaná jednotka (<C>s</C>,{" "}
            <C>ms</C>, <C>µs</C> alebo <C>ns</C>). Funguje to aj opačne: napíšte dátum do druhého
            poľa a zobrazí sa timestamp v sekundách. Stlačenie{" "}
            <strong>Časová značka na ľudský dátum</strong> pri prázdnom poli načíta aktuálnu
            sekundu.
          </Item>
          <Item>
            <strong>Manuálne zadanie dátumu.</strong> Vyplňte rok, mesiac a deň, prípadne aj
            hodinu, minútu a sekundu, a dostanete timestamp v sekundách. Tieto polia sa čítajú v
            lokálnom časovom pásme vášho prehliadača.
          </Item>
          <Item>
            <strong>Dávková konverzia.</strong> Vložte veľa timestampov, jeden na riadok, a
            preveďte ich všetky naraz.
          </Item>
          <Item>
            <strong>Sekundy na dni, hodiny, minúty.</strong> Rozloží trvanie na časti: z{" "}
            <C>90061</C> sa stane <C>1 deň, 1 hodina, 1 minúta, 1 sekunda</C>.
          </Item>
        </List>
        <P>
          Všetko sa počíta vo vašom prehliadači; nástroj vaše timestampy nikam neodosiela ani
          neukladá.
        </P>
      </Section>

      <Section title="Sekundy, alebo milisekundy?">
        <P>
          Unix timestamp počíta čas od 1970-01-01T00:00:00Z, ale systémy ho počítajú v rôznych
          jednotkách: unixové nástroje a väčšina API používa sekundy, JavaScript milisekundy a
          niektoré databázy, tracingové systémy a logy s vysokým rozlíšením mikrosekundy alebo
          nanosekundy. Prevodník určí jednotku podľa veľkosti čísla:
        </P>
        <Table
          caption="Jednotky timestampov a ako sa rozpoznávajú"
          head={["Jednotka", "Číslic dnes", "Číta sa v tejto jednotke, keď je hodnota", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Sekundy (s)", "10", "menšia ako 10^11", <C key="e">1704067200</C>],
            ["Milisekundy (ms)", "13", "od 10^11 do 10^14", <C key="e">1704067200000</C>],
            ["Mikrosekundy (µs)", "16", "od 10^14 do 10^17", <C key="e">1704067200000000</C>],
            ["Nanosekundy (ns)", "19", "10^17 a viac", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Porovnávanie rádov namiesto počítania číslic zachová správnosť krátkych aj záporných
          hodnôt. <C>946684800</C> má iba 9 číslic, ale číta sa ako sekundy a dá{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> je samotná epocha a <C>-86400</C> je o deň
          skôr, <C>1969-12-31T00:00:00.000Z</C>. Prijme sa aj desatinná časť, takže hodnota z
          Pythonu <C>time.time()</C> ako <C>1700000000.123</C> sa zmení na{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Treba poznať dve obmedzenia. Výstup má presnosť na milisekundy, takže nadbytočné
          mikrosekundové a nanosekundové číslice sa zahodia: <C>1704067200123456789</C> sa
          zobrazí ako <C>2024-01-01T00:00:00.123Z</C>. A rozsahy sa prekrývajú iba na okrajoch:
          milisekundový timestamp spred 1973-03-03 (menší ako 10^11) sa prečíta ako sekundy a
          hodnota v sekundách po roku 5138 by sa prečítala ako milisekundy.
        </P>
      </Section>

      <Section title="Aktuálna epocha vo vašom jazyku">
        <P>Pri každom riadku je uvedené, či vracia sekundy, alebo milisekundy; ich zámena je najčastejšou chybou pri timestampoch.</P>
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

      <Section title="UTC, ISO 8601 a časové pásma">
        <P>
          Unix timestamp nemá časové pásmo: označuje jeden okamih, všade ten istý. Prevodník
          tento okamih vypíše vo formáte ISO 8601 v UTC, napríklad{" "}
          <C>2024-01-01T00:00:00.000Z</C>. <C>Z</C> na konci znamená UTC (posun nula). Ak ho
          chcete čítať v miestnom čase, pripočítajte svoj posun: ten istý okamih je 1. januára o
          9:00 v Tokiu (UTC+9) a 31. decembra o 19:00 v New Yorku (UTC-5). Unixový čas tiež
          ignoruje prestupné sekundy, takže každý deň má presne 86 400 sekúnd.
        </P>
        <SubSection title="Ako sa čítajú dátumy, ktoré zadáte">
          <List>
            <Item>
              So <C>Z</C> alebo posunom je dátum jednoznačný: <C>2024-01-01T03:00:00+03:00</C>{" "}
              dá <C>1704067200</C>.
            </Item>
            <Item>
              Samotný dátum, napríklad <C>2024-01-01</C>, znamená polnoc UTC a tiež dá{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Dátum a čas bez posunu, napríklad <C>2024-01-01T00:00:00</C>, a polia Manuálne
              zadanie dátumu používajú lokálne časové pásmo vášho prehliadača. Ak myslíte UTC,
              pridajte <C>Z</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Dávkový prevod timestampov">
        <P>
          Skopírujte stĺpec timestampov z logu, CSV alebo výsledku databázového dotazu, vložte ho
          do Dávková konverzia a stlačte tlačidlo. Každý riadok sa prevádza samostatne, s vlastným
          rozpoznaním jednotky, takže sekundy a milisekundy sa môžu miešať. Prázdne riadky sa
          preskočia a všetko, čo nie je timestamp, sa označí ako Neplatné:
        </P>
        <Pre label="Časové značky (jedna na riadok)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Výsledky">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Invalid`}</Pre>
        <P>Výsledok má tlačidlo na kopírovanie, takže prevedený stĺpec môžete vložiť späť do poznámok alebo tiketu.</P>
      </Section>

      <Section title="Problém roku 2038">
        <P>
          Mnohé staršie systémy ukladajú unixový čas ako 32-bitové celé číslo so znamienkom v
          sekundách. Jeho najväčšia hodnota je 2<sup>31</sup> - 1 = <C>2147483647</C>, čo je{" "}
          <C>2038-01-19T03:14:07.000Z</C>. O sekundu neskôr počítadlo pretečie na{" "}
          <C>-2147483648</C>, čo tieto systémy prečítajú ako <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          Riešením je 64-bitová hodnota času, ktorú moderné 64-bitové operačné systémy a jazyky
          už používajú. Riziko je v starých 32-bitových zariadeniach, formátoch súborov,
          protokoloch a databázových stĺpcoch: typ <C>TIMESTAMP</C> v MySQL napríklad končí na
          2038-01-19 03:14:07 UTC. Polia s 32-bitovým číslom bez znamienka vydržia dlhšie, až do{" "}
          <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. Dátumy v JavaScripte sa to netýka:
          počítajú milisekundy v 64-bitovom čísle s pohyblivou desatinnou čiarkou a siahajú ďaleko
          za oba dátumy.
        </P>
      </Section>

      <Section title="Timestampy na blockchaine">
        <P>
          Ethereum a ďalšie EVM reťazce používajú rovnaké hodiny. V Solidity je{" "}
          <C>block.timestamp</C> čas bloku v unixových sekundách ako <C>uint256</C>, takže ho
          môžete vložiť priamo do prevodníka. Od Merge sú sloty na Ethereu od seba 12 sekúnd,
          takže rozdiel medzi dvoma blokmi na mainnete je vždy násobkom 12 sekúnd. Pamätajte, že
          timestamp patrí bloku, nie okamihu, keď bola transakcia odoslaná.
        </P>
        <P>
          Ak chcete z výšky bloku zistiť jeho čas, použite{" "}
          <ToolLink id="block-timestamp-converter" locale="sk">
            prevod čísla bloku na timestamp
          </ToolLink>
          . Viac o samotnej epoche nájdete v článku{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Unix time na Wikipédii</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aký je aktuálny Unix epoch čas?",
      answer:
        "Je to počet sekúnd od 1970-01-01T00:00:00Z a pole v hornej časti tejto stránky ho ukazuje naživo, s aktualizáciou každú sekundu. V kóde vráti rovnakú hodnotu Math.floor(Date.now() / 1000) v JavaScripte alebo int(time.time()) v Pythone.",
    },
    {
      question: "Prečo má môj timestamp 13 číslic?",
      answer:
        "Je v milisekundách, v jednotke, ktorú používa Date.now() v JavaScripte. Vydeľte ho 1000 a dostanete sekundy, alebo ho vložte tak, ako je: prevodník rozpozná milisekundy automaticky, rovnako ako 16-ciferné mikrosekundy a 19-ciferné nanosekundy.",
    },
    {
      question: "Ako prevediem epoch čas na dátum?",
      answer:
        "Vložte timestamp do poľa Unix časová značka a dátum ISO 8601 v UTC sa zobrazí počas písania. Napríklad z 1704067200 sa stane 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Je Unix timestamp v UTC?",
      answer:
        "Unix timestamp nemá vlastné časové pásmo: počíta sekundy od polnoci UTC 1. januára 1970, takže rovnaké číslo znamená všade rovnaký okamih. Tento prevodník ho zobrazí ako dátum v UTC zakončený písmenom Z.",
    },
    {
      question: "Čo sa stane v roku 2038?",
      answer:
        "O 2038-01-19T03:14:07Z prekročí unixový čas hodnotu 2147483647, najväčšie 32-bitové celé číslo so znamienkom. Systémy, ktoré stále ukladajú čas v 32 bitoch, pretečú na zápornú hodnotu, ktorá sa prečíta ako december 1901; 64-bitových systémov sa to netýka.",
    },
    {
      question: "Ako získam aktuálny timestamp v JavaScripte alebo Pythone?",
      answer:
        "V JavaScripte vracia Date.now() milisekundy a Math.floor(Date.now() / 1000) sekundy. V Pythone vracia int(time.time()) sekundy a time.time_ns() nanosekundy.",
    },
  ],
};
