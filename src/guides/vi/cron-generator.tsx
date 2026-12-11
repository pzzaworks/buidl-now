import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo biểu thức Cron",
  features: [
    "Tạo biểu thức cron 5 trường từ các danh sách thả xuống",
    "Sáu mẫu có sẵn cho các lịch chạy thông dụng, chỉ một cú nhấp",
    "Giá trị bước cho phút và giờ, nhóm ngày trong tuần và cuối tuần",
    "Mô tả biểu thức bằng ngôn ngữ dễ hiểu",
    "Sao chép biểu thức chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo biểu thức cron từ các danh sách thả xuống">
        <P>
          Chọn một giá trị trong mỗi danh sách thả xuống trong năm danh sách, <strong>Phút</strong>,{" "}
          <strong>Giờ</strong>, <strong>Ngày trong tháng</strong>, <strong>Tháng</strong> và{" "}
          <strong>Ngày trong tuần</strong>, và trường <strong>Biểu thức Cron</strong> cập nhật theo
          từng lựa chọn, kèm nút sao chép bên cạnh. Bên dưới, ô <strong>Mô tả dễ đọc</strong> diễn
          giải lại biểu thức bằng ngôn ngữ dễ hiểu, để bạn kiểm tra xem mình đã tạo đúng điều mình
          muốn chưa. Mọi trường đều bắt đầu ở <strong>Mỗi (*)</strong>, cho ra <C>* * * * *</C>,
          “Mỗi phút”, và <strong>Đặt lại về mặc định</strong> đưa bạn trở lại đó.
        </P>
        <P>
          Hàng <strong>Mẫu nhanh</strong> điền cả năm trường cùng lúc: Mỗi phút, Mỗi giờ, Mỗi ngày
          lúc nửa đêm, Mỗi ngày lúc giữa trưa, Mỗi thứ Hai lúc 9 giờ sáng và Mỗi ngày trong tuần
          lúc 9 giờ sáng. Một mẫu chỉ là điểm xuất phát; sau đó bạn có thể đổi bất kỳ danh sách thả
          xuống nào. Ví dụ, Mỗi ngày trong tuần lúc 9 giờ sáng đặt <C>0 9 * * 1-5</C>, được mô tả là
          “Vào phút 0, vào lúc 9:00, vào các ngày trong tuần”.
        </P>
      </Section>

      <Section title="Mỗi danh sách thả xuống có những gì">
        <Table
          caption="Các giá trị có sẵn trong mỗi trường"
          head={["Trường", "Lựa chọn", "Phạm vi"]}
          rows={[
            ["Phút", <>Mỗi, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C>, hoặc một phút cụ thể</>, "0-59"],
            ["Giờ", <>Mỗi, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C>, hoặc một giờ cụ thể</>, "0-23"],
            ["Ngày trong tháng", "Mỗi, hoặc một ngày cụ thể", "1-31"],
            ["Tháng", "Mỗi, hoặc một tháng theo tên (được lưu bằng số của nó)", "1-12"],
            ["Ngày trong tuần", <>Mỗi, Ngày trong tuần (<C>1-5</C>), Cuối tuần (<C>0,6</C>), hoặc một ngày cụ thể</>, "0-6, Chủ Nhật là 0"],
          ]}
        />
        <P>
          Danh sách giờ hiển thị giá trị dạng <C>09:00</C> để dễ dò, nhưng chỉ phần giờ được đưa
          vào biểu thức; phần phút lấy từ trường Phút. Vì vậy Phút 30 với Giờ <C>*/2</C> cho ra{" "}
          <C>30 */2 * * *</C>, “Vào phút 30, mỗi 2 giờ”, còn Phút 0, Giờ 0, Ngày trong tháng 1 và
          Tháng là Tháng Một cho ra <C>0 0 1 1 *</C>, “Vào phút 0, vào lúc 0:00, vào ngày 1 của
          tháng, vào Tháng 1”.
        </P>
        <P>
          Các danh sách thả xuống bao gồm giá trị đơn, vài giá trị bước và hai nhóm ngày trong tuần.
          Bản thân cron còn chấp nhận danh sách như <C>0,30</C>, khoảng như <C>9-17</C>, bước trên
          bất kỳ trường nào và tên tháng hoặc tên ngày. Để dùng những thứ đó, hãy sao chép biểu thức
          đã tạo, sửa tay, rồi dán vào{" "}
          <ToolLink id="cron-parser" locale="vi">
            trình phân tích biểu thức cron
          </ToolLink>{" "}
          để xem các lần chạy tiếp theo. Hướng dẫn của trình phân tích cũng có bảng tra cứu cú pháp
          đầy đủ.
        </P>
      </Section>

      <Section title="Đọc phần mô tả cho đúng">
        <P>
          Phần mô tả được dựng theo từng trường và nối với nhau bằng dấu phẩy. Nó là một phép kiểm
          tra nhanh, không phải trình mô phỏng lịch chạy, nhưng nó tuân theo các quy tắc cron dùng
          khi chạy job:
        </P>
        <List>
          <Item>
            <strong>
              Phút dạng bước hoặc <C>*</C> với giờ cố định sẽ chạy nhiều lần.
            </strong>{" "}
            <C>*/15 9 * * *</C> được mô tả là “Mỗi 15 phút, từ 9:00 đến 9:45”: bốn lần chạy, lúc
            09:00, 09:15, 09:30 và 09:45. <C>* 9 * * *</C> đọc là “Mỗi phút, từ 9:00 đến 9:59”, 60
            lần chạy. Để chạy một lần duy nhất, hãy đặt trường Phút thành một con số: Phút 0 với Giờ
            9 cho ra <C>0 9 * * *</C>, “Vào phút 0, vào lúc 9:00”.
          </Item>
          <Item>
            <strong>Phút dạng bước với giờ dạng bước.</strong> <C>*/15 */2 * * *</C> đọc là “Mỗi
            15 phút, mỗi 2 giờ”. Cả hai bước đều được áp dụng: job chạy mỗi 15 phút trong mỗi giờ
            thứ hai, từ 00:00 đến 00:45, rồi 02:00 đến 02:45, và cứ thế tiếp tục.
          </Item>
          <Item>
            <strong>Ngày trong tháng và ngày trong tuần cùng lúc nghĩa là một trong hai ngày.</strong>{" "}
            <C>0 0 15 * 1</C> được mô tả là “Vào phút 0, vào lúc 0:00, vào ngày 15 của tháng hoặc
            vào Thứ Hai”. Cron chuẩn chạy nó vào ngày 15 <em>và</em> vào mọi thứ Hai: khi cả hai
            trường ngày đều bị giới hạn, một ngày khớp với bất kỳ trường nào cũng được tính.{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">Tài liệu crontab(5)</Ext>{" "}
            nêu rõ điều này. Tháng vẫn giới hạn cả hai, nên <C>0 9 1 1 1-5</C> đọc là “Vào phút 0,
            vào lúc 9:00, vào ngày 1 của tháng hoặc vào các ngày trong tuần, vào Tháng 1”. Hãy để
            một trong hai trường ngày ở Mỗi để chỉ giới hạn theo trường còn lại.
          </Item>
          <Item>
            <strong>Thời gian được hiển thị theo định dạng 24 giờ.</strong> Giờ 0 là 0:00 (nửa đêm)
            và giờ 12 là 12:00 (giữa trưa). Bản thân biểu thức luôn dùng đồng hồ 24 giờ.
          </Item>
        </List>
        <P>
          Khi còn nghi ngờ, hãy dán biểu thức vào{" "}
          <ToolLink id="cron-parser" locale="vi">
            trình phân tích
          </ToolLink>{" "}
          hoặc{" "}
          <ToolLink id="crontab-guru" locale="vi">
            Crontab Guru
          </ToolLink>
          , vốn liệt kê các thời điểm chạy thực tế sắp tới.
        </P>
      </Section>

      <Section title="Dùng biểu thức ở đâu">
        <P>
          Kết quả là định dạng năm trường cổ điển của cron trên Unix, được mô tả trong{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            đặc tả crontab của POSIX
          </Ext>
          . Cùng năm trường đó hoạt động trong hầu hết các bộ lập lịch, với vài khác biệt nhỏ:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Một dòng crontab chạy theo múi giờ của máy chủ.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              Lịch chạy của GitHub Actions
            </Ext>{" "}
            luôn chạy theo UTC, có thể bắt đầu muộn khi runner bận, và không chạy dày hơn 5 phút
            một lần.
          </Item>
          <Item>
            Một{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>{" "}
            dùng múi giờ của controller trừ khi bạn đặt <C>timeZone</C>.
          </Item>
          <Item>
            Quartz và Spring cần sáu trường trở lên, bắt đầu bằng giây, nên một biểu thức năm
            trường từ công cụ này cần thêm <C>0</C> ở đầu khi dùng ở đó. Quartz còn yêu cầu{" "}
            <C>?</C> ở một trong hai trường ngày.
          </Item>
        </List>
        <P>
          Vì giờ bạn chọn được đọc theo múi giờ mà bộ lập lịch sử dụng, hãy quyết định điều đó
          trước. 9 giờ sáng trên một máy chủ UTC không phải 9 giờ sáng ở văn phòng của bạn. Để đổi
          một lần chạy dự kiến thành Unix timestamp nhằm so sánh với log, hãy dùng{" "}
          <ToolLink id="epoch-converter" locale="vi">
            trình chuyển đổi epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Chạy trong trình duyệt của bạn">
        <P>
          Biểu thức và phần mô tả được JavaScript trong trang dựng lên khi bạn thay đổi các danh
          sách thả xuống. Không có gì được gửi tới máy chủ hay được lưu lại, và công cụ không lập
          lịch hay chạy bất cứ thứ gì: nó chỉ viết ra đoạn văn bản mà bạn dán vào bộ lập lịch của
          chính mình.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tạo biểu thức cron chạy mỗi ngày trong tuần lúc 9 giờ sáng?",
      answer:
        "Nhấn mẫu Mỗi ngày trong tuần lúc 9 giờ sáng, hoặc đặt Phút thành 0, Giờ thành 9 và Ngày trong tuần thành Ngày trong tuần (1-5). Kết quả là 0 9 * * 1-5. Nó chạy lúc 09:00 theo múi giờ của bộ lập lịch mà bạn dán nó vào.",
    },
    {
      question: "*/15 nghĩa là gì trong biểu thức cron?",
      answer:
        "Đó là một bước: cứ mỗi giá trị thứ 15 của trường, bắt đầu từ giá trị nhỏ nhất. Trong trường phút, */15 chạy vào các phút 0, 15, 30 và 45 của mọi giờ mà các trường khác cho phép.",
    },
    {
      question: "Vì sao job của tôi chạy vào nhiều ngày hơn tôi mong đợi?",
      answer:
        "Nếu bạn đặt cả Ngày trong tháng lẫn Ngày trong tuần, cron chuẩn sẽ chạy job khi một trong hai khớp, và phần mô tả cũng nói rõ như vậy: 0 0 15 * 1 đọc là \"vào ngày 15 của tháng hoặc vào Thứ Hai\" và chạy vào ngày 15 cũng như vào mọi thứ Hai. Hãy để một trong hai trường ở Mỗi (*) để chỉ giới hạn theo trường còn lại.",
    },
    {
      question: "Tôi có thể tạo biểu thức với khoảng hoặc danh sách không?",
      answer:
        "Các danh sách thả xuống cung cấp giá trị đơn, vài giá trị bước và các nhóm ngày trong tuần và cuối tuần. Với danh sách như 0,30 hoặc khoảng như 9-17, hãy sao chép biểu thức, sửa tay và kiểm tra thời điểm chạy bằng trình phân tích biểu thức cron.",
    },
    {
      question: "Trình tạo cron có dùng múi giờ của tôi không?",
      answer:
        "Không. Bản thân biểu thức cron không có múi giờ. Các giờ bạn chọn được đọc theo múi giờ của hệ thống chạy job, tức UTC trên GitHub Actions và nhiều máy chủ.",
    },
  ],
};
