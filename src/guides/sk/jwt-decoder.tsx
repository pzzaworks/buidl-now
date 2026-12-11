import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

export const guide: ToolGuide = {
  heading: "JWT dekodér: prečítajte hlavičku a payload JSON Web Tokenu",
  features: [
    "Dekódovanie JWT hneď po vložení",
    "Hlavička a payload zobrazené ako formátovaný JSON s tlačidlami na kopírovanie",
    "Časové údaje iat, exp a nbf zobrazené ako dátumy vo vašom miestnom čase",
    "Zobrazenie surových segmentov Base64url a podpisu",
    "Zrozumiteľné chyby pri poškodených tokenoch",
    "Beží vo vašom prehliadači; token sa nikam neodosiela",
  ],
  body: (
    <>
      <Section title="Dekódujte JWT">
        <P>
          Vložte token do poľa <strong>JWT token</strong>. Dekóduje sa okamžite, bez stláčania
          tlačidla, do troch panelov:
        </P>
        <List>
          <Item>
            <strong>Hlavička</strong>: zakódovaný segment a dekódovaný JSON, zvyčajne
            podpisový algoritmus (<C>alg</C>) a typ (<C>typ</C>).
          </Item>
          <Item>
            <strong>Telo (payload)</strong>: zakódovaný segment, dekódované claims ako JSON a
            zoznam <strong>Časové nároky (claims)</strong>, ktorý zmení <C>iat</C>, <C>exp</C> a{" "}
            <C>nbf</C> na čitateľné dátumy v miestnom časovom pásme a formáte vášho prehliadača.
          </Item>
          <Item>
            <strong>Podpis</strong>: tretí segment tak, ako je v tokene.
          </Item>
        </List>
        <Pre label="JWT token">{exampleJwt}</Pre>
        <Pre label="Hlavička, dekódovaná">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, dekódovaný">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Tu je <C>iat</C> 1516239022, čo je 2018-01-18 01:30:22 UTC; zoznam časových claims ho
          zobrazí ako <strong>Vydané (iat)</strong> vo vašom vlastnom časovom pásme.
        </P>
      </Section>

      <Section title="Ako je JWT zostavený">
        <P>
          JSON Web Token, definovaný v{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, sú tri segmenty
          Base64url oddelené bodkami: <C>header.payload.signature</C>. Hlavička a payload sú
          objekty JSON. Podpis sa počíta z prvých dvoch segmentov algoritmom uvedeným v hlavičke
          podľa{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url je Base64 so znakmi <C>-</C> a <C>_</C> namiesto <C>+</C> a <C>/</C> a bez
          dopĺňania <C>=</C>; dekodér pred dekódovaním dopĺňanie obnoví.
        </P>
        <Table
          caption="Registrované claims JWT"
          head={["Claim", "Názov", "Význam"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (vydavateľ)", "Kto token vytvoril a podpísal"],
            [<C key="c">sub</C>, "Subject (subjekt)", "O kom token je, zvyčajne ID používateľa"],
            [<C key="c">aud</C>, "Audience (adresát)", "Pre ktorú službu je token určený"],
            [<C key="c">exp</C>, "Expiration time (čas vypršania)", "Unixové sekundy, po ktorých sa token musí odmietnuť"],
            [<C key="c">nbf</C>, "Not before (nie skôr ako)", "Unixové sekundy, pred ktorými sa token musí odmietnuť"],
            [<C key="c">iat</C>, "Issued at (čas vydania)", "Unixové sekundy, keď bol token vytvorený"],
            [<C key="c">jti</C>, "JWT ID", "Jedinečné ID na odhalenie opakovaného použitia (replay)"],
          ]}
        />
        <P>
          Tri časové claims sú v sekundách, nie v milisekundách. Ak chcete niektorý overiť ručne,
          vložte ho do{" "}
          <ToolLink id="epoch-converter" locale="sk">
            prevodníka epoch času
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Dekódovanie nie je overenie">
        <P>
          Tento nástroj iba dekóduje. Nekontroluje podpis a neporovnáva <C>exp</C> ani{" "}
          <C>nbf</C> s aktuálnym časom, takže sfalšovaný alebo expirovaný token sa dekóduje
          rovnako pekne ako platný. Ktokoľvek, kto má token, si môže jeho payload prečítať
          rovnakým spôsobom, čo znamená:
        </P>
        <List>
          <Item>
            Nikdy nedávajte do payloadu JWT tajomstvá, heslá ani citlivé osobné údaje, ak token
            nie je aj šifrovaný (JWE).
          </Item>
          <Item>
            Nikdy na serveri neverte claims bez overenia podpisu udržiavanou knižnicou a pevne
            stanovte algoritmy, ktoré prijímate. Tokeny s <C>{`"alg": "none"`}</C> alebo s
            neočakávaným algoritmom sa musia odmietnuť.
          </Item>
          <Item>
            Pri každej požiadavke kontrolujte <C>exp</C>, <C>nbf</C>, <C>iss</C> a <C>aud</C>.{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, aktuálne osvedčené
            postupy pre JWT, uvádza bežné útoky.
          </Item>
        </List>
      </Section>

      <Section title="Chybové hlásenia a nástrahy">
        <Table
          caption="Chyby dekodéra a ich obvyklá príčina"
          head={["Správa", "Obvyklá príčina"]}
          rows={[
            [
              <C key="m">Neplatný formát JWT. JWT musí mať presne 3 časti oddelené bodkami.</C>,
              "Skopírovala sa iba časť tokenu alebo ide o šifrovaný token JWE, ktorý má 5 častí",
            ],
            [
              <C key="m">Neplatné kódovanie base64</C>,
              "Token má stále predponu Bearer z hlavičky Authorization alebo bol segment odrezaný",
            ],
            [<C key="m">Neplatný JSON v hlavičke</C>, "Prvý segment sa dekóduje, ale nie na JSON"],
            [<C key="m">Neplatný JSON v tele (payload)</C>, "Druhý segment sa dekóduje, ale nie na JSON"],
          ]}
        />
        <P>
          Vložte samotný token: skopírujte to, čo nasleduje za <C>Bearer </C> v hlavičke, nie
          celú hodnotu hlavičky. Prázdny podpis, ako pri nezabezpečenom tokene končiacom bodkou,
          sa prijme a zobrazí ako prázdny.
        </P>
        <P>
          Hlavička a payload sa čítajú ako UTF-8, ako to vyžaduje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>, takže
          claims s diakritikou, inými písmami alebo emoji sa zobrazia tak, ako sú napísané:
          payload s <C>{`"name": "José Müller"`}</C> zobrazí <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          JWT je zvyčajne živé prihlasovacie oprávnenie: kto ho má, môže konať ako používateľ,
          kým token nevyprší. Tento dekodér beží celý vo vašom prehliadači. Token sa neodosiela
          na server, nezapisuje sa do logov ani sa neukladá a neexistuje žiadny odkaz na
          zdieľanie. Napriek tomu, keď sa dá, uprednostnite testovacie alebo expirované tokeny a
          s vloženým produkčným tokenom zaobchádzajte ako s heslom.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="sk">
              Base64 kódovač a dekodér
            </ToolLink>{" "}
            pre jednotlivé segmenty.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            na skúmanie veľkých payloadov.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="sk">
              Prevodník epoch času
            </ToolLink>{" "}
            pre hodnoty <C>exp</C>, <C>iat</C> a <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako dekódovať JWT?",
      answer:
        "Vložte token do poľa JWT token. Hlavička a payload sa okamžite zobrazia ako formátovaný JSON a iat, exp a nbf sa zobrazia aj ako dátumy vo vašom miestnom čase.",
    },
    {
      question: "Overuje tento nástroj podpis JWT?",
      answer:
        "Nie. Iba dekóduje hlavičku a payload a zobrazí segment podpisu. Skôr, ako uveríte akémukoľvek claimu, overte tokeny na serveri pomocou knižnice JWT a správneho kľúča.",
    },
    {
      question: "Je bezpečné vložiť sem JWT?",
      answer:
        "Token sa dekóduje vo vašom prehliadači a neodosiela sa na server ani sa neukladá. JWT je však stále prihlasovacie oprávnenie, preto uprednostnite testovacie alebo expirované tokeny a živý token nikdy nezdieľajte.",
    },
    {
      question: "Prečo dostávam Neplatné kódovanie base64?",
      answer:
        "Vstup zvyčajne stále obsahuje predponu Bearer z hlavičky Authorization alebo sa token pri kopírovaní odrezal. Vložte iba tri segmenty oddelené bodkami.",
    },
    {
      question: "Čo znamenajú exp, iat a nbf?",
      answer:
        "Sú to unixové časové značky v sekundách: exp je čas vypršania tokenu, iat je čas jeho vydania a nbf je čas, pred ktorým token nie je platný.",
    },
  ],
};
