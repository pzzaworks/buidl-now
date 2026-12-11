import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Encodeur et décodeur d'entités HTML",
  features: [
    "Échappe & < > \" ' et / en entités HTML",
    "Décode ces mêmes entités en caractères, plus &apos;, une couche à la fois",
    "Deux zones modifiables, pour encoder et décoder dans les deux sens",
    "Texte non ASCII laissé tel quel",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Encoder ou décoder des entités HTML">
        <P>
          L&apos;outil comporte deux zones. Saisissez ou collez du texte dans{" "}
          <strong>Texte brut</strong> et cliquez sur <strong>Encoder</strong> pour remplir{" "}
          <strong>Texte encodé HTML</strong> avec la version échappée. Collez du texte échappé dans la
          zone du bas et cliquez sur <strong>Décoder</strong> pour retrouver les caractères dans celle
          du haut. Les deux zones restent modifiables, vous pouvez donc faire des allers-retours ;{" "}
          <strong>Réinitialiser</strong> vide les deux.
        </P>
        <Pre label="Texte brut">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="Texte encodé HTML">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Collée dans une page, la version encodée affiche le balisage sous forme de texte au lieu de
          créer un lien. C&apos;est ainsi que la documentation montre du code source HTML, et que les
          templates empêchent les saisies des utilisateurs de devenir des balises.
        </P>
      </Section>

      <Section title="Quels caractères sont encodés">
        <Table
          caption="Caractères remplacés par l'encodeur"
          head={["Caractère", "Entité", "Pourquoi c'est important"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Commence chaque entité, donc un & littéral doit être échappé en premier"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Ouvre une balise"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Ferme une balise"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Termine une valeur d'attribut entre guillemets doubles"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Termine une valeur d'attribut entre guillemets simples"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "Non exigé par HTML ; échappé par précaution supplémentaire, sans effet néfaste"],
          ]}
        />
        <P>
          Tout le reste passe sans modification, y compris les lettres accentuées, les symboles et
          les emoji : <C>café © 2024 →</C> reste exactement tel quel. C&apos;est le bon comportement
          pour les pages servies en UTF-8, c&apos;est-à-dire presque toutes les pages aujourd&apos;hui.
          L&apos;outil ne transforme pas les caractères en entités nommées comme <C>{"&copy;"}</C> ou{" "}
          <C>{"&eacute;"}</C>.
        </P>
        <P>
          Les règles des entités, aussi appelées références de caractères, sont définies dans le{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Ce que Décoder comprend">
        <P>
          Décoder inverse exactement les entités de l&apos;encodeur, plus <C>{"&apos;"}</C> :{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> et <C>{"&apos;"}</C>. Ainsi,{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> devient{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Ce n&apos;est pas un décodeur d&apos;entités HTML complet. Ces formes restent telles quelles :</P>
        <List>
          <Item>
            Les autres entités nommées, comme <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> ou{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Les références numériques écrites autrement, comme <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> ou
            le <C>{"&#x2f;"}</C> en minuscules.
          </Item>
          <Item>
            Les entités dans une autre casse, comme <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Décoder retire exactement une couche d&apos;échappement : c&apos;est l&apos;inverse
          d&apos;Encoder. Un texte échappé deux fois, <C>{"&amp;lt;b&amp;gt;"}</C>, devient{" "}
          <C>{"&lt;b&gt;"}</C> ; décoder ce résultat une nouvelle fois donne <C>{"<b>"}</C>. On voit
          ainsi facilement combien de fois une valeur a été échappée. Pour les références numériques
          de n&apos;importe quel caractère, l&apos;
          <ToolLink id="unicode-escape" locale="fr">
            outil d&apos;échappement Unicode
          </ToolLink>{" "}
          décode les formes <C>{"&#x...;"}</C> et <C>{"&#...;"}</C> dans son mode HTML.
        </P>
      </Section>

      <Section title="Échappement et XSS">
        <P>
          Le cross-site scripting (XSS) se produit quand une saisie utilisateur arrive dans une page
          sous forme de balisage. Encoder la saisie transforme{" "}
          <C>{"<script>alert(1)</script>"}</C> en{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, que le navigateur affiche comme du
          texte et n&apos;exécute jamais.
        </P>
        <P>
          Ce type d&apos;échappement protège deux endroits : le texte entre les balises, et les
          valeurs d&apos;attribut entre guillemets. Il ne rend pas une saisie sûre dans un bloc{" "}
          <C>{"<script>"}</C>, un gestionnaire d&apos;événement comme <C>onclick</C>, une URL (un lien{" "}
          <C>javascript:</C> n&apos;a besoin d&apos;aucun caractère spécial), du CSS, ou un attribut
          sans guillemets. L&apos;
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          détaille la règle pour chaque contexte.
        </P>
        <P>
          Dans le code d&apos;une application, privilégiez l&apos;échappement que votre framework fait
          pour vous : React, Vue, Angular, Svelte et la plupart des moteurs de templates côté serveur
          échappent par défaut les valeurs interpolées. Utilisez cet outil pour des tâches
          ponctuelles, comme écrire des exemples HTML dans une documentation, préparer un extrait pour
          un champ de CMS ou vérifier à quoi ressemble une valeur une fois échappée.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;encodage et le décodage sont de simples remplacements de texte dans votre
          navigateur. L&apos;outil n&apos;envoie rien sur le réseau et ne stocke rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="fr">
              Encodeur d&apos;URL
            </ToolLink>{" "}
            pour les valeurs placées dans une URL ou une query string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="fr">
              Échapper et déséchapper des chaînes
            </ToolLink>{" "}
            avec des séquences à barre oblique inverse comme <C>{"\\n"}</C> et <C>{'\\"'}</C>, comme
            dans les littéraux de chaîne.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="fr">
              Formateur HTML
            </ToolLink>{" "}
            pour indenter le balisage avant de l&apos;échapper.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="fr">
              Markdown vers HTML
            </ToolLink>{" "}
            pour produire le balisage au départ.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment échapper les caractères spéciaux HTML ?",
      answer:
        "Collez le texte dans Texte brut et cliquez sur Encoder. Les caractères & < > \" ' et / sont remplacés par &amp; &lt; &gt; &quot; &#39; et &#x2F;, et tout le reste est laissé tel quel.",
    },
    {
      question: "Comment décoder des entités HTML ?",
      answer:
        "Collez le texte encodé dans Texte encodé HTML et cliquez sur Décoder. L'outil décode &amp; &lt; &gt; &quot; &#39; &#x2F; et &apos;. Les autres entités nommées et numériques, comme &copy; ou &#60;, restent telles quelles.",
    },
    {
      question: "L'encodage HTML empêche-t-il les XSS ?",
      answer:
        "Il empêche les XSS dans le texte entre les balises et dans les valeurs d'attribut entre guillemets. Il ne suffit pas dans les blocs script, les attributs de gestionnaires d'événements, les URL, le CSS ou les attributs sans guillemets, qui ont chacun besoin de leur propre encodage ou de leur propre validation.",
    },
    {
      question: "Pourquoi les lettres accentuées et les emoji ne sont-ils pas encodés ?",
      answer:
        "Ils n'ont aucune signification particulière en HTML. Sur une page servie en UTF-8, ils peuvent apparaître tels quels : l'outil n'échappe donc que les caractères susceptibles de modifier le balisage.",
    },
  ],
};
