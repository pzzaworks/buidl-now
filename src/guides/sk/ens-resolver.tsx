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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Resolver ENS názvov",
  features: [
    "Preloží názov .eth alebo subname na jeho Ethereum adresu na mainnete",
    "Normalizácia názvu podľa ENSIP-15 pred kontrolou .eth a vyhľadaním",
    "Zrozumiteľná chyba s uvedením dôvodu pri názvoch, ktoré neprejdú normalizáciou",
    "Vyhľadávanie cez Universal Resolver, ktorý zvládne aj wildcard subnames",
    "Záložné prepínanie medzi tromi verejnými Ethereum RPC endpointmi",
    "Voliteľná vlastná RPC URL, na ktorú sa dopytuje priamo prehliadač so zapnutým CCIP-Read",
    "Výsledok s checksumom podľa EIP-55 a tlačidlom na kopírovanie",
  ],
  body: (
    <>
      <Section title="Preložte ENS názov na adresu">
        <P>
          Napíšte názov, napríklad <C>vitalik.eth</C>, do poľa <strong>ENS názov</strong> a
          stlačte <strong>Preložiť adresu</strong>. Nástroj prečíta záznam Ethereum adresy daného
          názvu na mainnete a zobrazí ho v poli <strong>Preložená Ethereum adresa</strong> vo
          forme s checksumom podľa EIP-55, pripravený na skopírovanie. Pre <C>vitalik.eth</C> je
          to <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          Odpoveď sú živé dáta: je to adresa, ktorú vlastník názvu práve teraz nastavil v
          resolveri, a vlastník ju môže kedykoľvek zmeniť. Tesne pred odoslaním prostriedkov
          preložte názov znova a porovnajte celú adresu, nie iba niekoľko prvých a posledných
          znakov.
        </P>
        <P>
          Nástroj robí iba doprednú rezolúciu: z názvu na Ethereum adresu. Nevyhľadáva primárny
          názov adresy (reverznú rezolúciu), avatary, textové záznamy ani adresy pre iné chainy.
        </P>
      </Section>

      <Section title="Ako funguje rezolúcia ENS">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> ukladá názvy v
          registry kontrakte na Ethereum mainnete. Každý názov ukazuje na resolver kontrakt a
          resolver drží záznamy: Ethereum adresu, adresy na iných chainoch, textové záznamy a tak
          ďalej. Názov sa na chaine identifikuje svojím namehashom, rekurzívnym keccak256 jeho
          labelov, takže na presnom zápise každého labelu záleží.
        </P>
        <P>
          Nástroj používa funkciu <C>getEnsAddress</C> z knižnice viem, ktorá pošle jedno volanie
          na{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Tento kontrakt nájde správny resolver pre daný názov, vrátane wildcard resolvera
          nadradeného názvu (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) pre
          subnames, ktoré nemajú vlastný záznam, a vráti záznam adresy.
        </P>
        <SubSection title="Normalizácia názvu (ENSIP-15)">
          <P>
            Pred vyhľadaním sa názov normalizuje podľa{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, teda podľa tých istých
            pravidiel, aké používa aplikácia ENS a peňaženky. Normalizácia prevedie písmená na
            malé a ekvivalentné znaky zjednotí do jedného tvaru, takže <C>Vitalik.eth</C> aj{" "}
            <C> vitalik.eth </C> sa preložia ako <C>vitalik.eth</C> a <C>nick.ETH</C> ako{" "}
            <C>nick.eth</C>: prípona <C>.eth</C> sa kontroluje až po normalizácii. Názvy, ktoré sa
            nedajú normalizovať, nemožno nikdy zaregistrovať, preto ich nástroj odmietne bez
            sieťovej požiadavky a ukáže dôvod, napríklad{" "}
            <C>Neplatný názov ENS, normalizácia ENSIP-15 zlyhala: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Vstup", "Normalizovaný", "Prečo"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Písmená sa prevedú na malé"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Na malé písmená sa prevedie aj prípona"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Podčiarkovník je povolený na začiatku labelu"],
              [<C key="i">a_b.eth</C>, "Neplatný", <>Kdekoľvek inde nie: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Neplatný", <>Prázdny label: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Neplatný", <>Medzery nie sú povolené: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Offchain názvy (CCIP-Read)">
          <P>
            Niektoré názvy držia svoje záznamy mimo mainnetu: resolver odpovie chybou{" "}
            <C>OffchainLookup</C> podľa{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>, ktorá
            klientovi povie, ktorej gateway URL sa má opýtať. Takto fungujú napríklad názvy pod{" "}
            <C>base.eth</C>. Predvolené vyhľadávanie beží na serveri a tieto gateway URL
            nenasleduje, takže takýto názov zlyhá s hlásením{" "}
            <strong>Nepodarilo sa preložiť ENS názov</strong>. Na jeho preloženie pridajte vlastnú
            RPC URL (pozri nižšie): toto vyhľadávanie beží vo vašom prehliadači so zapnutým
            CCIP-Read.
          </P>
        </SubSection>
      </Section>

      <Section title="Použite vlastný RPC endpoint">
        <P>
          Otvorte <strong>Rozšírené nastavenia</strong> a vložte endpoint Ethereum mainnetu do
          poľa <strong>Vlastná RPC URL (voliteľné)</strong>, napríklad endpoint od vášho
          poskytovateľa nodov s vaším API kľúčom. S vlastnou URL nástroj vôbec nepoužije svoju
          serverovú cestu: váš prehliadač pošle požiadavku priamo na váš endpoint, nasleduje
          vyhľadávania cez gateway CCIP-Read a vzdá to po 10-sekundovom časovom limite a jednom
          opakovaní. Endpoint musí byť RPC pre Ethereum mainnet, pretože ENS názvy žijú na
          mainnete; endpoint testnetu alebo L2 ich nepreloží. Váš prehliadač ho musí mať povolené
          volať, takže endpoint, ktorý blokuje cross-origin požiadavky, zobrazí{" "}
          <strong>Nepodarilo sa preložiť ENS názov</strong>.
        </P>
      </Section>

      <Section title="Chybové hlásenia a ich význam">
        <Table
          head={["Hlásenie", "Príčina"]}
          rows={[
            ["Zadajte ENS názov", "Pole je prázdne."],
            [
              "ENS názov musí končiť na .eth",
              <>
                Normalizovaný názov nekončí na <C>.eth</C>, napríklad <C>vitalik.com</C> alebo len{" "}
                <C>vitalik</C>. DNS názvy ako <C>.com</C> alebo <C>.xyz</C> nie sú podporované.
                Na veľkosti písmen nezáleží: <C>nick.ETH</C> sa prijme.
              </>,
            ],
            [
              "Neplatný názov ENS, normalizácia ENSIP-15 zlyhala: ...",
              "Názov obsahuje znak alebo label, ktorý ENSIP-15 nepovoľuje; dôvod nasleduje za dvojbodkou. Neodošle sa žiadna požiadavka.",
            ],
            [
              "Názov ENS je príliš dlhý (najviac 253 znakov)",
              "Názov je dlhší, než môže byť DNS názov. Neodošle sa žiadna požiadavka.",
            ],
            [
              "ENS názov sa nenašiel alebo nie je registrovaný",
              "Názov nemá záznam Ethereum adresy alebo nie je zaregistrovaný.",
            ],
            [
              "Nepodarilo sa preložiť ENS názov",
              "Všetky RPC endpointy zlyhali alebo vypršal ich časový limit, vlastné RPC nebolo dostupné, alebo názov potrebuje offchain vyhľadávanie (CCIP-Read) a vlastné RPC nie je nastavené.",
            ],
          ]}
        />
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Dôvera v podobne vyzerajúci názov.</strong> Normalizácia zjednotí ekvivalentné
            znaky, ale nepovie vám, či názov, ktorý vám niekto poslal, je ten, ktorý ste mali na
            mysli. Skontrolujte pravopis a preloženú adresu porovnajte so zdrojom, ktorému
            dôverujete.
          </Item>
          <Item>
            <strong>Predpoklad, že adresa je trvalá.</strong> Vlastník názvu alebo jeho
            nadradeného názvu ho môže presmerovať inam a názov, ktorému vypršala platnosť, môže
            zaregistrovať niekto nový.
          </Item>
          <Item>
            <strong>Zámena záznamu adresy s vlastníkom.</strong> Adresa, na ktorú sa názov
            preloží, je záznam, ktorý nastavuje vlastník; nemusí to byť jeho vlastná peňaženka.
          </Item>
          <Item>
            <strong>Očakávanie reverznej rezolúcie.</strong> To, že sa názov preloží na adresu,
            neznamená, že si táto adresa nastavila daný názov ako svoj primárny názov.
          </Item>
        </List>
      </Section>

      <Section title="Súkromie: tento nástroj posiela sieťové požiadavky">
        <P>
          Preloženie názvu potrebuje dáta z Etherea, preto tento nástroj, na rozdiel od väčšiny
          nástrojov Buidl Now!, nebeží iba vo vašom prehliadači:
        </P>
        <List>
          <Item>
            <strong>Bez vlastného RPC</strong> pošle váš prehliadač názov na serverovú cestu
            Buidl Now!, ktorá sa dopytuje verejných Ethereum RPC endpointov (PublicNode, 1RPC a
            dRPC, v tomto poradí), kým niektorý neodpovie. Títo poskytovatelia vidia názov ako
            súčasť volania <C>eth_call</C>. Cesta nikdy neprijme RPC URL z požiadavky a
            nenasleduje gateway CCIP-Read.
          </Item>
          <Item>
            <strong>S vlastným RPC</strong> nejde nič cez server Buidl Now!: váš prehliadač volá
            priamo váš endpoint a pri offchain názvoch aj gateway URL, na ktorú ukazuje resolver
            názvu. Váš API kľúč zostáva vo vašom prehliadači.
          </Item>
        </List>
      </Section>

      <Section title="Rezolúcia ENS názvov v kóde">
        <P>Vyhľadávanie v nástroji je štandardné volanie viem:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          V ethers v6 vráti tú istú adresu <C>provider.resolveName(&quot;vitalik.eth&quot;)</C>.
          Používateľský vstup vždy normalizujte pred hashovaním alebo preložením názvu, inak sa
          namehash nezhoduje so zaregistrovaným.
        </P>
        <P>
          Na kontrolu vloženej adresy použite nástroj{" "}
          <ToolLink id="address-checksum" locale="sk">
            Kontrolný súčet adresy
          </ToolLink>
          . Ak chcete overiť, že podpísaná správa pochádza z preloženej adresy, použite{" "}
          <ToolLink id="signature-verifier" locale="sk">
            overovač podpisov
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
      question: "Ako nájdem Ethereum adresu ENS názvu?",
      answer:
        "Napíšte názov .eth do resolvera a stlačte Preložiť adresu. Nástroj normalizuje názov podľa ENSIP-15, opýta sa ENS Universal Resolvera na Ethereum mainnete na jeho záznam Ethereum adresy a zobrazí adresu s checksumom. Pre vitalik.eth je to 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Prečo môj ENS názov hlási, že sa nenašiel?",
      answer:
        "Názov nemá záznam Ethereum adresy alebo nie je zaregistrovaný. Zaregistrovaný názov, ktorého vlastník nikdy nenastavil záznam adresy, tiež vráti, že sa nenašiel. Názov so znakmi, ktoré neprejdú normalizáciou ENSIP-15, napríklad s medzerou alebo podčiarkovníkom, ktorý nie je na začiatku labelu, namiesto toho dostane samostatnú chybu Neplatný názov ENS aj s dôvodom.",
    },
    {
      question: "Prečo sa base.eth a iné offchain názvy nedajú preložiť?",
      answer:
        "Ich záznamy žijú mimo mainnetu a načítavajú sa cez gateway CCIP-Read podľa EIP-3668. Predvolené serverové vyhľadávanie nástroja gateway URL nenasleduje, preto pridajte RPC URL pre Ethereum mainnet v Rozšírených nastaveniach: toto vyhľadávanie beží vo vašom prehliadači so zapnutým CCIP-Read.",
    },
    {
      question: "Posiela ENS resolver môj dopyt na server?",
      answer:
        "Bez vlastného RPC áno: názov ide na serverovú cestu Buidl Now!, ktorá sa dopytuje verejných poskytovateľov Ethereum RPC. S vlastnou RPC URL sa váš prehliadač dopytuje priamo tohto endpointu a cez server Buidl Now! nejde nič.",
    },
    {
      question: "Môže sa adresa ENS názvu zmeniť?",
      answer:
        "Áno. Adresa je záznam, ktorý môže vlastník názvu kedykoľvek aktualizovať, a názov, ktorému vypršala platnosť, môže zaregistrovať niekto iný. Tesne pred odoslaním prostriedkov preložte názov znova.",
    },
  ],
};
