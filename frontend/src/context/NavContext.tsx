import { createContext, useContext, useState } from "react";

type NavContextType = {
    isOpen: boolean;
    open: () => void;
    close: () => void;
};

const NavContext = createContext<NavContextType>({
    isOpen: false,
    open: () => {},
    close: () => {},
});

export const NavProvider = ({ children }: { children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <NavContext.Provider value={{ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }}>
            {children}
        </NavContext.Provider>
    );
};

export const useNav = () => useContext(NavContext);
