# Business Contact Book

A lightweight, dependency-free contact manager that runs entirely in the browser.

## Features

- Store each contact's **name, address, email and phone number**
- **Live search** across all fields, or limit the search to one field (name, address, email, phone)
- Phone search ignores spaces, dashes and brackets (searching `98765` matches `+91 98765 43210`)
- Matching text is highlighted in the results
- Add, edit and delete contacts
- Sort by name (A–Z / Z–A) or newest first
- Email and phone entries are clickable (`mailto:` / `tel:` links)
- Data is saved in your browser (localStorage), so it persists between visits
- Responsive layout that works on phones

## Run it

No install or build step is needed. Unzip the folder and open `index.html` in any modern browser.

## Files

| File         | Purpose                              |
|--------------|--------------------------------------|
| `index.html` | Page structure and the add/edit form |
| `style.css`  | Styling                              |
| `app.js`     | Storage, search/filter and CRUD logic |

## Notes

- Three sample contacts are loaded the first time you open the app. Delete them whenever you like.
- Contacts live only in the browser you use. Clearing site data removes them, and they do not sync across devices.
