import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx. The tool searches descriptions in
// the active locale, so the description matches here (auth, rate, lim) were checked
// against the Slovak catalog instead.

export const guide: ToolGuide = {
  heading: "HTTP stavové kódy: prehľadávateľná referencia",
  features: [
    "62 stavových kódov HTTP od 100 do 511 s reason phrase",
    "Vyhľadávanie podľa kódu, názvu alebo popisu",
    "Filtrovanie podľa triedy: 1xx, 2xx, 3xx, 4xx a 5xx",
    "Krátky popis každého kódu po kliknutí",
  ],
  body: (
    <>
      <Section title="Vyhľadajte stavový kód HTTP">
        <P>
          Píšte do poľa <strong>Hľadať stavové kódy</strong>, aby ste zoznam zúžili, alebo
          tlačidlami <strong>Filtrovať podľa kategórie</strong> zobrazte iba jednu triedu.
          Počítadlo ukazuje, koľko kódov vyhovuje, napríklad{" "}
          <strong>Zobrazuje sa 10 z 62 stavových kódov</strong>. Kliknutím na kód rozbalíte jeho
          popis a ďalším kliknutím ho zbalíte. <strong>Obnoviť filtre</strong> vymaže vyhľadávanie
          aj kategóriu.
        </P>
        <P>Vyhľadávanie nájde ľubovoľnú časť kódu, reason phrase alebo popisu:</P>
        <Table
          caption="Príklady vyhľadávania a kódy, ktoré vrátia"
          head={["Hľadaný výraz", "Výsledky"]}
          rows={[
            [<C key="q">40</C>, "400 až 409 (10 kódov)"],
            [<C key="q">5</C>, "Každý kód, ktorý obsahuje 5: 205, 305, 405, 415, 425, 451 a všetkých 11 kódov od 500 do 511"],
            [<C key="q">auth</C>, "203, 401, 407 a 511"],
            [<C key="q">redirect</C>, "307 a 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Keďže sa popisy prehľadávajú ako obyčajný text, krátke slovo sa môže zhodovať aj vo
          vnútri dlhšieho: <C>rate</C> nájde 429 Too Many Requests vďaka výrazu „rate limiting“ v
          jeho popise a <C>lim</C> nájde okrem 429 aj 408 a 413, ktorých popisy obsahujú „časový
          limit“ a „limity“. Medzery okolo dopytu sa ignorujú, takže vložené{" "}
          <C> 404 </C> stále nájde 404.
        </P>
      </Section>

      <Section title="Päť tried stavových kódov">
        <P>
          Prvá číslica stavového kódu je jeho trieda.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, sekcia 15</Ext>{" "}
          definuje päť tried a väčšinu kódov. Klient, ktorý dostane kód, ktorý nepozná, s ním musí
          zaobchádzať ako s kódom x00 tej istej triedy, takže neznámy 4xx sa spracuje ako 400.
        </P>
        <Table
          caption="Triedy stavových kódov HTTP"
          head={["Trieda", "Význam", "Kódy v nástroji"]}
          rows={[
            ["1xx informačné", "Priebežná odpoveď; finálna nasleduje", "4"],
            ["2xx úspech", "Požiadavka bola prijatá, pochopená a akceptovaná", "10"],
            ["3xx presmerovanie", "Klient musí urobiť ďalší krok, zvyčajne nasledovať Location", "8"],
            ["4xx Chyba klienta", "Požiadavka je nesprávna alebo nie je povolená", "29"],
            ["5xx Chyba servera", "Server zlyhal pri požiadavke, ktorá vyzerala platne", "11"],
          ]}
        />
        <P>
          Niekoľko kódov pochádza z iných RFC: 102, 207, 208, 423, 424, 507 a 508 z WebDAV a jeho
          rozšírení, 103 z RFC 8297, 425 z RFC 8470 a 428, 429, 431 a 511 z RFC 6585.{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            Register stavových kódov IANA
          </Ext>{" "}
          uvádza každý registrovaný kód s dokumentom, ktorý ho definuje.
        </P>
      </Section>

      <Section title="Kódy, ktoré sa ľahko zamieňajú">
        <List>
          <Item>
            <strong>401 vs 403.</strong> 401 znamená, že požiadavka nemá platné prihlasovacie
            údaje, a prichádza s hlavičkou <C>WWW-Authenticate</C>; prihlásenie môže pomôcť. 403
            znamená, že server vie, kto ste, alebo mu na tom nezáleží, a aj tak odmieta.
          </Item>
          <Item>
            <strong>301 a 302 vs 308 a 307.</strong> Všetky štyri presmerúvajú. Pri 301 a 302
            môžu klienti pri nasledovaní presmerovania zmeniť POST na GET; 308 (trvalé) a 307
            (dočasné) vyžadujú rovnakú metódu aj telo. 303 vždy znamená „výsledok si načítajte
            pomocou GET“.
          </Item>
          <Item>
            <strong>400 vs 422.</strong> 400 je pre požiadavku, ktorú server nevie sparsovať. 422
            je pre správne vytvorenú požiadavku, ktorej obsah neprejde validáciou, napríklad telo
            JSON s chýbajúcim povinným poľom.
          </Item>
          <Item>
            <strong>404 vs 410.</strong> 404 hovorí, že tam momentálne nič nie je. 410 hovorí, že
            zdroj bol zámerne odstránený a už sa nevráti, čo umožní cache a crawlerom ho vyradiť.
          </Item>
          <Item>
            <strong>502, 503 a 504.</strong> 502 a 504 pochádzajú z brány alebo proxy: upstream
            poslal neplatnú odpoveď (502) alebo žiadnu včas (504). 503 znamená, že samotná služba
            je preťažená alebo mimo prevádzky kvôli údržbe, často s hlavičkou{" "}
            <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> nie je chyba. Odpovedá na podmienenú požiadavku (
            <C>If-None-Match</C> alebo <C>If-Modified-Since</C>) a hovorí klientovi, aby použil
            svoju kópiu z cache.
          </Item>
        </List>
      </Section>

      <Section title="Názvy podľa RFC 9110">
        <P>
          Reason phrase sa riadia RFC 9110. Dve z nich boli premenované oproti frázam, ktoré mnohé
          servery a frameworky stále posielajú, a nástroj zobrazuje starý názov vedľa nového. Oba
          názvy sa dajú vyhľadať, takže <C>payload</C> aj <C>Content Too Large</C> nájdu 413:
        </P>
        <Table
          caption="Reason phrase premenované v RFC 9110"
          head={["Kód", "Názov v RFC 9110", "Starší názov"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          Nástroj uvádza 418 ako I&apos;m a Teapot z aprílového RFC 2324; RFC 9110 označuje 418
          ako (Unused) a rezervovaný. Reason phrase je aj tak iba informatívna: klienti sa riadia
          číslom a HTTP/2 a HTTP/3 frázu vôbec neposielajú. Kód 306 (nepoužívaný) v zozname nie
          je a nie sú tam ani kódy jednotlivých dodávateľov, ako nginx 499 alebo rozsah 52x od
          Cloudflare, ktoré nie sú v registri IANA.
        </P>
      </Section>

      <Section title="Zistite stavový kód URL">
        <P>
          Táto referencia neposiela požiadavky. Ak chcete vidieť, čo server skutočne vracia,
          použite curl alebo vlastný kód:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          Všimnite si, že <C>fetch</C> pri odpovediach 4xx alebo 5xx nevyhodí výnimku; promise sa
          zamietne iba pri sieťových chybách, preto si <C>res.ok</C> alebo <C>res.status</C>{" "}
          skontrolujte sami.
        </P>
      </Section>

      <Section title="Súkromie a súvisiace nástroje">
        <P>
          Zoznam je súčasťou stránky a vyhľadávanie aj filtrovanie bežia vo vašom prehliadači. Nič,
          čo napíšete, sa nikam neodosiela. Pri ladení odpovede API spraví telo čitateľným{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovač
          </ToolLink>
          ,{" "}
          <ToolLink id="jwt-decoder" locale="sk">
            JWT dekodér
          </ToolLink>{" "}
          pomôže pri 401 spôsobenom expirovaným tokenom a{" "}
          <ToolLink id="url-encoder" locale="sk">
            URL kodér
          </ToolLink>{" "}
          opraví chyby 400 spôsobené neescapovanými znakmi v query stringu.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aký je rozdiel medzi 401 a 403?",
      answer:
        "401 Unauthorized znamená, že požiadavka nemá platné prihlasovacie údaje, a server pošle hlavičku WWW-Authenticate, aby sa klient mohol autentifikovať. 403 Forbidden znamená, že server požiadavke porozumel a odmieta ju, a opätovné poslanie prihlasovacích údajov na tom nič nezmení.",
    },
    {
      question: "Mám na trvalé presmerovanie použiť 301 alebo 308?",
      answer:
        "Oba sú trvalé. Pri 301 môžu klienti pri nasledovaní zmeniť POST na GET. 308 vyžaduje, aby klient zopakoval rovnakú metódu aj telo, preto použite 308 pre API endpointy, ktoré prijímajú POST, PUT alebo DELETE, a 301 pre obyčajné presuny stránok.",
    },
    {
      question: "Kedy má API vrátiť 422 namiesto 400?",
      answer:
        "400 vráťte, keď sa požiadavka nedá sparsovať, napríklad pri pokazenom JSON alebo chybnej hlavičke. 422 vráťte, keď je požiadavka správne vytvorená, ale jej obsah je neplatný, napríklad chýba povinné pole alebo je hodnota mimo rozsahu.",
    },
    {
      question: "Aký je rozdiel medzi 502, 503 a 504?",
      answer:
        "502 Bad Gateway a 504 Gateway Timeout pochádzajú z proxy alebo load balancera: upstream server poslal neplatnú odpoveď (502) alebo žiadnu včas (504). 503 Service Unavailable znamená, že samotná služba momentálne nedokáže spracovať požiadavky, napríklad počas údržby alebo pri preťažení.",
    },
    {
      question: "Prečo v zozname nenájdem niektorý stavový kód?",
      answer:
        "Zoznam obsahuje 62 kódov od 100 do 511, všetky z registra IANA. Kódy dodávateľov, ako nginx 499 alebo Cloudflare 520 až 527, nie sú registrované a nie sú zahrnuté. Kódy premenované v RFC 9110 nájdete pod oboma názvami: Payload Too Large aj Content Too Large nájdu 413.",
    },
  ],
};
