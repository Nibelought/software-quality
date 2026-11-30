# Лабораторна робота №1
## Аналіз якості програмного продукту. Виявлення та документування аномалій

**Виконав:** Дзюман Максим Андрійович
**Група:** 6.1213-пі-2
**Дата виконання:** 01.12.2026

## Тестовий об’єкт
SauceDemo https://www.saucedemo.com/ (початковий код: https://github.com/saucelabs/sample-app-web)

## Тестове середовище
- Операційна система: macOS (Apple Silicon)
- Браузер: Chromium 159.0.8154.6 (headless, Playwright)
- Дата тестування: 01.12.2026

## Базовий сценарій
За допомогою облікового запису `standard_user` було перевірено авторизацію, перегляд каталогу, сортування, додавання товару до кошика (Sauce Labs Backpack, $29.99, кількість 1) та оформлення замовлення. Основний сценарій (Login → Products → Add to cart → Cart → Checkout → Finish) завершено успішно: лічильник кошика, ціна, підсумок (Item total $29.99, Tax $2.40, Total $32.39) і сторінка "Thank you for your order!" відповідають очікуванням. Скриншоти: [lb1/screenshots](screenshots).

## Порівняння інших користувачів
| Користувач | Результат | Висновок |
|---|---|---|
| `performance_glitch_user` | Перехід на Products ~5,1 с (standard_user ~0,07 с) | Аномалія, Issue #2 |
| `problem_user` | Last Name перезаписує First Name, Checkout неможливий | Аномалія, Issue #3 |
| `visual_user` | Випадкові ціни на Products, відмінні від кошика | Аномалія, Issue #4 |
| `error_user` | Сортування показує alert "Sorting is broken!", частина товарів не додається/не видаляється | Спостережено, окремий Issue не створювався |
| `locked_out_user` | "Sorry, this user has been locked out." | Очікувана поведінка, не дефект |

## Виявлені аномалії
| № | Користувач | Короткий опис | Severity | Priority | Issue |
|---|---|---|---|---|---|
| 1 | `performance_glitch_user` | Затримка відкриття Products після Login (~5,1 с проти ~0,07 с) | Medium | Medium | [#2](https://github.com/Nibelought/software-quality/issues/2) |
| 2 | `problem_user` | Last Name перезаписує First Name, оформлення замовлення неможливе | High | High | [#3](https://github.com/Nibelought/software-quality/issues/3) |
| 3 | `visual_user` | Ціни на Products випадкові й не збігаються з кошиком | High | High | [#4](https://github.com/Nibelought/software-quality/issues/4) |

За вихідним кодом sample-app-web усі три аномалії закладені навмисно (`src/utils/Credentials.js`, `src/pages/Inventory.jsx`, `src/pages/CheckOutStepOne.jsx`), але відносно очікуваної поведінки застосунку їх оформлено як дефекти. `locked_out_user` заблокований за задумом (`isLockedOutUser()` у `Login.jsx`), тому відмова у вході дефектом не є.

## Додаткові матеріали
- Докази до Issues: [lb1/evidence](evidence) (відео затримки, скриншоти, `timing.json`)
- Скрипти Playwright та спостереження: [lb1/tests](tests)

## Висновок
Базовий сценарій для `standard_user` працює коректно і є зразком для порівняння. Для інших користувачів виявлено три аномалії: затримку входу (`performance_glitch_user`), некоректну форму Checkout (`problem_user`) та випадкові ціни (`visual_user`); їх задокументовано у GitHub Issues #2-#4 за правилом «Що? Де? Коли?». Аналіз коду показав, що ці аномалії навмисні, а поведінка `locked_out_user` очікувана, тож не кожна відмінність є дефектом. Гілку `lb1` після перевірки об’єднано з `main`.
