import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Kalkulačka selektorov funkcií v Solidity",
  features: [
    "4-bajtový selektor funkcie z podpisu alebo celej deklarácie v Solidity",
    "Zobrazuje kanonický podpis, z ktorého sa počítal hash",
    "Aktualizuje sa počas písania, tlačidlo Konvertovať výpočet zopakuje",
    "Zrozumiteľné chyby pri nespracovateľnom vstupe a názvoch štruktúr",
    "Funguje aj pre podpisy vlastných chýb, ktoré používajú rovnaký vzorec",
    "Typy parametrov n-tica (štruktúra) a pole",
    "Kopírovanie selektora jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vypočítajte selektor funkcie">
        <P>
          Do poľa <strong>Funkcia</strong> napíšte podpis funkcie, napríklad{" "}
          <C>transfer(address,uint256)</C>, alebo vložte celú deklaráciu, napríklad{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>. Počas
          písania pole <strong>Kanonický podpis</strong> ukazuje presný reťazec, z ktorého sa
          počíta hash, tu <C>transfer(address,uint256)</C>, a pole{" "}
          <strong>Selektor funkcie (4-bajtové kódovanie)</strong> ukazuje selektor,{" "}
          <C>0xa9059cbb</C>. Obe majú tlačidlo na kopírovanie. <strong>Konvertovať</strong>{" "}
          prepočíta aktuálny vstup a <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <P>
          Vstup, ktorý sa nedá spracovať, zobrazí namiesto selektora chybu. Samotný názov ako{" "}
          <C>transfer</C> vráti{" "}
          <em>
            Neplatný podpis funkcie. Použite tvar ako transfer(address,uint256) alebo function
            transfer(address to, uint256 amount).
          </em>{" "}
          Podpis sa spracuje pomocou{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem z viem</Ext> a zahashuje
          pomocou <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> vo vašom
          prehliadači; nič sa neposiela cez sieť.
        </P>
      </Section>

      <Section title="Ako sa selektor počíta">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Špecifikácia Solidity ABI
          </Ext>{" "}
          definuje selektor ako prvé 4 bajty hashu Keccak-256 kanonického podpisu funkcie: jej
          názvu a zoznamu typov parametrov v zátvorkách, oddelených čiarkami, bez medzier.
          Návratový typ do neho nepatrí.
        </P>
        <Pre label="Selektor">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selektory bežných funkcií ERC-20 a ERC-721 tak, ako ich vypočíta nástroj:</P>
        <Table
          caption="Bežné selektory funkcií"
          head={["Podpis", "Selektor"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          Rovnaký vzorec dáva selektory vlastných chýb: <C>InsufficientBalance(uint256,uint256)</C>{" "}
          je <C>0xcf479181</C> a vstavaná <C>Error(string)</C>, ktorú používa{" "}
          <C>require(cond, &quot;message&quot;)</C>, je <C>0x08c379a0</C>. Udalosti sú iné: ich
          topic je celý 32-bajtový hash, ktorý vám dá{" "}
          <ToolLink id="event-topic" locale="sk">
            kalkulačka topicov udalostí
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Deklarácie sa prevádzajú na kanonický podpis">
        <P>
          Hash deklarácie ako surového textu dá selektor, ktorý vyzerá platne, ale je nesprávny:
          text <C>function ownerOf(uint256 tokenId)</C>, teda zástupný text samotného poľa, má hash{" "}
          <C>0xa761a7bb</C>, nie <C>0x6352211e</C> z ERC-721. Preto nástroj to, čo napíšete,
          spracuje a pred hashovaním z toho zostaví kanonický podpis. Každý vstup nižšie dá
          správny selektor:
        </P>
        <Table
          caption="Vstupy, kanonický podpis a selektor, ktorý nástroj vráti"
          head={["Vstup", "Kanonický podpis", "Selektor"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Čo parser robí a čo nerobí">
          <List>
            <Item>
              Odstráni kľúčové slovo <C>function</C> alebo <C>error</C>, názvy parametrov,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, viditeľnosť, mutabilitu,{" "}
              <C>returns (...)</C>, medzery a koncovú bodkočiarku. Bez kľúčového slova sa vstup
              číta ako funkcia.
            </Item>
            <Item>
              Rozšíri <C>uint</C> na <C>uint256</C> a <C>int</C> na <C>int256</C>.
            </Item>
            <Item>
              Inline n-tice fungujú: z <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              sa stane <C>batch((address,address,uint256,bytes)[])</C>, selektor <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Nevidí vaše definície typov. Štruktúra zapísaná názvom, ako v{" "}
              <C>function deposit(Order order)</C>, vráti{" "}
              <em>
                Neznámy typ „Order“. Štruktúru zapíšte ako n-ticu typov jej členov, napríklad
                (address,uint256), a enum ako uint8.
              </em>{" "}
              Podobne zapíšte typy kontraktov a rozhraní ako <C>address</C> a používateľom
              definované hodnotové typy ako ich podkladový typ.
            </Item>
            <Item>
              Udalosti sa odmietnu, pretože ich topic je celý 32-bajtový hash; konštruktory,{" "}
              <C>fallback</C> a <C>receive</C> sa odmietnu, pretože nemajú selektor.
            </Item>
            <Item>
              Názov zostáva citlivý na veľkosť písmen: <C>Transfer(address,uint256)</C> je{" "}
              <C>0x69ca02dd</C>, nie <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Selektory v calldata">
        <P>
          Calldata volania kontraktu tvorí selektor, za ktorým nasledujú argumenty zakódované
          podľa ABI. Pre{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C> sa k{" "}
          <C>0xa9059cbb</C> pripoja argumenty zakódované pomocou{" "}
          <ToolLink id="abi-encoder" locale="sk">
            ABI kódovača
          </ToolLink>{" "}
          (typy <C>address,uint256</C>):
        </P>
        <Pre label="Calldata pre transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Opačný smer, z prvých 4 bajtov neznámych calldata k podpisu, potrebuje databázu známych
          podpisov, pretože hash sa nedá zvrátiť.{" "}
          <ToolLink id="method-id-finder" locale="sk">
            Vyhľadávač method ID
          </ToolLink>{" "}
          otvorí toto vyhľadávanie na 4byte.directory.
        </P>
        <SubSection title="Kolízie">
          <P>
            Štyri bajty ponúkajú približne 4,3 miliardy možných hodnôt, takže rôzne podpisy môžu
            mať rovnaký selektor. <C>burn(uint256)</C> aj <C>collate_propagate_storage(bytes16)</C>{" "}
            dávajú <C>0x42966c68</C>. Kompilátor odmietne dve funkcie s rovnakým selektorom v
            jednom kontrakte, ale proxy a jeho implementácia sa kompilujú oddelene: ak má funkcia
            proxy rovnaký selektor ako funkcia implementácie, volania určené implementácii
            zasiahnu proxy. Keď píšete alebo auditujete proxy, porovnajte selektory oboch strán.
          </P>
        </SubSection>
      </Section>

      <Section title="Výpočet selektora v kóde">
        <P>
          <C>toFunctionSelector</C> z viem tiež najprv spracuje svoj vstup, takže rovnako ako
          tento nástroj prijme celú deklaráciu funkcie a normalizuje ju:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          V ethers v6 <C>id(signature).slice(0, 10)</C> hashuje text tak, ako je, takže potrebuje
          kanonický tvar; skopírujte ho z poľa <strong>Kanonický podpis</strong>. V Solidity
          použite člen <C>.selector</C> funkcie alebo zahashujte reťazec podpisu:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Na hashovanie iných reťazcov alebo surových bajtov použite nástroj{" "}
          <ToolLink id="keccak-hash" locale="sk">
            hash Keccak-256
          </ToolLink>
          . Na pomenovanie selektora na začiatku revertu použite{" "}
          <ToolLink id="revert-reason-decoder" locale="sk">
            dekodér dôvodov revertu
          </ToolLink>
          . Ďalšie nástroje pre kontrakty nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            nástrojmi Web3 pre vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako sa počíta selektor funkcie v Solidity?",
      answer:
        "Vezmite kanonický podpis, teda názov funkcie a typy jej parametrov bez medzier a názvov, napríklad transfer(address,uint256). Zahashujte ho pomocou Keccak-256 a ponechajte prvé 4 bajty. Pre transfer(address,uint256) to dá 0xa9059cbb.",
    },
    {
      question: "Prečo môj selektor nesedí so selektorom v transakcii?",
      answer:
        "Zahashovaný podpis takmer vždy nie je kanonický. Názvy parametrov, kľúčové slovo function, medzery alebo uint namiesto uint256 zmenia hash, ak sa text hashuje tak, ako je. Tento nástroj deklaráciu spracuje a ukáže kanonický podpis, z ktorého počítal hash, takže ho porovnajte s tým, čo hashuje váš kód. Štruktúru treba zapísať ako n-ticu typov jej členov, pretože nástroj nevidí jej definíciu.",
    },
    {
      question: "Je návratový typ súčasťou selektora funkcie?",
      answer:
        "Nie. Selektor pokrýva iba názov funkcie a typy parametrov. Viditeľnosť, mutabilita stavu ani klauzula returns doň nepatria, takže zmena toho, čo funkcia vracia, jej selektor nezmení.",
    },
    {
      question: "Môžu mať dve funkcie rovnaký selektor?",
      answer:
        "Áno, 4 bajty môžu kolidovať: burn(uint256) aj collate_propagate_storage(bytes16) majú selektor 0x42966c68. Solidity odmietne kolíziu v rámci jedného kontraktu, ale proxy a jeho implementácia môžu kolidovať, a preto to vzory proxy kontrolujú.",
    },
    {
      question: "Používajú vlastné chyby rovnaký vzorec pre selektor?",
      answer:
        "Áno. Selektor vlastnej chyby sú prvé 4 bajty keccak256 jej kanonického podpisu, takže InsufficientBalance(uint256,uint256) je 0xcf479181. Dáta revertu začínajú týmto selektorom, tak ako calldata začínajú selektorom funkcie.",
    },
  ],
};
