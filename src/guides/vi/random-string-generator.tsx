import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo chuỗi ngẫu nhiên: token, hex và khóa API",
  features: [
    "Các bộ ký tự Chữ và số, Hex, Số và Tùy chỉnh",
    "Bộ tùy chỉnh ghép từ chữ thường, chữ hoa, số và ký hiệu",
    "Độ dài từ 1 đến 512 ký tự, mặc định là 32",
    "Tạo hàng loạt, từ 1 đến 100 chuỗi mỗi lần",
    "Ký tự ngẫu nhiên phân bố đều từ crypto.getRandomValues, không bị lệch do phép chia lấy dư",
  ],
  body: (
    <>
      <Section title="Tạo chuỗi ngẫu nhiên">
        <P>
          Chọn <strong>Loại ký tự</strong>, đặt <strong>Độ dài (1-512)</strong> và{" "}
          <strong>Số lượng chuỗi (1-100)</strong>, rồi nhấn <strong>Tạo chuỗi</strong>. Một chuỗi
          sẽ hiện trong một ô riêng kèm nút sao chép; nhiều chuỗi sẽ hiện mỗi chuỗi một dòng, và
          nút sao chép sẽ sao chép tất cả.
        </P>
        <P>
          Độ dài bắt đầu ở 32. Cả hai ô chỉ nhận số nguyên: độ dài 0, ô trống hoặc giá trị lớn hơn
          512 sẽ hiện <strong>Độ dài phải là số nguyên từ 1 đến 512.</strong> bên dưới ô, và ô số
          lượng cũng hiện{" "}
          <strong>Số lượng chuỗi phải là số nguyên từ 1 đến 100.</strong> theo cách tương tự.
          Khi một ô không hợp lệ, nhấn nút sẽ không tạo gì cả và xóa mọi kết quả trước đó.
        </P>
      </Section>

      <Section title="Các bộ ký tự">
        <Table
          caption="Các loại ký tự, ký tự của chúng và entropy trên mỗi ký tự"
          head={["Loại ký tự", "Ký tự", "Kích thước tập", "Bit mỗi ký tự"]}
          rows={[
            ["Chữ và số (mặc định)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Số", <C key="c">0-9</C>, "10", "3.32"],
            ["Tùy chỉnh, chọn cả bốn", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Tùy chỉnh</strong> hiện bốn ô đánh dấu bên dưới <strong>Bao gồm ký tự</strong>:
          Chữ thường, Chữ hoa và Số được chọn sẵn, còn Ký hiệu thì không. Bộ ký hiệu gồm 26 ký
          tự <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. Kết quả Hex là chữ thường và không có tiền
          tố <C>0x</C>.
        </P>
        <P>
          Mỗi ký tự được rút bằng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , và những lần rút khiến một số ký tự dễ xuất hiện hơn các ký tự khác sẽ bị loại và rút
          lại, nên mọi ký tự trong tập đều có xác suất như nhau. Đây cũng chính là bộ sinh mà{" "}
          <ToolLink id="password-generator" locale="vi">
            trình tạo mật khẩu
          </ToolLink>{" "}
          sử dụng.
        </P>
      </Section>

      <Section title="Token nên dài bao nhiêu?">
        <P>
          Entropy bằng độ dài × số bit mỗi ký tự. 128 bit là mục tiêu phổ biến cho những token
          không được phép đoán ra, và{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          yêu cầu ít nhất 64 bit cho một session ID.
        </P>
        <Table
          caption="Các độ dài thông dụng và entropy của chúng"
          head={["Thiết lập", "Entropy", "Công dụng thường gặp"]}
          rows={[
            ["Số, 6 ký tự", "khoảng 19.9 bit", "Mã dùng một lần, chỉ khi có giới hạn số lần thử"],
            ["Hex, 32 ký tự", "128 bit (16 byte)", "Request ID, token CSRF"],
            ["Chữ và số, 22 ký tự", "khoảng 131 bit", "Chuỗi chữ và số ngắn nhất vượt 128 bit"],
            ["Chữ và số, 32 ký tự (mặc định)", "khoảng 190.5 bit", "Khóa API, token phiên"],
            ["Hex, 64 ký tự", "256 bit (32 byte)", "Secret dùng để ký, khóa mã hóa trong cấu hình"],
          ]}
        />
        <P>
          Hai ký tự hex tạo thành một byte, nên khi một thư viện yêu cầu secret 32 byte ở dạng
          hex, hãy tạo 64 ký tự hex.
        </P>
      </Section>

      <Section title="Các trường hợp đặc biệt">
        <List>
          <Item>
            <strong>Số 0 ở đầu.</strong> Chuỗi Số và Hex có thể bắt đầu bằng <C>0</C>. Hãy lưu
            chúng dưới dạng văn bản; lưu <C>000123</C> vào một cột số nguyên hay bảng tính sẽ biến
            nó thành <C>123</C>.
          </Item>
          <Item>
            <strong>Ký hiệu trong tệp cấu hình.</strong> <C>$</C>, <C>#</C> và <C>&amp;</C> có thể
            bị hiểu là biến, chú thích hoặc ký tự phân cách trong shell, tệp <C>.env</C> và URL.
            Chữ và số hoặc Hex tránh được điều đó.
          </Item>
          <Item>
            <strong>Bộ tùy chỉnh trống.</strong> Khi mọi ô đều bỏ chọn thì không còn gì để rút,
            nên công cụ hiện <strong>Hãy chọn ít nhất một bộ ký tự để tạo chuỗi.</strong> và
            không tạo gì cho đến khi bạn chọn một ô.
          </Item>
          <Item>
            <strong>Không duy nhất theo cấu tạo.</strong> Chuỗi ngẫu nhiên chỉ duy nhất trên thực
            tế, và chuỗi ngắn lặp lại sớm hơn bạn nghĩ. Với ID, hãy thêm ràng buộc duy nhất hoặc
            dùng{" "}
            <ToolLink id="uuid-generator" locale="vi">
              trình tạo UUID
            </ToolLink>{" "}
            hay{" "}
            <ToolLink id="nanoid-generator" locale="vi">
              trình tạo Nano ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Làm điều tương tự trong code">
        <P>
          Khi một script hay pipeline triển khai cần secret, hãy tạo nó ngay tại nơi sử dụng thay
          vì sao chép từ một trang web:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>Cả hai đều in ra 64 ký tự hex, giống loại Hex với độ dài 64.</P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Các chuỗi được tạo trong trình duyệt của bạn, không được gửi lên máy chủ hay lưu trữ.
          Tải lại trang sẽ xóa chúng, nên hãy sao chép những gì bạn cần trước. Để lấy dấu vân tay
          của một giá trị có sẵn thay vì tạo giá trị mới, hãy dùng{" "}
          <ToolLink id="hash-generator" locale="vi">
            bộ tạo hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo khóa API ngẫu nhiên?",
      answer:
        "Chọn Chữ và số, giữ độ dài 32 và nhấn Tạo chuỗi. Kết quả có khoảng 190 bit entropy. Chọn Hex với độ dài 64 nếu hệ thống cần khóa 32 byte ở dạng hex.",
    },
    {
      question: "Các chuỗi có an toàn về mặt mật mã không?",
      answer:
        "Có. Mỗi ký tự được rút bằng crypto.getRandomValues, nguồn ngẫu nhiên an toàn về mật mã của trình duyệt, kèm lấy mẫu loại bỏ (rejection sampling) để mọi ký tự trong tập đều có xác suất như nhau.",
    },
    {
      question: "Làm thế nào để thêm ký hiệu?",
      answer:
        "Chọn Tùy chỉnh và đánh dấu Ký hiệu. Bộ ký hiệu là !@#$%^&*()_+-=[]{}|;:,.<>? và có thể kết hợp với chữ thường, chữ hoa và số.",
    },
    {
      question: "Tôi có thể tạo bao nhiêu chuỗi cùng lúc?",
      answer:
        "Tối đa 100 chuỗi, mỗi chuỗi dài tối đa 512 ký tự. Chúng hiện mỗi chuỗi một dòng và một nút sao chép sẽ sao chép tất cả.",
    },
  ],
};
