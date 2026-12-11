import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi màu: HEX, RGB, HSL và HSV",
  features: [
    "Chuyển HEX, RGB, HSL hoặc tên màu CSS sang cả bốn định dạng",
    "HEX 3, 4, 6 và 8 chữ số, rgba() và hsla() có độ trong suốt",
    "Cú pháp CSS phân tách bằng dấu phẩy hoặc khoảng trắng, giá trị thập phân",
    "Đầu ra HSV cho các công cụ thiết kế",
    "Ô xem trước màu trực tiếp",
    "Sao chép từng định dạng chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Chuyển đổi màu giữa các định dạng">
        <P>
          Nhập hoặc dán một màu vào <strong>Nhập màu</strong> và nhấn{" "}
          <strong>Chuyển đổi</strong>. Công cụ hiển thị ô <strong>Xem trước màu</strong> và cùng
          màu đó ở dạng <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong> và{" "}
          <strong>HSV</strong>, mỗi dạng có nút sao chép riêng. <strong>Đặt lại</strong> xóa ô
          nhập và các kết quả.
        </P>
        <P>Đầu vào có thể là bất kỳ dạng màu CSS nào sau đây:</P>
        <List>
          <Item>
            <strong>HEX</strong> với 3, 4, 6 hoặc 8 chữ số, có hoặc không có <C>#</C>, viết hoa
            hay viết thường đều được. Các dạng ngắn lặp lại từng chữ số, nên <C>#F53</C> là{" "}
            <C>#FF5533</C>, còn chữ số thứ tư hoặc hai chữ số cuối là kênh alpha.
          </Item>
          <Item>
            <strong>RGB</strong> ở dạng <C>rgb()</C> hoặc <C>rgba()</C>, với các kênh từ 0 đến 255
            hoặc dạng phần trăm. Cả cú pháp dấu phẩy <C>rgb(255, 87, 51)</C> lẫn cú pháp khoảng
            trắng hiện đại <C>rgb(255 87 51 / 50%)</C> đều dùng được, chữ hoa chữ thường được bỏ
            qua và cho phép số thập phân như <C>rgb(127.5, 0, 0)</C>.
          </Item>
          <Item>
            <strong>HSL</strong> ở dạng <C>hsl()</C> hoặc <C>hsla()</C>, với hue tính bằng độ
            (hoặc kèm đơn vị <C>deg</C>, <C>rad</C>, <C>grad</C> hay <C>turn</C>), còn saturation
            và lightness từ 0 đến 100. Dấu phần trăm là tùy chọn và cho phép số thập phân.
          </Item>
          <Item>
            <strong>Tên màu</strong>: 148 màu có tên của CSS, như <C>red</C>, <C>tomato</C> hay{" "}
            <C>RebeccaPurple</C>, cùng với <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Đầu vào #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Các hàm <C>rgb()</C> và <C>hsl()</C> được tìm ở bất kỳ đâu trong văn bản, nên bạn có
          thể dán cả một khai báo CSS: <C>color: rgb(1, 2, 3);</C> được chuyển thành{" "}
          <C>#010203</C>. Đầu ra HEX luôn viết hoa và có <C>#</C> ở đầu, còn <C>red</C> cho ra{" "}
          <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="Giải thích HEX, RGB, HSL và HSV">
        <P>
          Cả bốn định dạng đều mô tả cùng các màu sRGB, không gian màu mà web dùng mặc định.
          Chúng khác nhau ở cách chia một màu thành các con số:
        </P>
        <Table
          caption="Các định dạng màu và ý nghĩa các con số của chúng"
          head={["Định dạng", "Ví dụ", "Các con số", "Công dụng thường gặp"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Đỏ, lục, lam, mỗi kênh hai chữ số hex (00 đến FF)", "CSS, bàn giao thiết kế, hướng dẫn thương hiệu"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Đỏ, lục, lam từ 0 đến 255", "CSS, canvas, thư viện xử lý ảnh"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Góc hue, saturation, lightness", "Theme CSS, các biến thể sáng hơn hoặc tối hơn"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Góc hue, saturation, value (độ sáng)", "Bộ chọn màu trong ứng dụng thiết kế và vẽ"],
          ]}
        />
        <P>
          HEX và RGB là cùng các con số ở hệ cơ số khác nhau: <C>62</C> hex là 98, <C>7E</C> là
          126 và <C>EA</C> là 234. HSL và HSV dùng chung hue, một góc trên vòng tròn màu trong đó
          0 là đỏ, 120 là lục và 240 là lam, nhưng đo hai trục còn lại theo cách khác nhau. Trong
          HSL, lightness 50% là màu thuần và 100% là trắng. Trong HSV, value 100% là phiên bản
          sáng nhất của hue, còn màu trắng cần saturation 0%. Đó là lý do <C>#627EEA</C> có
          saturation 76% trong HSL nhưng 58% trong HSV.
        </P>
        <P>
          CSS hỗ trợ trực tiếp HEX, <C>rgb()</C> và <C>hsl()</C>; HSV không phải là hàm CSS, nên
          chỉ dùng nó trong các công cụ yêu cầu định dạng này. Các định dạng được định nghĩa
          trong <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Làm tròn và chuyển đổi hai chiều">
        <P>
          RGB, HSL và HSV được hiển thị dưới dạng số nguyên, đúng như cách chúng thường được viết
          trong CSS, nên <C>rgb(127.5, 0, 0)</C> cho ra <C>rgb(128, 0, 0)</C> và <C>#800000</C>.
          Việc làm tròn chỉ nhỏ nhưng không phải là không mất mát. <C>#FF5733</C> thành{" "}
          <C>hsl(11, 100%, 60%)</C>, và chuyển <C>hsl(11, 100%, 60%)</C> ngược lại cho ra{" "}
          <C>#FF5833</C>, lệch một bậc ở kênh lục. Khi cần một màu thương hiệu chính xác, hãy coi
          giá trị HEX hoặc RGB là nguồn gốc và coi HSL là giá trị suy ra.
        </P>
        <P>
          Khi bạn nhập HSL, ô HSL giữ nguyên các con số của bạn, kể cả phần thập phân, còn HEX,
          RGB và HSV được tính từ chúng: <C>hsl(9.5, 100%, 60%)</C> cho ra <C>#FF5333</C>. Hue là
          một góc, nên nó quay vòng trên vòng tròn màu: <C>hsl(360, 100%, 50%)</C> được hiển thị
          là <C>hsl(0, 100%, 50%)</C> và cho ra <C>#FF0000</C>, còn{" "}
          <C>hsl(0.5turn 100% 50%)</C> là <C>hsl(180, 100%, 50%)</C>. Màu xám không có hue, nên{" "}
          <C>#808080</C> báo hue 0 và saturation 0%.
        </P>
      </Section>

      <Section title="Độ trong suốt">
        <P>
          Khi một màu có kênh alpha nhỏ hơn 1, mọi đầu ra CSS đều giữ nó: HEX có thêm hai chữ số,
          RGB thành <C>rgba()</C> và HSL thành <C>hsla()</C>. HSV không có alpha, nên nó hiển thị
          màu đục. Ô xem trước được vẽ kèm độ trong suốt.
        </P>
        <Pre label="Đầu vào rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> và <C>rgba(255, 87, 51, 0.5)</C> cho cùng một kết quả. Alpha được viết
          dưới dạng số từ 0 đến 1 hoặc phần trăm, còn <C>transparent</C> trở thành{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Các đầu vào bị từ chối">
        <P>
          Đầu vào mà công cụ không đọc được sẽ hiển thị{" "}
          <strong>
            Màu không hợp lệ. Hãy dùng HEX (#RGB, #RRGGBB, có thể kèm alpha), rgb(), rgba(),
            hsl(), hsla() hoặc tên màu CSS.
          </strong>{" "}
          Ô nhập trống sẽ hiển thị <strong>Vui lòng nhập giá trị màu</strong>. Giá trị nằm ngoài
          phạm vi sẽ bị báo lỗi thay vì bị kẹp lại, để một lỗi gõ không âm thầm làm đổi màu:
        </P>
        <Table
          caption="Các đầu vào màu bị từ chối"
          head={["Đầu vào", "Lý do thất bại"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Kênh lớn hơn 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alpha lớn hơn 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturation lớn hơn 100%"],
            [<C key="i">#12345</C>, "Năm chữ số hex"],
            [<C key="i">rgb(1, 2)</C>, "Thiếu kênh"],
          ]}
        />
        <P>
          HSV có thể đọc từ kết quả nhưng không thể nhập làm đầu vào, vì nó không phải là hàm màu
          CSS.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc chuyển đổi chỉ là các phép tính số học thuần bằng JavaScript trong trình duyệt của
          bạn. Công cụ không gửi đầu vào của bạn qua mạng và không lưu trữ nó.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Lấy màu trực tiếp từ ảnh chụp màn hình hoặc logo bằng{" "}
            <ToolLink id="image-color-picker" locale="vi">công cụ chọn màu từ ảnh</ToolLink>.
          </Item>
          <Item>
            Tạo một bộ màu hài hòa bằng{" "}
            <ToolLink id="color-palette-generator" locale="vi">trình tạo bảng màu</ToolLink>, hoặc
            pha trộn hai màu trong{" "}
            <ToolLink id="gradient-generator" locale="vi">trình tạo gradient CSS</ToolLink>.
          </Item>
          <Item>
            Chuyển một kênh đơn lẻ như <C>EA</C> giữa hex và thập phân bằng{" "}
            <ToolLink id="number-base" locale="vi">trình chuyển đổi cơ số</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển HEX sang RGB?",
      answer:
        "Dán mã HEX, có hoặc không có #, rồi nhấn Chuyển đổi. Mỗi cặp chữ số hex là một kênh từ 0 đến 255, nên #FF5733 thành rgb(255, 87, 51). Dạng ngắn #F53 được đọc là #FF5533.",
    },
    {
      question: "HSL và HSV khác nhau như thế nào?",
      answer:
        "Cả hai dùng cùng một góc hue. HSL đo lightness, trong đó 50% là màu thuần và 100% là trắng. HSV đo value, trong đó 100% là dạng sáng nhất của hue. Vì vậy cùng một màu sẽ có số saturation khác nhau: #627EEA là hsl(228, 76%, 65%) và hsv(228, 58%, 92%).",
    },
    {
      question: "Tại sao chuyển HSL ngược về HEX lại cho màu hơi khác?",
      answer:
        "HSL được làm tròn thành số nguyên, nên mất đi một chút độ chính xác. #FF5733 chuyển thành hsl(11, 100%, 60%), và giá trị HSL đó chuyển ngược lại thành #FF5833. Hãy giữ HEX hoặc RGB làm giá trị chính xác.",
    },
    {
      question: "Trình chuyển đổi màu có hỗ trợ alpha, HEX 3 chữ số và tên màu không?",
      answer:
        "Có. Nó đọc HEX 3, 4, 6 và 8 chữ số, rgb(), rgba(), hsl() và hsla() theo cú pháp dấu phẩy hoặc khoảng trắng với số thập phân, cùng 148 tên màu CSS. Màu có alpha được hiển thị dưới dạng HEX 8 chữ số, rgba() và hsla(), nên #FF573380 thành rgba(255, 87, 51, 0.5).",
    },
  ],
};
