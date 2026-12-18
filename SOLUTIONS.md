# Answer key

> Spoilers. This is the `solutions` branch. `main` is the challenge.
> Compare them: `git diff main..solutions -- . ':!package-lock.json'`

Contents:

1. [Planted bugs, one note each](#planted-bugs)
2. [Reference implementation of the tasks](#reference-implementation)
3. [How to narrate it in the interview](#interview-playbook)

Every bug has a regression test. Run `npm test` and look for `SHELF-10x` in the test names.

---

## Planted bugs

| Ticket    | Category                                   | File |
| --------- | ------------------------------------------ | ---- |
| SHELF-101 | Accidental state mutation                  | `components/ReadingListProvider.tsx` → `add` |
| SHELF-102 | Wrong list key (`key={index}`)             | `components/ReadingListPanel.tsx` |
| SHELF-103 | Stale closure / missing effect dependency  | `components/SessionTimer.tsx` |
| SHELF-104 | Hydration mismatch                         | `components/ReadingListProvider.tsx` → initial state |
| SHELF-105 | Client/server component boundary           | `components/StaffPickBadge.tsx` |
| SHELF-106 | Unnecessary `useEffect` for derived state  | `components/ReadingListPanel.tsx` |

### SHELF-101: Accidental state mutation

**Bug:**

```ts
const next = items;          // not a copy: same array reference
next.push(toEntry(book));    // mutates the current state
setItems(next);              // Object.is(prev, next) === true → React bails out
```

**Why the symptom looks like that:** React compares the old and new state by reference. Since they are the same array, React skips the re-render: the button label and the counter don't change, and the persistence effect (`[items]`) doesn't run either. The book is still in the mutated array. So when something else causes a render (the Reading list page mounts, or `remove` creates a new array with `filter`), the hidden item suddenly shows up. Things that "update late, when something else happens" usually mean mutation.

**Fix:** never mutate. Return a new array: `setItems(prev => [...prev, entry])`. Using the functional updater also removes the `items` dependency from `add`. The solution moves all transitions into a pure reducer (`lib/reading-list.ts`). The tests run it on **deep-frozen** input, so any mutation throws.

**How to spot it:** look for `push`, `splice`, `sort`, `reverse`, `obj.x =`, or `const next = state` followed by a mutation. Watch out for `.sort()` on props or state: it sorts **in place**. Use `toSorted()` or sort a copy.

### SHELF-102: Wrong list key

**Bug:** `visible.map((entry, index) => <li key={index}>` with an **uncontrolled** `<textarea defaultValue={entry.note}>`.

**Why:** keys tell React which component instance belongs to which item. If you remove item 0 and key by index, React thinks item "0" is still there (it now holds the old item 1's data) and item "2" was removed. It keeps the first `<li>`'s DOM, so the textarea keeps whatever was typed into it. `defaultValue` is only applied on mount, so it doesn't fix this. Sorting shows the same problem.

**Fix:** `key={entry.id}`: a stable id that belongs to the data. Making the textarea controlled would hide the bug, but the key would still be wrong, and any other local state or focus would still move to the wrong item.

**Rule:** only use the index as key when the list never reorders, filters or removes items, and the items have no state.

### SHELF-103: Stale closure / missing effect dependency

**Bug:**

```ts
useEffect(() => {
  const id = setInterval(() => {
    if (running) setSeconds(s => s + 1);   // `running` is captured from the first render: always true
  }, 1000);
  return () => clearInterval(id);
}, []);                                     // missing `running`
```

The counter uses the functional updater correctly, which makes this harder to spot. The problem is the **condition** inside the callback. It reads `running` from the closure of the first render.

**Fix:** add `running` to the dependencies, so the effect re-subscribes whenever it changes. Better: make the effect depend on it directly: `if (!running) return; const id = setInterval(...)` with `[running]`. Now a paused timer has no interval at all.

**Other fixes to mention:** keep the latest value in a ref (`runningRef.current`), or use `useEffectEvent` for the callback in React 19.2+. Mention the `react-hooks/exhaustive-deps` lint rule, which would have caught this.

### SHELF-104: Hydration mismatch

**Bug:** `useState(readStoredList)`, where `readStoredList` returns `[]` when `typeof window === 'undefined'` and reads `localStorage` otherwise. The server renders the counter as `0`. The first client render renders `3`. Hydration fails, React throws away the server HTML for that tree and re-renders it on the client (wasted work, flicker, and in dev an error overlay).

**Fix:** the **first client render must match the server**. Start from `[]` and read storage in an effect after mount. Track a `hydrated` flag so that:

- the UI can show a neutral placeholder (`–`, "Loading your reading list…") instead of a misleading "0" or "empty", and
- the persistence effect doesn't overwrite the stored list with `[]` before it has been read.

**Alternatives:** `useSyncExternalStore` with a `getServerSnapshot`. Or render the component with `next/dynamic(..., { ssr: false })`. Not recommended: `suppressHydrationWarning` only silences the warning, and it only works for text content one level deep.

**Common causes of hydration mismatches:** `typeof window` branches during render, `Date.now()`/`Math.random()`, locale or time-zone formatting, `localStorage`, invalid HTML nesting (`<div>` inside `<p>`), and browser extensions.

### SHELF-105: Client/server boundary mistake

**Bug:** `StaffPickBadge` is a Client Component (`'use client'`, it has toggle state) and reads `process.env.STAFF_PICK_IDS`. Env vars without the `NEXT_PUBLIC_` prefix only exist on the server. They are **not** put into the browser bundle. So:

- during SSR (on the server), the variable exists and the badges are in the HTML (which is why view-source shows them);
- in the browser, it is `undefined`, so the component returns `null`, hydration fails, and the badges disappear.

**Fix:** decide on the server and pass plain data across the boundary. `lib/staff-picks.ts` reads the env var and imports `server-only`, so importing it from client code is a build error. `BookCard` (a Server Component) renders `{isStaffPick(book.id) && <StaffPickBadge />}`. The client component only handles the tooltip.

**Wrong fix:** renaming it to `NEXT_PUBLIC_STAFF_PICK_IDS`. It "works", but it puts configuration into the client bundle at **build time** (it can't change without a redeploy) and it hides the real problem: the wrong side of the boundary owns the data.

**Other boundary mistakes worth knowing:** passing functions or class instances from Server to Client Components (they aren't serializable), marking big trees `'use client'` without need (bigger bundles, no server data access), and importing server-only modules (db, fs, secrets) from client files.

### SHELF-106: Unnecessary `useEffect` for derived state

**Bug:**

```ts
const [visible, setVisible] = useState([]);
const [totalPages, setTotalPages] = useState(0);
useEffect(() => {
  setVisible(sortEntries(items, sortBy));
  setTotalPages(items.reduce(...));
}, [items, sortBy]);
```

The first render always has `visible = []`, so the empty state is painted. Then the effect runs, sets state, and React renders a second time. Every change costs two commits, and for one frame the UI shows wrong data.

**Fix:** if a value can be computed from props or state, compute it **during render**: `const visible = useMemo(() => sortEntries(items, sortBy), [items, sortBy])` (`useMemo` is optional here, the list is small) and `const pages = totalPages(items)`. Keep a single source of truth.

**Reference:** react.dev, "You Might Not Need an Effect". Effects are for syncing with **external** systems (storage, timers, subscriptions, the DOM), not for moving data from one piece of state to another.

---

## Reference implementation

### Task 1 + 2: Catalog with URL state (`app/books/page.tsx`)

- An async Server Component. `searchParams` is a **Promise** in Next 15+ and must be awaited.
- `lib/catalog-query.ts` holds pure functions, so they are easy to unit-test:
  - `parseCatalogQuery` handles untrusted input: it trims text, takes the first value of repeated params, and treats anything that isn't a positive integer as page 1 (`abc`, `-3`, `0`, `1.5`).
  - `queryBooks` filters and paginates. **A page past the end is clamped to the last page.** Returning a 404 is also fine if you can justify it. The point is not to crash or show an empty page with no explanation.
  - `catalogHref` builds canonical URLs (it leaves out defaults), so pagination links keep the current filters.
- `CatalogFilters` is a plain **GET `<form>`** using `next/form`. It works without JavaScript and becomes a client-side navigation when JS has loaded. `page` isn't part of the form, so changing filters goes back to page 1 for free.
- `key={q|genre}` on the form remounts the uncontrolled inputs when the URL changes because of back/forward, so the inputs always match the results.
- `getAllBooks()` and `getGenres()` run in parallel with `Promise.all`, so their latencies don't add up.
- An empty state with a "Clear filters" link, a `role="status"` result count, and pagination in a `<nav aria-label>`.
- A good alternative to mention: a debounced client-side search box using `useRouter().replace` + `useSearchParams` (and `useTransition`). It is nicer to use but needs JS, and the debounce/stale-closure details are easy to get wrong live.

### Task 3: Detail page (`app/books/[id]/page.tsx`)

- `params` is a Promise. Call `notFound()` for unknown ids. `app/books/[id]/not-found.tsx` renders the friendly page.
- `generateMetadata` sets the `<title>`. React's `cache()` deduplicates the lookup it shares with the page within one request.
- A nuance worth mentioning: `app/books/loading.tsx` makes the response **stream**. Once streaming has started, the HTTP status is already 200, so `notFound()` renders the not-found UI with a 200 status (Next adds `noindex`). If you need a real 404 status, move `loading.tsx` so it doesn't wrap the detail route (for example, into a route group around the list page only), or don't use it there.

### Task 4: Suggest form (`app/suggest/actions.ts`, `SuggestForm.tsx`, `lib/validation.ts`)

- A Server Action with `useActionState` (React 19). `pending` disables the button.
- **The server validates everything.** Validation is pure (`validateSuggestion`, `isValidIsbn13` with the check digit) and unit-tested.
- On an error, the action returns the submitted `values`, and the fields use `defaultValue={state.values[name]}`. React 19 resets the form after an action, back to those defaults, so the user keeps what they typed. On success it returns empty values, which clears the form.
- Duplicate check against both the catalog and existing suggestions (case- and whitespace-insensitive).
- `revalidatePath('/suggest')`: `/suggest` is **statically prerendered**, so without this the list would never update in `next build && next start`. In dev everything renders on demand, so this bug only appears in production. That's why the task mentions it.
- Accessibility: `<label htmlFor>`, `aria-invalid`, `aria-describedby` linking hints and errors, `role="alert"` for the error summary, `role="status"` for success. `noValidate` turns off the browser's validation bubbles so the server's messages are what the user sees. Adding `required` / `maxLength` as progressive enhancement is a valid alternative.

### Task 6: Accessibility and refactor

- Remove control: a real `<button type="button" aria-label="Remove {title} from reading list">`, with the `×` marked `aria-hidden`.
- Notes: a visually hidden `<label htmlFor>` for each textarea ("Note for {title}").
- Rating: `role="img"` with `aria-label="Rated 4.2 out of 5"`, stars `aria-hidden`.
- Timer: `role="timer"`, and the pause button has `aria-pressed`.
- Refactor: `readingListReducer` in `lib/reading-list.ts` (pure, tested with frozen input). The provider uses `useReducer`. `sortEntries` and `totalPages` live next to it.

### Stretch goals done

- `loading.tsx` and `error.tsx` for `/books`.
- `GET /api/books?q=&genre=&page=` reuses `parseCatalogQuery` and `queryBooks`, so the page and the API can't drift apart.
- Unit tests for query parsing, filtering and pagination.

---

## Interview playbook

**Reading the README (10 min):** read the whole thing once. Skim the project tour and open the key files (`layout.tsx`, the provider, `lib/catalog.ts`). Run `npm install && npm run dev` and `npm test` **while you read**, so you know early whether the baseline works.

**Plan out loud (5 min):** for example: "I'll start with the catalog because the next two tasks depend on it. Then the detail page, which is quick. Then the bugs, because some of them are probably cheap and show debugging skills. The form last, because it's the biggest. I'll do the URL logic as pure functions so I can test them." Ask clarifying questions here, for example "page past the end: clamp or 404?"

**Bug triage approach to say out loud:** reproduce → form a hypothesis → confirm (React DevTools, console, a `console.log`, or a failing test) → fix the cause → re-test → add a regression test if cheap.

Symptom → likely cause:

| Symptom | Suspect |
| --- | --- |
| UI updates late, only when something else changes | Mutation: same reference passed to setState |
| State or input "moves" to the wrong row after delete or sort | `key={index}` |
| A callback or interval ignores the latest value | Stale closure / missing effect dependency |
| "Server rendered HTML didn't match" | Browser-only values used during render |
| Works on the server (view-source) but not in the browser, or the other way round | Client/server boundary or env var |
| Flash of wrong or empty content, double renders | Derived state stored in state and synced with an effect |

**Wrap-up (5 min):** say what's done, what you would do next, and the trade-offs you made (for example: clamping pages, the 200 status under streaming, the in-memory store).
