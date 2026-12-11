import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Obrátenie reťazca: otočte text odzadu online",
  features: [
    "Obracia text znak po znaku už počas písania",
    "Emoji, vlajky a písmená s diakritikou zostanú neporušené",
    "Funguje aj na viacriadkovom texte",
    "Obrátený text môžete prehodiť späť do vstupu",
    "Počet znakov a slov vo vstupe",
    "Kopírovanie obráteného textu jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Obráťte akýkoľvek text">
        <P>
          Napíšte alebo vložte text do poľa <strong>Vstupný text</strong> a obrátená verzia sa už
          počas písania zobrazí v poli <strong>Obrátený text</strong> s tlačidlom na kopírovanie.
          Nemusíte stláčať žiadne tlačidlo. Pod oboma poľami ukazujú <strong>Znaky</strong> a{" "}
          <strong>Slová</strong> počty pre vstup.
        </P>
        <Pre label="Vstupný text → Obrátený text">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Tu <strong>Znaky</strong> ukazujú 13 a <strong>Slová</strong> ukazujú 2. Slová sa
          počítajú ako úseky textu oddelené medzerami, tabulátormi alebo zalomeniami riadkov,
          takže interpunkcia zostáva súčasťou slova, ktorého sa dotýka.
        </P>
        <List>
          <Item>
            <strong>Prehodiť vstup/výstup</strong> skopíruje obrátený text do vstupu, čím ho
            znovu obráti. Prehodenie <C>stressed</C> dá vo vstupe <C>desserts</C> a vo výstupe
            opäť <C>stressed</C>. Kým nie je čo prehodiť, tlačidlo je neaktívne.
          </Item>
          <Item>
            <strong>Obnoviť</strong> vymaže vstup a s ním aj výstup a počty.
          </Item>
        </List>
      </Section>

      <Section title="Čo sa obracia">
        <P>
          Celý vstup sa obráti ako jeden reťazec vrátane medzier, interpunkcie a zalomení
          riadkov. To znamená, že sa otočí poradie riadkov aj písmen v nich a otočí sa aj poradie
          slov. Nástroj neobracia poradie slov tak, aby každé slovo zostalo čitateľné.
        </P>
        <Table
          caption="Príklady obráteného textu"
          head={["Vstupný text", "Obrátený text", "Poznámka"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Presúvajú sa aj interpunkcia a medzery"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Palindróm: rovnaké písmená, medzery skončia inde"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Semordnilap: odzadu iné slovo"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "Druhý riadok je prvý"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Obrátené po znakoch, nie po bajtoch"],
          ]}
        />
        <P>
          Posledný riadok je dôležitý pre hex dáta. Obrátenie <C>0x1234</C> znak po znaku dá{" "}
          <C>4321x0</C>, čo nie je prehodenie bajtov: bajty <C>12 34</C> v opačnom poradí sú{" "}
          <C>34 12</C>. Ak prevádzate medzi big-endian a little-endian, obracajte bajty po
          dvojiciach hexadecimálnych číslic.
        </P>
      </Section>

      <Section title="Emoji a písmená s diakritikou">
        <P>
          Nástroj obracia zoskupenia grafém (grapheme clusters), teda jednotky, ktoré čitateľ
          vníma ako jeden znak, podľa pravidiel{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentácie textu Unicode</Ext>.
          Mnohé znaky sú uložené ako viac ako jedna kódová jednotka a obrátenie surových kódových
          jednotiek by ich rozbilo. Zachovanie celých zoskupení znamená:
        </P>
        <List>
          <Item>
            <strong>Emoji zostanú neporušené.</strong> <C>a😀b</C> sa obráti na <C>b😀a</C>.
            Vlajky, rodinné emoji poskladané pomocou spojovačov a emoji s odtieňom pleti tvoria
            každé jedno zoskupenie, takže z <C>🇹🇷 👨‍👩‍👧 👍🏽</C> sa stane <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Diakritika zostane na svojom písmene.</strong> Ak je <C>café</C> napísané ako{" "}
            <C>e</C> plus kombinujúci akcent U+0301, akcent sa presunie spolu s <C>e</C> a
            výsledok je <C>éfac</C>, rovnako ako pri predkomponovanom <C>é</C> (U+00E9).
          </Item>
          <Item>
            <strong>Znaky počítajú to, čo vidíte.</strong> Emoji sa počíta ako 1, takže{" "}
            <C>a😀b</C> ukáže 3 a <C>🇹🇷 👨‍👩‍👧 👍🏽</C> ukáže 5 vrátane medzier.
          </Item>
        </List>
        <P>
          Ak chcete to isté urobiť vo vlastnom kóde, rozdeľte text pomocou{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          namiesto <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: obrátenie po zoskupeniach grafém">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Kedy sa obrátený text hodí">
        <List>
          <Item>Overenie, či je slovo alebo fráza palindróm.</Item>
          <Item>Tvorba testovacích reťazcov pre parsery, vyhľadávacie indexy a triediace rutiny.</Item>
          <Item>Hádanky, slovné hry a jednoduché efekty zrkadlového textu.</Item>
        </List>
        <P>
          Obrátenie nie je šifrovanie ani zahmlievanie: ktokoľvek ho vráti späť tým istým
          nástrojom.
        </P>
      </Section>

      <Section title="Súvisiace textové nástroje">
        <P>
          Pre ďalšiu jednoduchú transformáciu písmen vyskúšajte{" "}
          <ToolLink id="rot13" locale="sk">
            šifru ROT13
          </ToolLink>
          . Ak chcete vidieť kódové jednotky a escape sekvencie za emoji alebo diakritikou,
          použite{" "}
          <ToolLink id="unicode-escape" locale="sk">
            kodér Unicode escape sekvencií
          </ToolLink>{" "}
          alebo{" "}
          <ToolLink id="hex-text" locale="sk">
            hex kodér
          </ToolLink>
          . Na zmenu veľkosti písmen použite{" "}
          <ToolLink id="case-converter" locale="sk">
            prevodník veľkosti písmen
          </ToolLink>{" "}
          a na štatistiky slov, viet a času čítania{" "}
          <ToolLink id="text-analyzer" locale="sk">
            analyzátor textu
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Text sa obracia vo vašom prehliadači počas písania. Nástroj s vaším vstupom neposiela
          žiadne sieťové požiadavky a neukladá ho.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako obrátiť reťazec online?",
      answer:
        "Napíšte alebo vložte text do poľa Vstupný text. Obrátená verzia sa okamžite zobrazí v poli Obrátený text s tlačidlom na kopírovanie. Prehodiť vstup/výstup presunie výsledok späť do vstupu.",
    },
    {
      question: "Obracia slová alebo písmená?",
      answer:
        "Písmená. Celý text sa obráti znak po znaku vrátane medzier a zalomení riadkov, takže sa otočia písmená v každom slove aj poradie slov.",
    },
    {
      question: "Funguje s emoji a písmenami s diakritikou?",
      answer:
        "Áno. Nástroj obracia zoskupenia grafém, nie kódové jednotky UTF-16, takže emoji, vlajky, odtiene pleti aj písmená s kombinujúcou diakritikou zostanú neporušené. a😀b sa obráti na b😀a a emoji sa počíta ako jeden znak.",
    },
    {
      question: "Ako overiť, či je slovo palindróm?",
      answer:
        "Vložte ho a porovnajte vstup s obráteným textom: racecar sa obráti na racecar. Pri frázach najprv odstráňte medzery a interpunkciu a zjednoťte veľkosť písmen, pretože text sa obracia presne tak, ako je napísaný, takže never odd or even sa vráti ako neve ro ddo reven.",
    },
  ],
};
