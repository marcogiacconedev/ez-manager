import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import DropdownButton from "../components/DropdownButton";
import Header from "../components/Header";
import Calendar from "../components/Calendar";

export interface Task {
    id: string,
    name: string,
    priority: number,
    wholeDay: boolean,
    subtaskOf: string | null,
    description: string | null,
    date: Date,
    createdAt: Date,
    completedAt: Date | null,
}

const HomePage = (): React.ReactNode => {
    const username: string | null = useAuthStore.getState().username;
    const token: string | null = useAuthStore.getState().token;
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const [isSectionsDropdownOpen, setIsSectionsDropdownOpen] = useState<boolean>(false);
    const [isAlertsDropdownOpen, setIsAlertsDropdownOpen] = useState<boolean>(false);
    const [activeDates, setActiveDates] = useState<Set<string>>(new Set());

    const handleLogout = (): void => {
        logout();
        navigate('/login');
    }

    if (!token) {
        navigate('/login');
        return
    }

    const fetchActiveDates = (year: number, month: number): void => {
        fetch(`${import.meta.env.VITE_API_URL}/api/tasks/active-dates?year=${year}&month=${month + 1}`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.json())
        .then((dates: string[]) => setActiveDates(new Set(dates)));
    };

    const onDaySelect = (date: Date): void => {
        const dateStr = date.toISOString().split('T')[0];
        navigate(`/tasks?date=${dateStr}`);
    };

    return (
        <>
            <div>
                <Header
                    header="Hello,"
                    username={username}
                    isNavigationButtonVisible={false}
                ></Header>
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
                    <div className="card">
                        <DropdownButton
                            header={'Sections'}
                            onOpen={() => setIsSectionsDropdownOpen(!isSectionsDropdownOpen)}
                            dropdownOpen={isSectionsDropdownOpen}
                            marginTop="0"
                            marginBottom="0"
                        ></DropdownButton>
                        {isSectionsDropdownOpen && (
                            <>
                                <button className="home-button" onClick={() => navigate('/tasks')}>Task</button>
                                <button className="home-button" onClick={() => navigate('/shopping')}>Shopping List</button>
                                <button className="home-button" onClick={() => navigate('/items')}>Shopping Items</button>
                                <button className="home-button">Metrics</button>
                            </>
                        )}
                    </div>
                </div>
                <div className="card-container" style={{ marginBottom: '4rem' }}>
                    <div className="card">
                        <DropdownButton
                            header={'Alerts'}
                            onOpen={() => setIsAlertsDropdownOpen(!isAlertsDropdownOpen)}
                            dropdownOpen={isAlertsDropdownOpen}
                            marginTop="0"
                            marginBottom="0"
                        ></DropdownButton>
                    </div>
                </div>
                <button
                    className="logout-button"
                    onClick={handleLogout}>
                    ⏏
                </button>
            </div>
        </>
    )
}

export default HomePage;
