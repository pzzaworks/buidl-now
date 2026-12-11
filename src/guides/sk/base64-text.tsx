import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Kódovanie a dekódovanie textu v Base64",
  features: [
    "Kódovanie textu do štandardného Base64 ako UTF-8",
    "Dekódovanie Base64 späť na text UTF-8 vrátane diakritiky, písiem CJK a emoji",
    "Prijíma Base64 bez doplnenia aj s medzerami či zalomeniami riadkov",
    "Zrozumiteľné chybové hlásenia pri neplatnom Base64 a binárnych dátach",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Kódovanie alebo dekódovanie Base64">
        <P>
          Hore zvoľte <strong>Zakódovať</strong> alebo <strong>Dekódovať</strong>, vložte vstup a
          stlačte tlačidlo pod poľom, ktoré nesie rovnaký názov. Výsledok sa zobrazí v dolnom
          poli s tlačidlom na kopírovanie. Prepnutie režimu výsledok vymaže;{" "}
          <strong>Obnoviť</strong> vyprázdni obe polia.
        </P>
        <Table
          caption="Príklady Base64"
          head={["Režim", "Vstup", "Výsledok"]}
          rows={[
            ["Kódovanie", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Dekódovanie", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Dekódovanie, bez doplnenia", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Dekódovanie, s medzerou", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Dekódovanie je zhovievavé: medzery a zalomenia riadkov sa ignorujú a chýbajúce doplnenie{" "}
          <C>=</C> sa prijme, takže zalomené Base64 z e-mailu alebo zo súboru PEM sa dekóduje tak,
          ako je.
        </P>
      </Section>

      <Section title="Ako funguje Base64">
        <P>
          Base64, definované v{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, zapisuje
          binárne dáta pomocou 64 bezpečných znakov: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>{" "}
          a <C>/</C>. Vstup spracúva po 3 bajtoch (24 bitov) a zapisuje ich ako 4 znaky po 6
          bitoch. Ak dĺžka vstupu nie je násobkom 3, posledná skupina sa doplní jedným alebo dvoma
          znakmi <C>=</C>.
        </P>
        <P>
          Výstup je preto zhruba o tretinu väčší ako vstup. <C>Hello, World!</C> má 13 bajtov a
          stane sa z neho 20 znakov: štyri úplné skupiny po 3 bajtoch a potom jeden zvyšný bajt
          zapísaný ako 2 znaky plus <C>==</C>.
        </P>
        <P>
          Base64 je kódovanie, nie šifrovanie. Dekódovať ho môže ktokoľvek, takže neskryje heslá,
          API kľúče ani osobné údaje. Existuje na prenos bajtov kanálmi určenými pre text: prílohy
          e-mailov (MIME), data URL, polia JSON, hlavičky HTTP Basic auth a certifikáty PEM.
        </P>
      </Section>

      <Section title="Diakritika, iné písma a emoji">
        <P>
          Base64 kóduje bajty, takže text treba najprv previesť na bajty. Nástroj používa UTF-8,
          rovnako ako TextEncoder v JavaScripte, Python, Node.js a príkaz <C>base64</C>, takže
          jeho výstup sa zhoduje s ich výstupom:
        </P>
        <Table
          caption="Príklady UTF-8"
          head={["Text", "Bajty UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Dekódovanie číta bajty späť ako UTF-8, takže <C>Y2Fmw6k=</C> sa dekóduje na <C>café</C>{" "}
          a <C>8J+YgA==</C> na <C>😀</C>. Ten istý prevod v kóde:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Chyby">
        <List>
          <Item>
            <strong>Base64 bezpečné pre URL.</strong> Variant base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648, sekcia 5</Ext>
            ), používaný v JWT a mnohých URL, zapisuje <C>-</C> a <C>_</C> namiesto <C>+</C> a{" "}
            <C>/</C>. Tento nástroj prijíma iba štandardnú abecedu, takže pri <C>PDw_Pz8-Pg==</C>{" "}
            zobrazí „Neplatné Base64“, zatiaľ čo <C>PDw/Pz8+Pg==</C> sa dekóduje na{" "}
            <C>{"<<???>>"}</C>. Tieto dva znaky najprv nahraďte alebo na tokeny použite{" "}
            <ToolLink id="jwt-decoder" locale="sk">
              JWT dekodér
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Neplatné znaky alebo dĺžka.</strong> Znaky mimo abecedy, napríklad <C>$</C>,
            alebo dĺžka, pri ktorej zostane jeden osamotený znak, napríklad <C>A</C>, vyvolajú to
            isté hlásenie „Neplatné Base64“.
          </Item>
          <Item>
            <strong>Binárne dáta.</strong> Ak Base64 obsahuje bajty, ktoré nie sú textom UTF-8,
            napríklad hlavičku PNG (<C>iVBORw0KGgo=</C>) alebo text v Latin-1 (<C>6Q==</C> je{" "}
            <C>é</C> ako jeden bajt), nástroj namiesto skomolených znakov oznámi, že bajty nie sú
            platným textom UTF-8. Na obrázky použite nástroj{" "}
            <ToolLink id="image-base64" locale="sk">
              Obrázok na Base64
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Kódovanie aj dekódovanie prebieha vo vašom prehliadači. Nástroj nič neposiela cez sieť
          a nič neukladá. Base64 často obaľuje prihlasovacie údaje, napríklad hlavičky Basic auth,
          preto je dobré vedieť, že ich dekódovaním tu neodhalíte, pokiaľ dôverujete zariadeniu,
          na ktorom pracujete.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="sk">
              Text na hex
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="binary-text" locale="sk">
              text na binárny kód
            </ToolLink>{" "}
            zobrazia tie isté bajty v iných zápisoch.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="sk">
              URL kodér
            </ToolLink>{" "}
            na percentové kódovanie hodnôt v query reťazci.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="sk">
              JWT dekodér
            </ToolLink>{" "}
            pre tokeny zložené zo segmentov base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="sk">
              Generátor hashov
            </ToolLink>
            , keď potrebujete odtlačok namiesto vratného kódovania.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako dekódovať reťazec Base64?",
      answer:
        "Zvoľte Dekódovať, vložte Base64 a stlačte Dekódovať. Napríklad SGVsbG8sIFdvcmxkIQ== sa dekóduje na Hello, World!. Medzery, zalomenia riadkov aj chýbajúce doplnenie sú povolené.",
    },
    {
      question: "Je Base64 šifrovanie?",
      answer:
        "Nie. Base64 je vratné kódovanie bez kľúča. Dekódovať ho môže ktokoľvek, preto sa nesmie používať na ochranu tajomstiev.",
    },
    {
      question: "Prečo sa Base64 končí znakom = alebo ==?",
      answer:
        "Base64 kóduje 3 bajty ako 4 znaky. Ak dĺžka vstupu nie je násobkom 3, posledná skupina sa doplní jedným alebo dvoma znakmi =.",
    },
    {
      question: "Zvláda diakritiku a emoji?",
      answer:
        "Áno. Text sa kóduje ako UTF-8, takže z é sa stane w6k= a z 😀 8J+YgA==, rovnako ako v Node.js, Pythone a príkaze base64. Dekódovanie číta bajty späť ako UTF-8; ak nie sú platným UTF-8, nástroj to oznámi namiesto zobrazenia skomolených znakov.",
    },
    {
      question: "Podporuje tento nástroj Base64 bezpečné pre URL?",
      answer:
        "Nie. Prijíma štandardnú abecedu so znakmi + a /. Pred dekódovaním vstupu base64url nahraďte - znakom + a _ znakom /.",
    },
  ],
};
