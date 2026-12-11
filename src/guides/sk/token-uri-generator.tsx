import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor token URI pre NFT",
  features: [
    "IPFS CIDv1 vypočítané zo SHA-256 vašich metadát, s URL adresami gateway",
    "Zástupná hodnota ar:// vo formáte Arweave a Base64 data URI (data:application/json;base64)",
    "Tlačidlá Typ úložiska prepínajú medzi výstupmi IPFS, Arweave a data URI",
    "Kódovanie UTF-8, takže písmená s diakritikou aj emoji zostanú zachované",
    "Kontrola, či sa JSON dá spracovať a obsahuje name, description a image",
    "Tlačidlá na kopírovanie pri každom výstupe",
  ],
  body: (
    <>
      <Section title="Čo generátor vytvára">
        <P>
          Vložte metadáta do poľa <strong>NFT metadáta JSON</strong> a stlačte{" "}
          <strong>Vygenerovať URI</strong>. JSON sa musí dať spracovať a musí obsahovať <C>name</C>,{" "}
          <C>description</C> a <C>image</C>, inak dostanete hlásenie „Neplatný formát JSON“ alebo
          „Metadáta musia obsahovať aspoň: name, description a image“. Nástroj JSON naformátuje s
          odsadením 2 medzery, zobrazí ho ako <strong>Náhľad metadát</strong> a všetky výstupy
          vypočíta presne z týchto bajtov (UTF-8, bez koncového nového riadku). Tlačidlá{" "}
          <strong>Typ úložiska</strong> určujú, ktorý výstup sa zobrazí:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: URI <C>ipfs://</C>, CID a URL adresy gateway na ipfs.io,
            dweb.link, Pinata a 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: URI <C>ar://</C> a jeho URL <C>https://arweave.net/</C>.
          </Item>
          <Item>
            <strong>Data URI</strong>: samotné metadáta ako <strong>Base64 data URI</strong>.
          </Item>
        </List>
        <P>
          Prepnutie po vygenerovaní nevyžaduje nové spustenie. Všetko sa počíta vo vašom
          prehliadači a nástroj to aj uvádza: „Vypočítané lokálne vo vašom prehliadači: nič sa
          nenahráva ani nepripína.“ Pre tieto metadáta:
        </P>
        <Pre label="Vstup">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Výstup">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Ako sa identifikátory počítajú">
        <P>
          CID je CIDv1 s kodekom <C>raw</C> a multihashom SHA-256, zapísané v base32 (začína sa{" "}
          <C>bafkrei</C>). Presne to vráti <C>ipfs add --cid-version=1</C> pre súbor s veľkosťou do
          256 KiB, čo pokrýva takmer každý súbor metadát: pre prázdny súbor nástroj dá{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C>, rovnakú hodnotu ako
          IPFS. Pinning služba však môže pre ten istý súbor vrátiť iné CID, ak používa CIDv0 (
          <C>Qm...</C>), zabalí súbor do uzla UnixFS alebo ho rozdelí na bloky inak, preto do
          kontraktu dajte CID, ktoré vráti vaša služba. URL gateway funguje až potom, ako je súbor
          niekde pripnutý.
        </P>
        <P>
          Hodnota pre Arweave je iba zástupná hodnota v správnom formáte: 43 znakov base64url zo
          SHA-256 metadát. Skutočné ID transakcie Arweave je hash podpísanej transakcie nahrania,
          takže existuje až po nahraní; zástupnú hodnotu ním nahraďte. Keďže obe hodnoty pochádzajú
          zo skutočného hashu, akákoľvek zmena JSON, dokonca aj preusporiadanie znakov, dá iné
          identifikátory.
        </P>
      </Section>

      <Section title="Formáty token URI">
        <P>
          Token URI je reťazec, ktorý vracia <C>tokenURI(tokenId)</C> v{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (alebo <C>uri(id)</C> v{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Ukazuje na JSON s
          metadátami a peňaženky a marketplaces si ho odtiaľ načítajú.
        </P>
        <Table
          caption="Schémy token URI"
          head={["Schéma", "Tvar", "Odkiaľ pochádza identifikátor"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>Hash obsahu: CIDv0 sa začína <C>Qm</C> (46 znakov base58), CIDv1 sa začína <C>bafy</C> pri súbore alebo adresári UnixFS a <C>bafkrei</C> pri raw bloku</>,
            ],
            ["IPFS gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Akákoľvek HTTP gateway, ktorá poskytuje to isté CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "43-znakové ID transakcie nahrania; dostupné na https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "Samotné metadáta zakódované v URI"],
          ]}
        />
        <P>
          CID sa počíta z bajtov súboru, takže zmena jediného bajtu JSON ho zmení; pozrite si{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">adresovanie podľa obsahu v dokumentácii IPFS</Ext>.
          Obsah je dostupný až potom, ako ho pridáte cez <C>ipfs add</C>, lokálny uzol IPFS alebo
          pinning službu. ID pre Arweave pochádza z nahrania na{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Data URI sa riadia{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Použitie data URI on-chain">
        <P>
          Data URI je base64 z JSON v podobe, ako ho ukazuje náhľad, s odsadením 2 medzery. Kontrakt
          ho môže vracať priamo, čím metadáta zostanú on-chain za cenu gasu za úložisko. Väčšina
          on-chain kolekcií namiesto ukladania reťazec zostavuje priamo v <C>tokenURI</C>:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          Formátovanie pridáva bajty, za ktoré on-chain platíte; ak JSON ukladáte, minifikujte ho
          pomocou{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovača
          </ToolLink>
          . Pri súboroch hostovaných na IPFS sa zvyčajne používa základné URI, napríklad{" "}
          <C>ipfs://&lt;CID&gt;/</C>, plus ID tokenu, čo robí <C>ERC721</C> od OpenZeppelin, keď
          prepíšete <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Hraničné prípady">
        <List>
          <Item>
            <strong>Text mimo ASCII.</strong> Data URI kóduje JSON pred base64 ako UTF-8, takže názov
            ako <C>Café 🚀</C> sa dekóduje späť nezmenený. CID aj zástupná hodnota pre Arweave sa
            počítajú z tých istých bajtov UTF-8.
          </Item>
          <Item>
            <strong>Limity gateway.</strong> Verejné gateway ako ipfs.io a dweb.link pri intenzívnom
            používaní obmedzujú požiadavky a odpovedajú HTTP 429. Poskytovatelia pinningu ponúkajú
            vlastné dedikované gateway.
          </Item>
          <Item>
            <strong>Gateway v kontraktoch.</strong> Ukladajte URI <C>ipfs://</C>, nie URL adresy
            gateway. Gateway môže zaniknúť, zatiaľ čo URI <C>ipfs://</C> dokáže každý klient
            preložiť cez gateway, ktorej dôveruje.
          </Item>
          <Item>
            <strong>Pinning.</strong> Obsah IPFS zostáva dostupný iba dovtedy, kým ho nejaký uzol
            uchováva. Metadáta aj obrázky si pripnite cez službu alebo vlastný uzol.
          </Item>
        </List>
      </Section>

      <Section title="Súkromie">
        <P>
          Všetko beží vo vašom prehliadači: nástroj kóduje JSON lokálne, nerobí žiadne sieťové
          požiadavky a nič nenahráva na IPFS ani Arweave. Pred nahraním skutočných súborov
          skontrolujte JSON pomocou{" "}
          <ToolLink id="nft-metadata-validator" locale="sk">
            validátora NFT metadát
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Je CID z tohto nástroja skutočný IPFS hash?",
      answer:
        "Je to skutočné CIDv1 (kodek raw, SHA-256) metadát v podobe, ako ich ukazuje náhľad, vypočítané vo vašom prehliadači, a zhoduje sa s tým, čo vráti ipfs add --cid-version=1 pre súbor s veľkosťou do 256 KiB. Nič sa nenahráva ani nepripína a pinning služba, ktorá používa CIDv0 alebo iné nastavenia, vráti pre ten istý súbor iné CID, preto použite CID, ktoré vám dá vaša služba. Hodnota pre Arweave je až do nahrania iba správne naformátovaná zástupná hodnota.",
    },
    {
      question: "Aký formát má token URI pre NFT?",
      answer:
        "Zvyčajne ipfs://<CID>/<file>, URL https://, ar://<transaction ID> pre Arweave alebo data:application/json;base64,<base64 JSON> pre metadáta uložené on-chain. Funkcia tokenURI(tokenId) kontraktu vráti tento reťazec a klienti si z neho načítajú JSON.",
    },
    {
      question: "Ako uložiť NFT metadáta úplne on-chain?",
      answer:
        "Vracajte z tokenURI data URI: zakódujte JSON s metadátami do base64 a pridajte pred neho data:application/json;base64,. Kontrakty zvyčajne zostavujú JSON v tokenURI a kódujú ho knižnicou Base64, napríklad od OpenZeppelin, namiesto ukladania pevného reťazca.",
    },
    {
      question: "Podporuje data URI písmená s diakritikou a emoji?",
      answer:
        "Áno. Nástroj kóduje JSON pred base64 na bajty UTF-8, takže akýkoľvek text Unicode sa dekóduje späť nezmenený. Text JSON je podľa definície UTF-8 (RFC 8259), a presne to očakávajú klienti, ktorí URI dekódujú.",
    },
  ],
};
