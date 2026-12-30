---
name: Formal memo
about: assessment
text: A short official letter with numbered parts. Make your own copy to fill in the names.
---
# Memorandum

| | |
| --- | --- |
| **To** | |
| **From** | |
| **Number** | |
| **Date** | {{ as_of }} |
| **Subject** | Results of the security assessment "{{ assessment.title }}" |

## 1. Background

{% if assessment.goal %}
This assessment was done to answer one question: {{ assessment.goal }}
{% else %}
This memo reports the results of the security assessment "{{ assessment.title }}".
{% endif %}

## 2. Scope

{% if assessment.scope %}
{{ assessment.scope }}
{% else %}
The scope isn't written down yet.
{% endif %}

## 3. What was done

{% if counts.tests %}
{{ counts.tests | plural("test") }}, done between {{ assessment.first_test }} and {{ assessment.last_test }}:

{% for test in tests %}
{{ test.number }}. {{ test.activity }} ({{ test.asset }})
{% endfor %}
{% else %}
No test was logged.
{% endif %}

## 4. Results

{% if findings %}
| No. | Finding | Severity | Assets | Status |
| --- | --- | --- | --- | --- |
{% for finding in findings %}
| {{ finding.number }} | {{ finding.title }} | {{ finding.severity }} | {{ finding.assets }} | {{ finding.status }} |
{% endfor %}
{% else %}
Nothing was found.
{% endif %}

## 5. Recommendations

{% for finding in findings %}
{% if finding.needs_work %}
### {{ finding.title }}

{{ finding.fix or "To be agreed." }}

To be done by {{ finding.owner or "someone who still has to be named" }}{% if finding.due %} until {{ finding.due }}{% endif %}.

{% endif %}
{% else %}
None.
{% endfor %}

## 6. Closing

Please let us know who takes care of each point. We test every fix again before we close it.
