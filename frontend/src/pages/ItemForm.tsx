import { useEffect, useState } from "react";
import Header from "../components/Header";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";

const ItemForm = () : React.ReactNode => {
    const token = useAuthStore.getState().token;
    const { itemIdFromUrl } = useParams<{ itemIdFromUrl: string }>();
    const [itemId, setItemId] = useState<string>('');
    const [category, setCategory] = useState<string>('');
    const [name, setName] = useState<string>('');
    const [price, setPrice] = useState<string>('');
    const [size, setSize] = useState<string>('');
    const [measure, setMeasure] = useState<string>('');
    const [error, setError] = useState<string>('');
    const { message: toastMsg, show: showToast } = useToast();

    const getFormData = (): void => {
        fetch(`${import.meta.env.VITE_API_URL}/api/shoppingitems/${itemIdFromUrl}`, {
            headers: {
                "Authorization" : `Bearer ${token}`
            }
        }).then(res => res.json())        
        .then(res => {
            setItemId(res.id ?? '');
            setCategory(res.category ?? '');
            setMeasure(res.measure ?? '');
            setName(res.name ?? '');
            setPrice(res.price ?? '');
            setSize(res.size ?? '');
        })
    }

    useEffect(() => {
        if (itemIdFromUrl) {
            getFormData();            
        }
    }, [])

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        const val = e.target.value;
        // accetta solo numeri con al massimo 2 decimali
        if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
            setPrice(val);
        }
    };

    const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        const val = e.target.value;
        // accetta solo numeri con al massimo 2 decimali 
        if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
            setSize(val);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', '.'];
        if (allowed.includes(e.key)) return;
        if (!/^\d$/.test(e.key)) e.preventDefault();
    };

    const createNewItem = async (): Promise<void> => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/shoppingitems`, {
                method: 'POST',
                headers: {
                    "Content-Type" : "application/json",
                    "Authorization" : `Bearer ${token}`
                },
                body: JSON.stringify({
                    category: category,
                    name: name,
                    price: price,
                    size: size,
                    measure: measure
                })
            })        
            const data = await res.json();
            console.log(data);
        } catch (error) {
            setError('An error occourred!');
            console.log(error);
        } finally {
            // loading
        }
    }

    const updateItem = async (): Promise<void> => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/shoppingitems/${itemId}`, {
                method: 'PUT',
                headers: {
                    "Content-Type" : "application/json",
                    "Authorization" : `Bearer ${token}`
                },
                body: JSON.stringify({
                    category : category,
                    name : name,
                    price : price,
                    size : size,
                    measure : measure
                })
            })

            const data = await res.json();
            console.log(data);
        } catch (error) {
            setError('An error occourred!');
            console.log(error);
        } finally {
            // loading
        }
    }


    const isFormValid = (): boolean => {
        if (!name || !category) return false;
        return true;
    }
    
    const submitForm = async (): Promise<void> => {
        try {
            if (!isFormValid()) {
                setError('Mandatory inputs: name, category');
                throw new Error('Mandatory fields missing');
            };
            if (itemId) { await updateItem() } else { await createNewItem() }
            showToast(itemId ? 'Changes saved ✓' : 'Item created ✓');
            setError('');
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <>
        <div className="form-page">
            <Header
                header="Items"
                username={null}
            />
            <div className="form-body">
                <div className="card form-card">
                    <div className="form-scroll-area">
                        <div className="form-field">
                            <input type="text" placeholder="name" className="form-input" value={name} onChange={e => setName(e.target.value)} />
                        </div>
                        <div className="form-field">
                            <input type="text" placeholder="category" className="form-input" value={category} onChange={e => setCategory(e.target.value)} />
                        </div>
                        <div className="form-field">
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="price"
                                className="form-input"
                                value={price}
                                onChange={handlePriceChange}
                                onKeyDown={handleKeyDown}
                            />
                        </div>
                        <div className="form-field">
                            <input
                                type="text"
                                placeholder="size"
                                className="form-input"
                                value={size}
                                onChange={handleSizeChange}
                                onKeyDown={handleKeyDown}
                            />
                        </div>
                        <div className="form-field">
                            <input type="text" placeholder="measure" className="form-input" value={measure} onChange={e => setMeasure(e.target.value)} />
                        </div>
                    </div>
                    <div className="submit-form-container">
                        <button className="submit-form-button" onClick={submitForm}>
                            {itemId ? 'Apply Changes' : 'Submit'}
                        </button>
                        {error &&
                            <div className="error-message-container">
                                <p className="error-message">{error}</p>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
        <Toast message={toastMsg} />
        </>
    )
}

export default ItemForm;