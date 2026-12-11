import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor náhodných reťazcov: tokeny, hex a API kľúče",
  features: [
    "Sady znakov Alfanumerické, Hex, Numerické a Vlastné",
    "Vlastná sada zložená z malých písmen, veľkých písmen, čísel a symbolov",
    "Dĺžka od 1 do 512 znakov, predvolene 32",
    "Hromadné generovanie, 1 až 100 reťazcov naraz",
    "Rovnomerne náhodné znaky z crypto.getRandomValues, bez skreslenia modulom",
  ],
  body: (
    <>
      <Section title="Generujte náhodné reťazce">
        <P>
          Zvoľte <strong>Typ znakov</strong>, nastavte <strong>Dĺžka (1-512)</strong> a{" "}
          <strong>Počet reťazcov (1-100)</strong> a potom stlačte{" "}
          <strong>Vygenerovať reťazec</strong> (alebo <strong>Vygenerovať reťazce</strong>, keď
          žiadate viac ako jeden). Jeden reťazec sa zobrazí v samostatnom poli s tlačidlom na
          kopírovanie; viacero sa zobrazí po jednom na riadok a tlačidlo na kopírovanie skopíruje
          všetky.
        </P>
        <P>
          Dĺžka začína na 32. Obe polia prijímajú iba celé čísla: dĺžka 0, prázdne pole alebo
          hodnota nad 512 zobrazí pod poľom{" "}
          <strong>Dĺžka musí byť celé číslo od 1 do 512.</strong> a počet rovnako zobrazí{" "}
          <strong>Počet reťazcov musí byť celé číslo od 1 do 100.</strong> Kým je pole neplatné,
          stlačenie tlačidla nič nevygeneruje a vymaže predchádzajúci výstup.
        </P>
      </Section>

      <Section title="Sady znakov">
        <Table
          caption="Typy znakov, ich znaky a entropia na znak"
          head={["Typ znakov", "Znaky", "Veľkosť sady", "Bity na znak"]}
          rows={[
            ["Alfanumerické (predvolené)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numerické", <C key="c">0-9</C>, "10", "3.32"],
            ["Vlastné, všetky štyri zaškrtnuté", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Vlastné</strong> zobrazí pod <strong>Zahrnúť znaky</strong> štyri začiarkavacie
          políčka: Malé písmená, Veľké písmená a Čísla sú na začiatku zaškrtnuté, Symboly nie.
          Sada symbolov je 26 znakov <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. Výstup Hex je malými
          písmenami a nemá predponu <C>0x</C>.
        </P>
        <P>
          Každý znak sa losuje pomocou{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , a hodnoty, pri ktorých by niektoré znaky padali častejšie ako iné, sa zahodia a
          losujú znova, takže každý znak v sade má presne rovnakú šancu. Ide o ten istý
          generátor, aký používa{" "}
          <ToolLink id="password-generator" locale="sk">
            generátor hesiel
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Aký dlhý má byť token?">
        <P>
          Entropia je dĺžka × bity na znak. 128 bitov je bežný cieľ pre tokeny, ktoré sa nesmú
          dať uhádnuť, a{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          žiada pre ID relácie aspoň 64 bitov.
        </P>
        <Table
          caption="Bežné dĺžky a ich entropia"
          head={["Nastavenie", "Entropia", "Typické použitie"]}
          rows={[
            ["Numerické, 6 znakov", "približne 19.9 bitu", "Jednorazové kódy, len s obmedzením počtu pokusov"],
            ["Hex, 32 znakov", "128 bitov (16 bajtov)", "ID požiadaviek, CSRF tokeny"],
            ["Alfanumerické, 22 znakov", "približne 131 bitov", "Najkratší alfanumerický reťazec nad 128 bitov"],
            ["Alfanumerické, 32 znakov (predvolené)", "približne 190.5 bitu", "API kľúče, tokeny relácií"],
            ["Hex, 64 znakov", "256 bitov (32 bajtov)", "Podpisové tajomstvá, šifrovacie kľúče v konfigurácii"],
          ]}
        />
        <P>
          Dva hexadecimálne znaky tvoria jeden bajt, takže keď knižnica žiada 32-bajtové tajomstvo
          v hexe, vygenerujte 64 hexadecimálnych znakov.
        </P>
      </Section>

      <Section title="Hraničné prípady">
        <List>
          <Item>
            <strong>Úvodné nuly.</strong> Numerické a hexadecimálne reťazce môžu začínať{" "}
            <C>0</C>. Ukladajte ich ako text; uloženie <C>000123</C> do celočíselného stĺpca alebo
            tabuľkového procesora ho zmení na <C>123</C>.
          </Item>
          <Item>
            <strong>Symboly v konfiguračných súboroch.</strong> <C>$</C>, <C>#</C> a{" "}
            <C>&amp;</C> sa v shelloch, súboroch <C>.env</C> a URL môžu čítať ako premenné,
            komentáre alebo oddeľovače. Alfanumerické alebo Hex sa tomu vyhnú.
          </Item>
          <Item>
            <strong>Prázdna vlastná sada.</strong> Keď sú všetky políčka nezaškrtnuté, niet z čoho
            losovať, takže nástroj zobrazí{" "}
            <strong>Na vygenerovanie reťazca vyberte aspoň jednu sadu znakov.</strong> a nič
            nevygeneruje, kým niektoré políčko nezaškrtnete.
          </Item>
          <Item>
            <strong>Jedinečnosť nie je zaručená konštrukciou.</strong> Náhodné reťazce sú
            jedinečné iba v praxi a krátke sa opakujú skôr, než by ste čakali. Pre identifikátory
            pridajte obmedzenie jedinečnosti alebo použite{" "}
            <ToolLink id="uuid-generator" locale="sk">
              generátor UUID
            </ToolLink>{" "}
            či{" "}
            <ToolLink id="nanoid-generator" locale="sk">
              generátor Nano ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="To isté v kóde">
        <P>
          Keď skript alebo deployovacia pipeline potrebuje tajomstvo, vytvorte ho tam, kde sa
          používa, namiesto kopírovania z webovej stránky:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>Oba príkazy vypíšu 64 hexadecimálnych znakov, ako typ Hex s dĺžkou 64.</P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Reťazce sa generujú vo vašom prehliadači a neposielajú sa na server ani sa neukladajú.
          Opätovné načítanie stránky ich zahodí, takže si najprv skopírujte, čo potrebujete. Ak
          chcete existujúcu hodnotu identifikovať odtlačkom namiesto vytvárania novej, použite{" "}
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
      question: "Ako vygenerovať náhodný API kľúč?",
      answer:
        "Zvoľte Alfanumerické, ponechajte dĺžku 32 a stlačte Vygenerovať reťazec. Dostanete približne 190 bitov entropie. Ak systém očakáva 32-bajtový kľúč v hexe, zvoľte Hex s dĺžkou 64.",
    },
    {
      question: "Sú reťazce kryptograficky bezpečné?",
      answer:
        "Áno. Každý znak sa losuje pomocou crypto.getRandomValues, kryptograficky bezpečného zdroja náhodnosti v prehliadači, so vzorkovaním so zamietnutím, takže každý znak v sade je rovnako pravdepodobný.",
    },
    {
      question: "Ako zahrnúť symboly?",
      answer:
        "Zvoľte Vlastné a zaškrtnite Symboly. Sada symbolov je !@#$%^&*()_+-=[]{}|;:,.<>? a dá sa kombinovať s malými písmenami, veľkými písmenami a číslami.",
    },
    {
      question: "Koľko reťazcov môžem vygenerovať naraz?",
      answer:
        "Až 100, každý s dĺžkou až 512 znakov. Zobrazia sa po jednom na riadok a jedno tlačidlo na kopírovanie skopíruje všetky.",
    },
  ],
};
