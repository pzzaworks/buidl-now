import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Erforderlich. Muss ein String sein; über 50 Zeichen ergeben eine Warnung"],
  ["description", "20", "Erforderlich. Muss ein String sein; über 1000 Zeichen ergeben eine Warnung"],
  ["image", "20", "Erforderlich. Muss mit ipfs://, https://, http://, ar:// oder data: beginnen (http:// ergibt eine Warnung, behält aber die Punkte). Fehlt image, zählt stattdessen ein roher SVG-String in image_data"],
  ["attributes", "15", "Muss ein Array sein; gibt nur Punkte, wenn jedes Element trait_type und value hat und ein eventueller display_type gültig ist"],
  ["external_url", "10", "Muss mit http beginnen"],
  ["animation_url", "10", "Eine andere Dateiendung als mp4, webm, mp3, wav, ogg, gltf, glb oder html ergibt eine Warnung; URIs ohne Endung, etwa ipfs://<CID>, bestehen"],
  ["background_color", "5", "Muss aus sechs Hex-Ziffern ohne # bestehen"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT-Metadaten-Validator",
  features: [
    "Eingefügtes JSON validieren oder Metadaten von einer ipfs://-, https://- oder http://-URI abrufen",
    "Prüft name, description, image oder image_data, attributes, external_url, animation_url und background_color",
    "Compliance-Score von 0 bis 100 %",
    "Getrennte Listen für Fehler und Warnungen",
    "Prüft display_type von Attributen gegen die Werte von OpenSea",
    "Vorschau von Name, Beschreibung, Bild-URI und Traits",
  ],
  body: (
    <>
      <Section title="NFT-Metadaten validieren">
        <P>
          Wähle <strong>JSON-Eingabe</strong> und füge die Metadaten ein, oder{" "}
          <strong>URI-Eingabe</strong> und gib die URL ein, die <C>tokenURI</C> deines Contracts
          zurückgibt. Drücke <strong>Metadaten validieren</strong>. Das Ergebnis zeigt einen{" "}
          <strong>Compliance-Score</strong>, eine Liste von <strong>Fehler</strong> und{" "}
          <strong>Warnungen</strong> mit ihrer Anzahl und eine <strong>OpenSea-Vorschau</strong>{" "}
          mit dem Namen, der Beschreibung, den ersten 50 Zeichen der Bild-URI (oder des SVG in{" "}
          <C>image_data</C>) und jedem Trait. Gibt es keine Fehler, erhältst du außerdem „Metadaten
          sind gültig und entsprechen den OpenSea/ERC-721/ERC-1155-Standards!“. Warnungen machen
          Metadaten nicht ungültig.
        </P>
        <P>Diese Metadaten erreichen 100 % ohne Fehler und ohne Warnungen:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Die Metadaten-Standards">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> definiert eine
          optionale Metadaten-Erweiterung: <C>tokenURI(tokenId)</C> gibt eine URI zu einer
          JSON-Datei mit <C>name</C>, <C>description</C> und <C>image</C> zurück. Sein Schema
          listet die drei Felder auf, markiert aber keines davon als erforderlich; der Validator
          behandelt alle drei als erforderlich, weil Wallets und Marktplätze sie erwarten.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> verwendet dieselben
          drei Felder, ergänzt <C>decimals</C>, <C>properties</C> und <C>localization</C> und
          erlaubt, dass die URI <C>{"{id}"}</C> enthält, das Clients durch die Token-ID als 64
          kleingeschriebene Hex-Ziffern ersetzen.
        </P>
        <P>
          Der Rest stammt aus den{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">
            Metadaten-Standards von OpenSea
          </Ext>
          , denen die meisten Marktplätze folgen: <C>attributes</C> mit <C>trait_type</C>,{" "}
          <C>value</C> und einem optionalen <C>display_type</C> (<C>number</C>,{" "}
          <C>boost_number</C>, <C>boost_percentage</C> oder <C>date</C>), <C>external_url</C>,{" "}
          <C>animation_url</C>, <C>background_color</C>, <C>youtube_url</C> und{" "}
          <C>image_data</C>, rohes SVG-Markup für on-chain generierte Bilder, das Marktplätze nur
          verwenden, wenn <C>image</C> fehlt.
        </P>
      </Section>

      <Section title="Wie der Score berechnet wird">
        <P>
          Jedes Feld bringt seine Punkte nur, wenn es vorhanden ist und seine Prüfung besteht, bis
          maximal 100. Ein Feld, das durchfällt, erzeugt statt Punkten einen Fehler oder eine
          Warnung:
        </P>
        <Table caption="Felder, Punkte und Prüfungen" head={["Feld", "Punkte", "Prüfung"]} rows={scoreRows} />
        <P>
          Ein <C>image</C> mit falschem Protokoll, eine <C>background_color</C> mit führendem #
          oder ein Attribut ohne <C>trait_type</C> bringen für dieses Feld nichts. Hinweisende
          Warnungen, etwa ein Name über 50 Zeichen oder ein <C>http://</C>-Bild, behalten die
          Punkte. Name, Beschreibung und Bild allein ergeben 60 % mit einer Warnung: „Kein
          &apos;attributes&apos;-Feld (empfohlen für trait-basierte NFTs)“. Vollständig on-chain
          gespeicherte Metadaten mit Name, Beschreibung, <C>image_data</C> und einem leeren{" "}
          <C>attributes</C>-Array ergeben 75 % ohne Befunde. Jeder andere Schlüssel auf oberster
          Ebene außer <C>properties</C> und <C>youtube_url</C> erzeugt eine Warnung „Unbekanntes
          Feld“, die den Schlüssel nennt.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <P>
          Diese Metadaten haben sechs typische Probleme und erreichen 20 %, allein durch den Namen:
        </P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Was der Validator meldet und wie du es behebst"
          head={["Meldung", "Lösung"]}
          rows={[
            [<C key="m">Erforderliches Feld fehlt: &apos;description&apos;</C>, "Füge einen description-String hinzu"],
            [<C key="m">&apos;image&apos; sollte ipfs://, https://, ar:// oder data: URI verwenden</C>, <>Eine nackte CID ist keine URI; schreibe <C>ipfs://Qm...</C></>],
            [<C key="m">Attribut 0 fehlt &apos;trait_type&apos;</C>, "Benenne den Trait (Attribute werden ab 0 gezählt)"],
            [<C key="m">Attribut 1 hat ungültigen &apos;display_type&apos;: integer</C>, <>Verwende <C>number</C> für numerische Traits</>],
            [<C key="m">&apos;background_color&apos; sollte eine 6-stellige Hex-Farbe sein (ohne #)</C>, <>Schreibe <C>0F172A</C></>],
            [<C key="m">Unbekanntes Feld: &apos;edition&apos; (wird möglicherweise nicht auf allen Plattformen angezeigt)</C>, "Verschiebe eigene Daten in attributes oder ignoriere die Warnung, wenn es so gewollt ist"],
          ]}
        />
        <P>Kenne die Prüfungen, die das Tool nicht durchführt:</P>
        <List>
          <Item>
            ERC-1155-Felder wie <C>decimals</C> und <C>localization</C> werden als unbekannt
            gemeldet.
          </Item>
          <Item>
            Das Tool öffnet die Bild- oder Animations-URLs nicht, ein toter Link besteht also die
            Prüfung.
          </Item>
        </List>
      </Section>

      <Section title="Abruf von einer URI und Datenschutz">
        <P>
          Im URI-Modus wird eine <C>ipfs://</C>-URI zu <C>https://ipfs.io/ipfs/</C> plus dem Rest
          des Pfads umgeschrieben; jeder andere Wert wird so abgerufen, wie er eingegeben wurde.{" "}
          <C>ar://</C> wird nicht umgeschrieben, verwende also stattdessen die URL mit{" "}
          <C>https://arweave.net/</C>. Ein Serverfehler wird zum Beispiel als{" "}
          <C>HTTP 404: Not Found</C> gemeldet. Die Anfrage kommt aus deinem Browser, daher muss der
          Server Cross-Origin-Anfragen erlauben, und dieser Server (oder ipfs.io) sieht deine
          IP-Adresse und die URL. Eine <C>data:application/json;base64,...</C>-URI dekodierst du
          mit dem{" "}
          <ToolLink id="base64-text" locale="de">
            Base64-Decoder
          </ToolLink>{" "}
          und fügst das JSON ein.
        </P>
        <P>
          Im JSON-Modus verlässt nichts deinen Browser. Um das JSON vorher aufzuräumen, nutze den{" "}
          <ToolLink id="json-formatter" locale="de">
            JSON-Formatter
          </ToolLink>
          ; um URIs und eine Data-URI für fertige Metadaten zu erzeugen, sieh dir den{" "}
          <ToolLink id="token-uri-generator" locale="de">
            Token-URI-Generator
          </ToolLink>{" "}
          an.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Welche Felder brauchen NFT-Metadaten?",
      answer:
        "ERC-721 und ERC-1155 beschreiben name, description und image. Marktplätze lesen außerdem attributes (ein Array aus trait_type und value), external_url, animation_url und background_color aus dem Metadaten-Standard von OpenSea. Der Validator verlangt name, description und image (oder image_data, rohes SVG, wenn es kein image gibt) und bewertet den Rest mit Punkten.",
    },
    {
      question: "Warum liegt mein Score unter 100 %, obwohl es keine Fehler gibt?",
      answer:
        "Der Score vergibt Punkte für jedes Feld, das vorhanden ist und seine Prüfung besteht: je 20 für name, description und image, 15 für attributes, je 10 für external_url und animation_url und 5 für background_color. Fehlende optionale Felder senken den Score, ohne Fehler auszulösen, und ein Feld, das seine Prüfung nicht besteht, bringt keine Punkte.",
    },
    {
      question: "Sollte das Bild ipfs:// oder https:// verwenden?",
      answer:
        "Beides wird akzeptiert. ipfs:// bindet das Bild an seinen Content-Hash und funktioniert mit jedem IPFS-Gateway, deshalb verwenden es die meisten Kollektionen. Eine https://-URL hängt davon ab, dass dieser Server online bleibt. Eine nackte CID ohne ipfs:// wird abgelehnt.",
    },
    {
      question: "Warum ergibt background_color mit # eine Warnung?",
      answer:
        "Der Standard von OpenSea definiert background_color als sechs hexadezimale Zeichen ohne führendes #, zum Beispiel 0F172A.",
    },
    {
      question: "Kann es Metadaten direkt aus meinem Contract validieren?",
      answer:
        "Nicht direkt: Es ruft den Contract nicht auf. Lies tokenURI(tokenId) mit einem Block-Explorer oder cast call aus und füge die URI dann im Modus URI-Eingabe ein. Bei data:-URIs, die von On-Chain-Metadaten zurückgegeben werden, dekodierst du den Base64-Teil und fügst das JSON ein.",
    },
  ],
};
