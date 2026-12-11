import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Công cụ giải mã và mã hóa ROT13",
  features: [
    "Giải mã văn bản ROT13",
    "Mã hóa văn bản bằng ROT13",
    "Giữ nguyên chữ hoa và chữ thường",
    "Không thay đổi chữ số, dấu câu, khoảng trắng và ngắt dòng",
    "Sao chép kết quả chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Giải mã hoặc mã hóa ROT13">
        <P>
          Dán văn bản của bạn và nhấn <strong>Chuyển đổi (ROT13)</strong>. Cùng một nút vừa giải
          mã vừa mã hóa, vì áp dụng ROT13 hai lần sẽ trả lại văn bản gốc: <C>Uryyb</C> biến thành{" "}
          <C>Hello</C>, và <C>Hello</C> biến thành <C>Uryyb</C>.
        </P>
        <P>
          Chỉ 26 chữ cái Latinh A-Z và a-z được dịch chuyển. Mỗi chữ dịch đi 13 vị trí và giữ
          nguyên kiểu hoa hay thường. Chữ số, dấu câu, khoảng trắng và ngắt dòng vẫn nằm nguyên
          chỗ cũ, các chữ có dấu và hệ chữ viết khác cũng vậy: <C>café</C> thành <C>pnsé</C>. Quá
          trình chuyển đổi chạy ngay trong trình duyệt; công cụ không gửi đi hay lưu trữ văn bản
          của bạn.
        </P>
      </Section>

      <Section title="ROT13 hoạt động như thế nào">
        <P>
          ROT13 nghĩa là “xoay 13 vị trí”. Hãy viết bảng chữ cái thành một vòng tròn rồi thay mỗi
          chữ bằng chữ đứng sau nó 13 bước. Vì bảng chữ cái có 26 chữ, 13 đúng bằng nửa vòng, nên
          A và N đổi chỗ cho nhau, B và O đổi chỗ cho nhau, và cứ thế tiếp tục:
        </P>
        <Table
          caption="Bảng thay thế ROT13"
          head={["Chữ cái", "Thành", "Chữ cái", "Thành"]}
          rows={alphabetRows}
        />
        <P>
          Chữ thường cũng theo đúng bảng này. Một ví dụ cụ thể: <C>Hello, World!</C> thành{" "}
          <C>Uryyb, Jbeyq!</C>. H chuyển thành U, e thành r, cả hai chữ l thành y, o thành b, còn
          dấu phẩy, khoảng trắng và dấu chấm than được giữ nguyên.
        </P>
      </Section>

      <Section title="Cách nhận biết văn bản ROT13">
        <P>
          ROT13 giữ nguyên độ dài từ, khoảng cách và dấu câu, nên văn bản tiếng Anh trông vẫn như
          những câu bình thường, chỉ có cách viết kỳ lạ. Hãy để ý các dấu hiệu sau:
        </P>
        <List>
          <Item>
            Những từ ngắn lặp đi lặp lại: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Một dòng như <C>Gur dhvpx oebja sbk</C> giải mã thành{" "}
            <C>The quick brown fox</C>.
          </Item>
          <Item>Chính cái tên được mã hóa: <C>EBG13</C> là ROT13.</Item>
          <Item>
            Số và ký hiệu có nghĩa trong khi chữ cái thì không, chẳng hạn ngày tháng, giá tiền hay
            cấu trúc URL bao quanh những từ không đọc được.
          </Item>
          <Item>
            Chữ cái đôi ở những chỗ lạ: “ll” trong tiếng Anh thành <C>yy</C> và “ee” thành{" "}
            <C>rr</C>.
          </Item>
        </List>
        <P>
          Nếu không chắc, hãy chuyển đổi một lần. ROT13 thật sẽ lập tức thành văn bản đọc được;
          còn lại thì vẫn lộn xộn.
        </P>
      </Section>

      <Section title="ROT13, mật mã Caesar và ROT47">
        <P>
          ROT13 là một mật mã Caesar với độ dịch cố định là 13. Một{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">mật mã Caesar</Ext> tổng quát có
          thể dùng bất kỳ độ dịch nào từ 1 đến 25, và khi đó việc giải mã cần độ dịch ngược lại.
          Chỉ có 13 là phép nghịch đảo của chính nó, vì vậy ở đây một nút là đủ.
        </P>
        <P>
          ROT47 xoay 94 ký tự ASCII in được từ <C>!</C> (33) đến <C>~</C> (126) đi 47 vị trí, nên
          chữ số và dấu câu cũng thay đổi. ROT5 chỉ xoay các chữ số 0-9 đi 5 vị trí, còn ROT18 kết
          hợp ROT13 cho chữ cái với ROT5 cho chữ số. Công cụ này chỉ làm ROT13: chữ số và ký hiệu
          được giữ nguyên.
        </P>
      </Section>

      <Section title="ROT13 có phải là mã hóa không?">
        <P>
          Không. Nó không có khóa, và ai cũng có thể đảo ngược nó chỉ trong một bước, nên ROT13
          hoàn toàn không mang lại sự bí mật nào. Nó chỉ che văn bản khỏi một cái liếc qua, và đó
          chính là công dụng của nó: tiết lộ nội dung phim (spoiler) và câu chốt của truyện cười
          trên Usenet, gợi ý cho câu đố và geocache, cùng các thử thách khởi động trong các cuộc
          thi CTF.
        </P>
        <P>
          Để bảo vệ dữ liệu, hãy dùng mã hóa thật từ một thư viện đã được kiểm chứng. Để lấy dấu
          vân tay hoặc so sánh dữ liệu mà không cần lưu nó, hãy dùng hash, ví dụ với{" "}
          <ToolLink id="hash-generator" locale="vi">
            bộ tạo hash
          </ToolLink>
          . Với các kiểu mã hóa vui khác, hãy thử{" "}
          <ToolLink id="morse-code" locale="vi">
            trình dịch mã Morse
          </ToolLink>{" "}
          hoặc{" "}
          <ToolLink id="binary-text" locale="vi">
            bộ giải mã nhị phân
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Ví dụ">
        <Table
          caption="Ví dụ ROT13"
          head={["Trường hợp", "Đầu vào", "Đầu ra"]}
          rows={[
            ["Văn bản đơn giản", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Có số và ký hiệu", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Chuyển đổi hai lần trả về bản gốc", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để giải mã ROT13?",
      answer:
        "Dán văn bản ROT13 và nhấn Chuyển đổi (ROT13). Giải mã và mã hóa là cùng một thao tác, nên kết quả là văn bản gốc, ví dụ Uryyb, Jbeyq! thành Hello, World!.",
    },
    {
      question: "Tại sao hai lần mã hóa ROT13 lại triệt tiêu nhau?",
      answer:
        "Bảng chữ cái có 26 chữ và ROT13 dịch đi 13, nên hai lần dịch cộng lại thành 26, tức một vòng trọn vẹn về lại chữ ban đầu. Điều đó khiến ROT13 là phép nghịch đảo của chính nó.",
    },
    {
      question: "ROT13 khác mật mã Caesar ở điểm nào?",
      answer:
        "ROT13 là mật mã Caesar với độ dịch cố định là 13. Mật mã Caesar có thể dùng bất kỳ độ dịch nào, và chỉ độ dịch 13 mới giải mã được bằng chính bước đã dùng để mã hóa.",
    },
    {
      question: "Làm sao nhận biết văn bản ROT13?",
      answer:
        "Hãy tìm độ dài từ và dấu câu bình thường nhưng cách viết kỳ lạ, cùng các từ thông dụng như gur (the), naq (and) và vf (is). Chuyển đổi một lần là rõ: ROT13 thật sẽ thành văn bản đọc được.",
    },
    {
      question: "ROT13 có an toàn không?",
      answer:
        "Không. Nó không có khóa và ai cũng có thể đảo ngược ngay lập tức. Hãy dùng nó để che spoiler hoặc đáp án câu đố, đừng bao giờ dùng để bảo vệ mật khẩu hay dữ liệu riêng tư.",
    },
    {
      question: "ROT47 là gì?",
      answer:
        "ROT47 xoay toàn bộ 94 ký tự ASCII in được từ ! đến ~ đi 47 vị trí, nên ngoài chữ cái thì chữ số và ký hiệu cũng thay đổi. Công cụ này chỉ áp dụng ROT13 và giữ nguyên chữ số cùng ký hiệu.",
    },
  ],
};
