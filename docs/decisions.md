# Decisions

Why things are the way they are. Add a line when you decide something that would
surprise the next person.

| Decision | Why |
| --- | --- |
| A local program, not a hosted website | Findings are too sensitive to give away, and it costs nothing to run. |
| Rust for the server | It builds into one file that people can run without installing anything. |
| SQLite with SQLCipher | Nothing to set up, one file to back up, and the whole file is encrypted. |
| OpenSSL is compiled in | Users install nothing. It costs a slower first build, and Perl on Windows. |
| Sessions use a header, not a cookie | Cookies are shared between every program on `127.0.0.1`, whatever its port. |
| Port 6483 | It spells NITE on a phone keypad, so it is easy to remember. `--port` changes it. |
| Rules live on the server only | One place to read, one place to test. The page shows the reason it is given. |
| Stages and colours are calculated, never saved | Saved copies get out of step. |
| Every change answers with the whole assessment | The page is always right, and needs no logic to update itself. |
| ATT&CK data is part of the program | It works offline, and an old assessment keeps its own version. |
| A tested name becomes an asset by itself | Logging a test must stay quick. The missing owner is flagged later. |
| Lessons are Markdown, not MDX | Anyone can write one, and a lesson can't run code. |
| The status of a finding comes from its history | A saved status could say "closed" without the retest that proves it. |
| Findings stay when their assessment is deleted | The weakness is still there. |
| Evidence files are inside the database | One encrypted file to back up, and nothing readable next to it. |
| A missing host is "not scanned", never "fixed" | Silence proves nothing. |
| Report templates are Markdown with marks, without HTML | People can change them, and text from a finding can't become code. |
| PDF is made by the browser's print window | A PDF library would be large, and the browser already does it well. |
| CVE records are pasted, and the KEV list is imported | Niteni makes no requests of its own, so nobody learns what you look at. |
| The order of CVEs is advice, with every reason shown | You know the place, the program doesn't. |
| A detection is live only when the newest test was noticed | A rule that nobody tested is a hope. |
| "Today" is the date of the computer | Due dates are about days, not about hours. |
| A lesson is learned when all answers are right, and comes back after 3, 7, 21, 60 and 180 days | What isn't repeated is forgotten. |
| The key of a lesson never changes | Progress and notes hang on it. |
| A missed test suggests its lessons even after a good retest | The hole is closed, but nobody has learned anything yet. |
| The order of techniques in a lesson decides which lesson is suggested first | The author knows best what a lesson is mostly about, and nothing has to be scored. |
| Every lesson stays a draft until a person has checked its facts, its sources and its practice | Wrong lessons are worse than missing ones. |
| No red and no blue | The two colours fought with the brown and gold, and words are clearer anyway. |
| The font comes from its own repository, not from npm | The npm package leaves out the letters that titles use. |
| CSS targets browsers that know `light-dark()` | Older ones need a rewrite that breaks dark cloth inside the light theme. |
