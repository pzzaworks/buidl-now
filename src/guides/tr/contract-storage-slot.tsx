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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Solidity Depolama slotu Hesaplayıcı",
  features: [
    "Bir mapping değerinin depolama slotu: keccak256(h(k) . p)",
    "Mapping anahtarları: address, uintN, intN, bytes1 ile bytes32 arası, bool, string ve bytes",
    "Her anahtardan sonraki slotu gösteren, istenen sayıda anahtarlı iç içe mapping'ler",
    "Dinamik dizi elemanları, 32 bayt veya daha küçük elemanlar için paketlemeyle birlikte",
    "Birden fazla slot kaplayan dizi elemanları (64 veya 96 bayt)",
    "Ondalık sayı ya da önceki bir 0x sonucu olarak taban slot",
  ],
  body: (
    <>
      <Section title="Bir mapping depolama slotunu hesaplayın">
        <P>
          <strong>Mapping</strong> modunda mapping&apos;in kendi slot numarasını girin, anahtar
          türünü seçip anahtarı yazın, ardından <strong>Hesapla</strong> düğmesine basın. Sonuç,
          değeri tutan 32 baytlık slottur. İç içe mapping&apos;ler için her ek seviyede bir kez{" "}
          <strong>İç içe anahtar ekle</strong> düğmesine basın; araç her anahtardan sonraki slotu
          ve en sonda nihai slotu gösterir. <strong>Dinamik dizi</strong> modunda dizinin slotunu,
          eleman indeksini ve bayt cinsinden eleman boyutunu girerek elemanın slotunu ve o slot
          içindeki bayt ofsetini elde edin.
        </P>
        <P>
          Hesaplama, hiçbir ağ çağrısı yapılmadan tarayıcınızda çalışır; araç girdinizi
          göndermez veya saklamaz. Zinciri de okumaz: slottaki değeri görmek için aşağıda
          gösterildiği gibi <C>eth_getStorageAt</C> kullanın.
        </P>
      </Section>

      <Section title="Solidity depolamayı nasıl yerleştirir">
        <P>
          Kontrat depolaması, 32 baytlık slot numaralarından 32 baytlık word&apos;lere giden bir
          eşlemedir. Durum değişkenleri, 0&apos;dan başlayarak bildirim sırasına göre slot alır
          (önce kalıtılan kontratlar).{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity depolama düzeni belgelerindeki
          </Ext>{" "}
          kurallar:
        </P>
        <List>
          <Item>Bir slottaki ilk öğe düşük sıralı hizalanarak (sağ uçta) saklanır.</Item>
          <Item>Değer türleri yalnızca ihtiyaç duydukları kadar bayt kullanır.</Item>
          <Item>Bir değer slotta kalan alana sığmıyorsa bir sonraki slota geçer.</Item>
          <Item>
            Struct&apos;lar ve dizi verileri her zaman yeni bir slotta başlar; onlardan sonra gelen
            öğe de öyle.
          </Item>
          <Item>
            Mapping&apos;ler ve dinamik diziler bulundukları konumda bir slot kaplar, ancak
            içerikleri bu slottan hesaplanan hash&apos;lenmiş slotlarda yer alır.
          </Item>
        </List>
        <SubSection title="Bir değişkenin taban slotunu bulmak">
          <P>
            Kaçınabiliyorsanız elle saymayın. Foundry ile{" "}
            <C>forge inspect MyContract storageLayout</C> her değişkeni slotu, bayt ofseti ve
            türüyle birlikte yazdırır. solc ile standart JSON&apos;daki{" "}
            <C>outputSelection</C> içinde <C>storageLayout</C> isteyin. İkisi de aynı derleyici
            çıktısını okur; bu çıktı kalıtılan değişkenleri de kapsar.
          </P>
        </SubSection>
        <SubSection title="Küçük değerlerin paketlenmesi">
          <P>
            WETH9 sırasıyla <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, ardından{" "}
            <C>mapping balanceOf</C> ve <C>mapping allowance</C> bildirir. Her string tam bir slot
            kaplar; bu yüzden <C>decimals</C> 2 numaralı slotta tek başınadır (word{" "}
            <C>0x12</C>, yani 18 ile biter) ve <C>balanceOf</C> 3 numaralı slottur. Yan yana
            bildirilen iki <C>uint128</C> değişkeni tek bir slotu paylaşır; ilki alttaki 16 baytta
            yer alır.
          </P>
        </SubSection>
      </Section>

      <Section title="Mapping slot formülü">
        <P>
          <C>p</C> slotundaki bir mapping için belgeler, <C>k</C> anahtarının değerini şu konumda
          verir:
        </P>
        <Pre label="Solidity belgeleri">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Burada <C>.</C> birleştirmedir ve <C>p</C> 32 bayt olarak yazılır. Değer türleri için{" "}
          <C>h</C>, anahtarı bellekte saklandığı şekilde 32 bayta doldurur: adresler ve işaretsiz
          tamsayılar soldan sıfırla doldurulur, negatif tamsayılar işaret genişletmesiyle
          uzatılır, <C>bytesN</C> sağdan doldurulur, <C>bool</C> ise 0 veya 1 olur. Solidity&apos;de
          bu <C>keccak256(abi.encode(key, slot))</C> ifadesidir. Değer türündeki anahtarlar için{" "}
          <C>abi.encodePacked</C> kullanmayın: doldurma yapmadığı için farklı baytları
          hash&apos;ler.
        </P>
        <SubSection title="Address ve uint anahtarları">
          <P>
            0 numaralı slottaki <C>mapping(address =&gt; uint256) balances</C> ve{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> anahtarı için slot{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C> olur. Aynı
            anahtar WETH9&apos;un <C>balanceOf</C> mapping&apos;inde (slot 3){" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C> konumundadır.
            Bir <C>uint</C> anahtarı ondalık veya hex olarak yazılabilir; <C>0x01</C> ve <C>1</C>{" "}
            aynı slotu verir.
          </P>
        </SubSection>
        <SubSection title="string ve bytes anahtarları (doldurmasız)">
          <P>
            <C>string</C> ve <C>bytes</C> anahtarlarında <C>h(k)</C>, doldurma ve uzunluk
            olmadan ham veridir; dolayısıyla hash girdisi, anahtar baytları ve ardından gelen 32
            baytlık slottur. 1 numaralı slottaki <C>mapping(string =&gt; uint256)</C> için{" "}
            <C>alice</C> anahtarı{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>{" "}
            konumundadır. <C>string</C> anahtar türünü seçip metni olduğu gibi yazın; 0x hex veri
            için <C>bytes</C> seçin.
          </P>
        </SubSection>
      </Section>

      <Section title="İç içe mapping'ler">
        <P>
          İç içe bir mapping, formülü en dıştaki anahtardan başlayarak her anahtar için bir kez
          uygular: ilk anahtar için bulunan slot, ikinci anahtar için <C>p</C> olur.
          Belgelerdeki örnek 0 numaralı slotta <C>uint x</C> ve 1 numaralı slotta{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> bildirir; burada{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C> şeklindedir. Slotu 1, ilk
          anahtarı <C>uint</C> 4 yapın, 9 değerinde iç içe bir <C>uint</C> anahtarı ekleyin; araç
          şunu gösterir:
        </P>
        <Table
          head={["Adım", "Slot"]}
          rows={[
            [<>1. anahtardan sonra: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>2. anahtardan sonra: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          Araç struct&apos;ın ilk slotunu döndürür. Struct üyeleri oradan itibaren paketleme
          kurallarına uyar: <C>a</C> ve <C>b</C> ilk slotu paylaşır, bu yüzden <C>c</C> bir slot
          sonradır. Üyenin slot ofsetini kendiniz ekleyin. Bir{" "}
          <C>mapping(address =&gt; mapping(address =&gt; uint256)) allowance</C> da iki address
          anahtarıyla aynı şekilde çalışır: önce owner, sonra spender.
        </P>
      </Section>

      <Section title="Dinamik diziler, bytes ve string'ler">
        <P>
          <C>p</C> slotundaki dinamik bir dizi uzunluğunu <C>p</C> içinde saklar. Verisi{" "}
          <C>keccak256(p)</C> konumunda başlar ve statik bir dizi gibi yerleşir: elemanlar art
          arda dizilir, 16 bayt veya daha küçük elemanlar slotları paylaşır. 2 numaralı slottaki{" "}
          <C>uint256[]</C> için veri{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> konumunda
          başlar ve 5. eleman <C>...5ad3</C> konumundadır (başlangıç + 5).
        </P>
        <Table
          head={["Eleman boyutu", "Slot başına", "Örnek: 2 numaralı slottaki dizide 40. indeks"]}
          rows={[
            ["32 bayt (uint256, bytes32)", "1", "başlangıç + 40, ofset 0"],
            ["20 bayt (address)", "1", "başlangıç + 40, ofset 0"],
            ["16 bayt (uint128)", "2", "başlangıç + 20, ofset 0"],
            ["1 bayt (uint8, bool)", "32", "başlangıç + 1, ofset 8"],
            ["64 bayt (2 slotluk struct)", "2 slotta 1 eleman", "başlangıç + 80, ofset 0"],
          ]}
        />
        <P>
          Ofset, slotun sağ (düşük sıralı) ucundan bayt cinsinden sayılır; yani ofset 8&apos;deki
          bir <C>uint8</C> sağdan dokuzuncu bayttır. Eleman boyutunu araçta seçin; iki veya üç
          slotu tamamen dolduran struct&apos;lar için 64 veya 96 kullanın.
        </P>
        <P>
          <C>bytes</C> ve <C>string</C> durum değişkenleri burada açıklanır ama araç tarafından
          hesaplanmaz. 31 bayta kadar veri, değişkenin kendi slotunda sola hizalı durur ve en
          düşük bayt <C>length * 2</C> değerini tutar. WETH9&apos;un 0 numaralı slotu{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C> değerini
          tutar: <C>Wrapped Ether</C> metni ve <C>0x1a</C> (13 * 2). 32 bayttan itibaren slot{" "}
          <C>length * 2 + 1</C> değerini tutar ve veri <C>keccak256(p)</C> konumunda başlar;
          böylece en düşük bit kısa ve uzun değerleri birbirinden ayırır.
        </P>
      </Section>

      <Section title="Değeri eth_getStorageAt ile okuyun">
        <P>
          Slotu elde ettikten sonra herhangi bir node ham 32 baytlık word&apos;ü döndürür. viem ile
          (aracın ürettiği kod parçası):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry aynı adımları komut satırında sunar: <C>cast index</C> bir mapping slotunu
          hesaplar, <C>cast storage</C> ise onu okur. Testlerde{" "}
          <C>vm.store(target, slot, value)</C> bir slota doğrudan yazar, örneğin bir hesaba token
          bakiyesi vermek için;{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="tr">
            vm.store cheatcode&apos;ları üretebilirsiniz
          </ToolLink>
          .
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Bir hash adımını elle doğrulamak için anahtar baytlarını ve ardından gelen 32 baytlık
          slotu <ToolLink id="keccak-hash" locale="tr">Keccak-256 hash</ToolLink> aracında
          hash&apos;leyin.
        </P>
      </Section>

      <Section title="Yükseltilebilir kontratlar: sabit ve namespace'li slotlar">
        <P>
          Bir proxy ile implementasyonu tek bir depolama alanını paylaşır; bu yüzden proxy&apos;ler
          kendi verilerini 0 numaralı slottan uzaktaki hash&apos;lenmiş slotlarda tutar.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>, implementasyon
          adresini{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C> konumuna koyar;
          bu değer <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C> ifadesidir.
          Dağıtılmış bir proxy&apos;nin{" "}
          <ToolLink id="proxy-implementation-checker" locale="tr">
            EIP-1967 proxy slotlarını okuyabilir
          </ToolLink>{" "}
          ve bir yükseltmeden önce{" "}
          <ToolLink id="delegatecall-analyzer" locale="tr">
            depolama düzeni uyumluluğunu kontrol edebilirsiniz
          </ToolLink>
          .
        </P>
        <P>
          Daha yeni kalıplar değişken gruplarının tamamını 0 numaralı slottan uzağa taşır:
          ERC-7201 namespace&apos;li depolama (<C>cast index-erc7201 &lt;id&gt;</C> taban slotunu
          hesaplar) ve Solidity&apos;nin, <C>contract C is A, B layout at 42</C> örneğindeki gibi
          bir kontratın durum değişkenlerinin slotlarını kaydıran <C>layout at</C> belirteci. Bu
          araç ERC-7201 slotlarını hesaplamaz; bir taban slotunuz olduğunda onu buraya hex olarak
          girip mapping ve dizi slotlarını ondan hesaplayabilirsiniz. Daha fazla araç için{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçlarına</PageLink>{" "}
          göz atın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity'de bir mapping'in depolama slotunu nasıl hesaplarım?",
      answer:
        "Mapping'in kendi slotu p'yi ve k anahtarını alın, anahtarı 32 bayta doldurun (string veya bytes anahtarı değilse) ve hash'leyin: keccak256(abi.encode(k, p)). 0 numaralı slottaki mapping(address => uint256) ve 0xd8dA...6045 anahtarı için sonuç 0xfca351f4...4a33 olur. Yukarıdaki hesaplayıcı bunu her anahtar türü için yapar.",
    },
    {
      question: "İç içe mapping'ler nasıl saklanır?",
      answer:
        "Her seviye, mapping formülünü bir üst seviyenin slotuna en dıştaki anahtardan başlayarak uygular: data[a][b], keccak256(b . keccak256(a . p)) konumundadır. Araçta her seviye için bir iç içe anahtar ekleyin; araç her anahtardan sonraki slotu gösterir.",
    },
    {
      question: "Dinamik dizi elemanları nerede saklanır?",
      answer:
        "Dizinin p slotu uzunluğunu tutar ve elemanlar keccak256(p) konumunda başlar. Bir uint256[] dizisinin i. elemanı keccak256(p) + i konumundadır; daha küçük elemanlar slotları paylaşır, bu yüzden 32 uint8 değeri tek bir slota sığar. Dinamik dizi modu slotu ve bayt ofsetini döndürür.",
    },
    {
      question: "Bir durum değişkeninin hangi slotu kullandığını nasıl bulurum?",
      answer:
        "Derleyiciye sorun: forge inspect MyContract storageLayout ya da solc standart JSON'unun storageLayout çıktısı her değişkeni slotu ve ofsetiyle listeler. Elle saymak basit kontratlarda işe yarar, ancak kalıtım ve paketleme söz konusu olduğunda hata yapmak kolaydır.",
    },
    {
      question: "Bir mapping değerini eth_getStorageAt ile nasıl okurum?",
      answer:
        "Slotu hesaplayın, ardından eth_getStorageAt'i kontrat adresi, slot ve bir blok etiketiyle çağırın ya da viem'in getStorageAt'ini veya cast storage'ı kullanın. Sonuç ham 32 baytlık word'dür; bu yüzden paketlenmiş değerlerin ofset ve boyuta göre kesilip çıkarılması gerekir.",
    },
    {
      question: "Hesapladığım depolama slotu neden yanlış?",
      answer:
        "Olağan nedenler yanlış bir taban slot (kalıtım veya paketleme), değer türündeki bir anahtar için abi.encode yerine abi.encodePacked kullanılması, yanlış anahtar türü ya da proxy yerine proxy'nin implementasyonunun okunmasıdır. Değer bir struct içindeyse struct üyesinin ofsetini eklediğinizi de kontrol edin.",
    },
  ],
};
