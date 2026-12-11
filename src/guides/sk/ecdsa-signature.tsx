import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (párne) / 1 (nepárne)", "personal_sign, EIP-712 a to, čo očakáva ecrecover v Solidity"],
  ["00 / 01", "0 / 1", "0 (párne) / 1 (nepárne)", "Surová parita Y, ako v typovaných transakciách (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "Legacy transakcia EIP-155 na chaine 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Parser ECDSA podpisov: rozdelenie na r, s a v",
  features: [
    "Rozdelí 65-bajtový podpis Ethereum na r, s a v",
    "Zobrazí paritu Y pre v s hodnotou 27/28 a 0/1 a chain ID pre hodnoty v podľa EIP-155 od 35 vyššie",
    "Akúkoľvek inú hodnotu v označí za neplatnú namiesto hádania chain ID",
    "Dekóduje 64-bajtové kompaktné podpisy EIP-2098 na r, s, v a paritu Y",
    "Upozorní na podpisy s vysokým s (EIP-2) a zobrazí ekvivalentný podpis s nízkym s",
    "Voliteľná predpona 0x, okolité biele znaky sa ignorujú",
    "Analyzuje počas písania, bez sieťovej požiadavky",
  ],
  body: (
    <>
      <Section title="Rozdelenie podpisu na r, s a v">
        <P>
          Vložte podpis do poľa <strong>Podpis (hex reťazec)</strong>. Nástroj ho analyzuje počas
          písania (tlačidlo <strong>Analyzovať</strong> spustí ten istý krok znova) a zobrazí štyri
          polia: <strong>Komponent: r</strong>, <strong>Komponent: s</strong> a{" "}
          <strong>Komponent: v</strong>, každé ako hex, a <strong>Y parita</strong>.{" "}
          <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <P>
          Tu je <C>Hello World!</C> podpísané cez <C>personal_sign</C> demo súkromným kľúčom{" "}
          <C>{demoKey}</C> (adresa <C>{demoAddress}</C>). Kľúče ako tento sú triviálne
          uhádnuteľné demo kľúče: podpisovať nimi môže ktokoľvek, preto na ich adresy nikdy
          neposielajte prostriedky.
        </P>
        <Pre label="Vstup">{signature}</Pre>
        <Pre label="Výstup">{`
Component: r  ${r}
Component: s  ${s}
Component: v  0x1c (28)
Y Parity      1 (odd)
`}</Pre>
        <P>
          Predpona <C>0x</C> je voliteľná a okolité medzery a zalomenia riadkov sa ignorujú.
          Veľké <C>0X</C> alebo akýkoľvek nehexadecimálny znak vyvolá <C>Neplatný hex reťazec</C>;
          akákoľvek iná dĺžka než 128 alebo 130 hex znakov vyvolá{" "}
          <C>Podpis musí mať 64 alebo 65 bajtov (128 alebo 130 hex znakov)</C>. Nástroj overí, či
          sú r a s medzi 1 a n - 1, a označí vysoké s, ale nekontroluje, či podpis patrí k nejakej
          správe.
        </P>
      </Section>

      <Section title="Čo sú r, s a v">
        <P>
          Ethereum podpisuje pomocou ECDSA na krivke{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Podpisovateľ zvolí
          jednorazové číslo k, vypočíta bod k·G a jeho súradnicu x (mod n) vezme ako{" "}
          <strong>r</strong>. <strong>s</strong> viaže r na hash správy a súkromný kľúč. Každá
          hodnota má 32 bajtov. Samotné r a s by mohli pochádzať z dvoch rôznych verejných kľúčov;{" "}
          <strong>v</strong> určuje, z ktorého, tým, že zaznamená, či je súradnica y bodu k·G
          párna alebo nepárna (parita Y). Práve vďaka tomu dokáže <C>ecrecover</C> vrátiť adresu z
          hashu a podpisu.
        </P>
        <P>65-bajtová forma je r, potom s a potom jeden bajt v. Bajt v sa používa v troch štýloch:</P>
        <Table head={["Bajt v", "Desiatkovo", "Zobrazená Y parita", "Kde sa s ním stretnete"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> pre legacy transakcie
          stanovuje <C>v = chainId × 2 + 35 + yParity</C>, takže chain ID nesie iba v od 35
          vyššie: <C>chainId = (v - 35) &gt;&gt; 1</C> a parita Y je najnižší bit{" "}
          <C>v - 35</C>. Jeden bajt dokáže uchovať chain ID najviac do 110 (v = 255), takže
          hodnoty EIP-155 pre väčšinu sietí sa v 65-bajtovom podpise nikdy neobjavia. Akékoľvek
          iné v (2 až 26 a 29 až 34) nie je platná hodnota obnovy. Nástroj zobrazí Y paritu ako{" "}
          <C>Neznáma (neplatné v)</C> a pre v = 29 upozorní:{" "}
          <C>
            v = 29 nie je platná hodnota obnovy. Očakáva sa 27 alebo 28, 0 alebo 1, alebo hodnota
            EIP-155 od 35 vyššie (chainId × 2 + 35 + parita Y).
          </C>{" "}
          Takéto v v podpise správy zvyčajne znamená poškodený alebo nesprávne zostavený podpis.
        </P>
      </Section>

      <Section title="64-bajtové kompaktné podpisy (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> vynecháva bajt v tým,
          že paritu Y uloží do najvyššieho bitu s, ktorý je v kanonickom podpise (s nízkym s) vždy
          0. Druhých 32 bajtov sa potom nazýva <C>yParityAndS</C>. Nezamieňajte si to s v s
          hodnotou 0 alebo 1: to je 65-bajtový podpis so surovou paritou Y, nie kompaktný. Kompaktná
          forma ukážkového podpisu je r, za ktorým nasleduje:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          Nástroj dekóduje 64-bajtový vstup ako EIP-2098. Najvyšší bit druhého slova je parita Y a
          jeho vynulovaním vznikne s: tu sa prvá hex číslica <C>d</C> zmení na <C>5</C>, takže{" "}
          <strong>Komponent: s</strong> zobrazí <C>{s}</C>, <strong>Komponent: v</strong> zobrazí{" "}
          <C>0x1c (28)</C> (27 + parita Y, keďže kompaktný podpis v neukladá) a{" "}
          <strong>Y parita</strong> zobrazí <C>1 (nepárne)</C>: rovnaké hodnoty ako 65-bajtový podpis.
          Poznámka nad poľami zopakuje surové slovo <C>yParityAndS</C>.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="Nízke s a malleabilita">
        <P>
          Ku každému platnému podpisu (r, s) existuje druhý, (r, n − s) s opačnou paritou, ktorý
          obnoví tú istú adresu. Od{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext> musia transakcie používať
          nízku hodnotu, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, a knižnice
          ako <C>ECDSA</C> od OpenZeppelin vysoké s odmietajú. Obyčajný <C>ecrecover</C> nie.
        </P>
        <P>
          Nástroj vysoké s označí. Prevrátené dvojča ukážkového podpisu, <C>{highS}</C>, zobrazí s
          ako <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v ako{" "}
          <C>0x1b (27)</C> a Y paritu ako <C>0 (párne)</C> s upozornením{" "}
          <C>
            Vysoké s: s je väčšie ako n/2. EIP-2 túto formu v transakciách odmieta a odmietajú ju
            aj knižnice ako ECDSA od OpenZeppelin. Dvojča s nízkym s (n - s s opačnou paritou Y)
            obnoví toho istého podpisovateľa.
          </C>{" "}
          Pod poľami <strong>Normalizovaný podpis s nízkym s</strong> zobrazí dvojča v rovnakom
          formáte ako vstup, čo je tu opäť pôvodný podpis. Bajt v sa prevráti v rámci svojho štýlu:
          27 a 28 sa vymenia, 0 a 1 sa vymenia a v podľa EIP-155 sa posunie o jedna. Pri neplatnom
          v je parita neznáma, takže sa zobrazí iba upozornenie.
        </P>
      </Section>

      <Section title="Časté chyby a súvisiace nástroje">
        <List>
          <Item>
            <strong>Odovzdanie 0/1 do ecrecover.</strong> <C>ecrecover</C> v Solidity očakáva 27
            alebo 28; k surovej parite Y najprv pripočítajte 27.
          </Item>
          <Item>
            <strong>Nesprávne poradie bajtov.</strong> 65-bajtové rozloženie v Ethereu je r, s, v.
            Niektoré API vracajú tieto tri hodnoty ako samostatné polia a podpisy správ v štýle
            Bitcoinu dávajú bajt obnovy na začiatok; pred vložením zostavte bajty v poradí r, s, v.
          </Item>
          <Item>
            <strong>Rozdelenie na nesprávnom mieste.</strong> r tvoria hex znaky 1 až 64 za{" "}
            <C>0x</C>, s znaky 65 až 128 a v znaky 129 až 130. Bajt navyše kdekoľvek posunie všetky
            polia, a preto nástroj iné dĺžky odmieta.
          </Item>
          <Item>
            <strong>Očakávanie, že parser overí podpis.</strong> Analýza iba rozdelí bajty. Ak
            chcete overiť, kto správu podpísal, použite{" "}
            <ToolLink id="signature-verifier" locale="sk">
              overovač podpisov
            </ToolLink>
            ; na výpočet digestu EIP-712 použite{" "}
            <ToolLink id="eip712-hasher" locale="sk">
              kalkulačku hashu EIP-712
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Nástroj beží vo vašom prehliadači a nerobí žiadne sieťové požiadavky. Podpis je verejný
          údaj, ktorý neprezrádza súkromný kľúč, takže jeho analýza tu je bezpečná.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako rozdeliť podpis Ethereum na r, s a v?",
      answer:
        "Vezmite 65-bajtový hex podpis: r je prvých 32 bajtov, s ďalších 32 bajtov a v posledný bajt. Vložte ho do nástroja a ten zobrazí tri časti a paritu Y. Vo viem robí to isté parseSignature.",
    },
    {
      question: "Aký je rozdiel medzi v = 27/28 a v = 0/1?",
      answer:
        "Obe kódujú ten istý bit parity Y. 27 a 28 sú konvencia pre personal_sign, EIP-712 a ecrecover v Solidity; 0 a 1 sú surová parita používaná v typovaných transakciách. Na prevod pripočítajte alebo odpočítajte 27.",
    },
    {
      question: "Čo je kompaktný podpis EIP-2098?",
      answer:
        "64-bajtový podpis, ktorý ukladá paritu Y do najvyššieho bitu s namiesto samostatného bajtu v. Nástroj ho dekóduje: najvyšší bit dáva paritu Y, jeho vynulovanie dáva s a v sa zobrazí ako 27 plus parita. v s hodnotou 0 alebo 1 v 65-bajtovom podpise je surová parita Y, nie EIP-2098.",
    },
    {
      question: "Kontroluje tento nástroj vysoké s alebo neplatné podpisy?",
      answer:
        "Čiastočne. Upozorní, keď je s nad n/2 (čo EIP-2 zakazuje), a zobrazí ekvivalentný podpis s nízkym s, označí r alebo s mimo rozsahu 1 až n - 1 a označí v, ktoré nie je 0, 1, 27, 28 ani 35 a viac. Nekontroluje, či podpis zodpovedá nejakej správe; na to použite overovač podpisov.",
    },
  ],
};
