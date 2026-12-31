import { authClient } from "./auth-client";

const board = document.querySelector<HTMLElement>(".kanban-board");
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
const accountName = document.querySelector<HTMLElement>("#account-name");
const signOutButton = document.querySelector<HTMLButtonElement>("#sign-out");
const toggleViewButton = document.querySelector<HTMLButtonElement>("#toggle-view");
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
const clearTableFiltersButton = document.querySelector<HTMLButtonElement>("#clear-table-filters");
const tableResultCount = document.querySelector<HTMLOutputElement>("#table-result-count");
const tableRows = document.querySelector<HTMLTableSectionElement>("#table-rows");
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
const recoveryDialogMessage = document.querySelector<HTMLElement>("#recovery-dialog-message");
const recoveryEmailStatus = document.querySelector<HTMLElement>("#recovery-email-status");
const recoveryEmailForm = document.querySelector<HTMLFormElement>("#recovery-email-form");
const confirmRecoveryEmailButton = document.querySelector<HTMLButtonElement>("#confirm-recovery-email");
const closeRecoveryDialogButton = document.querySelector<HTMLButtonElement>("#close-recovery-dialog");
const recoveryEmailConfirmedDialog = document.querySelector<HTMLDialogElement>("#recovery-email-confirmed-dialog");
const recoveryEmailConfirmedMessage = document.querySelector<HTMLElement>("#recovery-email-confirmed-message");
const closeRecoveryEmailConfirmedButton = document.querySelector<HTMLButtonElement>("#close-recovery-email-confirmed");
const appToast = document.querySelector<HTMLElement>("#app-toast");
const mobileBoardHint = document.querySelector<HTMLElement>(".mobile-board-hint");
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
interface CardsResponse {
    user: { id: string; name: string };
    cards: CardData[];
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

if (!board || !authPanel || !authMessage || !recoveryRequestPanel || !recoveryRequestMessage ||
    !signupPanel || !signupMessage || !signupLink || !registrationForm || !recoveryCodePanel ||
    !recoveryCodeMessage || !recoveryForm || !requestRecoveryCodeForm || !loginButton ||
    !accountBar || !accountName || !signOutButton || !manageRecoveryEmailButton || !recoveryDialog ||
    !toggleViewButton || !tableView || !tableStatusFilter || !tableSearch ||
    !tableTagFilters || !clearTableFiltersButton || !tableResultCount || !tableRows ||
    !cardEditorDialog || !cardEditorForm || !cardEditorFields || !cardEditorActions ||
    !cardEditorTitle || !cardEditorStatus || !cardEditorTags || !cardEditorMessage ||
    !deleteCardButton || !cardDeleteConfirmation || !cardDeleteTitle ||
    !confirmDeleteCardButton || !cancelDeleteCardButton || !closeCardEditorButton ||
    !recoveryDialogMessage || !recoveryEmailStatus || !recoveryEmailForm ||
    !confirmRecoveryEmailButton || !closeRecoveryDialogButton || !recoveryEmailConfirmedDialog ||
    !recoveryEmailConfirmedMessage || !closeRecoveryEmailConfirmedButton || !appToast || !mobileBoardHint ||
    !exportCsvButton || !openCsvImportButton || !csvImportDialog || !csvFileInput ||
    !csvColumnMapping || !csvImportMessage || !csvPreview ||
    !submitCsvImportButton || !closeCsvImportButton ||
    !signOutDialog || !cancelSignOutButton || !confirmSignOutButton ||
    !deleteAccountButton || !deleteAccountDialog || !deleteAccountAcknowledge ||
    !deleteAccountMessage || !cancelDeleteAccountButton || !confirmDeleteAccountButton) {
    throw new Error("The application is missing required page elements.");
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
const userName = accountName;
const logOutButton = signOutButton;
const viewSwitcher = toggleViewButton;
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
const recoveryStatusMessage = recoveryDialogMessage;
const recoveryEmailStatusMessage = recoveryEmailStatus;
const manageRecoveryEmailForm = recoveryEmailForm;
const verifyRecoveryEmailButton = confirmRecoveryEmailButton;
const dismissRecoveryDialogButton = closeRecoveryDialogButton;
const emailConfirmedDialog = recoveryEmailConfirmedDialog;
const emailConfirmedMessage = recoveryEmailConfirmedMessage;
const dismissEmailConfirmedButton = closeRecoveryEmailConfirmedButton;
const toastRegion = appToast;
const boardSwipeHint = mobileBoardHint;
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

function setBoardView(view: BoardView): void {
    const isKanban = view === "kanban";
    pageBoard.hidden = !isKanban;
    boardSwipeHint.hidden = !isKanban;
    cardTableView.hidden = isKanban;
    viewSwitcher.textContent = isKanban ? "表" : "カ";
    const nextViewLabel = isKanban ? "表形式に切り替え" : "カンバンに切り替え";
    viewSwitcher.setAttribute("aria-label", nextViewLabel);
    viewSwitcher.title = nextViewLabel;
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

function showSignIn(message = ""): void {
    document.body.classList.remove("is-authenticated");
    showAuthPage(authPageFromHash());
    userBar.hidden = true;
    pageBoard.hidden = true;
    cardTableView.hidden = true;
    boardSwipeHint.hidden = true;
    pageBoard.querySelectorAll<HTMLElement>("section[data-status]").forEach((section) => {
        section.hidden = true;
    });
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

function renderCardTable(): void {
    const status = cardTableStatusFilter.value;
    const search = cardTableSearch.value.trim().toLocaleLowerCase();
    const selectedTags = Array.from(
        cardTableTagFilters.querySelectorAll<HTMLInputElement>('input[name="filter-tag"]:checked'),
        (checkbox) => checkbox.value,
    );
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
    boardSwipeHint.hidden = false;
    userBar.hidden = false;
    document.body.classList.add("is-authenticated");
    userName.textContent = result.user.name;
    newAccountMessage.textContent = "";
    setAuthMessage("");
    if (location.hash) {
        history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
    setAppMessage("");
    setBoardView("kanban");
    renderBoardCards(result.cards);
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
        destination.scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
            block: "nearest",
            inline: "start",
        });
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

viewSwitcher.addEventListener("click", () => {
    setBoardView(pageBoard.hidden ? "kanban" : "table");
});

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

openRecoveryDialogButton.addEventListener("click", async () => {
    recoveryStatusMessage.textContent = "復旧コードの状態を確認しています…";
    recoveryEmailStatusMessage.textContent = "";
    manageRecoveryEmailForm.hidden = Boolean(pendingRecoveryEmailToken);
    verifyRecoveryEmailButton.hidden = !pendingRecoveryEmailToken;
    if (!recoveryCodeModal.open) {
        recoveryCodeModal.showModal();
    }
    try {
        const status = await requestJson<{
            email: string | null;
            pendingEmail: string | null;
            verified: boolean;
        }>("/api/recovery-email");
        const emailInput = manageRecoveryEmailForm.querySelector<HTMLInputElement>('input[name="email"]');
        if (!emailInput) {
            throw new Error("復旧用メールアドレスの入力欄がありません。");
        }
        emailInput.value = status.pendingEmail ?? status.email ?? "";
        recoveryEmailStatusMessage.textContent = status.verified
            ? `確認済み: ${status.email}`
            : status.pendingEmail
                ? `確認待ち: ${status.pendingEmail}`
                : "復旧用メールアドレスは未登録です。";
        recoveryStatusMessage.textContent = "";
    } catch (error) {
        recoveryStatusMessage.textContent = getUserMessage(
            error,
            "復旧用メールアドレスの状態を確認できませんでした。もう一度お試しください。",
        );
    }
});

manageRecoveryEmailForm.addEventListener("submit", async (event: SubmitEvent) => {
    event.preventDefault();
    const email = new FormData(manageRecoveryEmailForm).get("email");
    if (typeof email !== "string") {
        recoveryStatusMessage.textContent = "復旧用メールアドレスを入力してください。";
        return;
    }
    const submitButton = manageRecoveryEmailForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) {
        submitButton.disabled = true;
    }
    recoveryStatusMessage.textContent = "確認メールを送信しています…";
    try {
        const result = await requestJson<{ message: string }>("/api/recovery-email", {
            method: "POST",
            body: JSON.stringify({ email }),
        });
        recoveryStatusMessage.textContent = result.message;
        recoveryEmailStatusMessage.textContent = `確認待ち: ${email.trim()}`;
    } catch (error) {
        recoveryStatusMessage.textContent = getUserMessage(
            error,
            "確認メールを送信できませんでした。時間をおいてもう一度お試しください。",
        );
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

verifyRecoveryEmailButton.addEventListener("click", async () => {
    if (!pendingRecoveryEmailToken) {
        recoveryStatusMessage.textContent = "確認リンクが無効か、期限切れです。";
        return;
    }
    verifyRecoveryEmailButton.disabled = true;
    recoveryStatusMessage.textContent = "メールアドレスを確認しています…";
    try {
        const result = await requestJson<{ success: boolean; email: string }>("/api/recovery-email/verify", {
            method: "POST",
            body: JSON.stringify({ token: pendingRecoveryEmailToken }),
        });
        pendingRecoveryEmailToken = null;
        verifyRecoveryEmailButton.hidden = true;
        manageRecoveryEmailForm.hidden = false;
        recoveryCodeModal.close();
        emailConfirmedMessage.textContent = `確認済み: ${result.email}`;
        emailConfirmedDialog.showModal();
    } catch (error) {
        recoveryStatusMessage.textContent = getUserMessage(
            error,
            "メールアドレスを確認できませんでした。もう一度お試しください。",
        );
    } finally {
        verifyRecoveryEmailButton.disabled = false;
    }
});

dismissRecoveryDialogButton.addEventListener("click", () => recoveryCodeModal.close());
recoveryCodeModal.addEventListener("close", () => {
    if (pendingRecoveryEmailToken) {
        pendingRecoveryEmailToken = null;
        manageRecoveryEmailForm.hidden = false;
        verifyRecoveryEmailButton.hidden = true;
        recoveryStatusMessage.textContent = "";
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
        userName.textContent = "";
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

void checkAuthentication();
showAuthPage(authPageFromHash());
if (pendingRecoveryEmailToken) {
    recoveryEmailStatusMessage.textContent = "メール内のリンクを開きました。確認を完了してください。";
    recoveryStatusMessage.textContent = "";
    manageRecoveryEmailForm.hidden = true;
    verifyRecoveryEmailButton.hidden = false;
    recoveryCodeModal.showModal();
}