import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import Calendar from "../components/Calendar";
import Header from "../components/Header";
import DropdownButton from "../components/DropdownButton";
import PriorityPicker from "../components/PriorityPicker";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";

const TaskForm = (): React.ReactNode => {
    const { taskId } = useParams<{ taskId: string }>();
    const token = useAuthStore.getState().token;

    const [taskName, setTaskName]     = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate]             = useState<Date | null>(new Date());
    const [wholeDay, setWholeDay]     = useState(true);
    const [time, setTime]             = useState('');
    const [priority, setPriority]     = useState(1);
    const [completedAt, setCompletedAt] = useState<Date | null>(null);
    const [isCalendarOpen, setIsCalendarOpen] = useState(true);
    const [isNotesOpen, setIsNotesOpen]       = useState(false);
    const [error, setError]           = useState('');
    const { message: toastMsg, show: showToast } = useToast();

    useEffect(() => {
        if (!taskId) return;
        fetch(`${import.meta.env.VITE_API_URL}/api/tasks/${taskId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(r => r.json())
        .then(data => {
            setTaskName(data.name ?? '');
            setDescription(data.description ?? '');
            setDate(data.date ? new Date(data.date) : new Date());
            setWholeDay(data.wholeDay ?? true);
            setTime(data.time ? data.time.substring(0, 5) : '');
            setPriority(data.priority ?? 1);
            setCompletedAt(data.completedAt ?? null);
        });
    }, [taskId]);

    const submitForm = async (): Promise<void> => {
        if (!taskName.trim()) { setError('Name is required'); return; }
        setError('');

        const body = {
            name: taskName,
            description,
            date: date ?? new Date(),
            wholeDay,
            time: !wholeDay && time ? time + ':00' : null,
            priority,
            subtaskOf: null,
            completedAt,
        };

        const url    = `${import.meta.env.VITE_API_URL}/api/tasks${taskId ? `/${taskId}` : ''}`;
        const method = taskId ? 'PUT' : 'POST';

        const res  = await fetch(url, {
            method,
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json();

        if (data.id) {
            showToast(taskId ? 'Changes saved ✓' : 'Task created ✓');
        } else {
            setError('Something went wrong');
        }
    };

    return (
        <>
        <div className="form-page">
            <Header header="Task" username={null} />
            <div className="form-body">
                <div className="card form-card">
                    <div className="form-scroll-area">

                        {/* Name */}
                        <div className="form-field">
                            <input
                                type="text"
                                placeholder="name"
                                className="form-input"
                                value={taskName}
                                onChange={e => setTaskName(e.target.value)}
                                disabled={!!completedAt}
                            />
                        </div>

                        {/* Date */}
                        <DropdownButton
                            header="Date"
                            onOpen={() => setIsCalendarOpen(!isCalendarOpen)}
                            dropdownOpen={isCalendarOpen}
                            marginTop="0"
                            marginBottom="0"
                        />
                        {isCalendarOpen && (
                            <Calendar selectedDate={date} onSelectDate={d => d && setDate(d)} />
                        )}

                        {/* All day / Timed toggle */}
                        <div className="prio-picker-container">
                            <p className="prio-text">Type:</p>
                            <button
                                className={`prio-picker-button ${wholeDay ? 'prio-picker-button-selected' : ''}`}
                                onClick={() => setWholeDay(true)}
                            >All day</button>
                            <button
                                className={`prio-picker-button ${!wholeDay ? 'prio-picker-button-selected' : ''}`}
                                onClick={() => setWholeDay(false)}
                            >Timed</button>
                        </div>

                        {/* Time picker */}
                        {!wholeDay && (
                            <div className="form-field">
                                <input
                                    type="time"
                                    className="form-input task-time-input"
                                    value={time}
                                    onChange={e => setTime(e.target.value)}
                                />
                            </div>
                        )}

                        {/* Priority */}
                        <PriorityPicker priority={priority} onSelect={setPriority} />

                        {/* Notes */}
                        <DropdownButton
                            header="Notes"
                            onOpen={() => setIsNotesOpen(!isNotesOpen)}
                            dropdownOpen={isNotesOpen}
                            marginTop="0"
                            marginBottom="0"
                        />
                        {isNotesOpen && (
                            <div className="form-field">
                                <textarea
                                    placeholder="notes"
                                    className="form-textarea"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    disabled={!!completedAt}
                                />
                            </div>
                        )}

                    </div>
                    <div className="submit-form-container">
                        <button
                            className={`mark-as-done-button ${completedAt ? 'done' : ''}`}
                            onClick={() => setCompletedAt(completedAt ? null : new Date())}
                        >
                            {completedAt ? 'Task completed ✓' : 'Mark as completed'}
                        </button>
                        <button className="submit-form-button" onClick={submitForm}>
                            {taskId ? 'Apply Changes' : 'Submit'}
                        </button>
                        {error && (
                            <div className="error-message-container">
                                <p className="error-message">{error}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
        <Toast message={toastMsg} />
        </>
    );
};

export default TaskForm;
