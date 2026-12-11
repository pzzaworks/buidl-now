import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de TOML a JSON, y de JSON a TOML",
  features: [
    "De TOML a JSON mientras escribes, con sangría de 2 espacios",
    "De JSON a TOML mientras escribes, con tablas y arrays de tablas",
    "Parseo de TOML 1.0, incluidos arrays de tipos mixtos, horas locales y enteros de 64 bits",
    "Errores del parser que citan la línea problemática con un acento circunflejo bajo el fallo",
    "Botón para intercambiar el contenido de los dos campos",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte TOML y JSON en ambos sentidos">
        <P>
          Pega TOML en el campo <strong>TOML</strong> y el campo <strong>JSON</strong> de abajo se
          rellena mientras escribes, con sangría de 2 espacios. También funciona al revés: edita
          el JSON y el TOML se reescribe. El botón redondo <strong>Intercambiar</strong> cambia
          los dos textos de sitio sin convertirlos. Cuando el texto que escribes no se puede
          parsear, el error aparece entre los campos y el otro lado conserva su último resultado
          válido.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Cada cabecera <C>[table]</C> se convierte en un objeto JSON anidado, y las tablas en
          línea como <C>{"{ version = \"1.0\" }"}</C> también se convierten en objetos. Un array
          de tablas, escrito como cabeceras <C>[[servers]]</C> repetidas, se convierte en un array
          JSON de objetos.
        </P>
      </Section>

      <Section title="De JSON a TOML">
        <P>
          Primero van los valores simples, después una <C>[section]</C> por cada objeto anidado,
          y los arrays de objetos se convierten en bloques <C>[[array]]</C>:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Los números se escriben como dígitos simples, así que <C>8080</C> sigue siendo{" "}
          <C>8080</C>. TOML no tiene null, así que un <C>null</C> en cualquier parte del JSON
          detiene la conversión con un mensaje que lo identifica, por ejemplo{" "}
          <C>TOML no tiene valor nulo. Elimina servers[0].ip o dale un valor.</C> Elimina la
          clave o dale un valor, como una cadena vacía.
        </P>
      </Section>

      <Section title="Cómo se corresponden los tipos de TOML con JSON">
        <P>
          TOML tiene más tipos que JSON, así que algunos valores cambian de forma al salir. El
          parser es <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, que
          implementa <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, incluidos los arrays
          que mezclan tipos como <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Valores TOML y el JSON que produce esta herramienta"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Las fechas y horas se convierten en cadenas que conservan su forma original: una
          fecha-hora con desfase conserva su desfase, y las fechas-hora, fechas y horas locales
          siguen siendo locales, con los milisegundos añadidos. <C>inf</C> y <C>nan</C> no tienen
          forma en JSON y salen como <C>null</C>.
        </P>
        <P>
          Los enteros de TOML son de 64 bits, así que valores como{" "}
          <C>-9223372036854775808</C> se escriben en el JSON con todos sus dígitos. Muchos
          lectores de JSON, incluido <C>JSON.parse</C> de JavaScript, redondean los enteros
          mayores que 2^53, así que lee esos valores con un parser que conserve los enteros
          grandes o trátalos como texto.
        </P>
      </Section>

      <Section title="Errores y casos límite">
        <P>
          Los errores de TOML indican primero el problema y luego citan las líneas de alrededor
          con sus números de línea y un acento circunflejo bajo la columna:
        </P>
        <Pre label="Error de TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Definir la misma clave dos veces, como <C>a = 1</C> seguido de <C>a = 2</C>, da{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Nivel superior.</strong> Un documento TOML es siempre una tabla, así que el
            JSON debe ser un objeto. <C>[1,2]</C> da{" "}
            <C>Un documento TOML es una tabla, así que el JSON debe ser un objeto.</C>
          </Item>
          <Item>
            <strong>Decimales que parecen enteros.</strong> <C>{`{"n":1.0}`}</C> se convierte en{" "}
            <C>n = 1</C>, un entero, porque JSON no conserva la diferencia entre 1.0 y 1.
          </Item>
          <Item>
            <strong>Claves con puntos.</strong> <C>a.b.c = 1</C> se expande a objetos anidados:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Un JSON no válido muestra el mensaje del propio parser del navegador, por ejemplo{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. El{" "}
          <ToolLink id="json-formatter" locale="es">formateador JSON</ToolLink> te ayuda a
          encontrar el punto exacto.
        </P>
      </Section>

      <Section title="Dónde aparece TOML">
        <P>
          El <C>Cargo.toml</C> de Rust, el <C>pyproject.toml</C> de Python, el{" "}
          <C>foundry.toml</C> de Foundry y las configuraciones de Hugo y Netlify son todos TOML.
          Convertir uno a JSON es una forma rápida de ver su estructura real, comprobar a qué se
          expande una clave con puntos como <C>a.b.c = 1</C> o pasar los valores a un script que
          solo lee JSON. Para configuraciones YAML, usa{" "}
          <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> o comprueba la sintaxis con
          el <ToolLink id="yaml-validator" locale="es">validador YAML</ToolLink>.
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          El parseo y la conversión se ejecutan en tu navegador. La herramienta no envía nada por
          la red ni guarda nada, así que los archivos de configuración con nombres de host o
          claves se quedan en tu dispositivo. Quita los secretos reales de una configuración antes
          de pegarla en cualquier sitio que no controles.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto TOML a JSON?",
      answer:
        "Pega el TOML en el campo TOML. El JSON aparece debajo mientras escribes, con las tablas como objetos anidados y los arrays de tablas como arrays de objetos.",
    },
    {
      question: "¿Qué versión de TOML admite el convertidor?",
      answer:
        "TOML 1.0. Se leen los arrays que mezclan tipos como [1, \"x\"], las horas locales como 07:32:00 y los enteros de 64 bits, y los enteros mayores que 2^53 conservan todos sus dígitos en el JSON.",
    },
    {
      question: "¿Qué pasa con los valores null al convertir JSON a TOML?",
      answer:
        "TOML no tiene null, así que la conversión se detiene con un mensaje que indica el primer null, como servers[0].ip. Elimina esa clave o dale un valor, y entonces aparece el TOML.",
    },
    {
      question: "¿Cómo se convierten las fechas de TOML a JSON?",
      answer:
        "Se convierten en cadenas que conservan su forma original. Una fecha-hora con desfase como 1979-05-27T00:32:00-07:00 da 1979-05-27T00:32:00.000-07:00, y una fecha simple se queda como 1979-05-27.",
    },
    {
      question: "¿Se envía mi archivo de configuración a un servidor?",
      answer: "No. La conversión se ejecuta en tu navegador, y la herramienta no sube ni guarda lo que introduces.",
    },
  ],
};
