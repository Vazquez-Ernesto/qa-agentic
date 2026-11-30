# Coverage: Login form

Target: saucedemo · Scenarios: 3 · positive: 1 · negative: 2 · boundary: 0

| ID | Type | Technique | Scenario | Oracle |
|---|---|---|---|---|
| LOGIN-01 | positive | happy path | valid data in every field is accepted | success URL |
| LOGIN-02 | negative | required field | Username empty is rejected | error: "Username is required" |
| LOGIN-03 | negative | required field | Password empty is rejected | error: "Password is required" |

| Field | Required | Max length | Scenarios that vary it |
|---|---|---|---|
| Username | yes | - | LOGIN-02 |
| Password | yes | - | LOGIN-03 |
