import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Vyhľadávač JSON Path: extrakcia hodnôt pomocou JSONPath",
  features: [
    "Bodková a hranatozátvorková notácia pre vlastnosti",
    "Indexy polí vrátane záporných indexov od konca",
    "Zástupné znaky pre každý prvok alebo vlastnosť",
    "Rekurzívny zostup pomocou ..",
    "Rezy polí pomocou [start:end:step] a zjednotenia ako [0,2]",
    "Filtrovacie výrazy a funkcie podľa RFC 9535, napríklad [?@.price < 10]",
    "Zrozumiteľné chyby pri neplatných cestách namiesto prázdneho výsledku",
    "Počet zhôd a výsledky ako formátovaný JSON",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Extrahujte hodnoty z JSON">
        <P>
          Vložte dokument do poľa <strong>JSON dáta</strong>, napíšte výraz do poľa{" "}
          <strong>Cestový výraz</strong> a stlačte <strong>Extrahovať hodnoty</strong>. Nástroj
          uvedie, koľko hodnôt sa zhoduje, napríklad <strong>Nájdených 3 zhody</strong>, a zobrazí
          ich v časti <strong>Extrahované hodnoty</strong> s tlačidlom na kopírovanie. Jedna zhoda
          sa vypíše ako samotná hodnota; viacero sa vypíše ako pole JSON.{" "}
          <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <P>Všetky príklady na tejto stránke používajú tento dokument:</P>
        <Pre label="JSON dáta">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Podporovaná syntax ciest">
        <P>
          JSONPath vznikol ako neformálny návrh Stefana Goessnera a štandardizovalo ho{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. Nástroj vyhodnocuje
          cesty pomocou knižnice{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, implementácie celého
          štandardu vrátane zjednotení, rezov s krokom, filtrov a štandardných filtrovacích
          funkcií:
        </P>
        <Table
          caption="Syntax JSONPath s výsledkami pre ukážkový dokument"
          head={["Syntax", "Význam", "Príklad", "Výsledok"]}
          rows={[
            [<C key="s">$</C>, "Koreň; na začiatku je voliteľný", <C key="e">$</C>, "Celý dokument"],
            [<C key="s">.name</C>, "Vlastnosť", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Vlastnosť v hranatozátvorkovej notácii", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Prvok poľa, počítaný od 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Prvok počítaný od konca", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Každý prvok alebo hodnota vlastnosti", <C key="e">$.store.books[*].title</C>, "3 zhody"],
            [<C key="s">[start:end]</C>, "Rez; end sa nezahŕňa", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Rez až do konca", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Rez, ktorý berie každý step-tý prvok", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Záporný krok ide odzadu", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Zjednotenie viacerých selektorov", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Zjednotenie vlastností", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "Vlastnosť v ľubovoľnej hĺbke", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Prvky, pre ktoré je filter pravdivý", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Hranatozátvorkovú notáciu použite pre kľúče, ktoré obsahujú bodky, medzery alebo iné
          znaky, ktoré by inak ukončili názov, napríklad <C>$[&apos;content-type&apos;]</C>.
          Rekurzívny zostup vypíše pre <C>$..price</C> tri ceny kníh a za nimi cenu bicykla.
        </P>
      </Section>

      <Section title="Filtrovacie výrazy">
        <P>
          Filter ponechá prvky poľa alebo hodnoty členov objektu, pre ktoré je jeho podmienka
          pravdivá. Vo vnútri filtra je <C>@</C> práve testovaný prvok. Podmienky porovnávajú
          pomocou <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>, <C>&gt;</C> a <C>&gt;=</C>,
          kombinujú sa pomocou <C>&amp;&amp;</C>, <C>||</C> a <C>!</C> a môžu byť uzavreté v
          zátvorkách, takže funguje aj staršia forma <C>[?(@.price &lt; 10)]</C>.
        </P>
        <Table
          caption="Príklady filtrov na ukážkovom dokumente"
          head={["Cesta", "Výsledok"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Štandardné funkcie sú <C>length()</C>, <C>count()</C>, <C>match()</C> (regulárnemu
          výrazu musí zodpovedať celý reťazec), <C>search()</C> (môže zodpovedať ktorákoľvek
          časť) a <C>value()</C>. JavaScriptové výrazy sa nevyhodnocujú, takže cesta nemôže na
          stránke spustiť kód.
        </P>
      </Section>

      <Section title="Chyby a prázdne výsledky">
        <P>
          Cesta, ktorá nedodržiava RFC 9535, sa odmietne s hlásením{" "}
          <strong>Neplatný výraz cesty:</strong> a dôvodom, namiesto toho, aby potichu nevrátila
          nič. Jedným príkladom je bodková notácia pre indexy polí; namiesto{" "}
          <C>$.store.books.0</C> napíšte <C>$.store.books[0]</C>. Prvá forma zobrazí:
        </P>
        <Pre label="Chyba">{`Invalid path expression: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Neznáme funkcie ako <C>first()</C> dajú „unknown function &apos;first&apos;“ a funkcia
          použitá tam, kde je potrebná odpoveď pravda alebo nepravda, napríklad{" "}
          <C>[?count(@.price)]</C>, dá „result of count() must be compared“.
        </P>
        <P>
          JSON sa parsuje funkciou <C>JSON.parse</C> prehliadača, takže pri neplatnom vstupe sa
          zobrazí vlastné hlásenie parsera. Napríklad jednoduché úvodzovky dajú v prehliadačoch
          založených na Chromiu toto:
        </P>
        <Pre label="Chyba">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Ak sa JSON nedá sparsovať, najprv ho opravte pomocou{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovača
          </ToolLink>
          . Prázdne pole JSON zobrazí <strong>Zadajte JSON dáta</strong> a prázdna cesta zobrazí{" "}
          <strong>Zadajte cestový výraz</strong>. Platná cesta, ktorá na nič neukazuje, napríklad{" "}
          <C>$.missing</C>, nie je chyba: zobrazí <strong>Nájdených 0 zhôd</strong>. V názvoch
          vlastností sa rozlišujú veľké a malé písmená, takže <C>$.Store</C> v príklade nenájde
          nič.
        </P>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Parsovanie aj vyhodnocovanie ciest prebieha vo vašom prehliadači. Nástroj s vaším JSON
          neposiela žiadne sieťové požiadavky a neukladá ho, takže odpovede API s tokenmi,
          záznamami používateľov alebo internými identifikátormi zostanú vo vašom zariadení.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete vidieť pole objektov ako riadky a stĺpce, použite{" "}
          <ToolLink id="json-to-table" locale="sk">
            JSON na tabuľku
          </ToolLink>
          . Extrahované dáta preveďte pomocou{" "}
          <ToolLink id="json-yaml" locale="sk">
            JSON na YAML
          </ToolLink>{" "}
          alebo{" "}
          <ToolLink id="csv-json" locale="sk">
            CSV na JSON
          </ToolLink>
          , prípadne porovnajte dve odpovede v{" "}
          <ToolLink id="text-comparer" locale="sk">
            porovnávači textov
          </ToolLink>
          . Pri metadátach kontraktov{" "}
          <ToolLink id="nft-metadata-validator" locale="sk">
            validátor NFT metadát
          </ToolLink>{" "}
          skontroluje polia, ktoré čítajú marketplaces.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako pomocou JSONPath získam hodnotu z JSON?",
      answer:
        "Vložte JSON, zadajte cestu, napríklad $.store.books[0].title, a stlačte Extrahovať hodnoty. Nástroj zobrazí počet zhôd a zhodné hodnoty ako formátovaný JSON.",
    },
    {
      question: "Čo znamená $.. v JSONPath?",
      answer:
        "Dve bodky znamenajú rekurzívny zostup: $..price nájde každú vlastnosť price v ľubovoľnej hĺbke dokumentu. Na ukážkovom dokumente vypíše tri ceny kníh a potom cenu bicykla.",
    },
    {
      question: "Podporuje tento nástroj filtrovacie výrazy JSONPath?",
      answer:
        "Áno. Filtre sa riadia RFC 9535: $.store.books[?@.price < 10].title vráti Dune a Neuromancer a funguje aj staršia forma [?(@.price < 10)] so zátvorkami. K dispozícii sú štandardné funkcie length, count, match, search a value. Neplatné filtre namiesto prázdneho výsledku zobrazia chybu.",
    },
    {
      question: "Musím cestu začať znakom $?",
      answer:
        "Nie. Úvodný $ je voliteľný, takže store.bicycle.color a $.store.bicycle.color dajú rovnaký výsledok.",
    },
    {
      question: "Posiela sa môj JSON na server?",
      answer: "Nie. JSON sa parsuje a dopytuje vo vašom prehliadači a nikam sa nenahráva ani neukladá.",
    },
  ],
};
