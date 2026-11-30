# Лабораторна робота №4

## Тестування HTTP API за допомогою Postman

**Виконав:** Дзюман Максим Андрійович  
**Група:** 6.1213-пі-2  
**Дата:** 01.12.2026

## Test Object

Postman Echo. Base URL: `https://postman-echo.com`

## Collection

`Lab 4 - API Testing` ([Lab4.postman_collection.json](Lab4.postman_collection.json)). Collection Variable: `baseUrl = https://postman-echo.com`

## Загальний результат

| Request | Tests | Passed | Failed |
| :--- | :--- | :--- | :--- |
| GET with Params | 4 | 4 | 0 |
| POST JSON | 5 | 5 | 0 |
| Negative - 404 | 2 | 2 | 0 |
| **Усього** | **11** | **11** | **0** |

Колекцію виконано через Newman (CLI-ранер Postman): `npx newman run lb4/Lab4.postman_collection.json`, вивід — [newman-output.txt](newman-output.txt).

## Висновок

У роботі створено колекцію Postman з трьома запитами до Postman Echo, змінною baseUrl та 11 автоматизованими тестами. Усі 11 перевірок пройшли (PASSED), зокрема негативний тест на HTTP 404, де код 404 є очікуваним результатом, а не збоєм. Експеримент із очікуванням "teacher" підтвердив, що тест коректно дає FAILED при розбіжності Actual та Expected. Через відсутність GUI Postman колекцію виконано в Newman, що дає ідентичний результат для того самого формату колекції.

Гілку lb4 після перевірки об'єднано з main.
