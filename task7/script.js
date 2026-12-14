//MODEL 

const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const POSTS_PER_PAGE = 10;
const MAX_POSTS = 100;

class PostsModel {
    constructor(apiUrl) {
        this.apiUrl = apiUrl;
        this.allPosts = [];
        this.isLoading = false;
        this.hasMore = true;
        this.listeners = {
            postsChange: [],
            loadingChange: [],
            error: [],
            endChange: []
        };
    }

    on(event, handler) {
        this.listeners[event].push(handler);
    }

    emit(event, payload) {
        this.listeners[event].forEach(handler => handler(payload));
    }

    // Загрузка данных

    async loadPosts() {
        if (this.isLoading || !this.hasMore || this.allPosts.length >= MAX_POSTS) {
            return;
        }

        this.isLoading = true;
        this.emit('loadingChange', true);

        const start = this.allPosts.length;
        const limit = Math.min(POSTS_PER_PAGE, MAX_POSTS - start);

        try {
            const response = await fetch(`${this.apiUrl}?_start=${start}&_limit=${limit}`);

            if (!response.ok) {
                throw new Error(`Ошибка сервера: ${response.status}`);
            }

            const newPosts = await response.json();

            if (!Array.isArray(newPosts)) {
                throw new Error('Сервер вернул некорректные данные');
            }

            this.allPosts = this.allPosts.concat(newPosts);

            if (newPosts.length < limit || this.allPosts.length >= MAX_POSTS) {
                this.hasMore = false;
            }

            this.emit('postsChange', this.allPosts);
        } catch (error) {
            this.emit('error', error);
        } finally {
            this.isLoading = false;
            this.emit('loadingChange', false);
            this.emit('endChange', { hasMore: this.hasMore, isLoading: this.isLoading, hasError: false });
        }
    }

    // Поиск

    filterPosts(query) {
        const normalized = query.trim().toLowerCase();

        return this.allPosts.filter(post => {
            const title = post.title.toLowerCase();
            const body = post.body.toLowerCase();

            return title.includes(normalized) || body.includes(normalized);
        });
    }
}

//  VIEW 

class PostsView {
    constructor() {
        this.postsContainer = document.getElementById('posts');
        this.searchInput = document.getElementById('search');
        this.clearSearchButton = document.getElementById('clear-search');
        this.countElement = document.getElementById('count');
        this.loadingElement = document.getElementById('loading');
        this.emptyElement = document.getElementById('empty');
        this.endMessageElement = document.getElementById('end-message');
        this.errorElement = document.getElementById('error');
        this.errorText = document.getElementById('error-text');
        this.retryButton = document.getElementById('retry');
        this.sentinel = document.getElementById('sentinel');
    }

    // Отображение постов

    createPost(post) {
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

    renderPosts(filteredPosts, allPostsCount) {
        this.postsContainer.replaceChildren();

        filteredPosts.forEach(post => {
            this.postsContainer.appendChild(this.createPost(post));
        });

        this.countElement.textContent = `Загружено: ${allPostsCount} / ${MAX_POSTS}`;
        this.emptyElement.classList.toggle('hidden', filteredPosts.length !== 0 || allPostsCount === 0);
    }

    updateEndMessage(shouldShow) {
        this.endMessageElement.classList.toggle('hidden', !shouldShow);
    }

    setLoading(isLoading) {
        this.loadingElement.classList.toggle('hidden', !isLoading);
    }

    showError(message) {
        this.errorText.textContent = `Не удалось загрузить посты: ${message}`;
        this.errorElement.classList.remove('hidden');
    }

    hideError() {
        this.errorElement.classList.add('hidden');
    }

    hideEndMessage() {
        this.endMessageElement.classList.add('hidden');
    }

    getSearchQuery() {
        return this.searchInput.value;
    }

    clearSearch() {
        this.searchInput.value = '';
        this.searchInput.focus();
    }

    onSearchInput(handler) {
        this.searchInput.addEventListener('input', handler);
    }

    onClearSearch(handler) {
        this.clearSearchButton.addEventListener('click', handler);
    }

    onRetry(handler) {
        this.retryButton.addEventListener('click', handler);
    }

    onSentinelIntersect(handler) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    handler();
                }
            });
        }, {
            root: null,
            rootMargin: '200px',
            threshold: 0
        });

        observer.observe(this.sentinel);
    }
}

//  CONTROLLER 

class PostsController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.searchTimer = null;

        this.model.on('postsChange', allPosts => {
            this.render();
        });

        this.model.on('loadingChange', isLoading => {
            this.view.setLoading(isLoading);
        });

        this.model.on('error', error => {
            this.view.showError(error.message);
        });

        this.model.on('endChange', ({ hasMore, isLoading, hasError }) => {
            const shouldShow = !hasMore && !isLoading && !hasError;
            this.view.updateEndMessage(shouldShow);
        });

        this.view.onSearchInput(() => {
            clearTimeout(this.searchTimer);
            this.searchTimer = setTimeout(() => this.applySearch(), 300);
        });

        this.view.onClearSearch(() => {
            this.view.clearSearch();
            clearTimeout(this.searchTimer);
            this.applySearch();
        });

        this.view.onRetry(() => this.loadPosts());

        this.view.onSentinelIntersect(() => this.loadPosts());
    }

    render() {
        const query = this.view.getSearchQuery();
        const filteredPosts = this.model.filterPosts(query);
        this.view.renderPosts(filteredPosts, this.model.allPosts.length);
    }

    applySearch() {
        this.render();
    }

    loadPosts() {
        this.view.hideError();
        this.view.hideEndMessage();
        this.model.loadPosts();
    }

    start() {
        this.loadPosts();
    }
}

const model = new PostsModel(API_URL);
const view = new PostsView();
const controller = new PostsController(model, view);

controller.start();