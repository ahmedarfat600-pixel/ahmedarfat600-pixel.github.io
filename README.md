
# content-snapshots

A dated copy of every content file the platform serves: the words, questions, passages and
their translations, the writing models, the listening scripts and their index, the book units,
the mindmaps, the assessment files, the dictionaries and the maps that join them. Taken from
the deploy tree, never written back to it. Each snapshot carries a sha256 MANIFEST.txt.

نسخة كاملة من كل ملفات محتوى المنصة، بتاريخها، على فرع منفصل لا يُنشر.

Restore one file:

    git checkout content-snapshots -- snapshots/<date>/<path>
    cp snapshots/<date>/<path> <path>          # over the live copy
    git add <path> && git commit -m "restore <path> from snapshot <date>" && git push

Take a new snapshot: `scripts/content-snapshot.sh` on main (it uses /tmp/faslna-snap).
