---
name: List of findings
about: findings
text: Where every finding stands, for a regular meeting.
---
# Findings

As of {{ as_of }}

{{ counts.findings | plural("finding") }} in total, {{ counts.needs_work }} still open.

{{ charts.severity }}

{% if counts.needs_work %}
## What needs work

| No. | Finding | Severity | Assets | Who fixes it | Due | Now |
| --- | --- | --- | --- | --- | --- | --- |
{% for finding in findings if finding.needs_work %}
| {{ finding.number }} | {{ finding.title }} | {{ finding.severity }} | {{ finding.assets }} | {{ finding.owner or "Nobody yet" }} | {{ finding.due or "No date yet" }} | {{ finding.attention or "On its way" }} |
{% endfor %}
{% endif %}

{% if counts.accepted %}
## Accepted risks

| Finding | Severity | Accepted by | Look again on | Why |
| --- | --- | --- | --- | --- |
{% for finding in findings if not finding.needs_work %}
{% set step = finding.history | last %}
{% if step.person %}
| {{ finding.title }} | {{ finding.severity }} | {{ step.person }} | {{ step.review_on }} | {{ step.note }} |
{% endif %}
{% endfor %}
{% endif %}

{% if counts.closed %}
## Closed

{% for finding in findings if not finding.needs_work %}
{% set step = finding.history | last %}
{% if not step.person %}
- {{ finding.title }}, retested on {{ step.at }}
{% endif %}
{% endfor %}
{% endif %}
