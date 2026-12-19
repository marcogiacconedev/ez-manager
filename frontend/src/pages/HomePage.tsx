import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Calendar from "../components/Calendar";
import EmptyListRow from "../components/EmptyListRow";

export interface Task {
    id: string,
    name: string,
    priority: number,
    wholeDay: boolean,
    time: string | null,
    subtaskOf: string | null,
    description: string | null,
    date: Date,
    createdAt: Date,
    completedAt: Date | null,
}

function getWeekBounds(): { start: string; end: string } {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
        start: monday.toISOString().split('T')[0],
        end: sunday.toISOString().split('T')[0],
    };
}

const HomePage = (): React.ReactNode => {
    const username: string | null = useAuthStore.getState().username;
    const token: string | null = useAuthStore.getState().token;
    const navigate = useNavigate();

    const [activeDates, setActiveDates] = useState<Set<string>>(new Set());
    const [weekTasks, setWeekTasks] = useState<Task[]>([]);
    const [weekPage, setWeekPage] = useState<number>(0);
    const [weekTotalPages, setWeekTotalPages] = useState<number>(0);

    if (!token) {
        navigate('/login');
        return;
    }

    const fetchActiveDates = (year: number, month: number): void => {
        fetch(`${import.meta.env.VITE_API_URL}/api/tasks/active-dates?year=${year}&month=${month + 1}`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.json())
        .then((dates: string[]) => setActiveDates(new Set(dates)));
    };

    const fetchWeekTasks = (page: number): void => {
        const { start, end } = getWeekBounds();
        fetch(`${import.meta.env.VITE_API_URL}/api/tasks?startDate=${start}&endDate=${end}&page=${page}&size=5`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            setWeekTasks(data.content);
            setWeekTotalPages(data.page.totalPages);
        });
    };

    useEffect(() => {
        fetchWeekTasks(weekPage);
    }, [weekPage]);

    const onDaySelect = (date: Date): void => {
        const dateStr = date.toISOString().split('T')[0];
        navigate(`/tasks?date=${dateStr}`);
    };

    const changeWeekPage = (delta: number): void => {
        const next = weekPage + delta;
        if (next < 0 || next >= weekTotalPages) return;
        setWeekPage(next);
    };

    return (
        <div style={{ marginBottom: '5rem' }}>
            <Header
                header="Hello,"
                username={username}
            />
            <div className="card-container">
                <h2 className="header-2">Schedule</h2>
                <div className="card">
                    <Calendar
                        selectedDate={null}
                        activeDates={activeDates}
                        onSelectDate={onDaySelect}
                        onMonthChange={fetchActiveDates}
                        isResetButtonVisible={false}
                    />
                </div>
            </div>
            <div className="card-container">
                <h2 className="header-2">This week</h2>
                <div className="card">
                    <EmptyListRow
                        isRowVisible={weekTasks.length < 1}
                        text="No tasks this week ♫ ♪"
                    />
                    {weekTasks.map(task => (
                        <div
                            key={task.id}
                            className="task-display-row"
                            onClick={() => navigate(`/tasks/create/${task.id}`)}
                        >
                            <div className={`task-completed-led ${task.completedAt ? 'completed' : ''}`} />
                            <p className="task-display-item task-name">{task.name}</p>
                            <p className="task-display-item task-date">
                                {new Date(task.date).toDateString()}
                                {!task.wholeDay && task.time && <span className="task-time-badge">{task.time.substring(0, 5)}</span>}
                            </p>
                            {task.description && (
                                <p className="task-display-item task-description">{task.description}</p>
                            )}
                            <hr className="task-line" />
                        </div>
                    ))}
                    {weekTotalPages > 1 && (
                        <div className="paginator-container">
                            <button className="paginator-button" onClick={() => changeWeekPage(-1)}>Previous</button>
                            <p className="paginator-button">{weekPage + 1}</p>
                            <button className="paginator-button" onClick={() => changeWeekPage(1)}>Next</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HomePage;
