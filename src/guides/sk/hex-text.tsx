import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník textu na hex a hexu na text",
  features: [
    "Kódovanie textu na bajty UTF-8 v šestnástkovej sústave malými písmenami, dve číslice na bajt",
    "Dekódovanie hexu späť na text UTF-8 so zrozumiteľnými chybovými hláseniami pri neplatnom vstupe",
    "Prijíma predponu 0x alebo 0X a medzery či zalomenia riadkov medzi bajtmi",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Prevod textu na hex a späť">
        <P>
          Zvoľte <strong>Zakódovať (text → hex)</strong> alebo{" "}
          <strong>Dekódovať (hex → text)</strong>, vložte vstup a stlačte{" "}
          <strong>Zakódovať do hex</strong> alebo <strong>Dekódovať na Text</strong>. Výsledok sa
          zobrazí nižšie s tlačidlom na kopírovanie. Prepnutie režimu výsledok vymaže a{" "}
          <strong>Obnoviť</strong> vyprázdni obe polia.
        </P>
        <Table
          caption="Príklady prevodu hex"
          head={["Režim", "Vstup", "Výsledok"]}
          rows={[
            ["Kódovanie", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Kódovanie", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Dekódovanie", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Dekódovanie", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Dekódovanie", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Zakódovaný výstup je malými písmenami, bez oddeľovačov a bez predpony <C>0x</C>. Pri
          dekódovaní sa najprv odstránia medzery, tabulátory a zalomenia riadkov, takže hex dump
          rozdelený na dvojice bajtov alebo na riadky sa dekóduje rovnako, a prijme sa aj úvodné{" "}
          <C>0x</C> alebo <C>0X</C>.
        </P>
      </Section>

      <Section title="Ako funguje kódovanie hex">
        <P>
          Šestnástková sústava má základ 16: číslice <C>0-9</C> a písmená <C>a-f</C>. Jedna
          hexadecimálna číslica nesie 4 bity, takže dve číslice opisujú jeden bajt, od <C>00</C>{" "}
          po <C>ff</C>. V ASCII je každý znak jeden bajt: <C>H</C> je 72, čo je v hexe{" "}
          <C>48</C>, a <C>e</C> je 101, čo je <C>65</C>. Keď tieto bajty zapíšete za sebou,
          dostanete pre <C>Hello</C> reťazec <C>48656c6c6f</C>. Medzera je <C>20</C> a nový
          riadok (line feed) je <C>0a</C>.
        </P>
        <P>
          Celé priradenie nájdete v{" "}
          <ToolLink id="ascii-table" locale="sk">
            tabuľke ASCII
          </ToolLink>{" "}
          a <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> je pôvodný štandard
          ASCII pre sieťové použitie.
        </P>
      </Section>

      <Section title="Diakritika, iné písma a emoji">
        <P>
          Text sa pred zápisom do hexu prevedie na svoje bajty UTF-8, takže výstup sa zhoduje s{" "}
          <C>xxd</C>, Node.js aj viem. Znaky ASCII zostávajú jedným bajtom; ostatné znaky
          zaberajú dva až štyri bajty a dekódovanie číta bajty späť ako UTF-8:
        </P>
        <Table
          caption="Hex v UTF-8 pre znaky mimo ASCII"
          head={["Text", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Vstup, ktorý dekodér odmietne">
        <P>Dekódovanie zobrazí chybové hlásenie a výsledok nechá prázdny, keď:</P>
        <List>
          <Item>
            hex má nepárny počet číslic, napríklad <C>48656c6c6</C>, zvyčajne chýbajúca úvodná
            nula alebo neúplne skopírovaný reťazec;
          </Item>
          <Item>
            obsahuje čokoľvek iné než hexadecimálne číslice, biele znaky a úvodné <C>0x</C> alebo{" "}
            <C>0X</C>, napríklad dvojbodky v <C>48:65</C> alebo <C>G</C> v <C>4G</C>;
          </Item>
          <Item>
            bajty nie sú platným textom UTF-8, napríklad <C>e9</C> (<C>é</C> v Latin-1) alebo{" "}
            <C>d83d</C> (polovica emoji v UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Hex reťazce vo Web3">
        <P>
          Nástroje pre Ethereum zapisujú bajty ako hex s predponou <C>0x</C>, takže krátky text sa
          často objaví ako hex v calldata, dátach udalostí, storage slotoch a hodnotách{" "}
          <C>bytes32</C>. Ak sem vložíte <C>0x48656c6c6f</C>, uvidíte <C>Hello</C>. V Solidity je{" "}
          <C>bytes(&quot;Hello&quot;)</C> presne to isté <C>0x48656c6c6f</C>.
        </P>
        <P>
          Hodnota <C>bytes32</C> je sprava doplnená nulovými bajtmi, ktoré sa dekódujú na
          neviditeľné znaky NUL; najprv odstráňte koncové dvojice <C>00</C>. V kóde použite
          pomocnú funkciu, ktorá pozná UTF-8:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Správy o revertoch sú zakódované podľa ABI, nie obyčajný hex text; dekódujte ich
          pomocou{" "}
          <ToolLink id="revert-reason-decoder" locale="sk">
            dekodéra dôvodov revertu
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Prevod prebieha vo vašom prehliadači. Nástroj nič neposiela cez sieť a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="sk">
              Binárny kód na text
            </ToolLink>{" "}
            zobrazí tie isté bajty ako nuly a jednotky, s podporou UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="sk">
              Prevodník číselných sústav
            </ToolLink>{" "}
            pre jednotlivé čísla v šestnástkovej, desiatkovej a dvojkovej sústave.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="sk">
              Base64 kodér
            </ToolLink>{" "}
            pre kompaktnejšie textové kódovanie bajtov.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="sk">
              Hash Keccak-256
            </ToolLink>{" "}
            na hashovanie textového alebo hex vstupu.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť hex na text?",
      answer:
        "Zvoľte Dekódovať (hex → text), vložte hex a stlačte Dekódovať na Text. Medzery, zalomenia riadkov aj úvodné 0x sú povolené, takže 0x48656c6c6f aj 48 65 6c 6c 6f sa dekódujú na Hello.",
    },
    {
      question: "Ako sa zapíše Hello v hexe?",
      answer:
        "48656c6c6f. Každý znak ASCII je jeden bajt zapísaný dvoma hexadecimálnymi číslicami: 48 65 6c 6c 6f.",
    },
    {
      question: "Zvláda diakritiku a emoji?",
      answer:
        "Áno. Text sa kóduje ako bajty UTF-8, takže z é sa stane c3a9, z € e282ac a z 😀 f09f9880, rovnako ako v xxd, Node.js a viem. Dekódovanie číta bajty späť ako UTF-8.",
    },
    {
      question: "Prečo dekódovanie zobrazí chybu?",
      answer:
        "Vstup má nepárny počet hexadecimálnych číslic, obsahuje iné znaky než 0-9, a-f, biele znaky a úvodné 0x, alebo jeho bajty nie sú platným textom UTF-8. Hlásenie pod tlačidlami uvádza, o ktorý prípad ide.",
    },
  ],
};
