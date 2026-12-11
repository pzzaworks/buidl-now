import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Generátor hashov: MD5, SHA-1, SHA-256 a SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 a SHA-512 z toho istého textu naraz",
    "Hashe sa aktualizujú počas písania",
    "Text sa pred hashovaním kóduje ako UTF-8",
    "Výstup v hexe malými písmenami s tlačidlom na kopírovanie pre každý algoritmus",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Hashujte text štyrmi algoritmami naraz">
        <P>
          Píšte alebo vkladajte do poľa <strong>Vstupný text</strong> a štyri polia v časti{" "}
          <strong>Hashe</strong> sa vyplnia už počas písania: MD5, SHA-1, SHA-256 a SHA-512, každý
          v šestnástkovej sústave malými písmenami s vlastným tlačidlom na kopírovanie.{" "}
          <strong>Vygenerovať</strong> prepočíta hashe pre aktuálny text a{" "}
          <strong>Obnoviť</strong> všetko vymaže. Pri prázdnom vstupe sa nezobrazí žiadny hash.
        </P>
        <P>
          Text sa pred hashovaním zakóduje ako UTF-8, čo s reťazcom robí väčšina nástrojov
          príkazového riadku a programovacích jazykov. Nástroj hashuje iba text; nahrávanie súborov
          nemá, takže pre kontrolný súčet stiahnutého súboru použite príkazy uvedené nižšie.
        </P>
        <Pre label="Vstup: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Porovnanie štyroch algoritmov">
        <Table
          caption="Hashovacie algoritmy, ktoré nástroj ponúka"
          head={["Algoritmus", "Veľkosť hashu", "Hex znaky", "Definované v", "Odolnosť voči kolíziám"]}
          rows={[
            [
              "MD5",
              "128 bitov",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Prelomená: kolízie sa dajú vytvoriť na bežnom hardvéri",
            ],
            [
              "SHA-1",
              "160 bitov",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Prelomená: praktické kolízie boli zverejnené",
            ],
            ["SHA-256", "256 bitov", "64", "FIPS 180-4 (SHA-2)", "Žiadny známy praktický útok"],
            ["SHA-512", "512 bitov", "128", "FIPS 180-4 (SHA-2)", "Žiadny známy praktický útok"],
          ]}
        />
        <P>
          MD5 a SHA-1 stále postačujú ako kontrolné súčty proti náhodnému poškodeniu a mnohé
          stránky na sťahovanie a staršie systémy ich zverejňujú. Nie sú však bezpečné tam, kde by
          niekto mohol zostrojiť dva rôzne vstupy s rovnakým hashom, napríklad pri podpisoch alebo
          certifikátoch. Slabiny MD5 opisuje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> a NIST{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            vyraďuje SHA-1
          </Ext>{" "}
          zo všetkých aplikácií. Pre čokoľvek nové zvoľte SHA-256, alebo SHA-512, keď formát či
          protokol vyžaduje dlhší hash.
        </P>
      </Section>

      <Section title="Prečo sa váš hash nezhoduje">
        <P>
          Hash sa úplne zmení, keď sa zmení jediný bajt vstupu, takže nezhoda takmer vždy znamená,
          že vstup nie je bajt po bajte rovnaký. Stačí zmeniť jedno písmeno: SHA-256 z{" "}
          <C>Hello, world!</C> je <C>315f5bdb76d0…</C>, čo sa vôbec nepodobá na{" "}
          <C>dffd6021bb2b…</C> z <C>Hello, World!</C> vyššie. Obvyklí podozriví:
        </P>
        <List>
          <Item>
            <strong>Koncový nový riadok.</strong> <C>echo</C> pridáva zalomenie riadku, takže
            hashuje <C>hello\n</C>, nie <C>hello</C>. V príkazovom riadku použite <C>printf</C>{" "}
            alebo <C>echo -n</C> a skontrolujte, či váš editor nepridal na koniec zalomenie
            riadku.
          </Item>
          <Item>
            <strong>Biele znaky a veľkosť písmen.</strong> Medzera na začiatku alebo na konci,
            tabulátor namiesto medzier alebo iná veľkosť písmen, to všetko sa počíta ako iný
            vstup.
          </Item>
          <Item>
            <strong>Kódovanie znakov.</strong> Tento nástroj hashuje UTF-8, takže <C>é</C> sú dva
            bajty <C>c3 a9</C>. Program, ktorý ten istý text zakóduje ako Latin-1 alebo UTF-16,
            hashuje iné bajty a dostane iný hash.
          </Item>
          <Item>
            <strong>Veľkosť písmen v hexe.</strong> Niektoré nástroje vypisujú hex veľkými
            písmenami. <C>2CF24D…</C> a <C>2cf24d…</C> sú ten istý hash, preto porovnávajte bez
            ohľadu na veľkosť písmen.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          Prvý riadok sa zhoduje s tým, čo nástroj zobrazí pre <C>hello</C>. Druhý je hash{" "}
          <C>hello</C> s novým riadkom.
        </P>
      </Section>

      <Section title="Overenie stiahnutého súboru">
        <P>
          Ak chcete stiahnutý súbor overiť voči zverejnenému kontrolnému súčtu, zahashujte ho
          lokálne a porovnajte. Na macOS a Linuxe spustite <C>shasum -a 256 file.zip</C> (alebo{" "}
          <C>sha256sum file.zip</C>) a vo Windows PowerShell spustite{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Kontrolný súčet z toho istého servera
          ako súbor odhalí iba poškodené stiahnutie; podpísaný kontrolný súčet alebo hash
          zverejnený inde chráni aj pred napadnutým serverom.
        </P>
      </Section>

      <Section title="Heslá týmto nehashujte">
        <P>
          MD5, SHA-1 a funkcie SHA-2 sú navrhnuté tak, aby boli rýchle, čo je presne to, čo pri
          uložených heslách nechcete: útočník s uniknutou tabuľkou môže skúšať miliardy pokusov za
          sekundu a hash bežného hesla bez soli sa dá priamo vyhľadať. Heslá ukladajte pomocou
          pomalej hashovacej funkcie pre heslá so soľou, ako je Argon2id, scrypt alebo bcrypt, ako
          odporúča{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          . Samotné heslo vytvoríte pomocou{" "}
          <ToolLink id="password-generator" locale="sk">
            generátora hesiel
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Hashovanie vo Web3: Keccak-256 nie je SHA-256">
        <P>
          Ethereum hashuje pomocou Keccak-256, pôvodného návrhu Keccak. Líši sa od SHA-256 aj od
          štandardizovaného SHA3-256, takže žiadny z hashov na tejto stránke sa s hashom
          z Etherea nezhoduje. Na to použite{" "}
          <ToolLink id="keccak-hash" locale="sk">
            nástroj Keccak-256 hash
          </ToolLink>
          , prípadne{" "}
          <ToolLink id="function-selector" locale="sk">
            kalkulačku selektorov funkcií
          </ToolLink>{" "}
          a{" "}
          <ToolLink id="event-topic" locale="sk">
            kalkulačku event topicov
          </ToolLink>{" "}
          pre prvé 4 bajty a celý hash signatúry v Solidity.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Hashe sa počítajú vo vašom prehliadači pomocou knižnice crypto-js. Váš text sa
          neposiela na server ani neukladá. Ak namiesto odtlačkov známeho vstupu potrebujete
          náhodné hodnoty,{" "}
          <ToolLink id="random-string-generator" locale="sk">
            generátor náhodných reťazcov
          </ToolLink>{" "}
          vytvorí hex alebo alfanumerické tokeny.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vygenerovať hash SHA-256 online?",
      answer:
        "Napíšte alebo vložte text do poľa Vstupný text. Hash SHA-256 sa zobrazí už počas písania spolu s MD5, SHA-1 a SHA-512 a každý má tlačidlo na kopírovanie.",
    },
    {
      question: "Prečo sa môj hash líši od toho, ktorý vypíše terminál?",
      answer:
        "Zvyčajne preto, že vstup nie je presne rovnaký. echo pridáva koncový nový riadok, preto použite printf alebo echo -n. Hash zmenia aj nadbytočné medzery, iná veľkosť písmen a iné kódovanie textu. Tento nástroj hashuje text ako UTF-8.",
    },
    {
      question: "Je MD5 alebo SHA-1 ešte bezpečný?",
      answer:
        "Oba postačujú na odhalenie náhodného poškodenia, no na oba existujú praktické kolízne útoky, takže ich nepoužívajte pre podpisy, certifikáty ani nič, čo by mohol útočník podvrhnúť. Použite namiesto nich SHA-256 alebo SHA-512.",
    },
    {
      question: "Môžem týmto nástrojom zahashovať súbor?",
      answer:
        "Nie, hashuje iba text. Pre súbor spustite shasum -a 256 alebo sha256sum na macOS a Linuxe, prípadne Get-FileHash vo Windows PowerShell.",
    },
    {
      question: "Dá sa hash zvrátiť?",
      answer:
        "Priamo nie: hashovacie funkcie sú jednosmerné. Krátke alebo bežné vstupy, napríklad jednoduché heslá, sa však dajú nájsť hádaním a porovnávaním, a preto obyčajné hashe nie sú bezpečným spôsobom ukladania hesiel.",
    },
  ],
};
