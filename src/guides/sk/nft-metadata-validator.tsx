import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Povinné. Musí to byť reťazec; nad 50 znakov dá upozornenie"],
  ["description", "20", "Povinné. Musí to byť reťazec; nad 1000 znakov dá upozornenie"],
  ["image", "20", "Povinné. Musí začínať na ipfs://, https://, http://, ar:// alebo data: (http:// dá upozornenie, ale body zostanú). Keď image chýba, započíta sa namiesto neho surový reťazec SVG v image_data"],
  ["attributes", "15", "Musí to byť pole; body získa, iba keď má každá položka trait_type a value a prípadný display_type je platný"],
  ["external_url", "10", "Musí začínať na http"],
  ["animation_url", "10", "Prípona súboru iná ako mp4, webm, mp3, wav, ogg, gltf, glb alebo html dá upozornenie; URI bez prípony, napríklad ipfs://<CID>, prejdú"],
  ["background_color", "5", "Musí to byť šesť hex číslic bez #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Validátor NFT metadát",
  features: [
    "Overenie vloženého JSON alebo načítanie metadát z URI ipfs://, https:// alebo http://",
    "Kontroluje name, description, image alebo image_data, attributes, external_url, animation_url a background_color",
    "Skóre súladu od 0 do 100%",
    "Oddelené zoznamy chýb a upozornení",
    "Kontroluje display_type atribútov voči hodnotám OpenSea",
    "Náhľad názvu, popisu, URI obrázka a vlastností",
  ],
  body: (
    <>
      <Section title="Overte NFT metadáta">
        <P>
          Zvoľte <strong>Vstup JSON</strong> a vložte metadáta, alebo <strong>Vstup URI</strong> a
          zadajte URL, ktoré vracia <C>tokenURI</C> vášho kontraktu. Stlačte{" "}
          <strong>Overiť metadáta</strong>. Výsledok zobrazí <strong>Skóre súladu</strong>, zoznam{" "}
          <strong>Chyby</strong> a <strong>Upozornenia</strong> s ich počtami a{" "}
          <strong>Náhľad OpenSea</strong> s názvom, popisom, prvými 50 znakmi URI obrázka (alebo SVG
          v <C>image_data</C>) a každou vlastnosťou. Keď nie sú žiadne chyby, dostanete aj hlásenie
          „Metadáta sú platné a spĺňajú štandardy OpenSea/ERC-721/ERC-1155!“. Upozornenia
          metadáta nerobia neplatnými.
        </P>
        <P>Tieto metadáta získajú 100% bez chýb a bez upozornení:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Štandardy metadát">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> definuje voliteľné
          rozšírenie pre metadáta: <C>tokenURI(tokenId)</C> vracia URI na súbor JSON s{" "}
          <C>name</C>, <C>description</C> a <C>image</C>. Jeho schéma tieto tri polia uvádza, ale
          žiadne z nich neoznačuje ako povinné; validátor ich považuje za povinné všetky tri,
          pretože ich peňaženky a marketplacy očakávajú.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> používa tie isté tri
          polia, pridáva <C>decimals</C>, <C>properties</C> a <C>localization</C> a dovoľuje, aby
          URI obsahovalo <C>{"{id}"}</C>, ktoré klienti nahradia ID tokenu ako 64 hex číslic
          malými písmenami.
        </P>
        <P>
          Zvyšok pochádza zo{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">štandardov metadát OpenSea</Ext>
          , ktorými sa riadi väčšina marketplaceov: <C>attributes</C> s <C>trait_type</C>,{" "}
          <C>value</C> a voliteľným <C>display_type</C> (<C>number</C>, <C>boost_number</C>,{" "}
          <C>boost_percentage</C> alebo <C>date</C>), <C>external_url</C>, <C>animation_url</C>,{" "}
          <C>background_color</C>, <C>youtube_url</C> a <C>image_data</C>, surový SVG kód pre
          obrázky generované on-chain, ktorý marketplacy použijú, iba keď <C>image</C> chýba.
        </P>
      </Section>

      <Section title="Ako sa počíta skóre">
        <P>
          Každé pole pridá svoje body, iba keď je prítomné a prejde svojou kontrolou, najviac do
          100. Pole, ktoré neprejde, pridá namiesto bodov chybu alebo upozornenie:
        </P>
        <Table caption="Polia, body a kontroly" head={["Pole", "Body", "Kontrola"]} rows={scoreRows} />
        <P>
          <C>image</C> s nesprávnym protokolom, <C>background_color</C> s úvodným # alebo atribút
          bez <C>trait_type</C> za dané pole nezíska nič. Informatívne upozornenia, napríklad názov
          dlhší ako 50 znakov alebo obrázok cez <C>http://</C>, body ponechajú. Samotné name,
          description a image získajú 60% s jedným upozornením: „Žiadne pole &apos;attributes&apos;
          (odporúča sa pre NFT založené na vlastnostiach)“. Plne on-chain metadáta s name,
          description, <C>image_data</C> a prázdnym poľom <C>attributes</C> získajú 75% bez
          nálezov. Akýkoľvek iný kľúč najvyššej úrovne okrem <C>properties</C> a{" "}
          <C>youtube_url</C> pridá upozornenie „Neznáme pole“, ktoré daný kľúč pomenuje.
        </P>
      </Section>

      <Section title="Časté chyby">
        <P>Tieto metadáta majú šesť typických problémov a získajú 20%, iba za názov:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Čo validátor hlási a ako to opraviť"
          head={["Hlásenie", "Oprava"]}
          rows={[
            [<C key="m">Chýba povinné pole: &apos;description&apos;</C>, "Pridajte reťazec s popisom"],
            [<C key="m">&apos;image&apos; by malo používať ipfs://, https://, ar:// alebo data: URI</C>, <>Holý CID nie je URI; napíšte <C>ipfs://Qm...</C></>],
            [<C key="m">Atribútu 0 chýba &apos;trait_type&apos;</C>, "Pomenujte vlastnosť (atribúty sa počítajú od 0)"],
            [<C key="m">Atribút 1 má neplatný &apos;display_type&apos;: integer</C>, <>Pre číselné vlastnosti použite <C>number</C></>],
            [<C key="m">&apos;background_color&apos; by mala byť 6-znaková hex farba (bez #)</C>, <>Napíšte <C>0F172A</C></>],
            [<C key="m">Neznáme pole: &apos;edition&apos; (nemusí sa zobraziť na všetkých platformách)</C>, "Presuňte vlastné dáta do attributes, alebo to ignorujte, ak je to zámer"],
          ]}
        />
        <P>Vedzte, ktoré kontroly nástroj nerobí:</P>
        <List>
          <Item>
            Polia ERC-1155, napríklad <C>decimals</C> a <C>localization</C>, sa hlásia ako
            neznáme.
          </Item>
          <Item>
            Nástroj neotvára URL obrázka ani animácie, takže nefunkčný odkaz prejde.
          </Item>
        </List>
      </Section>

      <Section title="Načítanie z URI a súkromie">
        <P>
          V režime URI sa URI <C>ipfs://</C> prepíše na <C>https://ipfs.io/ipfs/</C> plus zvyšok
          cesty; akákoľvek iná hodnota sa načíta tak, ako je zadaná. <C>ar://</C> sa neprepisuje,
          preto namiesto neho použite URL <C>https://arweave.net/</C>. Chyba servera sa hlási
          napríklad ako <C>HTTP 404: Not Found</C>. Požiadavka pochádza z vášho prehliadača, takže
          server musí povoľovať cross-origin požiadavky a tento server (alebo ipfs.io) uvidí vašu
          IP adresu aj URL. URI <C>data:application/json;base64,...</C> dekódujte pomocou{" "}
          <ToolLink id="base64-text" locale="sk">
            Base64 dekodéra
          </ToolLink>{" "}
          a vložte JSON.
        </P>
        <P>
          V režime JSON nič neopustí váš prehliadač. Ak chcete JSON najprv upraviť, použite{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovač
          </ToolLink>
          ; na vytvorenie URI a data URI pre hotové metadáta pozrite{" "}
          <ToolLink id="token-uri-generator" locale="sk">
            generátor token URI
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aké polia potrebujú NFT metadáta?",
      answer:
        "ERC-721 a ERC-1155 opisujú name, description a image. Marketplacy navyše čítajú zo štandardu metadát OpenSea attributes (pole trait_type a value), external_url, animation_url a background_color. Validátor vyžaduje name, description a image (alebo image_data, surové SVG, keď image chýba) a zvyšok boduje.",
    },
    {
      question: "Prečo je moje skóre pod 100%, aj keď nie sú žiadne chyby?",
      answer:
        "Skóre pridáva body za každé pole, ktoré je prítomné a prejde svojou kontrolou: po 20 za name, description a image, 15 za attributes, po 10 za external_url a animation_url a 5 za background_color. Chýbajúce voliteľné polia znížia skóre bez toho, aby spôsobili chyby, a pole, ktoré neprejde kontrolou, nezíska žiadne body.",
    },
    {
      question: "Má obrázok používať ipfs:// alebo https://?",
      answer:
        "Prijímajú sa obe možnosti. ipfs:// viaže obrázok na hash jeho obsahu a funguje s ľubovoľnou IPFS bránou, a preto ho väčšina kolekcií používa. URL https:// závisí od toho, či daný server zostane online. Holý CID bez ipfs:// sa odmietne.",
    },
    {
      question: "Prečo background_color s # dá upozornenie?",
      answer:
        "Štandard OpenSea definuje background_color ako šesť hexadecimálnych znakov bez úvodného #, napríklad 0F172A.",
    },
    {
      question: "Dokáže overiť metadáta priamo z môjho kontraktu?",
      answer:
        "Nie priamo: kontrakt nevolá. Prečítajte tokenURI(tokenId) pomocou block explorera alebo cast call a potom vložte URI v režime Vstup URI. Pri data: URI, ktoré vracajú on-chain metadáta, dekódujte časť v base64 a vložte JSON.",
    },
  ],
};
