import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Công cụ định dạng và kiểm tra JSON trực tuyến",
  features: [
    "Định dạng JSON dễ đọc với thụt lề 2 dấu cách",
    "Rút gọn JSON thành một dòng",
    "Kiểm tra JSON và hiển thị thông báo lỗi của bộ phân tích",
    "Giữ nguyên số, chuỗi escape và thứ tự khóa đúng như khi viết",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng, rút gọn hoặc kiểm tra JSON">
        <P>
          Dán JSON vào <strong>Nhập JSON</strong> rồi nhấn <strong>Định dạng (Pretty)</strong> để
          thụt lề 2 dấu cách cho mỗi cấp, hoặc <strong>Rút gọn</strong> để đưa nó về một dòng không
          có khoảng trắng thừa. Cả hai nút đều kiểm tra trước. Đầu vào hợp lệ hiển thị{" "}
          <strong>JSON hợp lệ</strong> cùng kết quả, kèm nút sao chép. Đầu vào không hợp lệ hiển thị{" "}
          <strong>JSON không hợp lệ:</strong> theo sau là thông báo của chính bộ phân tích trong
          trình duyệt, để bạn biết cái gì hỏng và hỏng ở đâu.
        </P>
        <P>
          Việc kiểm tra dùng <C>JSON.parse</C> có sẵn của trình duyệt, vốn tuân theo chuẩn JSON (
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). Sau đó đầu ra được tạo
          từ văn bản gốc của bạn chứ không phải từ các giá trị đã phân tích, nên số, chuỗi escape
          như <C>é</C> và thứ tự khóa được giữ đúng như bạn đã viết. Điều đó quan trọng với số
          nguyên lớn: một vòng phân tích rồi chuyển lại thành chuỗi sẽ biến{" "}
          <C>9007199254740993</C> thành <C>9007199254740992</C>.
        </P>
        <Pre label="Định dạng (Pretty)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Các lỗi JSON thường gặp và cách sửa">
        <P>
          Phần lớn JSON không hợp lệ đến từ việc viết theo cú pháp object của JavaScript, hoặc từ
          văn bản đã đi qua một trình soạn thảo văn bản. Các thông báo dưới đây là những gì trình
          duyệt dựa trên Chromium và Node.js (cả hai đều dùng engine V8) in ra cho từng ví dụ.
          Firefox và Safari diễn đạt khác, và câu chữ có thể thay đổi giữa các phiên bản trình
          duyệt, nhưng nguyên nhân thì vẫn vậy.
        </P>
        <Table
          caption="Các lỗi JSON thường gặp, thông báo của V8 và cách sửa"
          head={["Vấn đề", "Đầu vào không hợp lệ", "Thông báo (Chromium, Node.js)", "Cách sửa"]}
          rows={[
            [
              "Dấu phẩy thừa ở cuối",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Xóa dấu phẩy sau phần tử cuối cùng",
            ],
            [
              "Dấu nháy đơn",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Dùng dấu nháy kép cho khóa và chuỗi",
            ],
            [
              "Khóa không có dấu nháy",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Đặt mọi khóa trong dấu nháy: \"name\"",
            ],
            [
              "Chú thích",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Xóa các chú thích // và /* */; JSON không có chú thích",
            ],
            [
              "NaN hoặc undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Dùng null, một số hoặc một chuỗi",
            ],
            [
              "Dấu nháy cong",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Thay dấu nháy cong bằng dấu nháy kép thẳng",
            ],
            [
              "Thiếu dấu phẩy",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Thêm dấu phẩy giữa các thành phần",
            ],
            [
              "Đầu vào bị cắt cụt",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Sao chép toàn bộ phản hồi, kể cả các dấu ngoặc đóng",
            ],
            [
              "Thừa dấu ngoặc nhọn đóng",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Xóa phần nằm sau giá trị cấp cao nhất",
            ],
          ]}
        />
        <P>
          <strong>Đọc vị trí.</strong> Position là chỉ số ký tự bắt đầu từ 0, còn line và column
          được đếm từ 1, nên position 29 là ký tự thứ 30. Hãy nhảy đến đó trong trình soạn thảo và
          nhìn ngay phía trước: ví dụ một dấu phẩy thừa ở cuối được báo tại dấu ngoặc nhọn đóng
          đứng sau nó. Các phiên bản Chrome và Node.js cũ hơn dùng dạng ngắn hơn như{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Ký tự vô hình.</strong> Một tệp được lưu kèm byte order mark (BOM) bắt đầu bằng
          ký tự vô hình U+FEFF, và <C>JSON.parse</C> từ chối nó với <C>Unexpected token</C> cùng một
          dấu nháy dường như không hiển thị gì. Hãy xóa ký tự đầu tiên hoặc lưu lại tệp dưới dạng
          UTF-8 không có BOM.
        </P>
      </Section>

      <Section title="Định dạng dễ đọc và rút gọn">
        <P>
          Định dạng dễ đọc dành cho con người: xem lại một phản hồi API, đọc một tệp cấu hình, hoặc
          commit một tệp mà người khác sẽ diff. Rút gọn dành cho máy: nó xóa mọi dấu cách và ngắt
          dòng bên ngoài chuỗi, giúp payload, fixture và biến môi trường nhỏ hơn và giữ một giá trị
          trên một dòng. Ví dụ ở trên dài 83 ký tự khi rút gọn và 113 ký tự khi định dạng dễ đọc,
          nhiều hơn khoảng 36% cho cùng một dữ liệu. Khoảng cách tăng theo độ lồng nhau, vì mỗi cấp
          thêm hai dấu cách vào mỗi dòng bên trong nó.
        </P>
        <P>
          Cả hai thao tác chỉ thay đổi khoảng trắng giữa các token. Giá trị, thứ tự khóa và các khóa
          trùng lặp được giữ nguyên; không có việc sắp xếp khóa.
        </P>
      </Section>

      <Section title="Làm việc với phản hồi API">
        <List ordered>
          <Item>
            Trong công cụ dành cho nhà phát triển của trình duyệt, mở tab Network, chọn request và
            sao chép phản hồi của nó.
          </Item>
          <Item>
            Dán nó vào đây và nhấn Định dạng (Pretty) để đọc, hoặc để xem vì sao nó không phân tích
            được.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="vi">
              Truy vấn JSON bằng path
            </ToolLink>{" "}
            để lấy ra trường bạn cần, hoặc xem một mảng object dưới dạng lưới với{" "}
            <ToolLink id="json-to-table" locale="vi">
              JSON sang bảng
            </ToolLink>
            .
          </Item>
          <Item>
            Chuyển đổi bằng{" "}
            <ToolLink id="json-yaml" locale="vi">
              JSON sang YAML
            </ToolLink>{" "}
            hoặc{" "}
            <ToolLink id="csv-json" locale="vi">
              CSV sang JSON
            </ToolLink>{" "}
            khi một hệ thống khác cần định dạng khác.
          </Item>
          <Item>
            Để xem điều gì đã thay đổi giữa hai phản hồi, hãy định dạng cả hai, rồi{" "}
            <ToolLink id="text-comparer" locale="vi">
              so sánh hai tài liệu JSON
            </ToolLink>
            . Định dạng trước giúp cả hai có cùng bố cục, nên chỉ những thay đổi thật sự hiện ra.
          </Item>
        </List>
        <P>
          Bạn đang làm việc với XML?{" "}
          <ToolLink id="xml-formatter" locale="vi">
            Trình định dạng XML
          </ToolLink>{" "}
          thụt lề XML và kiểm tra xem nó có đúng cấu trúc (well-formed) hay không.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc định dạng và kiểm tra chạy trong trình duyệt của bạn bằng bộ phân tích JSON có sẵn.
          Công cụ không gửi bất kỳ yêu cầu mạng nào kèm đầu vào của bạn, không lưu trữ nó và không có
          liên kết lưu hay chia sẻ, nên không có gì bạn dán vào trở thành truy cập được qua một URL
          công khai. Điều đó khiến nó phù hợp với các phản hồi chứa token, hostname nội bộ hoặc dữ
          liệu khách hàng, miễn là bạn tin tưởng thiết bị mình đang dùng.
        </P>
      </Section>

      <Section title="JSON cho nhà phát triển Web3">
        <P>
          ABI của hợp đồng, artifact của trình biên dịch và metadata NFT đều là JSON. Hãy định dạng
          một ABI để tìm chữ ký của hàm hoặc event, rồi mã hóa hoặc giải mã lệnh gọi bằng{" "}
          <ToolLink id="abi-encoder" locale="vi">
            bộ mã hóa ABI
          </ToolLink>
          . Với metadata của token, trang này kiểm tra cú pháp, còn{" "}
          <ToolLink id="nft-metadata-validator" locale="vi">
            trình kiểm tra metadata NFT
          </ToolLink>{" "}
          kiểm tra các trường mà các marketplace cần, như name, image và attributes.
        </P>
        <P>
          Vì đầu ra giữ mọi con số đúng như khi viết, các giá trị như giá trị lớn nhất của{" "}
          <C>uint256</C> hay số dư tính bằng wei vẫn còn nguyên từng chữ số sau khi định dạng, kể
          cả khi chúng được lưu dưới dạng số JSON thay vì chuỗi. Code của bạn vẫn cần cẩn thận:{" "}
          <C>JSON.parse</C> thuần trong JavaScript biến những số như vậy thành số dấu phẩy động và
          mất độ chính xác khi vượt quá 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để định dạng JSON trực tuyến?",
      answer:
        "Dán JSON vào ô nhập và nhấn Định dạng (Pretty). Công cụ kiểm tra nó và in ra với thụt lề 2 dấu cách, sẵn sàng để sao chép. Nhấn Rút gọn để đưa nó về một dòng.",
    },
    {
      question: "Tại sao JSON của tôi không hợp lệ?",
      answer:
        "Các nguyên nhân phổ biến nhất là dấu phẩy thừa ở cuối, dấu nháy đơn, khóa không có dấu nháy, chú thích, các giá trị như NaN hoặc undefined, dấu nháy cong từ trình soạn thảo văn bản và đầu vào bị cắt cụt. Thông báo lỗi cho biết vị trí của vấn đề; hãy xem ký tự đó và ký tự ngay trước nó.",
    },
    {
      question: "JSON có cho phép dấu phẩy thừa ở cuối hoặc chú thích không?",
      answer:
        "Không. JSON chuẩn (RFC 8259) không cho phép cả hai, và JSON.parse từ chối cả hai. Các định dạng như JSON5 hoặc JSONC chấp nhận chúng, nhưng cần bộ phân tích riêng.",
    },
    {
      question: "Định dạng và rút gọn JSON khác nhau thế nào?",
      answer:
        "Định dạng thêm ngắt dòng và thụt lề để con người đọc được cấu trúc. Rút gọn xóa mọi khoảng trắng bên ngoài chuỗi để dữ liệu nhỏ nhất có thể. Cả hai đều giữ nguyên các giá trị.",
    },
    {
      question: "Dán JSON vào một công cụ định dạng trực tuyến có an toàn không?",
      answer:
        "Với công cụ này, JSON được JavaScript phân tích và định dạng ngay trong trình duyệt của bạn, không được gửi đến máy chủ hay lưu trữ, và không có liên kết chia sẻ. Dù vậy, hãy tránh dán các bí mật đang dùng thật trên một máy tính dùng chung hoặc không đáng tin cậy.",
    },
    {
      question: "Làm thế nào để kiểm tra JSON?",
      answer:
        "Dán nó vào và nhấn Định dạng (Pretty) hoặc Rút gọn. Đầu vào hợp lệ hiển thị JSON hợp lệ; đầu vào không hợp lệ hiển thị thông báo lỗi của bộ phân tích kèm vị trí của vấn đề. Việc này kiểm tra cú pháp JSON, không phải JSON Schema.",
    },
  ],
};
