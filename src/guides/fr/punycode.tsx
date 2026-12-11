import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Convertisseur Punycode pour les noms de domaine internationalisés",
  features: [
    "Convertit les noms de domaine Unicode en forme Punycode (xn--)",
    "Décode les libellés xn-- en Unicode",
    "Conversion libellé par libellé ; les libellés ASCII restent tels quels",
    "Collez une URL complète ou une adresse e-mail : seul le nom d'hôte est converti",
    "Erreurs claires pour les libellés xn-- invalides et les caractères interdits",
    "Algorithme Punycode de la RFC 3492, emoji et autres caractères hors BMP compris",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir un nom de domaine">
        <P>
          Choisissez <strong>Encoder (Unicode vers Punycode)</strong> ou{" "}
          <strong>Décoder (Punycode vers Unicode)</strong>, saisissez un nom de domaine et cliquez
          sur <strong>Encoder en Punycode</strong> ou <strong>Décoder en Unicode</strong>. Le
          résultat apparaît en dessous avec un bouton de copie. <strong>Réinitialiser</strong>{" "}
          efface l&apos;entrée et le résultat.
        </P>
        <Table
          caption="Domaines Unicode et leur forme Punycode"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Le domaine est découpé aux points et chaque libellé est converti séparément. Les
          libellés déjà en ASCII simple, comme <C>de</C> ou <C>example</C>, restent inchangés. Le
          décodage convertit chaque libellé qui commence par <C>xn--</C> et laisse le reste tel
          quel.
        </P>
      </Section>

      <Section title="Comment fonctionne Punycode">
        <P>
          Le DNS ne transporte que des lettres, des chiffres et des tirets. Les noms de domaine
          internationalisés (IDN) contournent cette limite en stockant chaque libellé non ASCII
          sous une forme ASCII, définie par{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> et
          utilisée par{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext> :
        </P>
        <List ordered>
          <Item>
            Tous les caractères ASCII du libellé sont recopiés d&apos;abord, suivis d&apos;un
            tiret : <C>münchen</C> commence par <C>mnchen-</C>.
          </Item>
          <Item>
            Les caractères non ASCII et leurs positions sont encodés sous la forme d&apos;un nombre
            compact écrit en <C>a-z</C> et <C>0-9</C> : ici, <C>3ya</C> signifie « insérer ü à la
            position 1 ».
          </Item>
          <Item>
            Le préfixe <C>xn--</C> marque le libellé comme encodé, ce qui donne{" "}
            <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Un libellé écrit entièrement dans une autre écriture n&apos;a ni partie ASCII ni tiret
          de séparation, comme <C>xn--r8jz45g</C> pour <C>例え</C>. L&apos;outil gère aussi les
          caractères situés hors du Basic Multilingual Plane : <C>😀.example</C> s&apos;encode en{" "}
          <C>xn--e28h.example</C>, même si la plupart des registres n&apos;acceptent pas les
          domaines en emoji.
        </P>
      </Section>

      <Section title="URL, adresses e-mail et listes">
        <P>
          Vous pouvez coller une URL complète ou une adresse e-mail. Seul le nom d&apos;hôte est
          converti ; le schéma, le nom d&apos;utilisateur, le port, le chemin, la query et le
          fragment sont conservés exactement tels que saisis :
        </P>
        <Table
          caption="Noms d'hôte dans les URL et les adresses"
          head={["Entrée", "Résultat"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Le chemin n&apos;est pas percent-encodé, donc le texte non ASCII après l&apos;hôte reste
          tel quel ; utilisez l&apos;<ToolLink id="url-encoder" locale="fr">encodeur d&apos;URL</ToolLink>{" "}
          pour cette partie. Saisissez un domaine ou une URL par ligne pour en convertir plusieurs
          à la fois. Le décodage fonctionne de la même manière, donc{" "}
          <C>https://xn--mnchen-3ya.de/path</C> se décode en <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Libellés invalides">
        <P>
          Le décodage vérifie chaque libellé <C>xn--</C> et affiche une erreur qui nomme le
          libellé au lieu de le renvoyer inchangé. Un libellé est rejeté quand :
        </P>
        <List>
          <Item>
            il contient des caractères qui ne sont pas des chiffres Punycode, comme dans{" "}
            <C>xn--zz!.com</C> : <C>Libellé xn--zz! : Punycode invalide : chiffre invalide</C> ;
          </Item>
          <Item>
            il est tronqué, comme dans <C>xn--mnchen-3y.de</C> : <C>{"fin d'entrée inattendue"}</C> ;
          </Item>
          <Item>
            il se décode en un caractère qu&apos;aucun domaine ne peut contenir, comme un
            caractère de contrôle : <C>xn--a</C> est du Punycode valide pour U+0080, donc
            l&apos;outil signale <C>U+0080 n’est pas autorisé dans un nom de domaine</C> ;
          </Item>
          <Item>
            il se décode en ASCII simple, comme <C>xn--abc-.com</C>, qui doit s&apos;écrire sans
            le préfixe ;
          </Item>
          <Item>il n&apos;est pas l&apos;encodage standard du texte vers lequel il se décode.</Item>
        </List>
        <P>
          L&apos;encodage applique le même contrôle des caractères, donc <C>mün chen.de</C>{" "}
          signale que U+0020, l&apos;espace, n&apos;est pas autorisé.
        </P>
      </Section>

      <Section title="Ce que le convertisseur ne fait pas">
        <P>
          L&apos;outil applique l&apos;algorithme Punycode avec les contrôles ci-dessus, et non le
          traitement IDNA complet qu&apos;effectue un navigateur ou un bureau d&apos;enregistrement :
        </P>
        <List>
          <Item>
            <strong>La casse n&apos;est normalisée que dans les libellés encodés.</strong> Un
            libellé contenant des caractères non ASCII est mis en minuscules avant
            l&apos;encodage, mais les libellés ASCII gardent leur casse : <C>MÜNCHEN.DE</C> donne{" "}
            <C>xn--mnchen-3ya.DE</C>. Le DNS ignore la casse, donc cela fonctionne quand même,
            mais la forme en minuscules est l&apos;usage.
          </Item>
          <Item>
            <strong>Ni normalisation ni règles de registre.</strong> L&apos;entrée n&apos;est pas
            normalisée en NFC, pas mappée comme l&apos;exige{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>, et pas vérifiée pour
            les mélanges d&apos;écritures ni pour la limite de 63 caractères par libellé. Un
            résultat de cet outil peut donc être un nom qu&apos;aucun registre n&apos;attribuerait.
          </Item>
        </List>
      </Section>

      <Section title="Repérer les domaines sosies">
        <P>
          Certaines lettres d&apos;autres écritures sont identiques aux lettres latines. Le{" "}
          <C>а</C> cyrillique (U+0430) ressemble à un <C>a</C> latin, donc <C>аpple.com</C> écrit
          avec ce caractère est un domaine différent : cet outil l&apos;encode en{" "}
          <C>xn--pple-43d.com</C>. Des attaquants enregistrent ce genre de noms pour le phishing,
          une technique connue sous le nom d&apos;attaque par homographe IDN.
        </P>
        <P>
          Décoder le Punycode d&apos;un lien suspect révèle ce qu&apos;il imite :{" "}
          <C>xn--80ak6aa92e.com</C> se décode en <C>аррӏе.com</C>, écrit entièrement en lettres
          cyrilliques. C&apos;est précisément pour cette raison que les navigateurs affichent la
          forme <C>xn--</C> pour de nombreux noms mélangeant plusieurs écritures. Si un nom{" "}
          <C>xn--</C> apparaît là où vous attendiez une marque familière, décodez-le ici avant de
          lui faire confiance.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          La conversion s&apos;exécute dans votre navigateur avec une implémentation Punycode
          intégrée. L&apos;outil n&apos;effectue aucune résolution DNS ni aucune requête réseau,
          et ne stocke rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="fr">Encodeur d&apos;URL</ToolLink> pour le chemin et
            la query d&apos;une URL, qui utilisent le percent-encoding au lieu de Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="fr">Convertisseur d&apos;échappement Unicode</ToolLink>{" "}
            pour voir le point de code de chaque caractère d&apos;un nom suspect.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="fr">Résolveur ENS</ToolLink> pour les noms Ethereum
            Name Service, qui suivent leurs propres règles de normalisation plutôt qu&apos;IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="fr">Générateur de slug</ToolLink> pour des chemins
            d&apos;URL uniquement en ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce que Punycode ?",
      answer:
        "Punycode, défini dans la RFC 3492, est une manière d'écrire du texte Unicode avec uniquement les lettres ASCII, les chiffres et les tirets qu'autorise le DNS. Les noms de domaine internationalisés stockent chaque libellé non ASCII sous cette forme, avec un préfixe xn--.",
    },
    {
      question: "Que signifie xn-- dans un nom de domaine ?",
      answer:
        "Il marque un libellé encodé en Punycode. Décodez-le pour voir le nom Unicode d'origine : par exemple, xn--mnchen-3ya.de correspond à münchen.de.",
    },
    {
      question: "Comment convertir un IDN en Punycode ?",
      answer:
        "Choisissez Encoder (Unicode vers Punycode), saisissez le domaine ou une URL complète, puis cliquez sur Encoder en Punycode. Chaque libellé non ASCII du nom d'hôte devient un libellé xn--, tandis que les libellés ASCII et le reste de l'URL restent identiques.",
    },
    {
      question: "Punycode peut-il révéler des domaines de phishing ?",
      answer:
        "Oui. Les domaines sosies utilisent souvent des lettres d'autres écritures qui ressemblent aux lettres latines. Décoder la forme xn-- montre les vrais caractères : par exemple, xn--80ak6aa92e.com se décode en un nom écrit en lettres cyrilliques qui ressemble à apple.com.",
    },
  ],
};
