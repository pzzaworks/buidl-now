import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx. The tool searches the descriptions of
// the active locale, so the description matches here (auth, hạn) were checked against
// the Vietnamese catalog.

export const guide: ToolGuide = {
  heading: "Mã trạng thái HTTP: bảng tra cứu có tìm kiếm",
  features: [
    "62 mã trạng thái HTTP từ 100 đến 511 kèm reason phrase",
    "Tìm theo mã, tên hoặc mô tả",
    "Lọc theo nhóm: 1xx, 2xx, 3xx, 4xx và 5xx",
    "Mô tả ngắn cho từng mã khi nhấp vào",
  ],
  body: (
    <>
      <Section title="Tra cứu một mã trạng thái HTTP">
        <P>
          Nhập vào <strong>Tìm mã trạng thái</strong> để thu hẹp danh sách, hoặc dùng các nút{" "}
          <strong>Lọc theo danh mục</strong> để chỉ hiển thị một nhóm. Bộ đếm cho biết có bao nhiêu
          mã khớp, ví dụ <strong>Đang hiển thị 10 trong 62 mã trạng thái</strong>. Nhấp vào một mã
          để mở phần mô tả và nhấp lần nữa để thu gọn. <strong>Đặt lại bộ lọc</strong> xóa nội dung
          tìm kiếm và danh mục đã chọn.
        </P>
        <P>Tìm kiếm khớp với bất kỳ phần nào của mã, reason phrase hoặc phần mô tả:</P>
        <Table
          caption="Ví dụ tìm kiếm và các mã được trả về"
          head={["Tìm kiếm", "Kết quả khớp"]}
          rows={[
            [<C key="q">40</C>, "400 đến 409 (10 mã)"],
            [<C key="q">5</C>, "Mọi mã có chữ số 5: 205, 305, 405, 415, 425, 451 và cả 11 mã từ 500 đến 511"],
            [<C key="q">auth</C>, "203, 401, 407 và 511"],
            [<C key="q">redirect</C>, "307 và 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Vì phần mô tả được tìm dưới dạng văn bản thuần, một từ ngắn có thể khớp bên trong một
          cụm dài hơn: <C>hạn</C> tìm thấy 429 Too Many Requests và 413 Content Too Large nhờ cụm
          &quot;giới hạn&quot; trong mô tả, và cả 508, có mô tả chứa &quot;vô hạn&quot;. Khoảng
          trắng quanh truy vấn được bỏ qua, nên một <C> 404 </C> được dán vào vẫn tìm thấy 404.
        </P>
      </Section>

      <Section title="Năm nhóm trạng thái">
        <P>
          Chữ số đầu tiên của mã trạng thái là nhóm của nó.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, mục 15</Ext>{" "}
          định nghĩa năm nhóm và hầu hết các mã. Một client nhận được mã mà nó không biết phải xử
          lý mã đó như mã x00 của cùng nhóm, nên một mã 4xx không xác định được xử lý như 400.
        </P>
        <Table
          caption="Các nhóm trạng thái HTTP"
          head={["Nhóm", "Ý nghĩa", "Số mã trong công cụ"]}
          rows={[
            ["1xx Thông tin", "Phản hồi tạm thời; phản hồi cuối cùng sẽ đến sau", "4"],
            ["2xx Thành công", "Yêu cầu đã được nhận, hiểu và chấp nhận", "10"],
            ["3xx Chuyển hướng", "Client phải thực hiện thêm một bước, thường là đi theo Location", "8"],
            ["4xx Lỗi máy khách", "Yêu cầu sai hoặc không được phép", "29"],
            ["5xx Lỗi máy chủ", "Máy chủ gặp lỗi khi xử lý một yêu cầu có vẻ hợp lệ", "11"],
          ]}
        />
        <P>
          Một số mã đến từ các RFC khác: 102, 207, 208, 423, 424, 507 và 508 từ WebDAV và các phần
          mở rộng của nó, 103 từ RFC 8297, 425 từ RFC 8470, và 428, 429, 431 và 511 từ RFC 6585.{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            Sổ đăng ký mã trạng thái của IANA
          </Ext>{" "}
          liệt kê mọi mã đã đăng ký cùng tài liệu định nghĩa chúng.
        </P>
      </Section>

      <Section title="Những mã dễ nhầm lẫn">
        <List>
          <Item>
            <strong>401 và 403.</strong> 401 nghĩa là yêu cầu không có thông tin xác thực hợp lệ
            và đi kèm header <C>WWW-Authenticate</C>; đăng nhập có thể giải quyết được. 403 nghĩa
            là máy chủ biết bạn là ai, hoặc không quan tâm, nhưng vẫn từ chối.
          </Item>
          <Item>
            <strong>301 và 302 so với 308 và 307.</strong> Cả bốn đều chuyển hướng. Với 301 và
            302, client có thể đổi POST thành GET khi đi theo chuyển hướng; 308 (vĩnh viễn) và 307
            (tạm thời) bắt buộc giữ nguyên phương thức và body. 303 luôn có nghĩa là &quot;lấy kết
            quả bằng GET&quot;.
          </Item>
          <Item>
            <strong>400 và 422.</strong> 400 dành cho yêu cầu mà máy chủ không phân tích được. 422
            dành cho yêu cầu đúng cú pháp nhưng nội dung không qua được kiểm tra, chẳng hạn body
            JSON thiếu một trường bắt buộc.
          </Item>
          <Item>
            <strong>404 và 410.</strong> 404 cho biết hiện tại không có gì ở đó. 410 cho biết nó
            đã bị gỡ bỏ có chủ đích và sẽ không quay lại, giúp bộ nhớ đệm và crawler loại bỏ nó.
          </Item>
          <Item>
            <strong>502, 503 và 504.</strong> 502 và 504 đến từ một gateway hoặc proxy: upstream
            đã gửi phản hồi không hợp lệ (502) hoặc không phản hồi kịp (504). 503 nghĩa là chính
            dịch vụ đang quá tải hoặc tạm ngừng để bảo trì, thường kèm header{" "}
            <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> không phải là lỗi. Nó trả lời một yêu cầu có điều
            kiện (<C>If-None-Match</C> hoặc <C>If-Modified-Since</C>) và báo client dùng bản sao
            đã lưu trong bộ nhớ đệm.
          </Item>
        </List>
      </Section>

      <Section title="Tên gọi theo RFC 9110">
        <P>
          Các reason phrase tuân theo RFC 9110. Hai trong số đó đã được đổi tên so với cụm từ mà
          nhiều máy chủ và framework vẫn gửi, và công cụ hiển thị tên cũ bên cạnh tên mới. Cả hai
          tên đều tìm được, nên <C>payload</C> và <C>Content Too Large</C> đều tìm thấy 413:
        </P>
        <Table
          caption="Các reason phrase được đổi tên trong RFC 9110"
          head={["Mã", "Tên trong RFC 9110", "Tên cũ"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          Công cụ liệt kê 418 là I&apos;m a Teapot, từ RFC 2324 nhân ngày Cá tháng Tư; RFC 9110
          đánh dấu 418 là (Unused) và để dành. Dù sao reason phrase cũng chỉ mang tính thông tin:
          client hành động dựa trên con số, còn HTTP/2 và HTTP/3 hoàn toàn không gửi cụm từ này.
          Mã 306 (không dùng) không được liệt kê, các mã riêng của nhà cung cấp như nginx 499 hay
          dải 52x của Cloudflare cũng vậy, vì chúng không có trong sổ đăng ký của IANA.
        </P>
      </Section>

      <Section title="Kiểm tra mã trạng thái của một URL">
        <P>
          Bảng tra cứu này không gửi yêu cầu nào. Để xem máy chủ thực sự trả về gì, hãy dùng curl
          hoặc code của riêng bạn:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          Lưu ý rằng <C>fetch</C> không ném lỗi với phản hồi 4xx hay 5xx; nó chỉ reject khi có lỗi
          mạng, nên hãy tự kiểm tra <C>res.ok</C> hoặc <C>res.status</C>.
        </P>
      </Section>

      <Section title="Quyền riêng tư và công cụ liên quan">
        <P>
          Danh sách được tải sẵn cùng trang, việc tìm kiếm và lọc chạy trong trình duyệt của bạn.
          Không có gì bạn nhập bị gửi đi đâu cả. Khi gỡ lỗi một phản hồi API,{" "}
          <ToolLink id="json-formatter" locale="vi">trình định dạng JSON</ToolLink> giúp body dễ
          đọc hơn, <ToolLink id="jwt-decoder" locale="vi">trình giải mã JWT</ToolLink> giúp xử lý
          lỗi 401 do token hết hạn, và{" "}
          <ToolLink id="url-encoder" locale="vi">bộ mã hóa URL</ToolLink> sửa các lỗi 400 do ký tự
          chưa được escape trong query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401 và 403 khác nhau như thế nào?",
      answer:
        "401 Unauthorized nghĩa là yêu cầu không có thông tin xác thực hợp lệ, và máy chủ gửi header WWW-Authenticate để client có thể xác thực. 403 Forbidden nghĩa là máy chủ đã hiểu yêu cầu nhưng từ chối nó, và gửi lại thông tin xác thực cũng không thay đổi được điều đó.",
    },
    {
      question: "Nên dùng 301 hay 308 cho chuyển hướng vĩnh viễn?",
      answer:
        "Cả hai đều là vĩnh viễn. Với 301, client có thể đổi POST thành GET khi đi theo chuyển hướng. 308 bắt buộc client lặp lại đúng phương thức và body, nên hãy dùng 308 cho các API endpoint nhận POST, PUT hoặc DELETE, và 301 cho việc chuyển trang thông thường.",
    },
    {
      question: "Khi nào API nên trả về 422 thay vì 400?",
      answer:
        "Trả về 400 khi không phân tích được yêu cầu, ví dụ JSON hỏng hoặc header sai định dạng. Trả về 422 khi yêu cầu đúng cú pháp nhưng nội dung không hợp lệ, chẳng hạn thiếu một trường bắt buộc hoặc một giá trị nằm ngoài phạm vi.",
    },
    {
      question: "502, 503 và 504 khác nhau như thế nào?",
      answer:
        "502 Bad Gateway và 504 Gateway Timeout đến từ một proxy hoặc load balancer: máy chủ upstream đã gửi phản hồi không hợp lệ (502) hoặc không phản hồi kịp (504). 503 Service Unavailable nghĩa là chính dịch vụ hiện không thể xử lý yêu cầu, ví dụ trong lúc bảo trì hoặc quá tải.",
    },
    {
      question: "Tại sao tôi không tìm thấy một mã trạng thái trong danh sách?",
      answer:
        "Danh sách gồm 62 mã từ 100 đến 511, tất cả đều lấy từ sổ đăng ký của IANA. Các mã riêng của nhà cung cấp như nginx 499 hay Cloudflare 520 đến 527 không được đăng ký và không có trong danh sách. Các mã được đổi tên trong RFC 9110 có thể tìm bằng cả hai tên: Payload Too Large và Content Too Large đều tìm thấy 413.",
    },
  ],
};
