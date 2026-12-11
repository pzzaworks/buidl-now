import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor Lorem Ipsum: zástupný text v odsekoch, vetách alebo slovách",
  features: [
    "Generovanie zástupného textu ako odsekov, viet alebo slov",
    "Voľba počtu od 1 do 100",
    "Voliteľný klasický začiatok: Lorem ipsum dolor sit amet",
    "Kopírovanie vygenerovaného textu jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vygenerujte zástupný text">
        <P>
          Nastavte <strong>Počet</strong>, zvoľte <strong>Typ</strong> (
          <strong>Odseky</strong>, <strong>Vety</strong> alebo <strong>Slová</strong>) a stlačte{" "}
          <strong>Vygenerovať Lorem Ipsum</strong>. Výsledok sa zobrazí v poli{" "}
          <strong>Vygenerovaný text</strong> s tlačidlom na kopírovanie. Stránka sa otvorí so
          zvolenými 3 odsekmi a zaškrtnutou možnosťou{" "}
          <strong>Začať s „Lorem ipsum dolor sit amet“</strong>, takže jedno kliknutie vám dá tri
          odseky, ktoré začínajú tým známym spôsobom.
        </P>
        <P>
          Každé stlačenie vygeneruje nový text. Slová sa náhodne vyberajú zo slovnej zásoby
          klasickej pasáže (62 latinských slov, napríklad <C>dolor</C>, <C>tempor</C> a{" "}
          <C>exercitation</C>), takže výstup vyzerá ako Lorem Ipsum, ale neopakuje pôvodnú pasáž
          slovo za slovom.
        </P>
      </Section>

      <Section title="Odseky, vety a slová">
        <Table
          caption="Čo vytvára každý typ"
          head={["Typ", "Počet znamená", "Podoba výstupu"]}
          rows={[
            [
              "Odseky",
              "Počet odsekov",
              "Každý 3 až 6 viet, odseky oddelené prázdnym riadkom",
            ],
            [
              "Vety",
              "Počet viet",
              "Každá 5 až 14 slov, prvé slovo s veľkým písmenom, na konci bodka, spojené medzerou",
            ],
            [
              "Slová",
              "Počet slov",
              "Slová oddelené medzerami, prvé s veľkým písmenom a na konci bodka",
            ],
          ]}
        />
        <P>
          Náhodné vety neobsahujú čiarky a to isté slovo sa môže objaviť dvakrát za sebou. Na
          kontrolu rozloženia to stačí, ale znamená to, že zblízka text nebude vyzerať ako
          skutočná próza.
        </P>
      </Section>

      <Section title="Klasický začiatok">
        <P>
          So zaškrtnutou možnosťou <strong>Začať s „Lorem ipsum dolor sit amet“</strong> sa výstup
          začne známou prvou vetou. Koľko z nej dostanete, závisí od typu:
        </P>
        <List>
          <Item>
            <strong>Vety</strong>: prvá veta je vždy{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> a ostatné sú náhodné.
            Počet 1 dá presne túto vetu.
          </Item>
          <Item>
            <strong>Odseky</strong>: prvý odsek začína tou istou vetou, za ktorou nasledujú tri
            náhodné vety. Ďalšie odseky sú úplne náhodné.
          </Item>
          <Item>
            <strong>Slová</strong>: prvých päť slov pochádza zo začiatku a oreže sa na zadaný
            počet, takže 3 slová dajú <C>Lorem ipsum dolor.</C> a 5 slov dá{" "}
            <C>Lorem ipsum dolor sit amet.</C> Od 6 slov ďalej nasledujú za čiarkou pôvodnej vety
            náhodné slová:
          </Item>
        </List>
        <Pre label="Slová, počet 7 (posledné dve slová sú náhodné)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Ak možnosť odškrtnete, dostanete text náhodný už od prvého slova, čo sa hodí, keď by
          viaceré zástupné texty na jednej stránke nemali všetky začínať rovnako.
        </P>
      </Section>

      <Section title="Limity počtu">
        <P>
          Počet musí byť celé číslo od 1 do 100. Prázdne pole, <C>0</C>, záporné číslo, zlomok
          ako <C>2.5</C> alebo ručne zadané číslo nad 100 zobrazí pod poľom{" "}
          <strong>Zadajte celé číslo od 1 do 100.</strong> a žiadny text sa nevygeneruje. Ak
          potrebujete viac ako 100 odsekov, vygenerujte text dvakrát a výsledky spojte.
        </P>
      </Section>

      <Section title="Odkiaľ pochádza Lorem Ipsum">
        <P>
          Lorem Ipsum je pomiešaná latinčina prevzatá z Ciceronovho diela{" "}
          <em>De finibus bonorum et malorum</em> (45 pred n. l.). Ako výplňový text sa rozšíril
          v 60. rokoch 20. storočia cez prenosové hárky Letraset a potom cez softvér na desktop
          publishing a dodnes je predvoleným zástupným textom v mnohých dizajnérskych nástrojoch.
          Keďže sa nedá čítať, ľudia posudzujú typografiu a rozloženie namiesto obsahu. Históriu a
          pôvodnú pasáž nájdete v článku{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum na Wikipédii</Ext>.
        </P>
        <P>
          Zástupný text má svoje hranice. Skutočný text býva dlhší alebo kratší, v niektorých
          jazykoch používa dlhšie slová a obsahuje nadpisy, zoznamy a odkazy. Pred spustením
          nahraďte každý zástupný text: Lorem Ipsum ponechaný na živej stránke je častá chyba a
          čítačky obrazovky ho prečítajú ako nezmysel.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Dĺžku, počet slov a čas čítania zástupného alebo skutočného textu skontrolujete v{" "}
            <ToolLink id="text-analyzer" locale="sk">
              analyzátore textu
            </ToolLink>
            .
          </Item>
          <Item>
            Text na pevný počet znakov skrátite pomocou{" "}
            <ToolLink id="string-truncator" locale="sk">
              skracovača reťazcov
            </ToolLink>
            .
          </Item>
          <Item>
            Ak namiesto prózy potrebujete náhodné identifikátory alebo testovacie reťazce, použite{" "}
            <ToolLink id="random-string-generator" locale="sk">
              generátor náhodných reťazcov
            </ToolLink>
            .
          </Item>
          <Item>
            Vložte text do konceptu v Markdowne a výsledok skontrolujte v nástroji{" "}
            <ToolLink id="markdown-preview" locale="sk">
              Náhľad Markdownu
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Text sa generuje vo vašom prehliadači pomocou JavaScriptovej funkcie{" "}
          <C>Math.random()</C>. Nič sa neodosiela na server ani neukladá. <C>Math.random()</C>{" "}
          stačí na výplňový text, ale nie na nič tajné, ako sú heslá alebo kľúče.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vygenerovať text Lorem Ipsum?",
      answer:
        "Zadajte počet, zvoľte Odseky, Vety alebo Slová a stlačte Vygenerovať Lorem Ipsum. Text sa zobrazí v poli Vygenerovaný text s tlačidlom na kopírovanie. Ďalším stlačením tlačidla dostanete novú náhodnú verziu.",
    },
    {
      question: "Aký dlhý je vygenerovaný odsek?",
      answer:
        "Každý náhodný odsek má 3 až 6 viet a každá veta má 5 až 14 slov. Prvý odsek s klasickým začiatkom má 4 vety: Lorem ipsum dolor sit amet, consectetur adipiscing elit. a za ňou tri náhodné.",
    },
    {
      question: "Môžem dostať text, ktorý nezačína slovami Lorem ipsum?",
      answer:
        "Áno. Pred generovaním odškrtnite Začať s „Lorem ipsum dolor sit amet“ a výstup bude náhodný už od prvého slova.",
    },
    {
      question: "Čo znamená Lorem Ipsum?",
      answer:
        "Je to pomiešaná latinčina z Ciceronovho diela De finibus bonorum et malorum, napísaného v roku 45 pred n. l. Väčšina slov je latinských, niektoré sú skrátené, a vygenerovaný text nemá žiadny význam, a o to práve ide: čitatelia sa sústredia na rozloženie namiesto obsahu.",
    },
  ],
};
