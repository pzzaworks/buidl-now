import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Generátor UUID: náhodné UUID v4 online",
  features: [
    "Generovanie náhodných UUID verzie 4",
    "Hromadné generovanie, 1 až 100 UUID naraz",
    "Kryptograficky bezpečná náhodnosť cez crypto.randomUUID()",
    "Jedno UUID na riadok, kopírovanie všetkých jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vygenerujte UUID">
        <P>
          Zadajte, koľko UUID potrebujete, od 1 do 100, a stlačte{" "}
          <strong>Vygenerovať UUID</strong>. Jedno UUID sa zobrazí v jednom poli; viac sa ich
          zobrazí po jednom na riadok, pripravené na vloženie do kódu, fixtures, seed súborov
          alebo riadkov databázy. Tlačidlo na kopírovanie skopíruje celý zoznam. Číslo nad 100 sa
          obmedzí na 100 a 0 alebo prázdne pole dá jedno UUID.
        </P>
        <P>
          Každá hodnota je náhodné UUID verzie 4 z funkcie prehliadača{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>
          , ktorá čerpá z kryptograficky bezpečného generátora náhodných čísel. UUID sa vytvárajú
          vo vašom prehliadači a nástroj ich nikam neposiela ani neukladá.
        </P>
      </Section>

      <Section title="Ako vyzerá UUID v4">
        <P>
          UUID má 128 bitov zapísaných ako 32 hexadecimálnych číslic v piatich skupinách,
          8-4-4-4-12, čo s pomlčkami dáva 36 znakov. V UUID verzie 4 sú pevné iba dve miesta:
        </P>
        <Pre label="Rozloženie">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Časti UUID v4"
          head={["Časť", "V príklade", "Význam"]}
          rows={[
            ["Prvá číslica 3. skupiny", <C key="v">4</C>, "Verzia 4: náhodné"],
            [
              "Prvá číslica 4. skupiny",
              <C key="y">a</C>,
              "Bity variantu 10, takže táto číslica je vždy 8, 9, a alebo b",
            ],
            ["Ostatných 30 číslic a dolné 2 bity y", "Náhodný hex", "122 náhodných bitov"],
          ]}
        />
        <P>
          128 bitov mínus 4 bity verzie mínus 2 bity variantu necháva 122 náhodných bitov. Obe
          polia definuje <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>,
          ktoré v roku 2024 nahradilo RFC 4122.
        </P>
      </Section>

      <Section title="Môžu dve UUID niekedy kolidovať?">
        <P>
          Teoreticky áno, prakticky nie. Pri 2<sup>122</sup> možných hodnotách (približne 5,32 ×
          10<sup>36</sup>) narodeninová hranica hovorí, že kým sa opakovanie stane
          pravdepodobným, potrebujete zhruba druhú odmocninu z tohto počtu UUID:
        </P>
        <Pre label="Narodeninová hranica">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          To je približne 2,71 trilióna UUID v4 pre 50 % pravdepodobnosť jedinej kolízie, alebo
          približne 86 rokov generovania jednej miliardy UUID každú sekundu. Aj pri 103 biliónoch
          UUID zostáva pravdepodobnosť akejkoľvek kolízie približne jedna k miliarde.
        </P>
        <P>
          Tieto čísla predpokladajú dobrý zdroj náhodnosti. Slabý generátor ako{" "}
          <C>Math.random()</C> sa môže zopakovať oveľa skôr, a preto tento nástroj používa{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4 vs. v7 vs. v1 ako databázové kľúče">
        <Table
          caption="Porovnanie verzií UUID"
          head={["Verzia", "Zložené z", "Triedi sa podľa času", "Na čo si dať pozor"]}
          rows={[
            ["v4", "122 náhodných bitov", "Nie", "Náhodné vkladanie sa rozptýli po celom B-tree indexe"],
            [
              "v7",
              "48-bitový Unix čas v milisekundách, potom náhodné bity",
              "Áno",
              "Prezrádza, kedy bolo ID vytvorené",
            ],
            [
              "v1",
              "60-bitová časová pečiatka, sekvencia hodín a ID uzla",
              "Nie ako text",
              "ID uzla je často MAC adresa",
            ],
          ]}
        />
        <P>
          v4 je bezpečná predvoľba pre ID, ktoré nesmú nič prezradiť. Ako primárny kľúč v B-tree
          indexe (PostgreSQL, MySQL InnoDB) však každá nová náhodná hodnota pristane na náhodnej
          stránke, čo na veľkých tabuľkách stojí delenie stránok a výpadky cache. Verzia 7 začína
          časovou pečiatkou, takže nové ID pristávajú vedľa seba na konci indexu a zároveň zostávajú
          jedinečné naprieč strojmi. RFC 9562 pre nové systémy odporúča v7 pred v1 a v6. PostgreSQL
          18 obsahuje funkciu <C>uuidv7()</C> a Python 3.14 pridáva <C>uuid.uuid7()</C>. Tento
          nástroj generuje iba v4.
        </P>
      </Section>

      <Section title="UUID vs. GUID vs. Nano ID">
        <P>
          GUID (globally unique identifier) je názov, ktorý Microsoft používa pre tú istú 128-bitovú
          hodnotu, a RFC 9562 uvádza, že UUID sú známe aj ako GUID. Nástroje od Microsoftu často
          vypisujú GUID veľkými písmenami alebo v zložených zátvorkách a štruktúra <C>GUID</C> vo
          Windows ukladá prvé tri skupiny v poradí bajtov little-endian, textový tvar však
          identifikuje tú istú hodnotu.
        </P>
        <P>
          Keď je 36 znakov na URL alebo krátky kód príliš veľa, použite{" "}
          <ToolLink id="nanoid-generator" locale="sk">
            kratšie ID bezpečné pre URL
          </ToolLink>
          : predvolené Nano ID má 21 znakov zo 64-symbolovej abecedy, čo je 126 náhodných bitov.
          Ak chcete obsah namiesto pomenovania identifikovať odtlačkom, použite{" "}
          <ToolLink id="hash-generator" locale="sk">
            generátor hashov
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Generovanie UUID v kóde">
        <Pre label="JavaScript / TypeScript (prehliadače, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          V prehliadačoch potrebuje <C>crypto.randomUUID()</C> zabezpečený kontext (HTTPS alebo
          localhost). Staršie verzie Node.js ho exportujú z <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vygenerovať UUID online?",
      answer:
        "Nechajte počet na 1, stlačte Vygenerovať UUID a potom hodnotu skopírujte. UUID je náhodná hodnota verzie 4 vytvorená vo vašom prehliadači.",
    },
    {
      question: "Sú hodnoty UUID v4 jedinečné?",
      answer:
        "Nie je to zaručené, ale kolízia je mimoriadne nepravdepodobná. UUID v4 má 122 náhodných bitov, takže pre 50 % pravdepodobnosť jedného duplikátu by ste ich potrebovali približne 2,71 trilióna, pokiaľ je zdroj náhodnosti kryptograficky bezpečný.",
    },
    {
      question: "Aký je rozdiel medzi UUID v4 a v7?",
      answer:
        "v4 je okrem bitov verzie a variantu úplne náhodné. v7 začína 48-bitovou Unix časovou pečiatkou v milisekundách, takže ID v7 sa triedia podľa času vytvorenia a ako databázové kľúče sa lepšie indexujú, ale prezrádzajú, kedy vznikli.",
    },
    {
      question: "Je UUID to isté ako GUID?",
      answer:
        "Áno. GUID je názov, ktorý Microsoft používa pre ten istý 128-bitový identifikátor. Nástroje od Microsoftu ho môžu zobrazovať veľkými písmenami alebo v zložených zátvorkách, hodnota je však rovnaká.",
    },
    {
      question: "Môžem generovať UUID hromadne?",
      answer:
        "Áno. Nastavte počet na ľubovoľné číslo od 1 do 100 a stlačte Vygenerovať UUID. Zobrazia sa po jednom na riadok a tlačidlo na kopírovanie skopíruje celý zoznam.",
    },
    {
      question: "Je bezpečné použiť UUID v4 ako tajný token?",
      answer:
        "Nie ako jedinú ochranu. Hodnoty z crypto.randomUUID() sa ťažko uhádnu, ale RFC 9562 varuje pred predpokladom, že UUID sa ťažko uhádnu, a pred ich používaním ako bezpečnostných oprávnení. Pre tokeny relácií alebo API kľúče použite špecializovaný generátor náhodných tokenov a s tokenom zaobchádzajte ako s tajomstvom.",
    },
  ],
};
