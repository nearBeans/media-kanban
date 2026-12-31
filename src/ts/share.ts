type CardStatus = "yet" | "now" | "done" | "stop";

interface SharedCard {
    id: string;
    title: string;
    status: CardStatus;
    position: number;
    tags: string[];
}

interface ApiResponseBody {
    cards?: unknown;
    error?: unknown;
}

const cardStatusOrder: CardStatus[] = ["yet", "now", "done", "stop"];
const readOnlyTokenPattern = /^[0-9a-f]{32}$/i;

class ApiError extends Error {
    readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

function requiredElement<T extends Element>(selector: string): T {
    const element = document.querySelector(selector);
    if (!element) {
        throw new Error(`The shared board is missing ${selector}.`);
    }
    return element as T;
}

const shareStatus = requiredElement<HTMLElement>("#share-status");
const shareMessage = requiredElement<HTMLElement>("#share-message");
const embedBar = requiredElement<HTMLElement>("#embed-bar");
const pageBoard = requiredElement<HTMLElement>(".kanban-board");
const columnNav = requiredElement<HTMLElement>("#column-nav");
const columnNavButtons = Array.from(columnNav.querySelectorAll<HTMLButtonElement>("button[data-status]"));

const compactLayout = window.matchMedia("(max-width: 640px)");
let activeColumn: CardStatus = "yet";
let loaded = false;
let fatal = false;
let inFlight = false;
let refreshTimer: number | undefined;
let lastPayload = "";

function isCardStatus(value: unknown): value is CardStatus {
    return typeof value === "string" && cardStatusOrder.includes(value as CardStatus);
}

function tagTone(tag: string): string {
    switch (tag) {
        case "マンガ":
            return "manga";
        case "アニメ":
            return "anime";
        case "ラノベ":
            return "novel";
        case "ゲーム":
            return "game";
        default:
            return "default";
    }
}

function tokenFromLocation(): string | null {
    const rawSegment = /^\/embed\/([^/]+)$/i.exec(location.pathname)?.[1];
    if (!rawSegment) {
        return null;
    }

    let decoded = rawSegment;
    try {
        decoded = decodeURIComponent(rawSegment);
    } catch {
        return null;
    }

    const normalized = decoded.toLowerCase();
    return readOnlyTokenPattern.test(normalized) ? normalized : null;
}

function normalizeCards(payload: unknown): SharedCard[] {
    if (!Array.isArray(payload)) {
        return [];
    }

    const cards: SharedCard[] = [];
    for (const row of payload) {
        if (typeof row !== "object" || row === null) {
            continue;
        }

        const source = row as Record<string, unknown>;
        const title = typeof source.title === "string" ? source.title.trim() : "";
        const position = typeof source.position === "number" && Number.isFinite(source.position)
            ? Math.max(0, Math.trunc(source.position))
            : -1;
        const id = typeof source.id === "string" ? source.id : "";
        const status = source.status;
        if (!id || !title || title.length > 100 || position < 0 || !isCardStatus(status)) {
            continue;
        }

        const tags = Array.isArray(source.tags)
            ? source.tags
                .filter((tag): tag is string => typeof tag === "string")
                .map((tag) => tag.trim())
                .filter(Boolean)
                .slice(0, 12)
                .sort((left, right) => left.localeCompare(right, "ja"))
            : [];

        cards.push({ id, title, status, position, tags });
    }

    return cards.sort((left, right) => {
        const byStatus = cardStatusOrder.indexOf(left.status) - cardStatusOrder.indexOf(right.status);
        if (byStatus !== 0) {
            return byStatus;
        }
        return left.position - right.position || left.id.localeCompare(right.id);
    });
}

async function fetchSharedCards(token: string): Promise<SharedCard[]> {
    const response = await fetch(`/api/share/${encodeURIComponent(token)}/cards`, {
        method: "GET",
        credentials: "omit",
        headers: { Accept: "application/json" },
    });

    let body: ApiResponseBody;
    try {
        body = await response.json() as ApiResponseBody;
    } catch (error) {
        throw new ApiError(response.status || 502, "表示できるデータを読み取れませんでした。時間をおいて、もう一度お試しください。");
    }

    if (!response.ok) {
        const message = typeof body.error === "string" && body.error.trim()
            ? body.error
            : "この共有リンクは見つかりませんでした。";
        throw new ApiError(response.status, message);
    }

    return normalizeCards(body.cards);
}

function isSupportedColumn(value: unknown): value is CardStatus {
    return isCardStatus(value);
}

function updateColumnIndicator(): void {
    columnNavButtons.forEach((button) => {
        const status = button.dataset.status;
        if (!isSupportedColumn(status)) {
            return;
        }
        const isActive = status === activeColumn;
        button.classList.toggle("is-active", isActive);
        if (isActive) {
            button.setAttribute("aria-current", "true");
        } else {
            button.removeAttribute("aria-current");
        }
    });
}

function animateColumnEntry(section: HTMLElement, direction: "left" | "right"): void {
    section.removeAttribute("data-column-enter");
    void section.offsetWidth;
    section.setAttribute("data-column-enter", direction);
    window.setTimeout(() => {
        section.removeAttribute("data-column-enter");
    }, 340);
}

function setActiveColumn(status: CardStatus, direction: "none" | "left" | "right" = "none"): void {
    const previousStatus = activeColumn;
    activeColumn = status;
    pageBoard.dataset.activeColumn = status;
    updateColumnIndicator();

    if (previousStatus !== status && compactLayout.matches && direction !== "none") {
        const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
        if (section) {
            animateColumnEntry(section, direction);
        }
    }
}

function columnNavigationVisible(): boolean {
    return compactLayout.matches && document.body.classList.contains("is-authenticated") && !pageBoard.hidden;
}

function updateColumnNavigationVisibility(): void {
    columnNav.hidden = !columnNavigationVisible();
    if (!columnNavigationVisible()) {
        updateColumnIndicator();
    }
}

function columnDeltaToDirection(delta: number): "left" | "right" {
    return delta > 0 ? "right" : "left";
}

function setActiveColumnIndex(index: number): void {
    const status = cardStatusOrder[index];
    if (!status) {
        return;
    }

    const currentIndex = cardStatusOrder.indexOf(activeColumn);
    setActiveColumn(
        status,
        compactLayout.matches && index !== currentIndex ? columnDeltaToDirection(index - currentIndex) : "none",
    );
}

function moveAdjacentColumn(delta: number): void {
    const currentIndex = cardStatusOrder.indexOf(activeColumn);
    if (currentIndex < 0) {
        setActiveColumnIndex(0);
        return;
    }
    setActiveColumnIndex(Math.max(0, Math.min(cardStatusOrder.length - 1, currentIndex + delta)));
}

function createReadonlyCard(card: SharedCard): HTMLElement {
    const element = document.createElement("article");
    element.className = "card";

    const title = document.createElement("h2");
    title.className = "title";
    title.textContent = card.title;
    element.append(title);

    for (const tag of card.tags) {
        const badge = document.createElement("span");
        badge.className = `tag ${tagTone(tag)}`;
        badge.textContent = tag;
        element.append(badge);
    }

    return element;
}

function renderSharedCards(cards: SharedCard[]): void {
    const scrollPositions = new Map<string, number>();
    for (const section of pageBoard.querySelectorAll<HTMLElement>("section[data-status]")) {
        const status = section.dataset.status;
        if (isSupportedColumn(status)) {
            scrollPositions.set(status, section.scrollTop);
        }
    }

    for (const status of cardStatusOrder) {
        const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
        if (!section) {
            continue;
        }
        section.hidden = false;
        section.querySelectorAll(".card").forEach((card) => card.remove());

        for (const card of cards.filter((item) => item.status === status).sort((left, right) => left.position - right.position)) {
            section.append(createReadonlyCard(card));
        }
    }

    window.requestAnimationFrame(() => {
        for (const status of cardStatusOrder) {
            const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
            const position = scrollPositions.get(status);
            if (section && typeof position === "number") {
                section.scrollTop = position;
            }
        }
    });
}

function revealBoard(): void {
    document.body.classList.add("is-authenticated");
    shareStatus.hidden = true;
    shareMessage.textContent = "";
    embedBar.hidden = false;
    pageBoard.hidden = false;
    setActiveColumn(activeColumn);
    updateColumnNavigationVisibility();
}

function enterFatal(message: string): void {
    fatal = true;
    loaded = false;
    if (refreshTimer !== undefined) {
        window.clearInterval(refreshTimer);
        refreshTimer = undefined;
    }

    document.body.classList.remove("is-authenticated");
    shareStatus.hidden = false;
    shareMessage.textContent = message;
    embedBar.hidden = true;
    pageBoard.hidden = true;
    columnNav.hidden = true;
    pageBoard.removeAttribute("data-active-column");
}

function clearRefreshLoop(): void {
    if (refreshTimer === undefined) {
        return;
    }
    window.clearInterval(refreshTimer);
    refreshTimer = undefined;
}

async function loadSharedBoard(): Promise<void> {
    const token = tokenFromLocation();
    if (!token) {
        enterFatal("このページは共有リンクとして使えません。URLをもう一度確認してください。");
        return;
    }

    if (fatal || inFlight) {
        return;
    }

    inFlight = true;
    try {
        const cards = await fetchSharedCards(token);
        const payload = JSON.stringify(cards);
        if (payload !== lastPayload) {
            lastPayload = payload;
            renderSharedCards(cards);
        }

        if (!loaded) {
            loaded = true;
            revealBoard();
        }
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            enterFatal(typeof error.message === "string" && error.message
                ? `${error.message} このページは自動的に更新されなくなりました。`
                : "この共有リンクは現在利用できません。作り直されたか、削除された可能性があります。");
            return;
        }

        if (!loaded) {
            shareStatus.hidden = false;
            shareMessage.textContent = "読み込みに失敗しました。しばらくすると、自動的に再試行します。";
        }
    } finally {
        inFlight = false;
        if (!fatal) {
            startRefreshLoop();
        }
    }
}

function startRefreshLoop(): void {
    if (refreshTimer !== undefined || fatal) {
        return;
    }
    refreshTimer = window.setInterval(() => {
        if (!document.hidden) {
            void loadSharedBoard();
        }
    }, 60_000);
}

document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !fatal) {
        void loadSharedBoard();
    }
});

window.addEventListener("resize", () => {
    updateColumnNavigationVisibility();
});
compactLayout.addEventListener("change", () => {
    updateColumnNavigationVisibility();
});

columnNav.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const button = target.closest<HTMLButtonElement>("button[data-status]");
    const status = button?.dataset.status;
    if (!isSupportedColumn(status)) {
        return;
    }
    setActiveColumn(status, "none");
});

document.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.defaultPrevented || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
        return;
    }
    if (!columnNavigationVisible()) {
        return;
    }

    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, select, textarea, button, a, [contenteditable="true"]')) {
        return;
    }

    event.preventDefault();
    moveAdjacentColumn(event.key === "ArrowRight" ? 1 : -1);
});

let activeTouchGesture: {
    pointerId: number;
    startX: number;
    startY: number;
    axis: "none" | "x" | "y";
    consumed: boolean;
} | null = null;

function resetTouchGesture(): void {
    activeTouchGesture = null;
}

pageBoard.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.pointerType !== "touch" || event.isPrimary === false || !columnNavigationVisible()) {
        return;
    }

    const target = event.target;
    if (target instanceof Element && target.closest("input, select, textarea, button, a, form")) {
        return;
    }

    activeTouchGesture = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        axis: "none",
        consumed: false,
    };
}, { passive: true });

pageBoard.addEventListener("pointermove", (event: PointerEvent) => {
    const gesture = activeTouchGesture;
    if (!gesture || event.pointerId !== gesture.pointerId) {
        return;
    }

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    if (gesture.axis === "none") {
        if (Math.abs(deltaX) > 12 && Math.abs(deltaX) >= Math.abs(deltaY)) {
            gesture.axis = "x";
        } else if (Math.abs(deltaY) > 12) {
            gesture.axis = "y";
        }
        return;
    }

    if (gesture.axis === "x" && !gesture.consumed && Math.abs(deltaX) >= 46) {
        moveAdjacentColumn(deltaX < 0 ? 1 : -1);
        gesture.consumed = true;
    }
}, { passive: true });

pageBoard.addEventListener("pointercancel", (event: PointerEvent) => {
    if (activeTouchGesture?.pointerId === event.pointerId) {
        resetTouchGesture();
    }
}, { passive: true });

pageBoard.addEventListener("pointerup", (event: PointerEvent) => {
    if (activeTouchGesture?.pointerId === event.pointerId) {
        resetTouchGesture();
    }
}, { passive: true });

updateColumnNavigationVisibility();
void loadSharedBoard();
