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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Timelock İşlem Oluşturucu",
  features: [
    "Compound Timelock (queueTransaction) ve OpenZeppelin TimelockController (schedule)",
    "Hedef çağrıyı bir fonksiyon imzasından ve virgülle ayrılmış parametrelerden ABI ile kodlar",
    "Timelock kontratı için gönderilmeye hazır queue/schedule ve execute calldata'sı",
    "Ayarlanabilir güvenlik payıyla, Unix zaman damgası ve yerel saat olarak ETA",
    "ETH cinsinden değer wei'ye çevrilir; her girdi anlaşılır bir hata mesajıyla doğrulanır",
  ],
  body: (
    <>
      <Section title="Timelock kuyruk ve yürütme calldata'sı oluşturun">
        <P>
          <strong>Timelock türü</strong>&apos;nü seçin, ardından{" "}
          <strong>Hedef kontrat adresi</strong> (timelock&apos;un çağıracağı kontrat),{" "}
          <strong>Fonksiyon imzası</strong> (örneğin <C>transfer(address,uint256)</C>),{" "}
          <strong>Parametreler (virgülle ayrılmış)</strong>, <strong>Değer (ETH)</strong> ve{" "}
          <strong>Gecikme (gün)</strong> ile <strong>Gecikme (saat)</strong> alanlarındaki
          gecikmeyi doldurun ve <strong>Timelock verisi oluştur</strong>&apos;a basın. Araç
          şunları gösterir:
        </P>
        <List>
          <Item>
            <strong>Fonksiyon calldata</strong>: seçici artı ABI ile kodlanmış parametreler, yani
            timelock&apos;un hedefe yapacağı çağrı.
          </Item>
          <Item>
            Kuyruğa alma (veya schedule) ve yürütme fonksiyonlarının argümanları JSON olarak ve
            aynı çağrıların ABI ile kodlanmış hâlleri <strong>queueTransaction calldata</strong> ve{" "}
            <strong>executeTransaction calldata</strong> (veya <strong>schedule calldata</strong>{" "}
            ve <strong>execute calldata</strong>) olarak. Bunları timelock adresine, örneğin bir
            Safe&apos;ten veya bir governor önerisinden gönderin.
          </Item>
          <Item>
            En erken yürütme zamanı, Unix zaman damgası olarak ve tarayıcınızın yerel ayarı ile
            saat diliminde.
          </Item>
        </List>
        <P>
          Her şey tarayıcınızda viem ile hesaplanır ve araç hiçbir ağ isteği yapmaz. Cüzdan
          bağlamaz ve zincire hiçbir şey göndermez. Geçersiz girdi, çıktı yerine sonuçların
          üstünde bir mesaj gösterir.
        </P>
      </Section>

      <Section title="Parametre sözdizimi">
        <P>
          İmza parametre adları ve baştaki bir <C>function</C> anahtar kelimesi içerebilir;{" "}
          <C>function transfer(address to, uint256 amount)</C>, seçici hesaplanmadan önce{" "}
          <C>transfer(address,uint256)</C> biçimine normalleştirilir. Parametreler imza sırasına
          göre virgülle ayrılır:
        </P>
        <Table
          head={["Tür", "Yazılışı", "Örnek"]}
          rows={[
            [<C key="t">address</C>, "0x artı 40 hex karakter; karışık harfliyse geçerli bir checksum olmalıdır", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Ondalık veya 0x hex, üs ya da ayırıcı olmadan; bigint olarak birebir korunur", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> veya <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x hex, çift uzunlukta; bytesN tam olarak N bayt olmalıdır", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Düz metin; virgül içeriyorsa çift tırnak içinde", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Köşeli parantezler", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Parantezler", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Değer (ETH)</strong>, <C>0.5</C> gibi düz bir ondalık sayıdır ve wei&apos;ye
          çevrilir (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, negatif sayılar ve 18&apos;den
          fazla ondalık basamak reddedilir. Gecikme alanları tam gün ve saat alır.
        </P>
      </Section>

      <Section title="Compound tarzı bir Timelock nasıl çalışır?">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (birçok Governor Alpha ve Governor Bravo fork&apos;unda da kullanılır) yalnızca{" "}
          <C>admin</C>&apos;inin, genellikle bir governor kontratının, bir çağrıyı kuyruğa
          almasına ve daha sonra çalıştırmasına izin verir:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Kural", "Compound Timelock'taki değeri"]}
          rows={[
            ["Kuyruğa alma: eta en az şu olmalıdır", <C key="v">block.timestamp + delay</C>],
            ["Yürütme: şundan önce olamaz", <C key="v">eta</C>],
            ["Yürütme: şundan sonra olamaz", <><C>eta + GRACE_PERIOD</C> (14 gün), aksi hâlde çağrı bayatlar</>],
            ["İzin verilen gecikme", "MINIMUM_DELAY 2 gün ile MAXIMUM_DELAY 30 gün arası"],
          ]}
        />
        <P>
          Yürütme, kuyruğa alınan beş argümanın birebir aynısını kullanmalıdır, çünkü timelock
          bunları <C>txHash</C> ile arar. Kuyruğa alma ve yürütme JSON&apos;larının aynı olmasının
          nedeni budur. Timelock <C>value</C> wei&apos;yi ilettiği için yürütme çağrısının da bu
          değeri taşıması gerekir.
        </P>
        <SubSection title="İmza ve data">
          <P>
            Boş olmayan bir imzayla timelock çağrıyı{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C> olarak oluşturur.
            Bu yüzden <C>data</C> yalnızca ABI ile kodlanmış argümanları içermelidir;{" "}
            <C>data</C> içindeki bir seçici iki kez görünür. Araç <C>data</C>&apos;yı{" "}
            <strong>data argümanı (kodlanmış parametreler)</strong> ile, <C>signature</C>&apos;ı
            ise kanonik imzayla doldurur.
          </P>
        </SubSection>
        <SubSection title="ETA güvenlik payı">
          <P>
            ETA, şu anki zaman artı gecikme artı <strong>ETA güvenlik payı (dakika)</strong>{" "}
            değeridir; varsayılan olarak 10 dakika. Pay olmadan kuyruğa alma işlemi, ETA
            hesaplandıktan birkaç saniye sonra madenlenir ve{" "}
            <C>Estimated execution block must satisfy delay.</C> ile revert eder. Kuyruğa alma
            işlemi önce multisig imzaları veya bir yönetişim oylaması gerektiriyorsa payı artırın;
            tam olarak şimdi artı gecikmeyi elde etmek için <C>0</C> yapın.
          </P>
        </SubSection>
      </Section>

      <Section title="Uygulamalı örnek: bir token transferini kuyruğa alın">
        <P>
          Timelock türü <strong>Compound Timelock</strong>, hedef mainnet USDC (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), imza{" "}
          <C>transfer(address,uint256)</C>, parametreler{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (herkese açık bir test
          adresine 1 USDC), değer <C>0</C>, 2 günlük gecikme ve varsayılan 10 dakikalık pay. Unix
          zamanı <C>1767225600</C>&apos;da oluşturulduğunda ETA <C>1767399000</C> olur (172800
          saniye artı 600) ve araç şunu verir:
        </P>
        <Pre label="Fonksiyon calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="İşlem kuyruğa alma verisi">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C>, <C>0xa9059cbb</C> seçicisi olmadan fonksiyon calldata&apos;sıdır. Araç
          ayrıca timelock&apos;a yapılan çağrıyı da kodlar; bu çağrı <C>queueTransaction</C>{" "}
          seçicisi <C>0x3a66f901</C> ile başlar:
        </P>
        <Pre label="queueTransaction calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin&apos;in TimelockController&apos;ı</Ext>{" "}
          farklı çalışır: <C>schedule(target, value, data, predecessor, salt, delay)</C>, tam
          calldata&apos;yı (seçici dahil) ve saniye cinsinden göreli bir <C>delay</C> alır;
          kontrat hazır olma zamanını schedule işleminin bloğundan hesaplar, bu yüzden güvenlik
          payına gerek yoktur. <C>execute(target, value, payload, predecessor, salt)</C> aynı
          değerleri tekrarlar. <strong>Predecessor (bytes32)</strong> ve{" "}
          <strong>Salt (bytes32)</strong> varsayılan olarak sıfırdır. Ek süre yoktur: hazır bir
          işlem, çalıştırılana veya iptal edilene kadar çalıştırılabilir kalır.
        </P>
        <P>
          Aynı transfer <strong>OpenZeppelin TimelockController</strong> türüyle{" "}
          <C>1767398400</C> değerinde bir <strong>Hazır olma zaman damgası (Unix)</strong> ve şunu
          verir:
        </P>
        <Pre label="schedule işlem verisi">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>schedule calldata</strong> <C>0x01d5062a</C> ile,{" "}
          <strong>execute calldata</strong> ise <C>0x134008d3</C> ile başlar.
        </P>
      </Section>

      <Section title="Doğrulama mesajları">
        <Table
          head={["Mesaj", "Neden"]}
          rows={[
            ["Geçersiz hedef adres", "Hedef geçerli bir adres değil (veya checksum'ı yanlış)."],
            [<C key="m">İmza 2 parametre alıyor, ancak 1 parametre girildi</C>, "Parametre sayısı imzayla eşleşmiyor."],
            [<C key="m">2. parametre (uint256) geçersiz: 1e6</C>, "Bir değer türüne uymuyor; tam sayıları açık hâliyle yazın."],
            [<C key="m">Değer (ETH), en fazla 18 ondalık basamaklı, negatif olmayan bir ondalık sayı olmalıdır, örn. 0.5</C>, <>Örneğin <C>1,5</C> veya <C>1e3</C>.</>],
            ["Gecikme gün ve saatleri negatif olmayan tam sayılar olmalıdır", <>Örneğin <C>1.5</C> gün; fazladan 12&apos;yi saat alanına yazın.</>],
            ["Gecikme 0'dan büyük olmalıdır", "İki gecikme alanı da boş veya sıfır."],
          ]}
        />
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Yanlış timelock türü.</strong> Compound&apos;un <C>data</C>&apos;sında seçici
            yoktur ve <C>eta</C>&apos;sı mutlaktır; TimelockController&apos;ın <C>data</C>&apos;sı
            tam calldata&apos;dır ve <C>delay</C>&apos;i görelidir. Bunları karıştırmak çağrının
            başarısız olmasına veya başka bir şey yapmasına yol açar.
          </Item>
          <Item>
            <strong>Kontratın minimumunun altında bir gecikme.</strong> Önce <C>delay()</C>{" "}
            (Compound) veya <C>getMinDelay()</C> (TimelockController) değerini okuyun; daha kısa
            bir gecikme revert eder.
          </Item>
          <Item>
            <strong>Çok küçük bir pay.</strong> Kuyruğa alma işlemi bir saat boyunca multisig
            imzalarını bekleyecekse 10 dakikalık bir pay yetmez. ETA,{" "}
            <strong>Timelock verisi oluştur</strong>&apos;a bastığınız anda sabitlenir.
          </Item>
          <Item>
            <strong>Yerel saati UTC olarak okumak.</strong> İnsan tarafından okunabilir zaman
            tarayıcınızın saat dilimini kullanır; zincire giden değer Unix zaman damgasıdır.{" "}
            <ToolLink id="epoch-converter" locale="tr">
              Epoch dönüştürücü
            </ToolLink>{" "}
            onu UTC olarak gösterir.
          </Item>
          <Item>
            <strong>Çok geç yürütmek (Compound).</strong> <C>eta</C> artı 14 günlük ek süreden
            sonra çağrı artık çalıştırılamaz ve yeniden kuyruğa alınması gerekir.
          </Item>
        </List>
        <P>
          Calldata&apos;yı kontrol etmek için onu{" "}
          <ToolLink id="abi-encoder" locale="tr">
            ABI kodlayıcı
          </ToolLink>{" "}
          ile çözün veya bir seçiciyi{" "}
          <ToolLink id="function-selector" locale="tr">
            fonksiyon seçici hesaplayıcı
          </ToolLink>{" "}
          ile arayın. Timelock&apos;un admin&apos;i veya proposer&apos;ı bir Safe multisig ise{" "}
          <ToolLink id="safe-batch-builder" locale="tr">
            Safe toplu işlem oluşturucu
          </ToolLink>{" "}
          kuyruk calldata&apos;sını bir Transaction Builder dosyasına dönüştürür. Daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 geliştirici araçları
          </PageLink>{" "}
          içinde.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir timelock ETA'sı nasıl hesaplanır?",
      answer:
        "Compound tarzı bir Timelock için ETA bir Unix zaman damgasıdır: şu anki zaman artı timelock'un gecikmesi artı bir güvenlik payı (bu araçta varsayılan olarak 10 dakika). Kontrat, eta'sı block.timestamp artı gecikmeden önce olan bir kuyruğa alma çağrısını reddeder ve çağrı eta'dan eta artı 14 günlük ek süreye kadar çalıştırılabilir. OpenZeppelin'in TimelockController'ı ise göreli bir gecikme alır, bu yüzden ETA argümanı yoktur.",
    },
    {
      question: "queueTransaction'ın data alanına ne girer?",
      answer:
        "Bir imza ayarlanmışsa yalnızca ABI ile kodlanmış argümanlar: Timelock bytes4(keccak256(signature)) değerini kendisi başa ekler, bu yüzden data içindeki bir seçici iki kez görünür. Araç bunu data argümanı (kodlanmış parametreler) olarak gösterir ve kuyruğa alma ile yürütme calldata'sında kullanır.",
    },
    {
      question: "queueTransaction neden 'Estimated execution block must satisfy delay' ile revert ediyor?",
      answer:
        "eta, mevcut blok zaman damgası artı timelock'un gecikmesinden küçüktür; bunun nedeni genellikle kuyruğa alma işleminin planlanandan daha geç madenlenmesidir. Daha büyük bir ETA güvenlik payıyla yeniden oluşturun.",
    },
    {
      question: "Bu araç OpenZeppelin TimelockController ile çalışır mı?",
      answer:
        "Evet. OpenZeppelin TimelockController'ı seçin: data tam calldata olur, gecikme saniye cinsinden iletilir, predecessor ve salt varsayılan olarak sıfırdır ve araç schedule ile execute çağrılarını kodlar.",
    },
  ],
};
