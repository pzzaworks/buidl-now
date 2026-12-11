import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe Toplu İşlem Oluşturucu",
  features: [
    "Her biri bir to adresi, wei cinsinden bir değer ve hex calldata içeren istenen sayıda işlem",
    "chainId için ağ seçici veya herhangi bir özel chain ID",
    "Uygulamanın yazdığı meta.checksum ile aynı checksum'a sahip, Safe Transaction Builder biçiminde toplu işlem dosyası",
    "Transaction Builder'a bırakmak için .json dosyası olarak indirme veya JSON'u kopyalama",
    "Oluşturmadan önce her adresi, değeri ve calldata'yı kontrol eder",
  ],
  body: (
    <>
      <Section title="Bir Safe toplu işlemi oluşturun">
        <P>
          Safe&apos;inizin <strong>Ağ</strong> değerini seçin (ya da bir <strong>Chain ID</strong>{" "}
          yazmak için <strong>Diğer (chain ID girin)</strong> seçeneğini). Her kart bir işlemdir:{" "}
          <strong>Alıcı adresi</strong>, <strong>Değer (Wei cinsinden)</strong> ve{" "}
          <strong>Veri (hex)</strong> alanlarını doldurun ve sonraki işlem için{" "}
          <strong>+ İşlem ekle</strong> düğmesine basın (birden fazla kart olduğunda{" "}
          <strong>Kaldır</strong> bir kartı siler). <strong>Toplu işlem JSON çıktısı</strong>{" "}
          almak için <strong>Toplu işlem oluştur</strong> düğmesine basın.
        </P>
        <P>
          Çıktı, Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          uygulaması için bir toplu işlem dosyasıdır. Transaction Builder yapıştırılmış metni
          değil dosyaları içe aktarır: dosyayı <C>safe-batch-1.json</C> olarak kaydetmek için{" "}
          <strong>JSON dosyasını indir</strong> düğmesine basın (sayı chain ID&apos;dir),
          Safe&apos;inizde Transaction Builder&apos;ı açın ve dosyayı üzerine sürükleyip bırakın ya da
          dosyayı seçmek için bırakma alanına tıklayın. Safe daha sonra tüm işlemleri, sahiplerin
          bir kez imzaladığı tek bir multisig işlemi olarak önerir. Toplu işlemdeki herhangi bir
          çağrı revert olursa toplu işlemin tamamı revert olur.
        </P>
        <P>
          Araç tarayıcınızda çalışır ve hiçbir ağ isteği yapmaz. Safe&apos;inize veya bir cüzdana
          bağlanmaz ve calldata&apos;nın amaçladığınız şeyi yapıp yapmadığını kontrol etmez.
        </P>
      </Section>

      <Section title="Uygulamalı örnek: tek toplu işlemde ETH ve USDC gönderin">
        <P>
          Ağ Ethereum (chain ID 1). 1. işlem boş data ile 0,01 ETH (
          <C>10000000000000000</C> wei) gönderir. 2. işlem, mainnet USDC kontratını <C>0</C>{" "}
          değeriyle ve{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C> calldata&apos;sıyla
          çağırır; USDC 6 ondalık basamağa sahip olduğu için bu 1 USDC eder. Her iki alıcı da
          herkese açık Hardhat/Anvil test hesaplarıdır.
        </P>
        <Pre label="Toplu işlem JSON çıktısı">{exampleJson}</Pre>
        <P>
          Calldata, <C>0xa9059cbb</C> seçicisi ve ardından her biri 32 bayta doldurulmuş alıcı ve
          miktardan oluşur. <C>createdAt</C>, <strong>Toplu işlem oluştur</strong> düğmesine
          bastığınız andır ve milisaniye cinsindendir; bu yüzden checksum her oluşturmada
          değişir.
        </P>
      </Section>

      <Section title="Toplu işlem dosyası biçimi">
        <Table
          head={["Alan", "Aracın yazdığı değer", "Notlar"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Toplu işlem dosyası biçiminin sürümü"],
            [<C key="f">chainId</C>, "Seçilen ağ, string olarak", "Ondalık chain ID"],
            [<C key="f">createdAt</C>, "Milisaniye cinsinden geçerli zaman", "Bilgi amaçlı"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "Bu biçimin izlediği Transaction Builder sürümü"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "Araç Safe'inizi veya sahibini bilmez"],
            [<C key="f">meta.checksum</C>, "Toplu işlemin keccak256 değeri", "Aşağıya bakın"],
            [<C key="f">transactions[].to</C>, "Adresiniz, yazdığınız gibi", "Checksum'lı veya tamamen küçük harf"],
            [<C key="f">transactions[].value</C>, "Değeriniz, string olarak", "Wei, tam sayı olarak"],
            [<C key="f">transactions[].data</C>, "Calldata'nız", <>Basit bir transfer için <C>0x</C></>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "Araç ABI almaz"],
          ]}
        />
        <P>
          <C>operation</C> alanı yoktur: biçimde böyle bir alan bulunmaz ve Transaction Builder
          her girdiyi normal bir çağrı olarak önerir.
        </P>
        <SubSection title="Checksum">
          <P>
            İçe aktarma sırasında Transaction Builder <C>meta.checksum</C> değerini yeniden
            hesaplar ve değer eksikse veya eşleşmiyorsa toplu işlemin değiştirilmiş özellikler
            içerdiği konusunda uyarır. Araç bunu uygulamanın <C>checksum.ts</C> dosyasıyla
            birebir aynı şekilde hesaplar: <C>meta.checksum</C> çıkarılmış ve <C>meta.name</C>{" "}
            değeri <C>null</C> yapılmış toplu işlem, anahtarları sıralanarak serileştirilir ve
            checksum bu string&apos;in keccak256 hash&apos;idir. Test paketi implementasyonu
            uygulamanın kendi testlerindeki checksum fixture&apos;ına karşı kontrol eder.{" "}
            <C>meta.name</C> hariç tutulduğu için dosyadaki toplu işlemi uyarı almadan yeniden
            adlandırabilirsiniz; başka herhangi bir değeri değiştirmek uyarıyı tetikler.
          </P>
        </SubSection>
        <SubSection title="Doğru ağı seçin">
          <P>
            Transaction Builder, <C>chainId</C> değerini açık olan Safe&apos;in ağıyla
            karşılaştırır ve farklı olduklarında toplu işlemin başka bir zincirden geldiği
            konusunda uyarır. Liste <C>10</C> (OP Mainnet), <C>137</C> (Polygon), <C>8453</C>{" "}
            (Base), <C>42161</C> (Arbitrum One) ve <C>11155111</C> (Sepolia) gibi ağları kapsar;
            başka herhangi bir chain ID pozitif bir tam sayı olarak yazılabilir.
          </P>
        </SubSection>
      </Section>

      <Section title="Doğrulama ve sık yapılan hatalar">
        <Table
          head={["Mesaj", "Neden"]}
          rows={[
            ["Tüm işlemlerin bir 'to' adresi olmalıdır", "Bir kartta Alıcı adresi boş."],
            [<C key="m">Geçersiz adres: 0x1234</C>, "0x ve 40 hex karakterden oluşmuyor ya da checksum'ı yanlış olan karışık harfli bir adres."],
            [<C key="m">Geçersiz değer: 0.5</C>, "Değer tam sayı bir wei değil (1e18, -1 veya 1,000 de öyle)."],
            [<C key="m">Veri, 0x ve ardından çift sayıda hex rakamı olmalıdır: 0xzz</C>, "Calldata hex değil, 0x öneki yok ya da uzunluğu tek sayı."],
            [<C key="m">Geçersiz chain ID: 0. Pozitif bir tam sayı girin, örn. 11155111</C>, "Özel chain ID boş, sıfır veya tam sayı değil."],
          ]}
        />
        <List>
          <Item>
            <strong>Değeri wei yerine ETH olarak girmek.</strong> Değer wei cinsindendir.{" "}
            <ToolLink id="eth-unit-converter" locale="tr">ETH birim dönüştürücü</ToolLink> 0,01
            ETH&apos;yi <C>10000000000000000</C> değerine çevirir.
          </Item>
          <Item>
            <strong>Ondalıkları hesaba katmadan token miktarları.</strong> Token miktarları
            calldata&apos;nın içine, token&apos;ın en küçük biriminde yazılır: 1 USDC{" "}
            <C>1000000</C>, 1 DAI ise <C>1000000000000000000</C> eder.{" "}
            <ToolLink id="token-decimals-converter" locale="tr">Token ondalık dönüştürücü</ToolLink>{" "}
            bu dönüşümü yapar.
          </Item>
          <Item>
            <strong>Geçerli hex olan ama yanlış calldata.</strong> Araç anlamı değil, biçimi
            kontrol eder. Calldata&apos;yı{" "}
            <ToolLink id="function-selector" locale="tr">fonksiyon seçicisi</ToolLink> ve{" "}
            <ToolLink id="abi-encoder" locale="tr">ABI ile kodlanmış</ToolLink> argümanlardan
            oluşturun ve{" "}
            <ToolLink id="method-id-finder" locale="tr">method ID bulucu</ToolLink> ile kontrol
            edin.
          </Item>
          <Item>
            <strong>Bir token kontratına ETH göndermek.</strong> Bir token transferinin değeri{" "}
            <C>0</C>&apos;dır; ETH değeri yalnızca ETH alması gereken işlemlere yazılır.
          </Item>
        </List>
      </Section>

      <Section title="Aynı toplu işlemi kodda oluşturun">
        <P>viem, aracın data alanında beklediği calldata&apos;yı oluşturur:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Bir Safe App içinde Safe Apps SDK&apos;nın <C>sdk.txs.send({"{ txs }"})</C> çağrısı böyle
          bir diziyi tek bir toplu işlem olarak önerir; Transaction Builder da içe aktarmadan
          sonra bunu çağırır. Gecikmeli yönetişim akışları için{" "}
          <ToolLink id="timelock-transaction-builder" locale="tr">
            timelock işlem oluşturucuya
          </ToolLink>{" "}
          bakın. Daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          arasında.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir toplu işlemi Safe Transaction Builder'a nasıl içe aktarırım?",
      answer:
        "Safe'inizin ağını seçin, toplu işlemi oluşturun ve JSON dosyasını indir düğmesine basın. Safe'inizde Transaction Builder uygulamasını açın ve dosyayı üzerine sürükleyip bırakın ya da dosyayı seçmek için bırakma alanına tıklayın. Listelenen işlemleri gözden geçirin, ardından toplu işlemi oluşturun ve sahiplere imzalatın.",
    },
    {
      question: "Transaction Builder neden değiştirilmiş özellikler veya başka bir zincir konusunda uyarıyor?",
      answer:
        "Değiştirilmiş özellikler uyarısı, meta.checksum değerinin dosyayla eşleşmediği anlamına gelir; bu, dosya oluşturulduktan sonra düzenlendiğinde olur (meta.name'i yeniden adlandırmak bunun istisnasıdır). Zincir uyarısı ise chainId, Safe'in ağından farklı olduğunda görünür; doğru ağla yeniden oluşturun.",
    },
    {
      question: "Değer ETH cinsinden mi, wei cinsinden mi?",
      answer:
        "Wei cinsinden, ondalık bir string olarak yazılmış tam sayı. 0,01 ETH, 10000000000000000 eder. Token miktarları burada ayarlanmaz: token'ın en küçük biriminde, calldata'nın bir parçasıdır.",
    },
    {
      question: "Transaction Builder ile DelegateCall yapabilir miyim?",
      answer:
        "Hayır. Toplu işlem dosyası biçiminde operation alanı yoktur ve her girdi normal bir çağrı olarak önerilir; bu yüzden bu aracın DelegateCall seçeneği yoktur. Delegatecall'lar Safe'in kendi depolamasıyla kod çalıştırır ve sahiplerini değiştirebilir; bunları yalnızca denetlenmiş kontratlarla ve bu amaç için tasarlanmış bir akışla kullanın.",
    },
    {
      question: "Safe toplu işlemindeki bir işlem başarısız olursa ne olur?",
      answer:
        "Toplu işlem, Safe'in MultiSend kontratı üzerinden çalıştırılır; işlemlerden herhangi biri başarısız olursa tüm işlemler revert olur. Toplu işlemdeki hiçbir şey etkili olmaz, ancak çalıştıran kişi yine de gas öder.",
    },
  ],
};
