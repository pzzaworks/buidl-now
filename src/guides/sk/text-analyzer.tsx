import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analyzátor textu: počet slov, počet znakov a čas čítania",
  features: [
    "Počet znakov s medzerami aj bez nich",
    "Počet riadkov a odsekov",
    "Celkový počet slov a počet jedinečných slov",
    "Priemerná dĺžka slova a priemerná dĺžka vety",
    "Pomer typov a tokenov (pestrosť slovnej zásoby)",
    "Počíta slová v ľubovoľnom jazyku vrátane písmen s diakritikou a textu bez medzier",
    "Najdlhšie a najkratšie slovo",
    "Čas čítania pri 200 slovách za minútu",
    "15 najčastejších písmen a číslic",
    "Aktualizuje sa počas písania, vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Analyzujte text">
        <P>
          Napíšte alebo vložte text do poľa <strong>Zadajte text na analýzu</strong>. Štatistiky
          sa zobrazia pod poľom, hneď ako je v ňom nejaký text, a aktualizujú sa pri každom
          stlačení klávesu; nie je potrebné stláčať žiadne tlačidlo. Sú rozdelené do troch
          blokov:
        </P>
        <List>
          <Item>
            <strong>Základné počty</strong>: Znaky, Znaky (bez medzier), Riadky a Odseky.
          </Item>
          <Item>
            <strong>Štatistika slov</strong>: Celkový počet slov, Jedinečné slová, Priemerná dĺžka
            slova, Pomer typov a tokenov, Najdlhšie slovo, Najkratšie slovo, Priemerná dĺžka vety
            a Čas čítania.
          </Item>
          <Item>
            <strong>Distribúcia frekvencie znakov</strong>: 15 najčastejších písmen a číslic,
            každé s pruhom, počtom výskytov a podielom zo všetkých písmen a číslic.
          </Item>
        </List>
        <P>Toto nástroj vypíše pre krátky text s dvoma odsekmi:</P>
        <Pre label="Zadajte text na analýzu">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Štatistiky pre ukážkový text"
          head={["Metrika", "Hodnota"]}
          rows={[
            ["Znaky", "81"],
            ["Znaky (bez medzier)", "66"],
            ["Riadky", "3"],
            ["Odseky", "2"],
            ["Celkový počet slov", "15"],
            ["Jedinečné slová", "12"],
            ["Priemerná dĺžka slova", "4.20"],
            ["Pomer typov a tokenov", "80.0%"],
            ["Najdlhšie slovo", "paragraph (9 znakov)"],
            ["Najkratšie slovo", "a (1 znak)"],
            ["Priemerná dĺžka vety", "5 slov"],
            ["Čas čítania", "1 minúta"],
            ["Najčastejšie písmená", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Ako sa počíta každé číslo">
        <Table
          caption="Pravidlá počítania"
          head={["Metrika", "Pravidlo"]}
          rows={[
            ["Znaky", "Každý znak tak, ako ho vidíte, vrátane medzier a zalomení riadkov; emoji sa počíta ako 1"],
            ["Znaky (bez medzier)", "Znaky okrem medzier, tabulátorov a zalomení riadkov"],
            ["Riadky", "Počet zalomení riadkov plus jeden, takže zalomenie na konci pridá prázdny riadok"],
            ["Odseky", "Bloky oddelené aspoň jedným prázdnym riadkom"],
            ["Slová", "Segmentácia slov podľa Unicode: písmená a číslice v ľubovoľnom písme, pričom apostrofy, spojovníky a desatinné bodky zostávajú súčasťou slova"],
            ["Jedinečné slová", "Rôzne slová bez ohľadu na veľkosť písmen: The a the sú jedno slovo"],
            ["Vety", "Segmentácia viet podľa Unicode, takže 3.14, e.g. a tituly ako Mr. a Dr. vetu neukončia"],
            ["Čas čítania", "Celkový počet slov vydelený 200, zaokrúhlený nahor na celé minúty"],
            ["Frekvencia znakov", "Písmená a číslice v ľubovoľnom písme, bez rozlišovania veľkosti, top 15"],
          ]}
        />
        <P>
          <strong>Pomer typov a tokenov</strong> je počet jedinečných slov (typov) vydelený
          celkovým počtom slov (tokenov), vyjadrený v percentách. Je to jednoduchá miera{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">lexikálnej rozmanitosti</Ext>{" "}
          a nie je to to isté ako{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">lexikálna hustota</Ext>, ktorá
          porovnáva plnovýznamové slová (podstatné mená, slovesá, prídavné mená) so všetkými
          slovami. Pomer s dĺžkou textu klesá, pretože bežné slová sa opakujú: 201 kópií toho
          istého slova dá 0,5%. Porovnávajte ho iba medzi textami podobnej dĺžky.
        </P>
      </Section>

      <Section title="Slová, vety a znaky v ľubovoľnom jazyku">
        <P>
          Slová a vety sa hľadajú podľa pravidiel{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentácie textu Unicode</Ext>, ktoré
          prehliadače používajú pri označovaní slov a zalamovaní riadkov, prostredníctvom{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Znaky sa počítajú rovnako, ako znaky, ktoré vidí čitateľ. Niekoľko príkladov:
        </P>
        <Table
          caption="Ako sa počítajú bežné vstupy"
          head={["Vstup", "Výsledok", "Prečo"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Celkový počet slov 2, Najdlhšie slovo e-mail", "Apostrofy a spojovníky vnútri slova ho nerozdelia"],
            [<C key="i">café</C>, "Celkový počet slov 1, Najdlhšie slovo café (4 znakov)", "Písmená s diakritikou sú písmená, či už sú zadané ako zložený znak alebo s kombinujúcou diakritikou"],
            [<C key="i">Привет мир</C>, "Celkový počet slov 2, Čas čítania 1 minúta", "Počíta sa každé písmo"],
            [<C key="i">你好世界，我是学生</C>, "Celkový počet slov 4", "Čínština, japončina a thajčina sa delia na slová aj bez medzier"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Celkový počet slov 5, Priemerná dĺžka vety 5 slov", "Desatinná bodka ani skratka vetu neukončia"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Celkový počet slov 7, Priemerná dĺžka vety 3,5 slova", "Tituly ako Mr. a Dr. vetu neukončia"],
            [<C key="i">😀 👍🏽</C>, "Znaky 3, Znaky (bez medzier) 2", "Emoji, aj s farbou pleti, je jeden znak"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Riadky 3", "Zalomenie riadku na konci začína tretí riadok"],
          ]}
        />
        <P>
          Keďže sa znaky počítajú tak, ako sa zobrazujú na obrazovke, čísla môžu byť nižšie ako{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          v JavaScripte alebo limit HTML <C>maxlength</C>, ktoré počítajú kódové jednotky UTF-16,
          v ktorých emoji zaberá 2 alebo viac. Rozpoznávanie viet pozná bežné anglické skratky;
          nezvyčajná skratka, za ktorou nasleduje veľké písmeno, môže stále začať novú vetu.
        </P>
      </Section>

      <Section title="Čas čítania">
        <P>
          Čas čítania predpokladá 200 slov za minútu a vždy sa zaokrúhľuje nahor, takže pri 1 až
          200 slovách sa zobrazí <strong>1 minúta</strong> a pri 201 slovách{" "}
          <strong>2 minúty</strong>. Text bez započítateľných slov zobrazí{" "}
          <strong>0 minút</strong>. Dospelí čitatelia angličtiny zvyčajne čítajú odbornú
          literatúru o niečo rýchlejšie ako 200 slov za minútu, preto berte toto číslo ako
          konzervatívny odhad pre blogový príspevok alebo README, nie ako meranie.
        </P>
      </Section>

      <Section title="Súvisiace textové nástroje">
        <List>
          <Item>
            Úplnú tabuľku toho, ako často sa každé slovo vyskytuje, získate pomocou nástroja{" "}
            <ToolLink id="word-frequency" locale="sk">
              frekvencia slov
            </ToolLink>
            .
          </Item>
          <Item>
            Na skrátenie textu na limit znakov použite{" "}
            <ToolLink id="string-truncator" locale="sk">
              skracovač reťazcov
            </ToolLink>
            .
          </Item>
          <Item>
            Na zoradenie zoznamu alebo odstránenie duplicít použite{" "}
            <ToolLink id="line-sorter" locale="sk">
              triedič riadkov
            </ToolLink>
            .
          </Item>
          <Item>
            Na vyplnenie rozloženia ukážkovým textom známej dĺžky použite{" "}
            <ToolLink id="lorem-ipsum" locale="sk">
              generátor Lorem Ipsum
            </ToolLink>
            .
          </Item>
          <Item>
            Na porovnanie dvoch konceptov použite{" "}
            <ToolLink id="text-comparer" locale="sk">
              porovnávač textov
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Všetko počítanie prebieha vo vašom prehliadači počas písania. Nástroj s vaším textom
          neodosiela žiadnu sieťovú požiadavku a neukladá ho, takže koncepty, zmluvy a interné
          dokumenty zostanú vo vašom zariadení.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako spočítať slová a znaky v texte?",
      answer:
        "Vložte text do poľa Zadajte text na analýzu. Znaky, Znaky (bez medzier), Riadky, Odseky a Celkový počet slov sa okamžite zobrazia pod poľom a aktualizujú sa počas úprav.",
    },
    {
      question: "Ako sa počíta čas čítania?",
      answer:
        "Celkový počet slov sa vydelí 200 slovami za minútu a zaokrúhli nahor na celú minútu, takže akýkoľvek text s 1 až 200 slovami sa prečíta za 1 minútu.",
    },
    {
      question: "Čo je pomer typov a tokenov?",
      answer:
        "Je to počet jedinečných slov vydelený celkovým počtom slov, zobrazený v percentách, miera pestrosti slovnej zásoby. S dĺžkou textu klesá, preto ho porovnávajte iba medzi textami podobnej dĺžky.",
    },
    {
      question: "Prečo sa môj počet slov líši od počtu v textovom editore?",
      answer:
        "Tento nástroj používa segmentáciu slov podľa Unicode namiesto delenia podľa medzier, takže samostatne stojaca interpunkcia, pomlčky a symboly nie sú slová, zatiaľ čo don't a e-mail sa počítajú ako jedno slovo. Čínsky a japonský text sa delí na slovníkové slová, zatiaľ čo niektoré textové editory počítajú každý znak ako slovo.",
    },
    {
      question: "Ako sa počítajú emoji?",
      answer:
        "Každé ako jeden znak. Nástroj počíta znaky, ktoré vidíte (zhluky grafém), takže emoji, vlajka alebo emoji s farbou pleti sa započíta raz, hoci String length v JavaScripte ho počíta ako dva alebo viac.",
    },
  ],
};
