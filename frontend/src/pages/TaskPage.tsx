import { useEffect, useState } from "react";
import Calendar from "../components/Calendar";
import { useNavigate, useSearchParams } from "react-router-dom";
import DropdownButton from "../components/DropdownButton";
import AddButton from "../components/AddButton";
import Header from "../components/Header";
import EmptyListRow from "../components/EmptyListRow";
import { useAuthStore } from "../store/useAuthStore";
import type { Task } from "./HomePage";

const toISO = (d: Date) => d.toISOString().split('T')[0];

const fmtShort = (d: Date) =>
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

const TaskPage = (): React.ReactNode => {
    const token = useAuthStore.getState().token;
    const navigate = useNavigate();

    const [tasks, setTasks]           = useState<Task[]>([]);
    const [page, setPage]             = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const resultsPerPage = 4;

    const [searchParams] = useSearchParams();
    const dateFromUrl = searchParams.get('date');
    const [rangeStart, setRangeStart] = useState<Date | null>(
        dateFromUrl ? new Date(dateFromUrl + 'T12:00:00') : null
    );
    const [rangeEnd, setRangeEnd]     = useState<Date | null>(null);

    const [calendarOpen, setCalendarOpen]   = useState(false);
    const [openDeleteModal, setOpenDeleteModal] = useState('');

    const getTasks = (): void => {
        let url = `${import.meta.env.VITE_API_URL}/api/tasks?page=${page}&size=${resultsPerPage}`;
        if (rangeStart && rangeEnd) {
            const lo = rangeStart < rangeEnd ? rangeStart : rangeEnd;
            const hi = rangeStart < rangeEnd ? rangeEnd   : rangeStart;
            url += `&startDate=${toISO(lo)}&endDate=${toISO(hi)}`;
        } else if (rangeStart) {
            url += `&date=${toISO(rangeStart)}`;
        }
        fetch(url, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(r => r.json())
            .then(data => { setTotalPages(data.page.totalPages); setTasks(data.content); });
    };

    useEffect(() => { getTasks(); }, [page, rangeStart, rangeEnd]);

    const onSelectDate = (date: Date): void => {
        if (!rangeStart || rangeEnd !== null) {
            // No start yet, or range already complete → begin a new selection
            setRangeStart(date);
            setRangeEnd(null);
            setPage(0);
        } else {
            // Start is set, end is not → finalise range
            if (date.getTime() === rangeStart.getTime()) {
                // Same day → single-day range
                setRangeEnd(date);
            } else if (date < rangeStart) {
                // Clicked before start → swap
                setRangeEnd(rangeStart);
                setRangeStart(date);
            } else {
                setRangeEnd(date);
            }
            setPage(0);
        }
    };

    const reset = (): void => {
        setRangeStart(null);
        setRangeEnd(null);
        setPage(0);
    };

    const changePage = (delta: number): void => {
        const next = page + delta;
        if (next < 0 || next >= totalPages) return;
        setPage(next);
    };

    const deleteTask = (task: Task): void => {
        fetch(`${import.meta.env.VITE_API_URL}/api/tasks/${task.id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        }).then(() => getTasks());
    };

    const calendarLabel = rangeStart
        ? rangeEnd
            ? `${fmtShort(rangeStart)} → ${fmtShort(rangeEnd)}`
            : `${fmtShort(rangeStart)} →`
        : 'Date';

    return (
        <>
            <Header header="Task" username={null} />
            <div className="card-container">
                <div className="card">
                    <EmptyListRow isRowVisible={tasks.length < 1} text="No tasks found ♫ ♪" />
                    {tasks.map(task => (
                        <div key={task.id} className="task-display-row" onClick={() => navigate(`/tasks/create/${task.id}`)}>
                            <div className={`task-completed-led ${task.completedAt ? 'completed' : ''}`} />
                            <p className="task-display-item task-date">
                                ▶ {new Date(task.date).toDateString()}
                                {!task.wholeDay && task.time && (
                                    <span className="task-time-badge">{task.time.substring(0, 5)}</span>
                                )}
                            </p>
                            <p className="task-display-item task-name">▻ {task.name}</p>
                            {task.description !== '' && (
                                <p className="task-display-item task-description">▻ {task.description}</p>
                            )}
                            <div className="delete-item-button-container">
                                {openDeleteModal === task.id && (
                                    <button
                                        className="delete-item-button"
                                        onClick={e => { e.stopPropagation(); deleteTask(task); }}
                                    >Delete?</button>
                                )}
                                <button
                                    className="delete-item-button"
                                    onClick={e => {
                                        e.stopPropagation();
                                        setOpenDeleteModal(openDeleteModal === task.id ? '' : task.id);
                                    }}
                                >✕</button>
                            </div>
                            <hr className="task-line" />
                        </div>
                    ))}
                    <div className="paginator-container">
                        <button className="paginator-button" onClick={() => changePage(-1)}>Previous</button>
                        <p className="paginator-button">{page + 1}</p>
                        <button className="paginator-button" onClick={() => changePage(1)}>Next</button>
                    </div>
                    <div className="add-button-container">
                        <AddButton url="/tasks/create" text="Create new" />
                    </div>
                </div>

                <div className="card">
                    <DropdownButton
                        header={calendarLabel}
                        onOpen={() => setCalendarOpen(!calendarOpen)}
                        dropdownOpen={calendarOpen}
                        marginTop="0"
                        marginBottom="0"
                    />
                    {calendarOpen && (
                        <Calendar
                            selectedDate={rangeStart}
                            rangeEnd={rangeEnd}
                            onSelectDate={onSelectDate}
                            onReset={reset}
                            isResetButtonVisible={true}
                        />
                    )}
                </div>
            </div>
        </>
    );
};

export default TaskPage;
