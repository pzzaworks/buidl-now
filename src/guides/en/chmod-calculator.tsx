import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "No access"],
  ["1", "--x", "Execute only"],
  ["2", "-w-", "Write only"],
  ["3", "-wx", "Write and execute"],
  ["4", "r--", "Read only"],
  ["5", "r-x", "Read and execute"],
  ["6", "rw-", "Read and write"],
  ["7", "rwx", "Read, write and execute"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Chmod calculator: octal and symbolic file permissions",
  features: [
    "Set read, write and execute for owner, group and other with checkboxes",
    "Convert a 3- or 4-digit octal mode to rwx notation and back",
    "Setuid, setgid and sticky bits, with s, S, t and T in symbolic form",
    "Clear errors for input that cannot be read",
    "Ready-to-copy chmod command",
    "Presets for 755, 644, 777, 700, 600 and 444",
    "Per-role permission breakdown table",
  ],
  body: (
    <>
      <Section title="Work out a chmod value">
        <P>
          The calculator keeps three views of the same permissions in sync. Tick the{" "}
          <strong>Read (r)</strong>, <strong>Write (w)</strong> and <strong>Execute (x)</strong>{" "}
          boxes for <strong>Owner (User)</strong>, <strong>Group</strong> and{" "}
          <strong>Other (World)</strong>, type three or four digits into <strong>Numeric (Octal)</strong>,
          or type nine characters into <strong>Symbolic</strong>. Whichever one you change, the
          other two follow.
        </P>
        <P>
          Below the inputs, <strong>chmod Command</strong> shows the command to run, for example{" "}
          <C>chmod 640 filename</C>; copy it and replace <C>filename</C> with your path. The{" "}
          <strong>Common Presets</strong> buttons load 755, 644, 777, 700, 600 and 444,{" "}
          <strong>Reset to Default (755)</strong> goes back to <C>rwxr-xr-x</C>, and the{" "}
          <strong>Permission Breakdown</strong> table lists each role with its 4, 2 and 1 bits,
          its digit and its rwx triplet.
        </P>
      </Section>

      <Section title="How octal permissions work">
        <P>
          Each of the three roles gets one octal digit, built by adding read (4), write (2) and
          execute (1). The first digit is the file&apos;s owner, the second its group, the third
          everyone else. Typing <C>640</C> gives <C>rw-r-----</C>: the owner can read and write
          (4 + 2), the group can read (4), and others get nothing (0). Typing{" "}
          <C>rwxr-x---</C> into Symbolic gives <C>750</C>.
        </P>
        <Table caption="Octal permission digits" head={["Digit", "Symbolic", "Meaning"]} rows={digitRows} />
        <P>
          The format is defined by POSIX; see the{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod specification
          </Ext>{" "}
          and the{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils manual
          </Ext>{" "}
          for the full syntax.
        </P>
      </Section>

      <Section title="Common permission values">
        <Table
          caption="Common chmod values and where they are used"
          head={["Octal", "Symbolic", "Typical use"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Directories, scripts and binaries everyone may run"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Regular files: web pages, config, source code"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Private directories such as ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Secrets: SSH private keys, .env files, tokens"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Files nobody should modify"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Anyone can change or replace it; avoid"],
          ]}
        />
        <P>
          Reaching for 777 to fix a &quot;permission denied&quot; error usually hides the real
          problem, which is most often the wrong owner or group. Check them with <C>ls -l</C> and
          fix them with <C>chown</C> before widening the mode. OpenSSH also refuses to use a
          private key that other users can read, so keys need 600 (or 400).
        </P>
      </Section>

      <Section title="Files vs directories">
        <P>The same bits mean different things on a directory:</P>
        <List>
          <Item>
            <strong>r</strong> lists the names in the directory.
          </Item>
          <Item>
            <strong>w</strong> creates, renames and deletes entries in it (together with x).
          </Item>
          <Item>
            <strong>x</strong> lets you enter the directory and reach the files inside it. Without
            x, read access alone gives you the names but not the files.
          </Item>
        </List>
        <P>
          That is why directories are usually 755 or 700 and files 644 or 600. A recursive{" "}
          <C>chmod -R 644</C> removes x from every directory and locks you out of them. Use a
          capital <C>X</C>, which adds execute only to directories and to files that already have
          it:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid and the sticky bit">
        <P>
          A fourth octal digit in front of the other three holds the special bits: setuid (4),
          setgid (2) and sticky (1). Type a 4-digit mode into <strong>Numeric (Octal)</strong> or
          tick the <strong>Setuid (4)</strong>, <strong>Setgid (2)</strong> and{" "}
          <strong>Sticky (1)</strong> boxes under <strong>Special bits</strong>. When no special
          bit is set the mode is shown with three digits, so <C>0755</C> gives{" "}
          <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Special permission bits"
          head={["Octal", "Symbolic", "Meaning"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: the program runs as the file's owner (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: runs as the file's group; on a directory, new files inherit its group"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky on a shared directory such as /tmp: only a file's owner can delete it"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid without execute, shown as a capital S (usually a mistake)"],
          ]}
        />
        <P>
          In symbolic form the special bits replace the execute letter of one role: <C>s</C> in
          the owner position for setuid, <C>s</C> in the group position for setgid and <C>t</C> in
          the last position for sticky. A lowercase letter means execute is set as well, an
          uppercase <C>S</C> or <C>T</C> means it is not, so <C>rwxrwxrwT</C> is <C>1776</C>.
          GNU chmod keeps the setuid and setgid bits of a directory when you give a 3-digit mode;
          clear them with an explicit leading zero such as <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="What the calculator does not cover">
        <List>
          <Item>
            <strong>Relative symbolic modes.</strong> <C>u+x</C>, <C>g-w</C> or <C>a=r</C> are
            chmod syntax, but the Symbolic field only accepts the nine-character <C>rwxr-xr-x</C>{" "}
            form, in lowercase apart from <C>S</C> and <C>T</C>.
          </Item>
          <Item>
            <strong>The file type character.</strong> <C>ls -l</C> prints ten characters, such as{" "}
            <C>-rw-r--r--</C> or <C>drwxr-xr-x</C>. Paste only the last nine.
          </Item>
        </List>
        <P>
          Each symbolic position accepts only its own letter or <C>-</C>, so <C>wr-r--r--</C> is
          rejected instead of being read as something else. Input that does not fit (a digit above
          7, fewer than three digits, letters in the wrong place, uppercase <C>RWX</C>) shows an
          error under the field, such as{" "}
          <C>Invalid mode: enter 3 or 4 octal digits (0-7), such as 755 or 4755.</C>, and the
          other views keep the last valid value until the input is fixed.
        </P>
        <P>
          New files get their mode from the process&apos;s <C>umask</C>: with the common umask{" "}
          <C>022</C>, files start at 644 (666 with 022 masked out) and directories at 755.
        </P>
      </Section>

      <Section title="Privacy and related tools">
        <P>
          Everything is computed in your browser; nothing you type is sent anywhere. For other
          octal, binary or hex conversions use the{" "}
          <ToolLink id="number-base">Number Base Converter</ToolLink>. When you are setting up a
          server, the <ToolLink id="crontab-guru">Crontab Guru</ToolLink> explains cron schedules
          and the <ToolLink id="cidr-calculator">CIDR Calculator</ToolLink> works out firewall
          ranges.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What does chmod 755 mean?",
      answer:
        "755 is rwxr-xr-x: the owner can read, write and execute (7 = 4 + 2 + 1), while the group and everyone else can read and execute (5 = 4 + 1) but not write. It is the usual mode for directories and for scripts or programs that others may run.",
    },
    {
      question: "What is the difference between chmod 644 and 755?",
      answer:
        "Both let only the owner write. 644 (rw-r--r--) gives nobody execute permission, which suits regular files. 755 (rwxr-xr-x) adds execute for everyone, which a directory needs to be entered and a script needs to be run.",
    },
    {
      question: "How do I convert rwx permissions to numbers?",
      answer:
        "Split the nine characters into three groups of three and add 4 for r, 2 for w and 1 for x in each group. rw-r----- becomes 6, 4 and 0, so 640. Type the string into the Symbolic field and the calculator shows the number and the chmod command.",
    },
    {
      question: "Does the calculator support setuid, setgid and the sticky bit?",
      answer:
        "Yes. Type a 4-digit mode such as 4755, 2755 or 1777, tick the Setuid (4), Setgid (2) or Sticky (1) box, or type s, S, t or T in the execute positions of the Symbolic field. 4755 is shown as rwsr-xr-x and 1777 as rwxrwxrwt.",
    },
    {
      question: "Why is chmod 777 a bad idea?",
      answer:
        "777 lets every user on the system change or replace the file, and for a directory, delete any file in it. It rarely fixes the real cause of a permission error, which is usually the wrong owner or group. Fix ownership with chown and use 755 or 644 instead.",
    },
  ],
};
