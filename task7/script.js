const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const POSTS_PER_PAGE = 10;
const MAX_POSTS = 100;

const postsContainer = document.getElementById('posts');
const searchInput = document.getElementById('search');
const clearSearchButton = document.getElementById('clear-search');
const countElement = document.getElementById('count');
const loadingElement = document.getElementById('loading');
const emptyElement = document.getElementById('empty');
const endMessageElement = document.getElementById('end-message');
const errorElement = document.getElementById('error');
const errorText = document.getElementById('error-text');
const retryButton = document.getElementById('retry');
const sentinel = document.getElementById('sentinel');

let allPosts = [];
let isLoading = false;
let hasMore = true;
let searchTimer = null;

// Отображение постов

function createPost(post) {
    const article = document.createElement('article');
    article.className = 'post';

    const title = document.createElement('h3');
    title.textContent = post.title;

    const body = document.createElement('p');
    body.textContent = post.body;

    const author = document.createElement('div');
    author.className = 'post-meta';
    author.textContent = `автор: user ${post.userId}`;

    article.append(title, body, author);
    return article;
}

function renderPosts() {
    const query = searchInput.value.trim().toLowerCase();

    const filteredPosts = allPosts.filter(post => {
        const title = post.title.toLowerCase();
        const body = post.body.toLowerCase();

        return title.includes(query) || body.includes(query);
    });

    postsContainer.replaceChildren();

    filteredPosts.forEach(post => {
        postsContainer.appendChild(createPost(post));
    });

    countElement.textContent = `Загружено: ${allPosts.length} / ${MAX_POSTS}`;
    emptyElement.classList.toggle('hidden', filteredPosts.length !== 0 || allPosts.length === 0);
    updateEndMessage();
}

function updateEndMessage() {
    const shouldShow = !hasMore && !isLoading && errorElement.classList.contains('hidden');
    endMessageElement.classList.toggle('hidden', !shouldShow);
}

// Загрузка данных

async function loadPosts() {
    if (isLoading || !hasMore || allPosts.length >= MAX_POSTS) {
        return;
    }

    isLoading = true;
    loadingElement.classList.remove('hidden');
    errorElement.classList.add('hidden');
    endMessageElement.classList.add('hidden');

    const start = allPosts.length;
    const limit = Math.min(POSTS_PER_PAGE, MAX_POSTS - start);

    try {
        const response = await fetch(`${API_URL}?_start=${start}&_limit=${limit}`);

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const newPosts = await response.json();

        if (!Array.isArray(newPosts)) {
            throw new Error('Сервер вернул некорректные данные');
        }

        allPosts = allPosts.concat(newPosts);

        if (newPosts.length < limit || allPosts.length >= MAX_POSTS) {
            hasMore = false;
        }

        renderPosts();
    } catch (error) {
        errorText.textContent = `Не удалось загрузить посты: ${error.message}`;
        errorElement.classList.remove('hidden');
    } finally {
        isLoading = false;
        loadingElement.classList.add('hidden');
        updateEndMessage();
    }
}

// Поиск с задержкой

function applySearch() {
    renderPosts();
}

searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applySearch, 300);
});

clearSearchButton.addEventListener('click', () => {
    searchInput.value = '';
    clearTimeout(searchTimer);
    applySearch();
    searchInput.focus();
});

// Бесконечная прокрутка

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            loadPosts();
        }
    });
}, {
    root: null,
    rootMargin: '200px',
    threshold: 0
});

observer.observe(sentinel);

retryButton.addEventListener('click', loadPosts);

// Первый запуск

loadPosts();
