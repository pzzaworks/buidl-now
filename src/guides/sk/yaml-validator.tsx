import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML validátor: skontrolujte YAML a pozrite si ho ako JSON",
  features: [
    "Kontrola YAML 1.2 a zobrazenie spracovaného výsledku ako JSON",
    "Mapovania, zoznamy, zoznamy mapovaní a flow kolekcie",
    "Doslovné a zalamované blokové reťazce (| a >)",
    "Kotvy, aliasy a kľúče zlúčenia <<",
    "Viacero dokumentov oddelených --- zobrazených ako pole JSON",
    "Duplicitné kľúče a syntaktické chyby hlásené s riadkom a stĺpcom",
    "Kopírovanie JSON jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Overenie YAML">
        <P>
          Vložte YAML do poľa <strong>Vstup YAML</strong> a stlačte <strong>Overiť YAML</strong>.
          Zelený pruh <strong>Platný YAML</strong> znamená, že text sa podarilo spracovať, a
          výsledok sa zobrazí nižšie ako <strong>Spracované ako JSON</strong>, odsadený 2 medzerami
          a pripravený na kopírovanie. Červený pruh <strong>Neplatný YAML</strong> prichádza s
          hlásením, ktoré uvádza riadok a stĺpec, a s riadkami okolo problému.{" "}
          <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <Pre label="Vstup YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Spracované ako JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Pohľad na JSON je najrýchlejší spôsob, ako si overiť, že YAML znamená to, čo si myslíte:
          tu sa z <C>8080</C> stalo číslo, z <C>true</C> boolean a z <C>~</C> null a odsadenie
          urobilo z <C>host</C>, <C>port</C> a <C>debug</C> potomkov <C>server</C>.
        </P>
      </Section>

      <Section title="Čomu validátor rozumie">
        <P>
          Nástroj spracúva vstup knižnicou js-yaml, úplnou implementáciou{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">špecifikácie YAML 1.2</Ext>, s core schémou a
          kľúčmi zlúčenia <C>&lt;&lt;</C>. To pokrýva všetko, čo používajú manifesty Kubernetes,
          workflowy GitHub Actions a súbory Docker Compose:
        </P>
        <List>
          <Item>
            <strong>Zoznamy</strong>: <C>hobbies:</C>, za ktorým nasleduje{" "}
            <C>{"  - reading"}</C> a <C>{"  - coding"}</C>, dá{" "}
            <C>{`"hobbies": ["reading", "coding"]`}</C>. Fungujú aj zoznamy mapovaní, zoznamy na
            najvyššej úrovni a zoznamy zapísané s rovnakým odsadením ako ich kľúč.
          </Item>
          <Item>
            <strong>Flow kolekcie</strong>: <C>tags: [a, b]</C> dá pole a{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> objekt.
          </Item>
          <Item>
            <strong>Komentáre</strong>: všetko od <C>#</C> za medzerou po koniec riadku sa
            preskočí, takže <C>port: 8080 # comment</C> dá číslo <C>8080</C>.
          </Item>
          <Item>
            <strong>Blokové reťazce</strong>: <C>|</C> zachováva zalomenia riadkov a <C>&gt;</C>{" "}
            spája riadky do jedného, takže <C>&gt;</C> nad riadkami <C>line one</C> a{" "}
            <C>line two</C> dá <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Kotvy a kľúče zlúčenia</strong>: <C>&lt;&lt;: *base</C> skopíruje kľúče
            mapovania ukotveného pomocou <C>&amp;base</C> a kľúče zapísané vedľa neho majú
            prednosť.
          </Item>
          <Item>
            <strong>Viacero dokumentov</strong>: riadok <C>---</C> začína nový dokument. Jeden
            dokument sa zobrazí ako jeho hodnota JSON; <C>a: 1</C>, <C>---</C>, <C>b: 2</C> sa
            zobrazí ako <C>{`[{"a": 1}, {"b": 2}]`}</C> s poznámkou{" "}
            <C>Počet dokumentov: 2, zobrazené ako pole JSON</C>.
          </Item>
        </List>
        <P>
          Akákoľvek hodnota YAML je platný dokument, takže aj obyčajná veta ako <C>just text</C>{" "}
          je platná a spracuje sa ako reťazec <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Chybové hlásenia">
        <P>
          Chyby pochádzajú z parsera a zobrazujú sa s riadkom a stĺpcom číslovanými od 1, za
          ktorými nasledujú riadky okolo problému so striežkou pod presným miestom. Pre{" "}
          <C>a: 1</C>, za ktorým nasleduje <C>a: 2</C>:
        </P>
        <Pre label="Neplatný YAML">{`Line 2, column 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Bežné chybové hlásenia a ich príčina"
          head={["Vstup", "Hlásenie"]}
          rows={[
            [
              <>
                <C>a: 1</C>, potom <C>a: 2</C>
              </>,
              <C key="m">Riadok 2, stĺpec 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Riadok 1, stĺpec 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, potom <C>{" c: 2"}</C>
              </>,
              <C key="m">Riadok 3, stĺpec 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Riadok 2, stĺpec 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Riadok 2, stĺpec 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Riadok 1, stĺpec 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Duplicitné kľúče sa odmietajú, pretože ich špecifikácia YAML zakazuje; mnohé parsery
          namiesto toho potichu ponechajú poslednú hodnotu, čo v dlhých konfiguračných súboroch
          skrýva chyby. Hlásenie, ktoré ukazuje za koniec vstupu, napríklad na riadok 2
          jednoriadkového súboru, znamená, že parser dosiahol koniec, kým bolo ešte niečo otvorené,
          zvyčajne zátvorka alebo úvodzovka.
        </P>
      </Section>

      <Section title="Prekvapenia s typmi, na ktoré si treba dať pozor">
        <P>
          YAML odhaduje typy podľa toho, ako hodnota vyzerá, a výstup JSON tieto odhady zviditeľní.
          Hodnoty bez úvodzoviek, ktoré vyzerajú ako čísla, sa stanú číslami, čo ľudí zaskočí pri
          hodnotách, ktoré sú v skutočnosti text:
        </P>
        <Table
          caption="Hodnoty, ktoré menia typ"
          head={["YAML", "Spracované ako", "Oprava"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Slová ako <C>yes</C>, <C>no</C>, <C>on</C> a <C>off</C> tu zostávajú reťazcami, ako v
          YAML 1.2, a reťazcami zostávajú aj dátumy ako <C>2024-01-01</C>. Staršie parsery YAML
          1.1, v niektorých nástrojoch stále bežné, ich čítajú ako booleany a dátumy, preto ich
          dajte do úvodzoviek, ak súbor zdieľa viacero nástrojov. Úvodzovky sa odstraňujú iba okolo
          celej hodnoty: <C>title: &quot;It&apos;s fine&quot;</C> dá{" "}
          <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Spracovanie beží vo vašom prehliadači. YAML sa nenahráva ani neukladá, takže konfigurácia
          s názvami hostiteľov, portmi alebo prihlasovacími údajmi zostáva na vašom počítači. Aj
          tak pred vložením konfigurácie kamkoľvek odstráňte skutočné tajné údaje.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="sk">
              Prevodník JSON na YAML
            </ToolLink>{" "}
            na prevod oboma smermi už počas písania.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            na overenie a naformátovanie výstupu JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="sk">
              Prevodník TOML na JSON
            </ToolLink>{" "}
            pre konfiguračné súbory TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="sk">
              XML formátovač
            </ToolLink>{" "}
            pre konfiguráciu v XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="sk">
              Porovnávač textov
            </ToolLink>{" "}
            na porovnanie dvoch verzií konfigurácie.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako overiť YAML online?",
      answer:
        "Vložte YAML a stlačte Overiť YAML. Ak sa ho podarí spracovať, nástroj zobrazí Platný YAML a výsledok ako JSON; inak zobrazí Neplatný YAML s riadkom a stĺpcom problému a riadkami okolo neho.",
    },
    {
      question: "Podporuje validátor zoznamy v YAML?",
      answer:
        "Áno. Blokové zoznamy s pomlčkami, zoznamy mapovaní, zoznamy na najvyššej úrovni aj flow zoznamy ako [a, b] sa spracujú a zobrazia ako polia JSON.",
    },
    {
      question: "Odhalí duplicitné kľúče?",
      answer:
        "Áno. Kľúč zopakovaný v tom istom mapovaní sa nahlási ako duplicated mapping key s riadkom a stĺpcom, pretože špecifikácia YAML to nepovoľuje.",
    },
    {
      question: "Prečo sa moje číslo verzie zmenilo z 1.10 na 1.1?",
      answer:
        "1.10 bez úvodzoviek vyzerá ako číslo, takže sa spracuje ako číslo 1.1. Hodnoty, ktoré sú v skutočnosti text, napríklad verzie, PSČ a hex reťazce, dávajte do úvodzoviek.",
    },
    {
      question: "Môžem overiť súbor s viacerými dokumentmi YAML?",
      answer:
        "Áno. Spracujú sa všetky dokumenty oddelené ---, a výsledok sa zobrazí ako pole JSON s jednou položkou pre každý dokument.",
    },
  ],
};
