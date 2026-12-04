const API_URL = 'http://localhost:3001';

async function request(path, options = {}) {
    let response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
    } catch (error) {
        throw new Error('Нет соединения с сервером. Проверьте, запущен ли backend.');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || 'Произошла ошибка запроса');
    }

    return data;
}

export const getCategories = () => request('/categories');

export function getTransactions(filters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
    });

    const query = params.toString();
    return request(`/transactions${query ? `?${query}` : ''}`);
}

export const createTransaction = data => request('/transactions', {
    method: 'POST',
    body: JSON.stringify(data)
});

export const updateTransaction = (id, data) => request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
});

export const deleteTransaction = id => request(`/transactions/${id}`, {
    method: 'DELETE'
});
