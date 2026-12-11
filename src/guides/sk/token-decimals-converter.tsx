import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Prevodník desatinných miest tokenov: čitateľné sumy na surové jednotky",
  features: [
    "Prevod čitateľných súm tokenov na surové celočíselné jednotky",
    "Prevod surových jednotiek späť na čitateľnú sumu",
    "Ľubovoľná hodnota decimals od 0 do 77",
    "Presný prevod cez bigint pomocou parseUnits a formatUnits z viem, bez pohyblivej desatinnej čiarky",
    "Zrozumiteľné chyby pri neplatnom vstupe a pri väčšom počte desatinných miest, než má token",
    "Tlačidlá na kopírovanie pri oboch výsledkoch",
  ],
  body: (
    <>
      <Section title="Prevod súm tokenov na surové jednotky a späť">
        <P>
          Nastavte <strong>Desatinné miesta</strong> na hodnotu <C>decimals()</C> tokenu
          (predvolene 18) a potom použite jeden z dvoch smerov:
        </P>
        <List ordered>
          <Item>
            <strong>Čitateľné → surové</strong>: zadajte sumu do poľa{" "}
            <strong>Suma (čitateľná)</strong> a stlačte <strong>Previesť na surové</strong>.
            Výsledok sa zobrazí v poli <strong>Surová suma (typu Wei)</strong>.
          </Item>
          <Item>
            <strong>Surové → čitateľné</strong>: stlačte <strong>Previesť na čitateľné</strong>.
            Načíta pole <strong>Surová suma (typu Wei)</strong>, ktoré môžete aj priamo upraviť
            alebo doň vložiť hodnotu, napríklad výsledok <C>balanceOf</C>, a výsledok zapíše do
            poľa <strong>Čitateľná suma</strong>.
          </Item>
        </List>
        <P>
          Výsledky sa po zmene desatinných miest neaktualizujú samy; stlačte tlačidlo znova.{" "}
          <strong>Obnoviť</strong> vyprázdni sumy a desatinné miesta vráti na 18. Prevod používa{" "}
          <C>parseUnits</C> a <C>formatUnits</C> z viem nad hodnotami <C>bigint</C>, takže je
          presný pre čísla akejkoľvek dĺžky. Pri neplatnom vstupe sa pod tlačidlom namiesto
          výsledku zobrazí chybové hlásenie. Beží vo vašom prehliadači bez sieťovej požiadavky.
        </P>
      </Section>

      <Section title="Čo sú desatinné miesta tokenu">
        <P>
          Kontrakty ERC-20 ukladajú každý zostatok a každú sumu prevodu ako celé číslo bez
          znamienka. Voliteľná funkcia <C>decimals()</C> zo štandardu{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> hovorí peňaženkám a
          aplikáciám, kam pri zobrazení tohto celého čísla umiestniť desatinnú čiarku. Štandard ju
          označuje ako voliteľnú a určenú pre použiteľnosť; <C>balanceOf</C>, <C>transfer</C> a{" "}
          <C>approve</C> vždy prijímajú a vracajú surové celé číslo.
        </P>
        <Pre label="Vzorec">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Desatinné miesta bežných tokenov">
          <P>
            Toto sú desatinné miesta hlavných kontraktov na Ethereum mainnete spolu s prevodom,
            ktorý nástroj pre každý z nich vráti:
          </P>
          <Table
            head={["Token", "Desatinné miesta", "Čitateľná suma", "Surová suma"]}
            rows={tokenRows}
          />
          <P>
            Opačným smerom je surová hodnota <C>1234567</C> so 6 desatinnými miestami{" "}
            <C>1.234567</C> a surová hodnota <C>1</C> s 18 desatinnými miestami je{" "}
            <C>0.000000000000000001</C>. Premostené alebo znova nasadené verzie tokenu na iných
            chainoch môžu používať iný počet desatinných miest než originál, preto čítajte{" "}
            <C>decimals()</C> z presne toho kontraktu, s ktorým pracujete.
          </P>
        </SubSection>
      </Section>

      <Section title="Ako prevodník zvláda okrajové prípady">
        <List>
          <Item>
            <strong>Iba obyčajné nezáporné desatinné čísla.</strong> Použite číslice a najviac
            jednu bodku; neúplné tvary ako <C>1.</C> a <C>.5</C> sú v poriadku. Čokoľvek iné,
            napríklad <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> alebo <C>-0.5</C>, zobrazí chybu{" "}
            <C>Zadajte nezáporné desatinné číslo len z číslic a najviac jednej bodky, napríklad 1.5.</C>{" "}
            a výsledok nechá prázdny. Surové pole prijíma iba číslice, takže <C>1.5</C>, <C>-1</C>{" "}
            alebo <C>0x10</C> v ňom zobrazia{" "}
            <C>Zadajte surovú sumu ako nezáporné celé číslo len z číslic.</C>
          </Item>
          <Item>
            <strong>Nadbytočné desatinné miesta sú chyba, nikdy sa potichu neorežú.</strong>{" "}
            <C>1.2345678</C> so 6 desatinnými miestami namiesto výsledku zobrazí{" "}
            <C>Príliš veľa desatinných miest: tento token má 6 desatinných miest. Odstráňte nadbytočné číslice; prevodník nezaokrúhľuje.</C>{" "}
            a rovnako aj <C>1.9</C> pri 0 desatinných miestach. Funkcia <C>parseUnits</C> z viem by
            ten istý vstup zaokrúhlila na <C>1234568</C>; prevodník vás núti zvoliť číslice
            samostatne. Koncové nuly sa nepočítajú: <C>1.50000000</C> so 6 desatinnými miestami je{" "}
            <C>1500000</C>.
          </Item>
          <Item>
            <strong>Nuly sa orezávajú.</strong> Prevod na čitateľný tvar odstráni koncové nuly v
            desatinnej časti a úvodné nuly v surovej hodnote: surová hodnota <C>1000000</C> so 6
            desatinnými miestami je <C>1</C> a surová hodnota <C>000123</C> s 2 desatinnými
            miestami je <C>1.23</C>.
          </Item>
          <Item>
            <strong>Desatinné miesta sú celé čísla od 0 do 77.</strong> Čokoľvek iné vrátane
            zlomku ako <C>6.5</C> zobrazí <C>Neplatné desatinné miesta (0-77)</C>. Limit 77
            vyplýva z <C>uint256</C>: jeho maximum, 2^256 - 1, má 78 číslic (približne 1,16 ×
            10^77), takže pri 77 desatinných miestach by token mohol mať najviac približne 1,16
            celého tokenu.
          </Item>
        </List>
      </Section>

      <Section title="Časté chyby s desatinnými miestami">
        <List>
          <Item>
            <strong>Predpoklad 18.</strong> Poslanie <C>parseEther(&quot;100&quot;)</C> do prevodu
            USDC žiada 100 × 10^12 USDC. Vždy používajte vlastné desatinné miesta tokenu.
          </Item>
          <Item>
            <strong>Porovnávanie surových súm rôznych tokenov.</strong> Surová hodnota{" "}
            <C>1000000</C> je 1 USDC, ale iba 0,000000000001 WETH. Pred porovnaním alebo delením
            preveďte obe na čitateľné jednotky alebo ich prepočítajte na rovnaký počet desatinných
            miest.
          </Item>
          <Item>
            <strong>Pohyblivá desatinná čiarka.</strong> <C>amount * 10 ** decimals</C> nad typom{" "}
            <C>number</C> v JavaScripte stráca presnosť pri tokenoch s 18 desatinnými miestami.
            Uchovávajte sumy ako reťazce a <C>bigint</C>, ako to robí tento nástroj aj viem.
          </Item>
          <Item>
            <strong>Príliš skoré delenie v Solidity.</strong> Celočíselné delenie orezáva, takže
            pri prepočte sumy medzi rôznymi desatinnými miestami najprv násobte a až potom deľte.
          </Item>
        </List>
      </Section>

      <Section title="Prevod v kóde">
        <P>
          S knižnicou <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> načítajte
          desatinné miesta z kontraktu a odovzdajte ich funkciám <C>parseUnits</C> a{" "}
          <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>V Solidity prepočítavajte pomocou desatinných miest tokenu a najprv násobte:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Pre samotné ETH, s wei a gwei vedľa seba, použite{" "}
            <ToolLink id="eth-unit-converter" locale="sk">
              Prevodník jednotiek ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Ak chcete vložiť surovú sumu do calldata, napríklad pre{" "}
            <C>transfer(address,uint256)</C>, použite{" "}
            <ToolLink id="abi-encoder" locale="sk">
              ABI kodér
            </ToolLink>
            ; ak ju chcete z transakcie naopak vyčítať, použite{" "}
            <ToolLink id="transaction-decoder" locale="sk">
              dekodér transakcií
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Viac nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            všetkými nástrojmi pre vývojárov Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo sú desatinné miesta tokenov ERC-20?",
      answer:
        "Desatinné miesta hovoria peňaženkám, kam umiestniť desatinnú čiarku. Token ukladá sumy ako celé čísla a pri 6 desatinných miestach sa surová hodnota 1000000 zobrazí ako 1 token. Funkcia decimals() ovplyvňuje iba zobrazenie; výpočty v kontrakte vždy používajú surové celé číslo.",
    },
    {
      question: "Koľko desatinných miest majú USDC, WBTC a DAI?",
      answer:
        "Na Ethereum mainnete majú USDC a USDT 6 desatinných miest, WBTC 8 a DAI a WETH 18. Verzie na iných chainoch sa môžu líšiť, preto čítajte decimals() z kontraktu, ktorý používate.",
    },
    {
      question: "Ako previesť sumu tokenu na jej surovú hodnotu?",
      answer:
        "Vynásobte sumu číslom 10 umocneným na počet desatinných miest tokenu. 100 USDC so 6 desatinnými miestami je 100000000 a 1.5 DAI s 18 desatinnými miestami je 1500000000000000000. Prevodník vyššie to robí presne, bez chýb pohyblivej desatinnej čiarky.",
    },
    {
      question: "Čo sa stane, ak zadám viac desatinných miest, než má token?",
      answer:
        "Tento prevodník namiesto výsledku zobrazí chybu, takže 1.2345678 so 6 desatinnými miestami sa odmietne, a nie oreže na 1234567 alebo zaokrúhli. Funkcia parseUnits z viem ten istý vstup potichu zaokrúhli na 1234568, preto si číslice pred prevodom skontrolujte.",
    },
  ],
};
