
from collections import defaultdict
import random


def generate_timetable(data):
    days = data.get('days', ["Mon", "Tue", "Wed", "Thu", "Fri"])
    periods = int(data.get('periods_per_day', 6))
    classes = data.get('classes', [])
    subjects = data.get('subjects', [])

    if not classes or not subjects:
        raise ValueError("Please provide at least one class and one subject.")

    total_slots = len(days) * periods

    # Build weighted base pool from periods_per_week
    base_pool = []
    for s in subjects:
        count = max(1, int(s.get('periods_per_week', 1)))
        for _ in range(count):
            base_pool.append({"name": s['name'], "teacher": s.get('teacher', '')})

    def make_full_pool(base, total):
        """Extend pool by cycling subjects until all slots are filled."""
        pool = []
        while len(pool) < total:
            chunk = base.copy()
            random.shuffle(chunk)
            pool.extend(chunk)
        return pool[:total]

    # Tracks which (day, period) slots each teacher is already booked for
    teacher_slots = defaultdict(set)
    timetable = {c: [[None] * periods for _ in days] for c in classes}

    for cls in classes:
        pool = make_full_pool(base_pool, total_slots)

        # Shuffle available positions for this class
        all_slots = [(d, p) for d in range(len(days)) for p in range(periods)]
        random.shuffle(all_slots)

        assigned = {}   # (day, period) -> subject entry
        unplaced = []   # subjects that couldn't be placed without a teacher conflict
        slot_idx = 0

        for subj in pool:
            teacher = subj.get('teacher', '')
            placed = False

            # Try to find a free slot without a teacher conflict
            for i in range(slot_idx, len(all_slots)):
                d, p = all_slots[i]
                if (d, p) not in assigned:
                    if not teacher or (d, p) not in teacher_slots[teacher]:
                        assigned[(d, p)] = subj
                        if teacher:
                            teacher_slots[teacher].add((d, p))
                        # Swap slot to the "used" section so we skip it next time
                        all_slots[slot_idx], all_slots[i] = all_slots[i], all_slots[slot_idx]
                        slot_idx += 1
                        placed = True
                        break

            if not placed:
                unplaced.append(subj)

        # Force-place subjects that had unavoidable teacher conflicts
        # so that no slot is left empty
        for subj in unplaced:
            for d in range(len(days)):
                for p in range(periods):
                    if (d, p) not in assigned:
                        assigned[(d, p)] = subj
                        break

        # Write into the grid
        for d in range(len(days)):
            for p in range(periods):
                timetable[cls][d][p] = assigned.get((d, p), {"name": "—", "teacher": ""})

    # Format output
    out = {}
    for cls, grid in timetable.items():
        out[cls] = [
            [
                f"{cell['name']}\n({cell['teacher']})" if cell.get('teacher') else cell['name']
                for cell in row
            ]
            for row in grid
        ]
    return {"days": days, "periods_per_day": periods, "grid": out}
