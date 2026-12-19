import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import Header from "../components/Header";
import EmptyListRow from "../components/EmptyListRow";
import AddButton from "../components/AddButton";

export interface Link {
    id: string;
    name: string;
    url: string;
    category: string | null;
    createdAt: string;
}

const LinkPage = (): React.ReactNode => {
    const token = useAuthStore.getState().token;
    const navigate = useNavigate();

    const [links, setLinks] = useState<Link[]>([]);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [nameFilter, setNameFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [openDeleteModal, setOpenDeleteModal] = useState('');

    const fetchLinks = (p = page, name = nameFilter, cat = categoryFilter) => {
        const params = new URLSearchParams({ page: String(p), size: '8' });
        if (name) params.set('name', name);
        if (cat) params.set('category', cat);
        fetch(`${import.meta.env.VITE_API_URL}/api/links?${params}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(r => r.json())
        .then(data => { setLinks(data.content); setTotalPages(data.page.totalPages); });
    };

    useEffect(() => {
        const timer = setTimeout(() => { setPage(0); fetchLinks(0); }, 300);
        return () => clearTimeout(timer);
    }, [nameFilter, categoryFilter]);

    useEffect(() => {
        fetchLinks(page);
    }, [page]);

    const deleteLink = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        fetch(`${import.meta.env.VITE_API_URL}/api/links/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        }).then(() => fetchLinks(page));
    };

    const changePage = (delta: number) => {
        const next = page + delta;
        if (next < 0 || next >= totalPages) return;
        setPage(next);
    };

    const handleNameChange = (val: string) => {
        setNameFilter(val);
    };

    const handleCategoryChange = (val: string) => {
        setCategoryFilter(val);
    };

    return (
        <>
            <Header header="Links" username={null} />
            <div className="card-container" style={{ marginBottom: '5rem' }}>
                <div className="card">
                    <div className="link-search-bar">
                        <input
                            className="search-select-input"
                            placeholder="Search by name..."
                            value={nameFilter}
                            onChange={e => handleNameChange(e.target.value)}
                        />
                        <input
                            className="search-select-input"
                            placeholder="Filter by category..."
                            value={categoryFilter}
                            onChange={e => handleCategoryChange(e.target.value)}
                        />
                    </div>
                    <EmptyListRow isRowVisible={links.length < 1} text="No links saved ♫ ♪" />
                    {links.map(link => (
                        <div
                            key={link.id}
                            className="task-display-row"
                            onClick={() => navigate(`/links/create/${link.id}`)}
                        >
                            <p className="task-display-item task-name">{link.name}</p>
                            {link.category && (
                                <p className="task-display-item task-date">{link.category}</p>
                            )}
                            <p className="task-display-item link-url">{link.url}</p>
                            <div className="delete-item-button-container">
                                <button
                                    className="link-external-btn"
                                    onClick={e => {
                                        e.stopPropagation();
                                        navigator.clipboard.writeText(link.url);
                                        setCopiedId(link.id);
                                        setTimeout(() => setCopiedId(null), 1500);
                                    }}
                                    title="Copy URL"
                                >{copiedId === link.id ? '✓' : '⎘'}</button>
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-external-btn"
                                    onClick={e => e.stopPropagation()}
                                >↗</a>
                                {openDeleteModal === link.id && (
                                    <button
                                        className="delete-item-button"
                                        onClick={e => deleteLink(link.id, e)}
                                    >Delete?</button>
                                )}
                                <button
                                    className="delete-item-button"
                                    onClick={e => {
                                        e.stopPropagation();
                                        setOpenDeleteModal(openDeleteModal === link.id ? '' : link.id);
                                    }}
                                >✕</button>
                            </div>
                            <hr className="task-line" />
                        </div>
                    ))}
                    {totalPages > 1 && (
                        <div className="paginator-container">
                            <button className="paginator-button" onClick={() => changePage(-1)}>Previous</button>
                            <p className="paginator-button">{page + 1}</p>
                            <button className="paginator-button" onClick={() => changePage(1)}>Next</button>
                        </div>
                    )}
                    <div className="add-button-container">
                        <AddButton url="/links/create" text="New link" />
                    </div>
                </div>
            </div>
        </>
    );
};

export default LinkPage;
