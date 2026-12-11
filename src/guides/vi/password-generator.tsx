import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Trình tạo mật khẩu: mật khẩu ngẫu nhiên mạnh trực tuyến",
  features: [
    "Độ dài từ 4 đến 128 ký tự, mặc định là 16",
    "Chữ thường, chữ hoa, số và ký hiệu, mỗi loại đều bật tắt được",
    "Ký tự ngẫu nhiên phân bố đều từ crypto.getRandomValues, không bị lệch do phép chia lấy dư",
    "Sao chép mật khẩu chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo một mật khẩu mạnh">
        <P>
          Đặt <strong>Độ dài mật khẩu (4-128)</strong>, chọn <strong>Loại ký tự</strong> và nhấn{" "}
          <strong>Tạo mật khẩu</strong>. Kết quả hiện dưới <strong>Mật khẩu đã tạo</strong> kèm
          nút sao chép. Mỗi lần nhấn sẽ cho ra một mật khẩu mới.
        </P>
        <P>
          Độ dài bắt đầu ở 16. Mọi giá trị dưới 4, kể cả 0, được nâng lên 4, mọi giá trị trên 128
          được hạ xuống 128, và ô trống sẽ quay về 16. Nếu bạn bỏ chọn cả bốn loại ký tự thì không
          còn gì để rút, nên sẽ không có mật khẩu nào được hiển thị.
        </P>
        <Table
          caption="Các loại ký tự và kích thước của chúng"
          head={["Tùy chọn", "Ký tự", "Số lượng"]}
          rows={[
            ["Chữ thường (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Chữ hoa (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Số (0-9)", <C key="c">0123456789</C>, "10"],
            ["Ký hiệu", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Cả bốn (mặc định)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Cách các ký tự được chọn">
        <P>
          Các loại được chọn được gộp thành một tập ký tự, và mỗi vị trí được rút độc lập từ tập
          đó bằng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , nguồn ngẫu nhiên an toàn về mặt mật mã của trình duyệt. Một phép <C>value % 88</C>{" "}
          đơn giản trên một số ngẫu nhiên 32 bit sẽ hơi thiên vị một số ký tự, nên những lần rút
          rơi vào khoảng trên cùng không trọn vẹn sẽ bị loại và rút lại (rejection sampling). Mọi
          ký tự trong tập đều có cơ hội như nhau tuyệt đối.
        </P>
        <P>
          Vì mỗi vị trí là độc lập, công cụ không ép phải có ít nhất một ký tự của mỗi loại. Với 16
          ký tự từ cả 88 ký tự, khoảng 1 trên 7 mật khẩu (14.5%) không có chữ số. Nếu một trang
          web bắt buộc phải có chữ số hoặc ký hiệu mà kết quả không có, hãy tạo một mật khẩu khác.
        </P>
      </Section>

      <Section title="Mật khẩu nên dài bao nhiêu?">
        <P>
          Độ mạnh của một mật khẩu ngẫu nhiên là entropy của nó tính bằng bit: độ dài × log₂(kích
          thước tập). Mỗi ký tự từ tập 88 ký tự thêm khoảng 6.46 bit, một chữ số đơn thuần chỉ
          thêm 3.32, và mỗi bit tăng thêm sẽ nhân đôi số lần đoán mà một cuộc tấn công vét cạn cần.
        </P>
        <Table
          caption="Số bit entropy theo độ dài và tập ký tự"
          head={["Độ dài", "Chữ thường (26)", "Chữ thường + số (36)", "Chữ cái + số (62)", "Cả bốn (88)"]}
          rows={entropyRows}
        />
        <P>
          Độ dài có tác dụng hơn sự đa dạng: 16 chữ thường (75 bit) mạnh hơn 8 ký tự từ cả bốn
          loại (52 bit). Mặc định 16 ký tự từ cả bốn loại cho khoảng 103 bit. Nếu một trang web từ
          chối ký hiệu, thêm hai ký tự là bù lại được: 18 chữ cái và chữ số cho khoảng 107 bit.
          Những con số này chỉ đúng với mật khẩu được tạo ngẫu nhiên; một mật khẩu do bạn tự nghĩ
          ra có entropy thấp hơn nhiều so với độ dài của nó gợi ý.
        </P>
        <P>
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> của NIST
          cũng đi theo hướng đó. Nó yêu cầu các dịch vụ đòi hỏi ít nhất 15 ký tự khi mật khẩu là
          yếu tố xác thực duy nhất (8 ký tự nếu có yếu tố thứ hai), chấp nhận ít nhất 64 ký tự, bỏ
          các quy tắc thành phần như &quot;một chữ hoa và một ký hiệu&quot;, thôi bắt buộc đổi mật
          khẩu định kỳ, và cho phép trình quản lý mật khẩu cũng như việc dán.
        </P>
      </Section>

      <Section title="Những ký hiệu gây rắc rối">
        <P>
          Bộ ký hiệu không có dấu nháy, dấu gạch chéo ngược, dấu backtick, dấu gạch chéo hay
          khoảng trắng, nhờ vậy tránh được những vấn đề escape tệ nhất. Một vài ký tự trong đó vẫn
          cần cẩn thận khi mật khẩu được dùng bên ngoài biểu mẫu đăng nhập:
        </P>
        <List>
          <Item>
            <C>$</C> được mở rộng bên trong chuỗi shell đặt trong dấu nháy kép, nên hãy bọc giá trị
            trong dấu nháy đơn trên dòng lệnh.
          </Item>
          <Item>
            <C>#</C> bắt đầu một chú thích trong script shell và nhiều trình phân tích{" "}
            <C>.env</C> khi giá trị không được đặt trong dấu nháy.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> và <C>&amp;</C> có ý nghĩa trong URL, nên mật
            khẩu nằm trong một chuỗi kết nối như <C>postgres://user:pass@host</C> phải được
            percent-encode.{" "}
            <ToolLink id="url-encoder" locale="vi">
              Bộ mã hóa URL
            </ToolLink>{" "}
            làm được việc đó.
          </Item>
        </List>
        <P>
          Với một secret cho máy chỉ nằm trong tệp cấu hình, thường đơn giản hơn là bỏ chọn Ký
          hiệu và tăng độ dài, hoặc dùng{" "}
          <ToolLink id="random-string-generator" locale="vi">
            trình tạo chuỗi ngẫu nhiên
          </ToolLink>{" "}
          với bộ Hex hoặc Chữ và số.
        </P>
      </Section>

      <Section title="Trình tạo mật khẩu trực tuyến có an toàn không?">
        <P>
          Điều đó phụ thuộc vào việc tính ngẫu nhiên đến từ đâu và kết quả đi về đâu. Ở đây tính
          ngẫu nhiên đến từ <C>crypto.getRandomValues</C>, không phải <C>Math.random</C>, vốn
          không được thiết kế cho dữ liệu bí mật. Mật khẩu được tạo trong trình duyệt của bạn; công
          cụ không gửi nó lên máy chủ hay lưu trữ nó, nên nếu bạn đóng trang mà chưa sao chép thì
          nó sẽ mất. Hãy dán thẳng vào trình quản lý mật khẩu thay vì vào ghi chú, đoạn chat hay
          ảnh chụp màn hình.
        </P>
        <List>
          <Item>Dùng một mật khẩu khác nhau cho mỗi tài khoản, để một vụ rò rỉ chỉ dừng lại ở một vụ.</Item>
          <Item>Bật xác thực hai yếu tố ở những nơi dịch vụ hỗ trợ.</Item>
          <Item>Đổi mật khẩu khi có lý do, như một vụ vi phạm dữ liệu được báo cáo, chứ không theo lịch.</Item>
        </List>
        <P>
          Mật khẩu không phải là bản sao lưu ví. Để tạo cụm từ khôi phục cho ví crypto, hãy dùng{" "}
          <ToolLink id="mnemonic-generator" locale="vi">
            trình tạo mnemonic BIP39
          </ToolLink>
          , và để lấy dấu vân tay của văn bản thay vì bảo vệ một tài khoản, hãy dùng{" "}
          <ToolLink id="hash-generator" locale="vi">
            trình tạo hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Mật khẩu của tôi nên dài bao nhiêu?",
      answer:
        "Ít nhất 15 ký tự khi mật khẩu là thứ duy nhất bảo vệ tài khoản, đây là mức tối thiểu mà NIST SP 800-63B-4 yêu cầu các dịch vụ áp dụng. Mặc định ở đây, 16 ký tự từ cả bốn loại, cho khoảng 103 bit entropy. Với trình quản lý mật khẩu, 20 ký tự trở lên chẳng tốn gì cả.",
    },
    {
      question: "Mọi mật khẩu được tạo có luôn chứa chữ số và ký hiệu không?",
      answer:
        "Không nhất thiết. Mỗi ký tự được rút độc lập từ tập bạn chọn, nên khoảng 1 trên 7 mật khẩu dài 16 ký tự không có chữ số. Nếu một trang web yêu cầu phải có, hãy tạo lại.",
    },
    {
      question: "Trình tạo mật khẩu này có an toàn không?",
      answer:
        "Tính ngẫu nhiên đến từ bộ sinh mật mã của trình duyệt, crypto.getRandomValues, cùng rejection sampling để mọi ký tự có khả năng xuất hiện như nhau. Mật khẩu được tạo trong trình duyệt của bạn và không bị gửi đi đâu hay lưu trữ.",
    },
    {
      question: "Tôi có nên dùng ký hiệu không?",
      answer:
        "Ký hiệu làm tăng entropy cho mỗi ký tự, nhưng độ dài làm tăng nhiều hơn. Nếu một trang web hay một tệp cấu hình gặp rắc rối với ký hiệu, hãy bỏ chọn chúng và thêm hai ký tự: 18 chữ cái và chữ số cho khoảng 107 bit, nhiều hơn 16 ký tự có ký hiệu.",
    },
    {
      question: "Các mật khẩu tôi tạo có được lưu lại không?",
      answer:
        "Không. Công cụ chỉ giữ mật khẩu trên trang và không gửi hay lưu nó. Tải lại hoặc đóng trang sẽ làm mất nó, nên hãy sao chép vào trình quản lý mật khẩu trước.",
    },
  ],
};
