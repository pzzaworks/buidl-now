import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di token URI per NFT",
  features: [
    "CIDv1 IPFS calcolato dallo SHA-256 dei tuoi metadati, con gli URL dei gateway",
    "Segnaposto ar:// in formato Arweave e data URI Base64 (data:application/json;base64)",
    "I pulsanti Tipo di storage passano dall'output IPFS a quello Arweave a quello data URI",
    "Codifica UTF-8, così lettere accentate ed emoji restano intatte",
    "Controlla che il JSON sia analizzabile e contenga name, description e image",
    "Pulsanti di copia su ogni output",
  ],
  body: (
    <>
      <Section title="Cosa produce il generatore">
        <P>
          Incolla i tuoi metadati in <strong>JSON dei metadati NFT</strong> e premi{" "}
          <strong>Genera URI</strong>. Il JSON deve essere analizzabile e contenere <C>name</C>,{" "}
          <C>description</C> e <C>image</C>, altrimenti ottieni «Formato JSON non valido» o «I
          metadati devono includere almeno: name, description e image». Lo strumento formatta il
          JSON con un&apos;indentazione di 2 spazi, lo mostra come{" "}
          <strong>Anteprima dei metadati</strong> e calcola ogni output da quegli esatti byte
          (UTF-8, senza a capo finale). I pulsanti <strong>Tipo di storage</strong> scelgono quale
          output viene mostrato:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: l&apos;URI <C>ipfs://</C>, il CID e gli URL dei gateway su
            ipfs.io, dweb.link, Pinata e 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: un URI <C>ar://</C> e il suo URL{" "}
            <C>https://arweave.net/</C>.
          </Item>
          <Item>
            <strong>Data URI</strong>: i metadati stessi come <strong>Data URI Base64</strong>.
          </Item>
        </List>
        <P>
          Cambiare tipo dopo la generazione non richiede una nuova esecuzione. Tutto viene
          calcolato nel tuo browser, e lo strumento lo dice: «Calcolato localmente nel browser: non
          viene caricato né fissato nulla.» Per questi metadati:
        </P>
        <Pre label="Input">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Output">{`
URI ipfs://       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Data URI Base64   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Come vengono calcolati gli identificatori">
        <P>
          Il CID è un CIDv1 con codec <C>raw</C> e un multihash SHA-256, scritto in base32 (inizia
          con <C>bafkrei</C>). È quello che restituisce <C>ipfs add --cid-version=1</C> per un file
          fino a 256 KiB, il che copre quasi tutti i file di metadati: lo strumento restituisce{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> per un file vuoto, lo
          stesso valore che dà IPFS. Un servizio di pinning può comunque restituire un CID diverso
          per lo stesso file quando usa CIDv0 (<C>Qm...</C>), racchiude il file in un nodo UnixFS o
          lo suddivide in blocchi in modo diverso, quindi nel contratto metti il CID restituito dal
          tuo servizio. Un URL di gateway funziona solo dopo che il file è stato fissato (pinned) da
          qualche parte.
        </P>
        <P>
          Il valore Arweave è solo un segnaposto nel formato corretto: 43 caratteri base64url dello
          SHA-256 dei metadati. Un vero ID di transazione Arweave è l&apos;hash della transazione di
          caricamento firmata, quindi esiste solo dopo il caricamento; sostituisci il segnaposto con
          quell&apos;ID. Poiché entrambi i valori derivano da un vero hash, qualsiasi modifica al
          JSON, anche il solo riordino di caratteri, produce identificatori diversi.
        </P>
      </Section>

      <Section title="Formati dei token URI">
        <P>
          Un token URI è la stringa restituita da <C>tokenURI(tokenId)</C> in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (o da <C>uri(id)</C> in{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Punta al JSON dei
          metadati, e wallet e marketplace lo recuperano da lì.
        </P>
        <Table
          caption="Schemi dei token URI"
          head={["Schema", "Forma", "Da dove proviene l'identificatore"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>L&apos;hash del contenuto: un CIDv0 inizia con <C>Qm</C> (46 caratteri base58), un CIDv1 con <C>bafy</C> per un file o una directory UnixFS e con <C>bafkrei</C> per un blocco raw</>,
            ],
            ["Gateway IPFS", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Qualsiasi gateway HTTP che serve lo stesso CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "L'ID di 43 caratteri della transazione di caricamento; servito su https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "I metadati stessi, codificati nell'URI"],
          ]}
        />
        <P>
          Un CID viene calcolato dai byte del file, quindi cambiare un solo byte del JSON lo
          cambia; vedi{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">l&apos;indirizzamento al contenuto nella documentazione di IPFS</Ext>
          . Il contenuto è raggiungibile solo dopo averlo aggiunto con <C>ipfs add</C>, un nodo
          IPFS locale o un servizio di pinning. Un ID Arweave deriva dal caricamento su{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. I data URI seguono la{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Usare il data URI on-chain">
        <P>
          Il data URI è il base64 del JSON così come lo mostra l&apos;anteprima, indentato con 2
          spazi. Un contratto può restituirlo direttamente, il che mantiene i metadati on-chain al
          costo del gas di storage. La maggior parte delle collezioni on-chain costruisce invece la
          stringa dentro <C>tokenURI</C> anziché memorizzarla:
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
          La formattazione leggibile aggiunge byte che paghi on-chain; minifica il JSON con il{" "}
          <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> se lo memorizzi.
          Per i file ospitati su IPFS, lo schema abituale è un URI di base come{" "}
          <C>ipfs://&lt;CID&gt;/</C> più l&apos;ID del token, che è ciò che fa <C>ERC721</C> di
          OpenZeppelin quando fai l&apos;override di <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Casi limite">
        <List>
          <Item>
            <strong>Testo non ASCII.</strong> Il data URI codifica il JSON come UTF-8 prima del
            base64, quindi un nome come <C>Café 🚀</C> viene decodificato senza modifiche. Il CID e
            il segnaposto Arweave vengono calcolati dagli stessi byte UTF-8.
          </Item>
          <Item>
            <strong>Limiti di frequenza dei gateway.</strong> I gateway pubblici come ipfs.io e
            dweb.link limitano l&apos;uso intensivo e rispondono con HTTP 429. I provider di pinning
            offrono i propri gateway dedicati.
          </Item>
          <Item>
            <strong>Gateway nei contratti.</strong> Memorizza URI <C>ipfs://</C>, non URL di
            gateway. Un gateway può sparire, mentre qualsiasi client può risolvere un URI{" "}
            <C>ipfs://</C> tramite il gateway di cui si fida.
          </Item>
          <Item>
            <strong>Pinning.</strong> I contenuti IPFS restano disponibili solo finché qualche nodo
            li conserva. Fissa (pin) i tuoi metadati e le tue immagini con un servizio o con un tuo
            nodo.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          Tutto viene eseguito nel tuo browser: lo strumento codifica il JSON localmente, non fa
          nessuna richiesta di rete e non carica nulla su IPFS o Arweave. Prima di caricare i file
          reali, controlla il JSON con il{" "}
          <ToolLink id="nft-metadata-validator" locale="it">validatore di metadati NFT</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Il CID di questo strumento è un vero hash IPFS?",
      answer:
        "È un vero CIDv1 (codec raw, SHA-256) dei metadati così come li mostra l'anteprima, calcolato nel tuo browser, e corrisponde a ciò che ipfs add --cid-version=1 restituisce per un file fino a 256 KiB. Non viene caricato né fissato nulla, e un servizio di pinning che usa CIDv0 o altre impostazioni restituisce un CID diverso per lo stesso file, quindi usa il CID che ti dà il tuo servizio. Il valore Arweave è solo un segnaposto formattato correttamente finché non carichi il file.",
    },
    {
      question: "Qual è il formato di un token URI per NFT?",
      answer:
        "Di solito ipfs://<CID>/<file>, un URL https://, ar://<transaction ID> per Arweave, oppure data:application/json;base64,<base64 JSON> per i metadati memorizzati on-chain. La funzione tokenURI(tokenId) del contratto restituisce quella stringa e i client recuperano il JSON da lì.",
    },
    {
      question: "Come memorizzo i metadati di un NFT interamente on-chain?",
      answer:
        "Restituisci un data URI da tokenURI: codifica in base64 il JSON dei metadati e anteponi data:application/json;base64,. Di solito i contratti costruiscono il JSON in tokenURI e lo codificano con una libreria Base64 come quella di OpenZeppelin, invece di memorizzare una stringa fissa.",
    },
    {
      question: "Il data URI supporta lettere accentate ed emoji?",
      answer:
        "Sì. Lo strumento codifica il JSON in byte UTF-8 prima del base64, quindi qualsiasi testo Unicode viene decodificato senza modifiche. Il testo JSON è UTF-8 per definizione (RFC 8259), ed è ciò che si aspettano i client che decodificano l'URI.",
    },
  ],
};
