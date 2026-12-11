import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Generátor QR kódov: text a URL do PNG",
  features: [
    "QR kódy z akéhokoľvek textu, URL alebo štruktúrovaného obsahu",
    "Veľkosť obrázka od 128 do 1024 pixelov, predvolene 256",
    "Stiahnutie ako súbor PNG presne v zvolenej veľkosti",
    "Štandardná tichá zóna so šírkou 4 moduly (ISO/IEC 18004)",
    "Automatický výber najmenšej verzie QR, úroveň korekcie chýb M",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vytvorte QR kód">
        <P>
          Napíšte alebo vložte obsah do poľa <strong>Text alebo URL</strong>, nastavte{" "}
          <strong>Veľkosť QR kódu (128-1024)</strong> v pixeloch a stlačte{" "}
          <strong>Vygenerovať QR kód</strong>. Kód sa zobrazí nižšie ako čierny obrázok na bielom
          pozadí a <strong>Stiahnuť QR kód</strong> ho uloží ako <C>qrcode.png</C>.
        </P>
        <P>
          Veľkosť začína na 256 a prijíma celé čísla od 128 do 1024. Pri čomkoľvek inom vrátane 0
          alebo prázdneho poľa sa pod poľom zobrazí{" "}
          <strong>Veľkosť musí byť celý počet pixelov od 128 do 1024.</strong> a nič sa
          nevygeneruje. Pri prázdnom vstupe alebo vstupe len s medzerami sa zobrazí{" "}
          <strong>Zadajte text alebo URL</strong>. Pri vstupe, ktorý je príliš veľký pre
          akýkoľvek QR kód, sa zobrazí <strong>Nepodarilo sa vygenerovať QR kód</strong>. Okrem
          tejto kontroly sa text zakóduje presne tak, ako je napísaný, takže medzera alebo
          zalomenie riadka na konci sa stane súčasťou dát.
        </P>
      </Section>

      <Section title="Čo sa do kódu zapíše">
        <P>
          Nástroj používa knižnicu{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, ktorá sa riadi
          štandardom QR Code, ISO/IEC 18004. Vyberie najmenšiu zo 40 verzií QR, do ktorej sa vaše
          dáta zmestia, od 21 × 21 modulov (verzia 1) až po 177 × 177 (verzia 40), a rozdelí text
          na číselné, alfanumerické a bajtové segmenty, aby bol kód čo najmenší. Korekcia chýb je
          pevne nastavená na úroveň M, ktorá dokáže obnoviť približne 15 % poškodených alebo
          zakrytých modulov.
        </P>
        <Table
          caption="Ukážkové vstupy a verzia QR, ktorú potrebujú"
          head={["Vstup", "Verzia", "Moduly"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Menej znakov znamená menej a väčších modulov, ktoré sa ľahšie naskenujú z diaľky alebo
          pri malej tlači, preto dlhé URL podľa možnosti skráťte.
        </P>
      </Section>

      <Section title="Koľko sa zmestí do jedného QR kódu">
        <Table
          caption="Maximum dát pri úrovni korekcie chýb M (verzia 40)"
          head={["Obsah", "Maximum"]}
          rows={[
            ["Iba číslice", "5 596 číslic"],
            ["Veľké písmená A-Z, číslice, medzera a $%*+-./:", "3 391 znakov"],
            ["Akýkoľvek iný text (bajty UTF-8)", "2 331 bajtov"],
          ]}
        />
        <P>
          Čokoľvek mimo alfanumerickej množiny vrátane malých písmen používa bajtový režim a znaky
          mimo ASCII zaberajú v UTF-8 každý viac než jeden bajt: <C>é</C> má 2 bajty, takže sa ich
          zmestí iba 1 165. Kódy blízko týchto limitov sú husté a telefónom sa ťažko skenujú; pri
          všetkom, čo budú skenovať ľudia, držte obsah na niekoľkých stovkách znakov.
        </P>
      </Section>

      <Section title="Formáty obsahu pre Wi-Fi, kontakty a ďalšie">
        <P>
          QR kód ukladá iba text. Telefóny s týmto textom niečo urobia, keď zodpovedá známemu
          formátu, a nástroj zakóduje čokoľvek, čo napíšete, takže formát píšete sami. Stránka{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing Barcode Contents
          </Ext>{" "}
          dokumentuje formáty, ktorým rozumie väčšina skenovacích aplikácií:
        </P>
        <Pre label="Bežné formáty obsahu">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          V obsahu <C>WIFI:</C> treba znaky <C>\</C>, <C>;</C>, <C>,</C>, <C>:</C> a{" "}
          <C>&quot;</C> vnútri hodnoty escapovať spätnou lomkou, inak sa názov siete alebo heslo,
          ktoré ich obsahuje, oreže. Parametre dotazu v URL by mali byť percentuálne zakódované
          pomocou{" "}
          <ToolLink id="url-encoder" locale="sk">
            URL enkodéra
          </ToolLink>{" "}
          a internacionalizovanú doménu môžete zapísať v jej ASCII tvare pomocou{" "}
          <ToolLink id="punycode" locale="sk">
            prevodníka Punycode
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Veľkosť, okraje a tlač">
        <List>
          <Item>
            <strong>Veľkosť v pixeloch.</strong> Stiahnutý PNG má presne nastavenú veľkosť. Každý
            modul dostane rovnaký celý počet pixelov, takže žiadny modul nie je rozmazaný ani
            širší než jeho susedia, a zvyšné pixely rozšíria biely okraj. Napríklad{" "}
            <C>https://example.com</C> pri 256 pixeloch má 7-pixelové moduly so 40-pixelovým
            okrajom hore a vľavo a 41 pixelmi dole a vpravo. 5 596 číslic pri 1024 pixeloch dostane
            5-pixelové moduly.
          </Item>
          <Item>
            <strong>Dáta príliš husté pre danú veľkosť.</strong> Kód potrebuje aspoň jeden pixel na
            modul plus okraj. Ak sa nezmestí, nástroj namiesto vytvorenia väčšieho súboru zobrazí
            správu ako{" "}
            <strong>
              Tento text potrebuje veľkosť aspoň 185 pixelov, aby každý modul dostal celý pixel.
              Zväčšite veľkosť alebo skráťte text.
            </strong>{" "}
            (5 596 číslic pri 128 pixeloch).
          </Item>
          <Item>
            <strong>Tichá zóna.</strong> Nástroj pridá na každej strane biely okraj široký aspoň 4
            moduly, ako to vyžaduje ISO/IEC 18004. Keď kód umiestňujete na tmavé alebo rušné
            pozadie, ponechajte tento okraj biely.
          </Item>
          <Item>
            <strong>Kontrast.</strong> Kód nechajte tmavý na svetlom. Invertované farby alebo farby
            s nízkym kontrastom niektoré skenery nezvládnu.
          </Item>
          <Item>
            <strong>Statický obsah.</strong> Dáta sú priamo v obrázku. Neexistuje žiadne
            presmerovanie, počítadlo skenov ani expirácia a vytlačený kód už neskôr nezmeníte,
            preto ho pred tlačou otestujte telefónom.
          </Item>
        </List>
      </Section>

      <Section title="Súkromné od základu">
        <P>
          QR kód sa kreslí vo vašom prehliadači a PNG sa tam vytvorí ako data URL. Váš text sa
          neposiela na server ani neukladá, takže môžete zakódovať heslo k Wi-Fi bez toho, aby
          prešlo službou tretej strany. Ak chcete obrázok vložiť do HTML alebo CSS,{" "}
          <ToolLink id="image-base64" locale="sk">
            prevodník obrázkov do Base64
          </ToolLink>{" "}
          premení stiahnutý PNG na data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť QR kód pre URL?",
      answer:
        "Vložte celú URL vrátane https:// do poľa Text alebo URL, zvoľte veľkosť a stlačte Vygenerovať QR kód. Potom stlačte Stiahnuť QR kód a uložte ho ako PNG.",
    },
    {
      question: "Ako vytvoriť QR kód pre Wi-Fi?",
      answer:
        "Zadajte obsah ako WIFI:T:WPA;S:YourNetwork;P:YourPassword;; a vygenerujte kód. Každú spätnú lomku, bodkočiarku, čiarku, dvojbodku alebo dvojitú úvodzovku v názve či hesle escapujte spätnou lomkou.",
    },
    {
      question: "Vypršia QR kódy?",
      answer:
        "Nie. Obsah je uložený priamo v obrázku, bez presmerovania alebo sledovacej služby, takže kód funguje, kým je obsah platný. Po vytlačení ho tiež nemožno upraviť.",
    },
    {
      question: "Koľko textu sa zmestí do QR kódu?",
      answer:
        "Pri úrovni korekcie chýb, ktorú tento nástroj používa (M), až 5 596 číslic, 3 391 alfanumerických znakov s veľkými písmenami alebo 2 331 bajtov iného textu. Pri dlhšom vstupe sa zobrazí Nepodarilo sa vygenerovať QR kód.",
    },
    {
      question: "Posielajú sa moje dáta niekam?",
      answer: "Nie. QR kód sa generuje vo vašom prehliadači a text sa nenahráva ani neukladá.",
    },
  ],
};
