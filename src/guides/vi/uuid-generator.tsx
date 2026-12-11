import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Trình tạo UUID: tạo UUID v4 ngẫu nhiên trực tuyến",
  features: [
    "Tạo UUID phiên bản 4 ngẫu nhiên",
    "Tạo hàng loạt, từ 1 đến 100 UUID mỗi lần",
    "Tính ngẫu nhiên an toàn về mật mã nhờ crypto.randomUUID()",
    "Mỗi dòng một UUID, sao chép tất cả chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tạo UUID">
        <P>
          Nhập số lượng UUID bạn cần, từ 1 đến 100, rồi nhấn <strong>Tạo UUID</strong>. Một UUID sẽ
          xuất hiện trong một trường duy nhất; nhiều UUID sẽ xuất hiện mỗi dòng một giá trị, sẵn sàng
          để dán vào code, fixture, tệp seed hoặc các hàng cơ sở dữ liệu. Nút sao chép sao chép toàn
          bộ danh sách. Số lớn hơn 100 bị giới hạn ở 100, còn 0 hoặc trường để trống cho ra một UUID.
        </P>
        <P>
          Mỗi giá trị là một UUID phiên bản 4 ngẫu nhiên từ{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          của trình duyệt, vốn lấy từ một bộ sinh số ngẫu nhiên an toàn về mật mã. Các UUID được tạo
          trong trình duyệt của bạn, công cụ không gửi đi hay lưu trữ chúng.
        </P>
      </Section>

      <Section title="UUID v4 trông như thế nào">
        <P>
          Một UUID gồm 128 bit, được viết thành 32 chữ số thập lục phân chia làm năm nhóm 8-4-4-4-12,
          tổng cộng 36 ký tự tính cả dấu gạch nối. Trong UUID phiên bản 4, chỉ có hai vị trí cố định:
        </P>
        <Pre label="Bố cục">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Các phần của một UUID v4"
          head={["Phần", "Trong ví dụ", "Ý nghĩa"]}
          rows={[
            ["Chữ số đầu tiên của nhóm 3", <C key="v">4</C>, "Phiên bản 4: ngẫu nhiên"],
            [
              "Chữ số đầu tiên của nhóm 4",
              <C key="y">a</C>,
              "Các bit variant là 10, nên chữ số này luôn là 8, 9, a hoặc b",
            ],
            ["30 chữ số còn lại và 2 bit thấp của y", "Hex ngẫu nhiên", "122 bit ngẫu nhiên"],
          ]}
        />
        <P>
          128 bit trừ 4 bit phiên bản trừ 2 bit variant còn lại 122 bit ngẫu nhiên. Cả hai trường
          đều được định nghĩa trong <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>,
          tài liệu đã thay thế RFC 4122 vào năm 2024.
        </P>
      </Section>

      <Section title="Hai UUID có bao giờ trùng nhau không?">
        <P>
          Về lý thuyết là có, trên thực tế là không. Với 2<sup>122</sup> giá trị có thể có (khoảng
          5,32 × 10<sup>36</sup>), giới hạn ngày sinh (birthday bound) cho biết bạn cần khoảng căn bậc
          hai của số đó UUID trước khi khả năng trùng lặp trở nên đáng kể:
        </P>
        <Pre label="Giới hạn ngày sinh">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Đó là khoảng 2,71 tỷ tỷ UUID v4 để có 50% khả năng xảy ra một lần trùng lặp, tương đương
          khoảng 86 năm tạo một tỷ UUID mỗi giây. Ngay cả 103 nghìn tỷ UUID cũng chỉ khiến khả năng
          có bất kỳ lần trùng lặp nào ở mức khoảng một phần tỷ.
        </P>
        <P>
          Những con số này giả định một nguồn ngẫu nhiên tốt. Một bộ sinh yếu như{" "}
          <C>Math.random()</C> có thể lặp lại sớm hơn nhiều, đó là lý do công cụ này dùng{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4, v7 và v1 cho khóa cơ sở dữ liệu">
        <Table
          caption="So sánh các phiên bản UUID"
          head={["Phiên bản", "Được tạo từ", "Sắp xếp theo thời gian", "Cần lưu ý"]}
          rows={[
            ["v4", "122 bit ngẫu nhiên", "Không", "Các lần chèn ngẫu nhiên rải khắp chỉ mục B-tree"],
            [
              "v7",
              "Thời gian Unix 48 bit tính bằng mili giây, tiếp theo là các bit ngẫu nhiên",
              "Có",
              "Tiết lộ thời điểm ID được tạo",
            ],
            [
              "v1",
              "Timestamp 60 bit, clock sequence và node ID",
              "Không, khi ở dạng văn bản",
              "Node ID thường là địa chỉ MAC",
            ],
          ]}
        />
        <P>
          v4 là lựa chọn mặc định an toàn cho các ID không được tiết lộ gì. Tuy nhiên, khi làm khóa
          chính trong chỉ mục B-tree (PostgreSQL, MySQL InnoDB), mỗi giá trị ngẫu nhiên mới rơi vào
          một trang ngẫu nhiên, gây ra việc tách trang và cache miss trên các bảng lớn. Phiên bản 7
          bắt đầu bằng một timestamp, nên các ID mới nằm cạnh nhau ở cuối chỉ mục mà vẫn là duy nhất
          trên nhiều máy. RFC 9562 khuyến nghị dùng v7 thay vì v1 và v6 cho các hệ thống mới.
          PostgreSQL 18 có sẵn hàm <C>uuidv7()</C> và Python 3.14 bổ sung <C>uuid.uuid7()</C>. Công
          cụ này chỉ tạo v4.
        </P>
      </Section>

      <Section title="UUID, GUID và Nano ID">
        <P>
          GUID (globally unique identifier) là tên gọi của Microsoft cho cùng một giá trị 128 bit,
          và RFC 9562 ghi chú rằng UUID còn được gọi là GUID. Các công cụ của Microsoft thường in GUID
          bằng chữ hoa hoặc đặt trong dấu ngoặc nhọn, và cấu trúc <C>GUID</C> của Windows lưu ba nhóm
          đầu theo thứ tự byte little-endian, nhưng dạng văn bản vẫn xác định cùng một giá trị.
        </P>
        <P>
          Khi 36 ký tự là quá dài cho một URL hoặc một mã ngắn, hãy dùng{" "}
          <ToolLink id="nanoid-generator" locale="vi">
            ID ngắn hơn và an toàn cho URL
          </ToolLink>
          : một Nano ID mặc định có 21 ký tự từ bảng chữ cái 64 ký hiệu, tức 126 bit ngẫu nhiên. Để
          lấy dấu vân tay của nội dung thay vì đặt tên cho nó, hãy dùng{" "}
          <ToolLink id="hash-generator" locale="vi">
            bộ tạo hash
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Tạo UUID trong code">
        <Pre label="JavaScript / TypeScript (trình duyệt, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          Trong trình duyệt, <C>crypto.randomUUID()</C> cần một secure context (HTTPS hoặc
          localhost). Các phiên bản Node.js cũ hơn xuất nó từ <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo UUID trực tuyến?",
      answer:
        "Để số lượng là 1 và nhấn Tạo UUID, rồi sao chép giá trị. UUID là một giá trị phiên bản 4 ngẫu nhiên được tạo trong trình duyệt của bạn.",
    },
    {
      question: "Giá trị UUID v4 có là duy nhất không?",
      answer:
        "Không được đảm bảo, nhưng khả năng trùng lặp là cực kỳ thấp. Một UUID v4 có 122 bit ngẫu nhiên, nên bạn sẽ cần khoảng 2,71 tỷ tỷ UUID để có 50% khả năng xuất hiện một bản trùng, miễn là nguồn ngẫu nhiên an toàn về mật mã.",
    },
    {
      question: "UUID v4 và v7 khác nhau thế nào?",
      answer:
        "v4 hoàn toàn ngẫu nhiên ngoại trừ các bit phiên bản và variant. v7 bắt đầu bằng một Unix timestamp 48 bit tính bằng mili giây, nên ID v7 được sắp xếp theo thời điểm tạo và hoạt động tốt hơn khi làm khóa cơ sở dữ liệu, nhưng chúng tiết lộ thời điểm được tạo.",
    },
    {
      question: "UUID có giống GUID không?",
      answer:
        "Có. GUID là tên gọi của Microsoft cho cùng một định danh 128 bit. Các công cụ của Microsoft có thể hiển thị nó bằng chữ hoa hoặc trong dấu ngoặc nhọn, nhưng giá trị vẫn như nhau.",
    },
    {
      question: "Tôi có thể tạo UUID hàng loạt không?",
      answer:
        "Có. Đặt số lượng là một số bất kỳ từ 1 đến 100 và nhấn Tạo UUID. Chúng xuất hiện mỗi dòng một giá trị và nút sao chép sao chép toàn bộ danh sách.",
    },
    {
      question: "UUID v4 có an toàn để dùng làm token bí mật không?",
      answer:
        "Không nên dùng làm lớp bảo vệ duy nhất. Các giá trị từ crypto.randomUUID() khó đoán, nhưng RFC 9562 cảnh báo không nên giả định UUID khó đoán và không nên dùng chúng như một cơ chế bảo mật (security capability). Với session token hoặc API key, hãy dùng một bộ tạo token ngẫu nhiên chuyên dụng và coi token đó là bí mật.",
    },
  ],
};
