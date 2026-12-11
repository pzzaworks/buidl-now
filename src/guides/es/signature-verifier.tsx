import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Verificador de firmas de Ethereum (personal_sign)",
  features: [
    "Recupera la dirección del firmante de una firma de mensaje personal_sign de EIP-191",
    "Comparación opcional con una dirección de firmante esperada",
    "Acepta firmas de 65 bytes con v como 27/28 o 0/1, y firmas compactas EIP-2098 de 64 bytes",
    "Mensajes de error claros para firmas mal formadas y direcciones esperadas no válidas",
    "Mensajes de varias líneas, como el texto de Sign-In with Ethereum",
    "Funciona en el navegador con recoverMessageAddress de viem, sin ninguna petición de red",
  ],
  body: (
    <>
      <Section title="Verifica un mensaje firmado">
        <P>
          Pega el texto exacto que se firmó en <strong>Mensaje original</strong> y la firma en{" "}
          <strong>Firma (65 o 64 bytes en hex)</strong>, y pulsa{" "}
          <strong>Verificar firma</strong>. La herramienta recupera la dirección que produjo la
          firma y la muestra en <strong>Dirección del firmante recuperada</strong>.
        </P>
        <P>
          Si además rellenas <strong>Dirección del firmante esperada (opcional)</strong>, la
          herramienta comprueba que sea una dirección válida, compara las dos sin distinguir
          mayúsculas y minúsculas, y muestra{" "}
          <strong>La firma coincide con la dirección esperada</strong> o{" "}
          <strong>La firma no coincide con la dirección esperada</strong>. Los resultados solo
          cambian cuando vuelves a pulsar el botón; <strong>Restablecer</strong> borra todos los
          campos.
        </P>
        <P>
          Pruébalo con una firma hecha con la clave privada de demostración{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. Es una clave
          de demostración trivial de adivinar con la que cualquiera puede firmar, así que su
          dirección nunca debe tener fondos:
        </P>
        <Pre label="Ejemplo">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Qué se firma: personal_sign de EIP-191">
        <P>
          La herramienta comprueba firmas hechas con <C>personal_sign</C> (en viem,{" "}
          <C>signMessage</C>; en ethers, <C>signer.signMessage</C>). Siguen la versión{" "}
          <C>0x45</C> de <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: la
          wallet no firma tu texto directamente, sino el hash Keccak-256 de una versión del texto
          con un prefijo.
        </P>
        <Pre label="EIP-191 versión 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          La longitud es el número de bytes UTF-8, escrito en decimal. El prefijo impide que un
          mensaje firmado sea nunca una transacción válida. A partir del hash y la firma, la
          recuperación ECDSA sobre{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> da la clave pública y, a
          partir de ella, la dirección.
        </P>
        <SubSection title="La recuperación siempre devuelve una dirección">
          <P>
            La recuperación ECDSA no falla cuando el mensaje es incorrecto; devuelve otra
            dirección. Basta con un espacio al final o una letra en minúscula:
          </P>
          <Table
            head={["Mensaje", "Dirección recuperada"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (espacio al final)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Así que una dirección recuperada por sí sola no prueba nada. Rellena siempre la
            dirección esperada, o compara tú mismo el resultado con la cuenta que esperas.
          </P>
        </SubSection>
      </Section>

      <Section title="Formatos aceptados y mensajes de error">
        <List>
          <Item>
            <strong>Firma:</strong> 65 bytes como 130 caracteres hex, primero r, luego s y luego
            v. v puede ser 27/28 (<C>1b</C>/<C>1c</C>) o 0/1. Se acepta una firma con s alto, que
            recupera el mismo firmante, aunque muchos contratos la rechazan. El prefijo{" "}
            <C>0x</C> es opcional y los espacios o saltos de línea alrededor de la firma se
            ignoran.
          </Item>
          <Item>
            <strong>Firmas compactas:</strong> 64 bytes (128 caracteres hex) se leen como una
            firma compacta{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, r seguida de{" "}
            <C>yParityAndS</C>, donde el bit más alto de la segunda palabra es la paridad y. Bajo
            la dirección recuperada, la herramienta indica{" "}
            <C>Leída como firma compacta EIP-2098 de 64 bytes: la paridad Y sale del bit más alto
            de los segundos 32 bytes.</C> <C>Hello World!</C> firmado con la clave de
            demostración tiene la forma compacta{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            y recupera <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Dirección esperada:</strong> debe ser una dirección válida. En minúsculas
            funciona, pero una dirección con mayúsculas y minúsculas mezcladas y un checksum
            EIP-55 roto, o cualquier otro texto no válido, se rechaza con{" "}
            <C>La dirección del firmante esperado no es una dirección válida. Usa 0x más 40
            caracteres hex; si mezcla mayúsculas y minúsculas, el checksum EIP-55 debe ser
            correcto.</C>
          </Item>
        </List>
        <P>Cualquier otra cosa muestra un error en lugar de un resultado:</P>
        <Table
          head={["Entrada", "Error"]}
          rows={[
            ["Mensaje vacío", <C key="e">Introduce el mensaje que se firmó.</C>],
            ["Firma vacía", <C key="e">Introduce la firma.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">La firma no es una cadena hexadecimal.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                La firma debe tener 65 bytes (130 caracteres hex) o ser una firma compacta
                EIP-2098 de 64 bytes (128 caracteres hex), pero tiene 4 caracteres hex.
              </C>,
            ],
            [
              "v = 37 (un valor de transacción EIP-155)",
              <C key="e">Valor v no admitido 37: una firma de mensaje usa 27 o 28 (o 0 o 1).</C>,
            ],
            [
              "r o s fuera del orden de la curva",
              <span key="e">
                <C>No se pudo recuperar un firmante:</C> seguido del motivo
              </span>,
            ],
          ]}
        />
        <P>
          Para ver las partes de una firma, el{" "}
          <ToolLink id="ecdsa-signature" locale="es">
            analizador de firmas ECDSA
          </ToolLink>{" "}
          la divide en r, s y v.
        </P>
        <SubSection title="Los mensajes siempre son texto">
          <P>
            El campo del mensaje se hashea como texto UTF-8, byte a byte, incluidos los saltos de
            línea. Un mensaje como <C>0x1234</C> son esos seis caracteres, no dos bytes. Si la app
            firmó bytes en bruto (el <C>signMessage({"{ message: { raw } }"})</C> de viem), la
            herramienta recupera otra dirección: para los bytes <C>0x1234</C> firmados con la
            clave de demostración muestra <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Lo que esta herramienta no verifica">
        <List>
          <Item>
            <strong>Datos tipados EIP-712</strong> (<C>eth_signTypedData_v4</C>, permits,
            órdenes). El hash se construye de otra forma; calcúlalo con la{" "}
            <ToolLink id="eip712-hasher" locale="es">
              calculadora de hash EIP-712
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Firmas sobre un hash de 32 bytes en bruto</strong> sin el prefijo de EIP-191.
          </Item>
          <Item>
            <strong>Wallets de smart contract</strong> como Safe. Se comprueban on-chain con{" "}
            <C>isValidSignature</C> de{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>, lo que necesita
            una llamada RPC. Esta herramienta funciona sin conexión, así que la firma de una
            wallet de contrato no recuperará la dirección de la wallet.
          </Item>
          <Item>
            <strong>Las reglas de Sign-In with Ethereum.</strong> Un mensaje SIWE es texto{" "}
            <C>personal_sign</C> normal, así que la herramienta puede recuperar su firmante si
            pegas el mensaje completo con sus saltos de línea, pero no comprueba el dominio, el
            nonce ni la caducidad.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Privacidad">
        <P>
          La recuperación se ejecuta en tu navegador con el <C>recoverMessageAddress</C> de viem.
          La herramienta no hace ninguna petición de red y no guarda nada. Una firma revela la
          clave pública del firmante, pero no la clave privada, así que comprobarla aquí no
          expone nada secreto.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo verifico un mensaje firmado de Ethereum?",
      answer:
        "Pega el mensaje exacto y la firma de 65 bytes (o una compacta EIP-2098 de 64 bytes), añade la dirección que esperas y pulsa Verificar firma. La herramienta recupera el firmante a partir del hash personal_sign de EIP-191 y te dice si coincide con la dirección esperada.",
    },
    {
      question: "¿Por qué no coincide la dirección recuperada?",
      answer:
        "Lo más habitual es que el mensaje se diferencie en un carácter, un espacio o un salto de línea, lo que hace que la recuperación devuelva otra dirección. Otras causas son una firma sobre datos tipados EIP-712 o bytes en bruto, o una wallet de smart contract, y esta herramienta no verifica ninguno de esos casos.",
    },
    {
      question: "¿Qué formatos de firma acepta el verificador?",
      answer:
        "Una firma r, s, v de 65 bytes con v igual a 27, 28, 0 o 1, o una firma compacta EIP-2098 de 64 bytes. El prefijo 0x es opcional y los espacios de alrededor se ignoran. Cualquier otra longitud, un carácter no hex u otro valor de v muestra un error que indica qué está mal.",
    },
    {
      question: "¿Puede esta herramienta verificar firmas EIP-712 o de wallets de smart contract?",
      answer:
        "No. Solo gestiona firmas personal_sign (EIP-191) de cuentas normales. Los datos tipados usan otro hash, y las wallets de contrato se verifican on-chain mediante EIP-1271.",
    },
  ],
};
