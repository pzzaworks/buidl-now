import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo favicon: favicon từ chữ và emoji dưới dạng PNG",
  features: [
    "Favicon từ một hoặc hai chữ cái hay một emoji",
    "Các mẫu có sẵn cho chữ cái, emoji và màu sắc",
    "Tùy chỉnh màu nền, màu chữ, họ phông chữ, cỡ chữ và độ bo góc",
    "Xem trước ở kích thước 64, 32 và 16 pixel và trong một tab trình duyệt",
    "Tải xuống PNG ở các kích thước 16, 32, 48, 64, 128, 180, 192 và 512 pixel",
    "Data URL Base64 của biểu tượng 128px và một thẻ link sẵn sàng để dán",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo favicon từ chữ hoặc emoji">
        <P>
          Gõ một hoặc hai ký tự vào <strong>Văn bản hoặc emoji</strong>, hoặc chọn một trong các{" "}
          <strong>Mẫu chữ cái</strong> (B, A, X, N, S, D) hay <strong>Mẫu emoji</strong>. Một ô
          màu trong <strong>Mẫu màu</strong> đặt màu nền và màu chữ cùng lúc;{" "}
          <strong>Màu nền</strong> và <strong>Màu chữ</strong> đặt từng màu một bằng bộ chọn màu
          hoặc mã HEX. Sau đó chọn <strong>Họ phông chữ</strong>, <strong>Cỡ chữ</strong> và{" "}
          <strong>Bo góc</strong> cho các góc.
        </P>
        <P>
          Phần <strong>Xem trước</strong> hiển thị biểu tượng ở 64, 32 và 16 pixel bên cạnh một
          tab trình duyệt mô phỏng, nơi bạn sẽ biết hai chữ cái có còn đọc được ở 16px hay không.
          Trong <strong>Tải xuống</strong>, mỗi nút kích thước lưu một tệp PNG được đặt tên theo
          kích thước của nó, chẳng hạn <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Biểu tượng được vẽ như thế nào">
        <P>
          Công cụ vẽ biểu tượng bằng API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> của trình
          duyệt: một hình vuông bo góc mang màu nền, rồi đến phần chữ được căn giữa ở trên. Bản xem
          trước và <strong>Base64 Data URL</strong> được lấy từ một canvas 128 x 128 pixel. Mỗi nút
          tải xuống vẽ lại biểu tượng ở đúng kích thước của nó thay vì thay đổi kích thước bản xem
          trước, nên biểu tượng 512px vẫn sắc nét.
        </P>
        <Table
          caption="Các thiết lập favicon và cách chúng co giãn"
          head={["Thiết lập", "Phạm vi", "Tác dụng"]}
          rows={[
            [
              "Cỡ chữ",
              "24 đến 96px",
              "Được đo trên canvas 128px và co giãn theo biểu tượng: 64px trở thành 16px trong bản tải xuống 32x32",
            ],
            [
              "Bo góc",
              "0 đến 100%",
              "Một tỷ lệ của nửa chiều rộng biểu tượng: 20% cho góc bo 12.8px ở 128px và 3.2px ở 32px",
            ],
          ]}
        />
        <P>
          Ở mức 100%, các góc gặp nhau ở giữa mỗi cạnh và biểu tượng gần giống, nhưng không hẳn
          là, một hình tròn, vì các góc được vẽ bằng đường cong chứ không phải cung tròn. Các góc
          bị bo đi trong suốt trong tệp PNG.
        </P>
      </Section>

      <Section title="Nên tải xuống những kích thước nào">
        <Table
          caption="Các kích thước favicon thông dụng và công dụng của chúng"
          head={["Kích thước", "Công dụng điển hình"]}
          rows={[
            ["16x16, 32x32, 48x48", "Tab trình duyệt, dấu trang và thanh địa chỉ, ở mật độ điểm ảnh thường và cao"],
            ["180x180", "Apple touch icon cho màn hình chính iOS"],
            ["192x192, 512x512", "Biểu tượng được liệt kê trong web app manifest, cho Android và ứng dụng web đã cài đặt"],
            ["64x64, 128x128", "Dùng ở kích thước lớn hơn trong trang, hoặc làm nguồn cho các công cụ khác"],
          ]}
        />
        <P>
          Trình duyệt chọn biểu tượng từ các phần tử <C>link</C> trong phần head của trang.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; của tiêu chuẩn HTML
          </Ext>{" "}
          cho phép bạn liệt kê nhiều kích thước, và{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web app manifest</Ext> có
          danh sách biểu tượng riêng. Khi các tệp đã tải xuống nằm ở thư mục gốc của trang web,
          một phần head điển hình trông như sau:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS tự bo góc biểu tượng trên màn hình chính, nên hãy đặt Bo góc về 0 trước khi
          tải tệp 180x180. Công cụ chỉ tạo PNG; nó không tạo tệp <C>.ico</C>, biểu tượng SVG hay
          tệp manifest.
        </P>
      </Section>

      <Section title="Thẻ link và các trường data URL">
        <P>
          Trường <strong>Thẻ link HTML</strong> chứa một thẻ hoàn chỉnh kèm toàn bộ data URL, có
          dạng <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Hãy
          sao chép nó vào phần head của trang và biểu tượng sẽ hoạt động mà không cần tệp nào.
          Trường <strong>Base64 Data URL</strong> chỉ chứa riêng data URL đó.
        </P>
        <P>
          Data URL nhúng tệp PNG 128px vào HTML của bạn, nên biểu tượng không cần thêm yêu cầu
          nào. Cái giá phải trả là tệp HTML dài hơn mà trình duyệt không thể lưu cache riêng, điều
          này ổn với bản mẫu và công cụ nội bộ nhưng thường kém hơn một tệp riêng đối với trang web
          công khai. Để chuyển một hình ảnh có sẵn thành data URL, hãy dùng{" "}
          <ToolLink id="image-base64" locale="vi">
            công cụ chuyển hình ảnh sang Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Emoji trông khác nhau trên các hệ thống khác.</strong> Emoji được vẽ bằng phông
            emoji của hệ điều hành bạn, nên tệp PNG tải xuống sẽ mang thiết kế emoji của Apple,
            Windows hoặc Google mà bạn đang thấy. Mọi người truy cập trang của bạn sau đó đều thấy
            đúng hình ảnh đó.
          </Item>
          <Item>
            <strong>Phông chữ phải được cài đặt.</strong> Canvas chỉ dùng được các phông chữ có
            trên thiết bị của bạn. Nếu một trong các phông được liệt kê bị thiếu, trình duyệt sẽ
            chuyển sang phông khác mà không cảnh báo, nên hãy kiểm tra bản xem trước trước khi tải
            xuống.
          </Item>
          <Item>
            <strong>Tối đa hai ký tự.</strong> Trường này giữ hai ký tự theo cách bạn nhìn thấy.
            Một emoji được ghép từ nhiều code point, như lá cờ, biến thể màu da hay emoji gia đình,
            được tính là một, nên bạn có thể kết hợp hai emoji như vậy hoặc một chữ cái với một
            emoji. Gõ hoặc dán nhiều hơn thì chỉ hai ký tự đầu tiên được giữ lại.
          </Item>
          <Item>
            <strong>Độ tương phản thấp ở 16px.</strong> Phông chữ mảnh và màu sắc gần nhau sẽ nhòe
            vào nhau trong tab. Chữ đậm và màu tương phản mạnh giữ được rõ nét nhất ở kích thước
            nhỏ.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Chọn màu thương hiệu bằng{" "}
          <ToolLink id="color-palette-generator" locale="vi">
            trình tạo bảng màu
          </ToolLink>{" "}
          hoặc chuyển đổi mã màu bằng{" "}
          <ToolLink id="color-converter" locale="vi">
            công cụ chuyển đổi màu
          </ToolLink>
          . Nếu logo của bạn là SVG, hãy kiểm tra nó trước bằng{" "}
          <ToolLink id="svg-viewer" locale="vi">
            trình xem SVG
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Biểu tượng được vẽ trên một canvas trong trình duyệt của bạn và các tệp tải xuống được
          tạo cục bộ từ canvas đó. Công cụ không gửi yêu cầu mạng nào và không tải lên thứ gì.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo favicon từ một chữ cái hoặc emoji?",
      answer:
        "Gõ tối đa hai ký tự vào Văn bản hoặc emoji, hoặc chọn một mẫu chữ cái hay emoji, rồi chọn màu sắc, phông chữ, cỡ chữ và độ bo góc. Lá cờ, biến thể màu da và các emoji ghép nhiều phần khác được tính là một ký tự. Tải xuống các kích thước bạn cần dưới dạng tệp PNG.",
    },
    {
      question: "Tôi cần những kích thước favicon nào?",
      answer:
        "Thường là 16x16 và 32x32 cho tab trình duyệt, 180x180 cho Apple touch icon, và 192x192 cùng 512x512 cho web app manifest. Công cụ tải xuống tất cả các kích thước này dưới dạng tệp PNG.",
    },
    {
      question: "Tôi có thể sao chép trực tiếp thẻ link HTML không?",
      answer:
        "Có. Trường Thẻ link HTML chứa toàn bộ data URL của biểu tượng 128px, nên bạn có thể dán nguyên thẻ đó vào phần head của trang. Với trang web công khai, liên kết tới các tệp PNG đã tải xuống thường tốt hơn vì trình duyệt có thể lưu cache chúng.",
    },
    {
      question: "Trình tạo favicon có tạo tệp .ico không?",
      answer:
        "Không. Nó chỉ tạo tệp PNG. Mọi trình duyệt hiện nay đều chấp nhận favicon PNG thông qua thẻ link rel=\"icon\".",
    },
    {
      question: "Favicon của tôi có bị tải lên đâu không?",
      answer:
        "Không. Biểu tượng được vẽ trên một canvas trong trình duyệt của bạn và các tệp PNG được tạo ngay trên thiết bị của bạn.",
    },
  ],
};
