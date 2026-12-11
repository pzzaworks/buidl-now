import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Zostavovač dávkových transakcií pre Safe",
  features: [
    "Ľubovoľný počet transakcií, každá s adresou to, hodnotou vo wei a hexadecimálnymi calldata",
    "Výber siete pre chainId alebo ľubovoľné vlastné chain ID",
    "Dávkový súbor vo formáte Safe Transaction Builder s rovnakým meta.checksum, aký zapisuje aplikácia",
    "Stiahnutie ako súbor .json na pretiahnutie do Transaction Builder alebo skopírovanie JSON",
    "Kontrola každej adresy, hodnoty a calldata pred generovaním",
  ],
  body: (
    <>
      <Section title="Zostavenie dávky transakcií pre Safe">
        <P>
          Vyberte <strong>Sieť</strong> svojho Safe (alebo <strong>Iná (zadať chain ID)</strong>,
          ak chcete napísať <strong>Chain ID</strong>). Každá karta je jedna transakcia: vyplňte{" "}
          <strong>Adresa príjemcu (To)</strong>, <strong>Hodnota (vo Wei)</strong> a{" "}
          <strong>Dáta (hex)</strong> a pre ďalšiu stlačte <strong>+ Pridať transakciu</strong>{" "}
          (<strong>Odstrániť</strong> zmaže kartu, keď ich je viac ako jedna). Stlačením{" "}
          <strong>Vygenerovať dávku</strong> dostanete <strong>Výstup dávky JSON</strong>.
        </P>
        <P>
          Výstupom je dávkový súbor pre aplikáciu Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>.
          Transaction Builder importuje súbory, nie vložený text: stlačte{" "}
          <strong>Stiahnuť súbor JSON</strong> a uložte ho ako <C>safe-batch-1.json</C> (číslo
          je chain ID), otvorte Transaction Builder vo svojom Safe a súbor naň pretiahnite myšou
          alebo kliknite na jeho oblasť nahrávania a súbor vyberte. Safe potom navrhne všetky
          transakcie ako jednu multisig transakciu, ktorú vlastníci podpíšu iba raz. Ak
          ktorékoľvek volanie v dávke zlyhá (revert), zlyhá celá dávka.
        </P>
        <P>
          Nástroj beží vo vašom prehliadači a neposiela žiadne sieťové požiadavky. Nepripája sa k
          vášmu Safe ani k peňaženke a nekontroluje, či calldata robia to, čo zamýšľate.
        </P>
      </Section>

      <Section title="Riešený príklad: odoslanie ETH a USDC v jednej dávke">
        <P>
          Sieť Ethereum (chain ID 1). Transakcia 1 posiela 0,01 ETH (
          <C>10000000000000000</C> wei) s prázdnymi dátami. Transakcia 2 volá USDC na mainnete s
          hodnotou <C>0</C> a calldata pre{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, čo je 1 USDC,
          pretože USDC má 6 desatinných miest. Obaja príjemcovia sú verejné testovacie účty
          Hardhat/Anvil.
        </P>
        <Pre label="Výstup dávky JSON">{exampleJson}</Pre>
        <P>
          Calldata tvorí selektor <C>0xa9059cbb</C>, za ktorým nasleduje príjemca a suma, každý
          doplnený na 32 bajtov. <C>createdAt</C> je okamih, keď ste stlačili{" "}
          <strong>Vygenerovať dávku</strong>, v milisekundách, takže kontrolný súčet sa mení pri
          každom generovaní.
        </P>
      </Section>

      <Section title="Formát dávkového súboru">
        <Table
          head={["Pole", "Čo nástroj zapíše", "Poznámky"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Verzia formátu dávkového súboru"],
            [<C key="f">chainId</C>, "Vybraná sieť ako reťazec", "Desiatkové chain ID"],
            [<C key="f">createdAt</C>, "Aktuálny čas v ms", "Informatívne"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "Verzia Transaction Builder, ktorej formát sa dodržiava"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "Nástroj nepozná váš Safe ani vlastníka"],
            [<C key="f">meta.checksum</C>, "keccak256 dávky", "Pozrite nižšie"],
            [<C key="f">transactions[].to</C>, "Vaša adresa tak, ako ste ju napísali", "S kontrolným súčtom alebo celá malými písmenami"],
            [<C key="f">transactions[].value</C>, "Vaša hodnota ako reťazec", "Wei ako celé číslo"],
            [<C key="f">transactions[].data</C>, "Vaše calldata", <><C>0x</C> pri obyčajnom prevode</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "Nástroj nepracuje s ABI"],
          ]}
        />
        <P>
          Pole <C>operation</C> neexistuje: formát ho nemá a Transaction Builder navrhne každú
          položku ako bežné volanie.
        </P>
        <SubSection title="Kontrolný súčet">
          <P>
            Pri importe Transaction Builder znova vypočíta <C>meta.checksum</C> a ak chýba alebo
            sa nezhoduje, upozorní, že dávka obsahuje zmenené vlastnosti. Nástroj ho počíta
            presne ako <C>checksum.ts</C> v aplikácii: dávka bez <C>meta.checksum</C> a s{" "}
            <C>meta.name</C> nastaveným na <C>null</C> sa serializuje so zoradenými kľúčmi a
            kontrolný súčet je hash keccak256 tohto reťazca. Testy overujú implementáciu oproti
            fixture kontrolného súčtu z vlastných testov aplikácie. Keďže <C>meta.name</C> je
            vynechané, môžete dávku v súbore premenovať bez upozornenia; zmena akejkoľvek inej
            hodnoty ho vyvolá.
          </P>
        </SubSection>
        <SubSection title="Výber správnej siete">
          <P>
            Transaction Builder porovná <C>chainId</C> so sieťou otvoreného Safe a ak sa líšia,
            upozorní, že dávka pochádza z inej siete. Zoznam pokrýva siete ako <C>10</C> (OP
            Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base), <C>42161</C> (Arbitrum One) a{" "}
            <C>11155111</C> (Sepolia); akékoľvek iné chain ID môžete zadať ako kladné celé číslo.
          </P>
        </SubSection>
      </Section>

      <Section title="Validácia a časté chyby">
        <Table
          head={["Správa", "Príčina"]}
          rows={[
            ["Všetky transakcie musia mať adresu 'to'", "Karta má prázdnu adresu príjemcu (To)."],
            [<C key="m">Neplatná adresa: 0x1234</C>, "Nie je to 0x a 40 hexadecimálnych znakov alebo ide o adresu so zmiešanými veľkými a malými písmenami s nesprávnym kontrolným súčtom."],
            [<C key="m">Neplatná hodnota: 0.5</C>, "Hodnota nie je celý počet wei (rovnako 1e18, -1 alebo 1,000)."],
            [<C key="m">Data musia byť 0x a za tým párny počet hex číslic: 0xzz</C>, "Calldata nie sú hex, chýba im 0x alebo majú nepárnu dĺžku."],
            [<C key="m">Neplatné chain ID: 0. Zadajte kladné celé číslo, napr. 11155111</C>, "Vlastné chain ID je prázdne, nulové alebo nie je celé číslo."],
          ]}
        />
        <List>
          <Item>
            <strong>Hodnota v ETH namiesto wei.</strong> Hodnota je vo wei.{" "}
            <ToolLink id="eth-unit-converter" locale="sk">
              Prevodník jednotiek ETH
            </ToolLink>{" "}
            prevedie 0,01 ETH na <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Sumy tokenov bez desatinných miest.</strong> Sumy tokenov patria do calldata
            v najmenšej jednotke tokenu: 1 USDC je <C>1000000</C>, 1 DAI je{" "}
            <C>1000000000000000000</C>. Prevod urobí{" "}
            <ToolLink id="token-decimals-converter" locale="sk">
              prevodník desatinných miest tokenov
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Calldata, ktoré sú platný hex, ale nesprávne.</strong> Nástroj kontroluje
            formu, nie význam. Zostavte calldata zo{" "}
            <ToolLink id="function-selector" locale="sk">
              selektora funkcie
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="abi-encoder" locale="sk">
              ABI-zakódovaných
            </ToolLink>{" "}
            argumentov a skontrolujte ich pomocou{" "}
            <ToolLink id="method-id-finder" locale="sk">
              vyhľadávača method ID
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Odoslanie ETH na kontrakt tokenu.</strong> Prevod tokenu má hodnotu <C>0</C>;
            hodnota v ETH patrí iba k transakciám, ktoré majú ETH prijať.
          </Item>
        </List>
      </Section>

      <Section title="Zostavenie tej istej dávky v kóde">
        <P>viem zostaví calldata, ktoré nástroj očakáva v poli data:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Vnútri Safe App navrhne <C>sdk.txs.send({"{ txs }"})</C> zo Safe Apps SDK takéto pole
          ako jednu dávku; presne to volá Transaction Builder po importe. Pre governance
          procesy s oneskorením pozrite{" "}
          <ToolLink id="timelock-transaction-builder" locale="sk">
            zostavovač timelock transakcií
          </ToolLink>
          . Ďalšie nástroje nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            nástrojmi pre Web3 vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako importovať dávku do Safe Transaction Builder?",
      answer:
        "Vyberte sieť svojho Safe, vygenerujte dávku a stlačte Stiahnuť súbor JSON. Otvorte aplikáciu Transaction Builder vo svojom Safe a súbor naň pretiahnite myšou alebo kliknite na oblasť nahrávania a súbor vyberte. Skontrolujte zobrazené transakcie, potom vytvorte dávku a nechajte ju podpísať vlastníkmi.",
    },
    {
      question: "Prečo Transaction Builder upozorňuje na zmenené vlastnosti alebo inú sieť?",
      answer:
        "Upozornenie na zmenené vlastnosti znamená, že meta.checksum sa nezhoduje so súborom, čo sa stane, keď bol súbor po vygenerovaní upravený (výnimkou je premenovanie meta.name). Upozornenie na sieť sa zobrazí, keď sa chainId líši od siete Safe; vygenerujte dávku znova so správnou sieťou.",
    },
    {
      question: "Je hodnota v ETH alebo vo wei?",
      answer:
        "Vo wei, ako celé číslo zapísané ako desiatkový reťazec. 0,01 ETH je 10000000000000000. Sumy tokenov sa tu nenastavujú: sú súčasťou calldata v najmenšej jednotke tokenu.",
    },
    {
      question: "Dá sa v Transaction Builder urobiť DelegateCall?",
      answer:
        "Nie. Jeho formát dávkového súboru nemá pole operation a každá položka sa navrhne ako bežné volanie, preto tento nástroj nemá možnosť DelegateCall. Delegatecall spúšťa kód s vlastným úložiskom Safe a môže zmeniť jeho vlastníkov; používajte ho iba s auditovanými kontraktmi a s postupom, ktorý je na to určený.",
    },
    {
      question: "Čo sa stane, ak jedna transakcia v dávke Safe zlyhá?",
      answer:
        "Dávka sa vykoná cez MultiSend od Safe, ktorý pri zlyhaní ktorejkoľvek transakcie vráti (revert) všetky. Nič z dávky sa neprejaví, hoci vykonávateľ aj tak zaplatí gas.",
    },
  ],
};
