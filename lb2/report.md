# Лабораторна робота №2

## Проєктування тестів. Checklist, Test Cases та Decision Table

**Виконав:** Дзюман Максим Андрійович
**Група:** 6.1213-пі-2
**Дата виконання:** 01.12.2026

## Test Object

SauceDemo — Login
https://www.saucedemo.com/

## Test Conditions

- TCND-01 - успішна авторизація валідного користувача;
- TCND-02 - авторизація з неправильним Username;
- TCND-03 - авторизація з неправильним Password;
- TCND-04 - авторизація з порожнім Username;
- TCND-05 - авторизація з порожнім Password;
- TCND-06 - авторизація заблокованого користувача.

## Checklist

- [ ] Успішна авторизація з валідними даними.
- [ ] Відмова в авторизації з неправильним Username.
- [ ] Відмова в авторизації з неправильним Password.
- [ ] Перевірка порожнього Username.
- [ ] Перевірка порожнього Password.
- [ ] Відмова в авторизації заблокованого користувача.

## Test Cases

### TC-LOGIN-01 - Успішна авторизація standard_user

**Type:** Positive (TCND-01, TB-04)

**Preconditions:**
- відкрита сторінка Login SauceDemo;
- користувач не авторизований.

**Test Data:**
- Username: standard_user
- Password: secret_sauce

**Steps:**
1. У поле Username ввести standard_user.
2. У поле Password ввести secret_sauce.
3. Натиснути кнопку Login.

**Expected Result:** Після введення standard_user і правильного пароля та натискання Login користувач успішно авторизується і переходить на сторінку Products.

**Actual Result:** Після введення standard_user і правильного пароля та натискання Login відкрилася сторінка Products (`/inventory.html`).

**Result:** Pass

### TC-LOGIN-02 - Відмова в авторизації з неправильним Password

**Type:** Negative (TCND-03, TB-06)

**Preconditions:**
- відкрита сторінка Login SauceDemo;
- користувач не авторизований.

**Test Data:**
- Username: standard_user
- Password: wrong_password

**Steps:**
1. У поле Username ввести standard_user.
2. У поле Password ввести wrong_password.
3. Натиснути кнопку Login.

**Expected Result:** Після введення standard_user і неправильного пароля та натискання Login авторизація не виконується, користувач залишається на сторінці Login, відображається повідомлення "Epic sadface: Username and password do not match any user in this service".

**Actual Result:** Після введення standard_user і wrong_password та натискання Login користувач залишився на сторінці Login, відображено повідомлення "Epic sadface: Username and password do not match any user in this service".

**Result:** Pass

### TC-LOGIN-03 - Відмова в авторизації заблокованого користувача

**Type:** Negative (TCND-06, TB-05)

**Preconditions:**
- відкрита сторінка Login SauceDemo;
- користувач не авторизований.

**Test Data:**
- Username: locked_out_user
- Password: secret_sauce

**Steps:**
1. У поле Username ввести locked_out_user.
2. У поле Password ввести secret_sauce.
3. Натиснути кнопку Login.

**Expected Result:** Після введення locked_out_user і правильного пароля та натискання Login авторизація відхиляється, користувач залишається на сторінці Login, відображається повідомлення "Epic sadface: Sorry, this user has been locked out".

**Actual Result:** Після введення locked_out_user і правильного пароля та натискання Login користувач залишився на сторінці Login, відображено повідомлення "Epic sadface: Sorry, this user has been locked out.".

**Result:** Pass

## Decision Table

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 |
|---|:-:|:-:|:-:|:-:|:-:|
| Username входить до списку допустимих? | T | T | F | T | F |
| Password правильний? | T | T | T | F | F |
| Користувач заблокований? | F | T | - | - | - |
| **A1: перехід до Products** | X | | | | |
| **A2: повідомлення про блокування** | | X | | | |
| **A3: повідомлення про неправильні credentials** | | | X | X | X |

### Покриття Decision Table

- TC-LOGIN-01 → R1
- TC-LOGIN-02 → R4
- TC-LOGIN-03 → R2

Непокриті правила: R3 (невалідний Username + валідний Password), R5 (невалідний Username + невалідний Password). Окремі Test Cases для них не створювались.

## Результати виконання

| Test Case | Type | Result |
|---|---|---|
| TC-LOGIN-01 | Positive | Pass |
| TC-LOGIN-02 | Negative | Pass |
| TC-LOGIN-03 | Negative | Pass |

Тести виконано в Chromium (Playwright, headless), macOS. Скріншоти: `TC-LOGIN-01-after.png`, `TC-LOGIN-02-after.png`, `TC-LOGIN-03-after.png` (та `*-before.png` перед натисканням Login); сирі дані прогону - `results.json`.

## Висновок

Складено 6 Test Conditions, checklist, 3 Test Cases (1 positive, 2 negative) і Decision Table з 5 правилами; Test Cases покривають R1, R2 і R4, а R3 та R5 залишились без окремих тестів. Усі три Test Cases виконано в SauceDemo і всі отримали Pass: поведінка системи та повідомлення відповідають Test Basis. Негативні тести пройдено, оскільки система коректно відхилила невалідний вхід. Підхід «Test Basis – Test Conditions – Checklist – Test Cases» дозволив визначити Expected Result ще до виконання тестів.

Гілку lb2 після перевірки об'єднано з main.

## Відповіді на контрольні питання

1. **Що таке Test Basis і навіщо він потрібний?** Це документи та вимоги, на яких ґрунтується тестування. Він дає джерело Expected Result, тож його не потрібно вигадувати.
2. **Чим Test Condition відрізняється від Test Case?** Test Condition визначає, що саме перевірити, без кроків. Test Case детально описує, як це перевірити: дані, кроки та очікуваний результат.
3. **На яке питання відповідає Test Analysis?** "Що саме потрібно перевірити?"
4. **На яке питання відповідає Test Design?** "Як це перевірити?"
5. **Для чого використовується checklist?** Для компактної фіксації того, що треба перевірити, без детального опису дій. Підходить для швидкої перевірки.
6. **Чому checklist не завжди може замінити детальний test case?** У ньому немає тестових даних, кроків і точного очікуваного результату, тому різні тестувальники можуть виконати перевірку по-різному.
7. **Чим positive test відрізняється від negative test?** Positive перевіряє нормальний сценарій із валідними даними, де функція має виконатись успішно. Negative перевіряє реакцію на невалідні дані або заборонені дії.
8. **Чому negative test може мати результат Pass?** Pass означає збіг Actual та Expected. Якщо система коректно відхилила невалідні дані та показала очікуване повідомлення, то тест пройдено.
9. **Для чого використовується Decision Table?** Для систематизації комбінацій умов та відповідних дій, щоб не пропустити важливу комбінацію та побачити правила без покриття тестами.
10. **Навіщо порівнювати Expected Result та Actual Result?** Це спосіб об'єктивно визначити, чи працює система відповідно до вимог, і виявити дефекти.
11. **Що означають Pass та Fail?** Pass - Actual Result збігається з Expected Result. Fail - не збігається; тоді Expected не змінюють, а фіксують фактичну поведінку (за потреби створюють Issue).
