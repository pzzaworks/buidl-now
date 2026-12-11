import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Kodér a dekodér HTML entít",
  features: [
    "Escapovanie & < > \" ' a / na HTML entity",
    "Dekódovanie tých istých entít späť na znaky, navyše &apos;, vždy o jednu vrstvu",
    "Dve upraviteľné polia, kódovanie a dekódovanie oboma smermi",
    "Text mimo ASCII zostáva nezmenený",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Kódovanie a dekódovanie HTML entít">
        <P>
          Nástroj má dve polia. Napíšte alebo vložte text do poľa <strong>Obyčajný text</strong>{" "}
          a stlačte <strong>Zakódovať</strong>; pole <strong>HTML zakódovaný text</strong> sa
          vyplní escapovanou verziou. Escapovaný text vložte do dolného poľa a stlačte{" "}
          <strong>Dekódovať</strong>, aby ste znaky dostali späť do horného. Obe polia zostávajú
          upraviteľné, takže môžete prechádzať tam a späť; <strong>Obnoviť</strong> vymaže obe.
        </P>
        <Pre label="Obyčajný text">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML zakódovaný text">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Keď zakódovanú verziu vložíte do stránky, zobrazí značkovanie ako text namiesto toho,
          aby vytvorila odkaz. Takto dokumentácia zobrazuje zdrojový kód HTML a takto šablóny
          bránia tomu, aby sa z používateľského vstupu stali značky.
        </P>
      </Section>

      <Section title="Ktoré znaky sa kódujú">
        <Table
          caption="Znaky, ktoré kodér nahrádza"
          head={["Znak", "Entita", "Prečo na tom záleží"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Začína každú entitu, takže doslovný znak sa musí escapovať ako prvý"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Začína značku"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Ukončuje značku"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Ukončuje hodnotu atribútu v dvojitých úvodzovkách"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Ukončuje hodnotu atribútu v jednoduchých úvodzovkách"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML to nevyžaduje; escapuje sa z opatrnosti, neškodí"],
          ]}
        />
        <P>
          Všetko ostatné prejde bez zmeny vrátane písmen s diakritikou, symbolov a emoji:{" "}
          <C>café © 2024 →</C> zostane presne tak, ako je. To je správne pre stránky doručované
          v UTF-8, čo je dnes takmer každá stránka. Nástroj nemení znaky na pomenované entity ako{" "}
          <C>{"&copy;"}</C> alebo <C>{"&eacute;"}</C>.
        </P>
        <P>
          Pravidlá pre entity, nazývané aj odkazy na znaky (character references), nájdete v{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Čomu rozumie dekódovanie">
        <P>
          Dekódovanie obracia presne entity kodéra a navyše <C>{"&apos;"}</C>: <C>{"&amp;"}</C>,{" "}
          <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> a <C>{"&apos;"}</C>. Takže{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> sa zmení na{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Nie je to úplný dekodér HTML entít. Tieto zostanú tak, ako sú:</P>
        <List>
          <Item>
            Iné pomenované entity, napríklad <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> alebo{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Číselné odkazy v iných zápisoch, napríklad <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> alebo{" "}
            <C>{"&#x2f;"}</C> s malými písmenami.
          </Item>
          <Item>
            Entity s inou veľkosťou písmen, napríklad <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Dekódovanie odstráni presne jednu vrstvu escapovania, takže je inverzné ku kódovaniu.
          Dvakrát escapovaný text, <C>{"&amp;lt;b&amp;gt;"}</C>, sa zmení na <C>{"&lt;b&gt;"}</C>;
          opätovné dekódovanie tohto výsledku dá <C>{"<b>"}</C>. Ľahko tak zistíte, koľkokrát bola
          hodnota escapovaná. Pre číselné odkazy na akýkoľvek znak dekóduje{" "}
          <ToolLink id="unicode-escape" locale="sk">
            Unicode escape kodér
          </ToolLink>{" "}
          tvary <C>{"&#x...;"}</C> a <C>{"&#...;"}</C> vo svojom režime HTML.
        </P>
      </Section>

      <Section title="Escapovanie a XSS">
        <P>
          Cross-site scripting (XSS) nastáva, keď sa používateľský vstup dostane na stránku ako
          značkovanie. Zakódovanie vstupu zmení <C>{"<script>alert(1)</script>"}</C> na{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, čo prehliadač zobrazí ako text a
          nikdy nespustí.
        </P>
        <P>
          Takéto escapovanie chráni dve miesta: text medzi značkami a hodnoty atribútov v
          úvodzovkách. Nezabezpečí vstup vo vnútri bloku <C>{"<script>"}</C>, obsluhy udalosti ako{" "}
          <C>onclick</C>, URL (odkaz <C>javascript:</C> nepotrebuje vôbec žiadne špeciálne
          znaky), CSS ani atribútu bez úvodzoviek. Pravidlo pre každý kontext opisuje{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>
          .
        </P>
        <P>
          V kóde aplikácie uprednostnite escapovanie, ktoré za vás robí váš framework: React, Vue,
          Angular, Svelte a väčšina serverových šablónovacích nástrojov predvolene escapuje
          vkladané hodnoty. Tento nástroj použite na jednorazové úlohy, napríklad na písanie
          príkladov HTML do dokumentácie, prípravu útržku pre pole v CMS alebo kontrolu, ako
          hodnota vyzerá po escapovaní.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Kódovanie a dekódovanie sú jednoduché náhrady textu vo vašom prehliadači. Nástroj nič
          neposiela cez sieť a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="sk">
              URL kodér
            </ToolLink>{" "}
            pre hodnoty vložené do URL alebo query stringu.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="sk">
              Escapovanie a unescapovanie reťazcov
            </ToolLink>{" "}
            so sekvenciami so spätnou lomkou ako <C>{"\\n"}</C> a <C>{'\\"'}</C>, ako v
            reťazcových literáloch.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="sk">
              HTML formátovač
            </ToolLink>{" "}
            na odsadenie značkovania pred escapovaním.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="sk">
              Markdown na HTML
            </ToolLink>{" "}
            na vytvorenie samotného značkovania.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako escapovať špeciálne znaky HTML?",
      answer:
        "Vložte text do poľa Obyčajný text a stlačte Zakódovať. Znaky & < > \" ' a / sa nahradia za &amp; &lt; &gt; &quot; &#39; a &#x2F; a všetko ostatné zostane nezmenené.",
    },
    {
      question: "Ako dekódovať HTML entity?",
      answer:
        "Vložte zakódovaný text do poľa HTML zakódovaný text a stlačte Dekódovať. Dekóduje &amp; &lt; &gt; &quot; &#39; &#x2F; a &apos;. Iné pomenované a číselné entity, napríklad &copy; alebo &#60;, zostanú tak, ako sú.",
    },
    {
      question: "Zabráni kódovanie HTML útokom XSS?",
      answer:
        "Zabráni XSS v texte medzi značkami a v hodnotách atribútov v úvodzovkách. Nestačí vo vnútri blokov script, atribútov obsluhy udalostí, URL, CSS ani atribútov bez úvodzoviek, ktoré každé potrebujú vlastné kódovanie alebo validáciu.",
    },
    {
      question: "Prečo sa písmená s diakritikou a emoji nekódujú?",
      answer:
        "V HTML nemajú žiadny špeciálny význam. Na stránke doručovanej v UTF-8 sa môžu objaviť tak, ako sú, takže nástroj escapuje iba znaky, ktoré môžu zmeniť značkovanie.",
    },
  ],
};
