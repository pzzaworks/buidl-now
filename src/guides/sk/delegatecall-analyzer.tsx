import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analyzátor kolízií úložiska pri delegatecall",
  features: [
    "Priradí stavovým premenným sloty a offsety podľa pravidiel balenia v Solidity",
    "Určí veľkosť mappingov, polí, štruktúr, enumov, reťazcov a typov kontraktov",
    "Preskočí premenné constant, immutable a transient, ktoré nepoužívajú žiadny slot",
    "Označí rôzne premenné proxy a implementácie, ktoré zdieľajú úložisko",
    "Označí nezhody typov medzi premennými na rovnakej pozícii",
    "Rozpozná pole __gap a uvedie, koľko slotov rezervuje",
    "Verdikt Bezpečné, Upozornenie alebo Nebezpečné s odporúčaniami",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Skontrolujte proxy a jeho implementáciu na kolízie slotov">
        <P>
          Vložte stavové premenné proxy do poľa{" "}
          <strong>Zdroj proxy kontraktu (alebo ABI)</strong> a premenné implementácie do poľa{" "}
          <strong>Zdroj implementačného kontraktu (alebo ABI)</strong> a stlačte{" "}
          <strong>Analyzovať rozloženie úložiska</strong>. Výsledok ukáže{" "}
          <strong>Skóre bezpečnosti</strong>, nájdené konflikty,{" "}
          <strong>Porovnanie rozloženia úložiska</strong> so slotom, offsetom a veľkosťou každej
          rozpoznanej premennej a zoznam odporúčaní.
        </P>
        <P>
          Analýzu robí textový parser, ktorý beží vo vašom prehliadači. Zdrojový kód sa
          nekompiluje, nikam sa neodosiela ani neukladá.
        </P>
      </Section>

      <Section title="Prečo delegatecall zdieľa úložisko">
        <P>
          <C>delegatecall</C> spustí kód iného kontraktu nad úložiskom volajúceho, s jeho{" "}
          <C>msg.sender</C> a <C>msg.value</C>. Proxy ho používa na to, aby spúšťal kód
          implementácie nad vlastným stavom proxy. Úložisko sa adresuje číslom slotu, nie názvom
          premennej: prvá premenná implementácie žije v slote 0 proxy bez ohľadu na to, čo tam
          drží samotný proxy. To, ktorý slot dostane každá premenná, určujú{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            pravidlá rozloženia úložiska v Solidity
          </Ext>
          .
        </P>
        <P>
          Prvé proxy deklarovali adresu implementácie ako obyčajnú premennú, takže ležala v slote
          0 a implementácia ju prepisovala. Presne tento prípad nástroj kontroluje:
        </P>
        <Pre label="Vstup">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Výsledok">{`
Safety Score: Dangerous
Storage Conflicts (3)
Slot 0  high    Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)
Slot 1  high    Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)
Slot 0  medium  Type mismatch at slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> to vyriešil
          presunutím vlastných dát proxy do pseudonáhodných slotov ďaleko od 0. Štandardný proxy
          podľa EIP-1967 nedeklaruje žiadne obyčajné stavové premenné, takže pole proxy môže
          obsahovať prázdny <C>contract Proxy {"{}"}</C>. Implementácia s{" "}
          <C>uint256 public total;</C> a <C>uint256[50] private __gap;</C> potom dostane{" "}
          <strong>Bezpečné</strong> a „Zistená medzera úložiska: 50 slotov rezervovaných pre
          budúce premenné“.
        </P>
      </Section>

      <Section title="Ako vzniká verdikt">
        <Table
          caption="Podmienky za každým Skóre bezpečnosti"
          head={["Skóre bezpečnosti", "Kedy"]}
          rows={[
            ["Nebezpečné", "Premenná proxy a iná premenná implementácie zdieľajú bajty úložiska (vysoká)"],
            ["Upozornenie", "Iba nezhody typov medzi premennými na rovnakej pozícii (stredná)"],
            ["Bezpečné", "Žiadne konflikty"],
          ]}
        />
        <P>
          Tá istá premenná deklarovaná na oboch stranách, s rovnakým názvom a typom v rovnakom
          slote a offsete, je zdieľané úložisko, nie konflikt, takže dve identické rozloženia sú{" "}
          <strong>Bezpečné</strong>. Chýbajúci <C>__gap</C> verdikt nezmení; pridá iba
          odporúčanie ho doplniť.
        </P>
      </Section>

      <Section title="Ako sa priraďujú sloty">
        <P>
          Nástroj číta stavové premenné vložených kontraktov v poradí a riadi sa{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            pravidlami rozloženia úložiska v Solidity
          </Ext>
          . Počítajú sa deklarácie s kľúčovým slovom viditeľnosti aj bez neho; lokálne premenné
          vo funkciách, komentáre a obsah reťazcov nie.
        </P>
        <List>
          <Item>
            Hodnotové typy sa balia v poradí deklarácie: <C>bool</C> a enumy zaberajú 1 bajt,{" "}
            <C>address</C> a typy kontraktov či rozhraní 20, <C>uintN</C> N/8, <C>bytesN</C> N a
            používateľom definované hodnotové typy veľkosť svojho podkladového typu. Premenná,
            ktorá sa nezmestí do zvyšku aktuálneho slotu, začne v ďalšom, takže{" "}
            <C>uint128 a; uint128 b;</C> zdieľajú slot 0 s offsetmi 0 a 16.
          </Item>
          <Item>
            Mappingy, dynamické polia, <C>string</C> a <C>bytes</C> zaberajú jeden celý slot.
          </Item>
          <Item>
            Štruktúry a polia pevnej dĺžky začínajú nový slot a zaberajú celé sloty a premenná za
            nimi tiež začína nový slot. <C>uint256[49] private __gap</C> za{" "}
            <C>bool public paused;</C> v slote 2 preto začína v slote 3 a hlási „Zistená medzera
            úložiska: 49 slotov rezervovaných pre budúce premenné“.
          </Item>
          <Item>
            Premenné <C>constant</C>, <C>immutable</C> a <C>transient</C> nezaberajú žiadny slot
            úložiska a v zozname chýbajú.
          </Item>
        </List>
        <P>
          Pre deklarácie, ktoré nástroj rozpozná, sa sloty zhodujú s rozložením, ktoré hlási solc.
          Definície štruktúr, enumov a <C>type ... is ...</C> vložte spolu s premennými, aby bola
          ich veľkosť známa; názov typu, ktorý vložený text nedefinuje, sa považuje za typ
          kontraktu alebo rozhrania (20 bajtov). Základné kontrakty vložte ako prvé, v poradí
          dedenia, pretože importy sa nenasledujú.
        </P>
        <P>
          Deklarácia, ktorej veľkosť sa nedá určiť, napríklad štruktúra z knižnice ako{" "}
          <C>Checkpoints.Trace224 private _history;</C>, premenná typu funkcia alebo pole, ktorého
          dĺžka nie je číslo ani konštanta z vloženého textu, sa pod rozložením uvedie ako
          „Neumiestnené: _history. Ich veľkosť tu nie je známa, takže sloty za nimi môžu byť
          nesprávne.“ ABI neobsahuje žiadne informácie o úložisku, takže po jeho vložení dostanete
          na tej strane „Žiadne premenné úložiska“.
        </P>
        <P>
          Smerodajné rozloženie vám dá kompilátor: <C>forge inspect MyContract storageLayout</C>{" "}
          vo Foundry alebo výstup <C>storageLayout</C> v solc vypíše každú premennú s jej slotom,
          offsetom a typom.
        </P>
      </Section>

      <Section title="Upgrady medzi verziami implementácie">
        <P>
          Do poľa proxy môžete vložiť aj jednu verziu implementácie a do poľa implementácie
          nasledujúcu. Premenné, ktoré zostanú na mieste, sú zdieľané, takže identické rozloženia
          sú <strong>Bezpečné</strong>. Premenná vložená pred existujúce ich posunie: keď nad{" "}
          <C>address public owner;</C> a <C>uint256 public total;</C> pridáte{" "}
          <C>uint256 public fee;</C>, nástroj hlási <strong>Nebezpečné</strong> s textom „Kolízia
          úložiska v slote 0: owner (proxy) je v konflikte s fee (implementácia)“. Ako kolízia sa
          hlási aj premenovaná premenná na tom istom mieste, takže tie skontrolujte ručne.
        </P>
        <P>Pri upgrade platia tieto pravidlá:</P>
        <List>
          <Item>každú existujúcu premennú ponechajte v rovnakom poradí a s rovnakým typom;</Item>
          <Item>nové premenné pridávajte iba za existujúce, alebo ich vezmite z medzery (gap);</Item>
          <Item>
            keď pridáte premennú, zmenšite <C>__gap</C> o sloty, ktoré zaberá, aby si neskoršie
            premenné zachovali svoje sloty.
          </Item>
        </List>
        <P>
          Tieto pravidlá vysvetľuje{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            návod OpenZeppelin na písanie upgradovateľných kontraktov
          </Ext>{" "}
          a jeho upgrades pluginy porovnávajú skompilované rozloženia medzi verziami. Novšie
          kontrakty sa usporiadaným rozloženiam často úplne vyhnú pomocou menných priestorov
          úložiska podľa <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Ak
          chcete vypočítať, kde žije konkrétna premenná alebo položka mappingu, použite{" "}
          <ToolLink id="contract-storage-slot" locale="sk">
            kalkulačku storage slotov
          </ToolLink>
          . Na zistenie, na ktorú implementáciu ukazuje nasadený proxy, použite{" "}
          <ToolLink id="proxy-implementation-checker" locale="sk">
            kontrolu proxy implementácie
          </ToolLink>{" "}
          a po upgrade{" "}
          <ToolLink id="bytecode-differ" locale="sk">
            porovnajte bytecode
          </ToolLink>{" "}
          starej a novej implementácie.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je kolízia úložiska v proxy kontrakte?",
      answer:
        "Proxy spúšťa kód svojej implementácie cez delegatecall, takže oba používajú úložisko proxy. Ak proxy drží vlastnú premennú v slote, ktorý používa aj implementácia, zápisy jedného prepisujú druhého. EIP-1967 sa tomu vyhýba tak, že dáta proxy drží v pseudonáhodných slotoch.",
    },
    {
      question: "Čo kontroluje analyzátor delegatecall?",
      answer:
        "Prečíta stavové premenné oboch vložených zdrojov, priradí im sloty a offsety podľa pravidiel rozloženia v Solidity a nahlási rôzne premenné, ktoré zdieľajú úložisko, nezhody typov na rovnakej pozícii a to, či má implementácia pole __gap.",
    },
    {
      question: "Môžem ho použiť na porovnanie dvoch verzií implementácie?",
      answer:
        "Áno, ako prvú kontrolu. Starú verziu vložte do poľa proxy a novú do poľa implementácie: premenné, ktoré si zachovajú názov, typ a pozíciu, sú zdieľané a neoznačia sa, kým vložené alebo preusporiadané premenné sa ukážu ako kolízie. Označia sa aj premenované premenné a zdedené kontrakty treba vložiť, preto výsledok potvrďte cez forge inspect alebo upgrades pluginy OpenZeppelin.",
    },
    {
      question: "Prečo niektoré moje premenné vo výsledku chýbajú?",
      answer:
        "Premenné constant, immutable a transient nepoužívajú žiadny slot úložiska, preto sú zámerne vynechané. Deklarácie s neznámou veľkosťou, napríklad štruktúra z knižnice, sa uvedú ako neumiestnené. Zdedené kontrakty sa nenasledujú, preto základné kontrakty vložte ako prvé.",
    },
    {
      question: "Čo je medzera úložiska (storage gap)?",
      answer:
        "Pole pevnej dĺžky, napríklad uint256[50] private __gap, na konci základného kontraktu. Rezervuje sloty, aby neskoršia verzia mohla pridať premenné bez posunutia úložiska kontraktov, ktoré z neho dedia; medzeru zmenšíte o počet pridaných slotov.",
    },
  ],
};
