import { authClient } from "./auth-client";

function requiredElement<T extends Element>(selector: string): T {
    const element = document.querySelector(selector);
    if (!element) {
        throw new Error(`The application is missing ${selector}.`);
    }
    return element as T;
}

function requiredClosest<T extends Element>(element: Element, selector: string): T {
    const result = element.closest(selector);
    if (!result) {
        throw new Error(`The application is missing ${selector} inside a parent element.`);
    }
    return result as T;
}

const board = requiredElement<HTMLElement>(".kanban-board");
const authPanel = document.querySelector<HTMLElement>("#auth-panel");
const authMessage = document.querySelector<HTMLElement>("#auth-message");
const recoveryRequestPanel = document.querySelector<HTMLElement>("#recovery-request-panel");
const recoveryRequestMessage = document.querySelector<HTMLElement>("#recovery-request-message");
const signupPanel = document.querySelector<HTMLElement>("#signup-panel");
const signupMessage = document.querySelector<HTMLElement>("#signup-message");
const signupLink = document.querySelector<HTMLAnchorElement>("#signup-link");
const registrationForm = document.querySelector<HTMLFormElement>("#initial-registration");
const recoveryCodePanel = document.querySelector<HTMLElement>("#recovery-code-panel");
const recoveryCodeMessage = document.querySelector<HTMLElement>("#recovery-code-message");
const recoveryForm = document.querySelector<HTMLFormElement>("#recovery-form");
const requestRecoveryCodeForm = document.querySelector<HTMLFormElement>("#request-recovery-code-form");
const loginButton = document.querySelector<HTMLButtonElement>("#passkey-login");
const accountBar = document.querySelector<HTMLElement>("#account-bar");
const accountAvatar = requiredElement<HTMLElement>("#account-avatar");
const accountIconImage = requiredElement<HTMLImageElement>("#account-icon-image");
const accountAvatarInitials = requiredElement<HTMLElement>("#account-avatar-initials");
const accountMenuButton = requiredElement<HTMLButtonElement>("#account-menu-button");
const accountMenuDialog = requiredElement<HTMLDialogElement>("#account-menu-dialog");

const signOutButton = document.querySelector<HTMLButtonElement>("#sign-out");
const viewKanbanButton = requiredElement<HTMLButtonElement>("#view-kanban");
const viewTableButton = requiredElement<HTMLButtonElement>("#view-table");
const exportCsvButton = document.querySelector<HTMLButtonElement>("#export-csv");
const openCsvImportButton = document.querySelector<HTMLButtonElement>("#open-import-csv");
const csvImportDialog = document.querySelector<HTMLDialogElement>("#csv-import-dialog");
const csvFileInput = document.querySelector<HTMLInputElement>("#csv-file");
const csvColumnMapping = document.querySelector<HTMLElement>("#csv-column-mapping");
const csvImportMessage = document.querySelector<HTMLElement>("#csv-import-message");
const csvPreview = document.querySelector<HTMLElement>("#csv-preview");
const submitCsvImportButton = document.querySelector<HTMLButtonElement>("#submit-csv-import");
const closeCsvImportButton = document.querySelector<HTMLButtonElement>("#close-csv-import");
const signOutDialog = document.querySelector<HTMLDialogElement>("#sign-out-dialog");
const cancelSignOutButton = document.querySelector<HTMLButtonElement>("#cancel-sign-out");
const confirmSignOutButton = document.querySelector<HTMLButtonElement>("#confirm-sign-out");
const deleteAccountButton = document.querySelector<HTMLButtonElement>("#delete-account");
const deleteAccountDialog = document.querySelector<HTMLDialogElement>("#delete-account-dialog");
const deleteAccountAcknowledge = document.querySelector<HTMLInputElement>("#delete-account-acknowledge");
const deleteAccountMessage = document.querySelector<HTMLElement>("#delete-account-message");
const cancelDeleteAccountButton = document.querySelector<HTMLButtonElement>("#cancel-delete-account");
const confirmDeleteAccountButton = document.querySelector<HTMLButtonElement>("#confirm-delete-account");
const tableView = document.querySelector<HTMLElement>("#table-view");
const tableStatusFilter = document.querySelector<HTMLSelectElement>("#table-status-filter");
const tableSearch = document.querySelector<HTMLInputElement>("#table-search");
const tableTagFilters = document.querySelector<HTMLElement>("#table-tag-filters");
const clearTableFiltersButton = requiredElement<HTMLButtonElement>("#clear-table-filters");
const tableResultCount = document.querySelector<HTMLOutputElement>("#table-result-count");
const tableRows = document.querySelector<HTMLTableSectionElement>("#table-rows");
const tableFilterToggle = requiredElement<HTMLButtonElement>("#toggle-table-filters");
const tableFilterPanel = requiredElement<HTMLElement>("#table-filter-panel");
const tableFilterContainer = requiredClosest<HTMLElement>(tableFilterPanel, ".table-filters");
const tableFilterSummary = requiredElement<HTMLElement>("#table-filter-summary");

const cardEditorDialog = document.querySelector<HTMLDialogElement>("#card-editor-dialog");
const cardEditorForm = document.querySelector<HTMLFormElement>("#card-editor-form");
const cardEditorFields = document.querySelector<HTMLElement>("#card-editor-fields");
const cardEditorActions = document.querySelector<HTMLElement>("#card-editor-actions");
const cardEditorTitle = document.querySelector<HTMLInputElement>("#card-editor-title");
const cardEditorStatus = document.querySelector<HTMLSelectElement>("#card-editor-status");
const cardEditorTags = document.querySelector<HTMLElement>("#card-editor-tags");
const cardEditorMessage = document.querySelector<HTMLElement>("#card-editor-message");
const deleteCardButton = document.querySelector<HTMLButtonElement>("#delete-card");
const cardDeleteConfirmation = document.querySelector<HTMLElement>("#card-delete-confirmation");
const cardDeleteTitle = document.querySelector<HTMLElement>("#card-delete-title");
const confirmDeleteCardButton = document.querySelector<HTMLButtonElement>("#confirm-delete-card");
const cancelDeleteCardButton = document.querySelector<HTMLButtonElement>("#cancel-delete-card");
const closeCardEditorButton = document.querySelector<HTMLButtonElement>("#close-card-editor");
const manageRecoveryEmailButton = document.querySelector<HTMLButtonElement>("#manage-recovery-email");
const recoveryDialog = document.querySelector<HTMLDialogElement>("#recovery-dialog");
const recoveryDialogBody = requiredElement<HTMLElement>("#recovery-dialog-body");
const recoveryEmailConfirmedDialog = document.querySelector<HTMLDialogElement>("#recovery-email-confirmed-dialog");
const recoveryEmailConfirmedMessage = document.querySelector<HTMLElement>("#recovery-email-confirmed-message");
const closeRecoveryEmailConfirmedButton = document.querySelector<HTMLButtonElement>("#close-recovery-email-confirmed");
const accountIconDialog = requiredElement<HTMLDialogElement>("#account-icon-dialog");
const accountIconFileInput = requiredElement<HTMLInputElement>("#account-icon-file");
const accountIconMessage = requiredElement<HTMLElement>("#account-icon-message");
const accountIconPreview = requiredElement<HTMLElement>("#account-icon-preview");
const saveAccountIconButton = requiredElement<HTMLButtonElement>("#save-account-icon");
const removeAccountIconButton = requiredElement<HTMLButtonElement>("#remove-account-icon");
const closeAccountIconDialogButton = requiredElement<HTMLButtonElement>("#close-account-icon-dialog");
const manageAccountIconButton = requiredElement<HTMLButtonElement>("#manage-account-icon");
const manageShareLinkButton = requiredElement<HTMLButtonElement>("#manage-share-link");
const shareLinkDialog = requiredElement<HTMLDialogElement>("#share-link-dialog");
const shareLinkMessage = requiredElement<HTMLElement>("#share-link-message");
const shareLinkRow = requiredElement<HTMLElement>("#share-link-row");
const shareLinkUrl = requiredElement<HTMLElement>("#share-link-url");
const copyShareLinkUrlButton = requiredElement<HTMLButtonElement>("#copy-share-link-url");
const copyShareIframeCodeButton = requiredElement<HTMLButtonElement>("#copy-share-iframe-code");
const createShareLinkButton = requiredElement<HTMLButtonElement>("#create-share-link");
const deleteShareLinkButton = requiredElement<HTMLButtonElement>("#delete-share-link");
const closeShareLinkDialogButton = requiredElement<HTMLButtonElement>("#close-share-link-dialog");
const appToast = document.querySelector<HTMLElement>("#app-toast");
const columnNav = requiredElement<HTMLElement>("#column-nav");
let draggedCard: HTMLElement | null = null;
let dropSection: HTMLElement | null = null;
let dropBefore: HTMLElement | null = null;
let dropIndicator: HTMLElement | null = null;
type CardMediaType = "マンガ" | "アニメ" | "ラノベ" | "ゲーム";
const tagOptions: CardMediaType[] = ["マンガ", "アニメ", "ラノベ", "ゲーム"];
let nextTagInputId = 0;
type CardStatus = "yet" | "now" | "done" | "stop";
const cardStatusOrder: CardStatus[] = ["yet", "now", "done", "stop"];
const cardStatusLabels: Record<CardStatus, string> = {
    yet: "未視聴・未読",
    now: "視聴中・読書中",
    done: "完結・読了",
    stop: "断念",
};

function isCardStatus(value: string): value is CardStatus {
    return cardStatusOrder.includes(value as CardStatus);
}

function isCardMediaType(value: string): value is CardMediaType {
    return tagOptions.some((tag) => tag === value);
}

function getTagTone(tag: string): string {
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

interface CardData {
    id: string;
    title: string;
    status: CardStatus;
    position: number;
    tags: string[];
}
interface AccountIconData {
    type: string;
    data: string;
}
interface CardsResponse {
    user: { id: string; name: string; icon?: AccountIconData | null };
    cards: CardData[];
}
interface ShareLinkResponse {
    token?: string | null;
}
interface CsvColumnMatch {
    column: number | null;
    confidence: number;
}
interface CsvColumnAnalysis {
    title: CsvColumnMatch;
    status: CsvColumnMatch;
    tags: CsvColumnMatch;
}
interface CsvImportRow {
    source: string[];
    title: string;
    status: CardStatus;
    tags: CardMediaType[];
    include: boolean;
}
type BoardView = "kanban" | "table";
let currentCards: CardData[] = [];
let editingCardId: string | null = null;
let csvHeaders: string[] = [];
let csvRecords: string[][] = [];
let csvImportRows: CsvImportRow[] = [];
let isAnalyzingCsv = false;
let isImportingCsv = false;
let csvLoadGeneration = 0;
let appMessageTimer: number | undefined;
let appMessageHideTimer: number | undefined;
let currentUserName = "";
let currentAccountId = "";
let activeAccountIconDataUrl = "";
let pendingAccountIcon: { type: string; blob: Blob } | null = null;
let pendingAccountIconObjectUrl = "";
let accountMenuOpen = false;
let suppressAccountMenuActionClick = false;
let ignoreAccountMenuToggleUntil = 0;
let columnNavActiveStatus: CardStatus = "yet";
let tableFilterOpen = false;
let accountIconProcessing = false;
let accountIconRequestInFlight = false;
let ignoreBoardClickUntil = 0;

let currentShareToken: string | null = null;
let shareLinkRequestInFlight = false;

if (!board || !authPanel || !authMessage || !recoveryRequestPanel || !recoveryRequestMessage ||
    !signupPanel || !signupMessage || !signupLink || !registrationForm || !recoveryCodePanel ||
    !recoveryCodeMessage || !recoveryForm || !requestRecoveryCodeForm || !loginButton ||
    !accountBar || !accountAvatar || !accountIconImage || !accountAvatarInitials || !accountMenuButton ||
    !accountMenuDialog || !signOutButton || !manageRecoveryEmailButton || !recoveryDialog ||
    !viewKanbanButton || !viewTableButton || !tableView || !tableStatusFilter || !tableSearch ||
    !tableTagFilters || !clearTableFiltersButton || !tableResultCount || !tableRows ||
    !tableFilterToggle || !tableFilterPanel || !tableFilterContainer || !tableFilterSummary ||
    !cardEditorDialog || !cardEditorForm || !cardEditorFields || !cardEditorActions ||
    !cardEditorTitle || !cardEditorStatus || !cardEditorTags || !cardEditorMessage ||
    !deleteCardButton || !cardDeleteConfirmation || !cardDeleteTitle ||
    !confirmDeleteCardButton || !cancelDeleteCardButton || !closeCardEditorButton ||
    !appToast || !columnNav || !recoveryEmailConfirmedDialog ||
    !recoveryEmailConfirmedMessage || !closeRecoveryEmailConfirmedButton ||
    !accountIconDialog || !accountIconFileInput || !accountIconMessage || !accountIconPreview ||
    !saveAccountIconButton || !removeAccountIconButton || !manageAccountIconButton || !closeAccountIconDialogButton ||
    !exportCsvButton || !openCsvImportButton || !csvImportDialog || !csvFileInput ||
    !csvColumnMapping || !csvImportMessage || !csvPreview ||
    !submitCsvImportButton || !closeCsvImportButton ||
    !signOutDialog || !cancelSignOutButton || !confirmSignOutButton ||
    !deleteAccountButton || !deleteAccountDialog || !deleteAccountAcknowledge ||
    !deleteAccountMessage || !cancelDeleteAccountButton || !confirmDeleteAccountButton) {
    throw new Error("The application is missing required page elements.");
}

const compactLayout = window.matchMedia("(max-width: 640px)");
const columnNavButtons = Array.from(columnNav.querySelectorAll<HTMLButtonElement>("button[data-status]"));
if (columnNavButtons.length !== cardStatusOrder.length) {
    throw new Error("The kanban column navigation is incomplete.");
}

const pageBoard = board;
const loginPanel = authPanel;
const liveAuthMessage = authMessage;
const recoveryEntryPanel = recoveryRequestPanel;
const recoveryEntryMessage = recoveryRequestMessage;
const newAccountPanel = signupPanel;
const newAccountMessage = signupMessage;
const setupForm = registrationForm;
const recoveryCodeScreen = recoveryCodePanel;
const recoveryCodeStatus = recoveryCodeMessage;
const accountRecoveryForm = recoveryForm;
const requestRecoveryCode = requestRecoveryCodeForm;
const passkeyLogin = loginButton;
const userBar = accountBar;
const logOutButton = signOutButton;
const cardTableView = tableView;
const cardTableStatusFilter = tableStatusFilter;
const cardTableSearch = tableSearch;
const cardTableTagFilters = tableTagFilters;
const resetCardTableFiltersButton = clearTableFiltersButton;
const cardTableResultCount = tableResultCount;
const cardTableRows = tableRows;
const cardEditor = cardEditorDialog;
const editCardForm = cardEditorForm;
const editCardFields = cardEditorFields;
const editCardActions = cardEditorActions;
const editCardTitle = cardEditorTitle;
const editCardStatus = cardEditorStatus;
const editCardTags = cardEditorTags;
const editCardMessage = cardEditorMessage;
const removeCardButton = deleteCardButton;
const deleteConfirmation = cardDeleteConfirmation;
const deleteConfirmationTitle = cardDeleteTitle;
const confirmDeleteButton = confirmDeleteCardButton;
const cancelDeleteButton = cancelDeleteCardButton;
const dismissCardEditorButton = closeCardEditorButton;
const openRecoveryDialogButton = manageRecoveryEmailButton;
const recoveryCodeModal = recoveryDialog;
const emailConfirmedDialog = recoveryEmailConfirmedDialog;
const emailConfirmedMessage = recoveryEmailConfirmedMessage;
const dismissEmailConfirmedButton = closeRecoveryEmailConfirmedButton;
const toastRegion = appToast;
const importDialog = csvImportDialog;
const importFileInput = csvFileInput;
const importColumnMapping = csvColumnMapping;
const importMessage = csvImportMessage;
const importPreview = csvPreview;
const submitImportButton = submitCsvImportButton;
const dismissImportButton = closeCsvImportButton;
const signOutModal = signOutDialog;
const cancelSignOut = cancelSignOutButton;
const confirmSignOut = confirmSignOutButton;
const deleteAccountAction = deleteAccountButton;
const deleteAccountModal = deleteAccountDialog;
const deleteAccountCheckbox = deleteAccountAcknowledge;
const deleteAccountStatus = deleteAccountMessage;
const cancelDeleteAccount = cancelDeleteAccountButton;
const confirmDeleteAccount = confirmDeleteAccountButton;
let requestedRecoveryEmail = "";
let pendingRecoveryEmailToken = new URL(location.href).searchParams.get("verify-recovery-email");
if (pendingRecoveryEmailToken) {
    history.replaceState(null, "", location.pathname);
}

function escapeCsvField(value: string): string {
    return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

class UserFacingError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserFacingError";
    }
}

class ApiError extends UserFacingError {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

function getUserMessage(error: unknown, fallback: string): string {
    if (error instanceof UserFacingError) {
        return error.message;
    }
    console.error(error);
    return fallback;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(url, {
            ...init,
            credentials: "same-origin",
            headers: {
                ...(init?.body ? { "Content-Type": "application/json" } : {}),
                ...init?.headers,
            },
        });
    } catch (error) {
        console.error("Network request failed.", error);
        throw new UserFacingError("通信できませんでした。通信状況を確認して、もう一度お試しください。");
    }
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const message =
            typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
                ? data.error
                : "";
        throw new ApiError(
            message ||
                (response.status >= 500
                    ? "処理を完了できませんでした。時間をおいてもう一度お試しください。"
                    : "操作を完了できませんでした。もう一度お試しください。"),
            response.status,
        );
    }
    return data as T;
}

function parseCsv(text: string): string[][] {
    const input = text.replace(/^\uFEFF/, "");
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let quoted = false;
    let afterQuote = false;
    for (let index = 0; index < input.length; index += 1) {
        const character = input[index] ?? "";
        if (quoted) {
            if (character === '"') {
                if (input[index + 1] === '"') {
                    field += '"';
                    index += 1;
                } else {
                    quoted = false;
                    afterQuote = true;
                }
            } else {
                field += character;
            }
            continue;
        }
        if (afterQuote) {
            if (character === ",") {
                row.push(field);
                field = "";
                afterQuote = false;
            } else if (character === "\n" || character === "\r") {
                row.push(field);
                if (row.some((value) => value.length > 0)) {
                    rows.push(row);
                }
                row = [];
                field = "";
                afterQuote = false;
                if (character === "\r" && input[index + 1] === "\n") {
                    index += 1;
                }
            } else {
                throw new UserFacingError("CSVの閉じ引用符の後に予期しない文字があります。");
            }
            continue;
        }
        if (character === '"' && field.length === 0) {
            quoted = true;
        } else if (character === ",") {
            row.push(field);
            field = "";
        } else if (character === "\n" || character === "\r") {
            row.push(field);
            if (row.some((value) => value.length > 0)) {
                rows.push(row);
            }
            row = [];
            field = "";
            if (character === "\r" && input[index + 1] === "\n") {
                index += 1;
            }
        } else if (character === '"') {
            throw new UserFacingError("CSVの引用符の位置が正しくありません。");
        } else {
            field += character;
        }
    }
    if (quoted) {
        throw new UserFacingError("CSVの引用符が閉じられていません。");
    }
    row.push(field);
    if (row.some((value) => value.length > 0)) {
        rows.push(row);
    }
    if (rows.length < 2) {
        throw new UserFacingError("ヘッダーと1件以上のデータ行があるCSVを選択してください。");
    }
    const width = rows[0]?.length ?? 0;
    if (width === 0 || rows.some((values) => values.length !== width)) {
        throw new UserFacingError("CSVの各行で列数が一致していません。");
    }
    if (width > 100) {
        throw new UserFacingError("CSVの列数は100列以下にしてください。");
    }
    if (rows.length - 1 > 100) {
        throw new UserFacingError("一度にインポートできるのは100行までです。");
    }
    return rows;
}

function selectedCsvColumn(role: "title" | "status" | "tags"): number | null {
    const select = importColumnMapping.querySelector<HTMLSelectElement>(`select[data-csv-role="${role}"]`);
    if (!select || select.value === "") {
        return null;
    }
    const index = Number(select.value);
    return Number.isInteger(index) && index >= 0 && index < csvHeaders.length ? index : null;
}

function defaultColumnIndex(aliases: string[]): number | null {
    const normalized = csvHeaders.map((header) => header.trim().toLocaleLowerCase());
    const index = normalized.findIndex((header) => aliases.includes(header));
    return index < 0 ? null : index;
}

function buildCsvColumnMapping(): void {
    importColumnMapping.replaceChildren();
    const roles: { key: "title" | "status" | "tags"; label: string; aliases: string[] }[] = [
        {
            key: "title",
            label: "タイトル（必須）",
            aliases: ["title", "name", "作品名", "タイトル", "作品", "書名", "ゲーム名"],
        },
        {
            key: "status",
            label: "状態",
            aliases: ["status", "state", "状態", "ステータス", "進捗", "進行状況", "progress"],
        },
        {
            key: "tags",
            label: "タグ",
            aliases: ["tags", "tag", "タグ", "ジャンル", "種別", "メディア", "type", "media", "category"],
        },
    ];
    for (const role of roles) {
        const label = document.createElement("label");
        label.textContent = role.label;
        const select = document.createElement("select");
        select.dataset.csvRole = role.key;
        const noColumn = document.createElement("option");
        noColumn.value = "";
        noColumn.textContent = role.key === "title" ? "列を選択してください" : "列を使わない";
        select.append(noColumn);
        csvHeaders.forEach((header, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = header.trim() || `列${index + 1}`;
            select.append(option);
        });
        const suggestedIndex = defaultColumnIndex(role.aliases);
        if (suggestedIndex !== null) {
            select.value = String(suggestedIndex);
        }
        label.append(select);
        importColumnMapping.append(label);
    }
    importColumnMapping.hidden = false;
}

function parseImportedStatus(value: string): CardStatus {
    const trimmed = value.trim();
    const normalized = trimmed.toLocaleLowerCase().replace(/\s+/g, "");
    if (isCardStatus(normalized)) {
        return normalized;
    }
    const matching = Object.entries(cardStatusLabels).find(([, label]) => label === trimmed);
    if (matching && isCardStatus(matching[0])) {
        return matching[0];
    }
    if (/(断念|諦め|中止|中断|dropped?|abandon|quit|\bstop\b)/i.test(normalized)) {
        return "stop";
    }
    if (/(完結|読了|視聴完了|視聴済|読んだ|読み終|観た|観終|完了|finished|completed?|watched|played|\bread\b|\bdone\b)/i.test(normalized)) {
        return "done";
    }
    if (/(視聴中|読書中|読み中|プレイ中|進行中|現在|watching|reading|playing|inprogress|\bnow\b)/i.test(normalized)) {
        return "now";
    }
    return "yet";
}

function normalizeImportedTag(value: string): CardMediaType | null {
    const trimmed = value.trim();
    if (isCardMediaType(trimmed)) {
        return trimmed;
    }
    const normalized = trimmed.toLocaleLowerCase().replace(/\s+/g, "");
    if (["漫画", "コミック", "コミックス", "manga", "comic", "comics"].includes(normalized)) {
        return "マンガ";
    }
    if (["アニメ", "アニメーション", "anime", "animation"].includes(normalized)) {
        return "アニメ";
    }
    if (["ラノベ", "ライトノベル", "小説", "lightnovel", "novel"].includes(normalized)) {
        return "ラノベ";
    }
    if (["ゲーム", "game", "games", "videogame"].includes(normalized)) {
        return "ゲーム";
    }
    return null;
}

function parseImportedTags(value: string): CardMediaType[] {
    const tags: CardMediaType[] = [];
    for (const part of value.split(/[;,、|]/)) {
        const tag = normalizeImportedTag(part);
        if (tag && !tags.includes(tag)) {
            tags.push(tag);
        }
    }
    return tags;
}

function mapCsvRecords(): void {
    const titleColumn = selectedCsvColumn("title");
    if (titleColumn === null) {
        csvImportRows = [];
        renderCsvPreview();
        submitImportButton.disabled = true;
        importMessage.textContent = "タイトル列を選択してください。";
        return;
    }
    const statusColumn = selectedCsvColumn("status");
    const tagsColumn = selectedCsvColumn("tags");
    csvImportRows = csvRecords.map((source) => ({
        source,
        title: (source[titleColumn] ?? "").trim(),
        status: statusColumn === null ? "yet" : parseImportedStatus(source[statusColumn] ?? ""),
        tags: tagsColumn === null ? [] : parseImportedTags(source[tagsColumn] ?? ""),
        include: true,
    })).filter((row) => row.title.length > 0);
    renderCsvPreview();
    const hasRows = csvImportRows.length > 0;
    submitImportButton.disabled = !hasRows || isImportingCsv;
    importMessage.textContent = hasRows
        ? `${csvImportRows.length}件をプレビュー中です。列と各行の状態・タグを確認してからインポートしてください。`
        : "タイトルが空のデータ行はありません。";
}

function renderCsvPreview(): void {
    importPreview.replaceChildren();
    if (csvImportRows.length === 0) {
        return;
    }
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const heading = document.createElement("tr");
    for (const label of ["取込", "タイトル", "状態", "タグ", "元データ（全列）"]) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        heading.append(cell);
    }
    thead.append(heading);
    const tbody = document.createElement("tbody");
    const seenTitles = new Set(currentCards.map((card) => card.title));
    csvImportRows.forEach((row, index) => {
        const tr = document.createElement("tr");
        const duplicate = !row.title || seenTitles.has(row.title);
        if (row.title) {
            seenTitles.add(row.title);
        }
        const includeCell = document.createElement("td");
        const includeLabel = document.createElement("label");
        includeLabel.className = "csv-include";
        const include = document.createElement("input");
        include.type = "checkbox";
        include.checked = row.include;
        include.disabled = duplicate || !row.title;
        include.dataset.csvIndex = String(index);
        includeLabel.append(include, document.createTextNode(duplicate ? "重複" : "取込"));
        includeCell.append(includeLabel);
        if (duplicate) {
            includeCell.classList.add("csv-duplicate");
            includeCell.title = "既存カードまたはCSV内でタイトルが完全一致しています。";
        }

        const titleCell = document.createElement("td");
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.maxLength = 100;
        titleInput.value = row.title;
        titleInput.dataset.csvIndex = String(index);
        titleInput.dataset.csvField = "title";
        titleCell.append(titleInput);

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");
        statusSelect.dataset.csvIndex = String(index);
        statusSelect.dataset.csvField = "status";
        for (const status of cardStatusOrder) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = cardStatusLabels[status];
            statusSelect.append(option);
        }
        statusSelect.value = row.status;
        statusCell.append(statusSelect);

        const tagsCell = document.createElement("td");
        tagsCell.className = "csv-tags";
        for (const tag of tagOptions) {
            const label = document.createElement("label");
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = row.tags.includes(tag);
            checkbox.dataset.csvIndex = String(index);
            checkbox.dataset.csvTag = tag;
            label.append(checkbox, document.createTextNode(tag));
            tagsCell.append(label);
        }

        const sourceCell = document.createElement("td");
        sourceCell.className = "csv-source-data";
        sourceCell.textContent = row.source
            .map((value, column) => `${csvHeaders[column]?.trim() || `列${column + 1}`}: ${value}`)
            .filter((entry) => !entry.endsWith(": "))
            .join("\n");
        sourceCell.title = sourceCell.textContent;

        tr.append(includeCell, titleCell, statusCell, tagsCell, sourceCell);
        tbody.append(tr);
    });
    table.append(thead, tbody);
    importPreview.append(table);
}

function updateCsvRowFromEvent(target: Element): void {
    const indexValue = target.getAttribute("data-csv-index");
    const index = indexValue === null ? -1 : Number(indexValue);
    const row = csvImportRows[index];
    if (!row) {
        return;
    }
    if (target instanceof HTMLInputElement && target.dataset.csvField === "title") {
        row.title = target.value.trim();
    } else if (target instanceof HTMLSelectElement && target.dataset.csvField === "status" &&
        isCardStatus(target.value)) {
        row.status = target.value;
    } else if (target instanceof HTMLInputElement && target.dataset.csvTag) {
        const tag = target.dataset.csvTag;
        if (target.checked && isCardMediaType(tag) && !row.tags.includes(tag)) {
            row.tags.push(tag);
        } else if (!target.checked) {
            row.tags = row.tags.filter((item) => item !== tag);
        }
    } else if (target instanceof HTMLInputElement && target.type === "checkbox") {
        row.include = target.checked;
    }
    renderCsvPreview();
}

function parseCsvColumnMatch(value: unknown): CsvColumnMatch | null {
    if (typeof value !== "object" || value === null ||
        !("column" in value) || !("confidence" in value)) {
        return null;
    }
    const columnValue = value.column;
    if (columnValue !== null && (typeof columnValue !== "number" || !Number.isInteger(columnValue) ||
        columnValue < 0 || columnValue >= csvHeaders.length)) {
        return null;
    }
    if (typeof value.confidence !== "number" || !Number.isFinite(value.confidence)) {
        return null;
    }
    return {
        column: columnValue,
        confidence: Math.min(1, Math.max(0, value.confidence)),
    };
}

function setCsvColumnMapping(role: "title" | "status" | "tags", column: number | null): void {
    const select = importColumnMapping.querySelector<HTMLSelectElement>(`select[data-csv-role="${role}"]`);
    if (select) {
        select.value = column === null ? "" : String(column);
    }
}

function describeCsvColumnMatch(label: string, match: CsvColumnMatch): string {
    if (match.column === null) {
        return `${label}: 判定なし`;
    }
    const header = csvHeaders[match.column]?.trim() || `列${match.column + 1}`;
    return `${label}: 「${header}」(${Math.round(match.confidence * 100)}%)`;
}

function applyCsvColumnAnalysis(analysis: CsvColumnAnalysis): void {
    setCsvColumnMapping("title", analysis.title.column);
    setCsvColumnMapping("status", analysis.status.column);
    setCsvColumnMapping("tags", analysis.tags.column);
    mapCsvRecords();
    const summary = [
        describeCsvColumnMatch("タイトル", analysis.title),
        describeCsvColumnMatch("状態", analysis.status),
        describeCsvColumnMatch("タグ", analysis.tags),
    ].join(" / ");
    if (analysis.title.column === null) {
        importMessage.textContent = `列を自動判定しました（${summary}）。タイトル列を手動で選択してください。`;
    } else if (csvImportRows.length === 0) {
        importMessage.textContent = `列を自動判定しました（${summary}）。タイトルが空のデータ行はありません。`;
    } else {
        importMessage.textContent = `列を自動判定しました（${summary}）。${csvImportRows.length}件をプレビュー中です。内容を確認してください。`;
    }
}

async function analyzeCsvColumns(): Promise<void> {
    if (isAnalyzingCsv || csvHeaders.length === 0) {
        return;
    }
    const generation = csvLoadGeneration;
    isAnalyzingCsv = true;
    importMessage.textContent = "列を自動判定しています…";
    try {
        const headers = csvHeaders.map((header, index) =>
            header.trim().slice(0, 100) || `列${index + 1}`,
        );
        const sampleRows = csvRecords.slice(0, 5).map((row) =>
            row.map((value) => value.slice(0, 120)),
        );
        const result = await requestJson<unknown>("/api/cards/import/analyze", {
            method: "POST",
            body: JSON.stringify({ headers, sampleRows }),
        });
        if (generation !== csvLoadGeneration || !importDialog.open) {
            return;
        }
        const record = typeof result === "object" && result !== null
            ? result as Record<string, unknown>
            : null;
        const title = parseCsvColumnMatch(record?.title);
        const status = parseCsvColumnMatch(record?.status);
        const tags = parseCsvColumnMatch(record?.tags);
        if (!title || !status || !tags) {
            throw new UserFacingError("列を自動判定できませんでした。手動で列を対応付けてください。");
        }
        applyCsvColumnAnalysis({ title, status, tags });
    } catch (error) {
        if (generation !== csvLoadGeneration) {
            return;
        }
        importMessage.textContent = getUserMessage(error, "列を自動判定できませんでした。手動で列を対応付けてください。");
    } finally {
        if (generation === csvLoadGeneration) {
            isAnalyzingCsv = false;
        }
    }
}

function setAuthMessage(message: string): void {
    liveAuthMessage.textContent = message;
}

function setAppMessage(message: string, tone: "info" | "error" = "info"): void {
    window.clearTimeout(appMessageTimer);
    window.clearTimeout(appMessageHideTimer);
    if (!message) {
        toastRegion.classList.remove("is-visible");
        appMessageHideTimer = window.setTimeout(() => {
            toastRegion.hidden = true;
            toastRegion.textContent = "";
        }, 180);
        return;
    }
    toastRegion.hidden = false;
    toastRegion.textContent = message;
    toastRegion.dataset.tone = tone;
    toastRegion.classList.remove("is-visible");
    void toastRegion.offsetWidth;
    toastRegion.classList.add("is-visible");
    appMessageTimer = window.setTimeout(() => {
        setAppMessage("");
    }, 5200);
}

function updateViewButtons(view: BoardView): void {
    viewKanbanButton.setAttribute("aria-pressed", String(view === "kanban"));
    viewTableButton.setAttribute("aria-pressed", String(view === "table"));
}

function columnNavigationVisible(): boolean {
    return compactLayout.matches && document.body.classList.contains("is-authenticated") && !pageBoard.hidden;
}

function isSupportedColumnStatus(value: unknown): value is CardStatus {
    return typeof value === "string" && cardStatusOrder.includes(value as CardStatus);
}

function rememberColumnPreference(status: CardStatus): void {
    try {
        sessionStorage.setItem("medikan.kanban-column", status);
    } catch {
        // The board remains usable without a private storage area.
    }
}

function preferredInitialColumn(): CardStatus {
    let stored = "";
    try {
        stored = sessionStorage.getItem("medikan.kanban-column") ?? "";
    } catch {
        return "yet";
    }
    return isSupportedColumnStatus(stored) ? stored : "yet";
}

function updateColumnIndicator(): void {
    columnNavButtons.forEach((button) => {
        const status = button.dataset.status;
        if (!isSupportedColumnStatus(status)) {
            return;
        }
        const isActive = status === columnNavActiveStatus;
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
    const previousStatus = columnNavActiveStatus;
    columnNavActiveStatus = status;
    board.dataset.activeColumn = status;
    updateColumnIndicator();
    rememberColumnPreference(status);

    if (previousStatus !== status && compactLayout.matches && direction !== "none") {
        const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
        if (section) {
            animateColumnEntry(section, direction);
        }
    }
}

function updateColumnNavigationVisibility(): void {
    const visible = columnNavigationVisible();
    columnNav.hidden = !visible;
    if (!visible) {
        updateColumnIndicator();
    }
}

function setBoardView(view: BoardView): void {
    const isKanban = view === "kanban";
    pageBoard.hidden = !isKanban;
    cardTableView.hidden = isKanban;
    updateViewButtons(view);
    updateColumnNavigationVisibility();
    setActiveColumn(columnNavActiveStatus);
    if (!isKanban) {
        renderCardTable();
    }
}

type AuthPage = "login" | "recovery" | "signup" | "recovery-code";

function showAuthPage(page: AuthPage): void {
    loginPanel.hidden = page !== "login";
    recoveryEntryPanel.hidden = page !== "recovery";
    newAccountPanel.hidden = page !== "signup";
    recoveryCodeScreen.hidden = page !== "recovery-code";
}

function authPageFromHash(): AuthPage {
    switch (location.hash) {
        case "#recovery":
            return "recovery";
        case "#signup":
            return "signup";
        case "#recovery-code":
            return "recovery-code";
        default:
            return "login";
    }
}

function navigateAuthPage(page: AuthPage): void {
    const hash = page === "login" ? "" : `#${page}`;
    if (location.hash !== hash) {
        history.pushState(null, "", `${location.pathname}${location.search}${hash}`);
    }
    showAuthPage(page);
}

const clientAccountIconMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxSelectedIconBytes = 8 * 1024 * 1024;
const maxEncodedIconBytes = 768 * 1024;

function initialsFor(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) {
        return "M";
    }

    const parts = trimmed.split(/[\s\-_・.,，、]+/u).filter(Boolean);
    const asciiWords = /^[A-Za-z]+$/;
    if (parts.length >= 2 && parts.every((part) => asciiWords.test(part))) {
        return parts.slice(0, 2).map((part) => part.charAt(0).toLocaleUpperCase("en-US")).join("");
    }

    const first = Array.from(trimmed)[0] ?? "";
    return first ? first.toLocaleUpperCase() : "M";
}

function iconSourceDataUrl(icon?: AccountIconData | null): string {
    if (!icon || !clientAccountIconMimeTypes.has(icon.type)) {
        return "";
    }
    return `data:${icon.type};base64,${icon.data}`;
}

function renderHeaderAccount(): void {
    if (activeAccountIconDataUrl) {
        accountIconImage.src = activeAccountIconDataUrl;
        accountIconImage.hidden = false;
        accountAvatarInitials.textContent = "";
    } else {
        accountIconImage.removeAttribute("src");
        accountIconImage.hidden = true;
        accountAvatarInitials.textContent = initialsFor(currentUserName);
    }
}

function applyAccountIdentity(user: { id: string; name: string; icon?: AccountIconData | null }): void {
    if (currentAccountId !== user.id) {
        currentShareToken = null;
        if (shareLinkDialog.open) {
            shareLinkDialog.close();
        }
    }

    currentAccountId = user.id;
    currentUserName = user.name;
    activeAccountIconDataUrl = iconSourceDataUrl(user.icon);
    renderHeaderAccount();
}

function resetAccountIdentity(): void {
    currentUserName = "";
    currentAccountId = "";
    activeAccountIconDataUrl = "";
    clearPendingAccountIcon();
    accountIconImage.removeAttribute("src");
    accountIconImage.hidden = true;
    accountAvatarInitials.textContent = "";
    currentShareToken = null;
    if (shareLinkDialog.open) {
        shareLinkDialog.close();
    }
}

function clearPendingAccountIcon(): void {
    if (pendingAccountIconObjectUrl) {
        URL.revokeObjectURL(pendingAccountIconObjectUrl);
    }
    pendingAccountIcon = null;
    pendingAccountIconObjectUrl = "";
    saveAccountIconButton.disabled = !activeAccountIconDataUrl ? true : false;
}

function setPendingAccountIcon(blob: Blob): void {
    clearPendingAccountIcon();
    const type = blob.type;
    if (!clientAccountIconMimeTypes.has(type)) {
        return;
    }
    pendingAccountIcon = { type, blob };
    pendingAccountIconObjectUrl = URL.createObjectURL(blob);
    saveAccountIconButton.disabled = false;
    refreshAccountIconDialog();
}

function createAvatarElement(large: boolean): HTMLElement {
    const avatar = document.createElement("span");
    avatar.className = large ? "account-avatar is-large" : "account-avatar";
    if (large) {
        avatar.setAttribute("aria-hidden", "true");
    }

    const fallback = document.createElement("span");
    fallback.className = "avatar-initials";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = large ? "" : initialsFor(currentUserName);
    avatar.append(fallback);
    return avatar;
}

function refreshAccountIconDialog(): void {
    const previewUrl = pendingAccountIcon?.blob && pendingAccountIconObjectUrl
        ? pendingAccountIconObjectUrl
        : activeAccountIconDataUrl;

    accountIconPreview.replaceChildren();
    if (previewUrl) {
        const image = document.createElement("img");
        image.src = previewUrl;
        image.alt = "アイコンのプレビュー";
        const wrapper = createAvatarElement(true);
        wrapper.append(image);
        image.remove();
        wrapper.prepend(image);
        accountIconPreview.append(wrapper);
    } else {
        accountIconPreview.append(createAvatarElement(true));
    }

    removeAccountIconButton.disabled = !activeAccountIconDataUrl;
    saveAccountIconButton.disabled = !pendingAccountIcon;

    if (pendingAccountIcon) {
        accountIconMessage.textContent = "選択した画像はこのまま保存できます。まだ送信していません。";
    } else if (activeAccountIconDataUrl) {
        accountIconMessage.textContent = "現在のアイコンが保存されています。別の画像を選ぶまで変更されません。";
    } else {
        accountIconMessage.textContent = "アイコンはまだありません。画像を選ぶとプレビューを確認できます。";
    }
}

function openAccountIconDialog(): void {
    clearPendingAccountIcon();
    accountIconFileInput.value = "";
    refreshAccountIconDialog();
    if (!accountIconDialog.open) {
        accountIconDialog.showModal();
        accountIconFileInput.focus();
    }
}

async function readBlobAsDataUrl(blob: Blob): Promise<string> {
    return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => resolve(String(reader.result ?? "")));
        reader.addEventListener("error", () => reject(reader.error ?? new Error("Could not read image")));
        reader.readAsDataURL(blob);
    });
}

async function loadIconBitmap(file: File): Promise<ImageBitmap> {
    try {
        return await createImageBitmap(file, { imageOrientation: "from-image", resizeQuality: "high" });
    } catch {
        return await createImageBitmap(file);
    }
}

function iconSizeCandidates(originalSide: number): number[] {
    let size = Math.min(256, originalSide);
    let last = size;
    const sizes = [size];

    while (last > 96) {
        const next = Math.max(96, Math.round(size * 0.7));
        if (next >= last) {
            break;
        }
        sizes.push(next);
        size = next;
        last = next;
    }

    return sizes;
}

function drawIconSquare(canvas: HTMLCanvasElement, bitmap: ImageBitmap, size: number, opaque: boolean): CanvasRenderingContext2D | null {
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
        return null;
    }

    context.clearRect(0, 0, size, size);
    if (opaque) {
        context.fillStyle = "#fffdf6";
        context.fillRect(0, 0, size, size);
    }

    const side = Math.min(bitmap.width, bitmap.height);
    const x = Math.floor((bitmap.width - side) / 2);
    const y = Math.floor((bitmap.height - side) / 2);
    context.drawImage(bitmap, x, y, side, side, 0, 0, size, size);
    return context;
}

function canvasHasTransparency(context: CanvasRenderingContext2D, size: number): boolean {
    const pixels = context.getImageData(0, 0, size, size).data;
    for (let index = 3; index < pixels.length; index += 4) {
        if ((pixels[index] ?? 255) < 250) {
            return true;
        }
    }
    return false;
}

async function convertCanvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
    try {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
        return blob ? new Blob([blob], { type }) : null;
    } catch {
        return null;
    }
}

async function prepareAccountIcon(file: File): Promise<Blob> {
    if (!clientAccountIconMimeTypes.has(file.type)) {
        throw new UserFacingError("JPEG・PNG・WebPの画像を選んでください。");
    }
    if (file.size > maxSelectedIconBytes) {
        throw new UserFacingError("画像が大きすぎます。容量の小さい画像を選んでください。");
    }

    let bitmap: ImageBitmap;
    try {
        bitmap = await loadIconBitmap(file);
    } catch {
        throw new UserFacingError("画像を読み込めませんでした。別の画像を試してください。");
    }

    const sourceSide = Math.min(bitmap.width, bitmap.height);
    if (sourceSide <= 0) {
        bitmap.close();
        throw new UserFacingError("画像の形を認識できませんでした。別の画像を選んでください。");
    }

    const canvas = document.createElement("canvas");
    let transparent = false;
    for (const size of iconSizeCandidates(sourceSide)) {
        const context = drawIconSquare(canvas, bitmap, size, false);
        if (!context) {
            break;
        }
        transparent ||= canvasHasTransparency(context, size);

        const formats = transparent ? ["image/webp", "image/png"] : ["image/webp", "image/jpeg", "image/png"];
        for (const type of formats) {
            const qualities = type === "image/png" ? [undefined] : [0.86, 0.76, 0.66];
            for (const quality of qualities) {
                if (type === "image/jpeg") {
                    if (!drawIconSquare(canvas, bitmap, size, true)) {
                        continue;
                    }
                } else if (canvas.width !== size || canvas.height !== size) {
                    if (!drawIconSquare(canvas, bitmap, size, false)) {
                        continue;
                    }
                }

                const encoded = await convertCanvasToBlob(canvas, type, quality);
                if (encoded && encoded.size <= maxEncodedIconBytes && clientAccountIconMimeTypes.has(encoded.type)) {
                    bitmap.close();
                    return encoded;
                }
            }
        }
    }

    bitmap.close();
    throw new UserFacingError("画像をアイコンにできませんでした。別の画像を試してください。");
}

async function uploadPendingAccountIcon(): Promise<{ type: string; dataUrl: string }> {
    const pending = pendingAccountIcon;
    if (!pending) {
        throw new UserFacingError("保存する画像が選ばれていません。");
    }

    await requestJson<{ success: boolean; type: string }>("/api/account/icon", {
        method: "PUT",
        body: pending.blob,
        headers: { "Content-Type": pending.type },
    });

    const dataUrl = await readBlobAsDataUrl(pending.blob);
    return { type: pending.type, dataUrl };
}

async function removeSavedAccountIcon(): Promise<void> {
    await requestJson<{ success: boolean }>("/api/account/icon", { method: "DELETE" });
}

function clearAccountMenuPosition(): void {
    accountMenuDialog.style.top = "";
    accountMenuDialog.style.right = "";
    accountMenuDialog.style.bottom = "";
    accountMenuDialog.style.left = "";
    accountMenuDialog.style.width = "";
}

function positionAccountMenu(): void {
    if (compactLayout.matches) {
        clearAccountMenuPosition();
        return;
    }

    const trigger = accountMenuButton.getBoundingClientRect();
    const margin = 10;
    const gap = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(320, Math.max(260, viewportWidth - margin * 2));
    const measuredHeight = Math.max(accountMenuDialog.offsetHeight, 240);
    const left = Math.max(margin, Math.min(trigger.right - width, viewportWidth - width - margin));
    let top = trigger.bottom + gap;
    if (top + measuredHeight > viewportHeight - margin) {
        top = Math.max(margin, viewportHeight - measuredHeight - margin);
    }

    accountMenuDialog.style.inset = "auto";
    accountMenuDialog.style.top = `${Math.round(top)}px`;
    accountMenuDialog.style.left = `${Math.round(left)}px`;
    accountMenuDialog.style.width = `${width}px`;
}

function resetAccountMenuPresentation(focusTrigger: boolean): void {
    accountMenuOpen = false;
    accountMenuButton.setAttribute("aria-expanded", "false");
    clearAccountMenuPosition();
    if (focusTrigger && document.body.classList.contains("is-authenticated")) {
        accountMenuButton.focus();
    }
}

function closeAccountMenu(suppressToggleSoon = false): void {
    if (!accountMenuDialog.open) {
        return;
    }
    if (suppressToggleSoon) {
        ignoreAccountMenuToggleUntil = performance.now() + 350;
    }
    accountMenuDialog.close();
}

function openAccountMenu(): void {
    if (accountMenuDialog.open) {
        return;
    }
    positionAccountMenu();
    accountMenuDialog.showModal();
    accountMenuOpen = true;
    accountMenuButton.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => positionAccountMenu());
    const firstItem = accountMenuDialog.querySelector<HTMLElement>(".account-menu-action");
    firstItem?.focus();
}

function showSignIn(message = ""): void {
    document.body.classList.remove("is-authenticated");
    closeAccountMenu(true);
    if (accountIconDialog.open) {
        accountIconDialog.close();
    }
    showAuthPage(authPageFromHash());
    userBar.hidden = true;
    pageBoard.hidden = true;
    cardTableView.hidden = true;
    columnNav.hidden = true;
    board.removeAttribute("data-active-column");
    updateColumnIndicator();
    pageBoard.querySelectorAll<HTMLElement>("section[data-status]").forEach((section) => {
        section.hidden = true;
    });
    resetAccountIdentity();
    setAppMessage("");
    setAuthMessage(message);
}

function createCard(id: string, title: string, tags: string[], status: CardStatus): HTMLDivElement {
    const card = document.createElement("div");
    card.className = "card";
    card.draggable = !matchMedia("(pointer: coarse)").matches;
    card.dataset.cardId = id;
    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", `${title} 編集`);

    const heading = document.createElement("h2");
    heading.className = "title";
    heading.textContent = title;
    card.append(heading);

    for (const tag of tags) {
        const tagElement = document.createElement("span");
        tagElement.className = `tag ${getTagTone(tag)}`;
        tagElement.textContent = tag;
        card.append(tagElement);
    }

    const statusSelect = document.createElement("select");
    statusSelect.className = "card-status-select";
    statusSelect.setAttribute("aria-label", `${title}の列を変更`);
    for (const optionStatus of cardStatusOrder) {
        const option = document.createElement("option");
        option.value = optionStatus;
        option.textContent = cardStatusLabels[optionStatus];
        statusSelect.append(option);
    }
    statusSelect.value = status;
    card.append(statusSelect);

    return card;
}

const tableFilterPreferenceKey = "medikan.table-filters-open";

function storedTableFilterOpen(): boolean | null {
    try {
        const value = localStorage.getItem(tableFilterPreferenceKey);
        if (value === "true") {
            return true;
        }
        if (value === "false") {
            return false;
        }
    } catch {
        // The filters remain usable when storage is blocked by browser settings.
    }
    return null;
}

function rememberTableFilterOpen(open: boolean): void {
    try {
        localStorage.setItem(tableFilterPreferenceKey, String(open));
    } catch {
        // Preference storage is optional.
    }
}

function applyTableFilterOpen(open: boolean): void {
    tableFilterOpen = open;
    tableFilterContainer.dataset.open = String(open);
    tableFilterToggle.setAttribute("aria-expanded", String(open));
    if (open) {
        tableFilterPanel.removeAttribute("inert");
    } else {
        tableFilterPanel.setAttribute("inert", "");
    }
}

function initializeTableFilterOpenState(): void {
    const stored = storedTableFilterOpen();
    applyTableFilterOpen(stored ?? !compactLayout.matches);
}

function activeFilterSummary(status: string, search: string, tags: string[]): string {
    const parts: string[] = [];
    if (status && isSupportedColumnStatus(status)) {
        parts.push(`状態: ${cardStatusLabels[status]}`);
    }
    if (search) {
        const short = search.length > 24 ? `${search.slice(0, 23)}…` : search;
        parts.push(`検索: ${short}`);
    }
    if (tags.length > 0) {
        parts.push(`タグ: ${tags.join("・")}`);
    }
    return parts.join(" / ");
}

function updateFilterSummary(hasActiveFilters: boolean, summary: string): void {
    tableFilterSummary.hidden = !summary;
    tableFilterSummary.textContent = summary;
    tableFilterSummary.dataset.active = String(hasActiveFilters);
    clearTableFiltersButton.hidden = !hasActiveFilters;
}

function columnDeltaToDirection(delta: number): "left" | "right" {
    return delta > 0 ? "right" : "left";
}

function setActiveColumnIndex(index: number): void {
    const status = cardStatusOrder[index];
    if (!status) {
        throw new Error("The requested kanban column does not exist.");
    }

    const currentIndex = cardStatusOrder.indexOf(columnNavActiveStatus);
    setActiveColumn(status, compactLayout.matches && index !== currentIndex ? columnDeltaToDirection(index - currentIndex) : "none");
}

function moveAdjacentColumn(delta: number): void {
    const currentIndex = cardStatusOrder.indexOf(columnNavActiveStatus);
    if (currentIndex < 0) {
        setActiveColumnIndex(0);
        return;
    }
    const targetIndex = Math.max(0, Math.min(cardStatusOrder.length - 1, currentIndex + delta));
    setActiveColumnIndex(targetIndex);
}

function announceColumnNavigationOnce(): void {
    if (!compactLayout.matches || !columnNavigationVisible()) {
        return;
    }
    try {
        if (sessionStorage.getItem("medikan.column-nav-hint") === "shown") {
            return;
        }
        sessionStorage.setItem("medikan.column-nav-hint", "shown");
        setAppMessage("列は左右のスワイプ、または下のボタンで切り替えられます。");
    } catch {
        // The first-use notice is optional when storage is unavailable.
    }
}

function renderCardTable(): void {
    const status = cardTableStatusFilter.value;
    const rawSearch = cardTableSearch.value.trim();
    const search = rawSearch.toLocaleLowerCase();
    const selectedTags = Array.from(
        cardTableTagFilters.querySelectorAll<HTMLInputElement>('input[name="filter-tag"]:checked'),
        (checkbox) => checkbox.value,
    );
    const isActiveStatus = isSupportedColumnStatus(status);
    const hasActiveFilters = (isActiveStatus && Boolean(status)) || rawSearch.length > 0 || selectedTags.length > 0;

    updateFilterSummary(hasActiveFilters, activeFilterSummary(isActiveStatus ? status : "", rawSearch, selectedTags));

    const filteredCards = currentCards.filter((card) => {
        const matchesStatus = !status || card.status === status;
        const matchesTitle = !search || card.title.toLocaleLowerCase().includes(search);
        const matchesTags = selectedTags.length === 0 ||
            selectedTags.some((tag) => card.tags.includes(tag));
        return matchesStatus && matchesTitle && matchesTags;
    });

    cardTableRows.replaceChildren();
    for (const card of filteredCards) {
        const row = document.createElement("tr");
        const editCell = document.createElement("td");
        editCell.className = "table-edit-cell";
        const editButton = document.createElement("button");
        editButton.className = "table-edit-button";
        editButton.type = "button";
        editButton.dataset.cardId = card.id;
        editButton.textContent = "編集";
        editButton.setAttribute("aria-label", `「${card.title}」を編集`);
        editCell.append(editButton);

        const titleCell = document.createElement("th");
        titleCell.scope = "row";
        titleCell.textContent = card.title;

        const statusCell = document.createElement("td");
        statusCell.textContent = cardStatusLabels[card.status];

        const tagsCell = document.createElement("td");
        tagsCell.className = "table-tags";
        if (card.tags.length === 0) {
            tagsCell.textContent = "—";
        } else {
            for (const tag of card.tags) {
                const badge = document.createElement("span");
                badge.className = `table-tag ${getTagTone(tag)}`;
                badge.textContent = tag;
                tagsCell.append(badge);
            }
        }

        row.append(editCell, titleCell, statusCell, tagsCell);
        cardTableRows.append(row);
    }

    if (filteredCards.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.className = "table-empty";
        cell.colSpan = 4;
        cell.textContent = currentCards.length === 0
            ? "カードはまだありません。"
            : "条件に一致するカードがありません。";
        row.append(cell);
        cardTableRows.append(row);
    }

    cardTableResultCount.value = `${filteredCards.length} / ${currentCards.length} 件`;
}

function openCardEditor(cardId: string): void {
    const card = currentCards.find((item) => item.id === cardId);
    if (!card) {
        setAppMessage("編集する作品が見つかりません。ボードを再読み込みしてください。", "error");
        return;
    }

    editingCardId = card.id;
    editCardTitle.value = card.title;
    editCardStatus.value = card.status;
    editCardTags.querySelectorAll<HTMLInputElement>('input[name="tags"]').forEach((checkbox) => {
        checkbox.checked = card.tags.includes(checkbox.value);
    });
    editCardFields.hidden = false;
    editCardActions.hidden = false;
    deleteConfirmation.hidden = true;
    editCardMessage.textContent = "";
    cardEditor.showModal();
    editCardTitle.focus();
}

function renderUpdatedBoardCard(card: CardData): void {
    const existingCard = pageBoard.querySelector<HTMLElement>(`.card[data-card-id="${card.id}"]`);
    const destination = pageBoard.querySelector<HTMLElement>(`section[data-status="${card.status}"]`);
    const addArea = destination?.querySelector<HTMLElement>(".add-card-area");
    if (!destination || !addArea) {
        throw new Error(`The "${card.status}" column is missing its add-card area.`);
    }

    const replacement = createCard(card.id, card.title, card.tags, card.status);
    if (existingCard?.parentElement === destination) {
        existingCard.replaceWith(replacement);
    } else {
        existingCard?.remove();
        destination.insertBefore(replacement, addArea);
    }
}

function renderBoardCards(cards: CardData[]): void {
    for (const status of cardStatusOrder) {
        const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
        if (!section) {
            throw new Error(`The "${status}" column was not found.`);
        }
        section.hidden = false;
        section.querySelectorAll(".card").forEach((card) => card.remove());
        const addArea = section.querySelector<HTMLElement>(".add-card-area");
        if (!addArea) {
            throw new Error(`The add-card area for "${status}" was not found.`);
        }
        cards
            .filter((card) => card.status === status)
            .sort((left, right) => left.position - right.position)
            .forEach((card) => section.insertBefore(
                createCard(card.id, card.title, card.tags, card.status),
                addArea,
            ));
    }
}

async function loadBoard(): Promise<void> {
    const result = await requestJson<CardsResponse>("/api/cards");
    currentCards = result.cards;
    loginPanel.hidden = true;
    recoveryEntryPanel.hidden = true;
    newAccountPanel.hidden = true;
    recoveryCodeScreen.hidden = true;
    pageBoard.hidden = false;
    userBar.hidden = false;
    document.body.classList.add("is-authenticated");

    if (accountMenuDialog.open) {
        accountMenuDialog.close();
    }
    if (accountIconDialog.open) {
        accountIconDialog.close();
    }
    accountMenuOpen = false;
    accountMenuButton.setAttribute("aria-expanded", "false");
    clearAccountMenuPosition();

    applyAccountIdentity(result.user);
    newAccountMessage.textContent = "";
    if (location.hash) {
        history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
    setAuthMessage("");
    setAppMessage("");

    columnNavActiveStatus = preferredInitialColumn();
    board.dataset.activeColumn = columnNavActiveStatus;
    updateColumnIndicator();
    initializeTableFilterOpenState();
    setBoardView("kanban");
    renderBoardCards(result.cards);
    announceColumnNavigationOnce();
}

async function checkAuthentication(): Promise<void> {
    try {
        await loadBoard();
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            newAccountMessage.textContent = "";
            showSignIn();
            return;
        }
        showSignIn(getUserMessage(error, "ボードを読み込めませんでした。通信状況を確認して、もう一度お試しください。"));
    }
}

async function saveCardOrder(): Promise<void> {
    const cards: { id: string; status: CardStatus; position: number }[] = [];
    for (const status of cardStatusOrder) {
        const section = pageBoard.querySelector<HTMLElement>(`section[data-status="${status}"]`);
        if (!section) {
            throw new Error(`The "${status}" column was not found.`);
        }
        section.querySelectorAll<HTMLElement>(".card").forEach((card, position) => {
            const id = card.dataset.cardId;
            if (!id) {
                throw new Error("A card is missing its database ID.");
            }
            cards.push({ id, status, position });
        });
    }
    await requestJson<{ success: boolean }>("/api/cards/order", {
        method: "PUT",
        body: JSON.stringify({ cards }),
    });
    const statusById = new Map(cards.map((card) => [card.id, card]));
    currentCards = currentCards.map((card) => {
        const order = statusById.get(card.id);
        return order ? { ...card, status: order.status, position: order.position } : card;
    });
    renderCardTable();
}

function createAddCardForm(): HTMLFormElement {
    const form = document.createElement("form");
    form.className = "add-card-form";
    const content = document.createElement("div");
    content.className = "add-card-form-content";

    const titleLabel = document.createElement("label");
    titleLabel.className = "form-label";
    titleLabel.htmlFor = "card-title";
    titleLabel.textContent = "タイトル";

    const titleInput = document.createElement("input");
    titleInput.className = "title-input";
    titleInput.name = "title";
    titleInput.type = "text";
    titleInput.placeholder = "タイトルを入力";
    titleInput.required = true;
    titleInput.maxLength = 100;
    titleInput.autocomplete = "off";
    titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

    const tagFieldset = document.createElement("fieldset");
    tagFieldset.className = "tag-options";
    const legend = document.createElement("legend");
    legend.textContent = "タグ（複数選択可）";
    tagFieldset.append(legend);

    const tagGroupId = `card-tags-${nextTagInputId++}`;
    titleInput.id = `card-title-${tagGroupId}`;
    titleLabel.htmlFor = titleInput.id;

    for (const tag of tagOptions) {
        const label = document.createElement("label");
        label.className = "tag-option";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "tags";
        checkbox.value = tag;
        checkbox.id = `${tagGroupId}-${tag}`;
        checkbox.addEventListener("change", () => {
            for (const option of tagFieldset.querySelectorAll<HTMLInputElement>('input[name="tags"]')) {
                option.setCustomValidity("");
            }
        });

        label.htmlFor = checkbox.id;
        label.append(checkbox, document.createTextNode(tag));
        tagFieldset.append(label);
    }

    const submitButton = document.createElement("button");
    submitButton.className = "submit-card";
    submitButton.type = "submit";
    submitButton.textContent = "追加";

    content.append(titleLabel, titleInput, tagFieldset, submitButton);
    form.append(content);
    form.addEventListener("transitionend", (event: TransitionEvent) => {
        if (event.target === form && event.propertyName === "height" && form.classList.contains("is-open")) {
            form.style.height = "auto";
        }
    });
    return form;
}

function closeAddCardForm(form: HTMLFormElement): void {
    if (form.inert) {
        return;
    }

    const area = form.closest<HTMLElement>(".add-card-area");
    const trigger = area?.querySelector<HTMLButtonElement>(".add-card-trigger");
    form.style.height = `${form.getBoundingClientRect().height}px`;
    form.getBoundingClientRect();
    form.classList.remove("is-open");
    form.style.height = "0px";
    form.inert = true;
    area?.classList.remove("is-expanded");
    if (trigger) {
        trigger.classList.remove("is-expanded");
        trigger.textContent = "+";
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-label", trigger.dataset.addLabel ?? "カードを追加");
    }

    let removalTimer = 0;
    const removeForm = (event?: TransitionEvent): void => {
        if (event && (event.target !== form || event.propertyName !== "height")) {
            return;
        }
        window.clearTimeout(removalTimer);
        form.removeEventListener("transitionend", removeForm);
        form.remove();
        trigger?.focus();
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        removeForm();
    } else {
        form.addEventListener("transitionend", removeForm);
        removalTimer = window.setTimeout(() => removeForm(), 500);
    }
}

pageBoard.addEventListener("click", (event: MouseEvent) => {
    if (performance.now() < ignoreBoardClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const card = target.closest<HTMLElement>(".card");
    if (card && !target.closest("select, button, input, a")) {
        const cardId = card.dataset.cardId;
        if (!cardId) {
            throw new Error("A card is missing its database ID.");
        }
        openCardEditor(cardId);
        return;
    }

    const trigger = target.closest<HTMLButtonElement>(".add-card-trigger");
    const section = trigger?.closest<HTMLElement>("section");
    const area = trigger?.closest<HTMLElement>(".add-card-area");
    if (!trigger || !section || !area) {
        return;
    }

    const existingForm = section.querySelector<HTMLFormElement>(".add-card-form");
    if (existingForm) {
        closeAddCardForm(existingForm);
        return;
    }

    const form = createAddCardForm();
    trigger.dataset.addLabel = trigger.getAttribute("aria-label") ?? "カードを追加";
    trigger.classList.add("is-expanded");
    trigger.textContent = "×";
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-label", "カード追加フォームを閉じる");
    area.classList.add("is-expanded");
    area.append(form);
    form.getBoundingClientRect();
    form.classList.add("is-open");
    form.style.height = `${form.scrollHeight}px`;
    form.querySelector<HTMLInputElement>(".title-input")?.focus();
});

pageBoard.addEventListener("keydown", (event: KeyboardEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches(".card") ||
        (event.key !== "Enter" && event.key !== " ")) {
        return;
    }
    event.preventDefault();
    const cardId = target.dataset.cardId;
    if (!cardId) {
        throw new Error("A card is missing its database ID.");
    }
    openCardEditor(cardId);
});

pageBoard.addEventListener("change", (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.matches(".card-status-select")) {
        return;
    }

    const card = target.closest<HTMLElement>(".card");
    const destinationStatus = target.value;
    if (!card || !isCardStatus(destinationStatus)) {
        throw new Error("A card status selector is not inside a card or has an invalid status.");
    }

    const destination = pageBoard.querySelector<HTMLElement>(
        `section[data-status="${destinationStatus}"]`,
    );
    const addArea = destination?.querySelector<HTMLElement>(".add-card-area");
    if (!destination || !addArea) {
        throw new Error("The destination column is missing its add-card area.");
    }
    if (card.parentElement === destination) {
        return;
    }

    destination.insertBefore(card, addArea);
    void saveCardOrder().then(() => {
        setAppMessage("");
        setActiveColumn(destinationStatus, "none");
    }).catch(async (error: unknown) => {
        setAppMessage(getUserMessage(error, "カードの移動を保存できませんでした。もう一度お試しください。"), "error");
        await loadBoard().catch((reloadError: unknown) => {
            if (reloadError instanceof ApiError && reloadError.status === 401) {
                showSignIn();
                return;
            }
            showSignIn(getUserMessage(reloadError, "ボードを再読み込みできませんでした。画面を再読み込みしてください。"));
        });
    });
});

pageBoard.addEventListener("submit", async (event: SubmitEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLFormElement) || !target.matches(".add-card-form")) {
        return;
    }

    event.preventDefault();
    const titleInput = target.querySelector<HTMLInputElement>(".title-input");
    const section = target.closest<HTMLElement>("section");
    const area = target.closest<HTMLElement>(".add-card-area");
    if (!titleInput || !section || !area) {
        throw new Error("Card form is missing required elements.");
    }

    const title = titleInput.value.trim();
    if (!title) {
        titleInput.setCustomValidity("タイトルを入力してください。");
        titleInput.reportValidity();
        return;
    }

    const tagCheckboxes = Array.from(target.querySelectorAll<HTMLInputElement>('input[name="tags"]'));
    const tags = tagCheckboxes.filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value);
    if (tags.length === 0) {
        const firstTag = tagCheckboxes[0];
        if (!firstTag) {
            throw new Error("Card form has no tag options.");
        }
        firstTag.setCustomValidity("タグを1つ以上選択してください。");
        firstTag.reportValidity();
        return;
    }
    tagCheckboxes.forEach((checkbox) => checkbox.setCustomValidity(""));
    const status = section.dataset.status;
    if (status !== "yet" && status !== "now" && status !== "done" && status !== "stop") {
        throw new Error("The card form is not inside a valid column.");
    }
    const submitButton = target.querySelector<HTMLButtonElement>(".submit-card");
    if (submitButton) {
        submitButton.disabled = true;
    }
    try {
        const card = await requestJson<CardData>("/api/cards", {
            method: "POST",
            body: JSON.stringify({ title, tags, status }),
        });
        section.insertBefore(createCard(card.id, card.title, card.tags, card.status), area);
        currentCards.push(card);
        renderCardTable();
        closeAddCardForm(target);
    } catch (error) {
        setAppMessage(getUserMessage(error, "カードを保存できませんでした。もう一度お試しください。"), "error");
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

pageBoard.addEventListener("dragstart", (event: DragEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const card = target.closest<HTMLElement>(".card");
    if (!card) {
        return;
    }

    draggedCard = card;
    card.classList.add("is-dragging");
    dropIndicator = document.createElement("div");
    dropIndicator.className = "drop-indicator";
    dropIndicator.setAttribute("aria-hidden", "true");
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "");
    }
});

pageBoard.addEventListener("dragover", (event: DragEvent) => {
    if (!draggedCard || !dropIndicator) {
        return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const section = target.closest<HTMLElement>("section");
    if (!section) {
        return;
    }

    event.preventDefault();
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
    }

    pageBoard.querySelectorAll("section.is-drag-over").forEach((activeSection) => {
        if (activeSection !== section) {
            activeSection.classList.remove("is-drag-over");
        }
    });
    section.classList.add("is-drag-over");

    const nextCard = Array.from(section.querySelectorAll<HTMLElement>(".card"))
        .filter((card) => card !== draggedCard)
        .find((card) => {
            const bounds = card.getBoundingClientRect();
            return event.clientY < bounds.top + bounds.height / 2;
        });
    const addArea = section.querySelector<HTMLElement>(".add-card-area");
    const sectionBounds = section.getBoundingClientRect();
    const indicatorY = nextCard
        ? nextCard.getBoundingClientRect().top - sectionBounds.top + section.scrollTop
        : addArea
          ? addArea.getBoundingClientRect().top - sectionBounds.top + section.scrollTop
          : section.scrollHeight - Number.parseFloat(getComputedStyle(section).paddingBottom);

    dropSection = section;
    dropBefore = nextCard ?? addArea;
    dropIndicator.style.top = `${indicatorY}px`;
    section.append(dropIndicator);
});

pageBoard.addEventListener("drop", (event: DragEvent) => {
    if (!draggedCard || !dropSection) {
        return;
    }

    event.preventDefault();
    const addArea = dropSection.querySelector<HTMLElement>(".add-card-area");
    const insertionPoint = dropBefore?.parentElement === dropSection ? dropBefore : addArea;
    dropSection.insertBefore(draggedCard, insertionPoint ?? null);
    void saveCardOrder().catch(async (error: unknown) => {
        setAppMessage(getUserMessage(error, "カードの並び順を保存できませんでした。もう一度お試しください。"), "error");
        await loadBoard().catch((reloadError: unknown) => {
            if (reloadError instanceof ApiError && reloadError.status === 401) {
                showSignIn();
                return;
            }
            showSignIn(getUserMessage(reloadError, "ボードを再読み込みできませんでした。画面を再読み込みしてください。"));
        });
    });
});

pageBoard.addEventListener("dragend", () => {
    draggedCard?.classList.remove("is-dragging");
    dropIndicator?.remove();
    draggedCard = null;
    dropSection = null;
    dropBefore = null;
    dropIndicator = null;
    pageBoard.querySelectorAll("section.is-drag-over").forEach((section) => {
        section.classList.remove("is-drag-over");
    });
});

passkeyLogin.addEventListener("click", async () => {
    passkeyLogin.disabled = true;
    setAuthMessage("パスキーを確認しています…");
    try {
        const result = await authClient.signIn.passkey();
        if (result.error) {
            console.error("Passkey login failed.", result.error);
            throw new UserFacingError("パスキーでログインできませんでした。登録した端末とブラウザで、もう一度お試しください。");
        }
        await loadBoard();
    } catch (error) {
        setAuthMessage(getUserMessage(error, "パスキーでログインできませんでした。登録した端末とブラウザで、もう一度お試しください。"));
    } finally {
        passkeyLogin.disabled = false;
    }
});

viewKanbanButton.addEventListener("click", () => setBoardView("kanban"));
viewTableButton.addEventListener("click", () => setBoardView("table"));

cardTableRows.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const button = target.closest<HTMLButtonElement>(".table-edit-button");
    const cardId = button?.dataset.cardId;
    if (cardId) {
        openCardEditor(cardId);
    }
});

editCardForm.addEventListener("submit", async (event: SubmitEvent) => {
    event.preventDefault();
    if (!editingCardId) {
        throw new Error("No card is selected for editing.");
    }

    const title = editCardTitle.value.trim();
    if (!title) {
        editCardMessage.textContent = "タイトルを入力してください。";
        editCardTitle.focus();
        return;
    }
    const status = editCardStatus.value;
    if (!isCardStatus(status)) {
        throw new Error("The card editor contains an invalid status.");
    }
    const tagCheckboxes = Array.from(editCardTags.querySelectorAll<HTMLInputElement>('input[name="tags"]'));
    const tags = tagCheckboxes.filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value);
    if (tags.length === 0 || tags.some((tag) => !isCardMediaType(tag))) {
        editCardMessage.textContent = "メディアタイプを1つ以上選択してください。";
        return;
    }

    const buttons = Array.from(editCardForm.querySelectorAll<HTMLButtonElement>("button"));
    buttons.forEach((button) => {
        button.disabled = true;
    });
    editCardMessage.textContent = "保存しています…";
    try {
        const card = await requestJson<CardData>(`/api/cards/${encodeURIComponent(editingCardId)}`, {
            method: "PUT",
            body: JSON.stringify({ title, status, tags }),
        });
        currentCards = currentCards.map((current) => current.id === card.id ? card : current);
        renderUpdatedBoardCard(card);
        renderCardTable();
        cardEditor.close();
        setAppMessage("作品を更新しました。");
    } catch (error) {
        editCardMessage.textContent = getUserMessage(error, "作品を保存できませんでした。もう一度お試しください。");
    } finally {
        buttons.forEach((button) => {
            button.disabled = false;
        });
    }
});

removeCardButton.addEventListener("click", () => {
    if (!editingCardId) {
        throw new Error("No card is selected for deletion.");
    }
    const card = currentCards.find((item) => item.id === editingCardId);
    if (!card) {
        throw new Error("The selected card could not be found.");
    }
    deleteConfirmationTitle.textContent = card.title;
    editCardFields.hidden = true;
    editCardActions.hidden = true;
    deleteConfirmation.hidden = false;
    editCardMessage.textContent = "";
    confirmDeleteButton.focus();
});

cancelDeleteButton.addEventListener("click", () => {
    deleteConfirmation.hidden = true;
    editCardFields.hidden = false;
    editCardActions.hidden = false;
    editCardMessage.textContent = "";
    removeCardButton.focus();
});

confirmDeleteButton.addEventListener("click", async () => {
    if (!editingCardId) {
        throw new Error("No card is selected for deletion.");
    }
    const card = currentCards.find((item) => item.id === editingCardId);
    if (!card) {
        throw new Error("The selected card could not be found.");
    }

    if (confirmDeleteButton.disabled) {
        return;
    }

    const buttons = Array.from(editCardForm.querySelectorAll<HTMLButtonElement>("button"));
    buttons.forEach((button) => {
        button.disabled = true;
    });
    editCardMessage.textContent = "削除しています…";
    let deletionConfirmed = false;
    let deletionReconciled = false;
    try {
        try {
            await requestJson<{ success: boolean }>(`/api/cards/${encodeURIComponent(card.id)}`, {
                method: "DELETE",
            });
            deletionConfirmed = true;
        } catch (deleteError) {
            let latest: CardsResponse;
            try {
                latest = await requestJson<CardsResponse>("/api/cards");
            } catch (reconcileError) {
                console.error("Card deletion reconciliation failed.", reconcileError);
                editCardMessage.textContent = "削除できたか確認できませんでした。画面を再読み込みして確認してください。";
                return;
            }
            currentCards = latest.cards;
            renderBoardCards(latest.cards);
            renderCardTable();
            if (latest.cards.some((current) => current.id === card.id)) {
                console.error("Card deletion failed.", deleteError);
                editCardMessage.textContent = "作品を削除できませんでした。作品は一覧に残っています。もう一度お試しください。";
                return;
            }
            deletionConfirmed = true;
            deletionReconciled = true;
        }

        if (deletionConfirmed) {
            currentCards = currentCards.filter((item) => item.id !== card.id);
            pageBoard.querySelector(`.card[data-card-id="${card.id}"]`)?.remove();
            renderCardTable();
            cardEditor.close();
            setAppMessage(deletionReconciled
                ? "作品の削除を確認し、一覧を更新しました。"
                : "作品を削除し、一覧を更新しました。");
        }
    } finally {
        buttons.forEach((button) => {
            button.disabled = false;
        });
        if (!cardEditor.open) {
            return;
        }
        confirmDeleteButton.focus();
    }
});

dismissCardEditorButton.addEventListener("click", () => cardEditor.close());
cardEditor.addEventListener("close", () => {
    editingCardId = null;
    editCardFields.hidden = false;
    editCardActions.hidden = false;
    deleteConfirmation.hidden = true;
    confirmDeleteButton.disabled = false;
    cancelDeleteButton.disabled = false;
    editCardMessage.textContent = "";
});

cardTableStatusFilter.addEventListener("change", renderCardTable);
cardTableSearch.addEventListener("input", renderCardTable);
cardTableTagFilters.addEventListener("change", renderCardTable);
resetCardTableFiltersButton.addEventListener("click", () => {
    cardTableStatusFilter.value = "";
    cardTableSearch.value = "";
    cardTableTagFilters.querySelectorAll<HTMLInputElement>('input[name="filter-tag"]')
        .forEach((checkbox) => {
            checkbox.checked = false;
        });
    renderCardTable();
});

exportCsvButton.addEventListener("click", () => {
    const orderedCards = [...currentCards].sort((left, right) =>
        cardStatusOrder.indexOf(left.status) - cardStatusOrder.indexOf(right.status) ||
        left.position - right.position,
    );
    const records = [
        ["title", "status", "tags"],
        ...orderedCards.map((card) => [card.title, card.status, card.tags.join(";")]),
    ];
    const csv = `\uFEFF${records.map((record) => record.map(escapeCsvField).join(",")).join("\r\n")}\r\n`;
    const link = document.createElement("a");
    const objectUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.href = objectUrl;
    link.download = `media-kanban-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    setAppMessage(`${orderedCards.length}件をCSVにエクスポートしました。`);
});

openCsvImportButton.addEventListener("click", () => {
    csvLoadGeneration += 1;
    importFileInput.value = "";
    csvHeaders = [];
    csvRecords = [];
    csvImportRows = [];
    isAnalyzingCsv = false;
    isImportingCsv = false;
    importColumnMapping.replaceChildren();
    importColumnMapping.hidden = true;
    importPreview.replaceChildren();
    importMessage.textContent = "ファイルを選ぶと、列の対応付けを自動で判定し、プレビューを表示します。";
    submitImportButton.disabled = true;
    importDialog.showModal();
});

importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files?.[0];
    const generation = ++csvLoadGeneration;
    csvHeaders = [];
    csvRecords = [];
    csvImportRows = [];
    isAnalyzingCsv = false;
    importColumnMapping.replaceChildren();
    importColumnMapping.hidden = true;
    importPreview.replaceChildren();
    submitImportButton.disabled = true;
    if (!file) {
        return;
    }
    if (file.size > 1024 * 1024) {
        importMessage.textContent = "CSVファイルは1MB以下にしてください。";
        importFileInput.value = "";
        return;
    }
    importMessage.textContent = "CSVを読み込んでいます…";
    try {
        const records = parseCsv(await file.text());
        if (generation !== csvLoadGeneration || !importDialog.open) {
            return;
        }
        csvHeaders = records[0] ?? [];
        csvRecords = records.slice(1);
        buildCsvColumnMapping();
        mapCsvRecords();
        void analyzeCsvColumns();
    } catch (error) {
        if (generation !== csvLoadGeneration) {
            return;
        }
        csvHeaders = [];
        csvRecords = [];
        csvImportRows = [];
        importColumnMapping.replaceChildren();
        importColumnMapping.hidden = true;
        importPreview.replaceChildren();
        submitImportButton.disabled = true;
        importMessage.textContent = getUserMessage(error, "CSVを読み込めませんでした。ファイルの内容を確認してください。");
    }
});

importColumnMapping.addEventListener("change", () => {
    mapCsvRecords();
});

importPreview.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof Element) {
        updateCsvRowFromEvent(target);
    }
});

submitImportButton.addEventListener("click", async () => {
    if (isImportingCsv) {
        return;
    }
    const cards = csvImportRows
        .filter((row) => row.include && row.title)
        .map((row) => ({ title: row.title, status: row.status, tags: row.tags }));
    if (cards.length === 0) {
        importMessage.textContent = "インポートする行を選択してください。";
        return;
    }
    if (cards.some((card) => card.tags.length === 0)) {
        importMessage.textContent = "タグは1つ以上選択してください（未選択の行があります）。";
        return;
    }
    isImportingCsv = true;
    submitImportButton.disabled = true;
    importMessage.textContent = "カードを保存しています…";
    try {
        const result = await requestJson<{ imported: number; skipped: number }>("/api/cards/import", {
            method: "POST",
            body: JSON.stringify({ cards }),
        });
        await loadBoard();
        importDialog.close();
        setAppMessage(`${result.imported}件をインポートしました。重複のため${result.skipped}件をスキップしました。`);
    } catch (error) {
        importMessage.textContent = getUserMessage(error, "カードをインポートできませんでした。もう一度お試しください。");
    } finally {
        isImportingCsv = false;
        submitImportButton.disabled = csvImportRows.length === 0 || isImportingCsv;
    }
});

dismissImportButton.addEventListener("click", () => {
    importDialog.close();
});

document.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) {
        return;
    }
    const page = link.hash.slice(1);
    if (page !== "login" && page !== "recovery" && page !== "signup" && page !== "recovery-code") {
        return;
    }
    event.preventDefault();
    navigateAuthPage(page);
});

window.addEventListener("popstate", () => {
    showAuthPage(authPageFromHash());
});

requestRecoveryCode.addEventListener("submit", async (event: SubmitEvent) => {
    event.preventDefault();
    const email = new FormData(requestRecoveryCode).get("email");
    if (typeof email !== "string") {
        recoveryEntryMessage.textContent = "復旧用メールアドレスを入力してください。";
        return;
    }

    const submitButton = requestRecoveryCode.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) {
        submitButton.disabled = true;
    }
    recoveryEntryMessage.textContent = "復旧コードをメールで送信しています…";
    try {
        const result = await requestJson<{ message: string }>("/api/recovery/email-code", {
            method: "POST",
            body: JSON.stringify({ email }),
        });
        requestedRecoveryEmail = email.trim().toLowerCase();
        accountRecoveryForm.hidden = false;
        navigateAuthPage("recovery-code");
        recoveryCodeStatus.textContent = result.message;
        accountRecoveryForm.querySelector<HTMLInputElement>('input[name="recoveryCode"]')?.focus();
    } catch (error) {
        recoveryEntryMessage.textContent = getUserMessage(
            error,
            "復旧コードを送信できませんでした。メールアドレスを確認して、もう一度お試しください。",
        );
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

accountRecoveryForm.addEventListener("submit", async (event: SubmitEvent) => {
    event.preventDefault();
    const code = new FormData(accountRecoveryForm).get("recoveryCode");
    if (typeof code !== "string" || !requestedRecoveryEmail) {
        recoveryCodeStatus.textContent = "復旧用メールアドレスでコードを受信してから入力してください。";
        return;
    }

    const submitButton = accountRecoveryForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) {
        submitButton.disabled = true;
    }
    recoveryCodeStatus.textContent = "復旧コードを確認しています…";
    try {
        const recovery = await requestJson<{ context: string }>("/api/recovery/start", {
            method: "POST",
            body: JSON.stringify({ email: requestedRecoveryEmail, code }),
        });
        const result = await authClient.passkey.addPasskey({
            name: "復旧後のパスキー",
            context: recovery.context,
            createSession: true,
        });
        if (result.error) {
            console.error("Passkey recovery failed.", result.error);
            throw new UserFacingError("アカウントを復旧できませんでした。復旧コードを確認して、もう一度お試しください。");
        }
        accountRecoveryForm.reset();
        await loadBoard();
        requestedRecoveryEmail = "";
        requestRecoveryCode.reset();
        setAppMessage("アカウントを復旧しました。");
    } catch (error) {
        recoveryCodeStatus.textContent = getUserMessage(
            error,
            "アカウントを復旧できませんでした。復旧コードを確認して、もう一度お試しください。",
        );
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

interface RecoveryEmailStatus {
    email: string | null;
    pendingEmail: string | null;
    verified: boolean;
}

type RecoveryDialogState =
    | { mode: "loading" }
    | { mode: "error"; message: string }
    | { mode: "form"; status: RecoveryEmailStatus; draftEmail: string; message: string; submitting: boolean }
    | { mode: "pending"; email: string; justSent: boolean; message: string; previousStatus: RecoveryEmailStatus }
    | { mode: "verify"; message: string; verifying: boolean };

let recoveryDialogState: RecoveryDialogState = { mode: "loading" };

function createRecoveryHeading(text: string): HTMLHeadingElement {
    const heading = document.createElement("h2");
    heading.id = "recovery-dialog-heading";
    heading.textContent = text;
    return heading;
}

function createRecoveryMessage(text: string, isStatus = true): HTMLParagraphElement {
    const paragraph = document.createElement("p");
    if (isStatus) {
        paragraph.setAttribute("role", "status");
        paragraph.setAttribute("aria-live", "polite");
    }
    paragraph.textContent = text;
    return paragraph;
}

function createRecoveryCloseButton(label = "閉じる"): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => recoveryCodeModal.close());
    return button;
}

function renderRecoveryDialog(): void {
    const state = recoveryDialogState;
    const nodes: Node[] = [];

    if (state.mode === "loading") {
        nodes.push(
            createRecoveryHeading("アカウント復旧設定"),
            createRecoveryMessage("復旧用メールアドレスの状態を確認しています…"),
        );
        const actions = document.createElement("div");
        actions.className = "recovery-dialog-actions";
        actions.append(createRecoveryCloseButton());
        nodes.push(actions);
        recoveryDialogBody.replaceChildren(...nodes);
        return;
    }

    if (state.mode === "error") {
        nodes.push(
            createRecoveryHeading("アカウント復旧設定"),
            createRecoveryMessage(state.message),
        );
        const actions = document.createElement("div");
        actions.className = "recovery-dialog-actions";
        const retryButton = document.createElement("button");
        retryButton.type = "button";
        retryButton.className = "primary-action";
        retryButton.textContent = "再試行";
        retryButton.addEventListener("click", () => {
            void loadRecoveryEmailDialog();
        });
        actions.append(createRecoveryCloseButton(), retryButton);
        nodes.push(actions);
        recoveryDialogBody.replaceChildren(...nodes);
        return;
    }

    if (state.mode === "verify") {
        nodes.push(
            createRecoveryHeading("メールアドレスの確認"),
            createRecoveryMessage(state.message),
        );
        const actions = document.createElement("div");
        actions.className = "recovery-dialog-actions";
        const verifyButton = document.createElement("button");
        verifyButton.type = "button";
        verifyButton.className = "primary-action";
        verifyButton.disabled = state.verifying;
        verifyButton.textContent = state.verifying ? "確認中…" : "メールアドレスを確認する";
        verifyButton.addEventListener("click", () => {
            void handleVerifyRecoveryEmail();
        });
        actions.append(createRecoveryCloseButton(), verifyButton);
        nodes.push(actions);
        recoveryDialogBody.replaceChildren(...nodes);
        return;
    }

    if (state.mode === "pending") {
        nodes.push(
            createRecoveryHeading(state.justSent ? "確認メールを送信しました" : "メールアドレスの確認待ち"),
            createRecoveryMessage(state.message),
        );
        const card = document.createElement("div");
        card.className = "recovery-email-card";
        const emailLabel = document.createElement("span");
        emailLabel.className = "recovery-email-label";
        emailLabel.textContent = "送信先";
        const emailValue = document.createElement("strong");
        emailValue.className = "recovery-email-value";
        emailValue.textContent = state.email;
        card.append(emailLabel, emailValue);
        nodes.push(card);

        const note = document.createElement("p");
        note.className = "recovery-dialog-note";
        note.textContent = "届かない場合は迷惑メールフォルダをご確認のうえ、変更・再送をお試しください。";
        nodes.push(note);

        const actions = document.createElement("div");
        actions.className = "recovery-dialog-actions";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "変更・再送する";
        editButton.addEventListener("click", () => {
            recoveryDialogState = {
                mode: "form",
                status: state.previousStatus,
                draftEmail: state.email,
                message: "",
                submitting: false,
            };
            renderRecoveryDialog();
            recoveryDialogBody.querySelector<HTMLInputElement>('input[name="email"]')?.focus();
        });
        const closeButton = createRecoveryCloseButton();
        closeButton.className = "primary-action";
        actions.append(editButton, closeButton);
        nodes.push(actions);
        recoveryDialogBody.replaceChildren(...nodes);
        return;
    }

    // mode === "form"
    nodes.push(createRecoveryHeading("アカウント復旧設定"));
    if (state.message) {
        nodes.push(createRecoveryMessage(state.message));
    }
    const statusText = state.status.verified && state.status.email
        ? `確認済み: ${state.status.email}`
        : "復旧用メールアドレスは未登録です。";
    const statusLine = document.createElement("p");
    statusLine.className = "recovery-dialog-status";
    statusLine.textContent = statusText;
    nodes.push(statusLine);

    const form = document.createElement("form");
    form.id = "recovery-email-form";
    const label = document.createElement("label");
    label.textContent = "復旧用メールアドレス";
    const input = document.createElement("input");
    input.name = "email";
    input.type = "email";
    input.maxLength = 254;
    input.autocomplete = "email";
    input.required = true;
    input.value = state.draftEmail;
    input.disabled = state.submitting;
    label.append(input);
    form.append(label);

    const actions = document.createElement("div");
    actions.className = "recovery-dialog-actions";
    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.className = "primary-action";
    submitButton.disabled = state.submitting;
    submitButton.textContent = state.submitting ? "送信中…" : "確認メールを送信";
    actions.append(createRecoveryCloseButton(), submitButton);
    form.append(actions);

    form.addEventListener("submit", (event: SubmitEvent) => {
        event.preventDefault();
        void handleSubmitRecoveryEmail(input.value);
    });

    nodes.push(form);
    recoveryDialogBody.replaceChildren(...nodes);
}

async function loadRecoveryEmailDialog(): Promise<void> {
    recoveryDialogState = { mode: "loading" };
    renderRecoveryDialog();
    try {
        const status = await requestJson<RecoveryEmailStatus>("/api/recovery-email");
        if (status.pendingEmail) {
            recoveryDialogState = {
                mode: "pending",
                email: status.pendingEmail,
                justSent: false,
                message: "確認メールを送信済みです。メール内のリンクを開いて登録を完了してください。",
                previousStatus: status,
            };
        } else {
            recoveryDialogState = {
                mode: "form",
                status,
                draftEmail: status.email ?? "",
                message: "",
                submitting: false,
            };
        }
    } catch (error) {
        recoveryDialogState = {
            mode: "error",
            message: getUserMessage(
                error,
                "復旧用メールアドレスの状態を確認できませんでした。もう一度お試しください。",
            ),
        };
    }
    renderRecoveryDialog();
}

async function handleSubmitRecoveryEmail(rawEmail: string): Promise<void> {
    if (recoveryDialogState.mode !== "form") {
        return;
    }
    const previousStatus = recoveryDialogState.status;
    const trimmedEmail = rawEmail.trim();
    if (!trimmedEmail) {
        recoveryDialogState = {
            ...recoveryDialogState,
            draftEmail: rawEmail,
            message: "復旧用メールアドレスを入力してください。",
        };
        renderRecoveryDialog();
        return;
    }
    recoveryDialogState = {
        ...recoveryDialogState,
        draftEmail: trimmedEmail,
        message: "確認メールを送信しています…",
        submitting: true,
    };
    renderRecoveryDialog();
    try {
        const result = await requestJson<{ message: string }>("/api/recovery-email", {
            method: "POST",
            body: JSON.stringify({ email: trimmedEmail }),
        });
        recoveryDialogState = {
            mode: "pending",
            email: trimmedEmail.toLowerCase(),
            justSent: true,
            message: result.message,
            previousStatus: {
                ...previousStatus,
                pendingEmail: trimmedEmail.toLowerCase(),
            },
        };
    } catch (error) {
        recoveryDialogState = {
            mode: "form",
            status: previousStatus,
            draftEmail: trimmedEmail,
            message: getUserMessage(
                error,
                "確認メールを送信できませんでした。時間をおいてもう一度お試しください。",
            ),
            submitting: false,
        };
    }
    renderRecoveryDialog();
}

async function handleVerifyRecoveryEmail(): Promise<void> {
    if (!pendingRecoveryEmailToken) {
        recoveryDialogState = {
            mode: "verify",
            message: "確認リンクが無効か、期限切れです。",
            verifying: false,
        };
        renderRecoveryDialog();
        return;
    }
    recoveryDialogState = {
        mode: "verify",
        message: "メールアドレスを確認しています…",
        verifying: true,
    };
    renderRecoveryDialog();
    try {
        const result = await requestJson<{ success: boolean; email: string }>("/api/recovery-email/verify", {
            method: "POST",
            body: JSON.stringify({ token: pendingRecoveryEmailToken }),
        });
        pendingRecoveryEmailToken = null;
        recoveryCodeModal.close();
        emailConfirmedMessage.textContent = `確認済み: ${result.email}`;
        emailConfirmedDialog.showModal();
    } catch (error) {
        recoveryDialogState = {
            mode: "verify",
            message: getUserMessage(
                error,
                "メールアドレスを確認できませんでした。もう一度お試しください。",
            ),
            verifying: false,
        };
        renderRecoveryDialog();
    }
}

openRecoveryDialogButton.addEventListener("click", () => {
    if (pendingRecoveryEmailToken) {
        recoveryDialogState = {
            mode: "verify",
            message: "メール内のリンクを開きました。下のボタンから確認を完了してください。",
            verifying: false,
        };
        renderRecoveryDialog();
        if (!recoveryCodeModal.open) {
            recoveryCodeModal.showModal();
        }
        return;
    }
    if (!recoveryCodeModal.open) {
        recoveryCodeModal.showModal();
    }
    void loadRecoveryEmailDialog();
});

recoveryCodeModal.addEventListener("close", () => {
    if (pendingRecoveryEmailToken) {
        pendingRecoveryEmailToken = null;
    }
});
dismissEmailConfirmedButton.addEventListener("click", () => emailConfirmedDialog.close());

setupForm.addEventListener("submit", async (event: SubmitEvent) => {
    event.preventDefault();
    const name = new FormData(setupForm).get("name");
    if (typeof name !== "string") {
        newAccountMessage.textContent = "表示名を入力してください。";
        return;
    }

    const submitButton = setupForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) {
        submitButton.disabled = true;
    }
    newAccountMessage.textContent = "パスキーを登録しています…";
    try {
        const registration = await requestJson<{ context: string }>("/api/registration/context", {
            method: "POST",
            body: JSON.stringify({ name }),
        });
        const result = await authClient.passkey.addPasskey({
            name: `${name.trim()} のパスキー`,
            context: registration.context,
            createSession: true,
        });
        if (result.error) {
            console.error("Passkey registration failed.", result.error);
            throw new UserFacingError("パスキーを登録できませんでした。端末の画面で確認して、もう一度お試しください。");
        }
        setupForm.reset();
        await loadBoard();
    } catch (error) {
        newAccountMessage.textContent = getUserMessage(
            error,
            "パスキーを登録できませんでした。端末の画面で確認して、もう一度お試しください。",
        );
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

toastRegion.addEventListener("click", () => setAppMessage(""));

logOutButton.addEventListener("click", () => {
    if (!signOutModal.open) {
        signOutModal.showModal();
        cancelSignOut.focus();
    }
});

cancelSignOut.addEventListener("click", () => signOutModal.close());

confirmSignOut.addEventListener("click", async () => {
    if (confirmSignOut.disabled) {
        return;
    }
    confirmSignOut.disabled = true;
    cancelSignOut.disabled = true;
    confirmSignOut.textContent = "ログアウトしています…";
    try {
        const result = await authClient.signOut();
        if (result.error) {
            console.error("Sign out failed.", result.error);
            throw new UserFacingError("ログアウトできませんでした。もう一度お試しください。");
        }
        if (signOutModal.open) {
            signOutModal.close();
        }
        showSignIn("ログアウトしました。");
    } catch (error) {
        if (signOutModal.open) {
            signOutModal.close();
        }
        setAppMessage(getUserMessage(error, "ログアウトできませんでした。もう一度お試しください。"), "error");
    } finally {
        confirmSignOut.disabled = false;
        cancelSignOut.disabled = false;
        confirmSignOut.textContent = "ログアウト";
    }
});

signOutModal.addEventListener("close", () => {
    if (confirmSignOut.disabled) {
        return;
    }
    cancelSignOut.disabled = false;
    confirmSignOut.textContent = "ログアウト";
});

deleteAccountAction.addEventListener("click", () => {
    deleteAccountCheckbox.checked = false;
    deleteAccountCheckbox.disabled = false;
    cancelDeleteAccount.disabled = false;
    confirmDeleteAccount.disabled = true;
    confirmDeleteAccount.textContent = "アカウントを完全に削除";
    deleteAccountStatus.textContent = "";
    if (!deleteAccountModal.open) {
        deleteAccountModal.showModal();
        deleteAccountCheckbox.focus();
    }
});

deleteAccountCheckbox.addEventListener("change", () => {
    if (confirmDeleteAccount.dataset.busy === "true") {
        return;
    }
    confirmDeleteAccount.disabled = !deleteAccountCheckbox.checked;
    if (!deleteAccountCheckbox.checked) {
        deleteAccountStatus.textContent = "";
    }
});

cancelDeleteAccount.addEventListener("click", () => deleteAccountModal.close());

confirmDeleteAccount.addEventListener("click", async () => {
    if (confirmDeleteAccount.disabled || !deleteAccountCheckbox.checked) {
        return;
    }
    confirmDeleteAccount.dataset.busy = "true";
    deleteAccountCheckbox.disabled = true;
    cancelDeleteAccount.disabled = true;
    confirmDeleteAccount.disabled = true;
    confirmDeleteAccount.textContent = "削除しています…";
    deleteAccountStatus.textContent = "アカウントを削除しています…";
    try {
        await requestJson<{ success: boolean }>("/api/account", {
            method: "DELETE",
            body: JSON.stringify({ confirmation: "delete" }),
        });
        try {
            await authClient.signOut();
        } catch (error) {
            console.error("Sign out after account deletion failed.", error);
        }
        if (deleteAccountModal.open) {
            deleteAccountModal.close();
        }
        currentCards = [];
        deleteAccountStatus.textContent = "";
        showSignIn("アカウントを削除しました。");
    } catch (error) {
        deleteAccountStatus.textContent = getUserMessage(
            error,
            "アカウントを削除できませんでした。時間をおいて、もう一度お試しください。",
        );
    } finally {
        deleteAccountCheckbox.disabled = false;
        cancelDeleteAccount.disabled = false;
        confirmDeleteAccount.textContent = "アカウントを完全に削除";
        if (deleteAccountModal.open) {
            confirmDeleteAccount.disabled = !deleteAccountCheckbox.checked;
        }
        confirmDeleteAccount.dataset.busy = "false";
    }
});

deleteAccountModal.addEventListener("close", () => {
    if (confirmDeleteAccount.dataset.busy === "true") {
        return;
    }
    deleteAccountStatus.textContent = "";
    deleteAccountCheckbox.disabled = false;
    cancelDeleteAccount.disabled = false;
    confirmDeleteAccount.disabled = true;
    confirmDeleteAccount.textContent = "アカウントを完全に削除";
});

manageAccountIconButton.addEventListener("click", () => {
    if (document.body.classList.contains("is-authenticated")) {
        openAccountIconDialog();
    }
});

accountIconFileInput.addEventListener("change", async () => {
    const file = accountIconFileInput.files?.[0];
    if (!file) {
        clearPendingAccountIcon();
        refreshAccountIconDialog();
        return;
    }

    accountIconProcessing = true;
    saveAccountIconButton.disabled = true;
    removeAccountIconButton.disabled = !activeAccountIconDataUrl;
    accountIconMessage.textContent = "画像を整えています…";

    try {
        const processed = await prepareAccountIcon(file);
        setPendingAccountIcon(processed);
    } catch (error) {
        clearPendingAccountIcon();
        refreshAccountIconDialog();
        accountIconMessage.textContent = getUserMessage(error, "画像をアイコンにできませんでした。別の画像を試してください。");
        accountIconFileInput.value = "";
    } finally {
        accountIconProcessing = false;
        if (accountIconDialog.open) {
            refreshAccountIconDialog();
        }
    }
});

saveAccountIconButton.addEventListener("click", async () => {
    if (accountIconRequestInFlight || accountIconProcessing || !pendingAccountIcon) {
        return;
    }

    accountIconRequestInFlight = true;
    saveAccountIconButton.disabled = true;
    removeAccountIconButton.disabled = true;
    accountIconMessage.textContent = "アイコンを保存しています…";

    try {
        const result = await uploadPendingAccountIcon();
        activeAccountIconDataUrl = result.dataUrl;
        renderHeaderAccount();
        clearPendingAccountIcon();
        accountIconFileInput.value = "";
        if (accountIconDialog.open) {
            refreshAccountIconDialog();
        }
        setAppMessage("アイコンを保存しました。");
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            showSignIn(getUserMessage(error, "ログインし直してから、もう一度お試しください。"));
            return;
        }
        if (accountIconDialog.open) {
            accountIconMessage.textContent = getUserMessage(
                error,
                "アイコンを保存できませんでした。時間をおいて、もう一度お試しください。",
            );
        }
        setAppMessage(getUserMessage(error, "アイコンを保存できませんでした。もう一度お試しください。"), "error");
        if (accountIconDialog.open) {
            refreshAccountIconDialog();
        }
    } finally {
        accountIconRequestInFlight = false;
        if (document.body.classList.contains("is-authenticated") && accountIconDialog.open) {
            refreshAccountIconDialog();
        }
    }
});

removeAccountIconButton.addEventListener("click", async () => {
    if (accountIconRequestInFlight || accountIconProcessing || !activeAccountIconDataUrl) {
        return;
    }

    accountIconRequestInFlight = true;
    saveAccountIconButton.disabled = true;
    removeAccountIconButton.disabled = true;
    accountIconMessage.textContent = "アイコンを削除しています…";

    try {
        await removeSavedAccountIcon();
        clearPendingAccountIcon();
        activeAccountIconDataUrl = "";
        renderHeaderAccount();
        if (accountIconDialog.open) {
            refreshAccountIconDialog();
        }
        setAppMessage("アイコンを削除しました。");
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            showSignIn(getUserMessage(error, "ログインし直してから、もう一度お試しください。"));
            return;
        }
        if (accountIconDialog.open) {
            accountIconMessage.textContent = getUserMessage(
                error,
                "アイコンを削除できませんでした。時間をおいて、もう一度お試しください。",
            );
        }
        setAppMessage(getUserMessage(error, "アイコンを削除できませんでした。もう一度お試しください。"), "error");
        if (accountIconDialog.open) {
            refreshAccountIconDialog();
        }
    } finally {
        accountIconRequestInFlight = false;
        if (document.body.classList.contains("is-authenticated") && accountIconDialog.open) {
            refreshAccountIconDialog();
        }
    }
});

closeAccountIconDialogButton.addEventListener("click", () => accountIconDialog.close());
accountIconDialog.addEventListener("close", () => {
    clearPendingAccountIcon();
    accountIconFileInput.value = "";
});

const shareTokenPattern = /^[0-9a-f]{32}$/i;

function normalizeShareToken(value: unknown): string | null {
    if (typeof value !== "string") {
        return null;
    }
    const token = value.trim().toLowerCase();
    return shareTokenPattern.test(token) ? token : null;
}

function shareEmbedUrl(token: string): string {
    return `${location.origin}/embed/${encodeURIComponent(token)}`;
}

function shareIframeCode(token: string): string {
    const url = shareEmbedUrl(token);
    return `<iframe src="${url}" title="Medikan 共有中のカンバン" loading="lazy" style="border:0;width:100%;height:100%;min-height:520px"></iframe>`;
}

async function copyTextToClipboard(value: string): Promise<boolean> {
    if (!value) {
        return false;
    }

    try {
        await navigator.clipboard?.writeText(value);
        return true;
    } catch {
        // Some browsers only allow copying through a selectable element.
    }

    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let copied = false;
    try {
        copied = document.execCommand("copy");
    } catch {
        copied = false;
    } finally {
        area.remove();
    }
    return copied;
}

function renderShareLinkDialog(message = ""): void {
    shareLinkMessage.textContent = message;

    const authenticated = document.body.classList.contains("is-authenticated");
    const hasToken = Boolean(currentShareToken && normalizeShareToken(currentShareToken));
    if (hasToken && currentShareToken) {
        shareLinkUrl.textContent = shareEmbedUrl(currentShareToken);
    }

    shareLinkRow.hidden = !hasToken;
    deleteShareLinkButton.hidden = !hasToken;
    createShareLinkButton.textContent = hasToken ? "リンクを作り直す" : "共有リンクをつくる";

    const controlsDisabled = shareLinkRequestInFlight || !authenticated;
    copyShareLinkUrlButton.disabled = controlsDisabled || !hasToken;
    copyShareIframeCodeButton.disabled = controlsDisabled || !hasToken;
    deleteShareLinkButton.disabled = controlsDisabled || !hasToken;
    createShareLinkButton.disabled = controlsDisabled;
}

function openShareLinkDialog(): void {
    if (!document.body.classList.contains("is-authenticated")) {
        showSignIn();
        return;
    }

    renderShareLinkDialog("読み込んでいます…");
    if (!shareLinkDialog.open) {
        shareLinkDialog.showModal();
    }
    void loadShareLinkState();
}

async function loadShareLinkState(): Promise<void> {
    if (shareLinkRequestInFlight || !document.body.classList.contains("is-authenticated")) {
        return;
    }

    shareLinkRequestInFlight = true;
    renderShareLinkDialog("確認しています…");
    let nextMessage = "";
    let shouldRender = true;

    try {
        const result = await requestJson<ShareLinkResponse>("/api/share/link");
        currentShareToken = normalizeShareToken(result.token);
        nextMessage = currentShareToken ? "現在のリンクです。" : "";
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            shouldRender = false;
            showSignIn(getUserMessage(error, "ログインし直してから、もう一度お試しください。"));
            return;
        }

        nextMessage = getUserMessage(
            error,
            "共有リンクの状態を確認できませんでした。時間をおいて、もう一度お試しください。",
        );
    } finally {
        shareLinkRequestInFlight = false;
        if (shouldRender) {
            renderShareLinkDialog(nextMessage);
        }
    }
}

async function runShareLinkAction(action: "create" | "delete"): Promise<void> {
    if (shareLinkRequestInFlight || !document.body.classList.contains("is-authenticated")) {
        return;
    }

    const replacing = action === "create" && Boolean(currentShareToken);
    const statusText = action === "create"
        ? replacing ? "新しいリンクを作っています…" : "共有リンクをつくっています…"
        : "削除しています…";

    shareLinkRequestInFlight = true;
    renderShareLinkDialog(statusText);
    let nextMessage = "";
    let shouldRender = true;

    try {
        if (action === "create") {
            const result = await requestJson<ShareLinkResponse>("/api/share/link", { method: "POST" });
            currentShareToken = normalizeShareToken(result.token);
            nextMessage = currentShareToken
                ? replacing
                    ? "作り直しました。前のURLでも開けなくなります。"
                    : "共有リンクがつくれました。"
                : "リンクを作成できませんでしたが、もう一度お試しください。";
        } else {
            await requestJson<{ success?: boolean }>("/api/share/link", { method: "DELETE" });
            currentShareToken = null;
            nextMessage = "削除しました。このURLでの閲覧はできなくなります。";
        }
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            shouldRender = false;
            showSignIn(getUserMessage(error, "ログインし直してから、もう一度お試しください。"));
            return;
        }

        nextMessage = getUserMessage(
            error,
            action === "create"
                ? "共有リンクを作成できませんでした。時間をおいて、もう一度お試しください。"
                : "共有リンクを削除できませんでした。時間をおいて、もう一度お試しください。",
        );
    } finally {
        shareLinkRequestInFlight = false;
        if (shouldRender) {
            renderShareLinkDialog(nextMessage);
        }
    }
}

async function copyShareLinkValue(kind: "url" | "iframe"): Promise<void> {
    const token = normalizeShareToken(currentShareToken);
    if (!token) {
        renderShareLinkDialog("コピーできるリンクがありません。");
        return;
    }

    const value = kind === "url" ? shareEmbedUrl(token) : shareIframeCode(token);
    const copied = await copyTextToClipboard(value);
    renderShareLinkDialog(
        copied
            ? kind === "url" ? "リンクをコピーしました。" : "埋め込み用のコードをコピーしました。"
            : "コピーできませんでした。表示されているURLを選択してご利用ください。",
    );
}

manageShareLinkButton.addEventListener("click", () => openShareLinkDialog());
createShareLinkButton.addEventListener("click", () => void runShareLinkAction("create"));
deleteShareLinkButton.addEventListener("click", () => void runShareLinkAction("delete"));
copyShareLinkUrlButton.addEventListener("click", () => void copyShareLinkValue("url"));
copyShareIframeCodeButton.addEventListener("click", () => void copyShareLinkValue("iframe"));
closeShareLinkDialogButton.addEventListener("click", () => shareLinkDialog.close());
shareLinkDialog.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.target === shareLinkDialog) {
        shareLinkDialog.close();
    }
});

tableFilterToggle.addEventListener("click", () => {
    const nextOpen = !tableFilterOpen;
    applyTableFilterOpen(nextOpen);
    rememberTableFilterOpen(nextOpen);
});

columnNav.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const button = target.closest<HTMLButtonElement>("button[data-status]");
    const status = button?.dataset.status;
    if (!isSupportedColumnStatus(status)) {
        return;
    }
    setActiveColumn(status, "none");
});

document.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.defaultPrevented || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
        return;
    }
    if (!columnNavigationVisible() || document.querySelector("dialog[open]")) {
        return;
    }

    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, select, textarea, button, a, [contenteditable="true"]')) {
        return;
    }

    event.preventDefault();
    moveAdjacentColumn(event.key === "ArrowRight" ? 1 : -1);
});

accountMenuButton.addEventListener("click", () => {
    if (performance.now() < ignoreAccountMenuToggleUntil) {
        return;
    }
    if (accountMenuDialog.open) {
        closeAccountMenu();
    } else {
        openAccountMenu();
    }
});

accountMenuDialog.addEventListener("pointerdown", (event: PointerEvent) => {
    if (accountMenuOpen && event.target === accountMenuDialog) {
        closeAccountMenu(true);
    }
});

accountMenuDialog.addEventListener("close", () => {
    resetAccountMenuPresentation(document.body.classList.contains("is-authenticated"));
});

accountMenuDialog.addEventListener("click", (event: MouseEvent) => {
    if (suppressAccountMenuActionClick) {
        return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const action = target.closest<HTMLButtonElement>(".account-menu-action");
    if (!action || !accountMenuDialog.contains(action)) {
        return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
    closeAccountMenu(true);
    suppressAccountMenuActionClick = true;
    window.setTimeout(() => {
        try {
            action.click();
        } finally {
            suppressAccountMenuActionClick = false;
        }
    }, 0);
}, true);

{
    let activeTouchGesture: {
        pointerId: number;
        startX: number;
        startY: number;
        axis: "none" | "x" | "y";
        consumed: boolean;
    } | null = null;

    const resetTouchGesture = (): void => {
        activeTouchGesture = null;
    };

    pageBoard.addEventListener("pointerdown", (event: PointerEvent) => {
        if (event.pointerType !== "touch" || event.isPrimary === false || !columnNavigationVisible()) {
            return;
        }
        if (document.querySelector("dialog[open]")) {
            return;
        }

        const target = event.target;
        if (target instanceof Element && target.closest('input, select, textarea, button, a, form')) {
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
            ignoreBoardClickUntil = performance.now() + 300;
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
}

const syncResponsiveInterface = (): void => {
    updateColumnNavigationVisibility();
    if (accountMenuOpen) {
        positionAccountMenu();
    }
};

window.addEventListener("resize", syncResponsiveInterface);
compactLayout.addEventListener("change", () => {
    syncResponsiveInterface();
    if (document.body.classList.contains("is-authenticated")) {
        initializeTableFilterOpenState();
    }
});

void checkAuthentication();
showAuthPage(authPageFromHash());
if (pendingRecoveryEmailToken) {
    recoveryDialogState = {
        mode: "verify",
        message: "メール内のリンクを開きました。下のボタンから確認を完了してください。",
        verifying: false,
    };
    renderRecoveryDialog();
    recoveryCodeModal.showModal();
}