import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in Turkish
// (toolUI.revert-reason-decoder.panicDescriptions in tr.json).
const panicMeanings: Record<number, string> = {
  0x00: "Derleyicinin eklediği genel panic",
  0x01: "assert yanlış bir koşulla çağrıldı",
  0x11: "unchecked bloğu dışında aritmetik taşma veya alttan taşma",
  0x12: "Sıfıra bölme veya sıfıra göre mod alma",
  0x21: "Çok büyük veya negatif bir değerin enum türüne dönüştürülmesi",
  0x22: "Yanlış kodlanmış bir depolama bayt dizisine erişim",
  0x31: "Boş bir dizide .pop()",
  0x32: "Dizi, bytesN veya dizi dilimi indeksi sınır dışında ya da negatif",
  0x41: "Çok fazla bellek ayrıldı veya dizi çok büyük",
  0x51: "Sıfırla başlatılmış dahili fonksiyon türündeki bir değişkene çağrı",
};

// Usual cause and fix for each panic code. The codes come from the tool's own list
// (panicCodes, copied from the Solidity docs), so the table and the decoder cannot
// drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Nadir görülür. Derleyici, daha özel bir kodu olmayan bir kontrol eklemiştir; derleyici sürümünü ve bilinen hatalar listesini kontrol edin.",
  0x01: "Assert ettiğiniz bir değişmez (invariant) bozulmuş. assert ifadesini ve onu bozan durumu ya da girdiyi bulun; kullanıcı girdisini bunun yerine require ya da özel bir hatayla doğrulayın.",
  0x11: "Bir çıkarma işlemi sıfırın altına indi ya da bir toplam türün azami değerini aştı; örneğin bir bakiyeden daha büyük bir miktarın çıkarılması ya da 255'i geçen bir uint8 sayacı. Miktarları kontrol edin ve hesaplamadan önce anlaşılır bir hatayla revert edin.",
  0x12: "Toplam arz, fiyat ya da pay sayısı gibi bir bölen sıfır. Bölmeden önce paydayı kontrol edin.",
  0x21: "Enum'un aralığı dışındaki bir tamsayı enum'a dönüştürüldü. Dönüştürmeden önce değeri doğrulayın.",
  0x22: "Depolamaya normal Solidity kodu dışından yazıldı; örneğin inline assembly ya da bir depolama düzeni çakışmasıyla.",
  0x31: "Boş bir dizi üzerinde pop() çağrıldı. Önce uzunluğu kontrol edin.",
  0x32: "Bir indeks dizinin sonunu aşıyor; çoğu zaman bir döngü sınırındaki bir eksik/fazla hatası ya da girdiden alınan bir indeks. i < array.length koşulunu kontrol edin.",
  0x41: "Bir dizi, çok büyük bir n ile new uint256[](n) gibi girdiden boyutlandırıldı. Boyutu sınırlayın.",
  0x51: "Dahili bir fonksiyon işaretçisi atanmadan önce çağrıldı. Çağırmadan önce atayın.",
};

const panicRows = panicCodes.map(({ code }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code],
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert Nedeni Çözücü",
  features: [
    "ASCII dışı metin dahil Error(string) revert mesajlarını çözme",
    "0x11 taşma gibi Solidity Panic(uint256) kodlarını adlandırma",
    "Yapıştırılan imzalardan ya da bir JSON ABI'den özel hataları ve argümanlarını çözme",
    "Boş revert verisini bildirme",
    "Başarısız bir işlem hash'ini kendi RPC URL'niz üzerinden eth_call ile yeniden çalıştırma",
    "Selector'ü ve ham revert verisini gösterme",
  ],
  body: (
    <>
      <Section title="Revert verisini ya da başarısız bir işlemi çözün">
        <P>Çözücünün iki modu vardır:</P>
        <List ordered>
          <Item>
            <strong>Revert verisi (hex)</strong>: başarısız bir <C>eth_call</C>, bir cüzdan hatası
            ya da bir test çalıştırmasından aldığınız hex&apos;i yapıştırın ve{" "}
            <strong>Revert verisini çöz</strong> düğmesine basın. Boşluklar ve satır sonları yok
            sayılır. Çözme işlemi tarayıcınızda, hiçbir ağ isteği yapılmadan gerçekleşir.
          </Item>
          <Item>
            <strong>İşlem hash&apos;i</strong>: başarısız bir işlemin hash&apos;ini ve zincirine ait
            bir RPC URL&apos;sini yapıştırın, ardından <strong>Getir ve çöz</strong> düğmesine
            basın. Tarayıcınız önce <C>eth_getTransactionReceipt</C>, sonra{" "}
            <C>eth_getTransactionByHash</C> çağrısını yapar ve revert verisini almak için işlemi{" "}
            <C>eth_call</C> ile yeniden çalıştırır. Bu istekler tarayıcınızdan doğrudan girdiğiniz
            RPC URL&apos;sine gider; bu yüzden o sağlayıcı hash&apos;i görür.
          </Item>
        </List>
        <P>
          Sonuç, hatayı ve selector&apos;ünü adlandırır: bir <C>Error(string)</C> mesajını, bir{" "}
          <C>Panic(uint256)</C> kodunu ve anlamını ya da bir özel hatayı. İsteğe bağlı{" "}
          <strong>Hata imzaları veya ABI</strong> alanı, her satıra bir tane olacak şekilde özel hata
          imzalarını (<C>error InsufficientBalance(uint256 available, uint256 required)</C>) ya da
          bir JSON ABI&apos;yi veya bir Foundry/Hardhat derleme çıktısını (artifact) kabul eder ve
          özel hataları argümanlarıyla birlikte çözer. Boş revert verisi, nedeni olmayan bir revert
          olarak bildirilir. Daha fazla kontrat aracı{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 araçları
          </PageLink>{" "}
          kategorisinde.
        </P>
      </Section>

      <Section title="Revert verisi nasıl yapılandırılır?">
        <P>
          Revert verisi calldata ile aynı düzene sahiptir: ilk 4 bayt bir selector&apos;dür (hatanın
          imzasının keccak256 hash&apos;inin ilk 4 baytı), geri kalanı ise ABI ile kodlanmış
          argümanlarıdır. Aşağıda{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity belgelerindeki
          </Ext>{" "}
          örnek olan <C>revert(&quot;Not enough Ether provided.&quot;)</C> parçalarına ayrılmış
          olarak görülüyor:
        </P>
        <Pre label="Error(string) revert verisi">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Bunu araca yapıştırdığınızda mesaj <C>Not enough Ether provided.</C> olarak geri gelir.
          Çözücü uzunluk alanını okur; bu yüzden ASCII dışı mesajlar da bozulmadan gelir.
        </P>
        <SubSection title={'0x08c379a0: require ve revert("...") kaynaklı Error(string)'}>
          <P>
            <C>0x08c379a0</C>, <C>bytes4(keccak256(&quot;Error(string)&quot;))</C> değeridir.
            Solidity bunu <C>require(condition, &quot;message&quot;)</C> ve{" "}
            <C>revert(&quot;message&quot;)</C> için döndürür. Bu selector&apos;ü görüyorsanız neden,
            kontrat yazarının yazdığı düz bir dizedir.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: assert ve kontrollü aritmetik kaynaklı Panic(uint256)">
          <P>
            <C>0x4e487b71</C>, <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C> değeridir.
            Derleyici bunu başarısız <C>assert</C> çağrıları ve taşma, sıfıra bölme ve sınır dışı
            indeksler gibi çalışma zamanı kontrolleri için ekler. Tek argüman bir koddur. Bir taşma
            şöyle görünür ve <C>0x11</C> koduna çözülür:
          </P>
          <Pre label="Panic(uint256) revert verisi">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Diğer tüm selector'ler: özel hata">
          <P>
            Solidity 0.8.4&apos;ten bu yana kontratlar{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> gibi hatalar
            tanımlayabilir ve <C>revert InsufficientBalance(100, 250)</C> kullanabilir. Veri, o
            hatanın kendi selector&apos;üyle başlar. Boş veri (<C>0x</C>); yalın bir{" "}
            <C>revert()</C>, mesajsız bir <C>require(condition)</C> ya da hiç veri döndürmeyen bir
            hata anlamına gelir.
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity panic kodları">
        <P>
          Solidity belgelerindeki, çözücünün de kullandığı tam liste; olağan neden ve çözümüyle
          birlikte:
        </P>
        <Table
          caption="Solidity Panic(uint256) kodları"
          head={["Kod", "Anlamı", "Olağan neden ve çözüm"]}
          rows={panicRows}
        />
        <P>
          Solidity 0.8.0&apos;dan bu yana aritmetik varsayılan olarak kontrol edilir; bu yüzden en
          sık karşılaşacağınız panic <C>0x11</C>&apos;dir. 0.8.0 öncesinde başarısız bir{" "}
          <C>assert</C> bunun yerine geçersiz opcode&apos;u kullanırdı; bu da kalan tüm gas&apos;ı
          yakar ve hiç veri döndürmez.
        </P>
      </Section>

      <Section title="Özel hataları çözmek">
        <P>
          Bir özel hatanın selector&apos;ü, kanonik imzasının (parametre adları ve boşluklar
          olmadan ad ve parametre türleri) keccak256 hash&apos;inin ilk 4 baytıdır.{" "}
          <C>InsufficientBalance(uint256,uint256)</C> için bu <C>0xcf479181</C>&apos;dir ve{" "}
          <C>InsufficientBalance(100, 250)</C> için revert verisi şudur:
        </P>
        <Pre label="Özel hata revert verisi">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Bir imza olmadan araç yalnızca &quot;özel hata&quot; olduğunu ve <C>0xcf479181</C>{" "}
          selector&apos;ünü bildirebilir; bir imza veritabanını sorgulamaz. İsteğe bağlı alana{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> ifadesini ya da
          kontratın ABI&apos;sini yapıştırdığınızda aynı veri <C>available: 100</C> ve{" "}
          <C>required: 250</C> ile <C>InsufficientBalance</C> olarak çözülür.
        </P>
        <P>ABI elinizde değilse:</P>
        <List>
          <Item>
            Bir blok gezgininde kontratın doğrulanmış kaynak kodunu kontrol edin ve hata
            tanımlarını kopyalayın.
          </Item>
          <Item>
            Bir imza tahmin edin ve eşleştiğini doğrulamak için{" "}
            <ToolLink id="function-selector" locale="tr">
              özel hata selector&apos;ünü hesaplayın
            </ToolLink>
            . Selector formülü fonksiyonlarınkiyle aynıdır.
          </Item>
          <Item>
            Herkese açık bir imza veritabanında{" "}
            <ToolLink id="method-id-finder" locale="tr">
              4 baytlık bir selector arayın
            </ToolLink>
            . Bir eşleşme garanti değildir ve 4 bayt çakışabilir; bu yüzden sonucu doğrulayın.
          </Item>
          <Item>
            Parametre türlerini öğrendikten sonra{" "}
            <ToolLink id="abi-encoder" locale="tr">
              hata argümanlarını ABI ile çözebilirsiniz
            </ToolLink>
            : ilk 4 baytı atın ve kalanını çözün.
          </Item>
        </List>
      </Section>

      <Section title="Bir işlem hash'inden revert nedenini almak">
        <P>
          Madenlenmiş (mined) bir işlem revert verisini saklamaz: makbuz (receipt) yalnızca{" "}
          <C>status: 0x0</C> kaydeder. Nedeni geri almak için araç işlemi; <C>from</C>,{" "}
          <C>to</C>, girdi, value ve gas değerleriyle, işlendiği bloktan önceki bloğun durumu
          üzerinde <C>eth_call</C> ile yeniden çalıştırır ve node&apos;un döndürdüğü hatayı çözer.
          Sonuç, hangi bloğun durumunun kullanıldığını gösterir. Başarılı olmuş bir işlem bu
          şekilde bildirilir.
        </P>
        <P>Yeniden çalıştırma bir simülasyondur; bu yüzden gerçekte olandan farklı olabilir:</P>
        <List>
          <Item>
            Aynı bloktaki tüm işlemlerden önce çalışır. Hatayı o bloktaki daha önceki bir işlem
            yol açtıysa (bir fiyat değiştiyse, bir nonce kullanıldıysa, bir bakiye harcandıysa)
            yeniden çalıştırma başarılı olabilir. Araç bu durumda yeniden çalıştırmanın revert
            etmediğini söyler.
          </Item>
          <Item>
            Bazı sağlayıcılar <C>eth_call</C> yanıtında hata verisi döndürmez, yalnızca
            &quot;execution reverted&quot; der. Araç sağlayıcının mesajını gösterir.
          </Item>
          <Item>
            Eski bloklar bir arşiv node&apos;u gerektirir. Birçok RPC uç noktası yalnızca yakın
            tarihli durumu tutar ve daha eski blok numaralarındaki çağrıları reddeder.
          </Item>
          <Item>
            Gas&apos;ı biten bir işlem revert verisi olmadan başarısız olur; bu yüzden çözülecek bir
            şey yoktur.
          </Item>
        </List>
        <P>
          Yeniden çalıştırma hatayı yeniden üretmediğinde gerçek yürütmenin bir izi (trace) daha
          güvenilirdir: hangi dahili çağrının revert ettiğini görmek için{" "}
          <ToolLink id="trace-visualizer" locale="tr">
            başarısız işlemin izini çıkarın
          </ToolLink>{" "}
          (<C>debug_traceTransaction</C> ile). Ham imzalı işlem elinizdeyse alanlarını kontrol
          etmek için{" "}
          <ToolLink id="transaction-decoder" locale="tr">
            ham işlemi de çözebilirsiniz
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Revert verisini kodda alın">
        <P>
          <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>&apos;de çağrıyı
          simüle edin ve hata zincirini <C>ContractFunctionRevertedError</C>&apos;a kadar dolaşın.
          Özel hatalarınızı ABI&apos;ye koyun, viem onları çözer; <C>Error(string)</C> ve{" "}
          <C>Panic(uint256)</C> listelenmeden de anlaşılır.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>&apos;da
          başarısız bir çağrı <C>CallExceptionError</C> fırlatır: bunu <C>isCallException(err)</C>{" "}
          ile kontrol edin, ardından <C>err.data</C> (ham revert verisi), <C>err.reason</C> ve{" "}
          <C>err.revert</C> (ethers çözebildiyse ad, imza ve argümanlar) değerlerini okuyun. Kendi
          hatalarınız için <C>contract.interface.parseError(err.data)</C> bir{" "}
          <C>ErrorDescription</C> döndürür; ABI&apos;deki hiçbir hata eşleşmezse <C>null</C>{" "}
          döndürür.
        </P>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> ile{" "}
          <C>cast decode-error</C> hata verisini çözer; imzayı <C>--sig</C> ile verin, aksi halde
          yerel bir önbelleği ve herkese açık bir imza veritabanını dener. <C>cast run</C> ise
          madenlenmiş bir işlemi yerel olarak yeniden çalıştırır ve izini yazdırır:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Hata verisinden bir revert nedenini nasıl çözerim?",
      answer:
        "İlk 4 bayta bakın. 0x08c379a0, Error(string) demektir ve geri kalanı ABI ile kodlanmış bir mesajdır; 0x4e487b71, bir kodla birlikte Panic(uint256) demektir; bunun dışındaki her şey, imzasına ya da ABI'sine ihtiyaç duyan bir özel hatadır. Mesajı, panic anlamını ya da çözülmüş özel hatayı almak için hex'i yukarıdaki çözücüye yapıştırın.",
    },
    {
      question: "0x08c379a0 ne anlama gelir?",
      answer:
        "Error(string) selector'üdür, yani keccak256(\"Error(string)\") değerinin ilk 4 baytı. Solidity bunu require(condition, \"message\") ve revert(\"message\") için döndürür; ardından ABI ile kodlanmış mesaj gelir: bir offset, bir uzunluk ve UTF-8 baytları.",
    },
    {
      question: "Solidity'de 0x11 panic kodu nedir?",
      answer:
        "Panic(0x11), unchecked bloğu dışındaki bir aritmetik işlemin taştığı ya da alttan taştığı anlamına gelir; örneğin bir bakiyeden daha büyük bir miktarın çıkarılması. Solidity 0.8.0'dan bu yana aritmetik varsayılan olarak kontrol edilir; bu yüzden işlem başa sarmak yerine revert eder. İlgili değerleri kontrol edin ve hesaplamadan önce anlaşılır bir hatayla revert edin.",
    },
    {
      question: "Başarısız bir işlemin revert nedenini nasıl alırım?",
      answer:
        "Makbuzlar revert verisini saklamaz; bu yüzden işlemin yeniden çalıştırılması gerekir. Hash'i ve bir RPC URL'sini çözücünün işlem moduna yapıştırın: çağrıyı önceki bloğun durumu üzerinde eth_call ile yeniden çalıştırır ve sonucu çözer. Hata aynı bloktaki daha önceki işlemlere bağlıysa bunun yerine bir iz (debug_traceTransaction ya da cast run) kullanın.",
    },
    {
      question: "Bir Solidity özel hatasını nasıl çözerim?",
      answer:
        "Hatanın imzasına ihtiyacınız var. İmzayı (örneğin error InsufficientBalance(uint256 available, uint256 required)) ya da kontrat ABI'sini isteğe bağlı alana yapıştırın; çözücü hata adını ve argümanlarını gösterir. İmza olmadan yalnızca 4 baytlık selector'ü alırsınız; bunu bir imza veritabanında arayabilir ya da doğrulanmış kaynak kodla eşleştirebilirsiniz.",
    },
    {
      question: "'execution reverted' neden hiçbir neden göstermiyor?",
      answer:
        "Kontrat hiç veri olmadan revert etmiş olabilir: revert(), mesajsız require(condition), gas'ın bitmesi ya da eski derleyicilerde geçersiz bir opcode. Bazı RPC sağlayıcıları da eth_call yanıtlarından hata verisini atar. Başka bir sağlayıcı deneyin ya da hangi çağrının başarısız olduğunu görmek için işlemin izini çıkarın.",
    },
  ],
};
