import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 na Windows", "Chrome 120.0.0.0", "Windows 10/11", "Stolný počítač", "Blink 120.0.0.0"],
  ["Edge 120 na Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Stolný počítač", "Blink 120.0.0.0"],
  ["Opera 106 na Windows", "Opera 106.0.0.0", "Windows 10/11", "Stolný počítač", "Blink 120.0.0.0"],
  ["Safari 17 na Macu", "Safari 17.2", "macOS 10.15.7", "Stolný počítač", "WebKit 605.1"],
  ["Firefox 121 na Ubuntu", "Firefox 121.0", "Ubuntu", "Stolný počítač", "Gecko 121.0"],
  ["Safari na iPhone", "Safari 17.0", "iOS 17.0", "Mobil, Apple, iPhone", "WebKit 605.1"],
  ["Safari na iPade", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["Chrome na iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Mobil, Apple, iPhone", "WebKit 605.1"],
  ["Chrome na Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Mobil, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome na tablete s Androidom", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Stolný počítač", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Neznáme", "Neznáme", "Stolný počítač", "Neznáme"],
];

export const guide: ToolGuide = {
  heading: "Parser reťazcov User-Agent",
  features: [
    "Názov a verzia prehliadača: Chrome, Edge, Firefox, Safari, Opera a Internet Explorer",
    "Operačný systém a verzia: Windows, macOS, Android, iOS, distribúcie Linuxu a Chrome OS",
    "Typ zariadenia (stolný počítač, mobil, tablet, smart TV) s výrobcom a modelom, ak ich reťazec obsahuje",
    "Vykresľovací engine a verzia: Blink, WebKit, Gecko, Trident a Presto",
    "Analýza User-Agent vášho vlastného prehliadača jedným kliknutím",
    "Ukážkové reťazce na vyskúšanie",
  ],
  body: (
    <>
      <Section title="Analýza reťazca User-Agent">
        <P>
          Vložte reťazec do poľa <strong>Reťazec User-Agent</strong> a stlačte{" "}
          <strong>Analyzovať User-Agent</strong>, alebo stlačte{" "}
          <strong>Analyzovať môj User-Agent</strong>, čím sa vyplní a analyzuje reťazec, ktorý
          hlási váš vlastný prehliadač a ktorý je zobrazený v hornej časti nástroja. Tri tlačidlá
          pod <strong>Príklady User-Agent</strong> (Chrome na Windows, Safari na iPhone, Chrome na
          macOS) načítajú a analyzujú ukážkový reťazec. Výsledok má štyri polia:
        </P>
        <List>
          <Item>
            <strong>Prehliadač</strong>: názov a verzia.
          </Item>
          <Item>
            <strong>Operačný systém</strong>: názov a verzia.
          </Item>
          <Item>
            <strong>Zariadenie</strong>: typ, výrobca a model.
          </Item>
          <Item>
            <strong>Vykresľovací engine</strong>: názov a verzia.
          </Item>
        </List>
        <P>
          Polia, ktoré parser nedokáže nájsť, zobrazia pri názvoch <strong>Neznáme</strong> a pri
          verziách, výrobcoch a modeloch <strong>Nie je k dispozícii</strong>. Analýza prebieha vo
          vašom prehliadači pomocou sady kontrol reťazca; vložený text sa nikam neposiela.
        </P>
      </Section>

      <Section title="Čo obsahuje reťazec User-Agent">
        <P>
          Prehliadače posielajú reťazec v hlavičke požiadavky <C>User-Agent</C>, ktorú{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          definuje ako zoznam produktových tokenov s voliteľnými komentármi v zátvorkách. V praxi
          takmer každý prehliadač začína kvôli historickej kompatibilite reťazcom{" "}
          <C>Mozilla/5.0</C> a potom uvádza platformu a enginy, za ktoré chce byť považovaný:
        </P>
        <Pre label="Chrome 120 na Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome tu spomína WebKit, KHTML, Gecko aj Safari, ale skutočný prehliadač pomenúva iba{" "}
          <C>Chrome/120.0.0.0</C>. Preto parsery kontrolujú tokeny v pevnom poradí: reťazce Edge a
          Opera obsahujú aj token Chrome a reťazce Chrome token Safari, takže Edge a Opera sa
          kontrolujú pred Chrome a Chrome pred Safari.
        </P>
        <Table
          caption="Výsledky analýzy bežných reťazcov User-Agent"
          head={["Reťazec", "Prehliadač", "OS", "Zariadenie", "Engine"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Ako parser rozhoduje">
        <List>
          <Item>
            <strong>Prehliadač</strong>: kontroluje sa v poradí <C>Firefox/</C> alebo{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (aj <C>EdgA/</C> a <C>EdgiOS/</C>), <C>OPR/</C> alebo{" "}
            <C>Opera/</C>, <C>CriOS/</C> alebo <C>Chrome/</C>, <C>Safari/</C> (kde verzia pochádza
            z <C>Version/</C>) a potom <C>MSIE</C> alebo <C>Trident/</C>. Vyhráva prvá zhoda, takže
            Opera sa hlási ako Opera s verziou z <C>OPR/</C>, nie ako Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: verzia NT sa mapuje na vydanie. <C>Windows NT 10.0</C> sa
            zobrazí ako <C>10/11</C>, pretože Windows 11 stále posiela 10.0; 6.3 je 8.1, 6.2 je 8 a
            6.1 je 7.
          </Item>
          <Item>
            <strong>Mobilné zariadenia Apple</strong>: reťazec s <C>iPhone</C>, <C>iPad</C> alebo{" "}
            <C>iPod</C> je iOS a verzia sa vezme z <C>OS 17_2</C> ako 17.2. Tieto reťazce obsahujú
            aj <C>like Mac OS X</C>, preto sa kontrolujú pred macOS.
          </Item>
          <Item>
            <strong>Ostatné systémy</strong>: z <C>Mac OS X 10_15_7</C> sa stane macOS 10.15.7,
            verzia Androidu sa číta za <C>Android</C> a reťazce Linuxu, ktoré spomínajú Ubuntu,
            Fedoru alebo Debian, zobrazia danú distribúciu. <C>CrOS</C> je Chrome OS.
          </Item>
          <Item>
            <strong>Zariadenie</strong>: <C>iPad</C> je Tablet, <C>iPhone</C> a <C>iPod</C> sú
            Mobil, všetky s výrobcom Apple. <C>TV</C> je Smart TV. Reťazec s <C>Android</C> je
            Mobil, keď obsahuje <C>Mobile</C>, a Tablet, keď ho neobsahuje, čím prehliadače v
            Androide tieto dva typy rozlišujú. Ostatné reťazce s <C>Mobile</C> sú Mobil, s{" "}
            <C>Tablet</C> Tablet a všetko ostatné je Stolný počítač. Pri Androide je model text
            pred <C>Build/</C> a modely, ktoré začínajú <C>SM-</C> alebo obsahujú Pixel, Xiaomi či
            Redmi, dostanú ako výrobcu Samsung, Google alebo Xiaomi.
          </Item>
          <Item>
            <strong>Engine</strong>: každý prehliadač na iPhone, iPade a iPode je WebKit, pretože
            to Apple vyžaduje. Inde je <C>Gecko/</C> Gecko s verziou z <C>rv:</C>, token{" "}
            <C>Chrome/</C> znamená Blink (Chrome, Edge, Opera a ďalšie prehliadače založené na
            Chromiu) s verziou Chromia a akýkoľvek iný reťazec s <C>AppleWebKit/</C>, napríklad
            Safari na Macu, je WebKit. Trident a Presto pokrývajú starý Internet Explorer a Operu.
          </Item>
        </List>
      </Section>

      <Section title="Limity analýzy User-Agent">
        <P>
          Reťazec User-Agent si klient hlási sám, dá sa ľahko zmeniť a je plný tokenov kvôli
          kompatibilite, takže každý parser, ktorý pracuje iba s reťazcom, sa v niektorých
          prípadoch pomýli. Keď ich poznáte, ľahšie budete čítať výsledky tohto parsera:
        </P>
        <List>
          <Item>
            Safari na iPadOS predvolene posiela desktopový reťazec Macu, ktorý žiadny parser
            nedokáže odlíšiť od Macu, takže sa zobrazí ako macOS a Stolný počítač. Ako iPad sa
            hlásia iba reťazce, ktoré uvádzajú <C>iPad</C>.
          </Item>
          <Item>
            Tablety s Androidom sa rozpoznávajú podľa chýbajúceho tokenu <C>Mobile</C>, takže
            aplikácia alebo prehliadač v Androide, ktorý tento token na telefóne vynechá, sa hlási
            ako Tablet.
          </Item>
          <Item>
            Prehliadače založené na Chromiu okrem Edge a Opery sa hlásia ako Chrome: Samsung
            Internet sa zobrazí ako Chrome s verziou Chromia a Brave aj Vivaldi zámerne posielajú
            obyčajný reťazec Chrome.
          </Item>
          <Item>
            Boty a klienti príkazového riadku ako <C>curl/8.4.0</C> alebo Googlebot sa
            nerozpoznajú: každé pole je Neznáme a typ zariadenia sa vráti na Stolný počítač.
          </Item>
        </List>
        <P>
          Prehliadače založené na Chromiu navyše{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">reťazec redukujú</Ext>:
          vedľajšia verzia je vždy <C>0.0.0</C>, macOS je zmrazený na <C>10_15_7</C>, Windows na{" "}
          <C>NT 10.0</C> a Android na verzii 10 s modelom <C>K</C>. Redukovaný reťazec Androidu ako{" "}
          <C>Linux; Android 10; K</C> sa preto analyzuje ako Android 10 bez výrobcu a modelu, nech
          je telefón akýkoľvek. Pre presné údaje o platforme a modeli ponúka Chromium{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (hlavičky <C>Sec-CH-UA-*</C> a <C>navigator.userAgentData</C>); Firefox a Safari ich
          nepodporujú.
        </P>
        <P>
          Ak zisťujete podporu funkcií, testujte samotnú funkciu namiesto názvu prehliadača, ako{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            odporúča MDN
          </Ext>
          . Analýzu User-Agent si nechajte na analytiku, logy a ladenie.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete zistiť význam stavového kódu, ktorý server vrátil s odpoveďou, použite{" "}
          <ToolLink id="http-status" locale="sk">
            referenciu HTTP stavových kódov
          </ToolLink>
          . Na dekódovanie percentovo zakódovaných reťazcov z prístupových logov použite{" "}
          <ToolLink id="url-encoder" locale="sk">
            URL kodér a dekodér
          </ToolLink>{" "}
          a na vyskúšanie regulárneho výrazu na zozname reťazcov User-Agent použite{" "}
          <ToolLink id="regex-tester" locale="sk">
            tester regulárnych výrazov
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je reťazec User-Agent?",
      answer:
        "Je to hodnota HTTP hlavičky User-Agent, ktorú prehliadače a ďalší klienti posielajú s každou požiadavkou, aby identifikovali softvér, jeho verziu a platformu, na ktorej beží. Servery ju používajú na analytiku, logovanie a niekedy aj na poskytovanie odlišného obsahu.",
    },
    {
      question: "Ako zistím User-Agent svojho prehliadača?",
      answer:
        "Otvorte parser: reťazec vášho prehliadača je zobrazený v hornej časti nástroja a Analyzovať môj User-Agent ho rozloží na prehliadač, operačný systém, zariadenie a engine. V kóde vráti ten istý reťazec navigator.userAgent.",
    },
    {
      question: "Prečo môj počítač s Windows 11 zobrazuje Windows 10/11?",
      answer:
        "Prehliadače vo Windows 11 stále posielajú v reťazci User-Agent Windows NT 10.0, rovnako ako Windows 10, takže reťazec ich nedokáže rozlíšiť. Prehliadače založené na Chromiu sprístupňujú skutočnú verziu cez client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "Prečo Chrome zobrazuje Blink, keď jeho reťazec uvádza AppleWebKit?",
      answer:
        "Engine Chrome je Blink, fork WebKitu, ale jeho reťazec User-Agent kvôli kompatibilite stále obsahuje AppleWebKit/537.36. Parser považuje token Chrome/ za Blink, takže Chrome, Edge a Opera zobrazia Blink s verziou Chromia. Na iPhone alebo iPade musí každý prehliadač vrátane Chrome používať WebKit, takže tam sa zobrazí WebKit.",
    },
    {
      question: "Posiela sa vložený User-Agent na server?",
      answer:
        "Nie. Reťazec sa analyzuje vo vašom prehliadači a nikdy neopustí stránku.",
    },
  ],
};
