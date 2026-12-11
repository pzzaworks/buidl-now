import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Súkromný kľúč na adresu Ethereum",
  features: [
    "Odvodí adresu Ethereum s checksumom zo súkromného kľúča secp256k1",
    "Prijíma 64 hex znakov s predponou 0x aj bez nej",
    "Maskované pole pre kľúč",
    "Generuje náhodný 32-bajtový kľúč pomocou crypto.getRandomValues",
    "Vysvetlí neplatný formát a kľúče mimo rozsahu",
    "Beží v prehliadači bez sieťovej požiadavky",
  ],
  body: (
    <>
      <Section title="Zistite adresu súkromného kľúča">
        <P>
          Vložte súkromný kľúč do poľa <strong>Súkromný kľúč (hex)</strong> a stlačte{" "}
          <strong>Previesť na adresu</strong>. Adresa sa zobrazí v poli{" "}
          <strong>Verejná adresa</strong>, v tvare s checksumom EIP-55 a s tlačidlom na
          kopírovanie. Pole pre kľúč je poľom pre heslo, takže kľúč je na obrazovke maskovaný.
        </P>
        <P>
          <strong>Vygenerovať náhodný</strong> vyplní pole 32 náhodnými bajtmi z{" "}
          <C>crypto.getRandomValues</C> prehliadača. Neprevedie ich: adresu uvidíte až po
          stlačení <strong>Previesť na adresu</strong>. <strong>Obnoviť</strong> vymaže kľúč aj
          výsledok.
        </P>
        <P>
          Vyskúšajte to s demo kľúčom 1, najmenším platným súkromným kľúčom. Je to triviálne
          uhádnuteľný demo kľúč: podpisovať ním môže ktokoľvek a boty vyprázdnia akékoľvek
          prostriedky poslané na jeho adresu v priebehu sekúnd, takže nikdy nesmie držať
          prostriedky. Používajte ho iba na učenie a testovanie.
        </P>
        <Pre label="Demo kľúč 1 (nikdy naň neposielajte prostriedky)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Ako sa adresa odvodzuje">
        <P>
          Súkromný kľúč Ethereum je 256-bitové číslo <C>k</C> s <C>1 ≤ k &lt; n</C>, kde{" "}
          <C>n</C> je rád krivky{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). Adresa z neho
          vyplýva v troch krokoch:
        </P>
        <List ordered>
          <Item>
            <strong>Verejný kľúč.</strong> Vynásobte generátorový bod krivky číslom <C>k</C>.
            Výsledkom je bod (x, y), zvyčajne zapísaný v nekomprimovanom tvare ako <C>0x04</C>, za
            ktorým nasleduje 32-bajtové x a 32-bajtové y.
          </Item>
          <Item>
            <strong>Hash.</strong> Vypočítajte Keccak-256 zo 64 bajtov x a y, bez predpony{" "}
            <C>0x04</C>.
          </Item>
          <Item>
            <strong>Adresa.</strong> Ponechajte posledných 20 bajtov hashu a zapíšte ich s{" "}
            <ToolLink id="address-checksum" locale="sk">
              checksumom EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Kľúč 1 krok za krokom">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Pri <C>k = 1</C> je verejným kľúčom samotný generátorový bod, a preto sa jeho
          súradnica x, <C>79be667e...</C>, objavuje v špecifikácii secp256k1.
        </P>
        <P>
          Každý krok je jednosmerný. Z kľúča sa dostanete k adrese, ale nie späť: adresa
          neprezradí ani verejný kľúč (kým účet niečo nepodpíše), ani súkromný kľúč. Nástroj robí
          všetky tri kroky pomocou <C>privateKeyToAddress</C> z viem.
        </P>
      </Section>

      <Section title="Čo nástroj prijíma a aké chyby zobrazuje">
        <Table
          head={["Vstup", "Výsledok"]}
          rows={[
            ["64 hex znakov, s 0x alebo bez, s malými alebo veľkými číslicami", "Adresa"],
            ["Prázdne pole", <C key="e">Chyba: Zadajte súkromný kľúč</C>],
            [
              "Nesprávna dĺžka, nehexadecimálny znak, veľká predpona 0X alebo medzera na začiatku",
              <C key="e">
                Chyba: Neplatný formát súkromného kľúča. Musí mať 64 hex znakov (s predponou 0x
                alebo bez nej)
              </C>,
            ],
            ["Nula alebo číslo rovné rádu krivky n či väčšie", "Chyba rozsahu z knižnice, nižšie"],
          ]}
        />
        <P>
          Nie každý 64-znakový hex reťazec je kľúč. Samé nuly alebo akákoľvek hodnota od{" "}
          <C>n</C> po <C>0xff...ff</C> sa odmietne s chybou z podkladovej knižnice secp256k1,
          ktorá vypíše n v desiatkovej sústave:
        </P>
        <Pre label="Kľúč 0x00...00">{`
Error: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          Hexadecimálne je n{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Náhodná
          32-bajtová hodnota padne mimo rozsahu s pravdepodobnosťou približne 1 ku 2
          <sup>128</sup>, takže v praxi na túto chybu narazia iba ručne vytvorené hodnoty.
        </P>
        <SubSection title="Čo neprijíma">
          <P>
            Nástroj berie iba surový kľúč. Seed fráza najprv prechádza odvodením BIP-32; na to
            použite{" "}
            <ToolLink id="multi-chain-address-deriver" locale="sk">
              odvodzovač adries pre viacero reťazcov
            </ToolLink>
            . Šifrované súbory keystore JSON, kľúče Bitcoin WIF a rozšírené kľúče (<C>xprv</C>) nie
            sú podporované a nástroj zobrazuje iba adresu, nie verejný kľúč.
          </P>
        </SubSection>
      </Section>

      <Section title="Bezpečnosť súkromného kľúča">
        <List>
          <Item>
            Kto má kľúč, ovláda účet na každom EVM reťazci. Neexistuje žiadny reset ani zákaznícka
            linka.
          </Item>
          <Item>
            Nikdy nevkladajte kľúč so skutočnými prostriedkami na webovú stránku, ktorú ste
            neauditovali, vrátane tejto. Nástroj beží vo vašom prehliadači a nič neposiela, ale
            rozšírenia prehliadača, správcovia schránky a malvér môžu čítať, čo vložíte.
          </Item>
          <Item>
            Pri skutočnom kľúči odvoďte adresu offline: v kóde s knižnicou ako viem, na počítači,
            ktorému dôverujete, s kľúčom načítaným z prostredia, nie zapísaným v zdrojovom kóde.
          </Item>
          <Item>
            Kľúč napísaný na webovej stránke, v chate, na snímke obrazovky alebo v git commite
            považujte za uniknutý: presuňte prostriedky na nový účet.
          </Item>
          <Item>
            Kľúče z <strong>Vygenerovať náhodný</strong> sú v poriadku pre testovacie účty, ale
            existujú iba na tejto stránke; nič ich neukladá.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Súkromie a súvisiace nástroje">
        <P>
          Odvodenie beží celé vo vašom prehliadači. Nástroj nerobí žiadnu sieťovú požiadavku,
          neukladá kľúč a nevyhľadáva adresu na žiadnom reťazci.
        </P>
        <P>
          Na podpisovanie a overovanie správ s testovacím účtom použite{" "}
          <ToolLink id="signature-verifier" locale="sk">
            overovač podpisov
          </ToolLink>
          . Testovaciu seed frázu vytvoríte pomocou{" "}
          <ToolLink id="mnemonic-generator" locale="sk">
            generátora mnemotechnických fráz BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako získam adresu Ethereum zo súkromného kľúča?",
      answer:
        "Vypočítajte verejný kľúč secp256k1 zo súkromného kľúča, zahashujte jeho 64 bajtov pomocou Keccak-256 a ponechajte posledných 20 bajtov. Nástroj to urobí, keď vložíte 64-znakový hex kľúč a stlačíte Previesť na adresu, a výsledok zapíše v tvare s checksumom EIP-55.",
    },
    {
      question: "Je bezpečné vložiť môj súkromný kľúč do tohto nástroja?",
      answer:
        "Nástroj beží vo vašom prehliadači a nerobí žiadnu sieťovú požiadavku, ale aj tak by ste nikdy nemali vkladať kľúč so skutočnými prostriedkami na žiadnu webovú stránku, ktorú ste neauditovali. Tu používajte testovacie kľúče a skutočné adresy odvodzujte offline pomocou knižnice na dôveryhodnom počítači.",
    },
    {
      question: "Prečo sa môj súkromný kľúč odmieta?",
      answer:
        "Nástroj očakáva presne 64 hex znakov s voliteľnou predponou 0x malými písmenami a bez medzier. Odmietne sa aj kľúč zo samých núl alebo hodnota rovná rádu krivky secp256k1 či väčšia, pretože nejde o platný súkromný kľúč.",
    },
    {
      question: "Dá sa z adresy získať späť súkromný kľúč?",
      answer:
        "Nie. Adresa je koncom reťazca jednosmerných krokov: násobenia na eliptickej krivke a hashu Keccak-256. Ani jeden z nich sa v praxi nedá zvrátiť.",
    },
  ],
};
