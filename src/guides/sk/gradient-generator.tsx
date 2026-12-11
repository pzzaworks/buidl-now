import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor CSS gradientov: lineárne a radiálne prechody",
  features: [
    "Lineárne gradienty s uhlom od 0 do 360 stupňov",
    "Vycentrované kruhové radiálne gradienty",
    "2 až 5 farebných zastávok s výberom farby, textovým poľom a posuvníkom pozície",
    "Náhodný dvojfarebný gradient s náhodným uhlom",
    "Živý náhľad",
    "Kopírovanie ako deklarácia background, samotná hodnota alebo deklarácia background-image",
  ],
  body: (
    <>
      <Section title="Vytvorte CSS gradient">
        <P>
          V časti <strong>Typ gradientu</strong> vyberte <strong>Lineárny</strong> alebo{" "}
          <strong>Radiálny</strong>. Pri lineárnom gradiente nastavte smer posuvníkom{" "}
          <strong>Uhol</strong>. V časti <strong>Farebné zastávky</strong> má každá zastávka
          výber farby, textové pole pre farbu a posuvník pre jej pozíciu od 0 % do 100 %.{" "}
          <strong>Náhľad gradientu</strong> sa aktualizuje pri každej zmene.
        </P>
        <P>
          <strong>Pridať farebnú zastávku</strong> pridá náhodnú farbu na 50 %, najviac do piatich
          zastávok, a <strong>Odstrániť</strong> sa pri každej zastávke zobrazuje, kým sú viac
          ako dve. <strong>Vygenerovať náhodný gradient</strong> nahradí všetky zastávky dvoma
          náhodnými farbami na 0 % a 100 % a vyberie náhodný uhol; typ gradientu nemení.
        </P>
        <P>Nástroj začína týmto gradientom, zobrazeným v troch formách pripravených na kopírovanie:</P>
        <Pre label="CSS kód / Hodnota CSS vlastnosti / Obrázok pozadia">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Ktorý výstup skopírovať">
        <Table
          caption="Tri výstupné polia"
          head={["Pole", "Použite ho, keď"]}
          rows={[
            [
              "CSS kód",
              <>
                Chcete kompletné telo pravidla. <C>background</C> je skratková vlastnosť, takže
                zároveň vynuluje <C>background-color</C>, <C>background-size</C> a ostatné
                vlastnosti pozadia nastavené na elemente skôr.
              </>,
            ],
            [
              "Hodnota CSS vlastnosti",
              "Potrebujete samotnú hodnotu: pre vlastnú CSS premennú (custom property), objekt štýlov v JavaScripte alebo pre mask či border-image.",
            ],
            [
              "Obrázok pozadia",
              <>
                Chcete na tom istom elemente ponechať záložnú <C>background-color</C> alebo iné
                nastavenia pozadia.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Uhly, zastávky a radiálny tvar">
        <P>
          Gradienty sú definované v{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . Pri <C>linear-gradient</C> ukazuje <C>0deg</C> nahor a uhly sa otáčajú v smere
          hodinových ručičiek, takže <C>90deg</C> ide zľava doprava, <C>180deg</C> zhora nadol a{" "}
          <C>270deg</C> sprava doľava. <C>360deg</C> má rovnaký smer ako <C>0deg</C>.
        </P>
        <P>
          Zastávky sa zapisujú v poradí podľa pozície bez ohľadu na ich poradie v zozname. Pridanie
          zastávky a následný posun prvej na 80 % dá:
        </P>
        <Pre label="Zastávky zoradené podľa pozície">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Medzi dvoma zastávkami prehliadač farby prelína. Keď dve zastávky zdieľajú pozíciu,
          zmena nastane práve tam bez prelínania, a takto sa robia pruhy a ostré hrany.
        </P>
        <P>
          Typ Radiálny vždy zapíše <C>radial-gradient(circle, ...)</C>: kruh vycentrovaný v
          elemente, ktorý rastie až k najvzdialenejšiemu rohu, čo je predvolená veľkosť v CSS. S
          predvolenými zastávkami je to <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>.
          Pre elipsu, posunutý stred alebo inú veľkosť upravte skopírovanú hodnotu, napríklad{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Zadávanie farieb">
        <P>
          Textové pole každej zastávky prijíma štyri formy HEX v CSS: <C>#rgb</C>, <C>#rgba</C>,{" "}
          <C>#rrggbb</C> a <C>#rrggbbaa</C>. Kód sa zapíše do CSS tak, ako ste ho napísali, takže{" "}
          <C>#f00</C> dá <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, a chýbajúci{" "}
          <C>#</C> sa doplní za vás. Formy s alfou vytvárajú priehľadné zastávky:{" "}
          <C>#667eea00</C> je prvá predvolená farba úplne priehľadná, čo sa hodí na plynulé
          prelínanie obrázka do stránky.
        </P>
        <P>
          Čokoľvek iné, napríklad päťmiestny kód ako <C>#66eea</C>, názov farby ako{" "}
          <C>tomato</C> alebo hodnota <C>rgb()</C>, zobrazí pod danou zastávkou chybu a tri
          výstupné polia nechá prázdne, kým sa to neopraví. Jediná neplatná farba by spôsobila,
          že prehliadač zahodí celú deklaráciu, preto vám nástroj takéto CSS nikdy neponúkne na
          kopírovanie. Iné formáty preveďte na HEX pomocou{" "}
          <ToolLink id="color-converter" locale="sk">
            prevodníka farieb
          </ToolLink>
          . Výber farby zobrazuje RGB časť kódu a jeho alfu ignoruje.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Gradient v <C>background-color</C>.</strong> Gradient je obrázok, takže funguje
            iba v <C>background</C> alebo <C>background-image</C> (a ďalších obrázkových
            vlastnostiach), nikdy v <C>background-color</C>.
          </Item>
          <Item>
            <strong>Text na gradiente.</strong> Kontrast sa pozdĺž gradientu mení. Overte, že text
            zostáva čitateľný oproti obom krajným farbám, nielen oproti stredu.
          </Item>
          <Item>
            <strong>Očakávanie väčšej kontroly.</strong> Nie sú tu možnosti opakujúcich sa ani
            kužeľových gradientov a radiálne gradienty nemajú uhol. Sú to platné CSS, ale
            skopírovanú hodnotu musíte upraviť ručne.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Potrebujete farby, ktoré k sebe ladia? Začnite s{" "}
          <ToolLink id="color-palette-generator" locale="sk">
            generátorom farebných paliet
          </ToolLink>{" "}
          alebo preveďte farbu medzi HEX, RGB a HSL pomocou{" "}
          <ToolLink id="color-converter" locale="sk">
            prevodníka farieb
          </ToolLink>
          . Na dokončenie karty alebo tlačidla pridajte hĺbku pomocou{" "}
          <ToolLink id="box-shadow-generator" locale="sk">
            generátora box-shadow
          </ToolLink>{" "}
          a zaoblite rohy pomocou{" "}
          <ToolLink id="border-radius-generator" locale="sk">
            generátora border-radius
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Gradient sa poskladá ako reťazec a náhľad zobrazí váš prehliadač. Nástroj neposiela
          žiadne sieťové požiadavky a nič neukladá; po opätovnom načítaní stránky sa vráti
          predvolený gradient.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť CSS gradient?",
      answer:
        "Vyberte Lineárny alebo Radiálny, pri lineárnom gradiente nastavte uhol a potom zvoľte farby a pozície farebných zastávok. Výsledok skopírujte z poľa CSS kód, Hodnota CSS vlastnosti alebo Obrázok pozadia.",
    },
    {
      question: "Koľko farebných zastávok tu môže mať gradient?",
      answer:
        "Od 2 do 5. Pridať farebnú zastávku pridá náhodnú farbu na 50 % a každú zastávku možno odstrániť, kým sú viac ako dve.",
    },
    {
      question: "Ktorým smerom ukazuje uhol CSS gradientu?",
      answer:
        "0deg ukazuje nahor a uhly sa otáčajú v smere hodinových ručičiek, takže 90deg ide zľava doprava a 180deg zhora nadol.",
    },
    {
      question: "Mám pre gradient použiť background alebo background-image?",
      answer:
        "Funguje oboje. background je skratková vlastnosť, ktorá zároveň vynuluje ostatné vlastnosti pozadia, napríklad background-color. background-image použite, keď chcete na elemente ponechať záložnú farbu alebo iné nastavenia pozadia.",
    },
    {
      question: "Aké formáty farieb môžem zadať do farebnej zastávky?",
      answer:
        "Kódy HEX v ktorejkoľvek zo štyroch foriem CSS: #rgb, #rgba, #rrggbb alebo #rrggbbaa. Iné hodnoty, napríklad názvy farieb alebo päťmiestny kód HEX, zobrazia chybu a výstupné polia zostanú prázdne, kým sa farba neopraví, takže nikdy neskopírujete gradient, ktorý by prehliadač zahodil.",
    },
  ],
};
