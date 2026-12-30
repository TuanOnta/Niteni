//! Reads the XML files that nmap writes with `-oX`.
//!
//! The file may come from anywhere, so nothing in it is trusted. References to other
//! files are never followed, and everything has a limit.

use std::{borrow::Cow, collections::BTreeSet};

use jiff::Timestamp;
use quick_xml::{
    Reader, XmlVersion,
    events::{BytesStart, Event},
};

use super::{Host, Port, Scan};

const HOSTS_MAX: usize = 100_000;
const PORTS_MAX: usize = 1_000_000;
const TEXT_MAX: usize = 300;

/// Why a file can't be used. The texts are for the person who chose the file.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NmapError {
    /// It is something else.
    NotNmap,
    /// It ends in the middle, or it was changed.
    Damaged,
    /// It is larger than anything Niteni can handle.
    TooLarge,
}

impl NmapError {
    /// What to tell people.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::NotNmap => {
                "This isn't an XML file from nmap. Make one with \"nmap -oX result.xml\"."
            }
            Self::Damaged => {
                "This file isn't complete. Maybe the scan was stopped before it was finished."
            }
            Self::TooLarge => "This scan has more than 100,000 hosts. Split it into smaller ones.",
        }
    }
}

/// Reads a whole file. Either everything is understood, or nothing is given back.
pub fn read(file: &[u8]) -> Result<Scan, NmapError> {
    let text = std::str::from_utf8(file).map_err(|_| NmapError::NotNmap)?;
    let mut reader = Reader::from_str(text);
    // `<a/>` is then the same as `<a></a>`.
    reader.config_mut().expand_empty_elements = true;

    let mut found = Found::default();
    loop {
        match reader.read_event() {
            Ok(Event::Start(tag)) => found.open(&tag)?,
            Ok(Event::End(tag)) => found.close(tag.name().as_ref()),
            Ok(Event::Text(text)) => found.text(&text),
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(_) if found.started => return Err(NmapError::Damaged),
            Err(_) => return Err(NmapError::NotNmap),
        }
    }
    match (found.started, found.complete) {
        (false, _) => Err(NmapError::NotNmap),
        (_, false) => Err(NmapError::Damaged),
        _ => Ok(found.finish()),
    }
}

/// What was read so far.
#[derive(Default)]
struct Found {
    scan: Scan,
    /// The file is from nmap.
    started: bool,
    /// The file has its end.
    complete: bool,
    ports: usize,
    host: Option<OpenHost>,
    port: Option<Port>,
    script: Option<Script>,
}

#[derive(Default)]
struct OpenHost {
    host: Host,
    down: bool,
}

/// The result of `ssl-enum-ciphers`, which lists the TLS versions as nested tables.
#[derive(Default)]
struct Script {
    depth: usize,
    versions: BTreeSet<String>,
    /// The text that is being read is the grade of the weakest cipher.
    in_grade: bool,
    grade: String,
}

impl Found {
    fn open(&mut self, tag: &BytesStart<'_>) -> Result<(), NmapError> {
        let name = tag.name();
        if !self.started {
            if name.as_ref() != "nmaprun" {
                return Err(NmapError::NotNmap);
            }
            self.started = true;
            self.scan.scanner = [value(tag, "scanner"), value(tag, "version")]
                .join(" ")
                .trim()
                .to_owned();
            self.scan.args = value(tag, "args");
            self.scan.started_at = moment(&value(tag, "start"));
            return Ok(());
        }
        if let Some(script) = &mut self.script {
            script.open(name.as_ref(), tag);
            return Ok(());
        }
        match name.as_ref() {
            "scaninfo" => {
                let services = attribute(tag, "services");
                self.scan.ranges.add(&value(tag, "protocol"), &services);
            }
            "host" => {
                if self.scan.hosts.len() == HOSTS_MAX {
                    return Err(NmapError::TooLarge);
                }
                self.host = Some(OpenHost::default());
            }
            "finished" => self.scan.finished_at = moment(&value(tag, "time")),
            "hosts" => self.scan.tried = value(tag, "total").parse().unwrap_or_default(),
            _ => self.open_in_host(name.as_ref(), tag)?,
        }
        Ok(())
    }

    fn open_in_host(&mut self, name: &str, tag: &BytesStart<'_>) -> Result<(), NmapError> {
        let Some(OpenHost { host, down }) = &mut self.host else {
            return Ok(());
        };
        match (name, &mut self.port) {
            ("status", _) => *down = value(tag, "state") == "down",
            // A host can also have a hardware address, which says nothing here.
            ("address", _) if value(tag, "addrtype") != "mac" && host.address.is_empty() => {
                host.address = value(tag, "addr");
            }
            // The name that someone typed says more than the one from a reverse lookup.
            ("hostname", _) if host.name.is_none() || value(tag, "type") == "user" => {
                host.name = Some(value(tag, "name")).filter(|name| !name.is_empty());
            }
            ("port", _) => {
                self.ports += 1;
                if self.ports > PORTS_MAX {
                    return Err(NmapError::TooLarge);
                }
                self.port = value(tag, "portid").parse().ok().map(|number| Port {
                    protocol: value(tag, "protocol"),
                    number,
                    ..Port::default()
                });
            }
            ("state", Some(port)) => port.state = value(tag, "state"),
            ("service", Some(port)) => {
                port.service = service(&value(tag, "name"), value(tag, "tunnel") == "ssl");
                port.product = [value(tag, "product"), value(tag, "version")]
                    .join(" ")
                    .trim()
                    .to_owned();
            }
            ("script", Some(port)) => match &*value(tag, "id") {
                "ssl-enum-ciphers" => self.script = Some(Script::default()),
                "sslv2" if value(tag, "output").contains("SSLv2 supported") => {
                    port.tls.insert(0, "SSL 2.0".to_owned());
                }
                _ => {}
            },
            _ => {}
        }
        Ok(())
    }

    fn close(&mut self, name: &str) {
        if let Some(script) = &mut self.script {
            script.close(name);
            if name == "script" {
                let script = self.script.take().unwrap_or_default();
                if let Some(port) = &mut self.port {
                    port.tls.extend(script.versions);
                    port.weakest = Some(script.grade.trim().to_owned())
                        .filter(|grade| matches!(&**grade, "A" | "B" | "C" | "D" | "E" | "F"));
                }
            }
            return;
        }
        match name {
            "port" => {
                if let (Some(OpenHost { host, .. }), Some(port)) =
                    (&mut self.host, self.port.take())
                {
                    host.ports.push(port);
                }
            }
            "host" => {
                if let Some(OpenHost { host, down: false }) = self.host.take()
                    && !host.address.is_empty()
                {
                    self.scan.hosts.push(host);
                }
            }
            "nmaprun" => self.complete = true,
            _ => {}
        }
    }

    fn text(&mut self, text: &str) {
        if let Some(script) = self.script.as_mut().filter(|script| script.in_grade) {
            script.grade.push_str(text);
        }
    }

    fn finish(mut self) -> Scan {
        for host in &mut self.scan.hosts {
            host.ports
                .sort_by(|a, b| (a.number, &a.protocol).cmp(&(b.number, &b.protocol)));
        }
        let answered = u32::try_from(self.scan.hosts.len()).unwrap_or(u32::MAX);
        self.scan.tried = self.scan.tried.max(answered);
        self.scan
    }
}

impl Script {
    fn open(&mut self, name: &str, tag: &BytesStart<'_>) {
        match name {
            "table" => {
                self.depth += 1;
                if self.depth == 1 {
                    self.versions.extend(tls_version(&value(tag, "key")));
                }
            }
            "elem" => self.in_grade = self.depth == 0 && value(tag, "key") == "least strength",
            _ => {}
        }
    }

    fn close(&mut self, name: &str) {
        match name {
            "table" => self.depth = self.depth.saturating_sub(1),
            "elem" => self.in_grade = false,
            _ => {}
        }
    }
}

/// Names a service the way people do.
fn service(name: &str, over_tls: bool) -> String {
    // These names already say that they use TLS.
    const SECURE: [&str; 7] = [
        "https", "ldaps", "imaps", "pop3s", "smtps", "ftps", "telnets",
    ];
    match (name, over_tls) {
        ("http", true) => "https".to_owned(),
        // nmap writes this when it doesn't know.
        ("unknown" | "", true) => "something over TLS".to_owned(),
        ("unknown", false) => String::new(),
        (name, true) if !SECURE.iter().any(|secure| name.starts_with(secure)) => {
            format!("{name} over TLS")
        }
        (name, _) => name.to_owned(),
    }
}

/// `TLSv1.2` becomes `TLS 1.2`, and `SSLv3` becomes `SSL 3.0`. In this spelling, they
/// sort from the oldest to the newest.
fn tls_version(key: &str) -> Option<String> {
    let (name, number) = key.split_once('v')?;
    let known = matches!(name, "TLS" | "SSL")
        && number.starts_with(|c: char| c.is_ascii_digit())
        && number.len() <= 3;
    let number = if number.contains('.') {
        number.to_owned()
    } else {
        format!("{number}.0")
    };
    known.then(|| format!("{name} {number}"))
}

/// One value of a tag, cleaned and shortened. Empty when it is missing.
fn value(tag: &BytesStart<'_>, name: &str) -> String {
    attribute(tag, name)
        .chars()
        .map(|c| if c.is_control() { ' ' } else { c })
        .take(TEXT_MAX)
        .collect::<String>()
        .trim()
        .to_owned()
}

/// One value of a tag in full. The list of ports can be long.
fn attribute<'a>(tag: &'a BytesStart<'_>, name: &str) -> Cow<'a, str> {
    tag.try_get_attribute(name)
        .ok()
        .flatten()
        .and_then(|attribute| attribute.normalized_value(XmlVersion::Implicit1_0).ok())
        .unwrap_or_default()
}

/// nmap writes moments as seconds since 1970.
fn moment(seconds: &str) -> Option<String> {
    let seconds = seconds.parse().ok()?;
    let moment = Timestamp::from_second(seconds).ok()?;
    (seconds > 0).then(|| moment.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    const FIRST: &[u8] = include_bytes!("../../tests/scans/first.xml");

    fn port(scan: &Scan, host: &str, number: u16) -> Port {
        let host = scan.hosts.iter().find(|h| h.label() == host).unwrap();
        let port = host.ports.iter().find(|port| port.number == number);
        port.unwrap().clone()
    }

    #[test]
    fn a_sample_gives_exactly_what_is_in_it() {
        let scan = read(FIRST).unwrap();
        assert_eq!(scan.scanner, "nmap 7.95");
        assert_eq!(
            scan.args,
            "nmap -sS -sV --script ssl-enum-ciphers -oX first.xml 192.0.2.0/28"
        );
        assert_eq!(scan.started_at.as_deref(), Some("2026-12-01T02:00:00Z"));
        assert_eq!(scan.finished_at.as_deref(), Some("2026-12-01T02:04:10Z"));
        assert_eq!((scan.tried, scan.hosts.len()), (16, 4));
        assert_eq!(scan.ranges.count(), 1000);

        let names: Vec<_> = scan.hosts.iter().map(Host::label).collect();
        assert_eq!(
            names,
            [
                "web01.example.test",
                "db01.example.test",
                "192.0.2.7",
                "old01.example.test"
            ]
        );
        let https = port(&scan, "web01.example.test", 443);
        assert_eq!(
            (&*https.service, &*https.product),
            ("https", "nginx 1.18.0")
        );
        assert_eq!(https.tls, ["TLS 1.0", "TLS 1.1", "TLS 1.2"]);
        assert_eq!(https.weakest.as_deref(), Some("C"));
        assert_eq!(port(&scan, "db01.example.test", 5432).state, "filtered");
    }

    #[test]
    fn something_else_is_refused() {
        for other in [
            &b""[..],
            b"hello",
            b"<html><body>404</body></html>",
            b"\x89PNG\r\n",
            b"{\"nmaprun\": 1}",
        ] {
            assert_eq!(read(other), Err(NmapError::NotNmap));
        }
    }

    #[test]
    fn a_file_that_ends_early_is_refused() {
        for length in [FIRST.len() / 3, FIRST.len() / 2, FIRST.len() - 20] {
            assert_eq!(read(&FIRST[..length]), Err(NmapError::Damaged), "{length}");
        }
    }

    #[test]
    fn a_hostile_file_does_no_harm() {
        // Would read a file from this computer in a careless reader.
        let entity = r#"<?xml version="1.0"?><!DOCTYPE nmaprun [<!ENTITY x SYSTEM "file:///etc/passwd">]>
            <nmaprun scanner="nmap" version="7"><host><status state="up"/>
            <address addr="192.0.2.1" addrtype="ipv4"/>
            <hostnames><hostname name="&x;" type="user"/></hostnames></host></nmaprun>"#;
        let scan = read(entity.as_bytes()).unwrap();
        assert_eq!(scan.hosts[0].name, None);

        // Would fill the memory in a careless reader.
        let long = format!(
            r#"<nmaprun scanner="nmap" version="7" args="{}"></nmaprun>"#,
            "a".repeat(5_000_000)
        );
        assert_eq!(read(long.as_bytes()).unwrap().args.len(), TEXT_MAX);
        let deep = format!("<nmaprun>{}", "<table>".repeat(200_000));
        assert_eq!(read(deep.as_bytes()), Err(NmapError::Damaged));
    }

    #[test]
    fn services_are_named_the_way_people_say_them() {
        assert_eq!(service("http", true), "https");
        assert_eq!(service("https-alt", true), "https-alt");
        assert_eq!(service("telnet", true), "telnet over TLS");
        assert_eq!(service("ssh", false), "ssh");
        assert_eq!(service("unknown", false), "");
    }

    #[test]
    fn versions_are_written_the_way_people_say_them() {
        assert_eq!(tls_version("TLSv1.3").as_deref(), Some("TLS 1.3"));
        assert_eq!(tls_version("SSLv3").as_deref(), Some("SSL 3.0"));
        for other in ["ciphers", "TLSvulnerable", "", "v1"] {
            assert_eq!(tls_version(other), None, "{other}");
        }
    }
}
