//! Text in a note. What people typed stays what they typed.

/// Writes typed text so that Markdown shows it exactly as it is.
///
/// People go on writing in these files, so a backslash only stands where a character
/// would mean something. `build01.example.test` stays as it is.
pub(super) fn plain(text: &str) -> String {
    let lines: Vec<_> = text.split('\n').map(plain_line).collect();
    let mut plain = String::with_capacity(text.len());
    for (index, line) in lines.iter().enumerate() {
        plain.push_str(line);
        if let Some(next) = lines.get(index + 1) {
            // Two spaces keep a line on its own. Without them, most programs join lines.
            let is_inside = !line.is_empty() && !next.is_empty();
            plain.push_str(if is_inside { "  \n" } else { "\n" });
        }
    }
    plain
}

fn plain_line(line: &str) -> String {
    // Spaces at the start of a line would turn it into code.
    let line = line.trim_start();
    let first = starts_a_block(line);
    let mut plain = String::with_capacity(line.len());
    let mut before = None;
    let mut rest = line.char_indices().peekable();
    while let Some((at, c)) = rest.next() {
        let after = rest.peek().map(|(_, c)| *c);
        if first == Some(at) || means_something(before, c, after) {
            plain.push('\\');
        }
        plain.push(c);
        before = Some(c);
    }
    plain
}

/// The place of a character that would start a list, a quote or a line across the page.
fn starts_a_block(line: &str) -> Option<usize> {
    let ends = |c: Option<char>| c.is_none_or(char::is_whitespace);
    let mut chars = line.chars();
    match chars.next()? {
        '>' => return Some(0),
        c @ ('-' | '+') => {
            let next = chars.next();
            return (ends(next) || next == Some(c)).then_some(0);
        }
        '=' if line.trim_end().chars().all(|c| c == '=') => return Some(0),
        _ => {}
    }
    let digits = line.len() - line.trim_start_matches(|c: char| c.is_ascii_digit()).len();
    let mut after = line[digits..].chars();
    (digits > 0 && matches!(after.next(), Some('.' | ')')) && ends(after.next())).then_some(digits)
}

/// True for a character that Markdown or Obsidian would take for more than itself.
fn means_something(before: Option<char>, c: char, after: Option<char>) -> bool {
    let is_word = |c: Option<char>| c.is_some_and(char::is_alphanumeric);
    let starts = before.is_none_or(char::is_whitespace);
    match c {
        '`' | '*' | '[' | ']' | '<' | '|' | '~' | '$' => true,
        '_' => !(is_word(before) && is_word(after)),
        '\\' => after.is_none_or(|c| c.is_ascii_punctuation()),
        '&' => after.is_some_and(|c| c.is_ascii_alphabetic() || c == '#'),
        // Tags, headings and names of paragraphs.
        '#' | '^' => starts,
        // Marked text and comments have two of them.
        '=' | '%' => before == Some(c) || after == Some(c),
        _ => false,
    }
}

/// Markdown that someone wrote, made safe for the note around it.
///
/// In Niteni, HTML is only text, and comments don't exist. Here, both could hide what
/// comes after them, and so could a block of code that was never closed.
pub(super) fn own_markdown(source: &str) -> String {
    let mut out = String::with_capacity(source.len());
    let mut open: Option<Fence> = None;
    for line in source.trim_end().lines() {
        let fence = Fence::read(line);
        match (&open, fence) {
            (Some(started), Some(fence)) if fence.closes(started) => open = None,
            (None, Some(fence)) if fence.may_open => open = Some(fence),
            (None, _) => {
                outside_of_code(line, &mut out);
                out.push('\n');
                continue;
            }
            _ => {}
        }
        out.push_str(line);
        out.push('\n');
    }
    if let Some(Fence { indent, mark, .. }) = open {
        out.push_str(&indent);
        out.push_str(&mark);
        out.push('\n');
    }
    out.truncate(out.trim_end().len());
    out
}

/// The line that starts or ends a block of code.
struct Fence {
    indent: String,
    /// Three or more of the same character.
    mark: String,
    /// Whether nothing else stands on the line, as at the end of a block.
    is_bare: bool,
    may_open: bool,
}

impl Fence {
    fn read(line: &str) -> Option<Self> {
        let text = line.trim_start();
        let c = text.chars().next().filter(|c| matches!(c, '`' | '~'))?;
        let rest = text.trim_start_matches(c);
        let mark = &text[..text.len() - rest.len()];
        (mark.len() >= 3).then(|| Self {
            indent: line[..line.len() - text.len()].to_owned(),
            mark: mark.to_owned(),
            is_bare: rest.trim().is_empty(),
            // "```a```" is code inside a sentence.
            may_open: c == '~' || !rest.contains('`'),
        })
    }

    fn closes(&self, started: &Self) -> bool {
        self.is_bare && self.mark.starts_with(&started.mark)
    }
}

/// Copies a line, and disarms what Niteni would have shown as text.
fn outside_of_code(line: &str, out: &mut String) {
    let mut rest = line;
    while let Some(at) = rest.find(['`', '<', '$', '%', '\\']) {
        out.push_str(&rest[..at]);
        rest = &rest[at..];
        let ticks = rest.len() - rest.trim_start_matches('`').len();
        let taken = if ticks > 0 {
            // Code inside a sentence is copied as a whole, if it ends on this line.
            let mark = &rest[..ticks];
            let end = code_end(&rest[ticks..], mark);
            ticks + end.unwrap_or_default()
        } else if let Some(after) = rest.strip_prefix('\\') {
            // Whatever comes next was disarmed by the person who wrote it.
            1 + after.chars().next().map_or(0, char::len_utf8)
        } else {
            let is_address = ["<https://", "<http://", "<mailto:"]
                .iter()
                .any(|start| rest.starts_with(start));
            let is_one_percent = rest.starts_with('%') && !rest.starts_with("%%");
            if !is_address && !is_one_percent {
                out.push('\\');
            }
            1
        };
        out.push_str(&rest[..taken]);
        rest = &rest[taken..];
    }
    out.push_str(rest);
}

/// How much text belongs to code that was started with `mark`, with its end.
fn code_end(text: &str, mark: &str) -> Option<usize> {
    let mut from = 0;
    while let Some(at) = text[from..].find('`') {
        let start = from + at;
        let run = text[start..].len() - text[start..].trim_start_matches('`').len();
        if run == mark.len() {
            return Some(start + run);
        }
        from = start + run;
    }
    None
}

/// Text of several lines that stays together below its dash.
pub(super) fn below_a_dash(text: &str) -> String {
    text.replace('\n', "\n  ")
}

/// Puts text into a block of code, whatever is in it.
pub(super) fn code(text: &str, language: &str) -> String {
    let longest = text
        .split(|c| c != '`')
        .map(str::len)
        .max()
        .unwrap_or_default();
    let mark = "`".repeat(longest.max(2) + 1);
    let language: String = language
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .collect::<String>()
        .to_lowercase();
    format!("{mark}{language}\n{text}\n{mark}")
}

/// A value for the facts at the top of a note.
pub(super) fn quoted(value: &str) -> String {
    let mut quoted = String::from("\"");
    for c in value.chars() {
        match c {
            '"' | '\\' => quoted.extend(['\\', c]),
            '\n' => quoted.push_str("\\n"),
            c if c.is_control() => quoted.push_str(&format!("\\u{:04X}", u32::from(c))),
            c => quoted.push(c),
        }
    }
    quoted.push('"');
    quoted
}

#[cfg(test)]
mod tests {
    use niteni_core::prose::{Block, Inline, blocks, plain};

    use super::{plain as typed, *};

    /// What people see. Anything but ordinary text would be a mistake.
    fn shown(markdown: &str) -> String {
        let paragraphs = blocks(markdown).into_iter().map(|block| match block {
            Block::Paragraph { text } => text
                .into_iter()
                .map(|part| match part {
                    Inline::Text { text } => text,
                    Inline::Break => "\n".to_owned(),
                    Inline::Link { text, .. } => plain(&text),
                    other => panic!("{other:?} in {markdown}"),
                })
                .collect::<String>(),
            other => panic!("{other:?} in {markdown}"),
        });
        paragraphs.collect::<Vec<_>>().join("\n\n")
    }

    #[test]
    fn ordinary_text_stays_readable() {
        for text in [
            "Searched build01.example.test for DB_PASSWORD (twice).",
            "Used `C:\\Users`, 100% of it, a+b, C# and 5 > 3.",
            "https://example.test/a_b?c=d#e",
            "-v is an option",
        ] {
            let same = text.replace('`', "");
            assert_eq!(typed(&same), same);
        }
    }

    #[test]
    fn typed_text_is_shown_exactly_as_it_was_typed() {
        for text in [
            "# Not a heading",
            "- not a list",
            "+ nor this",
            "1. nor this",
            "12) nor this",
            "> not a quote",
            "---",
            "Title\n===",
            "Title\n---",
            "*.env, **loud**, _quiet_, ~~gone~~",
            "[a](https://example.test) ![b](c) [[d]] [ ] e",
            "<script>alert(1)</script> &lt; &#60; <!-- x",
            "| a | b |\n| --- | --- |",
            "```\nnot code",
            "~~~\nnot code",
            "a\\",
            "a\\*b\\\\c",
            "one\ntwo\n\nthree",
        ] {
            assert_eq!(shown(&typed(text)), text);
        }
    }

    #[test]
    fn what_only_obsidian_knows_is_disarmed_too() {
        assert_eq!(typed("#tag and issue#4"), "\\#tag and issue#4");
        assert_eq!(typed("%%hidden%%"), "\\%\\%hidden\\%\\%");
        assert_eq!(typed("==marked=="), "\\=\\=marked\\=\\=");
        assert_eq!(typed("$x$ ^name"), "\\$x\\$ \\^name");
    }

    #[test]
    fn code_that_was_never_closed_ends_with_its_text() {
        assert_eq!(own_markdown("```sh\ngrep x\n"), "```sh\ngrep x\n```");
        assert_eq!(own_markdown("```\na\n```\n\nb"), "```\na\n```\n\nb");
        assert_eq!(own_markdown("````\n```\n"), "````\n```\n````");
        assert_eq!(own_markdown("- a\n  ~~~\n  b"), "- a\n  ~~~\n  b\n  ~~~");
        assert_eq!(own_markdown("Use ```x``` here"), "Use ```x``` here");
    }

    #[test]
    fn html_and_comments_stay_text() {
        assert_eq!(own_markdown("a <!-- b"), "a \\<!-- b");
        assert_eq!(own_markdown("%%a%% 5%"), "\\%%a\\%% 5%");
        assert_eq!(own_markdown("$HOME"), "\\$HOME");
        assert_eq!(own_markdown("`<b> $x` <b>"), "`<b> $x` \\<b>");
        assert_eq!(own_markdown("``a`<b>`` c"), "``a`<b>`` c");
        assert_eq!(own_markdown("` <b>"), "` \\<b>");
        assert_eq!(own_markdown("\\<b>"), "\\<b>");
        assert_eq!(own_markdown("```\n<b>\n```"), "```\n<b>\n```");
        let address = "See <https://example.test/>.";
        assert_eq!(own_markdown(address), address);
    }

    #[test]
    fn a_query_with_marks_in_it_stays_one_block() {
        assert_eq!(code("a", "Sigma"), "```sigma\na\n```");
        assert_eq!(code("a ``` b", "K Q\nL"), "````kql\na ``` b\n````");
    }

    #[test]
    fn values_can_not_leave_their_line() {
        assert_eq!(
            quoted("a: \"b\" \\ c\nd\u{7}"),
            r#""a: \"b\" \\ c\nd\u0007""#
        );
    }
}
