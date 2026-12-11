import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

// The A-Z, a-z and 0-9 rows of the ASCII table, laid out side by side.
const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Binárny dekodér: prevod binárneho kódu na text a textu na binárny kód",
  features: [
    "Dekódovanie binárneho kódu (8-bitové skupiny) na text",
    "Kódovanie textu na 8-bitový binárny kód oddelený medzerami",
    "Podpora UTF-8 pre písmená s diakritikou, znaky CJK a emoji",
    "Medzery a zalomenia riadkov sú pri dekódovaní voliteľné",
    "Zrozumiteľné chyby pri neplatných čísliciach, neúplných bajtoch a neplatnom UTF-8",
  ],
  body: (
    <>
      <Section title="Dekódujte binárny kód alebo zakódujte text">
        <P>
          Zvoľte režim, vložte vstup a stlačte tlačidlo. <strong>Dekódovať</strong> premení
          reťazec núl a jednotiek na text: z <C>01001000 01101001</C> sa stane <C>Hi</C>.{" "}
          <strong>Zakódovať</strong> ide opačným smerom a každý bajt vášho textu zapíše ako 8
          binárnych číslic oddelených jednou medzerou.
        </P>
        <P>
          Pri dekódovaní sa medzery, tabulátory a zalomenia riadkov ignorujú, takže{" "}
          <C>0100100001101001</C> aj výpis bitov rozdelený na viac riadkov sa dekódujú rovnako.
          Text sa spracúva ako UTF-8, takže písmená s diakritikou, čínske, japonské či kórejské
          znaky a emoji sa prevádzajú oboma smermi, nielen čisté ASCII. Prevod prebieha vo vašom
          prehliadači; nástroj váš vstup nikam neodosiela ani neukladá.
        </P>
      </Section>

      <Section title="Ako funguje prevod binárneho kódu na text">
        <P>
          Počítače ukladajú text ako bajty a bajt má 8 bitov. Dekódovanie má tri kroky: rozdeliť
          bity do skupín po 8, každú skupinu prečítať ako číslo od 0 do 255 a potom túto
          postupnosť bajtov dekódovať ako text UTF-8. V čistom ASCII je každý znak presne jeden
          bajt:
        </P>
        <Table
          caption="Dekódovanie 01001000 01101001"
          head={["Binárne", "Desiatkovo", "Hex", "Znak"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Znaky mimo ASCII potrebujú v UTF-8 dva až štyri bajty. Prvé bity každého bajtu určujú,
          kam patrí: <C>0xxxxxxx</C> je jednobajtový znak, <C>110xxxxx</C>, <C>1110xxxx</C> a{" "}
          <C>11110xxx</C> začínajú dvoj-, troj- alebo štvorbajtový znak a <C>10xxxxxx</C> označuje
          pokračovací bajt. Preto môže kodér vypísať viac skupín, než má váš text znakov:
        </P>
        <Table
          caption="Bajty UTF-8 niekoľkých znakov"
          head={["Znak", "Kódový bod", "Bajty", "Binárne"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (turecké i bez bodky)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          Rozloženie bajtov definuje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, sekcia 3</Ext>.
          Kódovanie je jednoducho opačný postup: najprv bajty UTF-8, potom sa každý bajt doplní na
          8 binárnych číslic.
        </P>
      </Section>

      <Section title="Chyby, ktoré môžete vidieť">
        <P>
          Keď vstup nemôže byť textom, dekodér sa namiesto hádania zastaví s hlásením:
        </P>
        <List>
          <Item>
            <strong>Neplatný binárny reťazec. Povolené sú iba 0 a 1.</strong> Vo vstupe je niečo
            iné ako 0, 1 alebo biele znaky, napríklad <C>2</C>, písmeno <C>O</C> napísané namiesto
            nuly alebo čiarka medzi bajtmi. Prázdny vstup dá rovnaké hlásenie.
          </Item>
          <Item>
            <strong>Dĺžka binárneho reťazca musí byť násobkom 8.</strong> Počet bitov sa nedá
            rozdeliť na celé bajty. Obvyklou príčinou je vynechaná úvodná nula:{" "}
            <C>1001000 01101001</C> má iba 15 bitov, pretože <C>H</C> stratilo svoju prvú{" "}
            <C>0</C>. Doplňte každú skupinu späť na 8 číslic.
          </Item>
          <Item>
            <strong>Tieto bajty nie sú platný text UTF-8.</strong> Bity tvoria celé bajty, ale
            nedajú sa dekódovať ako UTF-8, napríklad osamotený <C>11101001</C> (úvodný bajt
            trojbajtového znaku, za ktorým nič nenasleduje), zatúlaný pokračovací bajt ako{" "}
            <C>10000000</C> alebo useknuté emoji. Skontrolujte, či niektorý bajt nechýba alebo nie je navyše.
          </Item>
        </List>
      </Section>

      <Section title="Binárna tabuľka ASCII (A-Z, a-z, 0-9)">
        <P>
          Veľké písmená začínajú na <C>010</C>, malé písmená na <C>011</C> a číslice na{" "}
          <C>0011</C>, za ktorým nasleduje číslica v štyroch bitoch. Veľké a malé písmeno sa líšia
          jediným bitom (hodnota 32).
        </P>
        <Table
          caption="Binárne kódy A-Z, a-z a 0-9"
          head={["Znak", "Binárne", "Znak", "Binárne", "Číslica", "Binárne"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Súvisiace kódovania">
        <P>
          Tie isté bajty sa dajú zapísať aj v iných notáciách. Pre dve hex číslice na bajt
          použite{" "}
          <ToolLink id="hex-text" locale="sk">
            prevodník hex na text
          </ToolLink>
          , pre kompaktný prenos bezpečný pre text{" "}
          <ToolLink id="base64-text" locale="sk">
            kodér a dekodér Base64
          </ToolLink>
          . Keď bity predstavujú číslo, nie text,{" "}
          <ToolLink id="number-base" locale="sk">
            preveďte binárne čísla na desiatkové alebo hex
          </ToolLink>{" "}
          v prevodníku číselných sústav. Ak chcete namiesto bitov bodky a čiarky, vyskúšajte{" "}
          <ToolLink id="morse-code" locale="sk">
            prekladač Morseovej abecedy
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť binárny kód na text?",
      answer:
        "Zvoľte Dekódovať, vložte bity a stlačte Dekódovať. Nástroj odstráni biele znaky, rozdelí bity na 8-bitové bajty a dekóduje ich ako UTF-8, takže z 01001000 01101001 sa stane Hi.",
    },
    {
      question: "Čo znamená 01001000 01101001?",
      answer:
        "Je to slovo Hi. 01001000 je 72, kód ASCII písmena H, a 01101001 je 105, kód písmena i.",
    },
    {
      question: "Prečo musí mať binárny kód násobok 8 bitov?",
      answer:
        "Text sa ukladá ako bajty a každý bajt má 8 bitov, takže dekodér potrebuje celé bajty. Ak počet nesedí, niektorá skupina zvyčajne stratila úvodnú nulu: doplňte ju späť na 8 číslic.",
    },
    {
      question: "Ako previesť text na binárny kód?",
      answer:
        "Zvoľte Zakódovať, napíšte alebo vložte text a stlačte Zakódovať. Každý bajt UTF-8 sa zapíše ako 8 binárnych číslic oddelených medzerou, takže z A sa stane 01000001.",
    },
    {
      question: "Funguje prevod binárneho kódu na text so znakmi UTF-8?",
      answer:
        "Áno. Kódovanie používa UTF-8, takže z é sa stane 11000011 10101001 a z 中 tri bajty, a dekódovanie číta UTF-8 späť. Bajty, ktoré nie sú platné UTF-8, namiesto skomoleného textu vyvolajú chybu.",
    },
  ],
};
