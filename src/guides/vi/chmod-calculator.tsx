import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Không có quyền"],
  ["1", "--x", "Chỉ thực thi"],
  ["2", "-w-", "Chỉ ghi"],
  ["3", "-wx", "Ghi và thực thi"],
  ["4", "r--", "Chỉ đọc"],
  ["5", "r-x", "Đọc và thực thi"],
  ["6", "rw-", "Đọc và ghi"],
  ["7", "rwx", "Đọc, ghi và thực thi"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Trình tính Chmod: quyền tệp dạng bát phân và ký hiệu",
  features: [
    "Đặt quyền đọc, ghi và thực thi cho owner, group và other bằng ô đánh dấu",
    "Chuyển mode bát phân 3 hoặc 4 chữ số sang ký hiệu rwx và ngược lại",
    "Các bit setuid, setgid và sticky, với s, S, t và T ở dạng ký hiệu",
    "Báo lỗi rõ ràng cho đầu vào không đọc được",
    "Lệnh chmod sẵn sàng để sao chép",
    "Mẫu có sẵn cho 755, 644, 777, 700, 600 và 444",
    "Bảng phân tích quyền theo từng vai trò",
  ],
  body: (
    <>
      <Section title="Tính giá trị chmod">
        <P>
          Trình tính giữ ba cách hiển thị của cùng một bộ quyền luôn đồng bộ. Đánh dấu các ô{" "}
          <strong>Đọc (r)</strong>, <strong>Ghi (w)</strong> và <strong>Thực thi (x)</strong>{" "}
          cho <strong>Chủ sở hữu (User)</strong>, <strong>Nhóm</strong> và{" "}
          <strong>Khác (World)</strong>, gõ ba hoặc bốn chữ số vào{" "}
          <strong>Dạng số (bát phân)</strong>, hoặc gõ chín ký tự vào <strong>Dạng ký hiệu</strong>. Bạn
          thay đổi cái nào thì hai cái còn lại sẽ theo.
        </P>
        <P>
          Bên dưới các ô nhập, <strong>Lệnh chmod</strong> hiển thị lệnh cần chạy, ví dụ{" "}
          <C>chmod 640 filename</C>; hãy sao chép nó và thay <C>filename</C> bằng đường dẫn của
          bạn. Các nút <strong>Mẫu thường dùng</strong> nạp 755, 644, 777, 700, 600 và 444,{" "}
          <strong>Đặt lại về mặc định (755)</strong> đưa về <C>rwxr-xr-x</C>, còn bảng{" "}
          <strong>Phân tích quyền</strong> liệt kê từng vai trò với các bit 4, 2 và 1, chữ số và
          bộ ba rwx của nó.
        </P>
      </Section>

      <Section title="Quyền bát phân hoạt động như thế nào">
        <P>
          Mỗi vai trò trong ba vai trò nhận một chữ số bát phân, được tạo bằng cách cộng đọc (4),
          ghi (2) và thực thi (1). Chữ số đầu tiên là của chủ sở hữu tệp, chữ số thứ hai là của
          group, chữ số thứ ba là của mọi người còn lại. Gõ <C>640</C> cho ra <C>rw-r-----</C>:
          chủ sở hữu được đọc và ghi (4 + 2), group được đọc (4), còn những người khác không có gì
          (0). Gõ <C>rwxr-x---</C> vào Dạng ký hiệu cho ra <C>750</C>.
        </P>
        <Table caption="Các chữ số quyền bát phân" head={["Chữ số", "Ký hiệu", "Ý nghĩa"]} rows={digitRows} />
        <P>
          Định dạng này được POSIX định nghĩa; xem{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            đặc tả chmod
          </Ext>{" "}
          và{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            tài liệu GNU coreutils
          </Ext>{" "}
          để biết cú pháp đầy đủ.
        </P>
      </Section>

      <Section title="Các giá trị quyền thông dụng">
        <Table
          caption="Các giá trị chmod thông dụng và nơi chúng được dùng"
          head={["Bát phân", "Ký hiệu", "Công dụng điển hình"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Thư mục, script và tệp nhị phân mà ai cũng được chạy"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Tệp thông thường: trang web, cấu hình, mã nguồn"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Thư mục riêng tư như ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Bí mật: khóa riêng SSH, tệp .env, token"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Tệp không ai được sửa đổi"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Ai cũng có thể thay đổi hoặc thay thế nó; nên tránh"],
          ]}
        />
        <P>
          Dùng 777 để sửa lỗi “permission denied” thường chỉ che giấu vấn đề thật, mà phần lớn là
          sai chủ sở hữu hoặc sai group. Hãy kiểm tra chúng bằng <C>ls -l</C> và sửa bằng{" "}
          <C>chown</C> trước khi nới rộng mode. OpenSSH cũng từ chối dùng một khóa riêng mà người
          dùng khác đọc được, nên khóa cần 600 (hoặc 400).
        </P>
      </Section>

      <Section title="Tệp và thư mục">
        <P>Cùng các bit đó lại mang ý nghĩa khác trên một thư mục:</P>
        <List>
          <Item>
            <strong>r</strong> liệt kê các tên trong thư mục.
          </Item>
          <Item>
            <strong>w</strong> tạo, đổi tên và xóa các mục trong đó (cùng với x).
          </Item>
          <Item>
            <strong>x</strong> cho phép bạn vào thư mục và truy cập các tệp bên trong. Không có x,
            riêng quyền đọc chỉ cho bạn các tên chứ không cho bạn các tệp.
          </Item>
        </List>
        <P>
          Đó là lý do thư mục thường là 755 hoặc 700, còn tệp là 644 hoặc 600. Một lệnh đệ quy{" "}
          <C>chmod -R 644</C> sẽ gỡ x khỏi mọi thư mục và khóa bạn ở ngoài. Hãy dùng chữ{" "}
          <C>X</C> hoa, vốn chỉ thêm quyền thực thi cho thư mục và cho những tệp vốn đã có quyền
          đó:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid và sticky bit">
        <P>
          Một chữ số bát phân thứ tư đứng trước ba chữ số kia chứa các bit đặc biệt: setuid (4),
          setgid (2) và sticky (1). Gõ một mode 4 chữ số vào <strong>Dạng số (bát phân)</strong> hoặc
          đánh dấu các ô <strong>Setuid (4)</strong>, <strong>Setgid (2)</strong> và{" "}
          <strong>Sticky (1)</strong> trong <strong>Bit đặc biệt</strong>. Khi không có bit đặc
          biệt nào được đặt, mode được hiển thị bằng ba chữ số, nên <C>0755</C> cho ra{" "}
          <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Các bit quyền đặc biệt"
          head={["Bát phân", "Ký hiệu", "Ý nghĩa"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: chương trình chạy với quyền của chủ sở hữu tệp (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: chạy với group của tệp; trên thư mục, tệp mới kế thừa group của nó"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky trên thư mục dùng chung như /tmp: chỉ chủ sở hữu tệp mới xóa được tệp đó"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid không có thực thi, hiển thị bằng chữ S hoa (thường là nhầm lẫn)"],
          ]}
        />
        <P>
          Ở dạng ký hiệu, các bit đặc biệt thay thế chữ cái thực thi của một vai trò: <C>s</C> ở vị
          trí owner cho setuid, <C>s</C> ở vị trí group cho setgid và <C>t</C> ở vị trí cuối cho
          sticky. Chữ thường nghĩa là quyền thực thi cũng được đặt, chữ hoa <C>S</C> hoặc <C>T</C>{" "}
          nghĩa là không, nên <C>rwxrwxrwT</C> là <C>1776</C>. GNU chmod giữ nguyên các bit setuid
          và setgid của thư mục khi bạn đưa vào mode 3 chữ số; hãy xóa chúng bằng một số 0 đứng đầu
          tường minh như <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Những gì trình tính không bao quát">
        <List>
          <Item>
            <strong>Mode ký hiệu tương đối.</strong> <C>u+x</C>, <C>g-w</C> hay <C>a=r</C> là cú
            pháp của chmod, nhưng trường Dạng ký hiệu chỉ nhận dạng chín ký tự <C>rwxr-xr-x</C>, viết
            thường trừ <C>S</C> và <C>T</C>.
          </Item>
          <Item>
            <strong>Ký tự loại tệp.</strong> <C>ls -l</C> in ra mười ký tự, như{" "}
            <C>-rw-r--r--</C> hoặc <C>drwxr-xr-x</C>. Chỉ dán chín ký tự cuối.
          </Item>
        </List>
        <P>
          Mỗi vị trí ký hiệu chỉ nhận đúng chữ cái của nó hoặc <C>-</C>, nên <C>wr-r--r--</C> bị
          từ chối thay vì bị đọc thành thứ khác. Đầu vào không hợp lệ (một chữ số lớn hơn 7, ít hơn
          ba chữ số, chữ cái sai vị trí, <C>RWX</C> viết hoa) sẽ hiển thị lỗi dưới trường nhập, ví
          dụ{" "}
          <C>Chế độ không hợp lệ: nhập 3 hoặc 4 chữ số bát phân (0-7), ví dụ 755 hoặc 4755.</C>, và
          các cách hiển thị còn lại giữ giá trị hợp lệ cuối cùng cho đến khi đầu vào được sửa.
        </P>
        <P>
          Tệp mới nhận mode từ <C>umask</C> của tiến trình: với umask phổ biến <C>022</C>, tệp bắt
          đầu ở 644 (666 sau khi che bớt 022) và thư mục ở 755.
        </P>
      </Section>

      <Section title="Quyền riêng tư và công cụ liên quan">
        <P>
          Mọi thứ được tính trong trình duyệt của bạn; không có gì bạn gõ được gửi đi đâu cả. Để
          chuyển đổi bát phân, nhị phân hoặc hex khác, hãy dùng{" "}
          <ToolLink id="number-base" locale="vi">
            Trình chuyển đổi hệ cơ số
          </ToolLink>
          . Khi bạn thiết lập máy chủ,{" "}
          <ToolLink id="crontab-guru" locale="vi">
            Crontab Guru
          </ToolLink>{" "}
          giải thích lịch cron và{" "}
          <ToolLink id="cidr-calculator" locale="vi">
            Trình tính CIDR
          </ToolLink>{" "}
          tính toán các dải địa chỉ cho tường lửa.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755 nghĩa là gì?",
      answer:
        "755 là rwxr-xr-x: chủ sở hữu được đọc, ghi và thực thi (7 = 4 + 2 + 1), còn group và mọi người khác được đọc và thực thi (5 = 4 + 1) nhưng không được ghi. Đây là mode thường dùng cho thư mục và cho script hoặc chương trình mà người khác được phép chạy.",
    },
    {
      question: "chmod 644 và 755 khác nhau thế nào?",
      answer:
        "Cả hai đều chỉ cho chủ sở hữu ghi. 644 (rw-r--r--) không cấp quyền thực thi cho ai, phù hợp với tệp thông thường. 755 (rwxr-xr-x) thêm quyền thực thi cho mọi người, điều mà thư mục cần để có thể vào và script cần để có thể chạy.",
    },
    {
      question: "Làm sao chuyển quyền rwx sang số?",
      answer:
        "Chia chín ký tự thành ba nhóm ba ký tự và trong mỗi nhóm cộng 4 cho r, 2 cho w và 1 cho x. rw-r----- thành 6, 4 và 0, tức 640. Gõ chuỗi vào trường Dạng ký hiệu và trình tính sẽ hiển thị con số cùng lệnh chmod.",
    },
    {
      question: "Trình tính có hỗ trợ setuid, setgid và sticky bit không?",
      answer:
        "Có. Gõ một mode 4 chữ số như 4755, 2755 hoặc 1777, đánh dấu ô Setuid (4), Setgid (2) hoặc Sticky (1), hoặc gõ s, S, t hoặc T vào các vị trí thực thi của trường Dạng ký hiệu. 4755 được hiển thị là rwsr-xr-x và 1777 là rwxrwxrwt.",
    },
    {
      question: "Vì sao chmod 777 là ý tưởng tồi?",
      answer:
        "777 cho phép mọi người dùng trên hệ thống thay đổi hoặc thay thế tệp, và với thư mục thì xóa bất kỳ tệp nào trong đó. Nó hiếm khi sửa được nguyên nhân thật của lỗi quyền, vốn thường là sai chủ sở hữu hoặc sai group. Hãy sửa quyền sở hữu bằng chown và dùng 755 hoặc 644 thay thế.",
    },
  ],
};
