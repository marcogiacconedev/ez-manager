import { Link } from "react-router-dom";
import Header from "../components/Header";

const NotFoundPage = (): React.ReactNode => {
    return (
        <>
            <Header header="404" username={null} />
            <div className="not-found-container">
                <p className="not-found-message">This page does not exist.</p>
                <Link to="/home" className="submit-button">Go home</Link>
            </div>
        </>
    );
};

export default NotFoundPage;
