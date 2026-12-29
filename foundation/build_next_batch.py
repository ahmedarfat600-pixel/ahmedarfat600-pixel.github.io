# -*- coding: utf-8 -*-
"""Append authored foundation units to lessons-next-batch.json (additive).

Existing lessons are preserved exactly; only ids not already present are
added, so re-running is idempotent. Schema follows the existing file:
id, level, unit, title, titleAr, lesson, words[{en,example}], grammar,
reading, questions[{q,o,a}], speaking, writing.
Additive extras: words also carry "ar"; lessons also carry "focus".
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lessons_data_a import UNITS_A
from lessons_data_b import UNITS_B

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, "lessons-next-batch.json")


def rotate(options, correct, seed):
    """Deterministic rotation so the correct answer is not always first."""
    opts = list(options)
    k = seed % len(opts)
    opts = opts[k:] + opts[:k]
    return opts, opts.index(correct)


def build_lesson(level, unit, title, title_ar, idx, data):
    focus, grammar, reading, gq, cq, words = data
    assert len(words) == 6, (title, focus, len(words))
    assert len({w[0] for w in words}) == 6, (title, focus, "duplicate word")
    seed = unit * 7 + idx * 3 + (0 if level == "A1" else 5)
    questions = []
    # 1) meaning of first word
    w0 = words[0]
    opts, a = rotate([words[i][1] for i in (0, 2, 4, 5)], w0[1], seed)
    questions.append({"q": f"What does '{w0[0]}' mean?", "o": opts, "a": a})
    # 2) cloze from a word that appears verbatim in its example
    cloze = None
    for w in words:
        if w[0].lower() in w[2].lower():
            cloze = w
            break
    assert cloze, (title, focus, "no verbatim example for cloze")
    blanked = cloze[2].replace(cloze[0], "____", 1)
    if blanked == cloze[2]:  # capitalised at sentence start
        blanked = cloze[2].replace(cloze[0].capitalize(), "____", 1)
    distract = [w[0] for w in words if w[0] != cloze[0]][:3]
    opts, a = rotate([cloze[0]] + distract, cloze[0], seed + 1)
    questions.append({"q": f"Complete: {blanked}", "o": opts, "a": a})
    # 3) grammar, 4) reading comprehension (authored)
    for qdata, s in ((gq, seed + 2), (cq, seed + 3)):
        q, correct, wrong1, wrong2 = qdata
        opts, a = rotate([correct, wrong1, wrong2], correct, s)
        questions.append({"q": q, "o": opts, "a": a})
    word_list = ", ".join(w[0] for w in words)
    return {
        "id": f"{level}-next-{unit}-{idx}",
        "level": level,
        "unit": unit,
        "title": title,
        "titleAr": title_ar,
        "lesson": idx,
        "focus": focus,
        "words": [{"en": en, "ar": ar, "example": ex} for en, ar, ex in words],
        "grammar": grammar,
        "reading": reading,
        "questions": questions,
        "speaking": f"Talk for one minute about {focus.lower()}. Use at least three of these words: {word_list}.",
        "writing": f"Write five sentences about {focus.lower()} using the new words ({word_list}) and today's grammar: {grammar.split(':')[0]}.",
    }


def main():
    with open(PATH, encoding="utf-8") as f:
        doc = json.load(f)
    before = len(doc["lessons"])
    existing = {l["id"] for l in doc["lessons"]}
    added = []
    for level, unit, title, title_ar, lessons in UNITS_A + UNITS_B:
        assert len(lessons) == 4, (title, len(lessons))
        for idx, data in enumerate(lessons, 1):
            lesson = build_lesson(level, unit, title, title_ar, idx, data)
            if lesson["id"] not in existing:
                doc["lessons"].append(lesson)
                existing.add(lesson["id"])
                added.append(lesson["id"])
    doc["count"] = len(doc["lessons"])
    doc["note"] = ("دروس تأسيس مؤلفة جديدة (إضافة) — الوحدات الأصلية محفوظة كما هي، "
                   "وأُضيفت وحدات A1 (7–12) وA2 (1–6) بمحتوى مميز لكل درس "
                   "(6 كلمات بمعنى عربي ومثال، جرامر، قراءة، 4 أسئلة، تحدث وكتابة). "
                   "البناء: foundation/build_next_batch.py")
    with open(PATH, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    units = {(l["level"], l["unit"]) for l in doc["lessons"]}
    print(f"before={before} added={len(added)} total={doc['count']} units={len(units)}")
    print("added ids:", ", ".join(added) if added else "(none - already present)")


if __name__ == "__main__":
    main()
