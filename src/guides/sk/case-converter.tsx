import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník veľkosti písmen: camelCase, snake_case, kebab-case a ďalšie",
  features: [
    "Osem štýlov naraz: VEĽKÉ PÍSMENÁ, malé písmená, Veľké začiatočné písmená, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Delí slová podľa medzier, podčiarkovníkov, spojovníkov, hraníc camelCase a skratiek",
    "Viacriadkový vstup prevádza riadok po riadku",
    "Prevod naživo počas písania",
    "Kopírovanie každého výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Preveďte text do akéhokoľvek štýlu">
        <P>
          Napíšte alebo vložte text do poľa <strong>Vstupný text</strong> a všetkých osem
          výsledkov pod <strong>Konverzie</strong> sa aktualizuje počas písania. Každý má vlastné
          tlačidlo na kopírovanie, takže si vezmete ten, ktorý potrebujete, bez toho, aby ste
          najprv vyberali režim.
        </P>
        <Table
          caption="Všetky konverzie textu user profile data"
          head={["Štýl", "Výsledok pre user profile data", "Bežné v"]}
          rows={[
            ["VEĽKÉ PÍSMENÁ", <C key="r">USER PROFILE DATA</C>, "Nadpisy, štítky"],
            ["malé písmená", <C key="r">user profile data</C>, "Normalizácia textu pred porovnaním"],
            ["Veľké začiatočné písmená", <C key="r">User Profile Data</C>, "Názvy, položky menu"],
            ["camelCase", <C key="r">userProfileData</C>, "Premenné a funkcie v JavaScripte a Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Triedy, typy, React komponenty, kontrakty v Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, stĺpce v SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL, CSS triedy, názvy súborov, prepínače CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Konštanty, premenné prostredia"],
          ]}
        />
      </Section>

      <Section title="Dva druhy prevodu">
        <P>
          Prvé tri výsledky menia iba veľkosť písmen a inak váš text nechávajú nedotknutý:
        </P>
        <List>
          <Item>
            <strong>VEĽKÉ PÍSMENÁ</strong> a <strong>malé písmená</strong> zmenia každé písmeno a
            zachovajú medzery, interpunkciu aj oddeľovače, takže z <C>user_id-v2 field</C> sa
            stane <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Veľké začiatočné písmená</strong> prevedie text na malé písmená a potom
            zmení na veľké prvé písmeno každého slova oddeleného medzerou, pričom medzery
            ponechá tak, ako sú. Veľké písmeno dostane každé slovo vrátane krátkych ako „of“ a
            „the“ a text sa nedelí podľa podčiarkovníkov ani spojovníkov: z{" "}
            <C>user_id-v2 field</C> sa stane <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Zvyšných päť sú štýly identifikátorov. Najprv rozdelia text na slová a potom ich spoja
          podľa pravidla daného štýlu. Hranice slov sa hľadajú pri medzerách, podčiarkovníkoch
          (<C>_</C>), spojovníkoch (<C>-</C>), všade tam, kde za malým písmenom alebo číslicou
          nasleduje veľké písmeno, a na konci série veľkých písmen, za ktorou nasleduje slovo s
          veľkým začiatočným písmenom. Z <C>user_id-v2 field</C> sa tak stane{" "}
          <C>userIdV2Field</C>, <C>user_id_v2_field</C> a <C>user-id-v2-field</C> a z{" "}
          <C>HELLO_WORLD</C> sa stane <C>helloWorld</C>. Vďaka tomu sa nástroj hodí na
          premenovanie medzi jazykmi, napríklad <C>balanceOf</C> zo Solidity na{" "}
          <C>balance_of</C> v štýle Pythonu.
        </P>
      </Section>

      <Section title="Skratky, čísla a interpunkcia">
        <P>
          Skratky a čísla sa delia tak, ako ich delí väčšina knižníc na pomenovanie. Skratka sa
          stane jedným slovom, takže v camelCase a PascalCase sa píše s jedným veľkým písmenom:
        </P>
        <Table
          caption="Ako sa delia skratky, čísla a interpunkcia"
          head={["Vstup", "camelCase", "snake_case", "Prečo"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Skratka na konci sa stane jedným slovom"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "To isté: skratka má za prvým písmenom malé písmená"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Séria veľkých písmen končí pred ďalším slovom s veľkým začiatočným písmenom"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "To isté, so skratkou v strede"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Číslica, za ktorou nasleduje veľké písmeno, začína nové slovo"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Číslica za písmenom zostáva v tom istom slove"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Bodky nie sú oddeľovače"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Apostrofy sa zachovajú"],
          ]}
        />
        <P>
          Bodky a apostrofy nie sú oddeľovače. Ak majú deliť slová, najprv ich nahraďte
          medzerou. Veľké začiatočné písmená prevedie zvyšok každého slova na malé písmená, takže
          z <C>getUserID</C> sa stane <C>Getuserid</C> a z <C>iPhone 15 pro</C> sa stane{" "}
          <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Písmená s diakritikou fungujú, pretože nástroj používa funkcie JavaScriptu na zmenu
          veľkosti písmen, ktoré poznajú Unicode: z <C>café au lait</C> sa stane{" "}
          <C>caféAuLait</C> a <C>CAFÉ_AU_LAIT</C>. Hranice veľkosti písmen fungujú s písmenami z
          akéhokoľvek písma, takže z <C>étatCivil</C> sa stane <C>état_civil</C>.
        </P>
        <P>
          Viacriadkový vstup sa prevádza riadok po riadku a výsledky zachovajú zalomenia
          riadkov, takže môžete vložiť zoznam názvov a previesť ich všetky naraz. Prázdne riadky
          zostanú prázdne. Tri riadky <C>user id</C>, <C>XMLHttpRequest</C> a <C>balanceOf</C> sa
          v snake_case zmenia na <C>user_id</C>, <C>xml_http_request</C> a <C>balance_of</C>,
          stále po jednom na riadok.
        </P>
      </Section>

      <Section title="Konvencie pomenovania podľa jazyka">
        <P>
          Väčšina príručiek štýlu určuje veľkosť písmen podľa druhu názvu, nie podľa projektu.
          Dve, ktoré stojí za to poznať:{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            príručka štýlu Solidity
          </Ext>{" "}
          používa CapWords (PascalCase) pre kontrakty, udalosti a štruktúry, mixedCase
          (camelCase) pre funkcie a premenné a UPPER_CASE_WITH_UNDERSCORES pre konštanty.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> používa
          snake_case pre funkcie a premenné v Pythone a CapWords pre triedy.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom stave">
        <P>
          Všetky prevody sú reťazcové operácie vo vašom prehliadači. Nástroj s vaším textom
          neodosiela žiadnu sieťovú požiadavku a neukladá ho.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            URL-bezpečný slug z názvu vytvoríte pomocou{" "}
            <ToolLink id="slug-generator" locale="sk">generátora slugov</ToolLink>.
          </Item>
          <Item>
            Slová a znaky spočítate pomocou{" "}
            <ToolLink id="text-analyzer" locale="sk">analyzátora textu</ToolLink>.
          </Item>
          <Item>
            Selektor premenovanej funkcie v Solidity získate pomocou nástroja{" "}
            <ToolLink id="function-selector" locale="sk">selektor funkcie</ToolLink>. Zmena
            veľkosti písmen v názve funkcie zmení aj jej selektor.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť camelCase na snake_case?",
      answer:
        "Vložte názov do poľa Vstupný text a skopírujte výsledok snake_case. Nástroj delí slová tam, kde za malým písmenom nasleduje veľké, takže z balanceOf sa stane balance_of.",
    },
    {
      question: "Aký je rozdiel medzi camelCase a PascalCase?",
      answer:
        "Oba spájajú slová bez oddeľovačov a každé slovo začínajú veľkým písmenom. camelCase ponechá prvé slovo malými písmenami (userProfileData), PascalCase začne veľkým písmenom aj to (UserProfileData).",
    },
    {
      question: "Ako sa delia skratky ako XMLHttpRequest?",
      answer:
        "Séria veľkých písmen je jedno slovo a končí pred posledným veľkým písmenom, ak toto písmeno začína slovo s malými písmenami. XMLHttpRequest sa v snake_case zmení na xml_http_request a v camelCase na xmlHttpRequest a z getUserID sa stane get_user_id.",
    },
    {
      question: "Riadi sa štýl Veľké začiatočné písmená pravidlami AP alebo Chicago?",
      answer:
        "Nie. Mení na veľké prvé písmeno každého slova oddeleného medzerou, vrátane krátkych slov, a zvyšok každého slova prevedie na malé písmená.",
    },
  ],
};
