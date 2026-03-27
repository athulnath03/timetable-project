
from collections import defaultdict
import random


def compute_scaled_counts(subjects, total_slots):
    """
    Scale each subject's periods_per_week so they sum exactly to total_slots.
    Uses floor allocation + largest-remainder method for correct rounding.
    If the user's values already sum to total_slots, they are used as-is.
    """
    weights = [max(1, int(s.get('periods_per_week', 1))) for s in subjects]
    total_weight = sum(weights)
    scale = total_slots / total_weight

    base_counts = [int(w * scale) for w in weights]
    remainder = total_slots - sum(base_counts)

    # Distribute leftover slots to subjects with the largest fractional parts
    fractions = sorted(
        range(len(weights)),
        key=lambda i: (weights[i] * scale) - int(weights[i] * scale),
        reverse=True
    )
    for i in range(remainder):
        base_counts[fractions[i]] += 1

    return base_counts


def build_pool(subjects, counts):
    """Build a shuffled subject pool with exact per-subject counts."""
    pool = []
    for s, n in zip(subjects, counts):
        for _ in range(n):
            pool.append({"name": s['name'], "teacher": s.get('teacher', '')})
    random.shuffle(pool)
    return pool


def fix_consecutives(grid, periods, max_run=2):
    """
    Ensure no subject appears more than max_run consecutive periods in a day.
    Swaps offending cells with a non-violating cell elsewhere in the same day.
    Works on the raw grid: list[day][period] of {"name":..., "teacher":...}.
    """
    n_days = len(grid)

    def has_violation_in_row(row):
        for p in range(periods - max_run):
            if len({row[p + k]['name'] for k in range(max_run + 1)}) == 1:
                return True
        return False

    for _ in range(periods * 20):  # enough iterations to resolve all violations
        overall_clean = True
        for d in range(n_days):
            row = grid[d]
            fixed = False
            for p in range(periods - max_run):
                names = [row[p + k]['name'] for k in range(max_run + 1)]
                if len(set(names)) == 1:
                    overall_clean = False
                    # Find a swap candidate in this day that breaks the run
                    target = p + max_run
                    for p2 in range(periods):
                        if p2 == target:
                            continue
                        if row[p2]['name'] == names[0]:
                            continue
                        # Try the swap
                        row[target], row[p2] = row[p2], row[target]
                        if not has_violation_in_row(row):
                            fixed = True
                            break
                        # Undo if it created a new violation
                        row[target], row[p2] = row[p2], row[target]
                    if fixed:
                        break  # restart scan for this day
        if overall_clean:
            break
    return grid


def generate_timetable(data):
    days = data.get('days', ["Mon", "Tue", "Wed", "Thu", "Fri"])
    periods = int(data.get('periods_per_day', 6))
    classes = data.get('classes', [])
    subjects = data.get('subjects', [])

    if not classes or not subjects:
        raise ValueError("Please provide at least one class and one subject.")

    total_slots = len(days) * periods

    # Compute how many times each subject should appear per week
    counts = compute_scaled_counts(subjects, total_slots)

    # Build a summary: subject name -> actual periods per week
    subject_counts = {s['name']: c for s, c in zip(subjects, counts)}

    # Tracks teacher bookings across all classes to avoid double-booking
    teacher_slots = defaultdict(set)
    timetable = {c: [[None] * periods for _ in days] for c in classes}

    for cls in classes:
        pool = build_pool(subjects, counts)

        all_slots = [(d, p) for d in range(len(days)) for p in range(periods)]
        random.shuffle(all_slots)

        assigned = {}
        unplaced = []
        slot_idx = 0

        for subj in pool:
            teacher = subj.get('teacher', '')
            placed = False

            for i in range(slot_idx, len(all_slots)):
                d, p = all_slots[i]
                if (d, p) not in assigned:
                    if not teacher or (d, p) not in teacher_slots[teacher]:
                        assigned[(d, p)] = subj
                        if teacher:
                            teacher_slots[teacher].add((d, p))
                        all_slots[slot_idx], all_slots[i] = all_slots[i], all_slots[slot_idx]
                        slot_idx += 1
                        placed = True
                        break

            if not placed:
                unplaced.append(subj)

        # Force-place any subjects that couldn't avoid teacher conflicts
        for subj in unplaced:
            for d in range(len(days)):
                for p in range(periods):
                    if (d, p) not in assigned:
                        assigned[(d, p)] = subj
                        break

        for d in range(len(days)):
            for p in range(periods):
                timetable[cls][d][p] = assigned.get((d, p), {"name": "—", "teacher": ""})

        # Fix consecutive same-subject runs (max 2 in a row)
        fix_consecutives(timetable[cls], periods)

    # Format grid output
    out = {}
    for cls, grid in timetable.items():
        out[cls] = [
            [
                f"{cell['name']}\n({cell['teacher']})" if cell.get('teacher') else cell['name']
                for cell in row
            ]
            for row in grid
        ]

    return {
        "days": days,
        "periods_per_day": periods,
        "grid": out,
        "subject_counts": subject_counts,
    }
