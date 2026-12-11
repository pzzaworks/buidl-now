import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Trình tính địa chỉ IP và subnet",
  features: [
    "Subnet mask, wildcard mask, địa chỉ mạng và địa chỉ broadcast từ một địa chỉ IPv4 và prefix",
    "Host khả dụng đầu tiên và cuối cùng, tổng số địa chỉ và số host khả dụng",
    "Xử lý /31 và /32 theo RFC 3021",
    "Lớp địa chỉ theo hệ thống phân lớp (A đến E)",
    "Loại địa chỉ theo sổ đăng ký địa chỉ dùng cho mục đích đặc biệt của IANA: riêng tư, CGNAT, tài liệu, loopback, link-local, multicast, dành riêng, broadcast hoặc công khai",
    "Dạng nhị phân của địa chỉ và subnet mask",
  ],
  body: (
    <>
      <Section title="Tính subnet từ một địa chỉ IP">
        <P>
          Nhập một địa chỉ IPv4 vào <strong>Địa chỉ IP</strong> rồi nhấn{" "}
          <strong>Tính toán</strong>. Độ dài prefix có thể ghi thẳng vào địa chỉ (
          <C>192.168.1.100/24</C>) hoặc vào <strong>Tiền tố CIDR (tùy chọn)</strong>. Khi cả hai đều
          được điền, prefix viết sau dấu gạch chéo được ưu tiên, và khi không ô nào được điền, công
          cụ dùng <C>/24</C>. Vì vậy riêng <C>8.8.8.8</C> sẽ được tính như <C>8.8.8.8/24</C>.
        </P>
        <P>Kết quả được chia thành bốn ô:</P>
        <List>
          <Item>
            <strong>Thông tin mạng</strong>: địa chỉ kèm prefix, subnet mask, wildcard mask, địa
            chỉ mạng và địa chỉ broadcast cùng lớp IP theo hệ thống phân lớp.
          </Item>
          <Item>
            <strong>Dải host</strong>: host đầu tiên và cuối cùng, tổng số địa chỉ trong khối và
            số địa chỉ trong đó mà host có thể dùng.
          </Item>
          <Item>
            <strong>Loại địa chỉ</strong>: địa chỉ bạn nhập là công khai hay thuộc một khối dùng
            cho mục đích đặc biệt như không gian riêng tư, CGNAT, tài liệu hay loopback.
          </Item>
          <Item>
            <strong>Biểu diễn nhị phân</strong>: địa chỉ và mask được viết thành 32 bit trong bốn
            octet ngăn cách bằng dấu chấm, để bạn thấy phần mạng kết thúc ở đâu.
          </Item>
        </List>
        <P>
          Với <C>192.168.1.100/24</C>, dạng nhị phân đặt hai giá trị cạnh nhau. 24 bit 1 của mask
          phủ ba octet đầu, đó là phần mạng; octet cuối cùng là phần host:
        </P>
        <Pre label="Biểu diễn nhị phân">{`
IP Address   11000000.10101000.00000001.01100100
Subnet Mask  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Các con số được tính như thế nào">
        <P>
          Độ dài prefix <C>/n</C> nghĩa là <C>n</C> bit đầu tiên trong 32 bit xác định mạng. Mọi
          thứ khác đều suy ra từ đó, như mô tả trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Subnet mask</strong>: <C>n</C> bit 1 theo sau là các bit 0. <C>/20</C> là{" "}
            <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Wildcard mask</strong>: mask với mọi bit bị đảo, <C>0.0.15.255</C> với{" "}
            <C>/20</C>. ACL của Cisco và câu lệnh network của OSPF nhận dạng này thay vì mask.
          </Item>
          <Item>
            <strong>Địa chỉ mạng</strong>: địa chỉ AND với mask, nên mọi bit host đều bằng 0.
          </Item>
          <Item>
            <strong>Địa chỉ broadcast</strong>: địa chỉ mạng với mọi bit host được đặt thành 1.
          </Item>
          <Item>
            <strong>Tổng số địa chỉ</strong>: <C>2^(32 - n)</C>. <strong>Host khả dụng</strong> là
            con số đó trừ 2, vì địa chỉ mạng và địa chỉ broadcast không được gán cho host.
          </Item>
        </List>
        <Table
          caption="Ví dụ tính subnet"
          head={["Đầu vào", "Mask", "Mạng", "Broadcast", "Dải host", "Tổng / khả dụng"]}
          rows={prefixRows}
        />
        <P>
          Địa chỉ bạn nhập không nhất thiết phải là địa chỉ mạng. <C>172.20.3.4/20</C> là một host
          nằm trong <C>172.20.0.0/20</C>, và công cụ báo cáo khối đó.
        </P>
      </Section>

      <Section title="/31 và /32 là trường hợp đặc biệt">
        <P>
          Trừ đi hai địa chỉ là vô nghĩa với những khối nhỏ nhất, nên công cụ xử lý chúng theo
          cách router làm. Một <C>/31</C> có hai địa chỉ và cả hai đều khả dụng:{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> cho phép điều này trên
          các liên kết điểm-điểm, nơi không cần địa chỉ broadcast. Một <C>/32</C> là route tới một
          host duy nhất, được dùng cho giao diện loopback và trong quy tắc tường lửa. Trong cả hai
          trường hợp, host đầu tiên là địa chỉ mạng và host cuối cùng là địa chỉ broadcast.
        </P>
        <P>
          <C>/30</C> là khối điểm-điểm kinh điển: bốn địa chỉ, hai trong số đó khả dụng. Dùng{" "}
          <C>/31</C> thay thế sẽ tiết kiệm một nửa không gian trên mỗi liên kết.
        </P>
      </Section>

      <Section title="Lớp địa chỉ và loại địa chỉ">
        <P>
          <strong>Lớp IP</strong> được xác định từ octet đầu tiên theo hệ thống phân lớp cũ: A dưới
          128, B từ 128 đến 191, C từ 192 đến 223, D (multicast) từ 224 đến 239 và E (dành riêng)
          từ 240 trở lên. CIDR đã thay thế các lớp trong định tuyến, nên lớp chỉ cho bạn biết mask
          mặc định mà một hệ thống cũ sẽ giả định. Một mạng <C>10.1.2.3/16</C> vẫn được báo cáo là
          Lớp A.
        </P>
        <P>
          <strong>Loại địa chỉ</strong> xem xét địa chỉ bạn đã nhập (không phải phần còn lại của
          khối) và đối chiếu nó với{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            sổ đăng ký địa chỉ IPv4 dùng cho mục đích đặc biệt của IANA
          </Ext>{" "}
          và dải multicast:
        </P>
        <Table
          caption="Các loại địa chỉ mà công cụ nhận diện"
          head={["Hiển thị là", "Dải", "Được định nghĩa trong"]}
          rows={[
            ["Mạng này", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Riêng tư (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Không gian địa chỉ dùng chung (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Riêng tư (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Phân bổ giao thức IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Tài liệu (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Riêng tư (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Đo kiểm hiệu năng", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Tài liệu (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Tài liệu (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Dành riêng", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Broadcast giới hạn", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Công khai", "mọi địa chỉ còn lại", ""],
          ]}
        />
        <P>
          Mọi loại khác ngoài Công khai đều không phải không gian unicast thông thường trên
          internet. Ví dụ <C>100.64.1.1</C> hiển thị là{" "}
          <C>Không gian địa chỉ dùng chung (CGNAT)</C>, dải mà các nhà mạng dùng phía sau NAT của
          họ, <C>192.0.2.10</C> hiển thị là <C>Tài liệu (192.0.2.0/24)</C> và <C>0.0.0.0</C> hiển
          thị là <C>Mạng này</C>. Một vài khối nhỏ mà sổ đăng ký liệt kê là có thể truy cập toàn
          cầu, chẳng hạn các khối AS112, được báo cáo là Công khai.
        </P>
      </Section>

      <Section title="Quy tắc đầu vào và lỗi">
        <List>
          <Item>
            Chỉ hỗ trợ IPv4. Một địa chỉ IPv6 như <C>2001:db8::1</C> cho ra{" "}
            <C>Định dạng địa chỉ IP không hợp lệ. Dùng định dạng: x.x.x.x</C>; kèm prefix như{" "}
            <C>/64</C> thì bạn sẽ nhận <C>CIDR phải nằm trong khoảng 0 đến 32</C> trước.
          </Item>
          <Item>
            Địa chỉ cần đúng bốn octet từ 0 đến 255, chỉ được viết bằng chữ số thập phân.{" "}
            <C>192.168.1/24</C>, <C>192.168.1.300</C> và <C>192.168.1.1abc</C> đều bị từ chối với
            cùng lỗi định dạng. Prefix cũng phải là chữ số: <C>10.1.2.3/24abc</C> cho ra{" "}
            <C>CIDR phải nằm trong khoảng 0 đến 32</C>.
          </Item>
          <Item>
            Số 0 ở đầu được đọc theo hệ thập phân: <C>010.000.000.001/8</C> là <C>10.0.0.1</C>. Một
            số hàm hệ thống như <C>inet_aton</C> đọc số 0 ở đầu theo hệ bát phân, nên hãy tránh đệm
            số 0 trong tệp cấu hình.
          </Item>
          <Item>
            Ô để trống cho ra <C>Vui lòng nhập địa chỉ IP</C>. <strong>Đặt lại</strong> xóa cả hai
            ô và kết quả.
          </Item>
        </List>
        <P>
          Phép tính chỉ là số học bit đơn thuần trong trình duyệt của bạn. Địa chỉ không được gửi
          đi đâu, nên bạn có thể yên tâm dán các dải nội bộ.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để liệt kê các khối CIDR cho một địa chỉ đầu và địa chỉ cuối, hoặc chia một khối thành
          các subnet nhỏ hơn, hãy dùng{" "}
          <ToolLink id="cidr-calculator" locale="vi">
            trình tính CIDR
          </ToolLink>
          . Để chuyển một octet hay một mask giữa nhị phân, thập phân và hex, hãy dùng{" "}
          <ToolLink id="number-base" locale="vi">
            trình chuyển đổi hệ cơ số
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tìm địa chỉ mạng của một IP?",
      answer:
        "Áp subnet mask lên địa chỉ bằng phép AND theo bit, phép này đặt mọi bit host về 0. Với 172.20.3.4/20, mask là 255.255.240.0 và địa chỉ mạng là 172.20.0.0. Nhập địa chỉ và prefix vào công cụ để có kết quả trực tiếp.",
    },
    {
      question: "Một /24 có bao nhiêu host khả dụng?",
      answer:
        "Một /24 có 256 địa chỉ. Địa chỉ mạng và địa chỉ broadcast được dành riêng, còn lại 254 host khả dụng, ví dụ 192.168.1.1 đến 192.168.1.254 trong 192.168.1.0/24.",
    },
    {
      question: "Tại sao /31 hiển thị 2 host khả dụng?",
      answer:
        "RFC 3021 cho phép mạng /31 trên các liên kết điểm-điểm, nơi không cần địa chỉ mạng hay địa chỉ broadcast, nên cả hai địa chỉ đều có thể được gán. Công cụ tuân theo quy tắc đó cho /31 và coi /32 là một host khả dụng.",
    },
    {
      question: "Wildcard mask là gì?",
      answer:
        "Đó là subnet mask với mọi bit bị đảo ngược: các bit 0 đánh dấu phần phải khớp và các bit 1 đánh dấu phần có thể thay đổi. Với /24, mask là 255.255.255.0 và wildcard mask là 0.0.0.255. Access list của Cisco và cấu hình OSPF dùng dạng này.",
    },
    {
      question: "Công cụ có hỗ trợ IPv6 không?",
      answer:
        "Không. Nó làm việc với địa chỉ IPv4 và prefix từ /0 đến /32. Một địa chỉ IPv6 sẽ bị từ chối với lỗi định dạng không hợp lệ.",
    },
  ],
};
