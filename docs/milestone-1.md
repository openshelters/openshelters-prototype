# Milestone 1: app shell and the first three screens

**Goal:** build the app shell and test it with three real screens: animal list, animal profile and volunteer shift. The roles are Volunteer and Staff.

First read `CLAUDE.md` and `docs/ui_rules.md`. This file lists only the tasks; for rules it links to `docs/ui_rules.md` instead of repeating them. Ask the owner before you do anything that is not listed here.

**Not in this milestone:** medical record, medication round, dashboard, intake, tasks for staff, board, help articles, settings, the Veterinarian role, feedback forms and their storage.

## Order

| Pull request                  | Tasks | Quality level (`CLAUDE.md`)           |
| ----------------------------- | ----- | ------------------------------------- |
| 1. Navigation                 | 1–4   | foundation                            |
| 2. Nested screens and actions | 5–7   | foundation                            |
| **Stop**                      |       | the owner tries the shell on a phone  |
| 3. Data and animal list       | 8–9   | foundation (task 8), screen (task 9)  |
| 4. Animal profile             | 10–11 | screen (task 10), foundation (task 11) |
| 5. Volunteer shift            | 12–13 | screen                                |

- Each pull request has a preview that the owner tries on a phone. It is merged only after the owner agrees. The next one starts after the merge.
- Work on the screens starts only after the owner accepts the shell.
- Every new route is added to the smoke test.

## Pull request 1: navigation

1. **Navigation for each screen size**
   - Goal: the user can reach every section with one hand on a phone, and also on a tablet and a desktop.
   - In: bottom bar, navigation rail and sidebar (`docs/ui_rules.md` → Layouts, Phone ergonomics); the sections from the table below; a tablet size in the smoke test. The placeholder home and settings pages are removed.
   - Out: blocking a page by role. The role only changes the navigation.
   - Done when: each role sees its own sections at all three sizes, the current section is marked, and the bottom bar does not cover content or the home indicator of the phone.
2. **Menu and "Coming soon" page**
   - Goal: people see the whole planned app, not only the parts that are ready.
   - In: Menu as a light sheet on a phone and a panel on a tablet; one "Coming soon" page for all sections that are not ready.
   - Done when: every section in the table opens a page, and Menu closes with its button and with a tap outside.
3. **Demo panel**
   - Goal: one place for everything that belongs to the demo.
   - In: role, language, colour mode and accent colour, all saved on the device. A new visitor starts as Volunteer. The entry point is the last item of Menu, separate from the sections; on a desktop, the last item of the sidebar.
   - Out: feedback forms. Reset of the data comes with task 11.
   - Done when: a change of the role changes the navigation at once and opens the start page of that role, and all choices are still there after a reload.
4. **Error page**
   - Goal: an error in the code does not show the technical screen of React Router.
   - In: "Something went wrong" and a Reload button, for all routes.
   - Done when: an error on a page shows this page in the selected language, and Reload opens the app again.

Sections:

| Role      | Bottom bar                         | Also in Menu        | Start page                      |
| --------- | ---------------------------------- | ------------------- | ------------------------------- |
| Volunteer | Shift, Animals, Help, Menu         | Board               | Shift                           |
| Staff     | Home, Animals, Tasks, Meds, Menu   | Intake, Board, Help | Animals, until Home is built    |

Menu shows all sections of the role, including those in the bottom bar. In this milestone only Shift and Animals become real screens.

## Pull request 2: nested screens and actions

A temporary **examples page**, opened from the demo panel, shows the parts below, so that the owner can try them before real screens exist. It also has a button that causes an error, to check task 4. Task 13 removes it.

5. **Header and action bar**
   - Goal: a nested screen shows its key facts at the top and its actions near the thumb.
   - In: the header that becomes one line on scroll; the action bar with Back, the main action and More; the same actions in the header on a tablet and in the detail panel on a desktop. The one-line header can show the icons of safety warnings.
   - Done when: Back returns to the previous screen of the app, and after a direct link it opens the parent section.
6. **Sheets and dialogs**
   - Goal: one component for all sheets, so that they all behave the same.
   - In: light sheets, sheets with a form or a decision, a second level in the same sheet, centred dialogs on a tablet and a desktop. A form keeps its text however it is closed, and has a Reset button with Undo (`docs/ui_rules.md` → Phone ergonomics).
   - Done when: each type closes only in the ways that `docs/ui_rules.md` allows, the Back button of Android closes a sheet and not the page, Reset empties a form and Undo brings the text back, and the buttons of a form stay visible above the phone keyboard.
7. **Toasts with Undo**
   - Goal: the user can correct a mistake without "Are you sure?" questions.
   - In: a short message with an optional Undo button and its start delay.
   - Out: a choice between several effects for the delay. Build one simple effect.
   - Done when: an early tap does nothing, a later tap reverts the action, and the toast covers no control, also when a sheet is open.

**Stop:** the owner tries the shell on a phone in English and in Arabic, and decides what to change before pull request 3.

## Pull request 3: data and animal list

8. **Fake API and the fictional shelter**
   - Goal: screens get data in the same way as they will get it from the real API.
   - In: TanStack Query hooks, the fake API and fixtures (`CLAUDE.md` → Project decisions for the code), only for the data that the current screen needs; later pull requests add their own. Start with about 12 animals, 2 branches and 4–5 people. Include Max (chicken allergy), an animal that bites, an animal in quarantine and animals without warnings. Photos are small files in the repository, with their sources listed.
   - Out: all 40 animals and 8 people; data for screens that are not in this milestone.
   - Done when: no screen reads fixtures directly, and a short loading state is visible.
9. **Animal list**
   - Goal: find an animal quickly. This tests search, filters and cards.
   - In: search by name and cage; filters by status, species and branch; cards with photo, name, status, cage and safety warnings; an empty result with a way to clear the filters. On a desktop, the list has the detail panel next to it.
   - Out: sorting, adding an animal, changes to many animals at once.
   - Done when: search and filters work together and are still there after the user opens an animal and goes back, and the card of Max shows his allergy.

## Pull request 4: animal profile

10. **Animal profile**
    - Goal: see at once what is dangerous for the animal or for people, then the main facts. This tests nested screens.
    - In: **safety warnings (bites, allergies, quarantine) first, above photos and actions**. Each is a short label with its own icon ("Allergy: chicken"), always in red, because each can cause harm; the list and the tasks use the same label. On scroll, the icons stay in the one-line header. Then photos, status, cage, branch, the people responsible and the history. The main action is "Add note": a sheet with one text field and Reset. Each animal has its own unsent text. The new note appears in the history, with Undo. A link to the medical record opens "Coming soon".
    - Out: editing the animal, changing its status, uploading photos.
    - Done when: on a phone, the warnings of Max are visible without scrolling, in all test languages. In airplane mode, a note is not sent, the app says so, and the text is still there when the user opens the form again.
11. **Reset of the demo data**
    - Goal: each demo starts from the same data.
    - In: a button in the demo panel, with a confirmation, because this action cannot be undone. It keeps the role, language and theme.
    - Done when: after a reset, added notes are gone on every screen without a reload.

## Pull request 5: volunteer shift

12. **Volunteer shift**
    - Goal: see what to do today and mark it with one tap. This tests task results and Undo.
    - In: today's tasks of the volunteer, with time, place, a link to the animal and its safety warnings; progress of the shift; a banner for overdue tasks. "Done" is a visible button on each task. "Not needed" and "Cannot be done" open a sheet with a comment and Reset; the comment is required only for "Cannot be done". Every result has Undo and can also be changed later.
    - Out: creating or assigning tasks, repeating tasks, help articles, swipe on a row, medication tasks.
    - Done when: each result can be set and undone, the progress changes at once, and a reset restores the tasks.
13. **Clean-up**
    - In: remove the examples page and texts that are no longer used; update `README.md` (status) and `CHANGELOG.md`.
    - Done when: only the parts listed in this file are left in the app.

## Old sketches

Sketches of the three screens exist outside this repository. The owner attaches them when the screens are built. Take only content and ideas from them; make every layout new by `docs/ui_rules.md`.

## Definition of done

- All checks from `CLAUDE.md` pass, and the three screens are checked as described in `docs/ui_rules.md` → Checking a screen.
- On a phone, a volunteer can open the shift, mark a task, undo it, find Max and see his allergy, using one hand.
- A short report to the owner: what was built, what to check, open questions.
