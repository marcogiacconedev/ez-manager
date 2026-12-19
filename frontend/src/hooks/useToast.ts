import { useState } from "react";

const TOAST_DURATION = 2600;

export function useToast() {
    const [message, setMessage] = useState('');

    const show = (msg: string) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), TOAST_DURATION);
    };

    return { message, show };
}
