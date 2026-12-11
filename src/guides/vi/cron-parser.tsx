import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Mỗi 5 phút", "10:10, 10:15, 10:20 ngày 15/1"],
  ["30 3 * * *", "Hằng ngày lúc 03:30", "Ngày 16/1, 17/1, 18/1 lúc 03:30"],
  ["0 9 * * 1-5", "Các ngày trong tuần lúc 09:00", "Thứ Sáu 16/1, Thứ Hai 19/1, Thứ Ba 20/1 lúc 09:00"],
  ["0 0 1 * *", "Nửa đêm ngày 1 hằng tháng", "Ngày 1/2, 1/3, 1/4 lúc 00:00"],
  ["0 */6 * * *", "Mỗi 6 giờ, đúng đầu giờ", "15/1 12:00, 15/1 18:00, 16/1 00:00"],
  ["*/15 9-17 * * 1-5", "Mỗi 15 phút, từ 09:00 đến 17:45, các ngày trong tuần", "10:15, 10:30, 10:45 ngày 15/1"],
  ["0 0 1,15 * *", "Nửa đêm ngày 1 và ngày 15", "1/2, 15/2, 1/3"],
  ["0 12 * * SUN", "Chủ Nhật lúc 12 giờ trưa", "18/1, 25/1, 1/2 lúc 12:00"],
  ["0 0 L * *", "Nửa đêm ngày cuối cùng của tháng", "31/1, 28/2, 31/3"],
  ["0 0 * * 5L", "Nửa đêm Thứ Sáu cuối cùng của tháng", "30/1, 27/2, 27/3"],
  ["0 0 * * 1#1", "Nửa đêm Thứ Hai đầu tiên của tháng", "2/2, 2/3, 6/4"],
  ["@weekly", "Chủ Nhật lúc nửa đêm", "18/1, 25/1, 1/2"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Trình phân tích biểu thức cron",
  features: [
    "Mô tả biểu thức cron bằng ngôn ngữ thông thường",
    "1 đến 20 lần chạy tiếp theo theo ISO 8601 UTC",
    "Biểu thức 5 trường và 6 trường (có giây)",
    "Khoảng, danh sách, bước nhảy, L, #, H và các macro kiểu @daily",
    "Mẫu có sẵn cho các lịch thường dùng, chỉ một cú nhấp",
  ],
  body: (
    <>
      <Section title="Phân tích một biểu thức cron">
        <P>
          Gõ hoặc dán một biểu thức như <C>*/5 * * * *</C>, chọn số lần chạy sắp tới bạn muốn xem
          (1 đến 20) rồi nhấn <strong>Phân tích biểu thức</strong>. Bạn nhận được một dòng mô tả
          lịch chạy và các thời điểm chạy tiếp theo dưới dạng timestamp ISO 8601 theo UTC, sẵn sàng
          để sao chép. Một biểu thức không hợp lệ sẽ hiển thị lỗi của trình phân tích, ví dụ{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          Lịch chạy được tính bằng thư viện mã nguồn mở{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (phiên bản 5.4)
          ngay trong trình duyệt của bạn, theo múi giờ địa phương của trình duyệt, rồi in ra theo
          UTC. Công cụ không gửi biểu thức lên máy chủ và không lưu trữ nó. Phần mô tả bao gồm phút,
          giờ, ngày, tháng và thứ trong tuần; với những dạng không có câu mô tả tương ứng (giá trị
          giây khác 0, <C>L</C>, <C>#</C> hoặc đặt cả hai trường ngày), nó ghi “Chạy theo lịch” và
          danh sách lần chạy mới là nguồn tin cậy. Để{" "}
          <ToolLink id="cron-generator" locale="vi">
            tạo biểu thức cron một cách trực quan
          </ToolLink>
          , hãy dùng trình tạo, rồi dán kết quả vào đây.
        </P>
      </Section>

      <Section title="Bảng tra nhanh cú pháp cron">
        <P>
          Một biểu thức chuẩn có năm trường phân tách bằng khoảng trắng. Nếu bạn nhập sáu trường,
          trường đầu tiên là giây.
        </P>
        <Table
          head={["Trường", "Giá trị cho phép", "Ghi chú"]}
          rows={[
            ["Giây (tùy chọn, chỉ với 6 trường)", "0-59", "Trường đầu tiên khi có sáu trường"],
            ["Phút", "0-59", ""],
            ["Giờ", "0-23", "Đồng hồ 24 giờ"],
            ["Ngày trong tháng", "1-31", <>Cũng nhận <C>L</C></>],
            ["Tháng", "1-12", <><C>JAN</C>-<C>DEC</C> cũng dùng được</>],
            ["Thứ trong tuần", "0-7", <>0 và 7 đều là Chủ Nhật; <C>SUN</C>-<C>SAT</C> cũng dùng được</>],
          ]}
        />
        <Table
          head={["Cú pháp", "Ý nghĩa", "Ví dụ"]}
          rows={[
            [<C key="c">*</C>, "Giá trị bất kỳ", <><C>* * * * *</C> mỗi phút</>],
            [<C key="c">?</C>, "Giá trị bất kỳ (bí danh của *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Danh sách", <><C>0 0 1,15 * *</C> vào ngày 1 và ngày 15</>],
            [<C key="c">-</C>, "Khoảng", <><C>0 9 * * 1-5</C> từ Thứ Hai đến Thứ Sáu</>],
            [<C key="c">/</C>, "Bước nhảy", <><C>*/5</C> mỗi giá trị thứ 5; <C>5/15</C> nghĩa là 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Cuối cùng", <><C>L</C> trong trường ngày trong tháng là ngày cuối tháng; <C>5L</C> trong trường thứ trong tuần là Thứ Sáu cuối cùng</>],
            [<C key="c">#</C>, "Thứ thứ N trong tháng", <><C>1#1</C> Thứ Hai đầu tiên, <C>2#3</C> Thứ Ba thứ ba</>],
            [<C key="c">H</C>, "Một giá trị được chọn sẵn cho bạn", <><C>H 3 * * *</C> chạy một lần trong giờ 3; ở đây phút được chọn ngẫu nhiên mỗi lần phân tích</>],
          ]}
        />
        <P>
          Macro: <C>@yearly</C> (giống <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, cùng với <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> và <C>@weekends</C>. Chúng phải viết thường. <C>@reboot</C>,{" "}
          <C>@midnight</C> và <C>W</C> của Quartz (ngày làm việc gần nhất) không được hỗ trợ và sẽ
          trả về lỗi.
        </P>
      </Section>

      <Section title="Các ví dụ cron thường gặp">
        <P>
          Ba lần chạy tiếp theo của mỗi biểu thức, tính từ 2026-01-15 10:07 UTC (một ngày Thứ Năm)
          với múi giờ đặt là UTC. Nhấp vào một mẫu trong công cụ hoặc dán bất kỳ dòng nào để kiểm
          tra theo đồng hồ của chính bạn.
        </P>
        <Table head={["Biểu thức", "Ý nghĩa", "3 lần chạy tiếp theo (UTC)"]} rows={exampleRows} />
        <P>
          Một cái bẫy: khi cả ngày trong tháng và thứ trong tuần đều được đặt, cron sẽ chạy khi{" "}
          <em>một trong hai</em> khớp. <C>0 0 1-7 * 1</C> không phải là “Thứ Hai đầu tiên”; nó
          chạy vào mọi Thứ Hai và vào từng ngày từ 1 đến 7 (19/1, 26/1, 1/2, 2/2). Hãy dùng{" "}
          <C>0 0 * * 1#1</C> cho Thứ Hai đầu tiên.
        </P>
      </Section>

      <Section title="5 trường, 6 trường (có giây) và Quartz">
        <List>
          <Item>
            <strong>Unix cron (5 trường)</strong>: phút, giờ, ngày trong tháng, tháng, thứ trong
            tuần. Đây là định dạng các file crontab dùng, và đơn vị nhỏ nhất là một phút.
          </Item>
          <Item>
            <strong>6 trường với giây đứng đầu</strong>: được cron-parser và một số trình lập lịch
            JavaScript khác sử dụng. <C>0 30 9 * * *</C> là 09:30:00 mỗi ngày, và{" "}
            <C>*/10 * * * * *</C> chạy mỗi 10 giây (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 hoặc 7 trường, giây đứng đầu và năm là trường tùy chọn ở cuối. Một trong hai
            trường ngày phải là <C>?</C>, và thứ trong tuần chạy từ 1-7 với 1 là Chủ Nhật.
          </Item>
        </List>
        <P>
          Trình phân tích này đọc theo cách đánh số của Unix, nên một biểu thức Quartz được dán
          vào có thể mang nghĩa khác: <C>0 0 12 ? * 2</C> trong Quartz là 12 giờ trưa Thứ Hai,
          nhưng ở đây ngày 2 là Thứ Ba. Một biểu thức 7 trường có năm sẽ bị từ chối với thông báo
          “too many fields”. Trước khi sao chép một lịch chạy giữa các hệ thống, hãy kiểm tra xem hệ
          thống đích dùng phương ngữ nào.
        </P>
      </Section>

      <Section title="Múi giờ và giờ mùa hè (DST)">
        <P>
          Một cron daemon đánh giá biểu thức theo múi giờ của chính nó, mà trên nhiều máy chủ và
          trình lập lịch được lưu trữ sẵn là UTC. <C>0 9 * * *</C> trên một máy UTC chạy lúc 09:00
          UTC, tức 04:00 ở New York vào mùa đông. Công cụ này đánh giá biểu thức theo múi giờ của
          trình duyệt và in ra UTC, nên trên một laptop đặt múi giờ Berlin vào tháng Một,{" "}
          <C>0 9 * * *</C> sẽ liệt kê <C>08:00:00.000Z</C>. Nếu máy chủ của bạn chạy theo UTC, chỉ
          đọc phần giờ của kết quả như giờ công việc sẽ chạy ở đó khi đồng hồ của chính bạn cũng
          là UTC.
        </P>
        <P>
          Giờ mùa hè làm lịch chạy theo giờ địa phương lệch so với UTC. Với múi giờ đặt là{" "}
          <C>America/New_York</C>, <C>0 9 * * *</C> chạy lúc 14:00Z cho đến ngày 7 tháng 3 năm
          2026 và lúc 13:00Z kể từ ngày 8 tháng 3. Đêm hôm đó 02:30 không tồn tại, và cron-parser
          chạy <C>30 2 * * *</C> lúc 03:30 giờ địa phương thay vào đó; vào ngày 1 tháng 11 năm
          2026, khi 01:30 xảy ra hai lần, nó chỉ chạy <C>30 1 * * *</C> một lần. Các bản triển khai
          cron khác xử lý những giờ này khác nhau, nên hãy để công việc tránh khung 01:00 đến 03:00
          hoặc lập lịch theo UTC. Để so sánh các lần chạy với log, bạn có thể{" "}
          <ToolLink id="epoch-converter" locale="vi">
            chuyển thời điểm chạy thành Unix timestamp
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Phân tích cron trong code">
        <P>
          Cùng thư viện này chạy được trong Node.js. Truyền <C>tz</C> để cố định múi giờ và{" "}
          <C>currentDate</C> để bắt đầu đếm từ một thời điểm cố định:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          Trong Python, <Ext href="https://pypi.org/project/croniter/">croniter</Ext> làm cùng
          công việc đó:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Một khối <C>try</C>/<C>catch</C> bao quanh <C>CronExpressionParser.parse</C> cũng đóng
          vai trò trình kiểm tra hợp lệ: nó ném lỗi với giá trị vượt phạm vi, ký tự không xác định
          và nhiều hơn sáu trường. Thông tin nền về định dạng này có trên{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để đọc một biểu thức cron?",
      answer:
        "Đọc năm trường từ trái sang phải: phút, giờ, ngày trong tháng, tháng và thứ trong tuần. Dấu sao nghĩa là giá trị bất kỳ, nên 30 3 * * * là phút 30 của giờ 3 vào mọi ngày, tức 03:30 hằng ngày. Nếu có sáu trường, trường đầu tiên là giây.",
    },
    {
      question: "*/5 trong cron có nghĩa là gì?",
      answer:
        "Đó là một bước nhảy: mỗi giá trị thứ năm của trường, bắt đầu từ giá trị nhỏ nhất. Trong trường phút, */5 nghĩa là các phút 0, 5, 10 và cứ thế đến 55, nên công việc chạy mỗi 5 phút. Một giá trị bắt đầu sẽ thay đổi độ lệch: 5/15 nghĩa là các phút 5, 20, 35 và 50.",
    },
    {
      question: "Làm thế nào để xem các thời điểm chạy tiếp theo của một cron job?",
      answer:
        "Dán biểu thức vào trình phân tích ở trên, chọn số lần chạy bạn muốn (tối đa 20) rồi nhấn Phân tích biểu thức. Công cụ liệt kê các lần chạy sắp tới dưới dạng timestamp ISO 8601 UTC, được tính theo múi giờ của trình duyệt. Trong code, take() của cron-parser hoặc get_next() của croniter trả về cùng danh sách đó.",
    },
    {
      question: "Cron 5 trường và 6 trường khác nhau thế nào?",
      answer:
        "Biểu thức 5 trường bắt đầu bằng phút, nên khoảng cách ngắn nhất là một phút. Biểu thức 6 trường thêm trường giây ở đầu, được các thư viện như cron-parser hỗ trợ: 0 30 9 * * * là 09:30:00 mỗi ngày. Quartz cũng đặt giây ở đầu và cho phép trường thứ bảy cho năm.",
    },
    {
      question: "Cron dùng UTC hay giờ địa phương?",
      answer:
        "Cron dùng múi giờ của máy hoặc dịch vụ chạy nó, và nhiều máy chủ cùng trình lập lịch được lưu trữ sẵn dùng UTC. Công cụ này đánh giá biểu thức theo múi giờ của trình duyệt và in kết quả theo UTC. Nếu một công việc chạy vào giờ không mong đợi, hãy so sánh múi giờ của máy chủ với múi giờ bạn đã nghĩ tới.",
    },
    {
      question: "L và # trong cron có nghĩa là gì?",
      answer:
        "L nghĩa là cuối cùng: L trong trường ngày trong tháng là ngày cuối tháng, còn 5L trong trường thứ trong tuần là Thứ Sáu cuối cùng. # chọn thứ thứ n trong tháng, nên 1#1 là Thứ Hai đầu tiên và 2#3 là Thứ Ba thứ ba. Cả hai đều là phần mở rộng mà crontab Unix cổ điển không chấp nhận, nhưng cron-parser thì có.",
    },
  ],
};
