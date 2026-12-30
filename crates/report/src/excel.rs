//! Writes the records of a report as an Excel file, one sheet for each kind.
//!
//! Every value is written as text or as a date, never as a formula. A name such as
//! `=cmd|...` stays a name.

use jiff::{Timestamp, tz::TimeZone};
use niteni_core::{
    finding::{Finding, Severity},
    report::ReportData,
};
use rust_xlsxwriter::{
    Color, DocProperties, ExcelDateTime, Format, FormatAlign, FormatBorder, Workbook, Worksheet,
    XlsxError,
};

/// The most that Excel can keep in one cell.
const CELL_MAX: usize = 32_767;

/// Writes the file. The same records always give the same bytes.
pub fn workbook(data: &ReportData, zone: &TimeZone) -> Result<Vec<u8>, XlsxError> {
    let mut book = Workbook::new();
    // Excel files say when they were made. That would make every copy different, so the
    // time of the newest record is used instead.
    let changed = data.changed_at.as_deref().and_then(|at| at.parse().ok());
    let changed = changed.unwrap_or(Timestamp::UNIX_EPOCH).as_second();
    let changed = ExcelDateTime::from_timestamp(changed)?;
    book.set_properties(&DocProperties::new().set_creation_datetime(&changed));

    findings(book.add_worksheet(), data, zone)?;
    if let Some(assessment) = &data.assessment {
        let sheet = Sheet::new(
            book.add_worksheet(),
            "Tests",
            &[
                ("Time", 17),
                ("Technique", 12),
                ("Asset", 28),
                ("Red did", 50),
                ("Result", 14),
                ("Blue saw", 50),
            ],
        )?;
        let mut sheet = sheet;
        for test in assessment.tests.iter().rev() {
            sheet.row(&[
                Cell::Moment(&test.at, zone),
                Cell::Text(&test.technique),
                Cell::Text(&test.asset),
                Cell::Text(&test.activity),
                Cell::Text(test.outcome.as_text()),
                Cell::Text(&test.seen),
            ])?;
        }
    }
    history(book.add_worksheet(), data, zone)?;
    let mut assets = Sheet::new(
        book.add_worksheet(),
        "Assets",
        &[
            ("Name", 32),
            ("Type", 14),
            ("Owner", 26),
            ("Reachable from", 16),
        ],
    )?;
    for asset in &data.assets {
        assets.row(&[
            Cell::Text(&asset.name),
            Cell::Text(asset.kind.as_text()),
            Cell::Text(asset.owner.as_deref().unwrap_or_default()),
            Cell::Text(asset.exposure.as_text()),
        ])?;
    }
    book.save_to_buffer()
}

fn findings(sheet: &mut Worksheet, data: &ReportData, zone: &TimeZone) -> Result<(), XlsxError> {
    let mut sheet = Sheet::new(
        sheet,
        "Findings",
        &[
            ("No.", 6),
            ("Finding", 42),
            ("Severity", 11),
            ("Status", 18),
            ("Needs", 24),
            ("Owner", 22),
            ("Due", 12),
            ("Assets", 34),
            ("Technique", 12),
            ("Assessment", 28),
            ("What is wrong", 50),
            ("What can happen", 50),
            ("How to fix it", 50),
            ("Written down", 17),
        ],
    )?;
    for (index, finding) in data.findings.iter().enumerate() {
        let names: Vec<_> = finding.assets.iter().map(|asset| &*asset.name).collect();
        let attention = finding
            .attention
            .as_ref()
            .map_or("", |reason| &*reason.text);
        sheet.row(&[
            Cell::Number(index + 1),
            Cell::Text(&finding.title),
            Cell::Severity(finding.severity),
            Cell::Text(finding.status.as_text()),
            Cell::Text(attention),
            Cell::Text(finding.owner.as_deref().unwrap_or_default()),
            Cell::Day(finding.due.as_deref()),
            Cell::Text(&names.join(", ")),
            Cell::Text(finding.technique.as_deref().unwrap_or_default()),
            Cell::Text(finding.assessment.as_ref().map_or("", |from| &*from.name)),
            Cell::Text(&finding.problem.source),
            Cell::Text(&finding.impact.source),
            Cell::Text(&finding.fix.source),
            Cell::Moment(&finding.created_at, zone),
        ])?;
    }
    Ok(())
}

/// What happened to each finding, so that a retest can be proven.
fn history(sheet: &mut Worksheet, data: &ReportData, zone: &TimeZone) -> Result<(), XlsxError> {
    let mut sheet = Sheet::new(
        sheet,
        "History",
        &[
            ("No.", 6),
            ("Finding", 42),
            ("Time", 17),
            ("What happened", 18),
            ("Note", 60),
            ("Accepted by", 24),
            ("Review on", 12),
        ],
    )?;
    let steps = |finding: &'_ Finding| finding.history.clone();
    for (index, finding) in data.findings.iter().enumerate() {
        for step in steps(finding) {
            sheet.row(&[
                Cell::Number(index + 1),
                Cell::Text(&finding.title),
                Cell::Moment(&step.at, zone),
                Cell::Text(step.kind.as_text()),
                Cell::Text(&step.note),
                Cell::Text(step.person.as_deref().unwrap_or_default()),
                Cell::Day(step.review_on.as_deref()),
            ])?;
        }
    }
    Ok(())
}

enum Cell<'a> {
    Number(usize),
    Text(&'a str),
    Severity(Severity),
    Day(Option<&'a str>),
    Moment(&'a str, &'a TimeZone),
}

struct Sheet<'a> {
    sheet: &'a mut Worksheet,
    row: u32,
    columns: u16,
    plain: Format,
    day: Format,
    moment: Format,
}

impl<'a> Sheet<'a> {
    fn new(
        sheet: &'a mut Worksheet,
        name: &str,
        columns: &[(&str, u32)],
    ) -> Result<Self, XlsxError> {
        let head = Format::new()
            .set_bold()
            .set_background_color(Color::RGB(0x001B_100A))
            .set_font_color(Color::RGB(0x00F9_EEDC))
            .set_align(FormatAlign::VerticalCenter);
        let plain = Format::new()
            .set_align(FormatAlign::Top)
            .set_text_wrap()
            .set_border_bottom(FormatBorder::Thin)
            .set_border_bottom_color(Color::RGB(0x00E4_D5BC));
        sheet.set_name(name)?;
        for (column, (title, width)) in (0u16..).zip(columns) {
            sheet.write_string_with_format(0, column, *title, &head)?;
            sheet.set_column_width(column, *width)?;
        }
        sheet.set_row_height(0, 24)?;
        sheet.set_freeze_panes(1, 0)?;
        sheet.set_landscape();
        sheet.set_print_fit_to_pages(1, 0);
        sheet.set_repeat_rows(0, 0)?;
        Ok(Self {
            sheet,
            row: 0,
            columns: u16::try_from(columns.len()).unwrap_or(u16::MAX),
            day: plain.clone().set_num_format("d mmm yyyy"),
            moment: plain.clone().set_num_format("d mmm yyyy hh:mm"),
            plain,
        })
    }

    fn row(&mut self, cells: &[Cell<'_>]) -> Result<(), XlsxError> {
        self.row += 1;
        let row = self.row;
        for (column, cell) in (0u16..).zip(cells) {
            match cell {
                Cell::Number(number) => {
                    self.sheet
                        .write_with_format(row, column, *number as u32, &self.plain)?;
                }
                Cell::Text(text) => {
                    let text: String = text.chars().take(CELL_MAX).collect();
                    self.sheet
                        .write_string_with_format(row, column, text, &self.plain)?;
                }
                Cell::Severity(severity) => {
                    let (back, front) = colours(*severity);
                    let format = self
                        .plain
                        .clone()
                        .set_bold()
                        .set_background_color(Color::RGB(back))
                        .set_font_color(Color::RGB(front));
                    self.sheet.write_string_with_format(
                        row,
                        column,
                        severity.as_text(),
                        &format,
                    )?;
                }
                Cell::Day(day) => {
                    self.time(row, column, day.map(str::to_owned), &self.day.clone())?
                }
                Cell::Moment(moment, zone) => {
                    let local = moment.parse::<Timestamp>().ok().map(|moment| {
                        let local = moment.to_zoned_datetime((*zone).clone());
                        local.strftime("%Y-%m-%dT%H:%M:%S").to_string()
                    });
                    self.time(row, column, local, &self.moment.clone())?;
                }
            }
        }
        self.sheet.autofilter(0, 0, row, self.columns - 1)?;
        Ok(())
    }

    fn time(
        &mut self,
        row: u32,
        column: u16,
        time: Option<String>,
        format: &Format,
    ) -> Result<(), XlsxError> {
        match time {
            Some(time) => {
                let time = ExcelDateTime::parse_from_str(&time)?;
                self.sheet
                    .write_datetime_with_format(row, column, &time, format)?;
            }
            None => {
                self.sheet
                    .write_string_with_format(row, column, "", &self.plain)?;
            }
        }
        Ok(())
    }
}

/// The same shades as in the app: the more serious, the darker the dye.
fn colours(severity: Severity) -> (u32, u32) {
    match severity {
        Severity::Critical => (0x003C_1E0B, 0x00FF_FFFF),
        Severity::High => (0x0098_571B, 0x00FF_FFFF),
        Severity::Medium => (0x00D9_A35A, 0x001B_100A),
        Severity::Low => (0x00F3_E1BD, 0x001B_100A),
        Severity::Info => (0x00FF_FFFF, 0x001B_100A),
    }
}
