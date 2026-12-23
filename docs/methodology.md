# Prototype-first development with AI — methodology (draft 2)

**Status:** draft 2. Confirmed by the owner on 2026-12-22: one private feedback store, the readiness rules, the time limit, two parallel tracks and building the backend flow by flow. The rest is still a proposal.

Started 2026-12-22 for OpenShelters, which is the first project to use it and the source of the examples. The rules themselves are not tied to shelters or to any technology. This file covers only the way of working; technical choices (stack, hosting, storage) belong to each project's own plan — for OpenShelters, `docs/prototype-plan.md`.

## Core idea

Before writing the backend for a feature, build a clickable prototype of it, give future users real tasks to do in it, watch where they get stuck, decide, change, repeat. When one flow stops producing serious problems, freeze that flow, build it for real, and move to the next. While users test, the developer builds the part of the backend that does not depend on their answers.

A **flow** is a group of screens that together get one job done, for example shift → medication round → medical record.

AI makes this practical: detailed screens take days, changes take minutes, and session notes can be sorted the same evening. Building is no longer the bottleneck. Access to users is, so the method is arranged to waste as little of their time as possible.

Related approaches: dual-track agile, Lean UX, design sprint, evolutionary prototyping, continuous discovery.

## Which projects it fits

Ask first: **what is most likely to sink this project?** If the answer is "we build the wrong thing, or people cannot work with it", the method fits. If the answer is "it may not work technically", start with a technical test instead: a good-looking fake frontend only hides that risk.

### Quick check

1. Can I name at least 3 real users who would give me 45 minutes in the next month?
2. Is a wrong workflow a bigger risk than a technical failure?
3. Can the scope still change after feedback?
4. Are there several roles, or a workflow I do not know first-hand?
5. Are there enough screens that rebuilding them for real would hurt?

Questions 1–3 must all be "yes". Questions 4 and 5 show whether the effort pays off.

### Fits well

- **Software that replaces paper, spreadsheets or an old system:** shelters, clinics, warehouses, schools, service companies.
- **Many roles and screens,** where the developer knows only part of the work.
- **A new product or a large new module,** where nothing dictates the backend yet.
- **Client work where the client cannot describe what they need until they see it.** The accepted prototype then serves as the specification.
- **A solo developer or a small team** using AI tools.

### Fits with changes

| Project | What to change |
|---|---|
| New feature in an existing product | Prototype only the new flow and check it against the existing data first. The foundation is already there, so the build track starts later. |
| Consumer app | Tasks show whether people *can* use it, not whether they *want* to. Test demand separately, for example with a landing page and a waiting list. |
| Product built around AI answers or content | Put real output into the prototype, including bad output. Invented examples always look better than the real thing. |
| Offline, real-time or heavy collaboration | The prototype tests the screens, not the behaviour. Run a technical test at the same time. |
| Regulated field (medicine, finance) | Sessions cover the workflow. Legal requirements come from documents and experts, not from users. |

### Does not fit

- **No user interface:** libraries, APIs, integrations, data pipelines.
- **The main risk is technical:** a hard algorithm, hardware, performance, someone else's unstable API.
- **No access to users.** Without sessions this is only a slow way to build a frontend.
- **Small and well understood:** a few simple screens, a landing page, a one-to-one copy of an existing system. Building it directly costs about the same.
- **Fixed scope** that feedback cannot change.
- **Urgent work** with a deadline in weeks.

## Two tracks: the developer does not wait

| Stage | Prototype track | Build track |
|---|---|---|
| Start | Sessions on flow 1 | Foundation, then one simple feature end to end |
| Flow 1 is ready | Sessions on flow 2 | Backend for flow 1, then its pilot |
| Flow 2 is ready | Sessions on flow 3 | Backend for flow 2, then its pilot |

- **Safe to build from day one,** because it does not depend on the screens: sign-in, the permission mechanism (not the final list of who may do what), error handling, translation infrastructure, automated checks, deployment, backups.
- **Must wait:** tables and endpoints for flows that are still being tested. Feedback changes them.
- **Prove the foundation with one real feature** that is simple and depends little on feedback. In OpenShelters this is the FAQ module. A foundation without a real feature collects things nobody needs.
- **The bridge between the tracks is the prototype's fake data layer.** If the prototype talks to fake data through the same interface the real system will have, a frozen flow's interface becomes the draft contract for its backend.
- **Sessions come first.** One person runs both tracks, so attention is the limit. The build track fills the gaps between sessions; it does not replace them.

## Before the first cycle

1. **Process map.** How shelters do the work today: who, when, on paper or in which software. Every v1 screen points to a process on the map. A screen that doesn't is a guess and is marked as one.
2. **Order the flows.** Start with one flow of 2–3 screens, not the whole app. The order also depends on **who you can reach**: a flow can only be tested once people in its roles are available. Test first the flow whose people you have; move to the next as new contacts appear.
3. **Show early.** The first session happens as soon as that flow can be clicked through, even if the rest of the menu says "coming later".

A project may deliberately differ from these defaults (for example, build the whole app roughly first so it can be shown to new contacts). Such differences are written in the project's own plan, not here.

## The cycle

One cycle at a time. A booked session starts it, not the calendar.

1. **Ask.** Before building, write one or two hypotheses per screen ("staff record a refused dose right away, not at the end of the shift") and the task that tests each.
2. **Build.** The smallest version that can test them.
3. **Show.** Run the session (see below). Task results and notes go into the feedback database the same day.
4. **Sort (AI).** Group the feedback by screen and theme, suggest severity and target version.
5. **Decide.** Every item: accepted / rejected / later, with a reason, in the decision log. Every hypothesis: confirmed / refuted / still open.
6. **Change and report back.** Implement, tag a version, update `CHANGELOG.md`, tell each participant what changed because of them.

There is no separate review call. Unclear points go straight to the person who raised them or into the next session. A group call is worth it only when two roles or two shelters contradict each other.

## A session (about 45 minutes)

One person at a time where possible. In a group, volunteers tend to agree with the manager.

| Time | What happens |
|---|---|
| 10 min | **Their work today, prototype closed.** "Show me how you did this last time." Once people see a screen, they mostly comment on what is on it and stop mentioning what is missing. |
| 20 min | **3–5 tasks from a card,** on the kind of device they would really use. "Max refused his pill this morning. Record it." The owner stays silent and notes for each task: done alone / done with help / not done, and where they got stuck. |
| 10 min | **Talk.** What is missing, what would get in the way, the questions prepared for these screens. |
| 5 min | **Live edit (optional).** |

**Live edits** happen only at the end and separately from the main version. They show that feedback matters, but one person's remark is not a decision yet: the change still goes through step 5.

**Remote sessions** follow the same structure over a video call: the person opens the prototype on their own device and shares the screen. They reach people who cannot meet in person; the order and the tasks stay the same.

**Recording results while observing:** it is hard to run a session and note everything at once. Use a simple card per task with checkboxes (done alone / with help / not done) and a line for where they got stuck, or record the screen and voice with the person's permission and fill the scorecard afterwards.

**Who:** 3–5 people per cycle, in the roles that use this flow.

## Feedback channels

- **Session notes** are the main source. Record or transcribe only with permission.
- **The feedback button** is for people who open the link on their own. One text field with a hint specific to the screen; adding a question for a screen should be a text change, not a code change. Name, role and organization are optional, asked once and remembered on the device. Captured automatically: screen, demo role, language, screen size, prototype version.

Evidence, strongest to weakest:

1. What the person did in a task
2. How they did it last time in real life
3. What they say is missing or in the way
4. What they like or say they would use

"Would you use this screen?" is not asked: people say yes out of politeness.

## Where feedback lives

One private store holds everything: session notes, task results and submissions from the feedback button. Nothing raw goes into the project's public files.

| Record | What is in it |
|---|---|
| People | name, contact, role, organization, consent. The only place with identities. |
| Sessions | date, person, flow, prototype version |
| Task results | session, task, result (alone / with help / not done), where they got stuck |
| Feedback | ID, source (session / button), person if known, screen, demo role, language, screen size, prototype version, text |

**Where it runs:** somewhere that does not depend on the developer's own server or connection, so feedback still arrives when that is down, and that needs no maintenance.

**So that nothing gets lost:**

- The form keeps the text on the device until the store confirms it is saved.
- A regular (e.g. weekly) export goes to a second private place and is kept for 3 months.

**So that nothing leaks:**

- The public side can only add feedback, never read it. Bots are kept out.
- AI gets the data without the people records: an ID, a role and an organization letter are enough.
- The public repository gets only the synthesis and the decision log, in the form "F-014, vet tech, shelter B". Names mentioned inside the text are removed before publishing.
- The consent note says who sees the feedback, that AI processes it, and how to have it deleted. Anonymous feedback is allowed.

Raw feedback is never edited or overwritten by summaries. It is deleted on request; exports that still contain it expire within 3 months.

## Rules for AI synthesis

- **Links go both ways.** Every conclusion cites the IDs behind it, which guards against an invented consensus. Every ID appears in the synthesis or in a "not placed" list, which guards against a lost rare remark. A script checks the second part, not the AI.
- **Contradictions are shown, not averaged.**
- **Expertise counts.** A vet outweighs a volunteer on the medical record; on the shift screen it is the other way round.
- **Priority is suggested by fixed criteria:** severity, how many people and shelters raised it, how often the task happens. The v1 / later suggestion comes with a one-line reason.
- **AI's own ideas go in a separate section** and are not shown to participants before they have given theirs.
- **The prompt is saved in the repository** and reused, so results can be compared between cycles.
- **The owner decides.** AI only proposes.

Severity:

- **Blocker:** the task was not done, or an animal could be harmed (for example a double dose).
- **Major:** done only with help or a workaround.
- **Minor:** everything else.

## Ready and freeze

Readiness is counted, not felt. Before the first session, each flow gets **3–5 key tasks**. They stay the same in every session, so results can be compared; extra tasks for new hypotheses can be added next to them. The results form a scorecard.

Example, medication round:

| Key task | 1: volunteer, shelter A | 2: staff, shelter A | 3: staff, shelter B | 4: vet tech, shelter B |
|---|---|---|---|---|
| Record a given dose | alone | alone | alone | alone |
| Record a refused dose | not done | alone | alone | alone |
| Find who is still waiting | with help | alone | alone | alone |

After session 1 the screen was changed, so the count started again. Sessions 2–4 are clean: the flow is ready.

A flow is **ready** when all of these are true:

- in the last 3 sessions, people in the right roles did every key task alone;
- no blockers or majors are open, including those raised in the talk;
- those sessions covered at least 2 shelters;
- for medical flows, at least one of the people was a vet or vet tech.

**What resets the count:** a change in how a screen works resets it for the key tasks on that screen. Changes to text, colours and spacing do not.

**Not tested means not ready.** Silence is not approval.

### Time limit

8 weeks per flow, counted from its first session. When it runs out, the flow is not extended:

- **No open blockers:** build it. Key tasks that are not proven yet go on the checklist for the pilot.
- **Open blockers:** cut the flow down to the tasks that pass. The rest moves to later.
- **Exception:** a medical flow is never built before a vet or vet tech has gone through it.

### Freeze by flow, not the whole app

A ready flow gets its hardening stage and its backend, then a pilot in one shelter. A prototype cannot show problems that come from real shared data: two volunteers taking the same medication task, permissions, large animal lists. It is cheaper to meet them on the first flow than on all of them at once.

At most one flow is being built and one is being prototyped at any time.

## Pitfalls

- **High-fidelity trap.** People discuss colours and assume the product is nearly done. Keep the "Concept" badge, say it upfront, give tasks instead of asking for opinions.
- **Feature buffet.** Everyone asks for features. The decision log and the time limit hold the scope.
- **One shelter's habits become the product.** Check with a second shelter; a difference becomes a setting or a deliberate decision.
- **Polishing instead of showing.** No new screens until the current version has been in front of someone.
- **Hiding in the backend.** A foundation can be improved forever, and that is a comfortable reason not to contact users. If no session is booked, booking one comes before any backend work.

## To review after two cycles

- The numbers here (3–5 people, 3–5 key tasks, 3 sessions, 2 shelters, 8 weeks) are starting guesses.
- The "Which projects it fits" lists come from reasoning, not from experience: OpenShelters is the first project. Correct them after the first pilot and after a second project.
- Scenario mode inside the app: not needed for now, task cards do the same job without code. It could make sense later for people testing on their own through the link.

## Changelog of the methodology

- 2026-12-22 — draft 2: technical implementation details moved to the project plan; remote sessions; flow order depends on which roles you can reach; projects may deliberately differ from the defaults in their own plan.
- 2026-12-22 — draft 2: task-result card or screen + voice recording for sessions; `docs/prototype-plan.md` aligned (freeze by flow).
- 2026-12-22 — draft 2: added which projects the method fits and two parallel tracks; building flow by flow confirmed.
- 2026-12-22 — draft 2: Cloudflare D1, readiness rules and time limit confirmed.
- 2026-12-22 — draft 2, update: private feedback database, readiness scorecard with key tasks, what resets the count, what happens when the time limit runs out.
- 2026-12-22 — second draft: tasks instead of opinions, process map first, 6 steps instead of 9, freeze by flow, measurable readiness, time limit, privacy rules, two-way links in AI synthesis.
- 2026-12-22 — first draft.
