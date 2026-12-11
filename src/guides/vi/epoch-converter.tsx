import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi Epoch: Unix timestamp sang ngày và ngược lại",
  features: [
    "Thời gian Unix epoch hiện tại, cập nhật trực tiếp",
    "Unix timestamp sang ngày ISO 8601 (UTC)",
    "Ngày sang Unix timestamp",
    "Tự động nhận diện giây, mili giây, micro giây và nano giây",
    "Chuyển đổi hàng loạt, mỗi dòng một timestamp",
    "Giây sang ngày, giờ, phút và giây",
  ],
  body: (
    <>
      <Section title="Chuyển đổi một Unix timestamp">
        <P>
          Ô ở trên cùng hiển thị thời gian Unix epoch hiện tại tính bằng giây, nhảy mỗi giây, cùng
          thời điểm đó dưới dạng ngày UTC ngay bên dưới. Phía dưới là bốn khung:
        </P>
        <List>
          <Item>
            <strong>Timestamp và ngày.</strong> Gõ hoặc dán một timestamp, ngày ISO 8601 sẽ xuất
            hiện ngay khi bạn gõ, kèm đơn vị được nhận diện (<C>s</C>, <C>ms</C>, <C>µs</C> hoặc{" "}
            <C>ns</C>) hiển thị cạnh trường nhập. Chiều ngược lại cũng được: gõ một ngày vào trường
            thứ hai và timestamp tính bằng giây sẽ xuất hiện. Nhấn{" "}
            <strong>Timestamp sang ngày dễ đọc</strong> khi trường đang trống sẽ nạp giây hiện tại.
          </Item>
          <Item>
            <strong>Nhập ngày thủ công.</strong> Điền năm, tháng và ngày, tùy chọn thêm giờ, phút
            và giây, để lấy timestamp tính bằng giây. Các trường này được đọc theo múi giờ địa
            phương của trình duyệt.
          </Item>
          <Item>
            <strong>Chuyển đổi hàng loạt.</strong> Dán nhiều timestamp, mỗi dòng một cái, và chuyển
            đổi tất cả cùng lúc.
          </Item>
          <Item>
            <strong>Giây sang ngày, giờ, phút.</strong> Tách một khoảng thời gian thành các phần:{" "}
            <C>90061</C> trở thành <C>1 ngày, 1 giờ, 1 phút, 1 giây</C>.
          </Item>
        </List>
        <P>
          Mọi phép tính đều chạy trong trình duyệt của bạn; công cụ không gửi đi hay lưu trữ
          timestamp của bạn.
        </P>
      </Section>

      <Section title="Giây hay mili giây?">
        <P>
          Một Unix timestamp đếm thời gian kể từ 1970-01-01T00:00:00Z, nhưng mỗi hệ thống đếm theo
          đơn vị khác nhau: công cụ Unix và hầu hết API dùng giây, JavaScript dùng mili giây, còn
          một số cơ sở dữ liệu, hệ thống tracing và log độ phân giải cao dùng micro giây hoặc nano
          giây. Trình chuyển đổi chọn đơn vị dựa trên độ lớn của con số:
        </P>
        <Table
          caption="Các đơn vị timestamp và cách nhận diện"
          head={["Đơn vị", "Số chữ số hiện nay", "Đọc theo đơn vị này khi giá trị", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Giây (s)", "10", "nhỏ hơn 10^11", <C key="e">1704067200</C>],
            ["Mili giây (ms)", "13", "từ 10^11 đến dưới 10^14", <C key="e">1704067200000</C>],
            ["Micro giây (µs)", "16", "từ 10^14 đến dưới 10^17", <C key="e">1704067200000000</C>],
            ["Nano giây (ns)", "19", "từ 10^17 trở lên", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          So sánh độ lớn thay vì đếm chữ số giúp các giá trị ngắn và giá trị âm vẫn được đọc đúng.{" "}
          <C>946684800</C> chỉ có 9 chữ số nhưng được đọc là giây và cho ra{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> chính là epoch, còn <C>-86400</C> là sớm hơn
          một ngày, <C>1969-12-31T00:00:00.000Z</C>. Phần thập phân cũng được chấp nhận, nên một
          giá trị <C>time.time()</C> của Python như <C>1700000000.123</C> trở thành{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Có hai giới hạn cần biết. Kết quả có độ chính xác đến mili giây, nên các chữ số micro
          giây và nano giây thừa sẽ bị bỏ: <C>1704067200123456789</C> hiển thị thành{" "}
          <C>2024-01-01T00:00:00.123Z</C>. Ngoài ra các khoảng chỉ chồng lên nhau ở rìa: một
          timestamp mili giây trước 1973-03-03 (nhỏ hơn 10^11) sẽ bị đọc là giây, và một giá trị
          giây sau năm 5138 sẽ bị đọc là mili giây.
        </P>
      </Section>

      <Section title="Lấy epoch hiện tại trong ngôn ngữ của bạn">
        <P>
          Mỗi dòng đều ghi rõ nó trả về giây hay mili giây; nhầm lẫn giữa hai đơn vị này là lỗi
          timestamp phổ biến nhất.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 và múi giờ">
        <P>
          Một Unix timestamp không có múi giờ: nó chỉ một thời điểm duy nhất, giống nhau ở mọi nơi.
          Trình chuyển đổi in thời điểm đó theo định dạng ISO 8601 ở UTC, ví dụ{" "}
          <C>2024-01-01T00:00:00.000Z</C>. Chữ <C>Z</C> ở cuối nghĩa là UTC (độ lệch bằng 0). Để
          đọc theo giờ địa phương, hãy cộng độ lệch của bạn: cùng thời điểm đó là 09:00 ngày 1
          tháng 1 ở Tokyo (UTC+9) và 19:00 ngày 31 tháng 12 ở New York (UTC-5). Unix time cũng bỏ
          qua giây nhuận, nên mỗi ngày dài đúng 86.400 giây.
        </P>
        <SubSection title="Ngày bạn gõ được đọc như thế nào">
          <List>
            <Item>
              Có <C>Z</C> hoặc độ lệch thì ngày là chính xác: <C>2024-01-01T03:00:00+03:00</C>{" "}
              cho ra <C>1704067200</C>.
            </Item>
            <Item>
              Chỉ có ngày, như <C>2024-01-01</C>, được hiểu là nửa đêm UTC và cũng cho ra{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Ngày và giờ không có độ lệch, như <C>2024-01-01T00:00:00</C>, cùng các trường Nhập
              ngày thủ công dùng múi giờ địa phương của trình duyệt. Hãy thêm <C>Z</C> khi bạn muốn
              nói UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Chuyển đổi timestamp hàng loạt">
        <P>
          Sao chép một cột timestamp từ log, CSV hoặc kết quả truy vấn cơ sở dữ liệu, dán vào
          Chuyển đổi hàng loạt và nhấn nút. Mỗi dòng được chuyển đổi riêng, với việc nhận diện đơn
          vị riêng, nên giây và mili giây có thể trộn lẫn. Dòng trống bị bỏ qua và bất cứ thứ gì
          không phải timestamp đều được đánh dấu Không hợp lệ:
        </P>
        <Pre label="Timestamp (mỗi dòng một cái)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Kết quả">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Invalid`}</Pre>
        <P>
          Kết quả có nút sao chép, nên bạn có thể dán cột đã chuyển đổi trở lại vào ghi chú hoặc
          ticket của mình.
        </P>
      </Section>

      <Section title="Sự cố năm 2038">
        <P>
          Nhiều hệ thống cũ lưu Unix time dưới dạng số nguyên có dấu 32 bit tính bằng giây. Giá
          trị lớn nhất của nó là 2<sup>31</sup> - 1 = <C>2147483647</C>, tức{" "}
          <C>2038-01-19T03:14:07.000Z</C>. Một giây sau, bộ đếm quay vòng về{" "}
          <C>-2147483648</C>, mà các hệ thống đó đọc thành <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          Cách khắc phục là dùng giá trị thời gian 64 bit, điều mà các hệ điều hành và ngôn ngữ 64
          bit hiện đại đã làm. Rủi ro nằm ở các thiết bị, định dạng tệp, giao thức và cột cơ sở dữ
          liệu 32 bit cũ: ví dụ kiểu <C>TIMESTAMP</C> của MySQL dừng ở 2038-01-19 03:14:07 UTC.
          Các trường 32 bit không dấu tồn tại lâu hơn, đến <C>4294967295</C> ={" "}
          <C>2106-02-07T06:28:15.000Z</C>. Ngày trong JavaScript không bị ảnh hưởng: chúng đếm mili
          giây trong một số thực 64 bit và vươn xa hơn cả hai mốc trên.
        </P>
      </Section>

      <Section title="Timestamp trên blockchain">
        <P>
          Ethereum và các chuỗi EVM khác dùng cùng chiếc đồng hồ này. Trong Solidity,{" "}
          <C>block.timestamp</C> là thời gian của block tính bằng giây Unix dưới dạng{" "}
          <C>uint256</C>, nên bạn có thể dán thẳng nó vào trình chuyển đổi. Kể từ The Merge, các
          slot của Ethereum cách nhau 12 giây, nên khoảng cách giữa hai block mainnet luôn là bội
          số của 12 giây. Hãy nhớ rằng timestamp thuộc về block, không phải thời điểm giao dịch
          được gửi đi.
        </P>
        <P>
          Để đi từ số block đến thời gian của nó, hãy dùng{" "}
          <ToolLink id="block-timestamp-converter" locale="vi">
            số block sang timestamp
          </ToolLink>
          . Để tìm hiểu nền tảng về chính epoch, xem{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Unix time trên Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Thời gian Unix epoch hiện tại là bao nhiêu?",
      answer:
        "Đó là số giây kể từ 1970-01-01T00:00:00Z, và ô ở đầu trang này hiển thị nó trực tiếp, cập nhật mỗi giây. Trong mã, Math.floor(Date.now() / 1000) trong JavaScript hoặc int(time.time()) trong Python trả về cùng giá trị đó.",
    },
    {
      question: "Vì sao timestamp của tôi có 13 chữ số?",
      answer:
        "Nó tính bằng mili giây, đơn vị mà Date.now() của JavaScript dùng. Chia cho 1000 để có giây, hoặc cứ dán nguyên: trình chuyển đổi tự động nhận diện mili giây, cũng như micro giây 16 chữ số và nano giây 19 chữ số.",
    },
    {
      question: "Làm sao chuyển epoch time sang ngày?",
      answer:
        "Dán timestamp vào trường Unix Timestamp và ngày ISO 8601 theo UTC sẽ xuất hiện ngay khi bạn gõ. Ví dụ, 1704067200 trở thành 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Unix timestamp có theo UTC không?",
      answer:
        "Bản thân Unix timestamp không có múi giờ: nó đếm số giây kể từ nửa đêm UTC ngày 1 tháng 1 năm 1970, nên cùng một con số mang nghĩa cùng một thời điểm ở mọi nơi. Trình chuyển đổi này hiển thị nó dưới dạng ngày UTC kết thúc bằng Z.",
    },
    {
      question: "Điều gì xảy ra vào năm 2038?",
      answer:
        "Vào 2038-01-19T03:14:07Z, Unix time vượt qua 2147483647, số nguyên có dấu 32 bit lớn nhất. Các hệ thống vẫn lưu thời gian bằng 32 bit sẽ quay vòng về một giá trị âm, được đọc thành tháng 12 năm 1901; các hệ thống 64 bit không bị ảnh hưởng.",
    },
    {
      question: "Làm sao lấy timestamp hiện tại trong JavaScript hoặc Python?",
      answer:
        "Trong JavaScript, Date.now() trả về mili giây và Math.floor(Date.now() / 1000) trả về giây. Trong Python, int(time.time()) trả về giây và time.time_ns() trả về nano giây.",
    },
  ],
};
