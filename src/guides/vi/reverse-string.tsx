import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Đảo ngược chuỗi: lật ngược văn bản trực tuyến",
  features: [
    "Đảo ngược văn bản theo từng ký tự ngay khi bạn gõ",
    "Emoji, cờ và chữ có dấu được giữ nguyên vẹn",
    "Hoạt động với văn bản nhiều dòng",
    "Hoán đổi văn bản đã đảo ngược trở lại ô đầu vào",
    "Đếm số ký tự và số từ của đầu vào",
    "Sao chép văn bản đã đảo ngược chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Đảo ngược bất kỳ văn bản nào">
        <P>
          Gõ hoặc dán vào <strong>Văn bản đầu vào</strong> và phiên bản đảo ngược sẽ hiện trong{" "}
          <strong>Văn bản đảo ngược</strong> ngay khi bạn gõ, kèm nút sao chép. Không cần nhấn nút
          nào cả. Bên dưới hai ô, <strong>Ký tự</strong> và <strong>Từ</strong> hiển thị số đếm của
          đầu vào.
        </P>
        <Pre label="Văn bản đầu vào → Văn bản đảo ngược">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Ở đây <strong>Ký tự</strong> hiển thị 13 và <strong>Từ</strong> hiển thị 2. Từ được đếm
          là các đoạn văn bản ngăn cách bởi dấu cách, tab hoặc ngắt dòng, nên dấu câu vẫn thuộc về
          từ mà nó dính vào.
        </P>
        <List>
          <Item>
            <strong>Hoán đổi Đầu vào/Kết quả</strong> sao chép văn bản đã đảo ngược vào ô đầu vào,
            và như vậy nó lại được đảo ngược một lần nữa. Hoán đổi <C>stressed</C> sẽ cho{" "}
            <C>desserts</C> ở ô đầu vào và <C>stressed</C> trở lại ở ô kết quả. Nút bị vô hiệu hóa
            khi chưa có gì để hoán đổi.
          </Item>
          <Item>
            <strong>Đặt lại</strong> xóa đầu vào, kéo theo cả kết quả và các số đếm.
          </Item>
        </List>
      </Section>

      <Section title="Những gì được đảo ngược">
        <P>
          Toàn bộ đầu vào được đảo ngược như một chuỗi duy nhất, bao gồm cả dấu cách, dấu câu và
          ngắt dòng. Điều đó có nghĩa là thứ tự các dòng bị lật cùng với các chữ cái bên trong, và
          thứ tự các từ cũng bị lật. Công cụ không đảo thứ tự từ mà vẫn giữ từng từ đọc được.
        </P>
        <Table
          caption="Ví dụ về văn bản đảo ngược"
          head={["Văn bản đầu vào", "Văn bản đảo ngược", "Ghi chú"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Dấu câu và dấu cách cũng di chuyển"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Palindrome: cùng các chữ cái, dấu cách rơi vào chỗ khác"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Semordnilap: đọc ngược thành một từ khác"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "Dòng thứ hai lên trước"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Đảo theo từng ký tự, không theo từng byte"],
          ]}
        />
        <P>
          Hàng cuối cùng quan trọng với dữ liệu hex. Đảo ngược <C>0x1234</C> theo từng ký tự cho
          ra <C>4321x0</C>, đây không phải là hoán đổi byte: các byte <C>12 34</C> theo thứ tự
          ngược là <C>34 12</C>. Nếu bạn đang chuyển đổi giữa big-endian và little-endian, hãy đảo
          các byte theo từng cặp chữ số hex.
        </P>
      </Section>

      <Section title="Emoji và chữ có dấu">
        <P>
          Công cụ đảo ngược các cụm grapheme (grapheme cluster), tức là những đơn vị mà người đọc
          nhìn thấy như một ký tự, theo các quy tắc{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">phân đoạn văn bản Unicode</Ext>. Nhiều
          ký tự được lưu dưới dạng nhiều hơn một code unit, và việc đảo ngược các code unit thô sẽ
          làm chúng vỡ ra. Giữ nguyên các cụm có nghĩa là:
        </P>
        <List>
          <Item>
            <strong>Emoji được giữ nguyên vẹn.</strong> <C>a😀b</C> đảo thành <C>b😀a</C>. Cờ,
            emoji gia đình được ghép bằng ký tự nối và emoji có tông màu da đều là một cụm, nên{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> thành <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Dấu vẫn nằm trên chữ cái của nó.</strong> Nếu <C>café</C> được gõ thành{" "}
            <C>e</C> cộng với dấu kết hợp U+0301, dấu sẽ di chuyển cùng <C>e</C> và kết quả là{" "}
            <C>éfac</C>, giống hệt với <C>é</C> dựng sẵn (U+00E9).
          </Item>
          <Item>
            <strong>Ký tự đếm đúng những gì bạn thấy.</strong> Một emoji được tính là 1, nên{" "}
            <C>a😀b</C> hiển thị 3 và <C>🇹🇷 👨‍👩‍👧 👍🏽</C> hiển thị 5, tính cả dấu cách.
          </Item>
        </List>
        <P>
          Để làm điều tương tự trong code của bạn, hãy tách văn bản bằng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          thay vì <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: đảo ngược theo cụm grapheme">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Khi nào văn bản đảo ngược hữu ích">
        <List>
          <Item>Kiểm tra xem một từ hay cụm từ có phải là palindrome hay không.</Item>
          <Item>Tạo chuỗi kiểm thử cho parser, chỉ mục tìm kiếm và thủ tục sắp xếp.</Item>
          <Item>Câu đố, trò chơi chữ và hiệu ứng chữ soi gương đơn giản.</Item>
        </List>
        <P>
          Đảo ngược không phải là mã hóa hay làm rối: ai cũng có thể hoàn tác bằng chính công cụ
          này.
        </P>
      </Section>

      <Section title="Công cụ văn bản liên quan">
        <P>
          Với một phép biến đổi chữ cái đơn giản khác, hãy thử{" "}
          <ToolLink id="rot13" locale="vi">
            mật mã ROT13
          </ToolLink>
          . Để xem các code unit và chuỗi escape phía sau một emoji hay chữ có dấu, hãy dùng{" "}
          <ToolLink id="unicode-escape" locale="vi">
            bộ mã hóa escape Unicode
          </ToolLink>{" "}
          hoặc{" "}
          <ToolLink id="hex-text" locale="vi">
            bộ mã hóa hex
          </ToolLink>
          . Để đổi kiểu chữ hoa thường, hãy dùng{" "}
          <ToolLink id="case-converter" locale="vi">
            bộ chuyển đổi kiểu chữ
          </ToolLink>
          , còn để thống kê từ, câu và thời gian đọc thì dùng{" "}
          <ToolLink id="text-analyzer" locale="vi">
            trình phân tích văn bản
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Văn bản được đảo ngược trong trình duyệt của bạn ngay khi bạn gõ. Công cụ không gửi đầu
          vào của bạn qua bất kỳ yêu cầu mạng nào và không lưu trữ nó.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để đảo ngược chuỗi trực tuyến?",
      answer:
        "Gõ hoặc dán văn bản vào Văn bản đầu vào. Phiên bản đảo ngược hiện ngay trong Văn bản đảo ngược, kèm nút sao chép. Hoán đổi Đầu vào/Kết quả đưa kết quả trở lại ô đầu vào.",
    },
    {
      question: "Công cụ đảo ngược từ hay chữ cái?",
      answer:
        "Chữ cái. Toàn bộ văn bản được đảo ngược theo từng ký tự, kể cả dấu cách và ngắt dòng, nên cả các chữ cái bên trong mỗi từ lẫn thứ tự các từ đều bị lật.",
    },
    {
      question: "Công cụ có hoạt động với emoji và chữ có dấu không?",
      answer:
        "Có. Công cụ đảo ngược các cụm grapheme thay vì các code unit UTF-16, nên emoji, cờ, tông màu da và chữ cái có dấu kết hợp đều được giữ nguyên vẹn. a😀b đảo thành b😀a, và emoji được tính là một ký tự.",
    },
    {
      question: "Làm sao kiểm tra một từ có phải là palindrome không?",
      answer:
        "Dán nó vào và so sánh đầu vào với văn bản đảo ngược: racecar đảo thành racecar. Với cụm từ, hãy bỏ dấu cách, dấu câu và đưa về cùng một kiểu chữ trước, vì văn bản được đảo đúng như khi viết, nên never odd or even sẽ trở thành neve ro ddo reven.",
    },
  ],
};
