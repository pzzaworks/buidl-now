import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Overovač podpisov Etherea (personal_sign)",
  features: [
    "Obnoví adresu podpisovateľa z podpisu správy EIP-191 personal_sign",
    "Voliteľné porovnanie s očakávanou adresou podpisovateľa",
    "Prijíma 65-bajtové podpisy s v ako 27/28 alebo 0/1 a 64-bajtové kompaktné podpisy EIP-2098",
    "Zrozumiteľné chybové hlásenia pre chybné podpisy a neplatné očakávané adresy",
    "Viacriadkové správy, napríklad text Sign-In with Ethereum",
    "Beží v prehliadači pomocou recoverMessageAddress z viem, bez sieťovej požiadavky",
  ],
  body: (
    <>
      <Section title="Overte podpísanú správu">
        <P>
          Vložte presný text, ktorý bol podpísaný, do poľa <strong>Pôvodná správa</strong> a
          podpis do poľa <strong>Podpis (65 alebo 64 bajtov hex)</strong>, potom stlačte{" "}
          <strong>Overiť podpis</strong>. Nástroj obnoví adresu, ktorá podpis vytvorila, a zobrazí
          ju v poli <strong>Obnovená adresa podpisujúceho</strong>.
        </P>
        <P>
          Ak vyplníte aj <strong>Očakávaná adresa podpisujúceho (voliteľné)</strong>, nástroj
          skontroluje, či ide o platnú adresu, porovná obe adresy bez ohľadu na veľkosť písmen a
          zobrazí <strong>Podpis zodpovedá očakávanej adrese</strong> alebo{" "}
          <strong>Podpis nezodpovedá očakávanej adrese</strong>. Výsledky sa zmenia, až keď znova
          stlačíte tlačidlo; <strong>Obnoviť</strong> vymaže všetky polia.
        </P>
        <P>
          Vyskúšajte to s podpisom vytvoreným demo súkromným kľúčom{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. Je to
          triviálne uhádnuteľný demo kľúč, ktorým môže podpisovať ktokoľvek, takže jeho adresa
          nesmie nikdy držať prostriedky:
        </P>
        <Pre label="Príklad">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Čo sa podpisuje: EIP-191 personal_sign">
        <P>
          Nástroj kontroluje podpisy vytvorené pomocou <C>personal_sign</C> (vo viem{" "}
          <C>signMessage</C>, v ethers <C>signer.signMessage</C>). Tie sa riadia verziou{" "}
          <C>0x45</C> štandardu{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: peňaženka nepodpisuje
          priamo váš text, ale hash Keccak-256 jeho verzie s prefixom.
        </P>
        <Pre label="EIP-191 verzia 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          Dĺžka je počet bajtov v UTF-8, zapísaný v desiatkovej sústave. Prefix zabraňuje tomu,
          aby podpísaná správa bola niekedy platnou transakciou. Z hashu a podpisu dá obnovenie
          ECDSA na krivke <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> verejný
          kľúč a z neho adresu.
        </P>
        <SubSection title="Obnovenie vždy vráti adresu">
          <P>
            Obnovenie ECDSA nezlyhá, keď je správa nesprávna; vráti inú adresu. Stačí medzera na
            konci alebo malé písmeno:
          </P>
          <Table
            head={["Správa", "Obnovená adresa"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (medzera na konci)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Samotná obnovená adresa teda nič nedokazuje. Vždy vyplňte očakávanú adresu alebo
            výsledok sami porovnajte s účtom, ktorý očakávate.
          </P>
        </SubSection>
      </Section>

      <Section title="Prijímané formáty a chybové hlásenia">
        <List>
          <Item>
            <strong>Podpis:</strong> 65 bajtov ako 130 hex znakov, najprv r, potom s, potom v. v
            môže byť 27/28 (<C>1b</C>/<C>1c</C>) alebo 0/1. Podpis s vysokým s sa prijme a obnoví
            toho istého podpisovateľa, hoci ho mnohé kontrakty odmietajú. Prefix <C>0x</C> je
            voliteľný a medzery či zalomenia riadkov okolo podpisu sa ignorujú.
          </Item>
          <Item>
            <strong>Kompaktné podpisy:</strong> 64 bajtov (128 hex znakov) sa čítajú ako kompaktný
            podpis <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, r a za ním{" "}
            <C>yParityAndS</C>, kde najvyšší bit druhého slova je parita y. Pod obnovenou adresou
            nástroj uvedie{" "}
            <C>
              Prečítané ako 64-bajtový kompaktný podpis EIP-2098: parita Y pochádza z najvyššieho
              bitu druhých 32 bajtov.
            </C>{" "}
            <C>Hello World!</C> podpísané demo kľúčom má kompaktnú podobu{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            a obnoví <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Očakávaná adresa:</strong> musí byť platná adresa. Malé písmená fungujú, ale
            adresa so zmiešanými veľkými a malými písmenami s pokazeným kontrolným súčtom EIP-55
            alebo akýkoľvek iný neplatný text sa odmietne hlásením{" "}
            <C>
              Očakávaná adresa podpisovateľa nie je platná adresa. Použite 0x a 40 hex znakov; pri
              zmiešaných veľkých a malých písmenách musí sedieť kontrolný súčet EIP-55.
            </C>
          </Item>
        </List>
        <P>Čokoľvek iné zobrazí namiesto výsledku chybu:</P>
        <Table
          head={["Vstup", "Chyba"]}
          rows={[
            ["Prázdna správa", <C key="e">Zadajte správu, ktorá bola podpísaná.</C>],
            ["Prázdny podpis", <C key="e">Zadajte podpis.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">Podpis nie je hexadecimálny reťazec.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                Podpis musí mať 65 bajtov (130 hex znakov) alebo byť 64-bajtový kompaktný podpis
                EIP-2098 (128 hex znakov), no má 4 hex znakov.
              </C>,
            ],
            [
              "v = 37 (hodnota z transakcie EIP-155)",
              <C key="e">
                Nepodporovaná hodnota v 37: podpis správy používa 27 alebo 28 (prípadne 0 alebo 1).
              </C>,
            ],
            [
              "r alebo s mimo rádu krivky",
              <span key="e">
                <C>Podpisovateľa sa nepodarilo obnoviť:</C> a za tým dôvod
              </span>,
            ],
          ]}
        />
        <P>
          Ak sa chcete pozrieť na časti podpisu,{" "}
          <ToolLink id="ecdsa-signature" locale="sk">
            parser podpisov ECDSA
          </ToolLink>{" "}
          ho rozdelí na r, s a v.
        </P>
        <SubSection title="Správy sú vždy text">
          <P>
            Pole správy sa hashuje ako text v UTF-8, bajt po bajte, vrátane zalomení riadkov.
            Správa ako <C>0x1234</C> je týchto šesť znakov, nie dva bajty. Ak aplikácia podpísala
            surové bajty (<C>signMessage({"{ message: { raw } }"})</C> z viem), nástroj obnoví
            inú adresu: pre bajty <C>0x1234</C> podpísané demo kľúčom zobrazí{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Čo tento nástroj neoveruje">
        <List>
          <Item>
            <strong>Typované dáta EIP-712</strong> (<C>eth_signTypedData_v4</C>, permity,
            objednávky). Hash sa skladá inak; vypočítajte ho pomocou{" "}
            <ToolLink id="eip712-hasher" locale="sk">
              kalkulačky hashu EIP-712
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Podpisy nad surovým 32-bajtovým hashom</strong> bez prefixu EIP-191.
          </Item>
          <Item>
            <strong>Peňaženky so smart kontraktom</strong>, napríklad Safe. Tie sa overujú on-chain
            cez <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C>, čo vyžaduje volanie RPC. Tento nástroj funguje offline, takže
            podpis kontraktovej peňaženky sa neobnoví na adresu peňaženky.
          </Item>
          <Item>
            <strong>Pravidlá Sign-In with Ethereum.</strong> Správa SIWE je obyčajný text pre{" "}
            <C>personal_sign</C>, takže nástroj dokáže obnoviť jej podpisovateľa, ak vložíte celú
            správu so zalomeniami riadkov, ale nekontroluje doménu, nonce ani expiráciu.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Súkromie">
        <P>
          Obnovenie beží vo vašom prehliadači pomocou <C>recoverMessageAddress</C> z viem.
          Nástroj neposiela žiadnu sieťovú požiadavku a nič neukladá. Podpis prezrádza verejný
          kľúč podpisovateľa, ale nie súkromný kľúč, takže jeho kontrolou tu neodhalíte nič
          tajné.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako overiť podpísanú správu v Ethereu?",
      answer:
        "Vložte presnú správu a 65-bajtový podpis (alebo 64-bajtový kompaktný podpis EIP-2098), pridajte adresu, ktorú očakávate, a stlačte Overiť podpis. Nástroj obnoví podpisovateľa z hashu EIP-191 personal_sign a povie vám, či zodpovedá očakávanej adrese.",
    },
    {
      question: "Prečo sa obnovená adresa nezhoduje?",
      answer:
        "Najčastejšie sa správa líši o znak, medzeru alebo zalomenie riadku, a preto obnovenie vráti inú adresu. Ďalšie príčiny sú podpis nad typovanými dátami EIP-712 alebo surovými bajtmi, prípadne peňaženka so smart kontraktom; nič z toho tento nástroj neoveruje.",
    },
    {
      question: "Aké formáty podpisov overovač prijíma?",
      answer:
        "65-bajtový podpis r, s, v s hodnotou v 27, 28, 0 alebo 1, alebo 64-bajtový kompaktný podpis EIP-2098. Prefix 0x je voliteľný a okolité biele znaky sa ignorujú. Akákoľvek iná dĺžka, nehexadecimálny znak alebo iná hodnota v zobrazí chybu, ktorá povie, čo je zle.",
    },
    {
      question: "Dokáže tento nástroj overiť podpisy EIP-712 alebo peňaženiek so smart kontraktom?",
      answer:
        "Nie. Spracúva iba podpisy personal_sign (EIP-191) z bežných účtov. Typované dáta používajú iný hash a kontraktové peňaženky sa overujú on-chain cez EIP-1271.",
    },
  ],
};
