import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Códigos de estado HTTP: referencia con buscador",
  features: [
    "62 códigos de estado HTTP del 100 al 511 con sus reason phrases",
    "Búsqueda por código, nombre o descripción",
    "Filtro por clase: 1xx, 2xx, 3xx, 4xx y 5xx",
    "Breve descripción de cada código al hacer clic",
  ],
  body: (
    <>
      <Section title="Busca un código de estado HTTP">
        <P>
          Escribe en <strong>Buscar códigos de estado</strong> para acotar la lista, o usa los
          botones de <strong>Filtrar por categoría</strong> para mostrar una sola clase. Un
          contador indica cuántos códigos coinciden, por ejemplo{" "}
          <strong>Mostrando 10 de 62 códigos de estado</strong>. Haz clic en un código para
          desplegar su descripción y vuelve a hacer clic para plegarla.{" "}
          <strong>Restablecer filtros</strong> borra la búsqueda y la categoría.
        </P>
        <P>La búsqueda encuentra cualquier parte del código, de la reason phrase o de la descripción:</P>
        <Table
          caption="Búsquedas de ejemplo y los códigos que devuelven"
          head={["Búsqueda", "Coincidencias"]}
          rows={[
            [<C key="q">40</C>, "Del 400 al 409 (10 códigos)"],
            [<C key="q">5</C>, "Todos los códigos que contienen un 5: 205, 305, 405, 415, 425, 451 y los 11 códigos del 500 al 511"],
            [<C key="q">auth</C>, "203, 401, 407 y 511"],
            [<C key="q">redirect</C>, "307 y 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Como las descripciones se buscan como texto plano, una palabra corta puede coincidir
          dentro de otra más larga: <C>red</C> encuentra 511 Network Authentication Required, cuya
          descripción habla de «acceso a la red», pero también 307 y 308, que llevan Redirect en el
          nombre, y todos los códigos con Required en el nombre. Los espacios alrededor de la
          búsqueda se ignoran, así que un <C> 404 </C> pegado sigue encontrando el 404.
        </P>
      </Section>

      <Section title="Las cinco clases de estado">
        <P>
          El primer dígito de un código de estado es su clase.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, sección 15</Ext>{" "}
          define las cinco clases y la mayoría de los códigos. Un cliente que recibe un código que
          no conoce debe tratarlo como el código x00 de la misma clase, así que un 4xx desconocido
          se gestiona como un 400.
        </P>
        <Table
          caption="Clases de estado HTTP"
          head={["Clase", "Significado", "Códigos en la herramienta"]}
          rows={[
            ["1xx Informativos", "Respuesta provisional; la definitiva llega después", "4"],
            ["2xx Éxito", "La solicitud se recibió, se entendió y se aceptó", "10"],
            ["3xx Redirección", "El cliente debe dar otro paso, normalmente seguir Location", "8"],
            ["4xx Error del cliente", "La solicitud es incorrecta o no está permitida", "29"],
            ["5xx Error del servidor", "El servidor falló con una solicitud que parecía válida", "11"],
          ]}
        />
        <P>
          Varios códigos proceden de otros RFC: 102, 207, 208, 423, 424, 507 y 508 de WebDAV y sus
          extensiones, 103 de RFC 8297, 425 de RFC 8470, y 428, 429, 431 y 511 de RFC 6585. El{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            registro de códigos de estado de IANA
          </Ext>{" "}
          recoge todos los códigos registrados con el documento que los define.
        </P>
      </Section>

      <Section title="Códigos que se confunden con facilidad">
        <List>
          <Item>
            <strong>401 frente a 403.</strong> 401 significa que la solicitud no lleva credenciales
            válidas y viene con una cabecera <C>WWW-Authenticate</C>; iniciar sesión puede
            servir. 403 significa que el servidor sabe quién eres, o le da igual, y aun así se
            niega.
          </Item>
          <Item>
            <strong>301 y 302 frente a 308 y 307.</strong> Los cuatro redirigen. Con 301 y 302, los
            clientes pueden convertir un POST en un GET al seguir la redirección; 308 (permanente)
            y 307 (temporal) exigen el mismo método y el mismo cuerpo. 303 siempre significa
            «obtén el resultado con GET».
          </Item>
          <Item>
            <strong>400 frente a 422.</strong> 400 es para una solicitud que el servidor no puede
            analizar. 422 es para una solicitud bien formada cuyo contenido no supera la
            validación, como un cuerpo JSON al que le falta un campo obligatorio.
          </Item>
          <Item>
            <strong>404 frente a 410.</strong> 404 dice que ahora mismo no hay nada ahí. 410 dice
            que se eliminó a propósito y no volverá, lo que permite a cachés y rastreadores
            olvidarlo.
          </Item>
          <Item>
            <strong>502, 503 y 504.</strong> 502 y 504 vienen de un gateway o un proxy: el servidor
            upstream envió una respuesta no válida (502) o no respondió a tiempo (504). 503
            significa que el propio servicio está sobrecargado o en mantenimiento, a menudo con
            una cabecera <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> no es un error. Responde a una solicitud condicional
            (<C>If-None-Match</C> o <C>If-Modified-Since</C>) y le dice al cliente que use su
            copia en caché.
          </Item>
        </List>
      </Section>

      <Section title="Nombres de RFC 9110">
        <P>
          Las reason phrases siguen RFC 9110. Dos de ellas cambiaron de nombre respecto a las
          frases que muchos servidores y frameworks todavía envían, y la herramienta muestra el
          nombre antiguo junto al nuevo. Los dos nombres se pueden buscar, así que tanto{" "}
          <C>payload</C> como <C>Content Too Large</C> encuentran el 413:
        </P>
        <Table
          caption="Reason phrases renombradas en RFC 9110"
          head={["Código", "Nombre en RFC 9110", "Nombre antiguo"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          La herramienta muestra el 418 como I&apos;m a Teapot, del RFC 2324 del April Fools&apos;
          Day; RFC 9110 marca el 418 como (Unused) y reservado. De todos modos, la reason phrase
          es solo informativa: los clientes actúan según el número, y HTTP/2 y HTTP/3 ni siquiera
          envían una frase. El código 306 (sin uso) no aparece, y tampoco los códigos propios de
          proveedores como el 499 de nginx o el rango 52x de Cloudflare, que no están en el
          registro de IANA.
        </P>
      </Section>

      <Section title="Comprueba el código de estado de una URL">
        <P>
          Esta referencia no hace peticiones. Para ver lo que devuelve realmente un servidor, usa
          curl o tu propio código:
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
          Ten en cuenta que <C>fetch</C> no lanza una excepción con respuestas 4xx o 5xx; solo se
          rechaza ante errores de red, así que comprueba tú mismo <C>res.ok</C> o{" "}
          <C>res.status</C>.
        </P>
      </Section>

      <Section title="Privacidad y herramientas relacionadas">
        <P>
          La lista viene incluida en la página, y la búsqueda y el filtrado se hacen en tu
          navegador. Nada de lo que escribes se envía a ningún sitio. Cuando depures una respuesta
          de API, el <ToolLink id="json-formatter" locale="es">formateador de JSON</ToolLink> hace
          legible el cuerpo, el{" "}
          <ToolLink id="jwt-decoder" locale="es">decodificador de JWT</ToolLink> ayuda con un 401
          causado por un token caducado, y el{" "}
          <ToolLink id="url-encoder" locale="es">codificador de URL</ToolLink> corrige los errores
          400 causados por caracteres sin escapar en una query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuál es la diferencia entre 401 y 403?",
      answer:
        "401 Unauthorized significa que la solicitud no lleva credenciales válidas, y el servidor envía una cabecera WWW-Authenticate para que el cliente pueda autenticarse. 403 Forbidden significa que el servidor entendió la solicitud y la rechaza, y volver a enviar credenciales no lo cambiará.",
    },
    {
      question: "¿Uso 301 o 308 para una redirección permanente?",
      answer:
        "Los dos son permanentes. Con 301, los clientes pueden convertir un POST en un GET al seguirla. 308 obliga al cliente a repetir el mismo método y el mismo cuerpo, así que usa 308 para endpoints de API que reciben POST, PUT o DELETE, y 301 para simples cambios de ubicación de páginas.",
    },
    {
      question: "¿Cuándo debe una API devolver 422 en lugar de 400?",
      answer:
        "Devuelve 400 cuando la solicitud no se puede analizar, por ejemplo un JSON roto o una cabecera mal formada. Devuelve 422 cuando la solicitud está bien formada pero su contenido no es válido, como un campo obligatorio que falta o un valor fuera de rango.",
    },
    {
      question: "¿Cuál es la diferencia entre 502, 503 y 504?",
      answer:
        "502 Bad Gateway y 504 Gateway Timeout vienen de un proxy o un balanceador de carga: el servidor upstream envió una respuesta no válida (502) o no respondió a tiempo (504). 503 Service Unavailable significa que el propio servicio no puede atender solicitudes en este momento, por ejemplo durante un mantenimiento o una sobrecarga.",
    },
    {
      question: "¿Por qué no encuentro un código de estado en la lista?",
      answer:
        "La lista contiene 62 códigos del 100 al 511, todos sacados del registro de IANA. Los códigos propios de proveedores, como el 499 de nginx o del 520 al 527 de Cloudflare, no están registrados y no se incluyen. Los códigos renombrados en RFC 9110 se encuentran por cualquiera de sus nombres: Payload Too Large y Content Too Large encuentran ambos el 413.",
    },
  ],
};
