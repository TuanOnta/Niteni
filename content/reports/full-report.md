---
name: Full report
about: assessment
text: Everything, for the people who have to fix it.
---
# {{ assessment.title }}

{% if assessment.goal %}
**The question:** {{ assessment.goal }}
{% endif %}

As of {{ as_of }}

## In short

{% if counts.tests %}
{{ counts.tests | plural("test") }}, done between {{ assessment.first_test }} and {{ assessment.last_test }}. {% if counts.missed %}{{ counts.missed }} of them went unnoticed.{% else %}None of them went unnoticed.{% endif %}

{% else %}
No test was logged.
{% endif %}

{% if counts.findings %}
{{ counts.findings | plural("finding") }} in total, {{ counts.needs_work }} of them still open.
{% else %}
Nothing was found.
{% endif %}

{% if charts.severity %}
### What still needs work

{{ charts.severity }}
{% endif %}

{% if findings %}
### All findings

| No. | Finding | Severity | Status | Who fixes it | Due |
| --- | --- | --- | --- | --- | --- |
{% for finding in findings %}
| {{ finding.number }} | {{ finding.title }} | {{ finding.severity }} | {{ finding.status }} | {{ finding.owner or "Nobody yet" }} | {{ finding.due or "No date yet" }} |
{% endfor %}
{% endif %}

{% if charts.outcome %}
## What blue saw

{{ charts.outcome }}

- **Prevented:** it was stopped.
- **Detected:** someone was alerted.
- **Logged only:** the logs show it, but nobody was alerted.
- **Not checked:** nobody has looked yet, so nobody knows.
- **Missed:** nothing shows that it happened.
{% endif %}

{% if findings %}
## Findings in detail

{% for finding in findings %}
### {{ finding.number }}. {{ finding.title }}

{{ finding.severity }} {{ finding.status }}

{% if finding.assets %}
**On:** {{ finding.assets }}
{% endif %}
**Who fixes it:** {{ finding.owner or "Nobody yet" }}, {% if finding.due %}due {{ finding.due }}{% else %}no date yet{% endif %}

{% if finding.technique %}
**MITRE ATT&CK®:** {{ finding.technique_name }} ({{ finding.technique }})
{% endif %}

{% if finding.problem %}
#### What is wrong

{{ finding.problem }}
{% endif %}

{% if finding.impact %}
#### What can happen

{{ finding.impact }}
{% endif %}

{% if finding.proof %}
#### How to see it

{{ finding.proof }}
{% endif %}

{% for file in finding.files %}
{% if file.picture %}
{{ file.picture }}

{% endif %}
{% endfor %}

{% if finding.fix %}
#### How to fix it

{{ finding.fix }}
{% endif %}

{% if finding.sources %}
#### Where to read more

{{ finding.sources }}
{% endif %}

{% if finding.history %}
#### What happened since

| When | What | Note |
| --- | --- | --- |
{% for step in finding.history %}
| {{ step.at }} | {{ step.what }}{% if step.person %} by {{ step.person }}, until {{ step.review_on }}{% endif %} | {{ step.note }} |
{% endfor %}
{% endif %}
{% endfor %}
{% endif %}

{% if tests %}
## Every test

| When | Technique | Asset | Red did | Blue saw |
| --- | --- | --- | --- | --- |
{% for test in tests %}
| {{ test.at }} | {{ test.technique_name }} ({{ test.technique }}) | {{ test.asset }} | {{ test.activity }} | {{ test.outcome }} {{ test.seen }} |
{% endfor %}
{% endif %}

## How we worked

{% if assessment.scope %}
### Scope

{{ assessment.scope }}
{% endif %}

### Stages

{{ assessment.finished_stages }} of 8 stages are finished:

{% for stage in assessment.stages %}
- {{ stage.name }}: {% if stage.finished %}done{% else %}not finished{% endif %}

{% endfor %}

---

Techniques come from MITRE ATT&CK® version {{ assessment.attack_version }}. © 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation.
