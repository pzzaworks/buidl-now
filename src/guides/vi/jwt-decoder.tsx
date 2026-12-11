import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

export const guide: ToolGuide = {
  heading: "Trình giải mã JWT: đọc header và payload của JSON Web Token",
  features: [
    "Giải mã JWT ngay khi bạn dán vào",
    "Header và payload hiển thị dưới dạng JSON đã định dạng, kèm nút sao chép",
    "Các timestamp iat, exp và nbf hiển thị thành ngày giờ theo giờ địa phương của bạn",
    "Hiển thị các đoạn Base64url thô và chữ ký",
    "Thông báo lỗi rõ ràng cho token sai định dạng",
    "Chạy trong trình duyệt của bạn; token không bao giờ được gửi đi đâu",
  ],
  body: (
    <>
      <Section title="Giải mã một JWT">
        <P>
          Dán token vào <strong>Token JWT</strong>. Nó được giải mã ngay lập tức, không cần nhấn
          nút nào, thành ba bảng:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: đoạn đã mã hóa và JSON đã giải mã, thường là thuật toán ký (
            <C>alg</C>) và kiểu (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: đoạn đã mã hóa, các claim đã giải mã dưới dạng JSON, và danh
            sách <strong>Các claim thời gian</strong> chuyển <C>iat</C>, <C>exp</C> và <C>nbf</C>{" "}
            thành ngày giờ dễ đọc theo múi giờ và định dạng địa phương của trình duyệt.
          </Item>
          <Item>
            <strong>Chữ ký</strong>: đoạn thứ ba, đúng như nó xuất hiện trong token.
          </Item>
        </List>
        <Pre label="Token JWT">{exampleJwt}</Pre>
        <Pre label="Header, đã giải mã">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, đã giải mã">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Ở đây <C>iat</C> là 1516239022, tức 2018-01-18 01:30:22 UTC; danh sách Các claim thời
          gian hiển thị nó là <strong>Thời điểm phát hành (iat)</strong> theo múi giờ của bạn.
        </P>
      </Section>

      <Section title="JWT được tạo thành như thế nào">
        <P>
          JSON Web Token, được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, gồm ba đoạn Base64url
          phân tách bằng dấu chấm: <C>header.payload.signature</C>. Header và payload là các đối
          tượng JSON. Chữ ký được tính trên hai đoạn đầu bằng thuật toán ghi trong header, theo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url là Base64 dùng <C>-</C> và <C>_</C> thay cho <C>+</C> và <C>/</C>, và bỏ phần
          đệm <C>=</C>; trình giải mã khôi phục phần đệm trước khi giải mã.
        </P>
        <Table
          caption="Các claim JWT đã đăng ký"
          head={["Claim", "Tên", "Ý nghĩa"]}
          rows={[
            [<C key="c">iss</C>, "Issuer", "Ai đã tạo và ký token"],
            [<C key="c">sub</C>, "Subject", "Token nói về ai, thường là ID người dùng"],
            [<C key="c">aud</C>, "Audience", "Token dành cho dịch vụ nào"],
            [<C key="c">exp</C>, "Expiration time", "Số giây Unix mà sau thời điểm đó token phải bị từ chối"],
            [<C key="c">nbf</C>, "Not before", "Số giây Unix mà trước thời điểm đó token phải bị từ chối"],
            [<C key="c">iat</C>, "Issued at", "Số giây Unix lúc token được tạo"],
            [<C key="c">jti</C>, "JWT ID", "Một ID duy nhất, dùng để phát hiện tấn công phát lại (replay)"],
          ]}
        />
        <P>
          Ba claim thời gian tính bằng giây, không phải mili giây. Để kiểm tra thủ công, hãy dán
          giá trị vào{" "}
          <ToolLink id="epoch-converter" locale="vi">
            trình chuyển đổi epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Giải mã không phải là xác minh">
        <P>
          Công cụ này chỉ giải mã. Nó không kiểm tra chữ ký và không so sánh <C>exp</C> hay{" "}
          <C>nbf</C> với thời gian hiện tại, nên một token giả mạo hoặc đã hết hạn vẫn được giải mã
          gọn gàng như một token hợp lệ. Bất kỳ ai giữ token cũng có thể đọc payload của nó theo
          cùng cách, nghĩa là:
        </P>
        <List>
          <Item>
            Đừng bao giờ đặt bí mật, mật khẩu hay dữ liệu cá nhân nhạy cảm vào payload JWT trừ khi
            token đó cũng được mã hóa (JWE).
          </Item>
          <Item>
            Đừng bao giờ tin các claim ở phía máy chủ khi chưa xác minh chữ ký bằng một thư viện
            được duy trì, và hãy cố định các thuật toán bạn chấp nhận. Token có{" "}
            <C>{`"alg": "none"`}</C> hoặc một thuật toán không mong đợi phải bị từ chối.
          </Item>
          <Item>
            Kiểm tra <C>exp</C>, <C>nbf</C>, <C>iss</C> và <C>aud</C> trong mọi yêu cầu.{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, tài liệu thực hành
            tốt nhất hiện hành cho JWT, liệt kê các kiểu tấn công phổ biến.
          </Item>
        </List>
      </Section>

      <Section title="Thông báo lỗi và những lỗi hay gặp">
        <Table
          caption="Lỗi của trình giải mã và nguyên nhân thường gặp"
          head={["Thông báo", "Nguyên nhân thường gặp"]}
          rows={[
            [
              <C key="m">Định dạng JWT không hợp lệ. Một JWT phải có đúng 3 phần được phân tách bằng dấu chấm.</C>,
              "Chỉ một phần token được sao chép, hoặc đó là token JWE đã mã hóa, vốn có 5 phần",
            ],
            [
              <C key="m">Mã hóa base64 không hợp lệ</C>,
              "Token vẫn còn tiền tố Bearer từ header Authorization, hoặc một đoạn đã bị cắt mất",
            ],
            [<C key="m">JSON trong header không hợp lệ</C>, "Đoạn đầu tiên giải mã được, nhưng không ra JSON"],
            [<C key="m">JSON trong payload không hợp lệ</C>, "Đoạn thứ hai giải mã được, nhưng không ra JSON"],
          ]}
        />
        <P>
          Chỉ dán riêng token: sao chép phần đứng sau <C>Bearer </C> trong header, không phải toàn
          bộ giá trị header. Chữ ký rỗng, như trong một token không bảo mật kết thúc bằng dấu chấm,
          vẫn được chấp nhận và hiển thị là rỗng.
        </P>
        <P>
          Header và payload được đọc dưới dạng UTF-8, như{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          yêu cầu, nên các claim có dấu, hệ chữ viết khác hay emoji hiển thị đúng như đã viết: một
          payload có <C>{`"name": "José Müller"`}</C> hiển thị <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          JWT thường là một thông tin xác thực còn hiệu lực: ai giữ nó đều có thể hành động như
          người dùng cho đến khi nó hết hạn. Trình giải mã này chạy hoàn toàn trong trình duyệt của
          bạn. Token không được gửi lên máy chủ, không được ghi log và không được lưu trữ, và không
          có liên kết chia sẻ. Dù vậy, hãy ưu tiên dùng token test hoặc token đã hết hạn khi có
          thể, và đối xử với một token production đã dán vào như một mật khẩu.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="vi">
              Bộ mã hóa và giải mã Base64
            </ToolLink>{" "}
            cho từng đoạn riêng lẻ.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            để xem xét các payload lớn.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="vi">
              Trình chuyển đổi epoch
            </ToolLink>{" "}
            cho các giá trị <C>exp</C>, <C>iat</C> và <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao giải mã một JWT?",
      answer:
        "Dán token vào trường Token JWT. Header và payload xuất hiện ngay dưới dạng JSON đã định dạng, và iat, exp, nbf cũng được hiển thị thành ngày giờ theo giờ địa phương của bạn.",
    },
    {
      question: "Công cụ này có xác minh chữ ký JWT không?",
      answer:
        "Không. Nó chỉ giải mã header và payload và hiển thị đoạn chữ ký. Hãy xác minh token ở phía máy chủ bằng một thư viện JWT và đúng khóa trước khi tin bất kỳ claim nào.",
    },
    {
      question: "Dán JWT vào đây có an toàn không?",
      answer:
        "Token được giải mã trong trình duyệt của bạn và không được gửi lên máy chủ hay lưu trữ. Dù vậy JWT vẫn là thông tin xác thực, nên hãy ưu tiên token test hoặc token đã hết hạn và đừng bao giờ chia sẻ token còn hiệu lực.",
    },
    {
      question: "Tại sao tôi gặp lỗi Mã hóa base64 không hợp lệ?",
      answer:
        "Đầu vào thường vẫn chứa tiền tố Bearer từ header Authorization, hoặc token bị cắt mất khi sao chép. Chỉ dán ba đoạn được phân tách bằng dấu chấm.",
    },
    {
      question: "exp, iat và nbf có nghĩa là gì?",
      answer:
        "Chúng là Unix timestamp tính bằng giây: exp là thời điểm token hết hạn, iat là thời điểm nó được phát hành và nbf là thời điểm mà trước đó token chưa có hiệu lực.",
    },
  ],
};
