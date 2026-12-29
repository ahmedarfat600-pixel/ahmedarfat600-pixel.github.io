# Firestore rules

`rules-2026-12-14-pre-ledger.rules` is the exact ruleset that was deployed before the
student-ledger change (last published Nov 24, 2026 5:46 PM). It is kept verbatim so a
revert is one paste into the Firebase console.

The change made on Dec 14, 2026 5:57 PM added only this block, inside
`match /databases/{database}/documents`, directly under the `/users/{uid}` match:

    match /users/{uid}/ledger/{docId} {
      allow read, write: if signedIn() && request.auth.uid == uid;
      allow read, write: if isAdmin();
    }

Reason: a match on `/users/{uid}` does not cover subcollections, so the ledger path that
students.html writes to (`users/{uid}/ledger/main`) had no rule at all and was denied for
everyone, including the owner. Nothing else in the ruleset was changed.
