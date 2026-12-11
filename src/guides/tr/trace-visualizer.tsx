import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "İşlem izi (trace) görselleştirici",
  features: [
    "callTracer JSON'unu yapıştırın ya da bir trace'i işlem hash'iyle getirin",
    "CALL, DELEGATECALL, STATICCALL, CREATE ve CREATE2 çerçeveleriyle daraltılabilir çağrı ağacı",
    "Her çerçeve için function selector, kullanılan gas ve gas limiti, değer ve hata",
    "Başarısız çerçeveler BAŞARISIZ olarak işaretlenir",
    "ETH cinsinden değer, toplam çağrı sayısı, maksimum çağrı derinliği ve işlemin yürütme gas'ı",
    "Adresleri, girdi ve çıktı verilerini kopyalayın",
  ],
  body: (
    <>
      <Section title="Bir çağrı izini görselleştirin">
        <P>
          <strong>Girdi yöntemi</strong> altında, elinizdeki bir trace&apos;i yapıştırmak için{" "}
          <strong>Trace JSON</strong>, bir trace getirmek için <strong>İşlem hash&apos;i</strong>{" "}
          seçeneğini seçin. JSON modunda bir <C>callTracer</C> trace&apos;inin sonucunu yapıştırın
          ve <strong>Ayrıştır ve görselleştir</strong> düğmesine basın. Hash modunda hash&apos;i ve
          node&apos;u <C>debug_traceTransaction</C> çağrısına yanıt veren bir RPC URL&apos;sini girin,
          ardından <strong>Getir ve görselleştir</strong> düğmesine basın. Araç şu isteği gönderir:
        </P>
        <Pre label="JSON-RPC isteği">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Sonuç, her çağrı çerçevesi için bir kutu içeren ve başlangıçta tamamen genişletilmiş bir
          ağaçtır. Alt öğeleri olan bir çerçeveye tıklayarak onu daraltın ya da genişletin; ağacın
          üstündeki <strong>Yenile</strong>, iki girdi modunda da her çerçeveyi yeniden genişletir.
          Her kutu çağrı türünü, girdinin ilk dört baytını function selector olarak, kopyalama
          düğmeleriyle kısaltılmış <strong>Kimden:</strong> ve <strong>Kime:</strong> adreslerini,
          ondalık olarak kullanılan gas / gas limiti biçiminde <strong>Gas:</strong> satırını, sıfır
          değilse ETH cinsinden değeri (ham hex wei değerini görmek için üzerine gelin) ve girdi ile
          çıktı verilerini gösterir. <C>error</C> alanı olan bir çerçeve kırmızıya döner, bir{" "}
          <strong>BAŞARISIZ</strong> rozeti alır ve hata metnini gösterir.
        </P>
      </Section>

      <Section title="callTracer biçimi">
        <P>
          Geth&apos;in yerleşik{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          aracı her çağrı çerçevesi için bir nesne döndürür; iç içe çerçeveler <C>calls</C>{" "}
          içindedir. Sayılar hex metinleridir. <C>callTracer</C> uygulayan diğer istemciler ve
          sağlayıcılar da aynı yapıyı döndürür. Üç iç içe çerçeveli kısaltılmış bir örnek:
        </P>
        <Pre label="callTracer çıktısı (kısaltılmış)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Ağaçtaki çağrı türleri"
          head={["Tür", "Anlamı"]}
          rows={[
            [<C key="t">CALL</C>, "Normal bir çağrı; hedefin kodunu hedefin storage'ında çalıştırır ve ETH gönderebilir"],
            [<C key="t">STATICCALL</C>, "Salt okunur bir çağrı; içindeki her durum değişikliği revert edilir"],
            [<C key="t">DELEGATECALL</C>, "Hedefin kodunu, çağıranın msg.sender ve msg.value değerleriyle çağıranın storage'ında çalıştırır"],
            [<C key="t">CREATE / CREATE2</C>, "Kontrat dağıtımı; to adresi yeni kontrattır"],
          ]}
        />
        <P>
          Bu örnekte kök kutuda <C>0xa9059cbb</C>, <C>Gaz: 50000 / 200000</C> ve{" "}
          <C>Değer: 1 ETH</C> yazar. Hex wei miktarı <C>0xde0b6b3a7640000</C> yuvarlama olmadan
          birebir dönüştürülür; böylece çok büyük ya da çok küçük miktarlar bile her basamağını
          korur. Diğer birimler için{" "}
          <ToolLink id="eth-unit-converter" locale="tr">ETH birim dönüştürücüyü</ToolLink>{" "}
          kullanın. Bir selector&apos;ün adını bulmak için onu{" "}
          <ToolLink id="method-id-finder" locale="tr">method ID bulucuda</ToolLink> arayın;
          argümanları okumak için ilk dört bayttan sonraki girdiyi{" "}
          <ToolLink id="abi-encoder" locale="tr">ABI çözücü</ToolLink> ile çözün.
        </P>
      </Section>

      <Section title="İstatistikleri doğru okuyun">
        <P>
          Ağacın üstünde üç sayı bulunur. Örnek trace için bunlar şöyledir:
        </P>
        <Table
          caption="Örnek trace için istatistikler"
          head={["İstatistik", "Değer", "Nasıl hesaplanır"]}
          rows={[
            ["Toplam çağrı", "4", "Kök dahil her çerçeve"],
            ["Maksimum derinlik", "2", "En derindeki çerçevenin iç içe geçme düzeyi; kökün derinliği 0'dır"],
            ["Toplam gas", "50.000", "Kök çerçevenin gasUsed değeri"],
          ]}
        />
        <P>
          Toplam gas, kök çerçevenin <C>gasUsed</C> değeridir, yani işlemin tamamının kullandığı
          gas. Bir çerçevenin <C>gasUsed</C> değeri, yaptığı çağrıların gas&apos;ını zaten içerir; bu
          yüzden araç iç içe çerçeveleri yeniden eklemez: burada onları toplamak 50000 + 2600 +
          10000 + 5000 sonucunu verir ve iç içe gas&apos;ı iki kez sayardı. Geth&apos;te kök değer,
          receipt&apos;in <C>gasUsed</C> değeridir. İç içe tek bir çağrının maliyetini görmek için
          kutusundaki <strong>Gas:</strong> satırını okuyun.
        </P>
      </Section>

      <Section title="Sık karşılaşılan sorunlar">
        <List>
          <Item>
            <strong>Metot mevcut değil.</strong> Birçok herkese açık RPC uç noktası{" "}
            <C>debug</C> ad alanını devre dışı bırakır. Node&apos;un mesajı <C>RPC hatası:</C>{" "}
            ifadesinden sonra görünür. Tracing sunan bir sağlayıcı ya da yerel bir node veya Anvil
            fork&apos;u kullanın. Eski işlemleri trace etmek bir archive node ya da bunları yeniden
            yürütebilen bir node gerektirir.
          </Item>
          <Item>
            <strong>Getirme bir ağ hatasıyla başarısız oluyor.</strong> İstek tarayıcınızdan çıkar,
            bu yüzden RPC&apos;nin cross-origin isteklere izin vermesi gerekir. Yerel node&apos;larda
            genellikle CORS&apos;un etkinleştirilmesi gerekir.
          </Item>
          <Item>
            <strong>Yanlış tracer.</strong> Yalnızca <C>callTracer</C> çıktısı yapıştırın.
            Varsayılan struct logger (opcode opcode) ve <C>prestateTracer</C> farklı yapılara
            sahiptir ve boş ya da bozuk bir ağaç verir.
          </Item>
          <Item>
            <strong>Geçersiz JSON.</strong> Tarayıcının ayrıştırıcı mesajı <C>Hata:</C>{" "}
            ifadesinden sonra gösterilir. JSON-RPC yanıtının tamamını değil, <C>result</C>{" "}
            nesnesini yapıştırın.
          </Item>
          <Item>
            <strong>Çözülmüş revert nedeni yok.</strong> Başarısız bir çerçeve, tracer&apos;ın{" "}
            <C>error</C> metnini gösterir, örneğin <C>execution reverted</C>. Mesajı ya da özel
            hatayı okumak için çerçevenin <strong>Çıktı:</strong> değerini{" "}
            <ToolLink id="revert-reason-decoder" locale="tr">revert nedeni çözücüye</ToolLink>{" "}
            kopyalayın.
          </Item>
        </List>
      </Section>

      <Section title="Gizlilik">
        <P>
          Trace JSON modunda her şey tarayıcınızda çalışır ve hiçbir şey gönderilmez. İşlem
          hash&apos;i modunda tarayıcınız <C>debug_traceTransaction</C> isteğini hash ile birlikte
          doğrudan girdiğiniz RPC URL&apos;sine gönderir; böylece o sağlayıcı hangi işlemi trace
          ettiğinizi görür. Buidl Now! sunucuları bu sürece dahil olmaz. Bir trace&apos;te
          bulduğunuz bir <C>DELEGATECALL</C> için{" "}
          <ToolLink id="delegatecall-analyzer" locale="tr">delegatecall analizcisi</ToolLink>{" "}
          storage düzenlerini kontrol etmenize yardımcı olur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir işlem trace'ini nasıl alırım?",
      answer:
        "debug ad alanını sunan bir node üzerinde debug_traceTransaction metodunu işlem hash'i ve {\"tracer\":\"callTracer\"} ile çağırın, örneğin cast rpc ya da curl ile. Sonuç nesnesini araca yapıştırın ya da isteği İşlem hash'i modunda aracın yapmasına izin verin.",
    },
    {
      question: "RPC'm neden debug_traceTransaction'ın kullanılamadığını söylüyor?",
      answer:
        "Tracing maliyetli bir işlemdir, bu yüzden birçok herkese açık uç nokta debug ad alanını kapatır. Tracing içeren bir sağlayıcı planı kullanın, debug etkin kendi node'unuzu çalıştırın ya da yerel bir fork üzerinde trace edin. Eski işlemler ayrıca bir archive node ya da geçmiş blokları yeniden yürütebilen bir node gerektirir.",
    },
    {
      question: "Toplam gas, işlemimin kullandığı gas mı?",
      answer:
        "Evet. Toplam gas, kök çerçevenin gasUsed değeridir ve iç içe her çağrının gas'ını zaten içerir; bu yüzden iç içe gas iki kez sayılmaz. Geth'te receipt'in gasUsed değerine eşittir. Her kutunun Gaz satırı, o çağrının ve alt çağrılarının ne kadar kullandığını gösterir.",
    },
    {
      question: "Kırmızı bir BAŞARISIZ çerçeve ne anlama gelir?",
      answer:
        "callTracer o çerçeveyi execution reverted ya da out of gas gibi bir hatayla işaretlemiştir. Başarısız bir iç çağrı her zaman işlemin başarısız olmasına yol açmaz: çağıran onu yakalayıp devam edebilir. Kök çerçevenin de BAŞARISIZ olarak işaretlenip işaretlenmediğini kontrol edin.",
    },
  ],
};
