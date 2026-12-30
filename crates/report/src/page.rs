//! Writes a report as one web page that works without Niteni and without the internet.

use std::fmt::Write as _;

use niteni_core::{
    finding::{FindingStatus, Severity},
    log::Outcome,
    prose::{Block, Inline, Tag, TagCount},
    report::Report,
};

const STYLE: &str = include_str!("page.css");

/// The typeface travels with the page, so that it looks the same everywhere.
const FONT: &[u8] = include_bytes!("../../../web/src/fonts/plus-jakarta-sans.woff2");

/// The page may show itself, and nothing else. It can't run scripts or load anything.
const POLICY: &str = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:";

/// The content of a picture, and what kind of picture it is.
pub type Picture = (&'static str, Vec<u8>);

/// Writes the whole page. `picture` loads a picture by the ID of its evidence.
pub fn web_page(report: &Report, picture: impl Fn(i64) -> Option<Picture>) -> String {
    let mut body = Writer {
        html: String::new(),
        picture: &picture,
    };
    body.blocks(&report.blocks);
    format!(
        "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n\
         <meta http-equiv=\"Content-Security-Policy\" content=\"{POLICY}\">\n\
         <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n\
         <title>{}</title>\n<style>\n@font-face {{ font-family: \"Plus Jakarta Sans\"; \
         font-weight: 200 800; src: url(data:font/woff2;base64,{}) format(\"woff2\"); }}\n{STYLE}\
         </style>\n</head>\n<body>\n<main>\n{}</main>\n</body>\n</html>\n",
        safe(&report.title),
        base64(FONT),
        body.html
    )
}

struct Writer<'a> {
    html: String,
    picture: &'a dyn Fn(i64) -> Option<Picture>,
}

impl Writer<'_> {
    fn blocks(&mut self, blocks: &[Block]) {
        for block in blocks {
            self.block(block);
        }
    }

    fn block(&mut self, block: &Block) {
        match block {
            Block::Heading { level, text } => self.element(&format!("h{level}"), text),
            Block::Paragraph { text } => self.element("p", text),
            Block::List { start, items } => {
                let name = match start {
                    Some(start) => {
                        let _ = writeln!(self.html, "<ol start=\"{start}\">");
                        "ol"
                    }
                    None => {
                        self.html.push_str("<ul>\n");
                        "ul"
                    }
                };
                for item in items {
                    self.html.push_str("<li>");
                    self.blocks(item);
                    self.html.push_str("</li>\n");
                }
                let _ = writeln!(self.html, "</{name}>");
            }
            Block::Quote { blocks } => {
                self.html.push_str("<blockquote>\n");
                self.blocks(blocks);
                self.html.push_str("</blockquote>\n");
            }
            Block::Code { code, .. } => {
                let _ = writeln!(self.html, "<pre><code>{}</code></pre>", safe(code));
            }
            Block::Table { head, rows } => self.table(head, rows),
            Block::Rule => self.html.push_str("<hr>\n"),
            Block::Counts { counts } => self.counts(counts),
        }
    }

    fn element(&mut self, name: &str, text: &[Inline]) {
        let _ = write!(self.html, "<{name}>");
        self.inlines(text);
        let _ = writeln!(self.html, "</{name}>");
    }

    fn table(&mut self, head: &[Vec<Inline>], rows: &[Vec<Vec<Inline>>]) {
        self.html.push_str("<table>\n<thead>\n<tr>");
        for cell in head {
            self.element("th", cell);
        }
        self.html.push_str("</tr>\n</thead>\n<tbody>\n");
        for row in rows {
            self.html.push_str("<tr>");
            for cell in row {
                self.element("td", cell);
            }
            self.html.push_str("</tr>\n");
        }
        self.html.push_str("</tbody>\n</table>\n");
    }

    /// Bars, with the number beside them. The longest one fills the row.
    fn counts(&mut self, counts: &[TagCount]) {
        let most = counts.iter().map(|count| count.count).max().unwrap_or(0);
        self.html.push_str("<table class=\"counts\">\n");
        for TagCount { tag, count } in counts {
            let bar = match (count * 100).checked_div(most) {
                Some(share) if share > 0 => format!(
                    "<span class=\"bar {}\" style=\"width:{share}%\"></span>",
                    look(*tag)
                ),
                _ => String::new(),
            };
            let name = safe(tag.as_text());
            let _ = writeln!(
                self.html,
                "<tr><th scope=\"row\">{name}</th><td>{bar}</td><td>{count}</td></tr>"
            );
        }
        self.html.push_str("</table>\n");
    }

    fn inlines(&mut self, inlines: &[Inline]) {
        for inline in inlines {
            match inline {
                Inline::Text { text } => self.html.push_str(&safe(text)),
                Inline::Strong { text } => self.wrap("strong", text),
                Inline::Emphasis { text } => self.wrap("em", text),
                Inline::Code { code } => {
                    let _ = write!(self.html, "<code>{}</code>", safe(code));
                }
                Inline::Link { href, text } => {
                    let _ = write!(self.html, "<a href=\"{}\" rel=\"noreferrer\">", safe(href));
                    self.inlines(text);
                    self.html.push_str("</a>");
                }
                Inline::Picture {
                    evidence,
                    description,
                } => match (self.picture)(*evidence) {
                    Some((kind, data)) => {
                        let _ = write!(
                            self.html,
                            "<img src=\"data:{kind};base64,{}\" alt=\"{}\">",
                            base64(&data),
                            safe(description)
                        );
                    }
                    None => {
                        let _ = write!(
                            self.html,
                            "[{}: this picture was deleted]",
                            safe(description)
                        );
                    }
                },
                Inline::Break => self.html.push_str("<br>"),
                Inline::Tag { tag } => {
                    let _ = write!(
                        self.html,
                        "<span class=\"tag {}\">{}</span>",
                        look(*tag),
                        safe(tag.as_text())
                    );
                }
            }
        }
    }

    fn wrap(&mut self, name: &str, text: &[Inline]) {
        let _ = write!(self.html, "<{name}>");
        self.inlines(text);
        let _ = write!(self.html, "</{name}>");
    }
}

/// The name of a tag in the style sheet.
fn look(tag: Tag) -> &'static str {
    match tag {
        Tag::Severity(Severity::Critical) => "dip-4",
        Tag::Severity(Severity::High) => "dip-3",
        Tag::Severity(Severity::Medium) => "dip-2",
        Tag::Severity(Severity::Low) => "dip-1",
        Tag::Severity(Severity::Info) => "plain",
        Tag::Status(FindingStatus::Closed) | Tag::Outcome(Outcome::Prevented) => "done",
        Tag::Outcome(Outcome::Detected) => "seen",
        Tag::Status(FindingStatus::Retest) | Tag::Outcome(Outcome::Missed) => "gold",
        Tag::Status(FindingStatus::Open | FindingStatus::Accepted)
        | Tag::Outcome(Outcome::Logged | Outcome::Unchecked) => "plain",
    }
}

/// Text that can stand anywhere in a page, also inside of quotes.
fn safe(text: &str) -> String {
    let mut safe = String::with_capacity(text.len());
    for c in text.chars() {
        match c {
            '&' => safe.push_str("&amp;"),
            '<' => safe.push_str("&lt;"),
            '>' => safe.push_str("&gt;"),
            '"' => safe.push_str("&quot;"),
            '\'' => safe.push_str("&#39;"),
            _ => safe.push(c),
        }
    }
    safe
}

fn base64(data: &[u8]) -> String {
    const LETTERS: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut text = String::with_capacity(data.len().div_ceil(3) * 4);
    for part in data.chunks(3) {
        let bytes = [
            part[0],
            *part.get(1).unwrap_or(&0),
            *part.get(2).unwrap_or(&0),
        ];
        let number = u32::from_be_bytes([0, bytes[0], bytes[1], bytes[2]]);
        for index in 0..4 {
            if index > part.len() {
                text.push('=');
            } else {
                let letter = (number >> (18 - 6 * index)) & 63;
                text.push(char::from(LETTERS[letter as usize]));
            }
        }
    }
    text
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page(blocks: Vec<Block>) -> String {
        let report = Report {
            title: "A & B".to_owned(),
            blocks,
            secrets: Vec::new(),
        };
        web_page(&report, |id| {
            (id == 1).then(|| ("image/png", vec![1, 2, 3]))
        })
    }

    #[test]
    fn base64_matches_the_standard() {
        // The examples in RFC 4648.
        for (data, text) in [
            ("", ""),
            ("f", "Zg=="),
            ("fo", "Zm8="),
            ("foo", "Zm9v"),
            ("foobar", "Zm9vYmFy"),
        ] {
            assert_eq!(base64(data.as_bytes()), text);
        }
    }

    #[test]
    fn nothing_that_was_typed_becomes_a_part_of_the_page() {
        let hostile = "<script>alert(1)</script>\" onload='x'";
        let page = page(vec![
            Block::Paragraph {
                text: vec![
                    Inline::Text {
                        text: hostile.to_owned(),
                    },
                    Inline::Link {
                        href: format!("https://example.test/{hostile}"),
                        text: Vec::new(),
                    },
                ],
            },
            Block::Code {
                language: String::new(),
                code: hostile.to_owned(),
            },
        ]);
        assert!(!page.contains("<script"));
        assert!(!page.contains("onload='"));
        assert!(page.contains("<title>A &amp; B</title>"));
    }

    #[test]
    fn pictures_are_a_part_of_the_file() {
        let picture = |evidence| Inline::Picture {
            evidence,
            description: "Sign-in".to_owned(),
        };
        let page = page(vec![Block::Paragraph {
            text: vec![picture(1), picture(2)],
        }]);
        assert!(page.contains("<img src=\"data:image/png;base64,AQID\" alt=\"Sign-in\">"));
        assert!(page.contains("[Sign-in: this picture was deleted]"));
    }

    #[test]
    fn the_page_loads_nothing_from_elsewhere() {
        let page = page(Vec::new());
        let outside = page
            .split(['"', '(', ')'])
            .filter(|part| part.starts_with("http") || part.starts_with("//"));
        assert_eq!(outside.count(), 0);
    }
}
