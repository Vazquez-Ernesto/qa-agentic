# Coverage: Checkout information form

Target: saucedemo · Scenarios: 4 · positive: 1 · negative: 3 · boundary: 0

| ID | Type | Technique | Scenario | Oracle |
|---|---|---|---|---|
| CHKINFO-01 | positive | happy path | valid data in every field is accepted | success URL |
| CHKINFO-02 | negative | required field | First Name empty is rejected | error: "First Name is required" |
| CHKINFO-03 | negative | required field | Last Name empty is rejected | error: "Last Name is required" |
| CHKINFO-04 | negative | required field | Postal Code empty is rejected | error: "Postal Code is required" |

| Field | Required | Max length | Scenarios that vary it |
|---|---|---|---|
| First Name | yes | - | CHKINFO-02 |
| Last Name | yes | - | CHKINFO-03 |
| Postal Code | yes | - | CHKINFO-04 |
