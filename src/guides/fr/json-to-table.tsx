import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON vers CSV : transformer un tableau JSON en table",
  features: [
    "Convertit un tableau JSON d'objets en CSV séparé par des virgules",
    "Ligne d'en-tête construite à partir de toutes les clés trouvées dans n'importe quel objet",
    "Clés manquantes et valeurs null écrites comme cellules vides",
    "Les valeurs contenant des virgules, des guillemets doubles ou des retours à la ligne sont mises entre guillemets et échappées",
    "Tableaux et objets imbriqués écrits en texte JSON, valeurs simples dans une colonne value",
    "Affiche le message d'erreur du parseur JSON pour une entrée invalide",
    "Copiez le CSV en un clic",
  ],
  body: (
    <>
      <Section title="Convertir un tableau JSON en CSV">
        <P>
          Collez un tableau JSON d&apos;objets dans <strong>Tableau JSON</strong> et cliquez sur{" "}
          <strong>Convertir en CSV</strong>. Chaque objet devient une ligne et chaque clé une colonne.
          Le résultat apparaît dans <strong>Sortie CSV</strong> avec un bouton de copie, prêt à être
          collé dans un tableur, un import de base de données ou un ticket.{" "}
          <strong>Réinitialiser</strong> vide les deux champs.
        </P>
        <P>
          La ligne d&apos;en-tête est l&apos;union des clés de tous les objets, dans l&apos;ordre de
          leur première apparition. Un objet auquel il manque une clé reçoit une cellule vide dans
          cette colonne, si bien que des enregistrements de formes différentes restent alignés :
        </P>
        <Pre label="Tableau JSON">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="Sortie CSV">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada n&apos;a pas de <C>field</C> et Alan n&apos;a pas de <C>languages</C>, donc les deux
          lignes se terminent par une cellule vide. La valeur <C>English, French</C> contient une
          virgule : elle est donc entourée de guillemets doubles pour rester dans une seule colonne.
        </P>
      </Section>

      <Section title="Comment les valeurs sont écrites">
        <P>
          La sortie suit les conventions CSV courantes décrites dans{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext> : les champs sont séparés
          par des virgules, un champ qui contient une virgule, un guillemet double, un retour à la
          ligne ou des espaces à l&apos;une de ses extrémités est entouré de guillemets doubles, et un
          guillemet double à l&apos;intérieur d&apos;un tel champ est doublé. Les noms d&apos;en-tête
          suivent la même règle. Les lignes sont séparées par un simple saut de ligne (line feed).
        </P>
        <Table
          caption="Comment les valeurs JSON apparaissent dans la sortie CSV"
          head={["Valeur JSON", "Cellule CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Cellule vide"],
            ["Clé absente de l'objet", "Cellule vide"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Entre guillemets, avec le retour à la ligne conservé à l&apos;intérieur</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Les nombres et les booléens sont écrits sous forme de texte : c&apos;est le tableur qui
          décide comment les lire lors de l&apos;import du fichier. Les chaînes sont écrites sans
          guillemets autour, sauf si elles en ont besoin.
        </P>
      </Section>

      <Section title="Erreurs et cas particuliers">
        <List>
          <Item>
            <strong>Pas un tableau.</strong> Un objet seul comme <C>{`{"name":"Ada"}`}</C> affiche{" "}
            <C>L&apos;entrée doit être un tableau JSON</C>. Entourez-le de crochets pour obtenir une
            table d&apos;une ligne.
          </Item>
          <Item>
            <strong>Tableau vide.</strong> <C>[]</C> affiche <C>Le tableau est vide</C>, car il
            n&apos;y a aucune ligne à partir de laquelle construire un en-tête.
          </Item>
          <Item>
            <strong>JSON invalide.</strong> L&apos;outil affiche le message propre au parseur du
            navigateur. Pour <C>{`[{"name": "Ada",}]`}</C>, les navigateurs basés sur Chromium
            indiquent{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Passez-le d&apos;abord dans le{" "}
            <ToolLink id="json-formatter" locale="fr">
              formateur JSON
            </ToolLink>{" "}
            si la cause n&apos;est pas évidente.
          </Item>
          <Item>
            <strong>Objets et tableaux imbriqués.</strong> L&apos;outil ne découpe pas les données
            imbriquées en colonnes supplémentaires. Chaque valeur imbriquée est écrite sous forme de
            texte JSON compact dans sa cellule : rien n&apos;est perdu et un programme peut la
            réanalyser. Pour obtenir un champ imbriqué dans sa propre colonne, extrayez-le d&apos;abord
            avec{" "}
            <ToolLink id="json-path" locale="fr">
              chemin JSON
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Retours à la ligne dans les valeurs.</strong> Une chaîne contenant un saut de
            ligne est mise entre guillemets, donc le retour à la ligne reste dans une seule cellule
            quand un tableur ou un parseur CSV lit le fichier.
          </Item>
          <Item>
            <strong>Virgules dans les clés.</strong> Les noms d&apos;en-tête sont mis entre guillemets
            comme les valeurs, donc <C>{`[{"city, country":"London, UK"}]`}</C> donne l&apos;en-tête{" "}
            <C>&quot;city, country&quot;</C> et la ligne <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Tableaux de valeurs simples.</strong> Un tableau comme <C>[1,2,3]</C> donne une
            seule colonne <C>value</C> avec une ligne par élément. Dans un tableau mixte comme{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, les objets remplissent leurs propres colonnes et les
            valeurs simples vont dans la colonne <C>value</C> : <C>name,value</C>, puis <C>Ada,</C>{" "}
            et <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Valeurs imbriquées, guillemets et retour à la ligne">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Tableau de valeurs simples">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Ouvrir le CSV dans un tableur">
        <P>
          La sortie est toujours séparée par des virgules. Excel, dans les paramètres régionaux qui
          utilisent la virgule comme séparateur décimal, comme une grande partie de l&apos;Europe,
          attend des points-virgules quand vous ouvrez directement un fichier <C>.csv</C>. Dans ce
          cas, utilisez la boîte de dialogue d&apos;import (Données, À partir d&apos;un fichier
          texte/CSV) et choisissez la virgule comme délimiteur, ou convertissez avec{" "}
          <ToolLink id="csv-json" locale="fr">
            CSV vers JSON
          </ToolLink>
          , qui peut produire une sortie séparée par des points-virgules ou des tabulations à partir
          du même JSON.
        </P>
        <P>
          Google Sheets et LibreOffice détectent automatiquement la virgule quand vous collez ou
          importez le texte.
        </P>
      </Section>

      <Section title="Fonctionne dans votre navigateur">
        <P>
          L&apos;analyse et la conversion se font dans votre navigateur avec le <C>JSON.parse</C>
          intégré. L&apos;outil n&apos;envoie aucune requête réseau avec vos données et ne les stocke
          pas : il convient donc aux exports contenant des fiches clients ou des champs internes, sur
          un appareil de confiance.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="fr">
              CSV vers JSON
            </ToolLink>{" "}
            convertit dans les deux sens et vous laisse choisir la virgule, le point-virgule ou la
            tabulation.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="fr">
              Formateur JSON
            </ToolLink>{" "}
            valide et met en forme l&apos;entrée avant que vous la convertissiez.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="fr">
              JSON vers YAML
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="json-toon" locale="fr">
              JSON vers TOON
            </ToolLink>{" "}
            convertissent les mêmes données vers d&apos;autres formats texte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du JSON en CSV ?",
      answer:
        "Collez un tableau JSON d'objets dans le champ Tableau JSON et cliquez sur Convertir en CSV. Chaque objet devient une ligne et chaque clé trouvée dans n'importe quel objet devient une colonne. Copiez le résultat depuis Sortie CSV.",
    },
    {
      question: "Pourquoi l'outil affiche-t-il L'entrée doit être un tableau JSON ?",
      answer:
        "L'entrée a été analysée comme du JSON mais ce n'est pas un tableau, généralement un objet seul. Entourez-la de crochets, par exemple [{\"name\":\"Ada\"}], ou extrayez d'abord le tableau d'une réponse plus grande.",
    },
    {
      question: "Que deviennent les objets et tableaux imbriqués ?",
      answer:
        "Ils sont écrits sous forme de texte JSON compact dans une cellule, par exemple {\"x\":1}, entre guillemets et avec les guillemets internes doublés. Rien n'est perdu, mais ils ne sont pas découpés en colonnes séparées ; extrayez d'abord les champs imbriqués si vous en avez besoin dans leurs propres colonnes.",
    },
    {
      question: "Et si mes objets ont des clés différentes ?",
      answer:
        "L'en-tête contient chaque clé qui apparaît dans n'importe quel objet, dans l'ordre de première apparition. Les lignes auxquelles il manque une clé reçoivent une cellule vide dans cette colonne, et les valeurs null sont aussi écrites comme cellules vides.",
    },
  ],
};
