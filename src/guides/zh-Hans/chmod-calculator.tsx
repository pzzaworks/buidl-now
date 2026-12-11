import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "无任何权限"],
  ["1", "--x", "仅执行"],
  ["2", "-w-", "仅写入"],
  ["3", "-wx", "写入和执行"],
  ["4", "r--", "仅读取"],
  ["5", "r-x", "读取和执行"],
  ["6", "rw-", "读取和写入"],
  ["7", "rwx", "读取、写入和执行"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "chmod 计算器：八进制与符号形式的文件权限",
  features: [
    "用复选框为所有者、组和其他用户设置读取、写入和执行权限",
    "将 3 位或 4 位八进制模式转换为 rwx 表示法，也可以反向转换",
    "支持 setuid、setgid 和粘滞位，符号形式中显示为 s、S、t 和 T",
    "对无法识别的输入给出清晰的错误提示",
    "可直接复制的 chmod 命令",
    "755、644、777、700、600 和 444 预设",
    "按角色列出的权限明细表",
  ],
  body: (
    <>
      <Section title="计算 chmod 值">
        <P>
          计算器会让同一组权限的三种视图保持同步。你可以为 <strong>所有者（User）</strong>、<strong>组（Group）</strong> 和{" "}
          <strong>其他（World）</strong> 勾选 <strong>读取 (r)</strong>、<strong>写入 (w)</strong> 和 <strong>执行 (x)</strong>{" "}
          复选框，也可以在 <strong>数字（八进制）</strong> 中输入三位或四位数字，或者在 <strong>符号</strong>{" "}
          中输入九个字符。无论修改哪一个，另外两个都会跟着更新。
        </P>
        <P>
          输入区下方的 <strong>chmod 命令</strong> 显示要运行的命令，例如{" "}
          <C>chmod 640 filename</C>；复制后把 <C>filename</C> 替换成你的路径即可。<strong>常用预设</strong>{" "}
          中的按钮可以载入 755、644、777、700、600 和 444，<strong>恢复默认 (755)</strong> 会回到 <C>rwxr-xr-x</C>，<strong>权限明细</strong>{" "}
          表则列出每个角色的 4、2、1 位、对应的数字以及 rwx 三元组。
        </P>
      </Section>

      <Section title="八进制权限的原理">
        <P>
          三个角色各对应一个八进制数字，由读取（4）、写入（2）和执行（1）相加得到。第一位是文件的所有者，第二位是文件所属的组，第三位是其他所有人。输入 <C>640</C> 会得到 <C>rw-r-----</C>：所有者可以读取和写入（4 + 2），组可以读取（4），其他人没有任何权限（0）。在“符号”中输入{" "}
          <C>rwxr-x---</C> 会得到 <C>750</C>。
        </P>
        <Table caption="八进制权限数字" head={["数字", "符号", "含义"]} rows={digitRows} />
        <P>
          这种格式由 POSIX 定义；完整语法请参阅{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod 规范
          </Ext>{" "}
          和{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils 手册
          </Ext>
          。
        </P>
      </Section>

      <Section title="常用权限值">
        <Table
          caption="常用 chmod 值及其使用场景"
          head={["八进制", "符号", "典型用途"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "目录，以及所有人都可以运行的脚本和二进制文件"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "普通文件：网页、配置文件、源代码"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "私有目录，例如 ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "机密文件：SSH 私钥、.env 文件、令牌"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "任何人都不应修改的文件"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "任何人都可以修改或替换它；应避免使用"],
          ]}
        />
        <P>
          遇到“permission denied”错误就改成 777，通常只是掩盖了真正的问题，而真正的问题多半是所有者或组不对。先用 <C>ls -l</C>{" "}
          检查它们，再用 <C>chown</C> 修正，然后才考虑放宽模式。OpenSSH 也会拒绝使用其他用户可读的私钥，所以私钥需要设为 600（或 400）。
        </P>
      </Section>

      <Section title="文件与目录">
        <P>同样的权限位用在目录上时含义不同：</P>
        <List>
          <Item>
            <strong>r</strong> 可以列出目录中的文件名。
          </Item>
          <Item>
            <strong>w</strong> 可以在目录中创建、重命名和删除条目（需要同时具有 x）。
          </Item>
          <Item>
            <strong>x</strong> 可以进入目录并访问其中的文件。没有 x 时，仅有读取权限只能看到文件名，却无法访问文件本身。
          </Item>
        </List>
        <P>
          这就是为什么目录通常是 755 或 700，而文件是 644 或 600。递归执行{" "}
          <C>chmod -R 644</C> 会去掉每个目录的 x，把你自己锁在外面。请使用大写的 <C>X</C>，它只会给目录以及本来就有执行权限的文件加上执行权限：
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid、setgid 和粘滞位">
        <P>
          在另外三位前面再加一位八进制数字，用来存放特殊权限位：setuid（4）、setgid（2）和粘滞位（1）。可以在 <strong>数字（八进制）</strong>{" "}
          中输入 4 位模式，或者勾选 <strong>特殊权限位</strong> 下的 <strong>Setuid (4)</strong>、<strong>Setgid (2)</strong> 和{" "}
          <strong>粘滞位 (1)</strong> 复选框。没有设置任何特殊权限位时，模式以三位数字显示，所以 <C>0755</C> 会得到{" "}
          <C>chmod 755 filename</C>。
        </P>
        <Table
          caption="特殊权限位"
          head={["八进制", "符号", "含义"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid：程序以文件所有者的身份运行（passwd、sudo）"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid：以文件所属组的身份运行；用在目录上时，新文件会继承该目录的组"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "用在 /tmp 这类共享目录上的粘滞位：只有文件的所有者才能删除该文件"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "没有执行权限的 setuid，显示为大写 S（通常是个错误）"],
          ]}
        />
        <P>
          在符号形式中，特殊权限位会替换某个角色的执行字母：setuid 是所有者位置上的 <C>s</C>，setgid 是组位置上的 <C>s</C>，粘滞位是最后一个位置上的{" "}
          <C>t</C>。小写字母表示同时设置了执行权限，大写的 <C>S</C> 或 <C>T</C> 表示没有，所以 <C>rwxrwxrwT</C> 是 <C>1776</C>。给目录指定 3 位模式时，GNU chmod 会保留该目录的 setuid 和 setgid 位；要清除它们，需要像{" "}
          <C>chmod 00755 dir</C> 这样显式加上前导零。
        </P>
      </Section>

      <Section title="计算器不涵盖的内容">
        <List>
          <Item>
            <strong>相对的符号模式。</strong><C>u+x</C>、<C>g-w</C> 或 <C>a=r</C> 是 chmod 的语法，但“符号”字段只接受 <C>rwxr-xr-x</C>{" "}
            这种九个字符的形式，并且除 <C>S</C> 和 <C>T</C> 外都必须是小写。
          </Item>
          <Item>
            <strong>文件类型字符。</strong><C>ls -l</C> 会输出十个字符，例如{" "}
            <C>-rw-r--r--</C> 或 <C>drwxr-xr-x</C>。只需粘贴后九个。
          </Item>
        </List>
        <P>
          符号形式的每个位置只接受对应的字母或 <C>-</C>，所以 <C>wr-r--r--</C>{" "}
          会被拒绝，而不会被理解成别的东西。不符合格式的输入（数字大于 7、少于三位数字、字母位置不对、大写的 <C>RWX</C>）会在字段下方显示错误，例如{" "}
          <C>模式无效：请输入 3 位或 4 位八进制数字（0-7），例如 755 或 4755。</C>，在输入被修正之前，其他视图会保留上一个有效值。
        </P>
        <P>
          新文件的模式来自进程的 <C>umask</C>：在常见的 umask <C>022</C>{" "}
          下，文件初始为 644（666 去掉 022），目录初始为 755。
        </P>
      </Section>

      <Section title="隐私与相关工具">
        <P>
          所有计算都在你的浏览器中完成；你输入的任何内容都不会被发送到任何地方。如需进行其他八进制、二进制或十六进制转换，请使用{" "}
          <ToolLink id="number-base" locale="zh-Hans">数字进制转换器</ToolLink>。在配置服务器时，<ToolLink id="crontab-guru" locale="zh-Hans">Crontab Guru</ToolLink>{" "}
          可以解释 cron 调度，<ToolLink id="cidr-calculator" locale="zh-Hans">CIDR 计算器</ToolLink> 可以算出防火墙的地址范围。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755 是什么意思？",
      answer:
        "755 即 rwxr-xr-x：所有者可以读取、写入和执行（7 = 4 + 2 + 1），组和其他所有人可以读取和执行（5 = 4 + 1），但不能写入。这是目录以及允许他人运行的脚本或程序的常用模式。",
    },
    {
      question: "chmod 644 和 755 有什么区别？",
      answer:
        "两者都只允许所有者写入。644（rw-r--r--）不给任何人执行权限，适合普通文件。755（rwxr-xr-x）为所有人加上了执行权限，目录需要它才能进入，脚本需要它才能运行。",
    },
    {
      question: "如何把 rwx 权限转换成数字？",
      answer:
        "把九个字符分成三组，每组三个，每组中 r 加 4、w 加 2、x 加 1。rw-r----- 得到 6、4 和 0，即 640。把这个字符串输入到“符号”字段，计算器就会显示对应的数字和 chmod 命令。",
    },
    {
      question: "计算器支持 setuid、setgid 和粘滞位吗？",
      answer:
        "支持。可以输入 4755、2755 或 1777 这样的 4 位模式，勾选 Setuid (4)、Setgid (2) 或粘滞位 (1) 复选框，或者在“符号”字段的执行位置输入 s、S、t 或 T。4755 显示为 rwsr-xr-x，1777 显示为 rwxrwxrwt。",
    },
    {
      question: "为什么 chmod 777 不是个好主意？",
      answer:
        "777 允许系统上的每个用户修改或替换该文件；对于目录，还允许删除其中的任何文件。它很少能解决权限错误的真正原因，而真正的原因通常是所有者或组不对。请用 chown 修正所有权，并改用 755 或 644。",
    },
  ],
};
