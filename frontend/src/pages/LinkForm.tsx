import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import Header from "../components/Header";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";

const LinkForm = (): React.ReactNode => {
    const { linkId } = useParams<{ linkId: string }>();
    const token = useAuthStore.getState().token;

    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [category, setCategory] = useState('');
    const [error, setError] = useState('');
    const { message: toastMsg, show: showToast } = useToast();

    useEffect(() => {
        if (linkId) {
            fetch(`${import.meta.env.VITE_API_URL}/api/links/${linkId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            .then(r => r.json())
            .then(data => {
                setName(data.name ?? '');
                setUrl(data.url ?? '');
                setCategory(data.category ?? '');
            });
        }
    }, [linkId]);

    const isValid = () => name.trim() !== '' && url.trim() !== '';

    const submitForm = async () => {
        if (!isValid()) {
            setError('Name and URL are required');
            return;
        }
        setError('');
        const body = { name, url, category: category || null };
        const endpoint = linkId
            ? `${import.meta.env.VITE_API_URL}/api/links/${linkId}`
            : `${import.meta.env.VITE_API_URL}/api/links`;
        const method = linkId ? 'PUT' : 'POST';

        const res = await fetch(endpoint, {
            method,
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (res.ok) {
            showToast(linkId ? 'Changes saved ✓' : 'Link created ✓');
        } else {
            setError('Something went wrong');
        }
    };

    return (
        <>
        <div className="form-page">
            <Header header="Link" username={null} />
            <div className="form-body">
                <div className="card form-card">
                    <div className="form-scroll-area">
                        <div className="form-field">
                            <input
                                type="text"
                                placeholder="name"
                                className="form-input"
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />
                        </div>
                        <div className="form-field">
                            <input
                                type="text"
                                placeholder="url"
                                className="form-input"
                                value={url}
                                onChange={e => setUrl(e.target.value)}
                            />
                        </div>
                        <div className="form-field">
                            <input
                                type="text"
                                placeholder="category (optional)"
                                className="form-input"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="submit-form-container">
                        <button className="submit-form-button" onClick={submitForm}>
                            {linkId ? 'Apply Changes' : 'Submit'}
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

export default LinkForm;
