import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình dịch mã Morse có âm thanh",
  features: [
    "Dịch văn bản sang mã Morse",
    "Giải mã mã Morse sang văn bản",
    "Chữ cái, chữ số và 18 dấu câu",
    "Phát mã Morse dưới dạng âm 600 Hz",
    "Bảng tra cứu A-Z và 0-9 tích hợp sẵn",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Dịch văn bản sang mã Morse và ngược lại">
        <P>
          Chọn <strong>Văn bản sang Morse</strong> hoặc <strong>Morse sang văn bản</strong>, gõ
          hoặc dán đầu vào rồi nhấn <strong>Chuyển sang Morse</strong> hoặc{" "}
          <strong>Chuyển sang văn bản</strong>. Kết quả hiện bên dưới kèm nút sao chép.{" "}
          <strong>Đặt lại</strong> xóa đầu vào, kết quả và dừng mọi âm thanh đang phát. Bên dưới
          công cụ, <strong>Bảng tra cứu mã Morse</strong> liệt kê mã cho A đến Z và 0 đến 9.
        </P>
        <Pre label="Văn bản sang Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          Kết quả dùng <C>.</C> cho dấu chấm và <C>-</C> cho dấu gạch, một dấu cách giữa các chữ
          cái và <C>/</C> giữa các từ. Chữ hoa và chữ thường cho ra cùng một mã, vì Morse không
          phân biệt hoa thường.
        </P>
        <P>
          Ngắt dòng được giữ lại. Mỗi dòng được dịch riêng, nên văn bản trên nhiều dòng sẽ cho mã
          Morse trên đúng số dòng đó, và giải mã đoạn Morse đó sẽ khôi phục các ngắt dòng:
        </P>
        <Pre label="Hai dòng">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Giải mã mã Morse">
        <P>
          Hãy viết mã theo cùng cách: chấm và gạch, một dấu cách giữa các chữ cái và <C>/</C>{" "}
          giữa các từ. Hai dấu cách liên tiếp cũng được tính là khoảng cách giữa các từ, và mỗi
          dòng Morse giải mã thành một dòng văn bản. Văn bản giải mã ra được viết hoa.
        </P>
        <Table
          caption="Ví dụ giải mã"
          head={["Đầu vào mã Morse", "Kết quả văn bản"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Mã nào không khớp với ký tự nào sẽ hiện thành <C>?</C>, giúp dễ tìm lỗi gõ. Chỉ dấu
          chấm và dấu gạch nối ASCII mới được đọc là chấm và gạch. Mã sao chép từ trang dùng dấu
          chấm tròn <C>•</C> hay dấu trừ <C>−</C>, hoặc ngăn cách chữ cái bằng <C>|</C>, sẽ giải
          mã thành <C>?</C>; hãy thay các ký tự đó trước.
        </P>
      </Section>

      <Section title="Các ký tự được hỗ trợ">
        <P>
          Trình dịch biết 26 chữ cái, 10 chữ số và 18 dấu câu:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Chữ cái, chữ số và phần lớn dấu câu
          tuân theo tiêu chuẩn quốc tế{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>. Một
          vài ký hiệu, như <C>!</C>, <C>$</C>, <C>_</C> và <C>;</C>, không có trong khuyến nghị đó
          nhưng được giới vô tuyến nghiệp dư dùng rộng rãi.
        </P>
        <Table
          caption="Một số mã dấu câu"
          head={["Ký tự", "Mã", "Ký tự", "Mã"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Khi mã hóa, các ký tự ngoài tập này bị bỏ qua mà không có cảnh báo:</P>
        <List>
          <Item>
            Chữ có dấu, hệ chữ viết khác và ký hiệu như <C>#</C> bị loại bỏ, nhưng dấu cách xung
            quanh chúng vẫn tạo ra khoảng cách giữa các từ: <C># ok</C> thành{" "}
            <C>/ --- -.-</C>.
          </Item>
          <Item>
            Prosign (tín hiệu thủ tục) không được hỗ trợ. <C>SOS</C> được mã hóa thành ba chữ cái
            có khoảng cách, <C>... --- ...</C>, trong khi điện báo viên gửi nó thành một tín hiệu
            liền mạch.
          </Item>
        </List>
      </Section>

      <Section title="Nghe mã Morse">
        <P>
          Sau khi chuyển văn bản sang Morse, nhấn <strong>Phát âm thanh</strong> để nghe; trong
          lúc phát, nút đổi thành <strong>Dừng âm thanh</strong>. Âm thanh được tạo trong trình
          duyệt bằng Web Audio API dưới dạng sóng sin 600 Hz:
        </P>
        <List>
          <Item>một chấm kéo dài 80 ms và một gạch 240 ms, dài gấp ba lần;</Item>
          <Item>khoảng nghỉ giữa các chấm và gạch trong một chữ cái là 80 ms (1 đơn vị);</Item>
          <Item>
            khoảng nghỉ giữa các chữ cái là 240 ms (3 đơn vị) và giữa các từ là 560 ms (7 đơn
            vị). Một ngắt dòng được phát như khoảng cách giữa các từ.
          </Item>
        </List>
        <P>
          Đây là các thời lượng chuẩn, và một chấm 80 ms tương ứng với tốc độ 15 từ mỗi phút theo
          chuẩn PARIS thông dụng, nên phần phát âm thanh cũng dùng được để luyện nhịp.
        </P>
      </Section>

      <Section title="Cấu trúc của mã Morse">
        <P>
          Mã Morse gán mã ngắn cho những chữ cái hay gặp: <C>E</C> là một chấm duy nhất và{" "}
          <C>T</C> là một gạch duy nhất, còn chữ hiếm hơn như <C>Q</C> (<C>--.-</C>) cần bốn phần
          tử. Thời lượng mang phần ý nghĩa còn lại: một gạch dài bằng ba chấm, khoảng cách bên
          trong một chữ cái bằng một chấm, giữa các chữ cái bằng ba chấm và giữa các từ bằng bảy
          chấm. Mã Morse dạng viết thay các khoảng cách đó bằng dấu cách và dấu gạch chéo.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Cả việc dịch lẫn âm thanh đều chạy trong trình duyệt của bạn. Công cụ không gửi gì qua
          mạng và không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="vi">
              Bộ chuyển nhị phân sang văn bản
            </ToolLink>{" "}
            cho một loại mã khác cũng gồm hai ký hiệu.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="vi">
              Bộ mã hóa ROT13
            </ToolLink>{" "}
            cho phép thay thế chữ cái đơn giản.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="vi">
              Bộ tạo ASCII art
            </ToolLink>{" "}
            cho các banner chữ cỡ lớn.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để dịch văn bản sang mã Morse?",
      answer:
        "Chọn Văn bản sang Morse, gõ văn bản rồi nhấn Chuyển sang Morse. Các chữ cái được ngăn cách bằng dấu cách và các từ bằng dấu gạch chéo, ví dụ SOS thành ... --- ...",
    },
    {
      question: "Làm thế nào để giải mã mã Morse?",
      answer:
        "Chọn Morse sang văn bản, nhập chấm và gạch với một dấu cách giữa các chữ cái và một dấu gạch chéo giữa các từ, rồi nhấn Chuyển sang văn bản. Mã không xác định hiện thành dấu chấm hỏi.",
    },
    {
      question: "Trình dịch có giữ ngắt dòng không?",
      answer:
        "Có. Mỗi dòng được dịch riêng, nên Hello và World trên hai dòng thành .... . .-.. .-.. --- và .-- --- .-. .-.. -.. trên hai dòng, và giải mã lại cho HELLO và WORLD trên hai dòng.",
    },
    {
      question: "Tôi có thể nghe mã Morse không?",
      answer:
        "Có. Sau khi chuyển văn bản sang Morse, nhấn Phát âm thanh. Mã được phát dưới dạng âm 600 Hz với chấm dài 80 ms, khoảng 15 từ mỗi phút, với các khoảng nghỉ chuẩn dài 1, 3 và 7 chấm. Dừng âm thanh sẽ kết thúc việc phát.",
    },
    {
      question: "Những ký tự nào được hỗ trợ?",
      answer:
        "Các chữ cái A đến Z, chữ số 0 đến 9 và 18 dấu câu: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Các ký tự khác, như chữ có dấu, bị bỏ qua khi mã hóa, còn ngắt dòng thì được giữ lại.",
    },
  ],
};
