export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

type QueryValue = string | number | boolean | null | undefined;

interface ApiOptions extends Omit<RequestInit, "body"> {
  query?: Record<string, QueryValue>;
  json?: unknown;
  body?: BodyInit;
}

const KNOWN_ERRORS: Record<string, string> = {
  "User not found.": "Неверный email или пароль.",
  "Wrong password.": "Неверный email или пароль.",
  "Invalid credentials.": "Неверный email или пароль.",
  "Employee is not in pending status.": "Заявка уже рассмотрена.",
  "Too Many Attempts.": "Слишком много попыток. Подождите минуту и попробуйте снова.",
  "Employee not found.": "Сотрудник не найден.",
  "Document not found.": "Документ не найден.",
  "Vehicle not found.": "Транспортное средство не найдено.",
  "Location not found.": "Локация не найдена.",
  "Unauthorized action.": "Недостаточно прав для выполнения действия.",
  "Something went wrong. Try again.": "Что-то пошло не так. Попробуйте ещё раз.",
};

const VALIDATION_PATTERNS: [RegExp, string][] = [
  [/has already been taken/i, "Значение уже используется."],
  [/is required/i, "Обязательное поле."],
  [/must be a valid email/i, "Некорректный email."],
  [/Belarusian mobile phone/i, "Некорректный белорусский номер телефона."],
  [/selected .* is invalid/i, "Недопустимое значение."],
  [/must be an integer/i, "Должно быть целым числом."],
  [/must match the format/i, "Некорректный формат даты."],
  [/must be a file/i, "Выберите файл."],
];

export function translateMessage(message: string): string {
  if (KNOWN_ERRORS[message]) return KNOWN_ERRORS[message];
  for (const [pattern, ru] of VALIDATION_PATTERNS) {
    if (pattern.test(message)) return ru;
  }
  return message;
}

function statusMessage(status: number): string {
  switch (status) {
    case 401:
      return "Сессия истекла. Войдите снова.";
    case 403:
      return "Недостаточно прав для выполнения действия.";
    case 404:
      return "Запись не найдена.";
    case 422:
      return "Проверьте правильность заполнения полей.";
    case 429:
      return "Слишком много попыток. Подождите минуту и попробуйте снова.";
    default:
      return status >= 500 ? "Ошибка сервера. Попробуйте позже." : "Не удалось выполнить запрос.";
  }
}

export function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "" || value === false) continue;
    params.set(key, value === true ? "1" : String(value));
  }
  const qs = params.toString();
  return `/api/backend/${path.replace(/^\//, "")}${qs ? `?${qs}` : ""}`;
}

export async function apiRaw(path: string, { query, json, headers, ...init }: ApiOptions = {}) {
  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : init.body,
  });

  if (response.status === 401 && typeof window !== "undefined") {
    const next = encodeURIComponent(window.location.pathname);
    // Full reload on purpose: drops all cached data of the expired session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/internal/login?next=${next}`;
  }

  if (!response.ok) {
    let data: { error?: string; message?: string; errors?: Record<string, string[]> } = {};
    try {
      data = await response.json();
    } catch {}
    const raw = data.error ?? (response.status === 422 ? undefined : data.message);
    const errors = Object.fromEntries(
      Object.entries(data.errors ?? {}).map(([field, messages]) => [field, messages.map(translateMessage)]),
    );
    throw new ApiError(response.status, raw ? translateMessage(raw) : statusMessage(response.status), errors);
  }

  return response;
}

export async function api<T = void>(path: string, options?: ApiOptions): Promise<T> {
  const response = await apiRaw(path, options);
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function downloadFile(path: string, fallbackName: string) {
  const response = await apiRaw(path, { headers: { Accept: "*/*" } });
  const disposition = response.headers.get("content-disposition") ?? "";
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  const name = match ? decodeURIComponent(match[1]) : fallbackName;
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  URL.revokeObjectURL(url);
}
