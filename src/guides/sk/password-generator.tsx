import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Generátor hesiel: silné náhodné heslá online",
  features: [
    "Dĺžka od 4 do 128 znakov, predvolene 16",
    "Malé písmená, veľké písmená, čísla a symboly, každý typ samostatne zapínateľný",
    "Rovnomerne náhodné znaky z crypto.getRandomValues, bez skreslenia modulom",
    "Kopírovanie hesla jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vygenerujte silné heslo">
        <P>
          Nastavte <strong>Dĺžka hesla (4-128)</strong>, zvoľte <strong>Typy znakov</strong> a
          stlačte <strong>Vygenerovať heslo</strong>. Výsledok sa zobrazí v časti{" "}
          <strong>Vygenerované heslo</strong> s tlačidlom na kopírovanie. Každé stlačenie dá nové
          heslo.
        </P>
        <P>
          Dĺžka začína na 16. Čokoľvek pod 4 vrátane 0 sa zvýši na 4, čokoľvek nad 128 sa zníži na
          128 a prázdne pole sa vráti na 16. Ak zrušíte všetky štyri typy znakov, nie je z čoho
          vyberať, takže sa nezobrazí žiadne heslo.
        </P>
        <Table
          caption="Typy znakov a ich veľkosti"
          head={["Voľba", "Znaky", "Počet"]}
          rows={[
            ["Malé písmená (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Veľké písmená (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Čísla (0-9)", <C key="c">0123456789</C>, "10"],
            ["Symboly", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Všetky štyri (predvolené)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Ako sa znaky vyberajú">
        <P>
          Zvolené typy sa spoja do jednej množiny a každá pozícia sa z nej nezávisle vyžrebuje
          pomocou{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , kryptograficky bezpečného zdroja náhodnosti v prehliadači. Obyčajné{" "}
          <C>value % 88</C> nad náhodným 32-bitovým číslom by niektoré znaky veľmi mierne
          zvýhodňovalo, preto sa hodnoty z neúplného horného rozsahu zahodia a vyžrebujú znova
          (rejection sampling). Každý znak v množine má presne rovnakú šancu.
        </P>
        <P>
          Keďže je každá pozícia nezávislá, nástroj nevynucuje jeden znak z každého typu. Pri 16
          znakoch zo všetkých 88 nemá približne 1 heslo zo 7 (14,5 %) žiadnu číslicu. Ak stránka
          trvá na číslici alebo symbole a výsledok žiadny nemá, vygenerujte ďalšie heslo.
        </P>
      </Section>

      <Section title="Aké dlhé by malo byť heslo?">
        <P>
          Sila náhodného hesla je jeho entropia v bitoch: dĺžka × log₂(veľkosť množiny). Každý
          znak z 88-znakovej množiny pridá približne 6,46 bitu, samotná číslica iba 3,32 a každý
          bit navyše zdvojnásobí počet pokusov, ktoré útok hrubou silou potrebuje.
        </P>
        <Table
          caption="Bity entropie podľa dĺžky a množiny znakov"
          head={["Dĺžka", "Malé písmená (26)", "Malé písmená + čísla (36)", "Písmená + čísla (62)", "Všetky štyri (88)"]}
          rows={entropyRows}
        />
        <P>
          Dĺžka urobí viac než rozmanitosť: 16 malých písmen (75 bitov) prekoná 8 znakov zo
          všetkých štyroch typov (52 bitov). Predvolených 16 znakov zo všetkých štyroch typov dáva
          približne 103 bitov. Ak stránka symboly odmieta, vynahradia to dva znaky navyše: 18
          písmen a číslic dáva približne 107 bitov. Tieto čísla platia iba pre náhodne generované
          heslá; heslo, ktoré si vymyslíte sami, má oveľa menšiu entropiu, než naznačuje jeho
          dĺžka.
        </P>
        <P>
          Rovnakým smerom ukazuje aj{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> od NIST.
          Žiada služby, aby vyžadovali aspoň 15 znakov, keď je heslo jediným faktorom (8 pri
          druhom faktore), prijímali aspoň 64, zrušili pravidlá skladby ako „jedno veľké písmeno a
          jeden symbol“, prestali vynucovať pravidelné zmeny a povolili správcov hesiel a
          vkladanie.
        </P>
      </Section>

      <Section title="Symboly, ktoré spôsobujú problémy">
        <P>
          Sada symbolov neobsahuje úvodzovky, spätnú lomku, spätný apostrof, lomku ani medzeru, čím
          sa vyhýba najhorším problémom s escapovaním. Niekoľko jej znakov si však vyžaduje
          pozornosť, keď sa heslo ocitne mimo prihlasovacieho formulára:
        </P>
        <List>
          <Item>
            <C>$</C> sa rozvinie vnútri shellových reťazcov v dvojitých úvodzovkách, preto hodnotu
            v príkazovom riadku obaľte do jednoduchých úvodzoviek.
          </Item>
          <Item>
            <C>#</C> začína komentár v shellových skriptoch a v mnohých parseroch <C>.env</C>, keď
            hodnota nie je v úvodzovkách.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> a <C>&amp;</C> majú v URL význam, takže heslo
            v reťazci pripojenia ako <C>postgres://user:pass@host</C> musí byť percentuálne
            zakódované. To urobí{" "}
            <ToolLink id="url-encoder" locale="sk">
              URL kodér
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Pre strojové tajomstvo, ktoré žije iba v konfiguračných súboroch, je často jednoduchšie
          zrušiť Symboly a pridať dĺžku, alebo použiť{" "}
          <ToolLink id="random-string-generator" locale="sk">
            generátor náhodných reťazcov
          </ToolLink>{" "}
          so sadou Hex alebo Alfanumerické.
        </P>
      </Section>

      <Section title="Je online generátor hesiel bezpečný?">
        <P>
          Závisí to od toho, odkiaľ pochádza náhodnosť a kam ide výsledok. Tu náhodnosť pochádza z{" "}
          <C>crypto.getRandomValues</C>, nie z <C>Math.random</C>, ktorý nie je určený pre tajné
          údaje. Heslo sa vytvára vo vašom prehliadači; nástroj ho neposiela na server ani
          neukladá, takže ak stránku zatvoríte bez skopírovania, heslo je preč. Vložte ho priamo do
          správcu hesiel, nie do poznámok, chatov alebo snímok obrazovky.
        </P>
        <List>
          <Item>Pre každý účet používajte iné heslo, aby jeden únik zostal jedným únikom.</Item>
          <Item>Zapnite dvojfaktorové overenie všade, kde ho služba ponúka.</Item>
          <Item>Heslo meňte, keď je na to dôvod, napríklad nahlásený únik, nie podľa harmonogramu.</Item>
        </List>
        <P>
          Heslo nie je záloha peňaženky. Na vytvorenie obnovovacej frázy pre kryptopeňaženku
          použite{" "}
          <ToolLink id="mnemonic-generator" locale="sk">
            generátor mnemoník BIP39
          </ToolLink>{" "}
          a na vytvorenie odtlačku textu namiesto ochrany účtu použite{" "}
          <ToolLink id="hash-generator" locale="sk">
            generátor hashov
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aké dlhé by malo byť moje heslo?",
      answer:
        "Aspoň 15 znakov, keď je heslo jedinou ochranou účtu, čo je minimum, ktoré NIST SP 800-63B-4 žiada od služieb vyžadovať. Predvolené nastavenie, 16 znakov zo všetkých štyroch typov, dáva približne 103 bitov entropie. So správcom hesiel vás 20 a viac znakov nič nestojí.",
    },
    {
      question: "Obsahuje každé vygenerované heslo číslo a symbol?",
      answer:
        "Nie nevyhnutne. Každý znak sa vyžrebuje nezávisle zo zvolenej množiny, takže približne 1 zo 7 hesiel so 16 znakmi nemá žiadnu číslicu. Ak ju stránka vyžaduje, vygenerujte heslo znova.",
    },
    {
      question: "Je tento generátor hesiel bezpečný?",
      answer:
        "Náhodnosť pochádza z kryptografického generátora prehliadača, crypto.getRandomValues, s rejection sampling, takže každý znak je rovnako pravdepodobný. Heslo sa vytvára vo vašom prehliadači a nikam sa neposiela ani neukladá.",
    },
    {
      question: "Mám pridať symboly?",
      answer:
        "Symboly pridávajú entropiu na znak, dĺžka však pridáva viac. Ak má stránka alebo konfiguračný súbor so symbolmi problém, zrušte ich a pridajte dva znaky: 18 písmen a číslic dáva približne 107 bitov, viac než 16 znakov so symbolmi.",
    },
    {
      question: "Ukladajú sa heslá, ktoré vygenerujem?",
      answer:
        "Nie. Nástroj uchováva heslo iba na stránke a neposiela ho ani neukladá. Po obnovení alebo zatvorení stránky sa stratí, preto ho najprv skopírujte do svojho správcu hesiel.",
    },
  ],
};
