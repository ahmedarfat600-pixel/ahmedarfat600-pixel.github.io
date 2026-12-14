# Known exposures in the deployed rules

Recorded 14 Dec 2026, from the ruleset published at 17:57 (the pre-ledger ruleset is in
`rules-2026-12-14-pre-ledger.rules`). Nothing here is fixed yet; this is a record, not a plan
that has been carried out.

## /profiles/{uid} is readable by any signed-in user

Deployed rule:

    match /profiles/{uid} { allow read: if signedIn(); allow write: if signedIn() && request.auth.uid == uid; allow write: if isAdmin(); }

What those documents hold: the leaderboard entry for one pupil - `name`, `grade`, `points`,
`weekPoints`, `weekId`, `hidden`. No attendance, marks or payment data lives there; those are
fields inside the encrypted ledger document at `users/{uid}/ledger/main`.

Who can read them: any signed-in user of the project can read any pupil's profile document, and
can list the whole collection.

Why it was left alone: the home-page leaderboard reads the collection with `list("profiles")`
and filters by grade, points and week. Restricting the collection to owner-plus-admin denies
that list query for everyone who is not an admin, which empties the leaderboard for every pupil.
It was not changed because the break could not be verified from a pupil's side (the project allows
Google sign-in only, so there was no second signed-in identity to test with), and an empty
leaderboard is a visible break for the whole class.

The fix, when it can be verified: keep `/profiles` owner-plus-admin, and add a separate
`board/{uid}` collection holding only `name`, `grade`, `points`, `weekPoints`, `weekId`, `hidden`,
readable by signed-in users and writable only by its owner (plus admin). Point the leaderboard at
`board` and leave everything else on `profiles`. That needs a rules change and a small app change
in the same release, plus a real pupil account to confirm the leaderboard still fills.

## /site/{doc} is world-readable

`match /site/{doc} { allow read: if true; ... }` - by design: site settings, the admins list and
the announcement text are served to signed-out visitors. Nothing personal belongs in that
collection.
