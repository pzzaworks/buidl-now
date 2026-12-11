import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor regexov: bežné regulárne výrazy s vysvetlením",
  features: [
    "15 hotových vzorov, od e-mailu a URL po IPv4, dátumy a hex farby",
    "Vyhľadanie vzoru podľa krátkeho popisu",
    "Vysvetlenie každej časti vzoru zľava doprava",
    "Vzory ukotvené pomocou ^ a $ na validáciu celých hodnôt",
    "Vstavaný tester, ktorý kontroluje jednu hodnotu na riadok",
    "Kopírovanie vzoru jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Získajte regex pre bežný vzor">
        <P>
          Vzor môžete získať dvoma spôsobmi. Kliknite na jedno z tlačidiel pod{" "}
          <strong>Alebo vyberte bežný vzor</strong>, alebo napíšte krátky popis, napríklad{" "}
          <C>email address</C>, do poľa <strong>Opíšte, čo chcete zhodovať</strong> a stlačte{" "}
          <strong>Vygenerovať regex</strong>. Vzor sa zobrazí v poli{" "}
          <strong>Vygenerovaný regex vzor</strong> s tlačidlom na kopírovanie a za ním nasleduje{" "}
          <strong>Vysvetlenie vzoru</strong> a tester.
        </P>
        <P>
          Každý vzor kontroluje jednu celú hodnotu, napríklad pole formulára. Ak ho chcete
          otestovať, napíšte vzorové hodnoty do poľa <strong>Testovací reťazec</strong>, jednu na
          riadok, a stlačte <strong>Otestovať vzor</strong>. Nástroj spustí vzor s príznakmi
          global a multiline, takže každý riadok sa kontroluje samostatne, a pod{" "}
          <strong>Zhody</strong> vypíše očíslovaný každý riadok, ktorý sa zhodoval. Vzor E-mail
          na týchto štyroch riadkoch:
        </P>
        <Pre label="Testovací reťazec">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>dá:</P>
        <Pre label="Zhody (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> nemá v doméne bodku a posledný riadok má okolo adresy text, takže
          ani jeden nie je sám osebe platný e-mail. Pole s vygenerovaným vzorom je iba na čítanie.
          Ak chcete vzor zmeniť alebo vyskúšať iné príznaky, skopírujte ho do{" "}
          <ToolLink id="regex-tester" locale="sk">testera regexov</ToolLink>.
        </P>
      </Section>

      <Section title="Ako sa popisy priraďujú">
        <P>
          Popis neinterpretuje jazykový model. Nástroj ho prevedie na malé písmená, rozdelí na
          slová a hľadá kľúčové slová v pevnom poradí; vyhráva prvá zhoda. Kľúčové slovo sa
          počíta iba ako celé slovo, s voliteľnou koncovkou množného čísla, takže <C>emails</C> a{" "}
          <C>phone numbers</C> fungujú, <C>zip code</C> dá vzor PSČ a <C>ip address</C> dá IPv4.
          Popis bez známeho kľúčového slova, napríklad <C>birthday</C> alebo{" "}
          <C>tooltip text</C>, zobrazí{" "}
          <strong>
            Z popisu sa nepodarilo vygenerovať vzor. Skúste vybrať bežný vzor nižšie.
          </strong>
        </P>
        <Table
          caption="Kľúčové slová popisu, kontrolované v tomto poradí"
          head={["Kľúčové slová", "Vzor"]}
          rows={[
            ["email, e-mail", "E-mail"],
            ["phone, telephone", "Telefón (US)"],
            ["url, link, website", "URL"],
            ["ipv6, alebo ip spolu s v6", "Adresa IPv6"],
            ["ipv4, ip", "Adresa IPv4"],
            ["date spolu s iso alebo yyyy", "Dátum (YYYY-MM-DD)"],
            ["date", "Dátum (MM/DD/YYYY)"],
            ["time", "Čas (24h)"],
            ["hex, color", "Hex farba"],
            ["credit, card", "Kreditná karta"],
            ["zip, zipcode, postal", "PSČ (US)"],
            ["username, user name", "Používateľské meno"],
            ["password", "Heslo (silné)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML značka"],
          ]}
        />
      </Section>

      <Section title="Čo vzory zhodujú">
        <P>
          Vzory používajú syntax regulárnych výrazov JavaScriptu, definovanú v{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            špecifikácii ECMAScript
          </Ext>{" "}
          a vysvetlenú v{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            príručke MDN
          </Ext>
          . Kontrolujú tvar hodnoty, nie to, či hodnota existuje. Tieto výsledky pochádzajú z
          testera, s jednou hodnotou na riadok:
        </P>
        <Table
          caption="Bežné vzory, vzorové riadky a riadky, ktoré sa zhodovali"
          head={["Vzor", "Testovacie riadky", "Zhody", "Poznámka"]}
          rows={[
            ["Telefón (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Medzery alebo spojovníky medzi skupinami; bodky a úvodná 1 sa neprijímajú"],
            ["Adresa IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Každý oktet je obmedzený na 0-255"],
            ["Adresa IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Iba prvý", "Iba úplný tvar s 8 skupinami; skrátený zápis :: sa nezhoduje"],
            ["Dátum (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Kontroluje rozsahy mesiacov a dní, nie kalendár"],
            ["Hex farba", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 alebo 6 číslic; bez tvarov s alfa kanálom so 4 alebo 8 číslicami"],
            ["Používateľské meno", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 až 16 znakov, začína písmenom"],
            ["Heslo (silné)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Vyžaduje malé a veľké písmeno, číslicu a jeden zo znakov @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Vyžaduje bodku v hostiteľovi; port, cesta, query a fragment sú povolené"],
            ["PSČ (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 číslic s voliteľnou príponou -1234"],
          ]}
        />
        <P>
          V tabuľke <C>/</C> oddeľuje riadky testovacieho textu. Vzor Kreditná karta prijme
          ľubovoľných 16 číslic v skupinách po štyroch, s medzerami alebo spojovníkmi, a
          nekontroluje Luhnov kontrolný súčet. Čas (24h) prijíma <C>HH:MM</C> s voliteľnými
          sekundami a Slug prijíma malé písmená a číslice spojené jednoduchými spojovníkmi.
        </P>
      </Section>

      <Section title="Ukotvené na validáciu">
        <P>
          Každý vzor začína znakom <C>^</C> a končí znakom <C>$</C>, takže hodnotu prijme, iba
          keď jej zodpovedá celá. Presne to potrebuje validácia formulárov: vzor IPv4 prijme{" "}
          <C>10.0.0.1</C>, ale nie <C>host 10.0.0.1 is up</C>, čo dá{" "}
          <strong>Nenašli sa žiadne zhody</strong>. Kotvy tiež zabezpečia, že lookaheady vo vzore
          Heslo (silné) kontrolujú práve testovanú hodnotu, takže <C>password</C> sa odmietne, aj
          keď na ďalšom riadku nasleduje silnejšie heslo.
        </P>
        <P>
          Ak chcete hľadať hodnoty v dlhšom texte, napríklad v log súbore, odstráňte úvodné{" "}
          <C>^</C> a koncové <C>$</C> a výsledok spustite v{" "}
          <ToolLink id="regex-tester" locale="sk">testeri regexov</ToolLink> s príznakom global.
        </P>
      </Section>

      <Section title="Ako čítať vysvetlenie">
        <P>
          Vysvetlenie prechádza vzor zľava doprava a pre každú konštrukciu uvedie jeden riadok.
          Doslovné znaky, vrátane escapovaných ako <C>\.</C>, sa zobrazia s textom, ktorému
          zodpovedajú, a riadky vnútri skupiny sú pod ňou odsadené. Pre vzor e-mailu zobrazí:
        </P>
        <Pre label="Vysvetlenie vzoru">{`
^ - Start of string/line
[...] - Character class: matches any of a-zA-Z0-9._%+-
+ - One or more of the preceding
@ - Matches "@" literally
[...] - Character class: matches any of a-zA-Z0-9.-
+ - One or more of the preceding
\\. - Matches "." literally
[...] - Character class: matches any of a-zA-Z
{n,} - 2 or more occurrences
$ - End of string/line
`}</Pre>
        <P>
          Kvantifikátor ako <C>+</C> alebo <C>{"{n}"}</C> sa vzťahuje na riadok priamo nad ním.
          Nezachytávajúca skupina <C>(?:...)</C> je ako taká aj pomenovaná, napríklad vo vzore
          PSČ, kde je <C>(?:-\d{"{4}"})?</C> uvedená ako nezachytávajúca skupina obsahujúca
          doslovný spojovník a presne 4 číslice, za ktorou nasleduje „? - Nula alebo jeden
          predchádzajúci prvok (voliteľné)“.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom stave">
        <P>
          Vyhľadanie vzoru aj testovanie prebieha vo vašom prehliadači pomocou vstavaného enginu{" "}
          <C>RegExp</C>. Testovacie reťazce sa nikam neodosielajú ani neukladajú, takže môžete
          testovať na skutočných riadkoch logov alebo adresách priamo vo svojom zariadení.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Akýkoľvek vzor s príznakmi a zachytávajúcimi skupinami otestujete v{" "}
          <ToolLink id="regex-tester" locale="sk">testeri regexov</ToolLink>. URL slugy vytvoríte
          pomocou <ToolLink id="slug-generator" locale="sk">generátora slugov</ToolLink>, silné
          heslá pomocou{" "}
          <ToolLink id="password-generator" locale="sk">generátora hesiel</ToolLink> a s adresami,
          ktoré nájde vzor IPv4, môžete pracovať v{" "}
          <ToolLink id="ip-calculator" locale="sk">IP kalkulačke</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vygenerovať regex pre e-mailovú adresu?",
      answer:
        "Kliknite na tlačidlo E-mail alebo napíšte email address a stlačte Vygenerovať regex. Nástroj zobrazí vzor, vysvetlenie a tester, v ktorom ho pred skopírovaním môžete overiť na vlastnom texte.",
    },
    {
      question: "Prečo tester vo vete nič nenájde?",
      answer:
        "Vzory sú ukotvené pomocou ^ a $, takže každý riadok testovacieho textu musí byť presne jedna hodnota, napríklad pole formulára. Ak chcete nájsť hodnoty v dlhšom texte, odstráňte ^ a $ a použite tester regexov s príznakom global.",
    },
    {
      question: "Môžem ľubovoľný vzor opísať bežnou angličtinou?",
      answer:
        "Nie. Popis sa porovnáva s pevným zoznamom kľúčových slov ako email, phone, url, date, time, hex, zip a slug. Každé kľúčové slovo musí byť celé slovo, takže zip code nájde vzor PSČ, a nie IPv4. Popisy bez známeho kľúčového slova zobrazia chybu a namiesto toho môžete vybrať bežný vzor.",
    },
    {
      question: "Sú vygenerované vzory úplné validátory?",
      answer:
        "Nie. Kontrolujú tvar hodnoty. Vzor dátumu prijme 2024-02-31, vzor kreditnej karty nerobí Luhnovu kontrolu a vzor IPv6 zhoduje iba úplný tvar s 8 skupinami.",
    },
    {
      question: "Odosiela sa môj testovací text na server?",
      answer: "Nie. Porovnávanie prebieha vo vašom prehliadači a text sa nenahráva ani neukladá.",
    },
  ],
};
