import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Mã hóa và giải mã văn bản Base64",
  features: [
    "Mã hóa văn bản sang Base64 chuẩn dưới dạng UTF-8",
    "Giải mã Base64 trở lại văn bản UTF-8, kể cả chữ có dấu, chữ CJK và emoji",
    "Chấp nhận Base64 không có phần đệm cũng như có dấu cách hay ngắt dòng",
    "Thông báo lỗi rõ ràng cho Base64 không hợp lệ và dữ liệu nhị phân",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Mã hóa hoặc giải mã Base64">
        <P>
          Chọn <strong>Mã hóa</strong> hoặc <strong>Giải mã</strong> ở phía trên, dán dữ liệu đầu
          vào rồi nhấn nút bên dưới ô nhập, nút này mang cùng tên. Kết quả hiện trong ô phía dưới
          kèm nút sao chép. Đổi chế độ sẽ xóa kết quả, còn <strong>Đặt lại</strong> xóa cả hai ô.
        </P>
        <Table
          caption="Ví dụ Base64"
          head={["Chế độ", "Đầu vào", "Kết quả"]}
          rows={[
            ["Mã hóa", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Giải mã", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            [
              "Giải mã, không có phần đệm",
              <C key="i">SGVsbG8sIFdvcmxkIQ</C>,
              <C key="o">Hello, World!</C>,
            ],
            ["Giải mã, có một dấu cách", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Việc giải mã khá dễ dãi: dấu cách và ngắt dòng bị bỏ qua, và phần đệm <C>=</C> bị thiếu
          vẫn được chấp nhận, nên Base64 bị ngắt dòng lấy từ email hay tệp PEM vẫn giải mã được
          nguyên trạng.
        </P>
      </Section>

      <Section title="Base64 hoạt động như thế nào">
        <P>
          Base64, được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, biểu diễn
          dữ liệu nhị phân bằng 64 ký tự an toàn: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> và{" "}
          <C>/</C>. Nó lấy đầu vào theo từng nhóm 3 byte (24 bit) và viết mỗi nhóm thành 4 ký tự,
          mỗi ký tự 6 bit. Khi độ dài đầu vào không phải bội số của 3, nhóm cuối cùng được đệm
          thêm một hoặc hai dấu <C>=</C>.
        </P>
        <P>
          Vì vậy kết quả dài hơn đầu vào khoảng một phần ba. <C>Hello, World!</C> dài 13 byte và
          trở thành 20 ký tự: bốn nhóm đầy đủ 3 byte, sau đó là một byte còn dư được viết thành 2
          ký tự cộng thêm <C>==</C>.
        </P>
        <P>
          Base64 là một cách mã hóa (encoding), không phải mã hóa bảo mật (encryption). Ai cũng có thể giải mã nó, nên nó
          không che giấu được mật khẩu, API key hay dữ liệu cá nhân. Nó tồn tại để chuyển byte qua
          các kênh được xây dựng cho văn bản: tệp đính kèm email (MIME), data URL, trường JSON,
          header HTTP Basic auth và chứng chỉ PEM.
        </P>
      </Section>

      <Section title="Chữ có dấu, hệ chữ viết khác và emoji">
        <P>
          Base64 mã hóa byte, nên văn bản phải được chuyển thành byte trước. Công cụ dùng UTF-8,
          giống TextEncoder của JavaScript, Python, Node.js và lệnh <C>base64</C>, nên kết quả
          của nó khớp với kết quả của chúng:
        </P>
        <Table
          caption="Ví dụ UTF-8"
          head={["Văn bản", "Số byte UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Khi giải mã, các byte được đọc lại theo UTF-8, nên <C>Y2Fmw6k=</C> giải mã thành{" "}
          <C>café</C> và <C>8J+YgA==</C> thành <C>😀</C>. Cùng phép chuyển đổi đó trong code:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Lỗi">
        <List>
          <Item>
            <strong>Base64 an toàn cho URL.</strong> Biến thể base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 mục 5</Ext>),
            được dùng trong JWT và nhiều URL, viết <C>-</C> và <C>_</C> thay cho <C>+</C> và{" "}
            <C>/</C>. Công cụ này chỉ chấp nhận bảng chữ cái chuẩn, nên <C>PDw_Pz8-Pg==</C> hiện
            &quot;Base64 không hợp lệ&quot; trong khi <C>PDw/Pz8+Pg==</C> giải mã thành{" "}
            <C>{"<<???>>"}</C>. Hãy thay hai ký tự đó trước, hoặc dùng{" "}
            <ToolLink id="jwt-decoder" locale="vi">
              trình giải mã JWT
            </ToolLink>{" "}
            cho token.
          </Item>
          <Item>
            <strong>Ký tự hoặc độ dài không hợp lệ.</strong> Các ký tự nằm ngoài bảng chữ cái,
            chẳng hạn <C>$</C>, hoặc độ dài để lại một ký tự lẻ loi, chẳng hạn <C>A</C>, đều hiện
            cùng thông báo &quot;Base64 không hợp lệ&quot;.
          </Item>
          <Item>
            <strong>Dữ liệu nhị phân.</strong> Nếu Base64 chứa các byte không phải văn bản UTF-8,
            chẳng hạn header PNG (<C>iVBORw0KGgo=</C>) hoặc văn bản Latin-1 (<C>6Q==</C> là{" "}
            <C>é</C> dưới dạng một byte duy nhất), công cụ sẽ báo rằng các byte đó không phải văn
            bản UTF-8 hợp lệ thay vì hiển thị ký tự bị lỗi. Hãy dùng{" "}
            <ToolLink id="image-base64" locale="vi">
              bộ chuyển ảnh sang Base64
            </ToolLink>{" "}
            cho hình ảnh.
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc mã hóa và giải mã chạy trong trình duyệt của bạn. Công cụ không gửi gì qua mạng và
          không lưu trữ gì. Base64 thường bọc thông tin xác thực, chẳng hạn header Basic auth, nên
          bạn nên biết rằng giải mã chúng ở đây không làm lộ chúng, miễn là bạn tin tưởng thiết bị
          mình đang dùng.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="vi">
              Văn bản sang hex
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="binary-text" locale="vi">
              văn bản sang nhị phân
            </ToolLink>{" "}
            hiển thị cùng các byte đó theo cách ghi khác.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="vi">
              Bộ mã hóa URL
            </ToolLink>{" "}
            để percent-encode các giá trị query.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="vi">
              Trình giải mã JWT
            </ToolLink>{" "}
            cho các token gồm những đoạn base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="vi">
              Trình tạo hash
            </ToolLink>{" "}
            khi bạn cần một dấu vân tay thay vì một cách mã hóa có thể đảo ngược.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để giải mã một chuỗi Base64?",
      answer:
        "Chọn Giải mã, dán Base64 rồi nhấn Giải mã. Ví dụ, SGVsbG8sIFdvcmxkIQ== giải mã thành Hello, World!. Dấu cách, ngắt dòng và phần đệm bị thiếu đều được chấp nhận.",
    },
    {
      question: "Base64 có phải là mã hóa bảo mật không?",
      answer:
        "Không. Base64 là một cách mã hóa có thể đảo ngược và không có khóa. Ai cũng có thể giải mã nó, nên không được dùng nó để bảo vệ bí mật.",
    },
    {
      question: "Tại sao Base64 kết thúc bằng = hoặc ==?",
      answer:
        "Base64 mã hóa 3 byte thành 4 ký tự. Khi độ dài đầu vào không phải bội số của 3, nhóm cuối cùng được đệm thêm một hoặc hai dấu =.",
    },
    {
      question: "Công cụ có xử lý được chữ có dấu và emoji không?",
      answer:
        "Có. Văn bản được mã hóa thành UTF-8, nên é thành w6k= và 😀 thành 8J+YgA==, giống hệt Node.js, Python và lệnh base64. Khi giải mã, các byte được đọc lại theo UTF-8; nếu chúng không phải UTF-8 hợp lệ, công cụ sẽ báo như vậy thay vì hiển thị ký tự bị lỗi.",
    },
    {
      question: "Công cụ này có hỗ trợ Base64 an toàn cho URL không?",
      answer:
        "Không. Nó chấp nhận bảng chữ cái chuẩn với + và /. Hãy thay - bằng + và _ bằng / trước khi giải mã đầu vào base64url.",
    },
  ],
};
