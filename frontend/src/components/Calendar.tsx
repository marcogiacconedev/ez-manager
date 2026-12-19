import { useEffect, useState } from "react";

type CalendarProps = {
  onSelectDate?: (date: Date) => void;
  selectedDate: Date | null;
  onReset?: () => void;
  isResetButtonVisible?: boolean;
  activeDates?: Set<string>;
  onMonthChange?: (year: number, month: number) => void;
};

type MonthState = {
  year: number;
  month: number; // 0–11
};

const MONTHS: string[] = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const DAYS: string[] = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfMonth(year: number, month: number): number {
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function Calendar({ onSelectDate, selectedDate, onReset, isResetButtonVisible, activeDates, onMonthChange }: CalendarProps) {
  const [cur, setCur] = useState<MonthState>(() => {
    const d = selectedDate ?? new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  useEffect(() => {
    onMonthChange?.(cur.year, cur.month);
  }, [cur.year, cur.month]);

  const total     = daysInMonth(cur.year, cur.month);
  const start     = firstDayOfMonth(cur.year, cur.month);
  const prevTotal = daysInMonth(cur.year, cur.month - 1);

  const prevDays: number[] = Array.from({ length: start }, (_, i) => prevTotal - start + i + 1);
  const curDays:  number[] = Array.from({ length: total }, (_, i) => i + 1);
  const remaining = (start + total) % 7 === 0 ? 0 : 7 - ((start + total) % 7);
  const nextDays: number[] = Array.from({ length: remaining }, (_, i) => i + 1);

  function prevMonth(): void {
    setCur(c => c.month === 0
      ? { year: c.year - 1, month: 11 }
      : { year: c.year, month: c.month - 1 });
  }

  function nextMonth(): void {
    setCur(c => c.month === 11
      ? { year: c.year + 1, month: 0 }
      : { year: c.year, month: c.month + 1 });
  }

  function selectDay(day: number): void {
    const date = new Date(cur.year, cur.month, day, 12, 0, 0);
    onSelectDate?.(date);
  }

  function isToday(day: number): boolean {
    const today = new Date();
    return (
      day === today.getDate() &&
      cur.month === today.getMonth() &&
      cur.year === today.getFullYear()
    );
  }

  function isSelected(day: number): boolean {
    if (!selectedDate) return false;
    return (
      day === selectedDate.getDate() &&
      cur.month === selectedDate.getMonth() &&
      cur.year === selectedDate.getFullYear()
    );
  }

  function hasTask(day: number): boolean {
    if (!activeDates) return false;
    return activeDates.has(toDateKey(cur.year, cur.month, day));
  }

  return (
    <div className="calendar">
      <div className="calendar__header">
        <button onClick={prevMonth} aria-label="Mese precedente">‹</button>
        <span>{MONTHS[cur.month]} {cur.year}</span>
        <button onClick={nextMonth} aria-label="Mese successivo">›</button>
      </div>

      <div className="calendar__grid">
        {DAYS.map(d => (
          <div key={d} className="calendar__dow">{d}</div>
        ))}

        {prevDays.map(d => (
          <div key={`prev-${d}`} className="calendar__day calendar__day--other">{d}</div>
        ))}

        {curDays.map(d => (
          <div
            key={d}
            onClick={() => selectDay(d)}
            className={[
              "calendar__day",
              isSelected(d) ? "calendar__day--selected" : "",
              isToday(d)    ? "calendar__day--today"    : "",
              hasTask(d)    ? "calendar__day--has-tasks" : "",
            ].join(" ").trim()}
          >
            {d}
          </div>
        ))}

        {nextDays.map(d => (
          <div key={`next-${d}`} className="calendar__day calendar__day--other">{d}</div>
        ))}
      </div>

      { isResetButtonVisible && (
        <div className="add-button-container">
          <button className="add-button" onClick={onReset}>Reset</button>
        </div>
      )}
    </div>
  );
}
