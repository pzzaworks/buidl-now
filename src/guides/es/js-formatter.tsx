import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador y minificador de JavaScript",
  features: [
    "Formatea JavaScript, TypeScript y JSX con el estilo por defecto de Prettier",
    "Minifica JavaScript con Terser: elimina comentarios y espacios en blanco y acorta los nombres locales",
    "Gestiona correctamente cadenas, template literals, comentarios y código sin punto y coma",
    "Errores de sintaxis indicados con línea y columna",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea o minifica JavaScript">
        <P>
          Elige <strong>Formatear</strong> o <strong>Minificar</strong>, pega código en{" "}
          <strong>Entrada JavaScript / TypeScript</strong> y pulsa{" "}
          <strong>Formatear código</strong> o <strong>Minificar código</strong>. El resultado
          aparece en <strong>Código formateado</strong> o <strong>Código minificado</strong> con un
          botón de copiar. Al cambiar de modo se borra el resultado, y{" "}
          <strong>Restablecer</strong> vacía ambos cuadros.
        </P>
        <Pre label="Entrada">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Código formateado">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Código minificado">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Cómo funciona Formatear">
        <P>
          Formatear analiza el código con <Ext href="https://prettier.io/">Prettier</Ext> y lo
          vuelve a imprimir con el estilo por defecto de Prettier: sangría de 2 espacios, comillas
          dobles, punto y coma al final de las sentencias, comas finales donde se permiten y
          líneas ajustadas a 80 caracteres. El código que cabe en una línea se queda en una línea,
          y las cadenas de llamadas más largas se dividen:
        </P>
        <Pre label="Código formateado">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Código formateado">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Como el código se analiza, el texto dentro de las cadenas, los template literals y las
          expresiones regulares nunca cambia, salvo el estilo de las comillas, y los comentarios se
          quedan donde los escribiste. El código que omite los punto y coma se lee como lo leería
          un motor de JavaScript, así que la versión formateada los añade en los sitios correctos:
        </P>
        <Pre label="Entrada">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Código formateado">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript y JSX también se formatean. El parser de TypeScript lee también JavaScript
          normal, y Babel toma el relevo para la sintaxis que solo él conoce, como los tipos de
          Flow o propuestas como el operador pipeline.
        </P>
        <Pre label="Código formateado">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Cómo funciona Minificar">
        <P>
          Minificar ejecuta <Ext href="https://terser.org/">Terser</Ext> con su configuración por
          defecto. Elimina los comentarios y los espacios en blanco, renombra las variables locales
          y los parámetros con nombres cortos, y reescribe el código sencillo en un equivalente más
          corto, por ejemplo uniendo declaraciones o insertando en línea una constante que se usa
          una sola vez. Los nombres declarados en el nivel superior se conservan, para que otros
          scripts puedan seguir llamándolos. Se conservan los comentarios de bloque que empiezan
          por <C>{"/*!"}</C> o que contienen <C>@license</C>, <C>@preserve</C> o{" "}
          <C>@copyright</C>.
        </P>
        <Pre label="Código minificado">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Se respetan las cadenas y las reglas del punto y coma, así que el ejemplo anterior con la
          URL y los punto y coma que faltan se minifica en código que funciona:
        </P>
        <Pre label="Código minificado">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minificar solo acepta JavaScript. Ahí los tipos de TypeScript son un error de sintaxis,
          así que formatea el TypeScript, o compílalo antes a JavaScript, y después minifica el
          resultado.
        </P>
      </Section>

      <Section title="Errores de sintaxis">
        <P>
          Cuando el código no se puede analizar, no se muestra ningún resultado. En su lugar, un
          error indica el problema y su línea y columna, por ejemplo{" "}
          <C>Expression expected. (1:11)</C> desde Formatear o{" "}
          <C>Unexpected token: punc (;) (1:11)</C> desde Minificar para <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Prettier y Terser se ejecutan en tu navegador. El código no se envía a ningún servidor,
          no se ejecuta y no se guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="es">Formateador de JSON</ToolLink> para JSON, que
            analiza y valida.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="es">Formateador de CSS</ToolLink> y{" "}
            <ToolLink id="html-formatter" locale="es">formateador de HTML</ToolLink> para el resto
            de una página.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="es">Visor de diferencias</ToolLink> para comparar la
            salida con tu código original.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="es">Probador de regex</ToolLink> para las
            expresiones regulares de tu código.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo JavaScript minificado?",
      answer:
        "Elige Formatear, pega el código y pulsa Formatear código. Prettier analiza el código y lo imprime con sangría de 2 espacios, comillas dobles y punto y coma, ajustando las líneas a 80 caracteres. Los errores de sintaxis se indican con su línea y columna.",
    },
    {
      question: "¿Cómo minifico JavaScript?",
      answer:
        "Elige Minificar, pega el código y pulsa Minificar código. Terser elimina los comentarios y los espacios en blanco, acorta los nombres locales y comprime las expresiones sencillas. Las cadenas y el código sin punto y coma se gestionan correctamente.",
    },
    {
      question: "¿El formateador admite TypeScript?",
      answer:
        "Formatear sí: usa el parser de TypeScript de Prettier, que también lee JavaScript y JSX. Minificar solo acepta JavaScript, así que compila el TypeScript a JavaScript antes de minificarlo.",
    },
    {
      question: "¿La minificación renombra las variables?",
      answer:
        "Sí, las variables locales y los parámetros reciben nombres cortos. Los nombres de nivel superior se conservan, así que las funciones y variables que usan otros scripts siguen funcionando.",
    },
  ],
};
