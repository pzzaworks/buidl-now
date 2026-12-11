import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo gradient CSS: gradient tuyến tính và xuyên tâm",
  features: [
    "Gradient tuyến tính với góc từ 0 đến 360 độ",
    "Gradient xuyên tâm hình tròn, đặt ở chính giữa",
    "2 đến 5 điểm màu, mỗi điểm có bộ chọn màu, ô nhập văn bản và thanh trượt vị trí",
    "Gradient hai màu ngẫu nhiên với góc ngẫu nhiên",
    "Xem trước trực tiếp",
    "Sao chép dưới dạng khai báo background, giá trị thuần hoặc khai báo background-image",
  ],
  body: (
    <>
      <Section title="Tạo một gradient CSS">
        <P>
          Chọn <strong>Tuyến tính</strong> hoặc <strong>Xuyên tâm</strong> trong{" "}
          <strong>Loại gradient</strong>. Với gradient tuyến tính, kéo thanh trượt{" "}
          <strong>Góc</strong> để đặt hướng. Trong <strong>Điểm màu</strong>, mỗi điểm có một bộ
          chọn màu, một ô nhập văn bản cho màu và một thanh trượt cho vị trí của nó từ 0% đến
          100%. <strong>Xem trước gradient</strong> cập nhật ngay khi bạn thay đổi bất cứ thứ gì.
        </P>
        <P>
          <strong>Thêm điểm màu</strong> thêm một màu ngẫu nhiên ở 50%, tối đa năm điểm, và nút{" "}
          <strong>Xóa</strong> xuất hiện trên mỗi điểm khi có nhiều hơn hai điểm.{" "}
          <strong>Tạo gradient ngẫu nhiên</strong> thay toàn bộ điểm màu bằng hai màu ngẫu nhiên ở
          0% và 100% và chọn một góc ngẫu nhiên; nó không thay đổi loại gradient.
        </P>
        <P>Công cụ khởi đầu với gradient này, hiển thị ở ba dạng sẵn sàng để sao chép:</P>
        <Pre label="Mã CSS / Giá trị thuộc tính CSS / Background Image">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Nên sao chép đầu ra nào">
        <Table
          caption="Ba trường đầu ra"
          head={["Trường", "Dùng khi"]}
          rows={[
            [
              "Mã CSS",
              <>
                Bạn muốn phần thân quy tắc hoàn chỉnh. <C>background</C> là thuộc tính viết tắt, nên
                nó cũng đặt lại <C>background-color</C>, <C>background-size</C> và các thuộc tính
                background khác đã đặt trước đó trên phần tử.
              </>,
            ],
            [
              "Giá trị thuộc tính CSS",
              "Bạn cần giá trị thuần: một custom property, một style object trong JavaScript, hoặc một mask hay border-image.",
            ],
            [
              "Background Image",
              <>
                Bạn muốn giữ một <C>background-color</C> dự phòng hoặc các thiết lập background
                khác trên cùng phần tử.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Góc, điểm màu và hình dạng xuyên tâm">
        <P>
          Gradient được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . Với <C>linear-gradient</C>, <C>0deg</C> hướng lên trên và góc quay theo chiều kim đồng
          hồ, nên <C>90deg</C> chạy từ trái sang phải, <C>180deg</C> từ trên xuống dưới và{" "}
          <C>270deg</C> từ phải sang trái. <C>360deg</C> có cùng hướng với <C>0deg</C>.
        </P>
        <P>
          Các điểm màu được viết theo thứ tự vị trí, bất kể thứ tự của chúng trong danh sách. Thêm
          một điểm rồi dời điểm đầu tiên tới 80% sẽ cho ra:
        </P>
        <Pre label="Điểm màu sắp xếp theo vị trí">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Giữa hai điểm màu, trình duyệt pha trộn các màu. Khi hai điểm có cùng vị trí, màu đổi
          ngay tại đó mà không pha trộn, và đó là cách tạo sọc hoặc cạnh sắc nét.
        </P>
        <P>
          Loại Xuyên tâm luôn ghi <C>radial-gradient(circle, ...)</C>: một hình tròn ở chính giữa
          phần tử, lan rộng tới góc xa nhất, đúng kích thước mặc định của CSS. Với các điểm màu mặc
          định, kết quả là <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>. Để có hình
          elip, tâm lệch hoặc kích thước khác, hãy sửa giá trị đã sao chép, ví dụ{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Nhập màu">
        <P>
          Ô văn bản của mỗi điểm màu nhận bốn dạng HEX của CSS: <C>#rgb</C>, <C>#rgba</C>,{" "}
          <C>#rrggbb</C> và <C>#rrggbbaa</C>. Mã được ghi vào CSS đúng như bạn gõ, nên{" "}
          <C>#f00</C> cho ra <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, và dấu{" "}
          <C>#</C> bị thiếu sẽ được tự thêm vào. Các dạng có alpha tạo ra điểm màu trong suốt:{" "}
          <C>#667eea00</C> là màu mặc định đầu tiên ở trạng thái hoàn toàn trong suốt, rất tiện để
          làm hình ảnh mờ dần vào trang.
        </P>
        <P>
          Mọi giá trị khác, như mã năm chữ số <C>#66eea</C>, tên màu như <C>tomato</C> hay một giá
          trị <C>rgb()</C>, sẽ hiển thị lỗi dưới điểm màu đó và để trống ba trường đầu ra cho đến
          khi được sửa. Chỉ một màu không hợp lệ cũng khiến trình duyệt bỏ cả khai báo, nên công
          cụ không bao giờ đưa CSS như vậy ra để sao chép. Hãy chuyển các định dạng khác sang HEX
          bằng{" "}
          <ToolLink id="color-converter" locale="vi">
            trình chuyển đổi màu
          </ToolLink>
          . Bộ chọn màu hiển thị phần RGB của mã và bỏ qua alpha.
        </P>
      </Section>

      <Section title="Lỗi thường gặp">
        <List>
          <Item>
            <strong>Gradient trong <C>background-color</C>.</strong> Gradient là một hình ảnh, nên
            nó chỉ hoạt động trong <C>background</C> hoặc <C>background-image</C> (và các thuộc
            tính hình ảnh khác), không bao giờ trong <C>background-color</C>.
          </Item>
          <Item>
            <strong>Chữ đặt trên gradient.</strong> Độ tương phản thay đổi dọc theo gradient. Hãy
            kiểm tra rằng chữ vẫn dễ đọc trên cả hai màu ở hai đầu, chứ không chỉ ở giữa.
          </Item>
          <Item>
            <strong>Mong đợi nhiều tùy chỉnh hơn.</strong> Không có tùy chọn lặp lại (repeating)
            hay conic và không có góc cho gradient xuyên tâm. Đó đều là CSS hợp lệ, nhưng bạn cần
            tự sửa giá trị đã sao chép.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Cần các màu hợp nhau? Hãy bắt đầu với{" "}
          <ToolLink id="color-palette-generator" locale="vi">
            trình tạo bảng màu
          </ToolLink>
          , hoặc chuyển màu giữa HEX, RGB và HSL bằng{" "}
          <ToolLink id="color-converter" locale="vi">
            trình chuyển đổi màu
          </ToolLink>
          . Để hoàn thiện một thẻ hay nút, hãy thêm chiều sâu bằng{" "}
          <ToolLink id="box-shadow-generator" locale="vi">
            trình tạo box-shadow
          </ToolLink>{" "}
          và bo góc bằng{" "}
          <ToolLink id="border-radius-generator" locale="vi">
            trình tạo border-radius
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Gradient được ghép thành một chuỗi và được trình duyệt của bạn hiển thị xem trước. Công
          cụ không gửi yêu cầu mạng nào và không lưu trữ gì; tải lại trang sẽ đưa gradient mặc định
          trở lại.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tạo một gradient CSS?",
      answer:
        "Chọn Tuyến tính hoặc Xuyên tâm, đặt góc nếu là gradient tuyến tính, rồi chọn màu và vị trí cho các điểm màu. Sao chép kết quả từ Mã CSS, Giá trị thuộc tính CSS hoặc Background Image.",
    },
    {
      question: "Một gradient ở đây có thể có bao nhiêu điểm màu?",
      answer:
        "Từ 2 đến 5. Thêm điểm màu thêm một màu ngẫu nhiên ở 50%, và mỗi điểm có thể bị xóa khi có nhiều hơn hai điểm.",
    },
    {
      question: "Góc của gradient CSS hướng về phía nào?",
      answer:
        "0deg hướng lên trên và góc quay theo chiều kim đồng hồ, nên 90deg chạy từ trái sang phải và 180deg từ trên xuống dưới.",
    },
    {
      question: "Nên dùng background hay background-image cho gradient?",
      answer:
        "Cả hai đều được. background là thuộc tính viết tắt, đồng thời đặt lại các thuộc tính background khác như background-color. Hãy dùng background-image khi bạn muốn giữ màu dự phòng hoặc các thiết lập background khác trên phần tử.",
    },
    {
      question: "Tôi có thể nhập những định dạng màu nào vào một điểm màu?",
      answer:
        "Mã HEX ở bất kỳ dạng nào trong bốn dạng CSS: #rgb, #rgba, #rrggbb hoặc #rrggbbaa. Các giá trị khác, như tên màu hoặc mã HEX năm chữ số, sẽ hiển thị lỗi và các trường đầu ra để trống cho đến khi màu được sửa, nên bạn không bao giờ sao chép phải một gradient mà trình duyệt sẽ bỏ qua.",
    },
  ],
};
