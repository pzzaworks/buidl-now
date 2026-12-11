import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Mỗi 15 phút", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "vào phút 0, vào giờ 9, vào các ngày trong tuần 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "vào phút 0, mỗi 2 giờ", "0 */2 * * *"],
  ["30 4 1,15 * *", "vào phút 30, vào giờ 4, vào ngày 1,15 của tháng", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "vào phút 0, vào giờ 12, vào các tháng 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "vào phút 5, vào giờ 4, vào Chủ Nhật", "5 4 * * 0"],
  ["@weekly", "vào phút 0, vào giờ 0, vào Chủ Nhật", "0 0 * * 0"],
  ["@yearly", "vào phút 0, vào giờ 0, vào ngày 1 của tháng, vào Tháng 1", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Chạy theo lịch", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: giải thích một lịch crontab",
  features: [
    "Mô tả bằng ngôn ngữ dễ hiểu cho một lịch crontab 5 trường",
    "Phân tích từng trường, với tên và macro được chuẩn hóa thành số",
    "5 lần chạy tiếp theo theo ISO 8601 UTC",
    "Các macro chuẩn: @yearly, @annually, @monthly, @weekly, @daily và @hourly",
    "Mười hai biểu thức thông dụng, tải chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Giải thích một dòng crontab">
        <P>
          Gõ năm trường lịch của một dòng crontab vào <strong>Biểu thức Cron</strong> rồi nhấn{" "}
          <strong>Phân tích biểu thức</strong> hoặc Enter. Bỏ phần lệnh đi: <C>30 4 1,15 * *</C>,
          chứ không phải <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. Kết quả gồm ba phần:
        </P>
        <List>
          <Item>một dòng mô tả lịch chạy;</Item>
          <Item>
            <strong>Phân tích trường</strong>, hiển thị từng trường trong năm trường dưới tên của nó
            (phút, giờ, ngày trong tháng, tháng, ngày trong tuần) sau khi chuẩn hóa, đúng như cách
            chúng có hiệu lực;
          </Item>
          <Item>
            <strong>5 lần thực thi tiếp theo (UTC)</strong> dưới dạng timestamp ISO 8601.
          </Item>
        </List>
        <P>
          Danh sách <strong>Biểu thức Cron thường dùng</strong> tải một trong mười hai lịch điển hình
          chỉ với một cú nhấp, mỗi lịch được ghi nhãn bằng mô tả của nó. Việc phân tích dùng thư viện
          mã nguồn mở <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> ngay
          trong trình duyệt của bạn; không có gì được gửi đến máy chủ.
        </P>
      </Section>

      <Section title="Năm trường của crontab">
        <Pre label="dòng crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Mỗi trường nhận <C>*</C> cho giá trị bất kỳ, một số, một danh sách (<C>1,15</C>), một
          khoảng (<C>1-5</C>) hoặc một bước (<C>*/15</C>, <C>0-20/2</C>). Tên tháng và tên ngày trong
          tuần không phân biệt chữ hoa chữ thường. Định dạng này được mô tả trong trang hướng dẫn{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> và, với
          mức cơ bản của POSIX, trong đặc tả{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , vốn không bao gồm tên, bước hay macro.
        </P>
      </Section>

      <Section title="Các lịch ví dụ">
        <P>
          Mô tả và các trường đã chuẩn hóa mà công cụ hiển thị cho từng biểu thức. Tên được đổi thành
          số, <C>7</C> thành <C>0</C> cho Chủ Nhật và macro được mở rộng:
        </P>
        <Table
          caption="Ví dụ crontab kèm mô tả và phần phân tích trường của công cụ"
          head={["Biểu thức", "Mô tả", "Phân tích trường"]}
          rows={exampleRows}
        />
        <P>
          Mô tả được ghép từ các cụm từ ngắn và bao quát số đơn, danh sách, khoảng và bước{" "}
          <C>*/n</C>. Với các dạng nằm ngoài phạm vi đó, chẳng hạn khoảng có bước (<C>0-20/2</C>),{" "}
          <C>L</C>, <C>#</C>, hoặc một lịch đặt cả hai trường ngày, công cụ ghi{" "}
          <C>Chạy theo lịch</C> thay vì đoán, và danh sách lần chạy là nơi để kiểm tra.
        </P>
      </Section>

      <Section title="Các lần chạy tiếp theo và múi giờ">
        <P>
          Các lần chạy được tính theo múi giờ địa phương của trình duyệt và in ra theo UTC. Bắt đầu
          lúc 10:07 UTC, <C>*/15 * * * *</C> liệt kê:
        </P>
        <Pre label="5 lần thực thi tiếp theo (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Với các giờ cố định, múi giờ rất quan trọng. Cron daemon trên máy chủ dùng múi giờ của máy
          chủ (thường là UTC), nên <C>0 9 * * *</C> chạy lúc 09:00 ở đó. Trong một trình duyệt đặt
          múi giờ Berlin vào mùa đông, công cụ liệt kê cùng biểu thức đó ở <C>08:00:00.000Z</C>, vì
          nó tính 09:00 theo giờ Berlin. Hãy so sánh giờ UTC với đồng hồ của máy chủ, không phải của
          bạn.
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Ngày trong tháng và ngày trong tuần cùng lúc</strong>: cron chạy khi một trong
            hai trường khớp. <C>0 0 1-7 * 1</C> chạy vào mọi thứ Hai và vào từng ngày từ 1 đến 7,
            không chỉ vào thứ Hai đầu tiên, và công cụ ghi chú điều này bên dưới phần mô tả. Vì vậy
            một trường bao trùm mọi ngày, chẳng hạn <C>1-31</C>, khiến lịch chạy hằng ngày:{" "}
            <C>0 0 1-31 * 1</C> được hiển thị là <C>0 0 * * *</C>, <C>Lúc nửa đêm mỗi ngày</C>.
          </Item>
          <Item>
            <strong>
              Một trường ngày bắt đầu bằng <C>*</C>
            </strong>{" "}
            sẽ đảo ngược quy tắc. Khi đó Vixie cron và cronie chỉ chạy vào những ngày khớp cả hai
            trường, nên <C>0 0 */2 * 1</C> chạy vào các thứ Hai rơi vào ngày lẻ trong tháng (trong
            tháng 1 năm 2026 là ngày 5 và ngày 19), chứ không phải vào mọi thứ Hai và mọi ngày lẻ.
            Danh sách lần chạy tuân theo quy tắc này, điều mà bản thân cron-parser không làm.
          </Item>
          <Item>
            <strong>Sáu trường</strong>: crontab không có trường giây, nên <C>0 30 9 * * *</C> bị từ
            chối với{" "}
            <C>
              Lịch crontab có đúng 5 trường (phút giờ ngày-trong-tháng tháng ngày-trong-tuần) hoặc là
              một macro như @daily.
            </C>{" "}
            Thông báo tương tự xuất hiện với <C>@reboot</C>, vốn không có lịch nào để hiển thị, và với
            các macro mà cron không định nghĩa như <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Giá trị ngoài phạm vi</strong>: <C>60 * * * *</C> cho ra{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, và <C>0 0 * * 8</C> cho ra{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Ký tự không được hỗ trợ</strong>: <C>a b c d e</C> cho ra{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Phần mở rộng</strong>: công cụ cũng chấp nhận các phần mở rộng của cron-parser là{" "}
            <C>L</C>, <C>#</C> và <C>?</C>. Vixie cron và cronie chuẩn thì không, nên hãy thử các
            lịch đó trên chính hệ thống sẽ chạy chúng.
          </Item>
          <Item>
            <strong>Dấu phần trăm</strong>: trong phần lệnh của một dòng crontab thật, một dấu{" "}
            <C>%</C> không được escape sẽ bắt đầu standard input, nên <C>date +%F</C> phải được viết
            là <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để xem tới 20 lần chạy, biểu thức 6 trường có giây và bảng tham khảo cú pháp đầy đủ, hãy
          dùng{" "}
          <ToolLink id="cron-parser" locale="vi">
            trình phân tích biểu thức cron
          </ToolLink>
          . Để dựng biểu thức từ các danh sách thả xuống thay vì gõ, hãy dùng{" "}
          <ToolLink id="cron-generator" locale="vi">
            trình tạo cron
          </ToolLink>
          . Để so sánh một thời điểm chạy với Unix timestamp trong log của bạn, hãy dùng{" "}
          <ToolLink id="epoch-converter" locale="vi">
            trình chuyển đổi epoch
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "*/15 * * * * trong crontab có nghĩa là gì?",
      answer:
        "Nó chạy mỗi 15 phút: vào phút 0, 15, 30 và 45 của mọi giờ, mọi ngày. */15 trong trường phút là một bước trên toàn bộ khoảng 0-59.",
    },
    {
      question: "Làm thế nào để chạy cron job chỉ vào các ngày trong tuần?",
      answer:
        "Đặt 1-5 (hoặc MON-FRI) vào trường ngày trong tuần. 0 9 * * 1-5 chạy lúc 09:00 từ thứ Hai đến thứ Sáu, và công cụ mô tả nó là vào phút 0, vào giờ 9, vào các ngày trong tuần 1-5.",
    },
    {
      question: "Trong cron, Chủ Nhật là 0 hay 7?",
      answer:
        "Cả hai. Ngày trong tuần 0 và 7 đều là Chủ Nhật, và công cụ chuẩn hóa 7 thành 0 trong phần phân tích trường. Thứ Hai là 1 và thứ Bảy là 6.",
    },
    {
      question: "Tại sao công cụ từ chối biểu thức 6 trường của tôi?",
      answer:
        "Một dòng crontab có đúng năm trường lịch, bắt đầu bằng phút. Trường thứ sáu cho giây là tính năng của một số thư viện và trình lập lịch, không phải của cron. Hãy dùng Trình phân tích biểu thức Cron trên trang này cho các biểu thức 6 trường.",
    },
    {
      question: "Cron dùng múi giờ nào?",
      answer:
        "Múi giờ của máy hoặc dịch vụ chạy cron daemon, mà trên nhiều máy chủ là UTC. Công cụ này tính lịch theo múi giờ của trình duyệt và liệt kê các lần chạy theo UTC, nên hãy kiểm tra múi giờ của máy chủ trước khi dựa vào một giờ cố định.",
    },
  ],
};
