import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník číselných sústav: desiatková, dvojková, osmičková a šestnástková",
  features: [
    "Prevod medzi desiatkovou, dvojkovou, osmičkovou a šestnástkovou sústavou",
    "Živý prevod: upravte ktorékoľvek zo štyroch polí",
    "Presné výsledky pre celé čísla ľubovoľnej veľkosti",
    "Záporné čísla v každej sústave",
    "Neplatné číslice označí namiesto hádania",
    "Šestnástkový výstup veľkými písmenami",
    "Kopírovanie každej hodnoty jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Preveďte číslo medzi sústavami">
        <P>
          Nástroj má štyri prepojené polia: <strong>Desiatková (základ 10)</strong>,{" "}
          <strong>Dvojková (základ 2)</strong>, <strong>Osmičková (základ 8)</strong> a{" "}
          <strong>Hexadecimálna (základ 16)</strong>. Píšte do ktoréhokoľvek z nich a zvyšné tri
          sa počas písania aktualizujú; tlačidlo na prevod neexistuje. Každé pole má tlačidlo na
          kopírovanie a <strong>Obnoviť</strong> nastaví všetky štyri späť na <C>0</C>. Rovnako
          funguje aj vymazanie poľa.
        </P>
        <Table
          caption="Príklady prevodov"
          head={["Desiatková", "Dvojková", "Osmičková", "Šestnástková"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          Šestnástkový výstup je veľkými písmenami. Pole, do ktorého píšete, si ponechá váš text
          tak, ako ste ho napísali, takže <C>ff</C> zostane malými písmenami, kým desiatkové pole
          ukáže <C>255</C>. Každé pole prijíma aj svoju obvyklú predponu, veľkými aj malými
          písmenami: <C>0b</C> pre dvojkovú, <C>0o</C> pre osmičkovú a <C>0x</C> pre šestnástkovú
          sústavu. Dvojkové <C>0b1010</C> dá <C>10</C>, osmičkové <C>0o755</C> dá <C>493</C> a
          šestnástkové <C>0x1F</C> dá <C>31</C>.
        </P>
      </Section>

      <Section title="Ako fungujú pozičné sústavy">
        <P>
          V pozičnej sústave sa každá číslica násobí základom umocneným na jej pozíciu, počítanú
          od 0 sprava. Tá istá hodnota sa v každej sústave zapisuje inak:
        </P>
        <Pre label="1000 v každej sústave">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Jedna šestnástková číslica sú presne štyri bity a jedna osmičková tri, a preto sa bajty,
          adresy a farby zvyčajne zapisujú v šestnástkovej sústave a osmičková prežíva v unixových
          oprávneniach súborov, ako je <C>755</C>. Nástroj číta číslice jednu po druhej do
          JavaScriptového{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          a výsledok zapíše pomocou <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Veľké čísla zostanú presné">
        <P>
          Keďže hodnoty sú veľké celé čísla, nie čísla s pohyblivou desatinnou čiarkou, neexistuje
          horný limit ani zaokrúhľovanie, ani za hranicou{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            Desiatkové <C>9007199254740993</C> sa prevedie na šestnástkové{" "}
            <C>20000000000001</C>.
          </Item>
          <Item>
            Šestnástkové <C>ffffffffffffffff</C>, najväčšia 64-bitová hodnota bez znamienka, dá
            desiatkové <C>18446744073709551615</C>.
          </Item>
          <Item>
            Šesťdesiatštyri číslic <C>F</C>, najväčší <C>uint256</C>, dá desiatkové{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Vďaka tomu je nástroj bezpečný pre 64-bitové ID, hodnoty <C>uint256</C>, hashe a
          súkromné kľúče zapísané ako čísla. Pri sumách tokenov s desatinnými miestami sa o
          škálovanie jednotiek postará{" "}
          <ToolLink id="eth-unit-converter" locale="sk">
            prevodník jednotiek ETH
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Záporné čísla">
        <P>
          Každé pole prijíma jedno úvodné znamienko mínus a výsledok si znamienko zachová vo
          všetkých štyroch sústavách. Desiatkové <C>-255</C> ukáže dvojkové <C>-11111111</C>,
          osmičkové <C>-377</C> a šestnástkové <C>-FF</C>; dvojkové <C>-101</C> ukáže <C>-5</C>.
          Mínus sa píše pred predponu, napríklad <C>-0x1F</C>. Nástroj zobrazuje hodnoty so
          znamienkom, nie bitový vzor v dvojkovom doplnku.
        </P>
      </Section>

      <Section title="Neplatný vstup">
        <P>
          Každý znak musí byť číslicou sústavy daného poľa. Keď nie je, nástroj ho pod poľom
          pomenuje, vymaže zvyšné tri polia a ponechá váš text, aby ste ho mohli opraviť:
        </P>
        <Table
          caption="Hlásenia pri neplatnom vstupe"
          head={["Pole", "Napíšete", "Hlásenie"]}
          rows={[
            ["Desiatková", <C key="i">12abc</C>, <C key="m">„a“ nie je platná číslica v sústave so základom 10</C>],
            ["Desiatková", <C key="i">3.9</C>, <C key="m">„.“ nie je platná číslica v sústave so základom 10</C>],
            ["Desiatková", <C key="i">1e3</C>, <C key="m">„e“ nie je platná číslica v sústave so základom 10</C>],
            ["Dvojková", <C key="i">1012</C>, <C key="m">„2“ nie je platná číslica v sústave so základom 2</C>],
            ["Hexadecimálna", <C key="i">1G</C>, <C key="m">„G“ nie je platná číslica v sústave so základom 16</C>],
          ]}
        />
        <P>
          Zlomky a vedecký zápis nie sú podporované, takže <C>3.9</C> a <C>1e3</C> sa odmietnu,
          namiesto toho, aby sa prečítali ako <C>3</C> alebo <C>1</C>. Kým ste napísali iba
          znamienko mínus alebo predponu ako <C>0x</C>, nástroj bez chyby čaká na číslice.
        </P>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Každý prevod beží vo vašom prehliadači. Nástroj nič neposiela cez sieť a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Premeňte text na jeho bajty v hex alebo binárnom tvare pomocou nástrojov{" "}
            <ToolLink id="hex-text" locale="sk">
              hex na text
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="binary-text" locale="sk">
              binárny kód na text
            </ToolLink>
            .
          </Item>
          <Item>
            Osmičkové režimy súborov, napríklad <C>755</C>, vypočítate v{" "}
            <ToolLink id="chmod-calculator" locale="sk">
              kalkulačke chmod
            </ToolLink>
            .
          </Item>
          <Item>
            Hex farbu prevediete na RGB a HSL v{" "}
            <ToolLink id="color-converter" locale="sk">
              prevodníku farieb
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť desiatkové číslo na šestnástkové?",
      answer:
        "Napíšte číslo do poľa Desiatková (základ 10). Pole Hexadecimálna (základ 16) sa počas písania aktualizuje veľkými písmenami: z 255 sa stane FF a z 1000 sa stane 3E8.",
    },
    {
      question: "Môžem vložiť hex hodnotu s predponou 0x?",
      answer:
        "Áno. V šestnástkovom poli sa 0x1F prečíta ako 31. Dvojkové pole rovnako prijíma 0b a osmičkové 0o. Predpona zostane v poli, do ktorého ste písali, a ostatné polia ukážu prevedenú hodnotu.",
    },
    {
      question: "Zvládne veľmi veľké čísla?",
      answer:
        "Áno. Prevod používa BigInt, takže neexistuje limit veľkosti ani zaokrúhľovanie: hex ffffffffffffffff dá presne 18446744073709551615 a presne sa prevedú aj 256-bitové hodnoty.",
    },
    {
      question: "Podporuje prevodník záporné čísla alebo zlomky?",
      answer:
        "Záporné čísla sú podporované v každom poli: úvodné znamienko mínus dá vo všetkých sústavách výsledok so znamienkom, takže desiatkové -255 sa zmení na hex -FF a dvojkové -101 na -5. Dvojkový doplnok nevytvára. Zlomky nie sú podporované a 3.9 sa nahlási ako neplatná číslica.",
    },
  ],
};
