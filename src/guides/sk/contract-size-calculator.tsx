import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Kalkulačka veľkosti smart kontraktu (limit 24 KB podľa EIP-170)",
  features: [
    "Veľkosť hex bytecodu v bajtoch, s prefixom 0x aj bez neho",
    "Podiel z limitu 24 576 bajtov podľa EIP-170 a zostávajúce bajty",
    "Tri úrovne stavu s tipmi na optimalizáciu v blízkosti limitu",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Zmerajte veľkosť bytecodu kontraktu">
        <P>
          Vložte hex do poľa <strong>Bytecode kontraktu (Hex)</strong> a stlačte{" "}
          <strong>Vypočítať veľkosť</strong>. Nástroj odstráni úvodné <C>0x</C>, skontroluje, či
          je zvyšok hexadecimálny s párnym počtom číslic, a dve hex číslice počíta ako jeden
          bajt. Dostanete veľkosť v bajtoch a KB, ukazovateľ postupu voči limitu 24 576 bajtov,{" "}
          <strong>Aktuálna veľkosť</strong> a <strong>Zostáva</strong> v bajtoch.
        </P>
        <P>
          Ako malý príklad, ktorý si môžete overiť: runtime kód minimálnej proxy podľa ERC-1167 má
          45 bajtov:
        </P>
        <Pre label="Vstup a výsledok">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Contract size is within safe limits
45 bytes (0.04 KB)   Size Limit Progress 0.2%   Remaining 24531 bytes
`}</Pre>
        <P>
          Všetko sa počíta vo vašom prehliadači. Váš bytecode sa nikam neodosiela a nič sa
          neukladá. Nástroj meria iba skompilovaný bytecode; veľkosť zo zdrojového kódu v Solidity
          neodhaduje, pretože skutočná veľkosť závisí od verzie kompilátora, optimalizátora a
          každého zdedeného kontraktu a knižnice.
        </P>
      </Section>

      <Section title="Limit EIP-170 a čo sa doň započítava">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, aktívny na Ethereu od
          forku Spurious Dragon, spôsobí zlyhanie vytvorenia kontraktu, keď je kód, ktorý vracia,
          dlhší ako <C>0x6000</C> bajtov, teda 24 576. Tento vrátený kód je runtime kód, bajty,
          ktoré skončia na adrese kontraktu. Kontrakt s presne 24 576 bajtmi sa ešte nasadí; o
          jeden bajt väčší už nie.
        </P>
        <P>
          Kód na vytvorenie (initcode), ktorý spúšťa konštruktor, má od Shanghai vlastný, väčší
          limit: <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> ho obmedzuje na
          dvojnásobok limitu kódu, 49 152 bajtov. Tento nástroj porovnáva iba s hodnotou 24 576,
          preto vložte runtime kód, aby ste dostali zmysluplnú odpoveď:
        </P>
        <Table
          caption="Kde nájsť runtime bytecode"
          head={["Zdroj", "Pole alebo príkaz"]}
          rows={[
            ["Artefakt Hardhat", <C key="h">deployedBytecode</C>],
            ["Artefakt Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Nasadený kontrakt", <><C>eth_getCode</C>, alebo <C>cast code</C> vo Foundry</>],
          ]}
        />
        <P>
          Pole <C>bytecode</C> v artefakte je kód na vytvorenie. Je dlhší ako runtime kód, pretože
          obsahuje aj konštruktor a kópiu runtime kódu, takže jeho meranie nadhodnocuje veľkosť,
          ktorú kontroluje EIP-170. Metadáta Solidity pripojené na koniec runtime kódu, opísané v{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">dokumentácii Solidity</Ext>,
          sú súčasťou nasadeného kódu a započítavajú sa do limitu.
        </P>
      </Section>

      <Section title="Ako sú nastavené úrovne stavu">
        <Table
          caption="Prahové hodnoty stavu, ktoré kalkulačka používa"
          head={["Veľkosť v bajtoch", "Zobrazený stav"]}
          rows={[
            ["Pod 20 480", "Veľkosť kontraktu je v bezpečných limitoch"],
            ["20 480 až 24 576", "Kontrakt sa blíži k limitu veľkosti - zvážte optimalizáciu"],
            ["24 577 a viac", "Kontrakt prekračuje limit 24 KB a jeho nasadenie zlyhá!"],
          ]}
        />
        <P>
          Limit je vrátane, takže červený stav znamená, že kontrakt sa nedá nasadiť: 24 576
          bajtov zobrazí žltý stav so 100,0% a 0 zostávajúcimi bajtmi a 24 577 bajtov je prvá
          veľkosť zobrazená načerveno. Mimo bezpečného rozsahu nástroj vypíše aj tipy na
          optimalizáciu a krátke ukážky kódu vrátane úryvku pre Hardhat, ktorý číta{" "}
          <C>deployedBytecode</C> z artefaktu a pred vydelením dĺžky dvoma odstráni <C>0x</C>.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Medzery alebo zalomenia riadkov vnútri hexu.</strong> Orezávajú sa iba biele
            znaky na začiatku a na konci; čokoľvek iné vráti{" "}
            <C>Bytecode musí byť platné hexadecimálne číslo</C>.
          </Item>
          <Item>
            <strong>Neprepojené knižnice.</strong> Bytecode, ktorý ešte obsahuje zástupný symbol
            prepojenia <C>__$...$__</C>, nie je hex a dostane rovnakú chybu. Najprv knižnicu
            prepojte alebo zástupný symbol nahraďte 20-bajtovou adresou rovnakej dĺžky.
          </Item>
          <Item>
            <strong>Skrátené kópie.</strong> Nepárny počet hex číslic, napríklad <C>0x123</C>, sa
            odmietne hlásením{" "}
            <C>Bytecode má nepárny počet hexadecimálnych číslic</C>, pretože časť bytecodu
            pravdepodobne chýba.
          </Item>
          <Item>
            <strong>Spoliehanie sa na lokálny testovací beh.</strong> Vývojové siete môžu limit
            zrušiť, napríklad voľba <C>allowUnlimitedContractSize</C> v Hardhat alebo{" "}
            <C>--disable-code-size-limit</C> v Anvil. Kontrakt, ktorý sa nasadí tam, môže na
            verejnej sieti aj tak zlyhať.
          </Item>
        </List>
      </Section>

      <Section title="Ako sa dostať pod limit">
        <P>
          Zapnutie optimalizátora s nízkou hodnotou <C>runs</C> uprednostní menší kód pred
          lacnejšími volaniami. Vlastné chyby namiesto reťazcov v <C>require</C> odstránia tieto
          reťazce z bytecodu. Presunutie kódu do funkcií externých knižníc alebo do samostatných
          kontraktov (napríklad za proxy alebo ako fasety) rozdelí veľkosť medzi viacero
          nasadení. Po každej zmene merajte znova; vo Foundry vypíše <C>forge build --sizes</C>{" "}
          veľkosť runtime kódu a initcode každého kontraktu v projekte.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Ak chcete vidieť, ktoré bajty sa medzi dvoma zostaveniami zmenili, môžete{" "}
          <ToolLink id="bytecode-differ" locale="sk">
            porovnať oba bytecody
          </ToolLink>
          . Ak kontrakt rozdelíte za proxy,{" "}
          <ToolLink id="delegatecall-analyzer" locale="sk">
            skontrolujte rozloženie úložiska
          </ToolLink>{" "}
          proxy aj implementácie a{" "}
          <ToolLink id="proxy-implementation-checker" locale="sk">
            nájdite implementáciu nasadenej proxy
          </ToolLink>
          , aby ste zmerali kód, ktorý sa skutočne vykonáva.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aká je maximálna veľkosť smart kontraktu na Ethereu?",
      answer:
        "24 576 bajtov (0x6000) runtime kódu, ako stanovuje EIP-170. Kontrakt s presne 24 576 bajtmi sa nasadí; čokoľvek dlhšie spôsobí zlyhanie vytvorenia. Od Shanghai EIP-3860 obmedzuje aj kód na vytvorenie (initcode) na 49 152 bajtov.",
    },
    {
      question: "Mám vložiť bytecode alebo deployedBytecode?",
      answer:
        "Vložte runtime kód: deployedBytecode v artefaktoch Hardhat, deployedBytecode.object v artefaktoch Foundry alebo výsledok eth_getCode pre nasadený kontrakt. Pole bytecode je kód na vytvorenie, ktorý obsahuje aj konštruktor, takže nadhodnocuje veľkosť, ktorú kontroluje EIP-170.",
    },
    {
      question: "Ako kalkulačka počíta bajty?",
      answer:
        "Odstráni úvodné 0x, skontroluje, či je zvyšok hexadecimálny s párnym počtom číslic, a počet hex číslic vydelí dvoma. Výsledok porovná s 24 576 bajtmi a vypočíta percento aj zostávajúce bajty.",
    },
    {
      question: "Dokáže odhadnúť veľkosť zo zdrojového kódu v Solidity?",
      answer:
        "Nie. Veľkosť skompilovaného kódu závisí od verzie kompilátora, nastavení optimalizátora, importov a dedičnosti, takže akýkoľvek odhad z riadkov zdrojového kódu by bol zavádzajúci. Skompilujte kontrakt a vložte jeho runtime bytecode, alebo vo Foundry spustite forge build --sizes.",
    },
    {
      question: "Ako zmenšiť môj kontrakt?",
      answer:
        "Zapnite optimalizátor s nízkou hodnotou runs, nahraďte reťazce pri revertoch vlastnými chybami, odstráňte nepoužívaný kód a presuňte logiku do externých knižníc alebo samostatných kontraktov za proxy. Po každej zmene merajte znova.",
    },
  ],
};
