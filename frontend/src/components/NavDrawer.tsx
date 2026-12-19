import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useNav } from "../context/NavContext";

const NAV_ITEMS = [
    { label: "Home",           path: "/home" },
    { label: "Tasks",          path: "/tasks" },
    { label: "Shopping List",  path: "/shopping" },
    { label: "Shopping Items", path: "/items" },
    { label: "Links",          path: "/links" },
];

const NavDrawer = (): React.ReactNode => {
    const { isOpen, close } = useNav();
    const navigate = useNavigate();
    const logout = useAuthStore((state) => state.logout);

    const goto = (path: string): void => {
        close();
        navigate(path);
    };

    const handleLogout = (): void => {
        close();
        logout();
        navigate('/login');
    };

    return (
        <>
            <div
                className={`nav-drawer-overlay${isOpen ? " nav-drawer-overlay--visible" : ""}`}
                onClick={close}
            />
            <div className={`nav-drawer${isOpen ? " nav-drawer--open" : ""}`}>
                <div className="nav-drawer-header">
                    <span className="nav-drawer-title">Navigate</span>
                    <button className="nav-drawer-close" onClick={close}>✕</button>
                </div>
                <nav className="nav-drawer-links">
                    {NAV_ITEMS.map(item => (
                        <button
                            key={item.path}
                            className="nav-drawer-item"
                            onClick={() => goto(item.path)}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>
                <div className="nav-drawer-footer">
                    <button className="nav-drawer-logout" onClick={handleLogout}>⏏ Logout</button>
                </div>
            </div>
        </>
    );
};

export default NavDrawer;
