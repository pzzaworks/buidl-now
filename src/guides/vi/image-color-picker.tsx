import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Chọn màu từ ảnh: lấy mã HEX và RGB từ một hình ảnh",
  features: [
    "Nhấp vào bất kỳ điểm nào trên hình ảnh để đọc màu của nó",
    "Màu đã chọn ở dạng HEX, RGB và HSL",
    "Trích xuất tối đa 5 màu chủ đạo, gộp các sắc độ tương tự và bỏ qua vùng trong suốt",
    "Sao chép từng giá trị chỉ với một cú nhấp",
    "Hình ảnh tối đa 5MB, được đọc trong trình duyệt và không bao giờ bị tải lên",
  ],
  body: (
    <>
      <Section title="Chọn một màu từ hình ảnh">
        <List ordered>
          <Item>
            Trong <strong>Chọn hình ảnh</strong>, hãy chọn một ảnh chụp màn hình, logo, ảnh chụp
            hoặc mockup từ thiết bị của bạn. Mọi định dạng hình ảnh mà trình duyệt hiển thị được
            đều dùng được, tối đa 5MB.
          </Item>
          <Item>
            Hình ảnh xuất hiện bên dưới <strong>Nhấp vào hình ảnh để chọn màu</strong>, với con
            trỏ hình chữ thập. Hãy nhấp vào điểm bạn muốn.
          </Item>
          <Item>
            <strong>Màu đã chọn</strong> hiển thị một ô màu mẫu và màu đó ở dạng{" "}
            <strong>HEX</strong>, <strong>RGB</strong> và <strong>HSL</strong>, mỗi giá trị có
            một nút sao chép. Nhấp lại vào bất kỳ đâu để thay bằng màu khác.
          </Item>
        </List>
        <P>Một điểm ảnh có đỏ 98, xanh lá 126 và xanh dương 234 được đọc là:</P>
        <Pre label="Màu đã chọn">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Một tệp không phải hình ảnh sẽ hiển thị{" "}
          <strong>Vui lòng chọn một tệp hình ảnh hợp lệ</strong>, còn tệp vượt quá giới hạn sẽ
          hiển thị <strong>Kích thước hình ảnh phải nhỏ hơn 5MB</strong>.{" "}
          <strong>Đặt lại</strong> xóa hình ảnh và mọi kết quả.
        </P>
      </Section>

      <Section title="Công cụ chọn màu đọc một điểm ảnh như thế nào">
        <P>
          Hình ảnh được vẽ ở độ phân giải đầy đủ lên một canvas ẩn, và công cụ đọc một điểm ảnh
          bằng API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          của canvas. Vị trí bạn nhấp được quy đổi từ kích thước hiển thị sang kích thước thực của
          hình ảnh, nên một hình ảnh lớn được thu nhỏ trên màn hình vẫn cho đúng điểm ảnh nằm dưới
          con trỏ của bạn.
        </P>
        <P>
          Nó đọc đúng một điểm ảnh, không lấy trung bình. Cách này chính xác với các màu phẳng
          trong logo, ảnh chụp màn hình giao diện và biểu tượng, nhưng trong ảnh chụp và tệp JPEG,
          các điểm ảnh lân cận thường chênh nhau vài bậc do nhiễu và nén. Hãy nhấp vài điểm trong
          vùng đó rồi so sánh, hoặc dùng các màu chủ đạo bên dưới để có cái nhìn tổng quát hơn.
        </P>
      </Section>

      <Section title="Trích xuất màu chủ đạo">
        <P>
          Nhấn <strong>Trích xuất màu chủ đạo</strong> để liệt kê tối đa năm màu xuất hiện nhiều
          nhất trong toàn bộ hình ảnh dưới mục <strong>Màu chủ đạo</strong>, màu nhiều nhất đứng
          đầu. Mỗi mục hiển thị một ô màu mẫu, giá trị HEX và RGB của nó, cùng một nút sao chép
          để sao chép mã HEX.
        </P>
        <P>Hiểu cách danh sách được tạo ra sẽ giúp bạn đọc nó:</P>
        <Table
          caption="Cách tính các màu chủ đạo"
          head={["Bước", "Ý nghĩa đối với kết quả"]}
          rows={[
            [
              "Mọi điểm ảnh đều được đọc với hình ảnh tối đa 250,000 điểm ảnh",
              "Hình ảnh lớn hơn được đọc theo một lưới đều, ví dụ cứ 2 điểm ảnh lấy 1 theo cả hai chiều ở kích thước 1000×1000, nên kết quả vẫn nhanh",
            ],
            [
              "Các điểm ảnh gần như trong suốt bị bỏ qua",
              <span key="t">
                Điểm ảnh có alpha dưới 128 (trên 255) không được tính, nên nền trong suốt của một
                logo không hiện ra thành màu đen. Một hình ảnh không có điểm ảnh nào hiển thị sẽ
                báo{" "}
                <strong>
                  Ảnh không có điểm ảnh nào hiển thị: ảnh trong suốt hoàn toàn hoặc gần như hoàn
                  toàn.
                </strong>
              </span>,
            ],
            [
              "Các sắc độ tương tự được gộp lại",
              <span key="e">
                Các màu nằm trong khoảng cách 24 trong không gian RGB được tính là một màu, hiển
                thị bằng giá trị trung bình của chúng. Nhờ vậy, nhiễu, khử răng cưa (anti-aliasing)
                và nhiễu nén JPEG không tách một màu thành nhiều màu gần trùng nhau
              </span>,
            ],
          ]}
        />
        <P>
          Ví dụ, một logo 10×10 có 50 điểm ảnh trong suốt, 30 điểm <C>#627EEA</C>, 10 điểm có sắc
          độ khử răng cưa <C>#637EEA</C>, 6 điểm <C>#FF5733</C> và 4 điểm trắng sẽ liệt kê{" "}
          <C>#627EEA</C>, <C>#FF5733</C> và <C>#FFFFFF</C>, theo đúng thứ tự đó. Hai màu xanh được
          gộp thành một mục, và vùng trong suốt bị loại ra.
        </P>
        <P>
          Vì các màu được gộp là giá trị trung bình, một mục có thể chênh một hai bậc so với bất kỳ
          điểm ảnh đơn lẻ nào. Để lấy màu thương hiệu chính xác, hãy dùng danh sách màu chủ đạo để
          tìm các ứng viên chính, rồi nhấp vào vùng đó để đọc giá trị chính xác. Nếu trình duyệt
          không đọc được các điểm ảnh của hình, công cụ sẽ hiển thị{" "}
          <strong>
            Trình duyệt không đọc được các điểm ảnh của hình. Hãy thử lại hoặc dùng trình duyệt
            khác.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB và HSL">
        <P>
          Ba đầu ra mô tả cùng một màu sRGB. HEX viết đỏ, xanh lá và xanh dương thành hai chữ số
          thập lục phân cho mỗi kênh, RGB viết chúng từ 0 đến 255, còn HSL cho biết góc sắc độ
          (hue), độ bão hòa và độ sáng, làm tròn thành số nguyên. Cả ba đều có thể dùng thẳng
          trong CSS; chúng được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. Alpha của
          điểm ảnh được chọn không được báo cáo.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Hình ảnh được tải bằng FileReader của trình duyệt và được phân tích trên một canvas
          trong trang. Không có gì được tải lên và không có gì được lưu trữ, nên các thiết kế chưa
          công bố và ảnh chụp màn hình chứa dữ liệu riêng tư vẫn nằm trên thiết bị của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Chuyển mã HEX đã chọn sang HSV, hoặc kiểm tra một định dạng khác, bằng{" "}
            <ToolLink id="color-converter" locale="vi">
              công cụ chuyển đổi màu
            </ToolLink>
            .
          </Item>
          <Item>
            Xây dựng cả một bảng màu từ màu gốc đã chọn bằng{" "}
            <ToolLink id="color-palette-generator" locale="vi">
              trình tạo bảng màu
            </ToolLink>
            , hoặc một nền CSS bằng{" "}
            <ToolLink id="gradient-generator" locale="vi">
              trình tạo gradient
            </ToolLink>
            .
          </Item>
          <Item>
            Nhúng chính hình ảnh vào HTML hoặc CSS bằng{" "}
            <ToolLink id="image-base64" locale="vi">
              hình ảnh sang Base64
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để lấy mã HEX của một màu trong hình ảnh?",
      answer:
        "Chọn hình ảnh trong Chọn hình ảnh rồi nhấp vào điểm bạn muốn. Bảng Màu đã chọn hiển thị các giá trị HEX, RGB và HSL của nó, mỗi giá trị có một nút sao chép.",
    },
    {
      question: "Hình ảnh của tôi có bị tải lên không?",
      answer:
        "Không. Hình ảnh được đọc bằng FileReader của trình duyệt và được phân tích trên một canvas trong trang. Công cụ không gửi yêu cầu mạng nào và không lưu trữ gì.",
    },
    {
      question: "Tại sao tôi nhận được màu hơi khác nhau khi nhấp vào các điểm gần nhau?",
      answer:
        "Công cụ chọn màu đọc đúng một điểm ảnh, không lấy trung bình. Ảnh chụp và tệp JPEG có nhiễu và nhiễu nén, nên các điểm ảnh lân cận có thể chênh nhau vài bậc. Đồ họa phẳng như logo và ảnh chụp màn hình giao diện cho giá trị nhất quán.",
    },
    {
      question: "Nền trong suốt có được tính là màu chủ đạo không?",
      answer:
        "Không. Các điểm ảnh có alpha dưới 128 trên 255 bị bỏ qua, nên vùng trong suốt quanh một logo không được liệt kê là màu đen hay trắng. Chỉ những màu hiển thị mới được tính.",
    },
  ],
};
