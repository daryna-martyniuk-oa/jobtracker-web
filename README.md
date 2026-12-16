# JobTracker Web — трекер відгуків на вакансії

Вебзастосунок на **React 19 + TypeScript** для особистого обліку відгуків на вакансії й стажування: створення та редагування заявок, ведення довідника компаній і технологій, відстеження історії зміни статусів, прикріплення резюме/тестових завдань, фільтрація та закріплення пріоритетних позицій.

- **Заявлений рівень:** **А** (включає всі вимоги рівнів E, D, C, B та A)
- **GitHub репозиторій (фронтенд):** `https://github.com/<username>/jobtracker-web`
- **GitHub репозиторій (бекенд .NET API):** `https://github.com/<username>/JobTracker`
- **Публічна адреса на Vercel:** `https://<project>.vercel.app/`

---

## Локальний запуск

### 1. Запуск бекенду (JobTracker REST API)

Застосунок працює у зв'язці з власним REST API на .NET 10 + PostgreSQL:

```bash
docker start jobtracker-postgres
dotnet run --project src/Api/Api.csproj
```

_(За замовчуванням API слухає `http://localhost:5002`, Swagger доступний на `http://localhost:5002/swagger`)._

### 2. Запуск фронтенду (Vite)

```bash
npm install
cp .env.example .env
```

Для роботи з локальним REST API у файлі `.env` вкажіть адресу бекенду:

```env
VITE_API_URL=http://localhost:5002
```

Якщо `VITE_API_URL` не задано, застосунок автоматично переходить у демо-режим: завантажує стартові дані з `public/db.json` і зберігає зміни в `localStorage` цього браузера. Якщо заданий API недоступний через мережеву помилку, застосунок також перемикається на демо-сховище. Для Vercel без бекенду залиште `VITE_API_URL` незаданим. Демо-дані можна скинути, очистивши дані сайту в браузері.

Запуск у режимі розробки та перевірки:

```bash
npm run dev           # запуск dev-сервера (http://localhost:5173)
npm run build         # перевірка TypeScript (tsc) і production-збірка
npm run lint          # перевірка ESLint
npm run format:check  # перевірка форматування Prettier
npm test              # запуск unit- та інтеграційних тестів (Vitest + RTL)
```

---

## Архітектура та дерево компонентів (Рівень E)

```mermaid
flowchart TD
    App["App (QueryClientProvider + BrowserRouter)"] --> Layout
    Layout --> Header["Header + Nav + ThemeToggle"]
    Layout --> Main["Outlet (Routes)"]
    Layout --> Footer
    Layout --> ToastRegion

    Main --> HomePage
    Main --> ApplicationsPage
    Main --> ApplicationDetailsPage
    Main --> ApplicationFormPage
    Main --> CompaniesPage
    Main --> NotFoundPage

    HomePage --> JobyCard
    HomePage --> QueryBoundaryH["QueryBoundary"]
    QueryBoundaryH --> ApplicationListH["ApplicationList"]

    ApplicationsPage --> FiltersBar
    ApplicationsPage --> QueryBoundaryA["QueryBoundary"]
    QueryBoundaryA --> ApplicationListA["ApplicationList"]
    ApplicationListA --> ApplicationCard["ApplicationCard × N"]
    ApplicationCard --> CompanyAvatar
    ApplicationCard --> StatusBadge

    ApplicationDetailsPage --> QueryBoundaryD["QueryBoundary"]
    QueryBoundaryD --> AppHeader["ApplicationHeader"]
    QueryBoundaryD --> AppMetaGrid["ApplicationMetaGrid"]
    QueryBoundaryD --> Tabs["Tabs (Compound Component)"]
    QueryBoundaryD --> StatusChangeForm
    Tabs --> DocumentsPanel
    Tabs --> HistoryTimeline["StatusHistoryTimeline"]

    ApplicationFormPage --> ApplicationForm
    ApplicationForm --> MainFields["ApplicationMainFields"]
    ApplicationForm --> AttrFields["ApplicationAttributesFields"]
    ApplicationForm --> SkillsPicker

    CompaniesPage --> CompanyForm
    CompaniesPage --> CompanyAvatarC["CompanyAvatar × N"]
```

---

## Потік даних та управління станом (Рівень C, B, A)

Серверні дані ізольовані в **TanStack Query** (`QueryClient`), клієнтський стан інтерфейсу (тема оформлення, закріплені відгуки, сповіщення) зберігається у **Zustand** з персистенцією в `localStorage`, а параметри фільтрації синхронізуються з URL через `useSearchParams`.

```mermaid
flowchart TD
    API["REST API (.NET 10 + Zod validation)"]
    TQ[("TanStack Query Cache\n['applications'], ['companies'], ['skills']")]
    Zustand[("Zustand Stores\nusePinnedStore (localStorage)\nuseUiStore (theme, toasts)")]
    URL[("URL SearchParams\nq, status, work, type, pinned")]

    API -- "fetch + Zod parse" --> TQ
    TQ -- "useApplicationsQuery" --> HomePage
    TQ -- "useApplicationsQuery" --> ApplicationsPage
    TQ -- "useApplicationQuery(id)" --> ApplicationDetailsPage

    ApplicationForm -- "useCreate / useUpdate mutation" --> API
    StatusChangeForm -- "useChangeStatus mutation" --> API
    DocumentsPanel -- "useUpload / useDelete mutation" --> API
    CompanyForm -- "useCreateCompany mutation" --> API
    API -- "invalidateQueries" --> TQ

    Zustand -- "pinnedIds, toggle" --> Layout
    Zustand -- "pinnedIds, toggle" --> ApplicationsPage
    Zustand -- "theme" --> Layout

    FiltersBar -- "setSearchParams (replace)" --> URL
    URL -- "readFilters" --> ApplicationsPage
```

---

## Обґрунтування патерну проєктування (Рівень B)

Для організації вкладок на сторінці деталей відгуку (`Огляд`, `Документи`, `Історія`) використано патерн **Compound Components** (`Tabs`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panel`) поверх спільного React Context (`TabsContext`).

**Чим це краще за монолітний компонент з масивом пропсів (`tabs={[{ title, content }]}`):**

1. **Гнучкість розмітки:** кожна вкладка рендерить довільну JSX-структуру (опис/навички, компонент завантаження файлів `DocumentsPanel` із динамічним лічильником документів у заголовку вкладки або хронологію статусів), без передачі важких render-функцій через пропси.
2. **Інкапсуляція доступності (WAI-ARIA):** `Tabs` автоматично зв'язує `aria-controls`, `aria-labelledby`, `role="tablist"`, `role="tab"`, `role="tabpanel"` та керування з клавіатури (`ArrowLeft`, `ArrowRight`, `Home`, `End`) без дублювання логіки в батьківському компоненті.

---

## Перевірка доступності — axe DevTools (Рівень C)

Усі маршрути перевірено розширенням **axe DevTools** у світлій та темній темах, а основний сценарій (пошук, фільтрація, створення відгуку, перемикання вкладок, зміна статусу) протестовано навігацією лише з клавіатури (`Tab`, `Enter`, `Space`, стрілки, `Escape`):

| Маршрут                            | Світла тема | Темна тема | Примітки                                                     |
| :--------------------------------- | :---------: | :--------: | :----------------------------------------------------------- |
| `/` (Головна)                      | 0 порушень  | 0 порушень | Перевірено контраст і `role="search"`                        |
| `/applications` (Мої відгуки)      | 0 порушень  | 0 порушень | Живий регіон `role="status"` для лічильника                  |
| `/applications/new` (Новий відгук) | 0 порушень  | 0 порушень | Прив'язка помилок через `aria-invalid` та `aria-describedby` |
| `/applications/:id` (Деталі)       | 0 порушень  | 0 порушень | WAI-ARIA `tablist` із клавіатурною навігацією                |
| `/companies` (Компанії)            | 0 порушень  | 0 порушень | Валідація форми та контраст аватарів                         |

---

## Оптимізація рендерів у React Profiler (Рівень А)

**Проблема:** на сторінці `ApplicationsPage` під час введення пошукового запиту, перемикання фільтрів або натискання «Закріпити» на одній із карток відбувався повторний перерахунок фільтрації та перерендер усіх карток `ApplicationCard` у списку, навіть якщо їхні пропси не змінювалися.

**Рішення:**

- Результат фільтрації списку обгорнуто в `useMemo`, залежний лише від масиву заявок, активних параметрів фільтра та `pinnedIds`.
- Обробник зміни фільтрів стабілізовано через `useCallback`, а компонент картки `ApplicationCard` обгорнуто в `React.memo`.

| Сценарій у React Profiler (клік «Закріпити» на `/applications`) |  До оптимізації   |   Після оптимізації   |
| :-------------------------------------------------------------- | :---------------: | :-------------------: |
| Кількість перерендерених `ApplicationCard`                      | Усі картки списку | Лише 1 змінена картка |
| Час рендеру коміту (`Render duration`)                          |     _~X.X ms_     |       _~X.X ms_       |

---

## Підсумок зробленого за рівнями

- **Рівень E:** створено застосунок на React 19 + Vite + TypeScript; реалізовано дерево компонентів із типізованими пропсами, керування станом (`useState`), побічні ефекти (`useEffect` для синхронізації теми та заголовка), списки зі стабільними ключами `id`, налаштовано ESLint і Prettier.
- **Рівень D:** налаштовано клієнтську маршрутизацію на React Router (`/`, `/applications`, `/applications/new`, `/applications/:id`, `/applications/:id/edit`, `/companies`, `*` — 404) та `vercel.json` для SPA-rewrite; винесено шар API в `src/api/` із валідацією відповідей через **Zod**; реалізовано стани завантаження, порожнього результату та помилки з кнопкою повтору (`QueryBoundary`).
- **Рівень C:** реалізовано спільний стан, власні хуки (`usePinned`, `useDebounce` / фільтри), форми створення й редагування відгуку та компанії на **React Hook Form + Zod** із прив'язкою помилок до полів (`aria-invalid`, `aria-describedby`) і відображенням серверних помилок (`400`/`409`); пройдено перевірку **axe DevTools**.
- **Рівень B:** підключено **Zustand** (`usePinnedStore` із збереженням у `localStorage` та `useUiStore`); застосовано патерн **Compound Components** для компонента вкладок `Tabs`.
- **Рівень А:** переведено всі запити й мутації на **TanStack Query** (`queryKey`, автоматична інвалідація кешу після створення, редагування, зміни статусу та роботи з документами); проведено оптимізацію рендерів (`React.memo`, `useMemo`, `useCallback`) із замірами в **React Profiler**; покрито ключові сценарії тестами на **Vitest + React Testing Library**; увімкнено `strict: true` у TypeScript без використання `any`.

---

## Використання АІ-інструментів

Під час розробки використовувалися **Claude** та **GitHub Copilot (VS Code)** як допоміжні інструменти для:

- генерації початкового каркаса компонентів, конфігурації ESLint/Prettier і шаблонних тестів Vitest;
- рефакторингу CSS-верстки та адаптивності для мобільних екранів;
- перевірки граничних випадків валідації схем Zod та типізації TypeScript.

Усі згенеровані фрагменти перевірено, адаптовано під контракт власного .NET API та протестовано вручну й автоматичними тестами.
