import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Kalkulačka event topicov (topic0)",
  features: [
    "Celý 32-bajtový hash topic0 zo signatúry udalosti alebo z úplnej deklarácie v Solidity",
    "Zobrazuje kanonickú signatúru, ktorá sa hashovala",
    "Aktualizuje sa počas písania, tlačidlo Vypočítať prepočíta výsledok",
    "Funguje pre akúkoľvek udalosť vrátane parametrov typu tuple a pole",
    "Kopírovanie topicu jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vypočítajte event topic">
        <P>
          Do poľa <strong>Podpis udalosti</strong> napíšte signatúru udalosti, napríklad{" "}
          <C>Transfer(address,address,uint256)</C>, alebo vložte deklaráciu z kontraktu, napríklad{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>. Počas
          písania pole <strong>Kanonický podpis</strong> zobrazuje reťazec, ktorý sa hashuje, a
          pole <strong>Téma udalosti (Topic0 - 32 bajtov)</strong> zobrazuje topic, každé s
          tlačidlom na kopírovanie. <strong>Vypočítať</strong> výsledok prepočíta a{" "}
          <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <P>
          Pri vstupe, ktorý sa nedá spracovať, sa namiesto topicu zobrazí chyba. Samotný názov ako{" "}
          <C>Transfer</C> vráti{" "}
          <em>
            Neplatný podpis udalosti. Použite tvar ako Transfer(address,address,uint256) alebo event
            Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          Signatúra sa spracuje pomocou{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem z viem</Ext> a zahashuje
          pomocou <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> vo vašom
          prehliadači. Neodosiela sa žiadna sieťová požiadavka.
        </P>
      </Section>

      <Section title="Čo je topic0">
        <P>
          Každý log, ktorý EVM kontrakt vyšle, nesie až štyri 32-bajtové <strong>topicy</strong> a
          pole <strong>data</strong>. Pri bežnej (nie anonymnej) udalosti v Solidity{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            špecifikácia ABI
          </Ext>{" "}
          ukladá hash Keccak-256 zo signatúry udalosti do topic0, parametre označené{" "}
          <C>indexed</C> do topicov 1 až 3 a ostatné parametre zakódované podľa ABI do data.
          Prevod ERC-20 vo výške 10^18 základných jednotiek z{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> na{" "}
          <C>0x1111111111111111111111111111111111111111</C> vyzerá takto:
        </P>
        <Pre label="Log ERC-20 Transfer">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Uzly topicy indexujú, takže pomocou topic0 sa pýtate na „všetky udalosti Transfer“ bez
          čítania každého logu. Na rozdiel od selektora funkcie, ktorý si ponecháva iba prvé 4
          bajty, je topic celý 32-bajtový hash.
        </P>
        <SubSection title="Indexované parametre a anonymné udalosti">
          <List>
            <Item>
              Udalosť, ktorá nie je anonymná, môže mať najviac tri parametre <C>indexed</C>.{" "}
              Udalosť <C>anonymous</C> nemá topic0 vôbec a môže indexovať štyri, čo zároveň znamená,
              že sa nedá filtrovať podľa signatúry.
            </Item>
            <Item>
              Indexovaný hodnotový typ (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) sa ukladá zľava doplnený na 32 bajtov, ako v topics[1] vyššie.
            </Item>
            <Item>
              Indexovaný referenčný typ (<C>string</C>, <C>bytes</C>, polia, štruktúry) sa ukladá ako
              hash Keccak-256 svojej hodnoty, takže pôvodnú hodnotu z logu spätne neprečítate.
              Indexovaný <C>string</C> s hodnotou <C>hello</C> je topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, ktorý pre
              tento text vráti aj{" "}
              <ToolLink id="keccak-hash" locale="sk">
                nástroj Keccak-256
              </ToolLink>
              .
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topicy bežných tokenových udalostí">
        <Table
          caption="topic0 udalostí ERC-20, ERC-721 a ERC-1155"
          head={["Signatúra udalosti", "Štandardy", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          <C>Transfer</C> v ERC-20 a ERC-721 má rovnakú signatúru, a teda aj rovnaký topic0. Rozdiel
          je v tom, čo je indexované: ERC-721 indexuje id tokenu, takže jeho log Transfer má štyri
          topicy a prázdne data, zatiaľ čo log z ERC-20 má tri topicy a sumu v data. Pred
          dekódovaním logu, ktorý ste vybrali iba podľa topic0, skontrolujte počet topicov.
        </P>
      </Section>

      <Section title="Kanonická signatúra, ktorú ABI hashuje">
        <P>
          topic0 je hash kanonickej signatúry: názvu udalosti a typov parametrov oddelených
          čiarkami, bez kľúčového slova <C>event</C>, bez <C>indexed</C>, bez názvov parametrov a
          bez medzier. Hashovanie deklarácie ako surového textu dá iný, nepoužiteľný hash; text{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> sa
          zahashuje na <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>.
          Nástroj preto vstup najprv spracuje a zostaví kanonickú signatúru, takže všetky tieto
          vstupy dajú <C>Transfer(address,address,uint256)</C> a správny topic{" "}
          <C>0xddf252ad...523b3ef</C>:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, pretože <C>uint</C> sa rozvinie na{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Rozvinú sa aj vložené tuple: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          sa zmení na <C>OrderFilled((address,uint256)[],bytes32)</C>, topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          Nástroj nevidí vaše definície typov, takže štruktúra zapísaná názvom, ako v{" "}
          <C>event Deposited(Order order)</C>, vráti{" "}
          <em>
            Neznámy typ „Order“. Štruktúru zapíšte ako n-ticu typov jej členov, napríklad
            (address,uint256), a enum ako uint8.
          </em>{" "}
          Typy kontraktov zapíšte tiež ako <C>address</C>. Deklarácia <C>function</C> alebo{" "}
          <C>error</C> sa odmietne s odkazom na nástroj na selektor funkcie. V názve sa rozlišujú
          veľké a malé písmená.
        </P>
      </Section>

      <Section title="Filtrovanie logov podľa topicu">
        <P>
          Pri surovom JSON-RPC odovzdajte topicy do{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          podľa pozície. <C>null</C> zodpovedá čomukoľvek a topic s adresou je adresa doplnená na
          32 bajtov. Tento filter vráti logy Transfer, v ktorých je odosielateľom{" "}
          <C>0xd8dA...6045</C>:
        </P>
        <Pre label="Parametre eth_getLogs">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem topic vypočíta za vás a jeho <C>toEventSelector</C> prijme aj úplnú deklaráciu,
          ktorú pred hashovaním normalizuje:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          V Solidity udalosť, ktorá nie je anonymná, sprístupňuje svoj topic ako{" "}
          <C>Transfer.selector</C> typu <C>bytes32</C>. V ethers v6{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C> vráti ten istý hash, ale
          hashuje text tak, ako je, takže potrebuje kanonický tvar; skopírujte ho z poľa{" "}
          <strong>Kanonický podpis</strong>.
        </P>
        <P>
          Ak chcete dekódovať neindexované hodnoty v data logu, vložte ich do{" "}
          <ToolLink id="abi-encoder" locale="sk">
            ABI dekodéra
          </ToolLink>{" "}
          spolu s ich typmi. Pre 4-bajtové selektory funkcií a chýb použite{" "}
          <ToolLink id="function-selector" locale="sk">
            kalkulačku selektorov funkcií
          </ToolLink>
          . Ďalšie nástroje nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            Web3 nástrojmi pre vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je topic0 v logu Etherea?",
      answer:
        "Pri udalosti v Solidity, ktorá nie je anonymná, je topic0 hash Keccak-256 z kanonickej signatúry udalosti, napríklad Transfer(address,address,uint256). Určuje, o ktorú udalosť v logu ide, takže podľa neho môžete logy filtrovať. Indexované parametre nasledujú v topicoch 1 až 3.",
    },
    {
      question: "Aký je topic udalosti ERC-20 Transfer?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, hash keccak256 z Transfer(address,address,uint256). Transfer v ERC-721 má rovnakú signatúru aj rovnaký topic0, ale indexuje id tokenu, takže jeho logy majú štyri topicy namiesto troch.",
    },
    {
      question: "Prečo môj event topic nesedí s logmi?",
      answer:
        "Skontrolujte kanonickú signatúru, ktorú nástroj zobrazí. Ak sa líši od udalosti v kontrakte, niektorý typ je nesprávny: štruktúru treba zapísať ako tuple typov jej členov a typ kontraktu ako address. Ak topic počíta váš vlastný kód, musí hashovať presne tento kanonický reťazec; kľúčové slovo event, indexed, názvy parametrov aj medzery hash zmenia.",
    },
    {
      question: "Prečo nemôžem z logu prečítať indexovaný string?",
      answer:
        "Indexované referenčné typy, ako string, bytes, polia a štruktúry, sa ukladajú ako hash Keccak-256 svojej hodnoty, pretože topic má iba 32 bajtov. Zahashovaním známej hodnoty môžete overiť, či jej log zodpovedá, ale z topicu hodnotu nezískate späť.",
    },
    {
      question: "Majú anonymné udalosti topic0?",
      answer:
        "Nie. Anonymná udalosť neukladá hash svojej signatúry, takže všetky jej topicy sú indexované parametre a môže indexovať štyri namiesto troch. Podľa signatúry udalosti sa filtrovať nedá.",
    },
  ],
};
