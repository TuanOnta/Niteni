//! Puts things into a report that are more than plain text.
//!
//! A template prints a mark in their place. Once the Markdown around it is understood,
//! the mark is replaced. That way, text that somebody typed into a finding can never
//! change the structure of the report around it.

use niteni_core::prose::{Block, Inline, plain_blocks};

/// Characters that are reserved for private use, so nobody types them.
const OPEN: char = '\u{E000}';
const CLOSE: char = '\u{E001}';

/// Headings inside a finding stay below the ones of the report.
const DEEPER: u8 = 3;

/// Something that takes the place of a mark.
#[derive(Debug, Clone)]
pub(crate) enum Mark {
    Blocks(Vec<Block>),
    Inline(Inline),
}

/// Everything that marks stand for.
#[derive(Debug, Default)]
pub(crate) struct Marks(Vec<Mark>);

impl Marks {
    /// Remembers something, and gives the mark that stands for it.
    pub(crate) fn add(&mut self, mark: Mark) -> String {
        self.0.push(mark);
        format!("{OPEN}{}{CLOSE}", self.0.len() - 1)
    }

    /// Replaces every mark.
    pub(crate) fn fill(&self, blocks: Vec<Block>) -> Vec<Block> {
        blocks
            .into_iter()
            .flat_map(|block| self.fill_block(block))
            .collect()
    }

    fn fill_block(&self, block: Block) -> Vec<Block> {
        let filled = match block {
            // A mark on its own can stand for whole paragraphs and lists.
            Block::Paragraph { text } => match self.alone(&text) {
                Some(blocks) => return blocks.iter().cloned().map(deeper).collect(),
                None => Block::Paragraph {
                    text: self.fill_text(text),
                },
            },
            Block::Heading { level, text } => Block::Heading {
                level,
                text: self.fill_text(text),
            },
            Block::List { start, items } => Block::List {
                start,
                items: items.into_iter().map(|item| self.fill(item)).collect(),
            },
            Block::Quote { blocks } => Block::Quote {
                blocks: self.fill(blocks),
            },
            Block::Table { head, rows } => Block::Table {
                head: self.fill_row(head),
                rows: rows.into_iter().map(|row| self.fill_row(row)).collect(),
            },
            other => other,
        };
        vec![filled]
    }

    fn fill_row(&self, row: Vec<Vec<Inline>>) -> Vec<Vec<Inline>> {
        row.into_iter().map(|cell| self.fill_text(cell)).collect()
    }

    fn alone(&self, text: &[Inline]) -> Option<&[Block]> {
        let [Inline::Text { text }] = text else {
            return None;
        };
        let number = text.trim().strip_prefix(OPEN)?.strip_suffix(CLOSE)?;
        match self.0.get(number.parse::<usize>().ok()?)? {
            Mark::Blocks(blocks) => Some(blocks),
            Mark::Inline(_) => None,
        }
    }

    fn fill_text(&self, text: Vec<Inline>) -> Vec<Inline> {
        text.into_iter()
            .flat_map(|inline| match inline {
                Inline::Text { text } => self.split(&text),
                Inline::Strong { text } => vec![Inline::Strong {
                    text: self.fill_text(text),
                }],
                Inline::Emphasis { text } => vec![Inline::Emphasis {
                    text: self.fill_text(text),
                }],
                Inline::Link { href, text } => vec![Inline::Link {
                    href,
                    text: self.fill_text(text),
                }],
                other => vec![other],
            })
            .collect()
    }

    /// Cuts a text at its marks, and puts in what they stand for.
    fn split(&self, text: &str) -> Vec<Inline> {
        let mut parts = Vec::new();
        for piece in text.split_inclusive([OPEN, CLOSE]) {
            let words = piece.trim_end_matches([OPEN, CLOSE]);
            if !piece.ends_with(CLOSE) {
                if !words.is_empty() {
                    parts.push(Inline::Text {
                        text: words.to_owned(),
                    });
                }
                continue;
            }
            match words.parse::<usize>().ok().and_then(|n| self.0.get(n)) {
                Some(Mark::Inline(inline)) => parts.push(inline.clone()),
                // There is no room for paragraphs here, so only the words are kept.
                Some(Mark::Blocks(blocks)) => parts.extend(
                    plain_blocks(blocks)
                        .split_whitespace()
                        .collect::<Vec<_>>()
                        .join(" ")
                        .into_text(),
                ),
                None => {}
            }
        }
        parts
    }
}

trait IntoText {
    fn into_text(self) -> Option<Inline>;
}

impl IntoText for String {
    fn into_text(self) -> Option<Inline> {
        (!self.is_empty()).then_some(Inline::Text { text: self })
    }
}

fn deeper(block: Block) -> Block {
    match block {
        Block::Heading { level, text } => Block::Heading {
            level: (level + DEEPER).min(6),
            text,
        },
        other => other,
    }
}

/// Removes characters that could be taken for a mark.
pub(crate) fn without_marks(text: &str) -> String {
    text.replace([OPEN, CLOSE], "")
}
