---
name: Summary for decision makers
about: assessment
text: One page without technical words, for people who decide.
---
# {{ assessment.title }}

{% if assessment.goal %}
We wanted to know: **{{ assessment.goal }}**
{% endif %}

As of {{ as_of }}

## The answer

{% if counts.tests %}
We tried {{ counts.tests | plural("thing") }} that an attacker would do:

- Stopped: {{ counts.prevented }}
- Noticed at once: {{ counts.detected }}
- No alarm: {{ counts.missed + counts.logged }}
{% if counts.unchecked %}
- Not known yet: {{ counts.unchecked }}
{% endif %}


{% endif %}
{% if counts.needs_work %}
Still open: {{ counts.needs_work | plural("weakness", "weaknesses") }}{% if counts.critical + counts.high %}, {{ counts.critical + counts.high }} of them serious{% endif %}.


{{ charts.severity }}
{% else %}
No weakness needs work at the moment.
{% endif %}

{% if counts.critical + counts.high %}
## What matters most

{% for finding in findings %}
{% if finding.needs_work and loop.index <= counts.critical + counts.high %}
### {{ finding.title }}

{{ finding.impact }}

{% if finding.owner %}
{{ finding.owner }} fixes it{% if finding.due %} by {{ finding.due }}{% else %}. There is no date yet{% endif %}.
{% else %}
**Nobody is responsible for it yet.**
{% endif %}

{% endif %}
{% endfor %}
{% endif %}

## What we need from you

{% for finding in findings if finding.needs_work and (finding.urgent or not finding.owner or not finding.due) %}
{% if not finding.owner %}
- Name someone who fixes "{{ finding.title }}".
{% elif finding.urgent %}
- Help with "{{ finding.title }}": {{ finding.attention | lower }}.
{% else %}
- Agree on a date for "{{ finding.title }}".
{% endif %}
{% else %}
Nothing at the moment.
{% endfor %}
