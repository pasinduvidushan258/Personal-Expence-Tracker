# Personal Expense Tracker

A mobile expense-tracking app built with Expo, React Native, TypeScript, and SQLite. Add and manage everyday expenses, organize them by category, and search your records from one screen.

## Features

- Add expenses with a title, amount, and category.
- Edit an expense by tapping its card; save the changes or cancel editing.
- Delete expenses from the list.
- Categorize spending as Food, Transport, Bills, or Other.
- Search expenses by title and filter the list by category.
- View the total for all matching expenses. The summary updates with the selected category and title search.
- Store expense records locally in SQLite so they remain available between app sessions.
- Record each expense with its date.

## Screenshots

The screenshots below show the main screen in different states: all expenses, a changed expense, a category-filtered list, an empty list, and the edit form.

### Expense list

The main screen shows the total spent, the new-expense form, title search, category filters, and saved expenses. In this example, Lunch (Rs. 450.00) and Fuel (Rs. 4,800.00) add up to Rs. 5,250.00.

![Expense list with total spent and two expenses](docs/screenshots/01-expense-list.jpeg)

### Updated expense

This view shows a changed Food expense titled “Lunch -Rice” with an amount of Rs. 900.00. The overall total is Rs. 5,700.00.

![Expense list after changing an expense](docs/screenshots/02-updated-expense.jpeg)

### Category filter

Selecting Food filters the list to Food expenses and changes the summary to the Food total. Here, only the Rs. 900.00 Lunch -Rice expense is shown.

![Food category filter and category total](docs/screenshots/03-food-filter.jpeg)

### Empty state

When there are no saved expenses matching the current search and category filter, the app displays “No matching expenses found.”

![Empty expense list](docs/screenshots/04-empty-state.jpeg)

### Edit expense

Tap an expense card to load its current title, amount, and category into the form. The selected card is highlighted; choose **Update Expense** to save or **Cancel** to leave the record unchanged.

![Expense edit form with the selected item highlighted](docs/screenshots/05-edit-expense.jpeg)

## Requirements

- Node.js and npm
- Expo-compatible device or emulator (Expo Go can be used for development)

## Run locally

```bash
npm install
npx expo start
```

Follow the Expo CLI instructions to open the app on a device or emulator.

## Built with

- [Expo](https://expo.dev/)
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
