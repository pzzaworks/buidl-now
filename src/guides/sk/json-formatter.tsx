import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Online formátovač a validátor JSON",
  features: [
    "Prehľadné formátovanie JSON s odsadením 2 medzery",
    "Minifikácia JSON do jedného riadku",
    "Validácia JSON so zobrazením chybovej správy parsera",
    "Čísla, escape sekvencie v reťazcoch a poradie kľúčov zostanú presne tak, ako boli napísané",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Formátujte, minifikujte alebo validujte JSON">
        <P>
          Vložte JSON do poľa <strong>JSON vstup</strong> a stlačte{" "}
          <strong>Formátovať (prehľadne)</strong>, aby sa odsadil 2 medzerami na úroveň, alebo{" "}
          <strong>Minifikovať</strong>, aby sa zmestil do jedného riadku bez nadbytočných medzier.
          Obe tlačidlá najprv vykonajú validáciu. Pri platnom vstupe sa zobrazí{" "}
          <strong>Platné JSON</strong> a výsledok s tlačidlom na kopírovanie. Pri neplatnom vstupe
          sa zobrazí <strong>Neplatné JSON:</strong> a za ním vlastná správa parsera vášho
          prehliadača, takže viete, čo sa pokazilo a kde.
        </P>
        <P>
          Validácia používa vstavaný <C>JSON.parse</C> prehliadača, ktorý sa riadi štandardom JSON
          (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). Výstup sa potom
          vytvára z vášho pôvodného textu, nie zo spracovaných hodnôt, takže čísla, escape
          sekvencie v reťazcoch ako <C>é</C> a poradie kľúčov vyjdú presne tak, ako ste ich
          napísali. To je dôležité pri veľkých celých číslach: spracovanie a opätovná serializácia
          by zmenili <C>9007199254740993</C> na <C>9007199254740992</C>.
        </P>
        <Pre label="Formátovať (prehľadne)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Bežné chyby v JSON a ich oprava">
        <P>
          Väčšina neplatného JSON vzniká písaním syntaxe objektov z JavaScriptu alebo z textu, ktorý
          prešiel textovým editorom. Správy nižšie sú tie, ktoré pri jednotlivých príkladoch
          vypisujú prehliadače postavené na Chromiu a Node.js (oba používajú engine V8). Firefox a
          Safari ich formulujú inak a znenie sa môže medzi verziami prehliadačov meniť, príčina je
          však rovnaká.
        </P>
        <Table
          caption="Bežné chyby v JSON, správa z V8 a oprava"
          head={["Problém", "Neplatný vstup", "Správa (Chromium, Node.js)", "Oprava"]}
          rows={[
            [
              "Čiarka na konci",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Odstráňte čiarku za poslednou položkou",
            ],
            [
              "Jednoduché úvodzovky",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Pre kľúče aj reťazce používajte dvojité úvodzovky",
            ],
            [
              "Kľúč bez úvodzoviek",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Každý kľúč dajte do úvodzoviek: \"name\"",
            ],
            [
              "Komentár",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Odstráňte komentáre // a /* */; JSON žiadne nemá",
            ],
            [
              "NaN alebo undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Použite null, číslo alebo reťazec",
            ],
            [
              "Typografické úvodzovky",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Nahraďte zaoblené úvodzovky rovnými dvojitými",
            ],
            [
              "Chýbajúca čiarka",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Medzi členy pridajte čiarku",
            ],
            [
              "Orezaný vstup",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Skopírujte celú odpoveď vrátane uzatváracích zátvoriek",
            ],
            [
              "Nadbytočná uzatváracia zložená zátvorka",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Odstráňte všetko, čo nasleduje za hodnotou najvyššej úrovne",
            ],
          ]}
        />
        <P>
          <strong>Ako čítať pozíciu.</strong> Pozícia je index znaku počítaný od nuly, kým riadok a
          stĺpec sa počítajú od 1, takže pozícia 29 je 30. znak. Prejdite na ňu v editore a pozrite
          sa tesne pred ňu: napríklad čiarka na konci sa hlási pri uzatváracej zloženej zátvorke,
          ktorá za ňou nasleduje. Staršie verzie Chrome a Node.js používali kratší tvar, napríklad{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Neviditeľné znaky.</strong> Súbor uložený so značkou poradia bajtov (BOM) začína
          neviditeľným znakom U+FEFF, ktorý <C>JSON.parse</C> odmietne s{" "}
          <C>Unexpected token</C> a úvodzovkou, v ktorej akoby nič nebolo. Prvý znak odstráňte
          alebo súbor znova uložte ako UTF-8 bez BOM.
        </P>
      </Section>

      <Section title="Prehľadné formátovanie vs. minifikácia">
        <P>
          Prehľadné formátovanie je pre ľudí: na kontrolu odpovede API, čítanie konfigurácie alebo
          commit súboru, ktorého zmeny budú iní porovnávať. Minifikácia je pre stroje: odstráni
          každú medzeru a zalomenie riadka mimo reťazcov, čím zmenší payloady, fixtures a premenné
          prostredia a udrží hodnotu na jednom riadku. Príklad vyššie má minifikovaný 83 znakov a
          prehľadne naformátovaný 113 znakov, teda pri rovnakých dátach asi o 36 % viac. Rozdiel
          rastie s vnorením, pretože každá úroveň pridá dve medzery ku každému riadku vo svojom
          vnútri.
        </P>
        <P>
          Obe operácie menia iba medzery medzi tokenmi. Hodnoty, poradie kľúčov aj duplicitné
          kľúče zostanú tak, ako sú; kľúče sa nezoraďujú.
        </P>
      </Section>

      <Section title="Práca s odpoveďami API">
        <List ordered>
          <Item>
            V nástrojoch pre vývojárov vo vašom prehliadači otvorte kartu Network, vyberte
            požiadavku a skopírujte jej odpoveď.
          </Item>
          <Item>
            Vložte ju sem a stlačte Formátovať (prehľadne), aby ste ju prečítali alebo zistili,
            prečo sa nedá spracovať.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="sk">
              Dotazujte JSON pomocou cesty
            </ToolLink>{" "}
            a vytiahnite pole, ktoré potrebujete, alebo si pole objektov zobrazte ako mriežku
            pomocou nástroja{" "}
            <ToolLink id="json-to-table" locale="sk">
              JSON do tabuľky
            </ToolLink>
            .
          </Item>
          <Item>
            Preveďte ho nástrojom{" "}
            <ToolLink id="json-yaml" locale="sk">
              JSON do YAML
            </ToolLink>{" "}
            alebo{" "}
            <ToolLink id="csv-json" locale="sk">
              CSV do JSON
            </ToolLink>
            , keď iný systém potrebuje iný formát.
          </Item>
          <Item>
            Ak chcete vidieť, čo sa medzi dvoma odpoveďami zmenilo, naformátujte obe a potom{" "}
            <ToolLink id="text-comparer" locale="sk">
              porovnajte dva dokumenty JSON
            </ToolLink>
            . Vďaka predchádzajúcemu formátovaniu majú oba rovnaké rozloženie, takže sa ukážu iba
            skutočné zmeny.
          </Item>
        </List>
        <P>
          Pracujete radšej s XML?{" "}
          <ToolLink id="xml-formatter" locale="sk">
            XML formátovač
          </ToolLink>{" "}
          odsadí XML a overí, či je správne utvorené.
        </P>
      </Section>

      <Section title="Súkromné od základu">
        <P>
          Formátovanie a validácia bežia vo vašom prehliadači so vstavaným parserom JSON. Nástroj
          s vaším vstupom neposiela žiadnu sieťovú požiadavku, neukladá ho a nemá odkazy na
          uloženie ani zdieľanie, takže nič z toho, čo vložíte, sa nedostane na verejnú URL.
          Preto je vhodný aj na odpovede, ktoré obsahujú tokeny, interné hostnames alebo dáta
          zákazníkov, pokiaľ dôverujete zariadeniu, na ktorom pracujete.
        </P>
      </Section>

      <Section title="JSON pre Web3 vývojárov">
        <P>
          ABI kontraktov, artefakty kompilátora aj NFT metadáta sú JSON. Naformátujte ABI, aby ste
          našli signatúru funkcie alebo udalosti, a potom volania zakódujte alebo dekódujte pomocou{" "}
          <ToolLink id="abi-encoder" locale="sk">
            ABI enkodéra
          </ToolLink>
          . Pri metadátach tokenov táto stránka skontroluje syntax a{" "}
          <ToolLink id="nft-metadata-validator" locale="sk">
            validátor NFT metadát
          </ToolLink>{" "}
          skontroluje polia, ktoré očakávajú marketplaces, napríklad name, image a attributes.
        </P>
        <P>
          Keďže výstup zachová každé číslo tak, ako bolo napísané, hodnoty ako maximum{" "}
          <C>uint256</C> alebo zostatok vo wei prežijú formátovanie číslica po číslici, aj keď sú
          uložené ako čísla JSON, a nie ako reťazce. Váš vlastný kód si však stále vyžaduje
          pozornosť: obyčajný <C>JSON.parse</C> v JavaScripte premení takéto čísla na hodnoty s
          pohyblivou desatinnou čiarkou a nad 2^53 stráca presnosť.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať JSON online?",
      answer:
        "Vložte JSON do vstupu a stlačte Formátovať (prehľadne). Nástroj ho zvaliduje a vypíše s odsadením 2 medzery, pripravený na skopírovanie. Ak ho chcete mať na jednom riadku, stlačte namiesto toho Minifikovať.",
    },
    {
      question: "Prečo je môj JSON neplatný?",
      answer:
        "Najčastejšími príčinami sú čiarka na konci, jednoduché úvodzovky, kľúče bez úvodzoviek, komentáre, hodnoty ako NaN alebo undefined, typografické úvodzovky z textového editora a orezaný vstup. Chybová správa ukazuje pozíciu problému; pozrite sa na daný znak a na znak tesne pred ním.",
    },
    {
      question: "Povoľuje JSON čiarky na konci alebo komentáre?",
      answer:
        "Nie. Štandardný JSON (RFC 8259) nepovoľuje ani jedno a JSON.parse odmietne oboje. Formáty ako JSON5 alebo JSONC ich prijímajú, ale potrebujú vlastný parser.",
    },
    {
      question: "Aký je rozdiel medzi formátovaním a minifikáciou JSON?",
      answer:
        "Formátovanie pridá zalomenia riadkov a odsadenie, aby ľudia dokázali prečítať štruktúru. Minifikácia odstráni všetky medzery mimo reťazcov, aby boli dáta čo najmenšie. Obe zachovajú rovnaké hodnoty.",
    },
    {
      question: "Je bezpečné vložiť JSON do online formátovača?",
      answer:
        "V tomto nástroji JSON spracuje a naformátuje JavaScript vo vašom prehliadači, neposiela sa na server, neukladá sa a neexistujú žiadne odkazy na zdieľanie. Napriek tomu nevkladajte živé tajomstvá na zdieľanom alebo nedôveryhodnom počítači.",
    },
    {
      question: "Ako zvalidovať JSON?",
      answer:
        "Vložte ho a stlačte Formátovať (prehľadne) alebo Minifikovať. Pri platnom vstupe sa zobrazí Platné JSON; pri neplatnom vstupe chybová správa parsera s pozíciou problému. Kontroluje sa syntax JSON, nie JSON Schema.",
    },
  ],
};
