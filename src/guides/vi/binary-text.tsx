import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Bộ giải mã nhị phân: chuyển nhị phân sang văn bản và văn bản sang nhị phân",
  features: [
    "Giải mã nhị phân (các nhóm 8 bit) thành văn bản",
    "Mã hóa văn bản thành nhị phân 8 bit cách nhau bằng khoảng trắng",
    "Hỗ trợ UTF-8 cho chữ có dấu, ký tự CJK và emoji",
    "Khoảng trắng và ngắt dòng là tùy chọn khi giải mã",
    "Báo lỗi rõ ràng cho chữ số không hợp lệ, byte không đủ bit và UTF-8 không hợp lệ",
  ],
  body: (
    <>
      <Section title="Giải mã nhị phân hoặc mã hóa văn bản">
        <P>
          Chọn chế độ, dán đầu vào và nhấn nút. <strong>Giải mã</strong> biến một chuỗi các số 0
          và 1 thành văn bản: <C>01001000 01101001</C> thành <C>Hi</C>.{" "}
          <strong>Mã hóa</strong> làm theo chiều ngược lại và viết mỗi byte của văn bản thành 8
          chữ số nhị phân, cách nhau bằng một khoảng trắng.
        </P>
        <P>
          Khi giải mã, khoảng trắng, tab và ngắt dòng đều được bỏ qua, nên{" "}
          <C>0100100001101001</C> và một bản dump bit chia thành nhiều dòng đều được giải mã giống
          nhau. Văn bản được xử lý dưới dạng UTF-8, nên chữ có dấu, ký tự tiếng Trung, tiếng Nhật
          hay tiếng Hàn và emoji đều chuyển đổi được theo cả hai chiều, không chỉ ASCII thuần. Quá
          trình chuyển đổi chạy trong trình duyệt của bạn; công cụ không gửi đi hay lưu trữ đầu
          vào của bạn.
        </P>
      </Section>

      <Section title="Nhị phân được chuyển sang văn bản như thế nào">
        <P>
          Máy tính lưu văn bản dưới dạng byte, và một byte là 8 bit. Giải mã gồm ba bước: chia
          các bit thành nhóm 8, đọc mỗi nhóm thành một số từ 0 đến 255, rồi giải mã chuỗi byte đó
          thành văn bản UTF-8. Với ASCII thuần, mỗi ký tự đúng bằng một byte:
        </P>
        <Table
          caption="Giải mã 01001000 01101001"
          head={["Nhị phân", "Thập phân", "Hex", "Ký tự"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Các ký tự ngoài ASCII cần từ hai đến bốn byte trong UTF-8. Các bit đầu tiên của mỗi
          byte cho biết nó thuộc về đâu: <C>0xxxxxxx</C> là ký tự một byte, <C>110xxxxx</C>,{" "}
          <C>1110xxxx</C> và <C>11110xxx</C> mở đầu một ký tự hai, ba hoặc bốn byte, còn{" "}
          <C>10xxxxxx</C> đánh dấu byte tiếp nối. Đó là lý do bộ mã hóa có thể xuất ra nhiều nhóm
          hơn số ký tự trong văn bản của bạn:
        </P>
        <Table
          caption="Các byte UTF-8 của một vài ký tự"
          head={["Ký tự", "Code point", "Số byte", "Nhị phân"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (chữ i không chấm của tiếng Thổ Nhĩ Kỳ)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          Cách bố trí byte được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, mục 3</Ext>. Mã
          hóa chỉ đơn giản là làm ngược lại: trước tiên lấy các byte UTF-8, rồi đệm mỗi byte cho
          đủ 8 chữ số nhị phân.
        </P>
      </Section>

      <Section title="Các lỗi bạn có thể gặp">
        <P>
          Bộ giải mã dừng lại và báo lỗi thay vì đoán khi đầu vào không thể là văn bản:
        </P>
        <List>
          <Item>
            <strong>Chuỗi nhị phân không hợp lệ. Chỉ cho phép 0 và 1.</strong> Đầu vào có thứ gì
            đó khác 0, 1 hoặc khoảng trắng, chẳng hạn số <C>2</C>, chữ <C>O</C> gõ nhầm thay cho số
            không, hoặc dấu phẩy giữa các byte. Đầu vào trống cũng cho ra thông báo này.
          </Item>
          <Item>
            <strong>Độ dài chuỗi nhị phân phải là bội số của 8.</strong> Số bit không chia được
            thành các byte trọn vẹn. Nguyên nhân thường gặp là mất một số 0 ở đầu:{" "}
            <C>1001000 01101001</C> chỉ có 15 bit vì <C>H</C> đã mất số <C>0</C> đầu tiên. Hãy đệm
            lại mỗi nhóm cho đủ 8 chữ số.
          </Item>
          <Item>
            <strong>Các byte này không phải văn bản UTF-8 hợp lệ.</strong> Các bit tạo thành byte
            trọn vẹn, nhưng không giải mã được dưới dạng UTF-8, ví dụ một <C>11101001</C> đứng một
            mình (byte mở đầu của ký tự ba byte mà không có gì theo sau), một byte tiếp nối lạc chỗ
            như <C>10000000</C>, hoặc một emoji bị cắt dở. Hãy kiểm tra xem có thiếu hay thừa byte
            nào không.
          </Item>
        </List>
      </Section>

      <Section title="Bảng mã nhị phân ASCII (A-Z, a-z, 0-9)">
        <P>
          Chữ hoa bắt đầu bằng <C>010</C>, chữ thường bằng <C>011</C>, còn chữ số bằng{" "}
          <C>0011</C> theo sau là chính chữ số đó ở dạng bốn bit. Chữ hoa và chữ thường chỉ khác
          nhau một bit (giá trị 32).
        </P>
        <Table
          caption="Mã nhị phân của A-Z, a-z và 0-9"
          head={["Ký tự", "Nhị phân", "Ký tự", "Nhị phân", "Chữ số", "Nhị phân"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Các cách mã hóa liên quan">
        <P>
          Cùng các byte đó có thể được viết theo những ký pháp khác. Hãy dùng{" "}
          <ToolLink id="hex-text" locale="vi">trình chuyển đổi hex sang văn bản</ToolLink> để có
          hai chữ số hex cho mỗi byte, hoặc{" "}
          <ToolLink id="base64-text" locale="vi">bộ mã hóa và giải mã Base64</ToolLink> để truyền
          tải gọn và an toàn dưới dạng văn bản. Khi các bit là một con số chứ không phải văn bản,
          hãy{" "}
          <ToolLink id="number-base" locale="vi">
            chuyển số nhị phân sang thập phân hoặc hex
          </ToolLink>{" "}
          bằng trình chuyển đổi hệ cơ số. Nếu muốn dấu chấm và dấu gạch thay cho bit, hãy thử{" "}
          <ToolLink id="morse-code" locale="vi">trình dịch mã Morse</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển nhị phân sang văn bản?",
      answer:
        "Chọn Giải mã, dán các bit rồi nhấn Giải mã. Công cụ bỏ khoảng trắng, chia các bit thành các byte 8 bit và giải mã chúng dưới dạng UTF-8, nên 01001000 01101001 thành Hi.",
    },
    {
      question: "01001000 01101001 có nghĩa là gì?",
      answer:
        "Đó là từ Hi. 01001000 là 72, mã ASCII của H, và 01101001 là 105, mã của i.",
    },
    {
      question: "Tại sao chuỗi nhị phân phải là bội số của 8 bit?",
      answer:
        "Văn bản được lưu dưới dạng byte và mỗi byte là 8 bit, nên bộ giải mã cần các byte trọn vẹn. Nếu số bit bị lệch, thường là một nhóm đã mất số 0 ở đầu: hãy đệm lại cho đủ 8 chữ số.",
    },
    {
      question: "Làm sao chuyển văn bản sang nhị phân?",
      answer:
        "Chọn Mã hóa, nhập hoặc dán văn bản rồi nhấn Mã hóa. Mỗi byte UTF-8 được viết thành 8 chữ số nhị phân cách nhau bằng một khoảng trắng, nên A thành 01000001.",
    },
    {
      question: "Chuyển nhị phân sang văn bản có dùng được với ký tự UTF-8 không?",
      answer:
        "Có. Mã hóa dùng UTF-8, nên é thành 11000011 10101001 và 中 thành ba byte, còn giải mã đọc lại UTF-8. Các byte không phải UTF-8 hợp lệ sẽ báo lỗi thay vì tạo ra văn bản bị méo ký tự.",
    },
  ],
};
