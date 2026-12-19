import { useNav } from "../context/NavContext";

export interface HeaderProps {
    header: string,
    username: string | null,
}

const Header = ({ header, username }: HeaderProps): React.ReactNode => {
    const { open } = useNav();
    return (
        <div className="header-container">
            <h1 className="header">{header}</h1>
            {username && <h3 className="header-subtitle">{username}</h3>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
                <h3 className="header-subtitle">Today: {new Date().toDateString()}</h3>
                <button className="header-nav-button" onClick={open}>☰</button>
            </div>
        </div>
    );
};

export default Header;
