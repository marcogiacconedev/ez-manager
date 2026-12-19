import { useEffect, useState } from "react";

type CalendarProps = {
  onSelectDate?: (date: Date) => void;
  selectedDate: Date | null;
  rangeEnd?: Date | null;        // when defined (even null), enables range mode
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

export default function Calendar({
  onSelectDate,
  selectedDate,
  rangeEnd,
  onReset,
  isResetButtonVisible,
  activeDates,
  onMonthChange,
}: CalendarProps) {
  const rangeMode = rangeEnd !== undefined;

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
    onSelectDate?.(new Date(cur.year, cur.month, day, 12, 0, 0));
  }

  function isToday(day: number): boolean {
    const t = new Date();
    return day === t.getDate() && cur.month === t.getMonth() && cur.year === t.getFullYear();
  }

  function matchesDate(day: number, d: Date | null): boolean {
    if (!d) return false;
    return day === d.getDate() && cur.month === d.getMonth() && cur.year === d.getFullYear();
  }

  // single-mode: exact match; range-mode: start or end
  function isEndpoint(day: number): boolean {
    if (rangeMode) return matchesDate(day, selectedDate) || matchesDate(day, rangeEnd ?? null);
    return matchesDate(day, selectedDate);
  }

  function isInRange(day: number): boolean {
    if (!rangeMode || !selectedDate || !rangeEnd) return false;
    const d    = new Date(cur.year, cur.month, day, 12, 0, 0);
    const lo   = selectedDate < rangeEnd ? selectedDate : rangeEnd;
    const hi   = selectedDate < rangeEnd ? rangeEnd    : selectedDate;
    return d > lo && d < hi;
  }

  function hasTask(day: number): boolean {
    return activeDates?.has(toDateKey(cur.year, cur.month, day)) ?? false;
  }

  function dayClass(d: number): string {
    return [
      "calendar__day",
      isEndpoint(d) ? "calendar__day--selected"  : "",
      isInRange(d)  ? "calendar__day--in-range"   : "",
      isToday(d)    ? "calendar__day--today"       : "",
      hasTask(d)    ? "calendar__day--has-tasks"   : "",
    ].filter(Boolean).join(" ");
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
          <div key={d} onClick={() => selectDay(d)} className={dayClass(d)}>{d}</div>
        ))}
        {nextDays.map(d => (
          <div key={`next-${d}`} className="calendar__day calendar__day--other">{d}</div>
        ))}
      </div>

      {isResetButtonVisible && (
        <div className="add-button-container">
          <button className="add-button" onClick={onReset}>Reset</button>
        </div>
      )}
    </div>
  );
}
