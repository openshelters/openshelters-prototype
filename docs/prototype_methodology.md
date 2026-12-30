# Prototype-first development with AI — methodology

Rules for a specific project are in the adaptation file of that project.

## The idea

Make a draft of the app. Show it to the people who will use it. Collect their feedback. Make a new draft. Repeat these steps. Build a part of the app for real only when its draft stops changing.

With AI, drafts are cheap and quick to make. The time of the users is what limits the work, so use each meeting with them well.

## When to use this method

- The main risk is to build the wrong thing, not a technical failure.
- You can show the draft to at least a few real users.

## How to start

Write down what you already know: the goal, the roles, and how people do the work today. Mark each guess as a guess. Make the first draft from this information. The first draft can be incomplete.

## How to show a draft

- Before you show the draft, ask the person how they do this work today.
- Then give the person a real task. Do not ask for their opinion. For example, in an app for restaurant staff: "The guest at table 4 cannot eat nuts. Take the order." Watch where the person has problems.
- What people do is more important than what they say. Do not ask "Would you use this?": people often say yes only to be polite.

## Feedback

- Keep all feedback in one private place. Publish only summaries without names.
- Ask for permission before you record a meeting. Decide if feedback must have a name and a contact. Tell people why you keep their data and how they can ask to delete it. If a person asks, delete their feedback.
- AI helps to group and sort the feedback. Each conclusion from AI must name the feedback it is based on. If people disagree, show both opinions. Do not mix them into one average answer.
- The owner of the project makes the decisions.
- Make a decision about each point: yes, no or later. Write down the reason.
- Tell people what changed because of their feedback.
- Fix clear problems at once. For a disputed point, wait until more people talk about it.

## When a part is ready

A part of the app is ready when the last few people did its main tasks without help, and no serious problems are open. Then build this part for real. Build one part at a time. The next part stays a draft during this time.

A mistake that can cause harm is always a serious problem. If a mistake in a part of the app can cause harm, a person who knows these risks must check this part before it is built. For example, in an app for restaurant staff, the chef checks how the app handles allergies.

## Work between meetings

- While people test the drafts, build only the things that do not depend on their answers: sign-in, the system of user permissions, deployment, translations. Do not build database tables and API endpoints for parts that are still drafts, because the feedback will change them.
- Let the draft get its data from fake data through the same interface that the real API will have. When a part is ready, this interface becomes the first version of the contract for its backend.

## Common mistakes

- **Opinions instead of tasks.** People talk about colours and do not notice what does not work.
- **Details instead of showing.** Do not add new screens until someone has seen the current draft.
- **Backend work instead of meetings.** If no meeting with users is planned, plan one before you do other work.
