import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de CSV a JSON, y de JSON a CSV",
  features: [
    "Convierte CSV en un array JSON de objetos mientras escribes",
    "Convierte un array JSON de objetos de vuelta a CSV",
    "Delimitador de coma, punto y coma o tabulación",
    "Primera fila como encabezados, o nombres generados column1, column2",
    "Campos entre comillas con delimitadores, comillas dobladas y saltos de línea",
    "Botón para intercambiar e invertir la dirección",
  ],
  body: (
    <>
      <Section title="Convierte CSV en JSON">
        <P>
          Pega el CSV en el campo <strong>CSV</strong> y, mientras escribes, aparece un array
          JSON en el campo <strong>JSON</strong>, con un objeto por fila y formateado con 2
          espacios. Si editas el campo JSON, la conversión va en sentido contrario. Encima de los
          campos hay dos grupos de opciones:
        </P>
        <List>
          <Item>
            <strong>Delimitador</strong>: <strong>Coma (,)</strong>,{" "}
            <strong>Punto y coma (;)</strong> o <strong>Tabulación</strong>. Se aplica en las dos
            direcciones.
          </Item>
          <Item>
            <strong>Primera fila</strong>: <strong>Contiene encabezados</strong> usa la primera
            línea como nombres de propiedad; <strong>Sin encabezados</strong> la trata como datos
            y llama a las columnas <C>column1</C>, <C>column2</C>, etc.
          </Item>
        </List>
        <P>
          Al cambiar una opción se vuelve a convertir desde el campo que editaste por última vez.
          El botón redondo <strong>Intercambiar</strong> invierte la dirección: el campo que
          estaba abajo pasa arriba como origen y se vuelve a convertir, así que el campo de abajo
          siempre corresponde al de arriba. Al intercambiar <C>{`name,note`}</C> y{" "}
          <C>{`Ada," hi, there "`}</C>, el array JSON queda arriba y las mismas dos líneas CSV se
          vuelven a escribir debajo.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Reglas de comillas en CSV">
        <P>
          CSV no tiene un estándar estricto, pero la mayoría de las herramientas siguen{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: un campo que contiene
          el delimitador o una comilla doble se encierra entre comillas dobles, y una comilla
          dentro de él se escribe dos veces. El conversor lee y escribe los campos así, como
          muestra el ejemplo de arriba: <C>&quot;Turing, Alan&quot;</C> sigue siendo un solo valor
          y <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> se convierte en{" "}
          <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          La opción de punto y coma es para archivos de hojas de cálculo en configuraciones
          regionales que usan la coma como separador decimal. Con{" "}
          <strong>Punto y coma (;)</strong> seleccionado, las comas decimales se quedan dentro de
          sus valores:
        </P>
        <Pre label="Punto y coma (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Casos límite">
        <Table
          caption="Cómo trata el conversor un CSV poco habitual"
          head={["Entrada", "Resultado"]}
          rows={[
            ["Cualquier valor", <span key="s">Una cadena, también los números: <C>&quot;1815&quot;</C></span>],
            ["Espacios alrededor de un valor sin comillas", "Se recortan"],
            ["Espacios dentro de un valor entre comillas", <span key="q">Se conservan: <C>&quot; Ada &quot;</C> sigue siendo <C>&quot; Ada &quot;</C></span>],
            ["Fila con menos celdas que el encabezado", <span key="f">Las celdas que faltan pasan a ser <C>&quot;&quot;</C></span>],
            ["Fila con más celdas que el encabezado", <span key="m">Se conservan bajo <C>column3</C>, <C>column4</C>, etc., según su posición</span>],
            ["Salto de línea dentro de un campo entre comillas", "Se conserva dentro del valor"],
            ["Líneas en blanco y finales de línea de Windows (CRLF)", "Las líneas en blanco se omiten y CRLF funciona como LF"],
            ["Una comilla que nunca se cierra", <C key="u">Comilla sin cerrar: el campo entre comillas que empieza en la línea 2 nunca termina</C>],
            ["Entrada vacía o solo con espacios en blanco", <C key="e">La entrada CSV está vacía</C>],
          ]}
        />
        <P>
          Los saltos de línea importan en exportaciones con columnas de texto libre, como
          comentarios o direcciones. Un campo entre comillas puede ocupar varias líneas y seguir
          dando un solo valor:
        </P>
        <Pre label="Salto de línea entre comillas">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Las celdas que sobran respecto al encabezado no se descartan. La fila <C>1,2,3</C> bajo
          el encabezado <C>a,b</C> da <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, así que una
          fila con un delimitador sin comillas salta a la vista en lugar de perder datos en
          silencio. Si una comilla abre un campo y nunca se cierra, el conversor se detiene
          indicando la línea donde empezó la comilla, en lugar de leer el resto del archivo como
          un solo valor.
        </P>
      </Section>

      <Section title="Convierte JSON en CSV">
        <P>
          Pega un array JSON de objetos en el campo JSON. La fila de encabezado lista todas las
          claves encontradas en cualquier objeto, por orden de primera aparición, y los objetos
          que no tienen una clave reciben una celda vacía. Los valores que contienen el
          delimitador, una comilla doble, un salto de línea o espacios en cualquiera de los
          extremos se ponen entre comillas, así que al volver a leer el CSV se obtienen las mismas
          cadenas.
        </P>
        <Pre label="JSON a CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Los arrays y objetos anidados se escriben como texto JSON compacto en una sola celda,
          así que no se pierde ningún dato; al volver a leer ese CSV se obtiene el texto JSON como
          cadena. Los elementos del array que no son objetos, como{" "}
          <C>[1,&quot;two&quot;,null]</C>, van a una columna <C>value</C> con una fila cada uno, y
          un valor vacío en un archivo de una sola columna se escribe como <C>&quot;&quot;</C>{" "}
          para que la fila no se confunda con una línea en blanco. Con{" "}
          <strong>Tabulación</strong> seleccionado, <C>{`[{"name":"Ada","born":1815}]`}</C> da un
          encabezado separado por tabulaciones <C>name</C>, <C>born</C> y la fila <C>Ada</C>,{" "}
          <C>1815</C>, que se pega directamente en las celdas de una hoja de cálculo.
        </P>
        <P>
          Un valor JSON que no es un array muestra <C>El JSON debe ser un array de objetos</C>, un
          array vacío muestra <C>El array JSON está vacío</C>, y un JSON no válido muestra el
          mensaje del parser del navegador.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El análisis y la conversión se ejecutan en tu navegador. La herramienta no sube ni
          guarda los datos, así que sirve para exportaciones con registros de clientes o cifras
          internas, en un dispositivo de confianza.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="es">
              JSON a CSV
            </ToolLink>{" "}
            es un conversor en un solo sentido con un botón Convertir a CSV y salida separada por
            comas.
          </Item>
          <Item>
            El{" "}
            <ToolLink id="json-formatter" locale="es">
              formateador JSON
            </ToolLink>{" "}
            valida el JSON antes de convertirlo, y{" "}
            <ToolLink id="json-path" locale="es">
              JSON path
            </ToolLink>{" "}
            extrae el array de una respuesta más grande.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="es">
              JSON a YAML
            </ToolLink>{" "}
            y{" "}
            <ToolLink id="json-toon" locale="es">
              JSON a TOON
            </ToolLink>{" "}
            escriben los mismos registros en otros formatos.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="es">
              Eliminar duplicados
            </ToolLink>{" "}
            y el{" "}
            <ToolLink id="line-sorter" locale="es">
              ordenador de líneas
            </ToolLink>{" "}
            limpian una columna de valores.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto CSV en JSON?",
      answer:
        "Pega el CSV en el campo CSV. Con Contiene encabezados seleccionado, la primera fila da los nombres de las propiedades y cada fila siguiente se convierte en un objeto de un array JSON. Elige Punto y coma (;) o Tabulación si tu archivo usa otro delimitador.",
    },
    {
      question: "¿Por qué los números son cadenas en el JSON resultante?",
      answer:
        "CSV no tiene tipos de datos, así que el conversor guarda cada valor como cadena, por ejemplo \"1815\". Convierte en números los campos que necesites en tu propio código.",
    },
    {
      question: "¿Y si mi CSV no tiene fila de encabezado?",
      answer:
        "Selecciona Sin encabezados. La primera fila se trata entonces como datos y las propiedades se llaman column1, column2, etc., hasta la fila más ancha.",
    },
    {
      question: "¿El conversor maneja comas y comillas dentro de los valores?",
      answer:
        "Sí. Un valor entre comillas dobles puede contener el delimitador, y dos comillas dobles dentro de él equivalen a una. Un valor entre comillas también puede ocupar varias líneas y sigue siendo un solo valor.",
    },
    {
      question: "¿También puedo convertir JSON en CSV aquí?",
      answer:
        "Sí. Pega un array JSON de objetos en el campo JSON. El encabezado lista todas las claves de cualquier objeto, los valores que faltan quedan vacíos, los arrays y objetos anidados se escriben como texto JSON y se usa el delimitador seleccionado. Intercambiar pone el campo JSON arriba.",
    },
  ],
};
