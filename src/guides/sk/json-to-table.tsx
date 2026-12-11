import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON na CSV: premeňte pole JSON na tabuľku",
  features: [
    "Prevod poľa objektov JSON na CSV oddelené čiarkami",
    "Hlavičkový riadok zostavený zo všetkých kľúčov nájdených v ktoromkoľvek objekte",
    "Chýbajúce kľúče a hodnoty null sa zapíšu ako prázdne bunky",
    "Hodnoty s čiarkami, dvojitými úvodzovkami alebo zalomeniami riadkov sa dajú do úvodzoviek a escapujú",
    "Vnorené polia a objekty sa zapíšu ako text JSON, jednoduché hodnoty ako stĺpec value",
    "Pri neplatnom vstupe zobrazí chybové hlásenie parsera JSON",
    "Kopírovanie CSV jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Preveďte pole JSON na CSV">
        <P>
          Vložte pole objektov JSON do poľa <strong>JSON pole</strong> a stlačte{" "}
          <strong>Konvertovať na CSV</strong>. Z každého objektu sa stane jeden riadok a z každého
          kľúča jeden stĺpec. Výsledok sa zobrazí v poli <strong>CSV výstup</strong> s tlačidlom
          na kopírovanie, pripravený na vloženie do tabuľkového procesora, importu do databázy
          alebo tiketu. <strong>Obnoviť</strong> vymaže obe polia.
        </P>
        <P>
          Hlavičkový riadok je zjednotením kľúčov všetkých objektov v poradí, v akom sa prvýkrát
          objavia. Objekt, ktorému kľúč chýba, dostane v tomto stĺpci prázdnu bunku, takže aj
          záznamy s rôznym tvarom zostanú zarovnané:
        </P>
        <Pre label="JSON pole">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV výstup">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada nemá <C>field</C> a Alan nemá <C>languages</C>, takže oba riadky skončia s jednou
          prázdnou bunkou. Hodnota <C>English, French</C> obsahuje čiarku, preto je obalená
          dvojitými úvodzovkami, aby zostala v jednom stĺpci.
        </P>
      </Section>

      <Section title="Ako sa hodnoty zapisujú">
        <P>
          Výstup sa riadi bežnými konvenciami CSV opísanými v{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: polia sú oddelené
          čiarkami, pole, ktoré obsahuje čiarku, dvojitú úvodzovku, zalomenie riadka alebo medzery
          na niektorom konci, je uzavreté do dvojitých úvodzoviek a dvojitá úvodzovka vnútri
          takého poľa sa zdvojí. Názvy v hlavičke sa riadia tým istým pravidlom. Riadky sú
          oddelené jedným znakom line feed.
        </P>
        <Table
          caption="Ako sa hodnoty JSON objavia vo výstupe CSV"
          head={["Hodnota JSON", "Bunka CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Prázdna bunka"],
            ["Kľúč v objekte chýba", "Prázdna bunka"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">V úvodzovkách, so zalomením riadka zachovaným vnútri úvodzoviek</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Čísla a booleovské hodnoty sa zapisujú ako text, takže o tom, ako ich čítať, rozhodne
          tabuľkový procesor pri importe súboru. Reťazce sa zapisujú bez okolitých úvodzoviek,
          pokiaľ ich nepotrebujú.
        </P>
      </Section>

      <Section title="Chyby a hraničné prípady">
        <List>
          <Item>
            <strong>Nie je to pole.</strong> Jeden objekt, napríklad <C>{`{"name":"Ada"}`}</C>,
            zobrazí <C>Vstup musí byť JSON pole</C>. Obaľte ho hranatými zátvorkami a dostanete
            tabuľku s jedným riadkom.
          </Item>
          <Item>
            <strong>Prázdne pole.</strong> <C>[]</C> zobrazí <C>Pole je prázdne</C>, pretože
            neexistuje riadok, z ktorého by sa dala zostaviť hlavička.
          </Item>
          <Item>
            <strong>Neplatný JSON.</strong> Nástroj zobrazí vlastné hlásenie parsera prehliadača.
            Pre <C>{`[{"name": "Ada",}]`}</C> hlásia prehliadače založené na Chromiu{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Ak príčina nie je zrejmá, prežeňte vstup najprv cez{" "}
            <ToolLink id="json-formatter" locale="sk">
              formátovač JSON
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Vnorené objekty a polia.</strong> Nástroj nerozdeľuje vnorené dáta do ďalších
            stĺpcov. Každá vnorená hodnota sa zapíše do svojej bunky ako kompaktný text JSON, takže
            sa nič nestratí a program ju vie spätne spracovať. Ak chcete vnorené pole ako
            samostatný stĺpec, vytiahnite ho najprv pomocou{" "}
            <ToolLink id="json-path" locale="sk">
              JSON path
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Zalomenia riadkov vnútri hodnôt.</strong> Reťazec so znakom nového riadka sa
            dá do úvodzoviek, takže zalomenie zostane v jednej bunke, keď súbor číta tabuľkový
            procesor alebo parser CSV.
          </Item>
          <Item>
            <strong>Čiarky v kľúčoch.</strong> Názvy v hlavičke sa dávajú do úvodzoviek rovnako
            ako hodnoty, takže <C>{`[{"city, country":"London, UK"}]`}</C> dá hlavičku{" "}
            <C>&quot;city, country&quot;</C> a riadok <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Polia jednoduchých hodnôt.</strong> Pole ako <C>[1,2,3]</C> dá jediný stĺpec{" "}
            <C>value</C> s jedným riadkom na položku. V zmiešanom poli, napríklad{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, objekty vyplnia vlastné stĺpce a jednoduché
            hodnoty idú do stĺpca <C>value</C>: <C>name,value</C>, potom <C>Ada,</C> a{" "}
            <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Vnorené hodnoty, úvodzovky a zalomenie riadka">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Pole jednoduchých hodnôt">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Otvorenie CSV v tabuľkovom procesore">
        <P>
          Výstup je vždy oddelený čiarkami. Excel v jazykových nastaveniach, ktoré používajú
          čiarku ako desatinný oddeľovač, ako vo veľkej časti Európy, očakáva
          pri priamom otvorení súboru <C>.csv</C> bodkočiarky. V takom prípade použite dialóg
          importu (Údaje, Z textu/CSV) a zvoľte čiarku ako oddeľovač, alebo preveďte dáta
          pomocou{" "}
          <ToolLink id="csv-json" locale="sk">
            CSV na JSON
          </ToolLink>
          , ktorý z toho istého JSON vie zapísať výstup oddelený bodkočiarkami alebo tabulátormi.
        </P>
        <P>
          Google Sheets a LibreOffice rozpoznajú čiarku automaticky, keď text vložíte alebo
          importujete.
        </P>
      </Section>

      <Section title="Beží vo vašom prehliadači">
        <P>
          Spracovanie aj prevod prebiehajú vo vašom prehliadači pomocou vstavaného{" "}
          <C>JSON.parse</C>. Nástroj s vašimi dátami nerobí žiadnu sieťovú požiadavku a neukladá
          ich, takže sa hodí aj na exporty so zákazníckymi záznamami alebo internými poľami, na
          zariadení, ktorému dôverujete.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="sk">
              CSV na JSON
            </ToolLink>{" "}
            prevádza oboma smermi a umožňuje zvoliť čiarku, bodkočiarku alebo tabulátor.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              Formátovač JSON
            </ToolLink>{" "}
            overí a pekne naformátuje vstup skôr, než ho prevediete.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="sk">
              JSON na YAML
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="json-toon" locale="sk">
              JSON na TOON
            </ToolLink>{" "}
            prevádzajú tie isté dáta do iných textových formátov.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako prevediem JSON na CSV?",
      answer:
        "Vložte pole objektov JSON do poľa JSON pole a stlačte Konvertovať na CSV. Z každého objektu sa stane riadok a z každého kľúča nájdeného v ktoromkoľvek objekte stĺpec. Výsledok skopírujte z poľa CSV výstup.",
    },
    {
      question: "Prečo nástroj hlási Vstup musí byť JSON pole?",
      answer:
        "Vstup sa spracoval ako JSON, ale nie je to pole, zvyčajne ide o jeden objekt. Obaľte ho hranatými zátvorkami, napríklad [{\"name\":\"Ada\"}], alebo najprv vyberte pole z väčšej odpovede.",
    },
    {
      question: "Čo sa stane s vnorenými objektmi a poliami?",
      answer:
        "Zapíšu sa ako kompaktný text JSON do jednej bunky, napríklad {\"x\":1}, v úvodzovkách a so zdvojenými vnútornými úvodzovkami. Nič sa nestratí, ale nerozdelia sa do samostatných stĺpcov; ak ich potrebujete ako vlastné stĺpce, vnorené polia najprv vytiahnite.",
    },
    {
      question: "Čo ak majú moje objekty rôzne kľúče?",
      answer:
        "Hlavička obsahuje každý kľúč, ktorý sa objaví v ktoromkoľvek objekte, v poradí prvého výskytu. Riadky, ktorým kľúč chýba, dostanú v tomto stĺpci prázdnu bunku a hodnoty null sa tiež zapíšu ako prázdne bunky.",
    },
  ],
};
