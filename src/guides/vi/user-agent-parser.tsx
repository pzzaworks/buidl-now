import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 trên Windows", "Chrome 120.0.0.0", "Windows 10/11", "Máy tính để bàn", "Blink 120.0.0.0"],
  ["Edge 120 trên Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Máy tính để bàn", "Blink 120.0.0.0"],
  ["Opera 106 trên Windows", "Opera 106.0.0.0", "Windows 10/11", "Máy tính để bàn", "Blink 120.0.0.0"],
  ["Safari 17 trên máy Mac", "Safari 17.2", "macOS 10.15.7", "Máy tính để bàn", "WebKit 605.1"],
  ["Firefox 121 trên Ubuntu", "Firefox 121.0", "Ubuntu", "Máy tính để bàn", "Gecko 121.0"],
  ["Safari trên iPhone", "Safari 17.0", "iOS 17.0", "Di động, Apple, iPhone", "WebKit 605.1"],
  ["Safari trên iPad", "Safari 17.2", "iOS 17.2", "Máy tính bảng, Apple, iPad", "WebKit 605.1"],
  ["Chrome trên iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Di động, Apple, iPhone", "WebKit 605.1"],
  ["Chrome trên Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Di động, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome trên máy tính bảng Android", "Chrome 120.0.0.0", "Android 13", "Máy tính bảng", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Máy tính để bàn", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Không xác định", "Không xác định", "Máy tính để bàn", "Không xác định"],
];

export const guide: ToolGuide = {
  heading: "Trình phân tích chuỗi User-Agent",
  features: [
    "Tên và phiên bản trình duyệt: Chrome, Edge, Firefox, Safari, Opera và Internet Explorer",
    "Hệ điều hành và phiên bản: Windows, macOS, Android, iOS, các bản phân phối Linux và Chrome OS",
    "Loại thiết bị (máy tính để bàn, di động, máy tính bảng, smart TV), kèm nhà cung cấp và kiểu máy nếu chuỗi có thông tin đó",
    "Rendering engine và phiên bản: Blink, WebKit, Gecko, Trident và Presto",
    "Phân tích User-Agent của chính trình duyệt bạn chỉ với một cú nhấp",
    "Các chuỗi ví dụ để thử",
  ],
  body: (
    <>
      <Section title="Phân tích một chuỗi User-Agent">
        <P>
          Dán một chuỗi vào <strong>Chuỗi User-Agent</strong> rồi nhấn{" "}
          <strong>Phân tích User-Agent</strong>, hoặc nhấn{" "}
          <strong>Phân tích User-Agent của tôi</strong> để điền và phân tích chuỗi mà chính trình
          duyệt của bạn báo cáo, chuỗi này được hiển thị ở đầu công cụ. Ba nút dưới{" "}
          <strong>Ví dụ User-Agent</strong> (Chrome trên Windows, Safari trên iPhone, Chrome trên
          macOS) tải và phân tích một chuỗi mẫu. Kết quả gồm bốn ô:
        </P>
        <List>
          <Item>
            <strong>Trình duyệt</strong>: tên và phiên bản.
          </Item>
          <Item>
            <strong>Hệ điều hành</strong>: tên và phiên bản.
          </Item>
          <Item>
            <strong>Thiết bị</strong>: loại, nhà cung cấp và kiểu máy.
          </Item>
          <Item>
            <strong>Engine kết xuất</strong>: tên và phiên bản.
          </Item>
        </List>
        <P>
          Các trường mà trình phân tích không tìm thấy hiển thị <strong>Không xác định</strong> đối
          với tên và <strong>N/A</strong> đối với phiên bản, nhà cung cấp và kiểu máy. Việc phân
          tích diễn ra trong trình duyệt của bạn bằng một tập các phép kiểm tra chuỗi; văn bản bạn
          dán không được gửi đi đâu cả.
        </P>
      </Section>

      <Section title="Chuỗi User-Agent chứa những gì">
        <P>
          Trình duyệt gửi chuỗi này trong header yêu cầu <C>User-Agent</C>, được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext> là một
          danh sách các product token kèm chú thích tùy chọn trong ngoặc đơn. Trên thực tế, gần
          như mọi trình duyệt đều bắt đầu bằng <C>Mozilla/5.0</C> vì lý do tương thích lịch sử,
          rồi liệt kê nền tảng và các engine mà nó muốn được đối xử giống như:
        </P>
        <Pre label="Chrome 120 trên Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome nhắc đến WebKit, KHTML, Gecko và Safari ở đây, nhưng chỉ có{" "}
          <C>Chrome/120.0.0.0</C> là tên trình duyệt thật. Đó là lý do các trình phân tích kiểm tra
          token theo một thứ tự cố định: chuỗi của Edge và Opera cũng chứa token Chrome, còn chuỗi
          của Chrome chứa token Safari, nên Edge và Opera được kiểm tra trước Chrome, và Chrome
          trước Safari.
        </P>
        <Table
          caption="Kết quả phân tích cho các chuỗi User-Agent phổ biến"
          head={["Chuỗi", "Trình duyệt", "Hệ điều hành", "Thiết bị", "Engine"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Trình phân tích quyết định như thế nào">
        <List>
          <Item>
            <strong>Trình duyệt</strong>: được kiểm tra theo thứ tự <C>Firefox/</C> hoặc{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (cả <C>EdgA/</C> và <C>EdgiOS/</C>), <C>OPR/</C> hoặc{" "}
            <C>Opera/</C>, <C>CriOS/</C> hoặc <C>Chrome/</C>, <C>Safari/</C> (phiên bản lấy từ{" "}
            <C>Version/</C>), rồi đến <C>MSIE</C> hoặc <C>Trident/</C>. Kết quả khớp đầu tiên được
            chọn, nên Opera được báo cáo là Opera với phiên bản <C>OPR/</C> của nó, không phải
            Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: phiên bản NT được ánh xạ sang một bản phát hành.{" "}
            <C>Windows NT 10.0</C> được hiển thị là <C>10/11</C> vì Windows 11 vẫn gửi 10.0; 6.3 là
            8.1, 6.2 là 8 và 6.1 là 7.
          </Item>
          <Item>
            <strong>Thiết bị di động Apple</strong>: một chuỗi có <C>iPhone</C>, <C>iPad</C> hoặc{" "}
            <C>iPod</C> là iOS, với phiên bản lấy từ <C>OS 17_2</C> thành 17.2. Những chuỗi này
            cũng chứa <C>like Mac OS X</C>, nên chúng được kiểm tra trước macOS.
          </Item>
          <Item>
            <strong>Các hệ thống khác</strong>: <C>Mac OS X 10_15_7</C> trở thành macOS 10.15.7,
            phiên bản Android được đọc sau <C>Android</C>, và các chuỗi Linux có nhắc đến Ubuntu,
            Fedora hoặc Debian sẽ hiển thị bản phân phối đó. <C>CrOS</C> là Chrome OS.
          </Item>
          <Item>
            <strong>Thiết bị</strong>: <C>iPad</C> là Máy tính bảng, <C>iPhone</C> và <C>iPod</C>{" "}
            là Di động, tất cả đều có nhà cung cấp là Apple. <C>TV</C> là TV thông minh. Một chuỗi{" "}
            <C>Android</C> là Di động khi nó chứa <C>Mobile</C> và là Máy tính bảng khi không chứa,
            đó cũng là cách các trình duyệt Android phân biệt hai loại. Các chuỗi khác có{" "}
            <C>Mobile</C> là Di động, có <C>Tablet</C> là Máy tính bảng, và mọi thứ còn lại là Máy
            tính để bàn. Với Android, kiểu máy là phần văn bản đứng trước <C>Build/</C>, và các kiểu
            máy bắt đầu bằng <C>SM-</C> hoặc có chứa Pixel, Xiaomi hay Redmi sẽ nhận nhà cung cấp
            là Samsung, Google hoặc Xiaomi.
          </Item>
          <Item>
            <strong>Engine</strong>: mọi trình duyệt trên iPhone, iPad và iPod đều là WebKit, vì
            Apple bắt buộc điều đó. Ở những nơi khác, <C>Gecko/</C> là Gecko với phiên bản{" "}
            <C>rv:</C>, token <C>Chrome/</C> nghĩa là Blink (Chrome, Edge, Opera và các trình duyệt
            Chromium khác) với phiên bản Chromium, và mọi chuỗi <C>AppleWebKit/</C> khác, chẳng hạn
            Safari trên máy Mac, là WebKit. Trident và Presto dành cho Internet Explorer và Opera
            đời cũ.
          </Item>
        </List>
      </Section>

      <Section title="Giới hạn của việc phân tích User-Agent">
        <P>
          Chuỗi User-Agent do client tự khai báo, dễ thay đổi và đầy các token tương thích, nên mọi
          trình phân tích chỉ dựa vào chuỗi đều sẽ sai ở một số trường hợp. Biết những trường hợp
          này giúp bạn đọc kết quả của công cụ này:
        </P>
        <List>
          <Item>
            Safari trên iPadOS mặc định gửi chuỗi của máy Mac để bàn, thứ mà không trình phân tích
            nào phân biệt được với một máy Mac, nên nó hiển thị là macOS và Máy tính để bàn. Chỉ
            những chuỗi có ghi <C>iPad</C> mới được báo cáo là iPad.
          </Item>
          <Item>
            Máy tính bảng Android được nhận diện nhờ thiếu token <C>Mobile</C>, nên một ứng dụng
            hay trình duyệt Android bỏ token này trên điện thoại sẽ bị báo cáo là Máy tính bảng.
          </Item>
          <Item>
            Các trình duyệt Chromium khác ngoài Edge và Opera được báo cáo là Chrome: Samsung
            Internet hiển thị là Chrome với phiên bản Chromium, còn Brave và Vivaldi cố tình gửi
            một chuỗi Chrome thuần.
          </Item>
          <Item>
            Bot và các client dòng lệnh như <C>curl/8.4.0</C> hay Googlebot không được nhận diện:
            mọi trường đều là Không xác định và loại thiết bị quay về Máy tính để bàn.
          </Item>
        </List>
        <P>
          Các trình duyệt Chromium cũng{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">rút gọn chuỗi</Ext>: phiên bản
          phụ luôn là <C>0.0.0</C>, macOS bị cố định ở <C>10_15_7</C>, Windows ở <C>NT 10.0</C> và
          Android ở phiên bản 10 với kiểu máy <C>K</C>. Vì vậy một chuỗi Android đã rút gọn như{" "}
          <C>Linux; Android 10; K</C> được phân tích thành Android 10 không có nhà cung cấp hay kiểu
          máy, bất kể điện thoại là gì. Để có dữ liệu nền tảng và kiểu máy chính xác, Chromium cung
          cấp <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (các header <C>Sec-CH-UA-*</C> và <C>navigator.userAgentData</C>); Firefox và Safari
          không hỗ trợ chúng.
        </P>
        <P>
          Để kiểm tra hỗ trợ tính năng, hãy kiểm tra chính tính năng đó thay vì tên trình duyệt,
          như{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN khuyến nghị
          </Ext>
          . Hãy dành việc phân tích User-Agent cho phân tích số liệu, log và gỡ lỗi.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để tra cứu mã trạng thái mà máy chủ gửi về kèm phản hồi, hãy dùng{" "}
          <ToolLink id="http-status" locale="vi">
            bảng tra cứu mã trạng thái HTTP
          </ToolLink>
          . Để giải mã các chuỗi percent-encoded trong access log, hãy dùng{" "}
          <ToolLink id="url-encoder" locale="vi">
            bộ mã hóa và giải mã URL
          </ToolLink>
          , và để thử một biểu thức chính quy trên một danh sách chuỗi User-Agent, hãy dùng{" "}
          <ToolLink id="regex-tester" locale="vi">
            trình kiểm tra regex
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Chuỗi User-Agent là gì?",
      answer:
        "Đó là giá trị của header HTTP User-Agent, thứ mà trình duyệt và các client khác gửi kèm mọi yêu cầu để cho biết phần mềm, phiên bản của nó và nền tảng mà nó chạy trên đó. Máy chủ dùng nó cho phân tích số liệu, ghi log và đôi khi để phục vụ nội dung khác nhau.",
    },
    {
      question: "Làm thế nào để tìm User-Agent của trình duyệt tôi?",
      answer:
        "Mở trình phân tích: chuỗi của trình duyệt bạn được hiển thị ở đầu công cụ, và Phân tích User-Agent của tôi tách nó thành trình duyệt, hệ điều hành, thiết bị và engine. Trong code, navigator.userAgent trả về cùng chuỗi đó.",
    },
    {
      question: "Tại sao máy tính Windows 11 của tôi hiển thị Windows 10/11?",
      answer:
        "Trình duyệt trên Windows 11 vẫn gửi Windows NT 10.0 trong chuỗi User-Agent, giống như Windows 10, nên chuỗi không thể phân biệt hai hệ điều hành. Các trình duyệt Chromium cung cấp phiên bản thật thông qua client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "Tại sao Chrome hiển thị Blink khi chuỗi của nó ghi AppleWebKit?",
      answer:
        "Engine của Chrome là Blink, một nhánh (fork) của WebKit, nhưng chuỗi User-Agent của nó vẫn chứa AppleWebKit/537.36 vì lý do tương thích. Trình phân tích coi token Chrome/ là Blink, nên Chrome, Edge và Opera hiển thị Blink với phiên bản Chromium. Trên iPhone hoặc iPad, mọi trình duyệt, kể cả Chrome, đều phải dùng WebKit, nên chúng hiển thị WebKit.",
    },
    {
      question: "User-Agent tôi dán vào có được gửi lên máy chủ không?",
      answer:
        "Không. Chuỗi được phân tích trong trình duyệt của bạn và không bao giờ rời khỏi trang.",
    },
  ],
};
