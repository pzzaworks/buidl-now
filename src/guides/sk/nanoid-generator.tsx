import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor Nano ID: krátke unikátne ID bezpečné pre URL",
  features: [
    "Nano ID zo 64-znakovej abecedy bezpečnej pre URL",
    "Dĺžka od 1 do 128 znakov, predvolene 21",
    "Hromadné generovanie, 1 až 100 ID naraz",
    "Priebežný odhad kolízií pre zvolenú dĺžku",
    "Kryptograficky bezpečná náhodnosť cez crypto.getRandomValues",
    "Jedno ID na riadok, kopírovanie všetkých jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vygenerujte Nano ID">
        <P>
          Nastavte <strong>Dĺžka (1-128)</strong>, nastavte <strong>Počet ID (1-100)</strong> a
          stlačte <strong>Vygenerovať Nanoid</strong> (keď ich chcete viac ako jedno, tlačidlo
          znie <strong>Vygenerovať Nanoidy</strong>). Jedno ID sa zobrazí v jednom poli; viacero
          sa zobrazí po jednom na riadok a tlačidlo na kopírovanie skopíruje celý zoznam.
        </P>
        <P>
          Obe polia prijímajú iba celé čísla. Dĺžka 0, prázdne pole, desatinné číslo alebo
          hodnota nad 128 zobrazí pod poľom{" "}
          <strong>Dĺžka musí byť celé číslo od 1 do 128.</strong> a pole počtu rovnakým spôsobom
          zobrazí <strong>Počet ID musí byť celé číslo od 1 do 100.</strong> Kým je pole neplatné,
          stlačenie tlačidla nič nevygeneruje a vymaže predchádzajúci výstup.
        </P>
      </Section>

      <Section title="Abeceda a náhodnosť">
        <P>
          Každý znak pochádza z tej istej 64-symbolovej abecedy, ktorú predvolene používa
          knižnica <Ext href="https://github.com/ai/nanoid">nanoid</Ext>: <C>A-Z</C>, <C>a-z</C>,{" "}
          <C>0-9</C>, <C>_</C> a <C>-</C>. Je to sada base64url z{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext> a celá
          patrí do množiny nerezervovaných znakov{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, takže ID
          môže ísť do cesty URL alebo do query stringu bez percentového kódovania.
        </P>
        <P>
          Nástroj má vlastnú malú implementáciu namiesto načítania balíka. Naplní pole bajtov
          pomocou{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          a z každého bajtu ponechá spodných 6 bitov. Keďže 256 je presný násobok 64, každý znak
          je rovnako pravdepodobný a nevzniká žiadne skreslenie modulom. Každý znak nesie presne 6
          bitov, takže 21-znakové ID má 126 náhodných bitov.
        </P>
      </Section>

      <Section title="Aké dlhé by malo ID byť?">
        <P>
          Otázkou je, koľko ID vytvoríte, kým sa dve z nich zrazia. Pod poľom{" "}
          <strong>Dĺžka</strong> nástroj ukazuje odpoveď pre zadanú dĺžku, vypočítanú z veľkosti
          abecedy a dĺžky. Pre predvolených 21 znakov znie:
        </P>
        <Pre label="Odhad kolízií pri dĺžke 21">{`
About 1.3 × 10¹⁸ IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 41.4 thousand years.
`}</Pre>
        <P>
          Používa ten istý vzorec narodeninového paradoxu ako{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">kalkulačka kolízií Nano ID</Ext>: počet
          ID pre 1 % šancu na aspoň jednu kolíziu je druhá odmocnina z 2 × 2<sup>bits</sup> × ln(1
          / 0,99). Odhad sa aktualizuje, keď meníte dĺžku:
        </P>
        <Table
          caption="Dĺžka Nano ID, náhodné bity a odhad kolízií nástroja"
          head={["Dĺžka", "Náhodné bity", "ID pre 1 % šancu na jednu kolíziu", "Čas pri 1 milióne ID za sekundu"]}
          rows={[
            ["8", "48", "2,38 milióna", "2 sekundy"],
            ["10", "60", "152 miliónov", "3 minúty"],
            ["12", "72", "9,74 miliardy", "3 hodiny"],
            ["16", "96", "39,9 bilióna", "1,26 roka"],
            ["21 (predvolené)", "126", "1,3 × 10¹⁸", "41,4 tisíca rokov"],
            ["32", "192", "1,1 × 10²⁸", "356 biliónov rokov"],
          ]}
        />
        <P>
          Krátke ID sa zrážajú rýchlo: 8 znakov vyzerá náhodne, ale 1 % šancu na kolíziu dosiahne
          po niekoľkých miliónoch ID, takže krátke ID použité ako kľúč v databáze potrebuje
          obmedzenie unikátnosti a opakovaný pokus pri konflikte. Kalkulačka uvedená vyššie
          zvláda aj iné abecedy a rýchlosti generovania.
        </P>
      </Section>

      <Section title="Na čo si dať pozor">
        <List>
          <Item>
            <strong>ID môžu začínať znakom <C>-</C> alebo <C>_</C>.</strong> ID ako{" "}
            <C>-abc…</C> odovzdané nástroju príkazového riadka sa môže prečítať ako voľba, takže
            ho dajte do úvodzoviek alebo za <C>--</C>.
          </Item>
          <Item>
            <strong>Na veľkosti písmen záleží.</strong> <C>aBc</C> a <C>abc</C> sú rôzne ID.
            Kolácia stĺpca alebo súborový systém, ktoré veľkosť písmen nerozlišujú, ich zlúčia a
            potichu znížia počet možných hodnôt.
          </Item>
          <Item>
            <strong>Výber slova.</strong> Mnohé editory a terminály zastavia výber dvojklikom na{" "}
            <C>-</C>, takže môžete skopírovať iba polovicu ID. Použite tlačidlo na kopírovanie.
          </Item>
          <Item>
            <strong>Nedajú sa zoradiť.</strong> Nano ID sú náhodné, takže nehovoria nič o poradí
            vytvorenia a rozkladajú vkladanie po celom indexe B-stromu, podobne ako UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID verzus UUID">
        <P>
          UUID v4 má 36 znakov s pomlčkami a nesie 122 náhodných bitov. Predvolené Nano ID má 21
          znakov a nesie 126, pretože každý znak drží 6 bitov namiesto 4 bitov hexadecimálnej
          číslice. UUID zvoľte, keď databázový stĺpec, API alebo knižnica očakáva tento formát, a
          Nano ID, keď sa hodnota objavuje v URL, názvoch súborov alebo v čomkoľvek, čo číta
          človek.{" "}
          <ToolLink id="uuid-generator" locale="sk">
            Generátor UUID
          </ToolLink>{" "}
          vytvára UUID v4 a{" "}
          <ToolLink id="random-string-generator" locale="sk">
            generátor náhodných reťazcov
          </ToolLink>{" "}
          pokrýva iné abecedy, napríklad iba hex alebo iba číslice.
        </P>
        <Pre label="JavaScript (balík nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Súkromné už v základe">
        <P>
          ID sa generujú vo vašom prehliadači. Nástroj ich nikam neposiela ani neukladá a po
          opätovnom načítaní stránky zmiznú, takže si najprv skopírujte, čo potrebujete.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je Nano ID?",
      answer:
        "Krátke náhodné ID zložené zo znakov bezpečných pre URL: A-Z, a-z, 0-9, podčiarkovník a pomlčka. Predvolená dĺžka je 21 znakov, ktoré nesú 126 náhodných bitov.",
    },
    {
      question: "Je Nano ID kratšie ako UUID?",
      answer:
        "Áno. Predvolené Nano ID má 21 znakov oproti 36 pri UUID s pomlčkami a má o niečo viac náhodnosti: 126 bitov oproti 122 pri UUID v4.",
    },
    {
      question: "Aká pravdepodobná je kolízia Nano ID?",
      answer:
        "Pri predvolených 21 znakoch potrebujete približne 1,3 × 10¹⁸ ID na 1 % šancu jedinej kolízie, čo pri 1 milióne ID za sekundu trvá 41,4 tisíca rokov. Kratšie ID sa zrazia oveľa skôr: pri 8 znakoch prichádza tá istá 1 % šanca približne po 2,38 milióna ID. Nástroj tento odhad ukazuje pod poľom Dĺžka pre akúkoľvek zadanú dĺžku.",
    },
    {
      question: "Môžem Nano ID použiť v URL?",
      answer:
        "Áno. Každý znak patrí do množiny nerezervovaných znakov RFC 3986, takže ID nepotrebuje v ceste ani v query stringu percentové kódovanie.",
    },
    {
      question: "Môžem vygenerovať veľa Nano ID naraz?",
      answer:
        "Áno. Nastavte Počet ID na ľubovoľnú hodnotu od 1 do 100 a stlačte Vygenerovať Nanoidy. ID sa zobrazia po jednom na riadok a jedno tlačidlo na kopírovanie ich skopíruje všetky.",
    },
  ],
};
