import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Kalkulačka ceny swapu a vplyvu na cenu pre Uniswap V2",
  features: [
    "Výstup swapu z rezerv poolu podľa vzorca konštantného súčinu Uniswap V2 (x * y = k)",
    "Spotová (stredná) cena token1 v jednotkách token0",
    "Poplatok a vplyv na cenu zobrazené ako samostatné hodnoty",
    "Dočasná strata pre pohyb ceny, ktorý obchod spôsobí",
    "Poplatkové úrovne 0.01%, 0.05%, 0.3% a 1%, všetky použité na vzorec V2",
  ],
  body: (
    <>
      <Section title="Vypočítajte swap z rezerv poolu">
        <P>
          Zadajte <strong>Rezerva Token0</strong> a <strong>Rezerva Token1</strong> poolu,{" "}
          <strong>Množstvo na vstupe (Token0)</strong>, ktoré chcete predať, vyberte{" "}
          <strong>Poplatok fondu</strong> (0.01%, 0.05%, 0.3% alebo 1.0%, na začiatku je vybraných
          0.3%) a stlačte <strong>Vypočítať cenu a výstup</strong>. Nástroj zobrazí:
        </P>
        <List>
          <Item>
            <strong>Cena (Token1 za Token0)</strong>: stredná (spotová) cena pred obchodom,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Množstvo na výstupe (Token1)</strong>: čo swap vráti po odpočítaní poplatku.
          </Item>
          <Item>
            <strong>Poplatok (Token0)</strong>: časť vstupu, ktorú si pool ponechá pre
            poskytovateľov likvidity, amountIn × fee.
          </Item>
          <Item>
            <strong>Vplyv na cenu (%)</strong>: o koľko je realizačná cena pod strednou cenou, bez
            poplatku.
          </Item>
          <Item>
            <strong>Dočasná strata (%)</strong>: strata, ktorú by poskytovateľ likvidity zaznamenal,
            keby cena zostala tam, kam ju tento obchod posunie.
          </Item>
        </List>
        <P>
          Swap ide vždy z token0 do token1; ak chcete modelovať opačný smer, vymeňte obe rezervy.
          Rezervy a množstvá sú obyčajné čísla v jednotkách, ktoré si zvolíte, zvyčajne v celých
          tokenoch, a nič sa nečíta z blockchainu. Výsledky sa pri úprave vstupov neaktualizujú,
          preto stlačte tlačidlo znova. Ak je rezerva alebo množstvo prázdne, nulové alebo
          záporné, výsledky zmiznú bez hlásenia. <strong>Obnoviť kalkulačku</strong> vymaže
          všetko. Výpočty bežia vo vašom prehliadači bez sieťovej požiadavky.
        </P>
      </Section>

      <Section title="Vzorec konštantného súčinu">
        <P>
          Pool <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> udržiava súčin
          svojich dvoch rezerv, <C>x * y = k</C>, počas swapu konštantný, potom ako zo vstupu
          strhne poplatok. Nástroj uplatňuje to isté pravidlo, a iba toto pravidlo:
        </P>
        <Pre label="Vzorce">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Kontrakty V2 počítajú výstup v celých číslach, s poplatkom 0.3% zapísaným ako 997/1000:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Pre pool
          nižšie dávajú oba spôsoby výstup 197,4316 tokenu.
        </P>
        <SubSection title="Riešený príklad">
          <P>
            Pri rezervách 10 000 token0 a 20 000 token1 dá swap 100 token0 s poplatkom 0.3% cenu{" "}
            <C>2.000000</C>, výstup <C>197.431607</C> token1, poplatok <C>0.300000</C> token0,
            vplyv na cenu <C>0.9872</C>% a dočasnú stratu <C>0.0049</C>%. Bez poplatku a
            sklzu by 100 token0 kúpilo 200 token1. Z chýbajúcich 2,57 pripadá 0,60 na poplatok
            (0,3 token0 pri strednej cene 2) a 1,97 na pohyb po krivke, čo je presne to, čo meria
            vplyv na cenu: 99,7 token0, ktoré sa dostanú do poolu, nakupuje za 1,980257 namiesto 2.
          </P>
          <P>
            Poplatková úroveň je najdôležitejšia pri hlbokých pooloch, kde je vplyv na cenu
            nepatrný. Swap 1 000 do poolu s rezervami 1 000 000 a 1 000 000:
          </P>
          <Table
            head={[
              "Poplatok fondu",
              "Množstvo na výstupe",
              "Poplatok (Token0)",
              "Vplyv na cenu (%)",
            ]}
            rows={feeRows}
          />
        </SubSection>
      </Section>

      <Section title="Ako čítať výsledky">
        <SubSection title="Poplatok a vplyv na cenu sú oddelené">
          <P>
            Poplatok sa účtuje zo vstupu a zobrazuje sa v poli <strong>Poplatok (Token0)</strong>.
            Vplyv na cenu ho nezahŕňa: porovnáva realizačnú cenu vstupu, ktorý sa dostal do poolu,
            amountOut ÷ amountInAfterFee, so strednou cenou. V hlbokom poole vyššie zostáva vplyv
            na cenu pri každej úrovni blízko 0,1%, zatiaľ čo poplatok rastie z 0,1 na 10 token0,
            takže nižší výstup pri vyšších úrovniach spôsobuje poplatok, nie väčší pohyb ceny. Ak
            chcete vidieť celkové náklady oproti strednej cene, pripočítajte percento poplatku k
            vplyvu na cenu; pri vyšších úrovniach sa do poolu dostane o niečo menšie množstvo,
            takže samotný vplyv mierne klesne.
          </P>
        </SubSection>
        <SubSection title="Dočasná strata z pohybu ceny spôsobeného obchodom">
          <P>
            Po swape drží pool reserve0 + amountIn (poplatok zostáva v poole) a reserve1 -
            amountOut. Nástroj vezme pomer r novej ceny k starej a použije štandardný vzorec{" "}
            <C>2 × √r / (1 + r) - 1</C>, zobrazený ako kladné percento. Je to strata oproti
            obyčajnému držaniu oboch tokenov, pred započítaním zarobených poplatkov, keby cena
            zostala na tejto úrovni. Malý obchod ju takmer nepohne (<C>0.0000</C>% v hlbokom poole
            vyššie), zatiaľ čo swap 1 000 do poolu s rezervami 1 000 a 1 000 vráti{" "}
            <C>499.248873</C> po poplatku <C>3.000000</C>, má vplyv na cenu <C>49.9249</C>% a
            posunie cenu natoľko, že dočasná strata dosiahne <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="Iba matematika V2, s poplatkovými úrovňami V3">
        <P>
          Kalkulačka implementuje matematiku konštantného súčinu Uniswap V2 a nič iné. Pool V2
          účtuje vždy 0.3%; 0.01%, 0.05% a 1% sú poplatkové úrovne{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, ponúknuté
          na porovnanie poplatkov, ale používajú sa na ten istý vzorec V2. Pooly V3 a V4
          koncentrujú likviditu v cenových rozsahoch a pooly V4 môžu spúšťať hooky, ktoré swap
          menia. Kým swap vo V3 zostane v aktuálnom rozsahu, pool sa správa ako pool V2 s väčšími
          „virtuálnymi“ rezervami, ale nástroj nevidí, kde sa táto likvidita nachádza, preto pri
          poole V3 alebo V4 berte výsledok ako hrubý odhad. Na presnú cenovú ponuku zavolajte
          kontrakt Quoter daného poolu alebo swap nasimulujte.
        </P>
      </Section>

      <Section title="Čítanie ceny V3 zo sqrtPriceX96 a tickov">
        <P>
          Kalkulačka stav poolu V3 nečíta, ale často ho potrebujete previesť na cenu, kým ho
          môžete použiť. Pool V3 ukladá <C>sqrtPriceX96</C>, druhú odmocninu ceny ako číslo s
          pevnou desatinnou čiarkou vo formáte Q64.96, a aktuálny <C>tick</C>. Obe hodnoty
          opisujú token1 za token0 v surových jednotkách, takže treba ešte zohľadniť desatinné
          miesta tokenov:
        </P>
        <Pre label="Vzorce">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Príklad: v poole USDC/WETH je token0 USDC (6 desatinných miest), pretože jeho adresa sa
          radí nižšie, a token1 je WETH (18 desatinných miest). Pri ukážkovej cene 2 000 USDC za
          WETH:
        </P>
        <Pre label="USDC/WETH pri ukážkovej cene">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Každý tick je krok ceny o 0,01%, a keďže USDC je token0, vyšší tick znamená nižšiu
          dolárovú cenu WETH. Ak chcete kalkulačku použiť s takýmto poolom, najprv prepočítajte
          množstvá na celé tokeny, napríklad pomocou{" "}
          <ToolLink id="token-decimals-converter" locale="sk">
            prevodníka desatinných miest tokenov
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Poradie tokenov.</strong> On-chain je token0 ten token s nižšou adresou, nie
            ten, ktorý rozhranie uvádza ako prvý. Každú rezervu zadajte do správneho poľa, inak
            vyjde cena obrátená.
          </Item>
          <Item>
            <strong>Zmiešané jednotky.</strong> <C>getReserves()</C> vracia surové celé čísla.
            Surové hodnoty môžete zadať, ale potom musí byť aj Množstvo na vstupe v surových
            jednotkách token0 a Cena aj Množstvo na výstupe vyjdú v surových jednotkách. Vplyv na
            cenu a dočasná strata sú pomery a vyjdú rovnako v oboch prípadoch.
          </Item>
          <Item>
            <strong>Použitie výsledku ako minimálneho výstupu.</strong> Nástroj používa čísla s
            pohyblivou desatinnou čiarkou z JavaScriptu. Na odhad to stačí, ale{" "}
            <C>amountOutMin</C> pre skutočný swap počítajte v celých číslach z aktuálneho
            on-chain stavu, s rezervou na sklz.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Počiatočnú cenu poolu, trhovú kapitalizáciu a FDV si naplánujte v{" "}
            <ToolLink id="token-launch-calculator" locale="sk">
              kalkulačke spustenia tokenu
            </ToolLink>
            .
          </Item>
          <Item>
            Koľko stojí samotná transakcia swapu, odhadnete pomocou{" "}
            <ToolLink id="gas-estimator" locale="sk">
              odhadu ceny gasu
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Ďalšie nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            všetkými nástrojmi pre Web3 vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako sa počíta výstup swapu v Uniswap V2?",
      answer:
        "Zo vstupu sa strhne poplatok a potom amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Pri rezervách 10 000 a 20 000 vráti swap 100 tokenov s poplatkom 0.3% približne 197,43 tokenu.",
    },
    {
      question: "Zahŕňa vplyv na cenu poplatok poolu?",
      answer:
        "Nie. Poplatok sa zobrazuje na samostatnom riadku ako množstvo token0 a vplyv na cenu porovnáva realizačnú cenu vstupu po poplatku, amountOut delené amountInAfterFee, so strednou cenou. Pri rezervách 10 000 a 20 000 má swap 100 tokenov s poplatkom 0.3% poplatok 0,3 token0 a vplyv na cenu 0,9872%.",
    },
    {
      question: "Podporuje kalkulačka pooly Uniswap V3?",
      answer:
        "Nie. Popri poplatku V2 0.3% ponúka poplatkové úrovne V3 0.01%, 0.05% a 1%, ale na zadané rezervy vždy používa vzorec konštantného súčinu V2. Nemodeluje koncentrovanú likviditu, ticky, sqrtPriceX96 ani hooky V4, takže výsledky pre pooly V3 a V4 sú hrubé odhady.",
    },
    {
      question: "Ako previesť sqrtPriceX96 na cenu?",
      answer:
        "Vydeľte sqrtPriceX96 číslom 2^96 a výsledok umocnite na druhú, čím dostanete token1 za token0 v surových jednotkách, potom vynásobte 10^(decimals0 - decimals1). V poole USDC/WETH sa zo surovej ceny 500000000 stane 0,0005 WETH za USDC, čo je 2 000 USDC za WETH.",
    },
  ],
};
