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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum İşlem Çözücü",
  features: [
    "İmzalı ya da imzasız serileştirilmiş Ethereum işlemlerini viem'in parseTransaction fonksiyonuyla çözer",
    "Legacy (EIP-155 chain id'li ya da chain id'siz), EIP-2930, EIP-1559, EIP-4844 ve EIP-7702 zarfları",
    "İmzalı işlemlerde göndereni (Gönderen adres) kurtarır ve işlem hash'ini hesaplar",
    "Türü, chain id'yi, EIP-55 checksum'lı alıcıyı, wei ve ETH cinsinden değeri, calldata'yı, nonce'u ve gas limitini gösterir",
    "Legacy ve EIP-2930 için wei ve gwei cinsinden gas fiyatı, EIP-1559 ve sonrası için gwei cinsinden max fee ve priority fee, sıfır ücretler dahil",
    "Girdi geçerli bir işlem değilse viem'in ayrıştırma hatasını gösterir",
  ],
  body: (
    <>
      <Section title="Ham bir işlemi çözün">
        <P>
          Serileştirilmiş bir işlemi (<C>eth_sendRawTransaction</C> çağrısına verdiğiniz{" "}
          <C>0x</C> hex metni ya da bir blok explorer&apos;ın veya cüzdanın dışa aktardığı ham
          işlem) <strong>Ham işlem (hex)</strong> alanına yapıştırın ve{" "}
          <strong>İşlemi çöz</strong> düğmesine basın. Araç <strong>Çözümlenen işlem alanları</strong>{" "}
          altında işlem hash&apos;ini, türü, chain ID&apos;yi, göndereni, alıcıyı, wei ve ETH
          cinsinden değeri, calldata&apos;yı, nonce&apos;u, gas limitini ve işlem türüne ait ücret
          alanlarını gösterir.
        </P>
        <P>
          Bir cüzdanın ya da betiğin yayınlamak üzere olduğu şeyi göndermeden önce kontrol etmek
          ya da yalnızca hex olarak elinizde bulunan bir işlemi geri okumak için kullanın. Çözme
          işlemi tarayıcınızda{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem&apos;in parseTransaction fonksiyonuyla</Ext>
          {" "}yapılır; araç hiçbir ağ isteği yapmaz, bu yüzden işlemin bloğa eklenip eklenmediğini
          ya da başarılı olup olmayacağını söyleyemez.
        </P>
        <P>
          Serileştirilmiş bir işlemde gönderen alanı yoktur. İmzalı bir işlemde araç göndereni
          imzadan kurtarır ve <strong>Gönderen adres</strong> olarak gösterir; ayrıca imzalı
          baytların Keccak-256 hash&apos;i olan <strong>İşlem hash&apos;i</strong> değerini de
          gösterir (aşağıya bakın). İmzasız bir işlemde ikisi de yoktur, bu yüzden araç{" "}
          <C>İmzasız işlem: imza olmadan kurtarılacak bir gönderen ve işlem hash&apos;i yoktur.</C>{" "}
          der. Calldata bir fonksiyon çağrısına çözülmez, ham hex olarak gösterilir.
        </P>
      </Section>

      <Section title="Çözümlü örnek: EIP-155 test işlemi">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 spesifikasyonu</Ext>{" "}
          imzalı bir örnekle biter: nonce 9, 20 gwei gas fiyatı, 21.000 gas ve 1. zincirde{" "}
          <C>0x3535...3535</C> adresine 1 ETH.
        </P>
        <Pre label="Girdi">{eip155Tx}</Pre>
        <Pre label="Çözülmüş">{`
İşlem hash'i       0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Tür                legacy
Chain ID           1
Gönderen adres     0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
Alıcı adres        0x3535353535353535353535353535353535353535
Değer (Wei)        1000000000000000000
Değer (ETH)        1
Veri               0x
Nonce              9
Gas limiti         21000
Gas fiyatı (Wei)   20000000000
Gas fiyatı (Gwei)  20
`}</Pre>
        <P>
          Demo özel anahtar{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (kolayca
          tahmin edilebilen ve asla bakiye tutmaması gereken bir demo anahtar) ile imzalanmış
          0,01 ETH&apos;lik bir EIP-1559 transferi <C>eip1559</C> türü,{" "}
          <C>10000000000000000</C> wei değer, <strong>Gas başına maks. ücret</strong>{" "}
          <C>30 gwei</C> ve <strong>Maks öncelik ücreti</strong> <C>1.5 gwei</C> olarak çözülür.
          Gönderen, demo anahtarın adresidir ve alıcı EIP-55 checksum&apos;ıyla gösterilir:
        </P>
        <Pre label="EIP-1559 girdisi">{eip1559Tx}</Pre>
        <Pre label="Çözülmüş (alıntı)">{`
İşlem hash'i       0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
Gönderen adres     0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
Alıcı adres        0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="İşlem türleri ve kodlamaları">
        <P>
          Legacy bir işlem düz bir{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          listesidir, bu yüzden ilk baytı <C>0xc0</C> ya da daha büyüktür (örnek <C>0xf8</C>{" "}
          ile başlar).{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>&apos;den bu yana daha
          yeni işlemler, bir tür baytı ve ardından o türün RLP yükünden oluşur. Araç türü viem&apos;in
          kullandığı adla bildirir:
        </P>
        <Table
          head={["İlk bayt", "Gösterilen tür", "Gösterilen ücret alanları", "Spesifikasyon"]}
          rows={[
            ["0xc0 ile 0xff arası", <C key="t">legacy</C>, "Gas fiyatı (Wei), Gas fiyatı (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas fiyatı (Wei), Gas fiyatı (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Gas başına maks. ücret, Maks öncelik ücreti", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Gas başına maks. ücret, Maks öncelik ücreti", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Gas başına maks. ücret, Maks öncelik ücreti", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Yalnızca tüm türlerde ortak olan alanlar gösterilir. Access list (EIP-2930 ve sonrası),
          blob ücreti ve blob hash&apos;leri (EIP-4844), authorization list (EIP-7702) ve{" "}
          <C>v</C>, <C>r</C> ve <C>s</C> imza değerleri ayrıştırılır ama gösterilmez; imza,
          göndereni kurtarmak için kullanılır.
        </P>
        <SubSection title="Chain ID ve EIP-155">
          <P>
            Tipli işlemler chain id&apos;yi bir alan olarak taşır. Legacy bir işlem onu imzanın{" "}
            <C>v</C> değerinde kodlar: <C>v = chainId * 2 + 35</C> ya da <C>+ 36</C>. Örnekte{" "}
            <C>v = 0x25</C> (37) vardır, yani 1. zincir. EIP-155&apos;ten önce imzalanmış,{" "}
            <C>v</C> değeri 27 ya da 28 olan legacy bir işlemin chain id&apos;si yoktur; bu tür
            işlemleri hâlâ kabul eden her zincirde geçerlidir ve <strong>Chain ID</strong> alanı boş
            kalır.
          </P>
        </SubSection>
      </Section>

      <Section title="Uç durumlar ve hatalar">
        <List>
          <Item>
            <strong>Sıfır ücretler gösterilir.</strong> viem, ayrıştırılmış işlemde sıfır olan bir
            ücreti dışarıda bırakır, ancak araç türün her ücret alanını yine de gösterir: 0 olan bir
            priority fee <C>0 gwei</C>, 0 olan legacy bir gas fiyatı ise <C>0</C> olarak görünür.
          </Item>
          <Item>
            <strong>Kontrat oluşturma.</strong> Alıcısı olmayan bir işlem bir kontrat dağıtır:{" "}
            <strong>Alıcı adres</strong> boştur ve <strong>Veri</strong> init kodunu içerir.
          </Item>
          <Item>
            <strong>Checksum&apos;lı alıcı.</strong> Alıcı küçük harfle kodlanır ve araç onu{" "}
            <ToolLink id="address-checksum" locale="tr">adres checksum aracıyla</ToolLink> aynı
            şekilde, EIP-55 checksum&apos;lı biçimde gösterir.
          </Item>
          <Item>
            <strong>İşlem değil.</strong> Ayrıştırılamayan girdi, <C>Hata:</C> ifadesinden sonra
            viem&apos;in kendi mesajını gösterir. <C>0x1234</C> için bu mesaj{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C> olur, çünkü{" "}
            <C>0x12</C> bilinen bir tür baytı değildir. Kesilmiş bir işlem, eksik özniteliklerini
            listeler.
          </Item>
          <Item>
            <strong>İşlem hash&apos;i bir işlem değildir.</strong> Explorer&apos;larda gösterilen 32
            baytlık hash çözülemez; serileştirilmiş baytların tamamına ihtiyacınız vardır.
          </Item>
          <Item>
            <strong>Sidecar&apos;lı blob işlemleri.</strong> Ağ biçimindeki bir EIP-4844 işlemi,
            imzalı yükten sonra blob&apos;lar, commitment&apos;lar ve proof&apos;lar taşır. Hash
            yalnızca imzalı işlemi kapsar, bu yüzden araç işlemi sidecar&apos;lar olmadan
            hash&apos;ler.
          </Item>
          <Item>
            <strong>Geçersiz imza.</strong> İmza değerlerinden kurtarma yapılamıyorsa, örneğin{" "}
            <C>r</C> eğri mertebesinin dışındaysa, hash yine gösterilir ve{" "}
            <strong>Gönderen adres</strong> boş kalır; yanında <C>Gönderen kurtarılamadı:</C> ve
            ardından neden yazar.
          </Item>
        </List>
      </Section>

      <Section title="Gönderen ve hash nasıl türetilir">
        <P>
          İşlem hash&apos;i, serileştirilmiş imzalı baytların keccak256 değeridir. Hex modundaki{" "}
          <ToolLink id="keccak-hash" locale="tr">Keccak-256 hash</ToolLink> aracı EIP-155 örneği
          için aynı değeri verir:{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. Gönderen,
          imzasız yük üzerindeki imzadan kurtarılır; aracın viem ile yaptığı da budur:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          ethers v6&apos;da <C>Transaction.from(raw)</C> baytları ayrıştırır ve imzalı işlemler
          için <C>from</C> ile <C>hash</C> değerlerini sunar.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Calldata&apos;nın ilk dört baytının arkasındaki fonksiyonu{" "}
          <ToolLink id="method-id-finder" locale="tr">method ID bulucu</ToolLink> ile arayın ve
          ardından gelen argümanları{" "}
          <ToolLink id="abi-encoder" locale="tr">ABI kodlayıcı ve çözücü</ToolLink> ile çözün. Wei
          ve gwei miktarlarını{" "}
          <ToolLink id="eth-unit-converter" locale="tr">ETH birim dönüştürücü</ToolLink> ile
          dönüştürün. Bir işlem zincir üzerinde başarısız olduysa{" "}
          <ToolLink id="revert-reason-decoder" locale="tr">revert nedeni çözücü</ToolLink> nedenini
          açıklar. Daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          arasında.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ham bir Ethereum işlemini nasıl çözerim?",
      answer:
        "0x hex metnini çözücüye yapıştırın ve İşlemi çöz düğmesine basın. Araç RLP'yi ya da tipli zarfı viem'in parseTransaction fonksiyonuyla ayrıştırır ve türü, chain id'yi, alıcıyı, değeri, calldata'yı, nonce'u, gas limitini ve ücret alanlarını, imzalı bir işlemde ise ayrıca göndereni ve işlem hash'ini gösterir. Kodda viem'in parseTransaction fonksiyonu ya da ethers'ın Transaction.from fonksiyonu aynı işi yapar.",
    },
    {
      question: "Çözücü Gönderen adresini nereden biliyor?",
      answer:
        "Serileştirilmiş bir işlemde from alanı yoktur: gönderen, viem'in recoverTransactionAddress fonksiyonuyla imzadan kurtarılır; bu, ethers'taki Transaction.from(raw).from ile aynıdır. İmzasız bir işlemin imzası yoktur, bu yüzden çözücü onun için gönderen ya da hash göstermez.",
    },
    {
      question: "Ham bir işlemin hangi türde olduğunu nasıl anlarım?",
      answer:
        "İlk bayta bakın. 0x01 EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 ve 0x04 EIP-7702'dir. 0xc0 ya da daha büyük bir ilk bayt, legacy bir RLP listesi demektir. Çözücü türü legacy, eip2930, eip1559, eip4844 ya da eip7702 olarak gösterir.",
    },
    {
      question: "Ham işlem hex'inden işlem hash'ini nasıl alırım?",
      answer:
        "Hash, serileştirilmiş imzalı işlemin tamamının keccak256 değeridir. Çözücü bunu her imzalı işlem için İşlem hash'i olarak gösterir; kodda viem ile keccak256(raw) çağırın.",
    },
    {
      question: "İşlem çözücü işlemimi bir yere gönderiyor mu?",
      answer:
        "Hayır. Ayrıştırma tarayıcınızda çalışır ve araç hiçbir ağ isteği yapmaz. Ayrıca işlemi yayınlayamaz ya da bloğa eklenip eklenmediğini kontrol edemez.",
    },
  ],
};
