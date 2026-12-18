# Shelfie — Frontend Live-Coding Exercise

> **You're on the `solutions` branch.** The answer key is in [SOLUTIONS.md](./SOLUTIONS.md). Practice on `main`.

Thanks for taking the time to pair with us today.

**Shelfie** is the internal app our team uses to manage the office library. People browse the catalog, keep a personal reading list and suggest books for us to buy. The app is half-built. Some parts work, some are stubs, and QA has filed a few bug reports.

During this session you'll work in this repository while sharing your screen. **There is more work here than fits in the time on purpose.** We don't expect you to finish. We care more about how you get there than how much you get done:

- Talk us through what you're thinking: how you read the code, what you plan, what trade-offs you make.
- Choose what to do first and tell us why.
- Keep commits small and working where you can.
- You can use documentation (Next.js, React, MDN) and ask us questions at any time. Please ask before using AI assistants.

---

## Getting started

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm test             # Vitest + React Testing Library, single run
npm run test:watch   # watch mode
npm run typecheck    # tsc --noEmit
npm run build        # production build
```

Configuration is in `.env` (non-secret, committed). Put local overrides in `.env.local`.

## Stack

- Next.js (App Router) + React + TypeScript
- Plain CSS in `app/globals.css`. Please don't add a UI library.
- Vitest + React Testing Library + jsdom

## Project tour

```
app/
  layout.tsx              Root layout: header, reading-list provider, footer
  page.tsx                Home: featured books
  books/page.tsx          Catalog (stub)
  reading-list/page.tsx   Reading list
  suggest/page.tsx        "Suggest a book" form (not wired up yet)
  api/books/              Route Handlers: GET /api/books, GET /api/books/:id
components/               BookCard, Header, reading-list components, timer, ...
lib/
  catalog.ts              Catalog data access (simulates a slow remote API)
  suggestions.ts          In-memory store for purchase suggestions
  types.ts                Shared types
data/books.json           Catalog fixture (30 books)
```

About the data layer: in production, `lib/catalog.ts` calls the library service over HTTP. Locally it reads `data/books.json` and adds artificial latency (`CATALOG_LATENCY_MS`). Server code (Server Components, Server Actions, Route Handlers) should call it directly. `/api/books` exposes the same data for any client-side code that needs it.

---

## Tasks

Tasks are listed roughly by priority. You can fix bugs (Task 5) whenever you like. If you would rather do things in a different order, tell us why.

### Task 1: Catalog page

`/books` is a stub. Show the whole catalog.

- Load the books on the server and render them with the existing `BookCard`.
- Show how many books there are.
- The page must still work with JavaScript disabled.

### Task 2: Search, filter and paginate through the URL

People share links to filtered catalog views in Slack, so **the URL is the source of truth**.

- `?q=` searches by title **or** author. Case-insensitive, ignores surrounding whitespace.
- `?genre=` filters by one genre. The genre options come from the catalog.
- `?page=` paginates with **12 books per page**. Add Previous/Next links and show "Page X of Y".
- Parameters combine, for example `/books?q=le%20guin&genre=Fantasy`.
- Changing the search or the genre takes you back to page 1.
- Browser back/forward and reloading keep the same results.
- Invalid input such as `?page=abc`, `?page=-3` or `?page=999` must not crash the page. Pick sensible behaviour and explain it.
- When nothing matches, show an empty state with a way to clear the filters.

### Task 3: Book detail page

Book cards link to `/books/[id]`, which doesn't exist yet.

- Show title, author, genre, year, pages, rating and description, plus the add-to-reading-list button.
- Set the page `<title>` to the book's title.
- An unknown id (for example `/books/999`) shows a friendly "Book not found" page with a link back to the catalog. Don't show the generic error screen.

### Task 4: "Suggest a book" form

`/suggest` shows a form that doesn't do anything yet. Make it save suggestions with a **Server Action** (preferred) or a **Route Handler**, using `addSuggestion` from `lib/suggestions.ts`.

Validation rules. **The server is the source of truth.** Client-side checks are optional extras.

| Field  | Rules |
| ------ | ----- |
| title  | required, at most 120 characters |
| author | required, at most 80 characters |
| isbn   | optional; if given, a valid ISBN-13 (hyphens and spaces allowed). Stretch goal: check the check digit. |
| reason | required, 20 to 500 characters |

Also:

- Show errors next to the fields they belong to. Keep what the user typed when validation fails.
- Disable the submit button while the request is in flight.
- Reject duplicates: a book that is already in the catalog or has already been suggested (same title and author, case-insensitive).
- After a successful submit, show a confirmation, clear the form and show the new suggestion at the top of "Recent suggestions". It has to show up in a production build too (`npm run build && npm start`).

### Task 5: Bug reports from QA

QA filed these tickets. Reproduce each bug, find the root cause and fix it. Don't just hide the symptom. A regression test is a plus wherever it makes sense.

**SHELF-101: "Add to reading list" seems to do nothing**
> On the home page I click "Add to reading list" on a book. The button label doesn't change and the counter in the header stays the same. If I go to the Reading list page the book is there. Removing another book there makes the counter jump straight to the right number.

**SHELF-102: Notes end up on the wrong book**
> On the Reading list page I wrote a note on the first book and a different note on the second one. Then I removed the first book. The book that is now first shows the note I wrote for the book I just removed. Changing the sort order also mixes the notes up.

**SHELF-103: The reading-session timer can't be paused**
> The header timer has a Pause button. When I click it, the label changes to "Resume" but the timer keeps counting.

**SHELF-104: Hydration error after reloading**
> Once my reading list has books in it, reloading any page shows a hydration error in the Next.js dev overlay ("server rendered text didn't match the client"). The header counter flashes 0 before showing the real number. With an empty reading list, this doesn't happen.

**SHELF-105: Staff pick badges disappear**
> On the home page the "★ Staff pick" badges show up for a moment and then disappear. I see this in a fresh incognito window too, with nothing saved, so it isn't the same as SHELF-104. The ops team says `STAFF_PICK_IDS` is set correctly in `.env`. View-source does show the badges in the HTML.

**SHELF-106: Reading list flashes "empty" and renders twice**
> When I open the Reading list from the header, it shows "Your reading list is empty" for a moment before the books appear. You can clearly see it with 6x CPU throttling. The React Profiler shows two commits every time the list or the sort order changes. Please tidy this up.

### Task 6: Accessibility and refactoring

- An axe audit of the Reading list page found these problems:
  - The remove "×" can't be reached or triggered with the keyboard, and screen readers don't announce it as a button.
  - The note textareas have no accessible name.
- Screen readers read the star rating as "black star, black star, …" and never say the actual rating.
- The reading-list state logic lives in the provider's callbacks and can't be unit-tested on its own. Refactor it so the state transitions can be tested without rendering (for example with a reducer), and add tests.

### Stretch goals

- Add a loading UI for the catalog (`loading.tsx` / Suspense) and an error boundary.
- Make `GET /api/books` accept the same `q`, `genre` and `page` parameters as `/books`, using the same logic.
- Add unit tests for your search, filter and pagination logic.
- Add `?sort=title|year|rating` to the catalog.

---

## What we look at

- **Problem solving:** how you investigate, from reproducing the problem to understanding it to fixing it.
- **React and Next.js fundamentals:** Server vs Client Components, data flow, state, effects, routing.
- **Code quality:** readable, typed, appropriately small changes.
- **Communication:** narrating, asking good questions, stating trade-offs.
- **Testing mindset:** knowing what is worth testing.

Good luck, and have fun!
