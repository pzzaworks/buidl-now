import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Punycode prevodník pre internacionalizované doménové mená",
  features: [
    "Prevod doménových mien v Unicode do tvaru Punycode (xn--)",
    "Dekódovanie návestí xn-- späť do Unicode",
    "Prevod po jednotlivých návestiach; návestia v ASCII zostanú bez zmeny",
    "Vložte celú URL alebo e-mailovú adresu: prevedie sa iba názov hostiteľa",
    "Zrozumiteľné chyby pre neplatné návestia xn-- a nepovolené znaky",
    "Algoritmus Punycode podľa RFC 3492 vrátane emoji a ďalších znakov mimo BMP",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Preveďte doménové meno">
        <P>
          Zvoľte <strong>Zakódovať (Unicode na Punycode)</strong> alebo{" "}
          <strong>Dekódovať (Punycode na Unicode)</strong>, zadajte doménové meno a stlačte{" "}
          <strong>Zakódovať na Punycode</strong> alebo <strong>Dekódovať na Unicode</strong>.
          Výsledok sa zobrazí nižšie s tlačidlom na kopírovanie. <strong>Obnoviť</strong> vymaže
          vstup aj výsledok.
        </P>
        <Table
          caption="Domény v Unicode a ich tvar v Punycode"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Doména sa rozdelí podľa bodiek a každé návestie sa prevedie samostatne. Návestia, ktoré
          sú už v obyčajnom ASCII, napríklad <C>de</C> alebo <C>example</C>, zostanú bez zmeny.
          Dekódovanie prevedie každé návestie, ktoré začína na <C>xn--</C>, a ostatné nechá tak.
        </P>
      </Section>

      <Section title="Ako funguje Punycode">
        <P>
          DNS prenáša iba písmená, číslice a spojovníky. Internacionalizované doménové mená (IDN)
          to obchádzajú tak, že každé návestie mimo ASCII ukladajú v tvare ASCII, ktorý definuje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> a používa{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>:
        </P>
        <List ordered>
          <Item>
            Najprv sa skopírujú všetky znaky ASCII z návestia a za ne spojovník:{" "}
            <C>münchen</C> začína na <C>mnchen-</C>.
          </Item>
          <Item>
            Znaky mimo ASCII a ich pozície sa zakódujú ako kompaktné číslo zapísané pomocou{" "}
            <C>a-z</C> a <C>0-9</C>: tu <C>3ya</C> hovorí „vlož ü na pozíciu 1“.
          </Item>
          <Item>
            Prefix <C>xn--</C> označí návestie ako zakódované, čím vznikne <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Návestie napísané celé v inom písme nemá žiadnu časť v ASCII ani oddeľovací spojovník,
          ako v <C>xn--r8jz45g</C> pre <C>例え</C>. Nástroj spracuje aj znaky mimo základnej
          viacjazyčnej roviny (BMP): <C>😀.example</C> sa zakóduje na <C>xn--e28h.example</C>,
          hoci väčšina registrov domény s emoji neprijíma.
        </P>
      </Section>

      <Section title="URL, e-mailové adresy a zoznamy">
        <P>
          Môžete vložiť celú URL alebo e-mailovú adresu. Prevedie sa iba názov hostiteľa; schéma,
          používateľské meno, port, cesta, query aj fragment zostanú presne tak, ako boli zadané:
        </P>
        <Table
          caption="Názvy hostiteľov v URL a adresách"
          head={["Vstup", "Výsledok"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Cesta sa nekóduje percentovým kódovaním, takže text mimo ASCII za hostiteľom zostane
          tak, ako je; na túto časť použite{" "}
          <ToolLink id="url-encoder" locale="sk">
            URL kódovač
          </ToolLink>
          . Ak chcete previesť viacero naraz, zadajte jednu doménu alebo URL na riadok.
          Dekódovanie funguje rovnako, takže <C>https://xn--mnchen-3ya.de/path</C> sa dekóduje na{" "}
          <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Neplatné návestia">
        <P>
          Dekódovanie kontroluje každé návestie <C>xn--</C> a namiesto vrátenia nezmeneného
          návestia zobrazí chybu, ktorá ho pomenuje. Návestie sa odmietne, keď:
        </P>
        <List>
          <Item>
            obsahuje znaky, ktoré nie sú číslicami Punycode, ako v <C>xn--zz!.com</C>:{" "}
            <C>Návestie xn--zz!: Neplatný Punycode: neplatná číslica</C>;
          </Item>
          <Item>
            je odseknuté, ako v <C>xn--mnchen-3y.de</C>: <C>neočakávaný koniec vstupu</C>;
          </Item>
          <Item>
            sa dekóduje na znak, ktorý žiadna doména nesmie obsahovať, napríklad riadiaci znak:{" "}
            <C>xn--a</C> je platný Punycode pre U+0080, takže nástroj hlási{" "}
            <C>U+0080 nie je v názve domény povolený</C>;
          </Item>
          <Item>
            sa dekóduje na obyčajné ASCII, ako v <C>xn--abc-.com</C>, ktoré sa musí písať bez
            prefixu;
          </Item>
          <Item>nie je štandardným kódovaním textu, na ktorý sa dekóduje.</Item>
        </List>
        <P>
          Kódovanie uplatňuje tú istú kontrolu znakov, takže pri <C>mün chen.de</C> nahlási, že
          U+0020, medzera, nie je povolená.
        </P>
      </Section>

      <Section title="Čo prevodník nerobí">
        <P>
          Nástroj uplatňuje algoritmus Punycode s kontrolami uvedenými vyššie, nie úplné
          spracovanie IDNA, ktoré vykonáva prehliadač alebo registrátor:
        </P>
        <List>
          <Item>
            <strong>Veľké písmená sa zmenšujú iba v kódovaných návestiach.</strong> Návestie so
            znakmi mimo ASCII sa pred kódovaním prevedie na malé písmená, ale návestia v ASCII si
            veľkosť písmen ponechajú: <C>MÜNCHEN.DE</C> dá <C>xn--mnchen-3ya.DE</C>. DNS veľkosť
            písmen ignoruje, takže to stále funguje, ale zvyčajným tvarom sú malé písmená.
          </Item>
          <Item>
            <strong>Žiadna normalizácia ani pravidlá registrov.</strong> Vstup sa nenormalizuje
            do NFC, nemapuje sa tak, ako vyžaduje{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>, a nekontroluje sa na
            zmiešané písma ani na limit 63 znakov na návestie. Výsledkom tohto nástroja preto môže
            byť meno, ktoré by žiadny register nepridelil.
          </Item>
        </List>
      </Section>

      <Section title="Ako odhaliť podobne vyzerajúce domény">
        <P>
          Niektoré písmená z iných písiem vyzerajú rovnako ako latinské. Cyrilské <C>а</C>{" "}
          (U+0430) vyzerá ako latinské <C>a</C>, takže <C>аpple.com</C> napísané s ním je iná
          doména: tento nástroj ju zakóduje ako <C>xn--pple-43d.com</C>. Útočníci takéto mená
          registrujú na phishing, čo je technika známa ako homografický útok IDN.
        </P>
        <P>
          Dekódovanie Punycode podozrivého odkazu ukáže, čo napodobňuje:{" "}
          <C>xn--80ak6aa92e.com</C> sa dekóduje na <C>аррӏе.com</C>, napísané celé cyrilskými
          písmenami. Práve z tohto dôvodu prehliadače pri mnohých menách so zmiešanými písmami
          radšej zobrazujú tvar <C>xn--</C>. Ak sa meno <C>xn--</C> objaví tam, kde ste čakali
          známu značku, dekódujte ho tu skôr, než mu uveríte.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Prevod beží vo vašom prehliadači pomocou vstavanej implementácie Punycode. Nástroj
          nerobí žiadne vyhľadávanie v DNS ani sieťovú požiadavku a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="sk">
              URL kódovač
            </ToolLink>{" "}
            pre cestu a query v URL, ktoré namiesto Punycode používajú percentové kódovanie.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="sk">
              Prevodník Unicode escape sekvencií
            </ToolLink>
            , ktorý ukáže kódový bod každého znaku v podozrivom mene.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="sk">
              ENS resolver
            </ToolLink>{" "}
            pre mená Ethereum Name Service, ktoré sa riadia vlastnými pravidlami normalizácie, nie
            IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="sk">
              Generátor slugov
            </ToolLink>{" "}
            pre cesty URL iba v ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je Punycode?",
      answer:
        "Punycode, definovaný v RFC 3492, je spôsob, ako zapísať text v Unicode iba pomocou písmen, číslic a spojovníkov ASCII, ktoré DNS povoľuje. Internacionalizované doménové mená ukladajú každé návestie mimo ASCII v tomto tvare s prefixom xn--.",
    },
    {
      question: "Čo znamená xn-- v doménovom mene?",
      answer:
        "Označuje návestie, ktoré bolo zakódované pomocou Punycode. Dekódujte ho a uvidíte pôvodné meno v Unicode, napríklad xn--mnchen-3ya.de je münchen.de.",
    },
    {
      question: "Ako previesť IDN na Punycode?",
      answer:
        "Zvoľte Zakódovať (Unicode na Punycode), zadajte doménu alebo celú URL a stlačte Zakódovať na Punycode. Každé návestie názvu hostiteľa mimo ASCII sa zmení na návestie xn--, zatiaľ čo návestia v ASCII a zvyšok URL zostanú rovnaké.",
    },
    {
      question: "Dokáže Punycode odhaliť phishingové domény?",
      answer:
        "Áno. Podobne vyzerajúce domény často používajú písmená z iných písiem, ktoré pripomínajú latinské. Dekódovanie tvaru xn-- ukáže skutočné znaky, napríklad xn--80ak6aa92e.com sa dekóduje na meno napísané cyrilskými písmenami, ktoré vyzerá ako apple.com.",
    },
  ],
};
