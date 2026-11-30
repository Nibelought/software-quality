# Лабораторна робота №3

## Модульне тестування програмного коду за допомогою Vitest

**Виконав:** Дзюман Максим Андрійович  
**Група:** 6.1213-пі-2  
**Дата:** 01.12.2026

## Test Object

`src/shop-utils.js` (Node.js v22.22.1, Vitest 5.0.3, @vitest/coverage-v8)

## Функції

- `calculateDiscount()`
- `validateQuantity()`
- `getShippingCost()`

## Test Design

### calculateDiscount

| Test Condition | Test Data | Expected Result |
|---|---|---|
| Звичайна знижка | 100, 10 | 90 |
| Нижня межа знижки | 100, 0 | 100 |
| Верхня межа знижки | 100, 100 | 0 |
| Від'ємна ціна (сценарій 3) | -10, 10 | Error 'Price must be a non-negative number' |
| Знижка > 100 (додатково) | 100, 101 | Error 'Discount must be between 0 and 100' |
| Від'ємна знижка (додатково) | 100, -1 | Error 'Discount must be between 0 and 100' |
| Нескінченна знижка NaN (додатково) | 100, NaN | Error 'Discount must be between 0 and 100' |
| Нескінченна ціна (додатково) | Infinity, 10 | Error 'Price must be a non-negative number' |

Сценарій 3: перевірка `price < 0` виконується першою, тому Error кидається ще до перевірки `percent`. Виклик передається у `expect(() => calculateDiscount(-10, 10)).toThrow(...)`, щоб виняток перехопив Vitest.

### validateQuantity

Equivalence partitions: ціле число 1–10 (валідне), менше 1, більше 10, нецілі значення (невалідні).  
Boundary values (`test.for()`):

| quantity | 0 | 1 | 2 | 9 | 10 | 11 | 1.5 |
|---|---|---|---|---|---|---|---|
| Expected | false | true | true | true | true | false | false |

### getShippingCost

| Гілка | Test Data | Expected Result |
|---|---|---|
| total < 1000 | 999 | 100 |
| total >= 1000 | 1000 | 0 |
| Невалідний total | -1 | Error 'Total must be a non-negative number' |

## Результати тестування

| Група тестів | Кількість | Result |
|---|---:|---|
| calculateDiscount | 8 | Pass |
| validateQuantity | 7 | Pass |
| getShippingCost | 3 | Pass |
| **Усього** | **18** | **18 Pass / 0 Fail** |

## Coverage

| Metric | Обов'язкові tests (14) | З додатковими tests (18) |
|---|---:|---:|
| Statements | 90.9% (10/11) | 100% (11/11) |
| Branches | 94.44% (17/18) | 100% (18/18) |
| Functions | 100% (3/3) | 100% (3/3) |
| Lines | 90.9% (10/11) | 100% (11/11) |

Скріншоти: [coverage-before.png](coverage-before.png), [coverage-after.png](coverage-after.png).

## Висновок

Створено 18 unit tests для calculateDiscount, validateQuantity та getShippingCost за схемою AAA з використанням equivalence partitioning, BVA і test.for(); усі tests пройшли (Pass), дефектів у коді не виявлено. Перший Coverage показав 90.9% Statements і 94.44% Branches, бо жодного разу не виконувалася гілка помилки для невалідного percent. Чотири додаткові tests довели покриття до 100% за всіма метриками. Проте 100% Coverage лише означає, що код виконувався, і не гарантує правильності Test Data та Expected Result.

Гілку lb3 після перевірки об'єднано з main.
