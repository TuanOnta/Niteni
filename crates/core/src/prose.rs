//! Text with a little structure: headings, lists, tables, code and pictures.
//!
//! People write it as Markdown. This module turns it into a small tree that the web
//! app and the reports can draw. HTML in it is shown as text and never runs, links can
//! only lead to websites, and pictures can only come from Niteni's own evidence. So a
//! lesson or a template from a stranger can't do any harm.

use pulldown_cmark::{Event, Options, Parser, Tag as Part, TagEnd};
use serde::Serialize;
use ts_rs::TS;

use crate::{
    finding::{FindingStatus, Severity},
    log::Outcome,
};

/// Quotes and lists nested deeper than this are flattened.
const DEPTH_MAX: usize = 12;

/// Marks a picture that is saved as evidence, as in `![Login page](evidence:12)`.
const EVIDENCE: &str = "evidence:";

/// Text that people wrote, together with what it looks like.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Prose {
    /// Exactly what was written.
    pub source: String,
    /// The same, ready to be drawn.
    pub blocks: Vec<Block>,
}

impl Prose {
    /// Reads Markdown.
    pub fn new(source: impl Into<String>) -> Self {
        let source = source.into();
        Self {
            blocks: blocks(&source),
            source,
        }
    }
}

/// A part of the text that stands on its own.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[serde(tag = "type", rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the names of the parts say what they are")]
pub enum Block {
    /// A heading, from 1 for the largest to 6.
    Heading { level: u8, text: Vec<Inline> },
    /// Ordinary text.
    Paragraph { text: Vec<Inline> },
    /// A list. A numbered one says where it starts.
    List {
        start: Option<u32>,
        items: Vec<Vec<Block>>,
    },
    /// Something that someone else said.
    Quote { blocks: Vec<Block> },
    /// Code, exactly as it was written.
    Code { language: String, code: String },
    /// A table.
    Table {
        head: Vec<Vec<Inline>>,
        rows: Vec<Vec<Vec<Inline>>>,
    },
    /// A line between two parts.
    Rule,
    /// How many there are of each, drawn as bars. Only reports have these.
    Counts { counts: Vec<TagCount> },
}

/// A word that has a look of its own everywhere in Niteni.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(tag = "kind", content = "value", rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Tag {
    /// How serious a finding is.
    Severity(Severity),
    /// Where a finding is.
    Status(FindingStatus),
    /// What blue saw of a test.
    Outcome(Outcome),
}

impl Tag {
    /// The word itself.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Severity(severity) => severity.as_text(),
            Self::Status(status) => status.as_text(),
            Self::Outcome(outcome) => outcome.as_text(),
        }
    }
}

/// How many there are of something.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct TagCount {
    /// What was counted.
    pub tag: Tag,
    /// How many there are.
    pub count: u32,
}

/// A piece of text inside a block.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[serde(tag = "type", rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the names of the parts say what they are")]
pub enum Inline {
    /// Plain text.
    Text { text: String },
    /// Text that matters more.
    Strong { text: Vec<Inline> },
    /// Text that is stressed.
    Emphasis { text: Vec<Inline> },
    /// Something to type or read exactly.
    Code { code: String },
    /// A link to a website.
    Link { href: String, text: Vec<Inline> },
    /// A picture that is saved as evidence.
    Picture {
        #[ts(type = "number")]
        evidence: i64,
        description: String,
    },
    /// A new line inside the same paragraph.
    Break,
    /// A word with a look of its own. Only reports have these.
    Tag { tag: Tag },
}

/// Reads what someone typed into a field. A new line there is meant as one.
pub fn blocks(markdown: &str) -> Vec<Block> {
    read(markdown, Builder::default())
}

/// Reads a file. Its lines may be wrapped at any place, as usual in Markdown.
pub fn blocks_of_file(markdown: &str) -> Vec<Block> {
    let builder = Builder {
        is_wrapped: true,
        ..Builder::default()
    };
    read(markdown, builder)
}

fn read(markdown: &str, mut builder: Builder) -> Vec<Block> {
    for event in Parser::new_ext(markdown, Options::ENABLE_TABLES) {
        builder.take(event);
    }
    builder.done
}

/// Something that was opened and not closed yet.
#[derive(Debug)]
enum Open {
    Quote(Vec<Block>),
    List(Option<u32>, Vec<Vec<Block>>),
    Item(Vec<Block>),
    Code(String, String),
    Table(Vec<Vec<Inline>>, Vec<Vec<Vec<Inline>>>),
    /// Everything that holds text: paragraphs, headings, cells, links and so on.
    Text(Role, Vec<Inline>),
}

#[derive(Debug)]
enum Role {
    Paragraph,
    Heading(u8),
    Cell,
    Strong,
    Emphasis,
    /// A link, or nothing when its address isn't allowed.
    Link(Option<String>),
    /// A picture, or nothing when it isn't one of Niteni's own.
    Picture(Option<i64>),
}

#[derive(Debug, Default)]
struct Builder {
    done: Vec<Block>,
    open: Vec<Open>,
    /// How many parts were left out because they were nested too deeply.
    skipped: usize,
    /// True while a row of a table belongs to its head.
    in_head: bool,
    /// True when the end of a line is only the end of a line in a file.
    is_wrapped: bool,
}

impl Builder {
    fn take(&mut self, event: Event<'_>) {
        match event {
            Event::Start(tag) => self.start(tag),
            Event::End(tag) => self.end(tag),
            // HTML is shown as it was written. It never becomes a part of the page.
            Event::Text(text) | Event::Html(text) | Event::InlineHtml(text) => self.text(&text),
            Event::Code(code) => self.inline(Inline::Code {
                code: code.into_string(),
            }),
            Event::SoftBreak if self.is_wrapped => self.plain(" "),
            // People expect a new line where they started one.
            Event::SoftBreak | Event::HardBreak => self.inline(Inline::Break),
            Event::Rule => self.block(Block::Rule),
            // These parts of Markdown aren't switched on.
            Event::TaskListMarker(_)
            | Event::FootnoteReference(_)
            | Event::InlineMath(_)
            | Event::DisplayMath(_) => {}
        }
    }

    fn start(&mut self, tag: Part<'_>) {
        let text = |role| Open::Text(role, Vec::new());
        let open = match tag {
            Part::Paragraph | Part::HtmlBlock => text(Role::Paragraph),
            Part::Heading { level, .. } => text(Role::Heading(level as u8)),
            Part::Strong => text(Role::Strong),
            Part::Emphasis => text(Role::Emphasis),
            Part::Link { dest_url, .. } => text(Role::Link(website(&dest_url))),
            Part::Image { dest_url, .. } => text(Role::Picture(
                dest_url
                    .strip_prefix(EVIDENCE)
                    .and_then(|id| id.parse().ok()),
            )),
            Part::TableCell => text(Role::Cell),
            Part::CodeBlock(kind) => Open::Code(language(&kind), String::new()),
            Part::Table(_) => Open::Table(Vec::new(), Vec::new()),
            Part::TableHead => {
                self.in_head = true;
                return;
            }
            Part::TableRow => {
                if let Some(Open::Table(_, rows)) = self.open.last_mut() {
                    rows.push(Vec::new());
                }
                return;
            }
            Part::BlockQuote(_) => Open::Quote(Vec::new()),
            Part::List(start) => {
                Open::List(start.and_then(|start| start.try_into().ok()), Vec::new())
            }
            Part::Item => Open::Item(Vec::new()),
            _ => return,
        };
        if matches!(open, Open::Quote(_) | Open::List(..)) && self.open.len() >= DEPTH_MAX {
            self.skipped += 1;
            return;
        }
        self.open.push(open);
    }

    fn end(&mut self, tag: TagEnd) {
        match tag {
            TagEnd::TableHead => {
                self.in_head = false;
                return;
            }
            TagEnd::TableRow => return,
            TagEnd::BlockQuote(_) | TagEnd::List(_) if self.skipped > 0 => {
                self.skipped -= 1;
                return;
            }
            _ => {}
        }
        let Some(open) = self.open.pop() else {
            return;
        };
        match open {
            Open::Quote(blocks) => self.block(Block::Quote { blocks }),
            Open::List(start, items) => self.block(Block::List { start, items }),
            Open::Item(blocks) => match self.open.last_mut() {
                Some(Open::List(_, items)) => items.push(blocks),
                // Its list was nested too deeply, so only the text is kept.
                _ => blocks.into_iter().for_each(|block| self.block(block)),
            },
            Open::Code(language, code) => self.block(Block::Code {
                language,
                code: code.trim_end_matches('\n').to_owned(),
            }),
            Open::Table(head, rows) => self.block(Block::Table { head, rows }),
            Open::Text(role, text) => self.close_text(role, text),
        }
    }

    fn close_text(&mut self, role: Role, mut text: Vec<Inline>) {
        match role {
            Role::Paragraph => {
                while text.last() == Some(&Inline::Break) {
                    text.pop();
                }
                if !text.is_empty() {
                    self.block(Block::Paragraph { text });
                }
            }
            Role::Heading(level) => self.block(Block::Heading { level, text }),
            Role::Cell => {
                let in_head = self.in_head;
                if let Some(Open::Table(head, rows)) = self.open.last_mut() {
                    if in_head {
                        head.push(text);
                    } else if let Some(row) = rows.last_mut() {
                        row.push(text);
                    }
                }
            }
            Role::Strong => self.inline(Inline::Strong { text }),
            Role::Emphasis => self.inline(Inline::Emphasis { text }),
            Role::Link(Some(href)) => self.inline(Inline::Link { href, text }),
            Role::Picture(Some(evidence)) => self.inline(Inline::Picture {
                evidence,
                description: plain(&text),
            }),
            // Not allowed, so only the words are left.
            Role::Link(None) | Role::Picture(None) => {
                text.into_iter().for_each(|inline| self.inline(inline));
            }
        }
    }

    /// Adds text, and turns the addresses of websites in it into links.
    fn text(&mut self, text: &str) {
        if let Some(Open::Code(_, code)) = self.open.last_mut() {
            code.push_str(text);
            return;
        }
        let inside_link = self
            .open
            .iter()
            .any(|open| matches!(open, Open::Text(Role::Link(_), _)));
        for (index, line) in text.split('\n').enumerate() {
            if index > 0 {
                self.inline(Inline::Break);
            }
            if inside_link {
                self.plain(line);
            } else {
                self.with_links(line);
            }
        }
    }

    fn with_links(&mut self, mut text: &str) {
        while let Some(start) = ["https://", "http://"]
            .iter()
            .filter_map(|scheme| text.find(scheme))
            .min()
        {
            let (before, rest) = text.split_at(start);
            let end = rest
                .find(|c: char| c.is_whitespace() || matches!(c, '<' | '>' | '"' | '`'))
                .unwrap_or(rest.len());
            // The full stop at the end of a sentence isn't a part of the address.
            let address = rest[..end].trim_end_matches(['.', ',', ';', ':', '!', '?', ')', '\'']);
            self.plain(before);
            self.inline(Inline::Link {
                href: address.to_owned(),
                text: vec![Inline::Text {
                    text: address.to_owned(),
                }],
            });
            text = &rest[address.len()..];
        }
        self.plain(text);
    }

    fn plain(&mut self, text: &str) {
        if text.is_empty() {
            return;
        }
        // Markdown sends one sentence in several pieces.
        let before = match self.open.last_mut() {
            Some(Open::Text(_, inlines)) => inlines.last_mut(),
            Some(Open::Item(blocks)) => match blocks.last_mut() {
                Some(Block::Paragraph { text }) => text.last_mut(),
                _ => None,
            },
            _ => None,
        };
        if let Some(Inline::Text { text: before }) = before {
            before.push_str(text);
            return;
        }
        self.inline(Inline::Text {
            text: text.to_owned(),
        });
    }

    fn inline(&mut self, inline: Inline) {
        match self.open.last_mut() {
            Some(Open::Text(_, text)) => text.push(inline),
            // A short list has its text directly in the item, without a paragraph.
            Some(Open::Item(blocks)) => match blocks.last_mut() {
                Some(Block::Paragraph { text }) => text.push(inline),
                _ => blocks.push(Block::Paragraph { text: vec![inline] }),
            },
            _ => self.block(Block::Paragraph { text: vec![inline] }),
        }
    }

    fn block(&mut self, block: Block) {
        match self.open.last_mut() {
            Some(Open::Quote(blocks) | Open::Item(blocks)) => blocks.push(block),
            _ => self.done.push(block),
        }
    }
}

/// Only addresses of websites and people are allowed, so a link can never run code.
fn website(address: &str) -> Option<String> {
    let lower = address.to_ascii_lowercase();
    ["https://", "http://", "mailto:"]
        .iter()
        .any(|scheme| lower.starts_with(scheme))
        .then(|| address.to_owned())
}

fn language(kind: &pulldown_cmark::CodeBlockKind<'_>) -> String {
    match kind {
        pulldown_cmark::CodeBlockKind::Fenced(language) => {
            language.split_whitespace().next().unwrap_or("").to_owned()
        }
        pulldown_cmark::CodeBlockKind::Indented => String::new(),
    }
}

/// The words of some text, without any structure.
pub fn plain(text: &[Inline]) -> String {
    text.iter().fold(String::new(), |mut words, inline| {
        match inline {
            Inline::Text { text } => words.push_str(text),
            Inline::Code { code } => words.push_str(code),
            Inline::Strong { text } | Inline::Emphasis { text } | Inline::Link { text, .. } => {
                words.push_str(&plain(text));
            }
            Inline::Picture { description, .. } => words.push_str(description),
            Inline::Break => words.push(' '),
            Inline::Tag { tag } => words.push_str(tag.as_text()),
        }
        words
    })
}

/// The words of whole blocks, one line for each.
pub fn plain_blocks(blocks: &[Block]) -> String {
    let mut words = String::new();
    let mut line = |text: &str| {
        words.push_str(text);
        words.push('\n');
    };
    for block in blocks {
        match block {
            Block::Heading { text, .. } | Block::Paragraph { text } => line(&plain(text)),
            Block::List { items, .. } => items.iter().for_each(|item| line(&plain_blocks(item))),
            Block::Quote { blocks } => line(&plain_blocks(blocks)),
            Block::Code { code, .. } => line(code),
            Block::Table { head, rows } => {
                for row in std::iter::once(head).chain(rows) {
                    let cells: Vec<_> = row.iter().map(|cell| plain(cell)).collect();
                    line(&cells.join(" | "));
                }
            }
            Block::Rule | Block::Counts { .. } => {}
        }
    }
    words
}

/// Writes text so that Markdown shows it exactly as it is. Reports use this for
/// everything that people typed into a form.
pub fn escape(text: &str) -> String {
    let mut escaped = String::with_capacity(text.len());
    for (index, line) in text.split('\n').enumerate() {
        if index > 0 {
            escaped.push('\n');
        }
        // Spaces at the start of a line would turn it into code.
        for c in line.trim_start().chars() {
            // Markdown lets a backslash stand before each of these.
            if c.is_ascii_punctuation() {
                escaped.push('\\');
            }
            escaped.push(c);
        }
    }
    escaped
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text(text: &str) -> Inline {
        Inline::Text {
            text: text.to_owned(),
        }
    }

    fn paragraph(inlines: Vec<Inline>) -> Block {
        Block::Paragraph { text: inlines }
    }

    fn link(address: &str) -> Inline {
        Inline::Link {
            href: address.to_owned(),
            text: vec![text(address)],
        }
    }

    #[test]
    fn paragraphs_lists_and_code_are_understood() {
        let found =
            blocks("Turn it **off**.\n\n1. Edit `ssl.conf`\n2. Restart\n\n```sh\nnginx -t\n```");
        assert_eq!(
            found,
            [
                paragraph(vec![
                    text("Turn it "),
                    Inline::Strong {
                        text: vec![text("off")]
                    },
                    text("."),
                ]),
                Block::List {
                    start: Some(1),
                    items: vec![
                        vec![paragraph(vec![
                            text("Edit "),
                            Inline::Code {
                                code: "ssl.conf".to_owned()
                            }
                        ])],
                        vec![paragraph(vec![text("Restart")])],
                    ],
                },
                Block::Code {
                    language: "sh".to_owned(),
                    code: "nginx -t".to_owned(),
                },
            ]
        );
    }

    #[test]
    fn tables_have_a_head_and_rows() {
        let found = blocks("| Port | Service |\n| --- | --- |\n| 443 | https |\n| 22 | ssh |");
        let [Block::Table { head, rows }] = &found[..] else {
            panic!("one table expected: {found:?}");
        };
        assert_eq!(head[1], [text("Service")]);
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[1][0], [text("22")]);
    }

    #[test]
    fn html_is_shown_and_never_used() {
        assert_eq!(
            blocks("Search for <script>alert(1)</script> here."),
            [paragraph(vec![text(
                "Search for <script>alert(1)</script> here."
            )])]
        );
        let block = blocks("<div onclick=\"x()\">\nHi\n</div>");
        assert!(matches!(&block[..], [Block::Paragraph { text }]
            if plain(text) == "<div onclick=\"x()\"> Hi </div>"));
    }

    #[test]
    fn links_only_lead_to_websites() {
        assert_eq!(
            blocks("[Read](https://example.test/a)"),
            [paragraph(vec![Inline::Link {
                href: "https://example.test/a".to_owned(),
                text: vec![text("Read")],
            }])]
        );
        for wrong in [
            "javascript:alert(1)",
            "JAVASCRIPT:x",
            "file:///etc/passwd",
            "/api",
        ] {
            assert_eq!(
                blocks(&format!("[Read]({wrong})")),
                [paragraph(vec![text("Read")])],
                "{wrong}"
            );
        }
    }

    #[test]
    fn a_plain_address_becomes_a_link() {
        assert_eq!(
            blocks("See https://example.test/a, or http://b.example.test."),
            [paragraph(vec![
                text("See "),
                link("https://example.test/a"),
                text(", or "),
                link("http://b.example.test"),
                text("."),
            ])]
        );
    }

    #[test]
    fn pictures_only_come_from_the_evidence() {
        assert_eq!(
            blocks("![The *login* page](evidence:12)"),
            [paragraph(vec![Inline::Picture {
                evidence: 12,
                description: "The login page".to_owned(),
            }])]
        );
        assert_eq!(
            blocks("![Tracker](https://example.test/pixel.png)"),
            [paragraph(vec![text("Tracker")])],
            "nothing is loaded from another server"
        );
    }

    #[test]
    fn a_new_line_stays_a_new_line() {
        assert_eq!(
            blocks("one\ntwo"),
            [paragraph(vec![text("one"), Inline::Break, text("two")])]
        );
    }

    #[test]
    fn the_lines_of_a_file_may_be_wrapped() {
        let wrapped = blocks_of_file("One\nsentence.\n\n- [x] and\n  one item");
        assert_eq!(wrapped[0], paragraph(vec![text("One sentence.")]));
        assert_eq!(
            wrapped[1],
            Block::List {
                start: None,
                items: vec![vec![paragraph(vec![text("[x] and one item")])]],
            }
        );
    }

    #[test]
    fn escaped_text_comes_out_exactly_as_it_went_in() {
        for original in [
            "# not a heading",
            "- not a list",
            "1. not a list either",
            "a | b",
            "*stars* and _lines_ and `ticks`",
            "<b>not bold</b> &amp; \\n",
            "[no](https://example.test)",
            "> C:\\temp",
        ] {
            let found = blocks(&escape(original));
            let [Block::Paragraph { text }] = &found[..] else {
                panic!("{original}: {found:?}");
            };
            assert_eq!(plain(text), original);
        }
        assert_eq!(
            blocks(&escape("one\n    two")),
            [paragraph(vec![text("one"), Inline::Break, text("two")])]
        );
    }

    #[test]
    fn deep_nesting_does_no_harm() {
        let found = blocks(&format!("{} deep", ">".repeat(20_000)));
        assert_eq!(found.len(), 1);
        let lists: String = (0..200)
            .map(|n| format!("{}- x\n", "  ".repeat(n)))
            .collect();
        assert!(!blocks(&lists).is_empty());
    }
}
