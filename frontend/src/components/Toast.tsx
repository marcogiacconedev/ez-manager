interface ToastProps {
    message: string;
}

const Toast = ({ message }: ToastProps): React.ReactNode => {
    if (!message) return null;
    return (
        <div className="toast" key={message}>
            {message}
        </div>
    );
};

export default Toast;
