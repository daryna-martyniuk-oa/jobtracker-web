# JobTracker Web — трекер відгуків на вакансії

**Заявлений рівень: A** — застосунок реалізує вимоги рівнів E, D, C, B і A. Рівень і оцінка підтверджуються під час захисту.

| Ресурс            | Адреса                                         |
| ----------------- | ---------------------------------------------- |
| GitHub — фронтенд | `https://github.com/<username>/jobtracker-web` |
| GitHub — .NET API | `https://github.com/<username>/JobTracker`     |
| Vercel            | `https://<project>.vercel.app/`                |

> Перед поданням замініть адреси з `<...>` на фактичні посилання на репозиторії та опублікований застосунок.

## Про проєкт та суть рішення

Під час активного пошуку роботи людина надсилає багато відгуків на різні вакансії. Якщо вести їх у звичайній таблиці, нотатках або окремих файлах, доводиться вручну синхронізувати компанію, посаду, дату й поточний етап. Історія переходів губиться, резюме та тестові завдання розміщені окремо, а пошук потрібної вакансії чи визначення пріоритету залежить від фільтрів, які треба підтримувати самостійно.

**JobTracker Web** збирає цей процес в одному просторі:

- створення й редагування відгуків із компанією, посадою, описом, форматом роботи, зайнятістю, зарплатою, дедлайном і посиланням на вакансію;
- довідники компаній і технологій (`Skills`), які можна доповнювати;
- зміна статусу з датою та коментарем, що формує хронологію відгуку;
- метадані прикріплених документів (резюме, тестові завдання та інші файли);
- пошук і фільтри за текстом, статусом, форматом, типом зайнятості та закріпленими відгуками;
- закріплення пріоритетних вакансій і головна сторінка зі зведенням та останніми відгуками.

Статуси відповідають реалізації у `src/types/lookups.ts`: `Applied`, `TestTask`, `Interview`, `Offer`, `Rejected` і `Withdrawn`. Етап тестового завдання в коді називається `TestTask` (а не `Screening`). Історія зберігає статус, дату зміни й коментар; переходи користувач виконує через форму зміни статусу.

### Архітектура роботи з даними

Фронтенд інтегрується з окремим REST API на **.NET 10 + PostgreSQL**. Виклики винесені в `src/api/`; форми перевіряють введення за допомогою React Hook Form і Zod, а відповіді REST API перевіряються Zod-схемами перед використанням у застосунку.

Коли `VITE_API_URL` не задано, клієнтський API-шар автоматично використовує `public/db.json` як початковий seed і зберігає зміни в `localStorage` браузера. Якщо налаштований бекенд завершується саме мережевою помилкою, клієнт також переходить на локальне сховище. Це дає змогу розгорнути фронтенд на **Vercel без запущеного локального .NET сервера**. У деморежимі документи представлені метаданими — байти файлів у `localStorage` не зберігаються. Дані демо-режиму можна скинути, очистивши локальні дані сайту в браузері.

## Локальний запуск

Потрібні Node.js і npm. У директорії фронтенду виконайте:

```bash
npm install
npm run dev
```

Vite запустить застосунок, зазвичай на `http://localhost:5173`.

Для підключення до REST API скопіюйте шаблон оточення та вкажіть адресу бекенду:

```powershell
Copy-Item .env.example .env
```

У поточному `.env.example` задано `VITE_API_URL=https://localhost:7001`. Якщо API слухає іншу адресу, змініть значення відповідно до конфігурації бекенду. Фронтенд-репозиторій не містить коду .NET API чи налаштувань PostgreSQL; запускайте їх за інструкціями відповідного бекенд-репозиторію. Для деморежиму не задавайте `VITE_API_URL` (або приберіть цей рядок із `.env`). На Vercel залиште змінну `VITE_API_URL` незаданою, якщо деплой має працювати без бекенду.

Перевірки, визначені у `package.json`:

```bash
npm test
npm run lint
npm run format:check
npm run build
```

`npm run build` виконує перевірку TypeScript (`tsc -b`) і production-збірку Vite.

## Дерево компонентів (Рівень E)

Діаграма відображає компоненти й точки композиції, що є у `src/app`, `src/pages` і `src/components`.

```mermaid
flowchart TD
    App --> QueryClientProvider
    QueryClientProvider --> BrowserRouter
    BrowserRouter --> Routes
    Routes --> LayoutRoute["Route (Layout)"]
    LayoutRoute --> Layout
    Layout --> Outlet
    Layout --> ToastRegion
    Outlet --> HomePage
    Outlet --> ApplicationsPage
    Outlet --> ApplicationFormPage
    Outlet --> ApplicationDetailsPage
    Outlet --> CompaniesPage
    Outlet --> NotFoundPage

    HomePage --> JobyCard
    HomePage --> QueryBoundary
    QueryBoundary --> ApplicationList
    ApplicationsPage --> FiltersBar
    ApplicationsPage --> QueryBoundary
    ApplicationList --> DevProfiler
    DevProfiler --> ApplicationCard["ApplicationCard × N"]
    ApplicationCard --> CompanyAvatar
    ApplicationCard --> StatusBadge

    ApplicationDetailsPage --> QueryBoundary
    QueryBoundary --> ApplicationDetailsContent
    ApplicationDetailsContent --> ApplicationHeader
    ApplicationDetailsContent --> ApplicationMetaGrid
    ApplicationDetailsContent --> Tabs
    ApplicationDetailsContent --> StatusChangeForm
    ApplicationDetailsContent --> ConfirmDialog
    ApplicationHeader --> CompanyAvatar
    ApplicationHeader --> StatusBadge
    Tabs --> TabsList["Tabs.List"]
    Tabs --> TabsTab["Tabs.Tab"]
    Tabs --> TabsPanel["Tabs.Panel"]
    TabsPanel --> ApplicationOverview
    TabsPanel --> DocumentsPanel
    TabsPanel --> StatusHistoryTimeline

    ApplicationFormPage --> ApplicationForm
    ApplicationForm --> ApplicationMainFields
    ApplicationMainFields --> SkillsPicker
    ApplicationForm --> ApplicationAttributesFields
    CompaniesPage --> CompanyForm
    CompaniesPage --> CompanyAvatar
```

## Потік даних і спільний стан (Рівні C, B, A)

Серверні дані кешує TanStack Query. Query-функції отримують `AbortSignal` від бібліотеки й передають його API-модулям. `client.ts` перевіряє відповіді Zod-схемами та за відсутньої URL або мережевого збою маршрутизує запит до fallback-сховища. Клієнтський стан закріплених відгуків і теми зберігається через Zustand; фільтри сторінки синхронізовані з URL Search Params.

```mermaid
flowchart TD
    ApplicationsPage --> useApplicationsQuery
    ApplicationDetailsPage --> useApplicationQuery
    ApplicationForm --> useCompaniesQuery
    ApplicationForm --> useSkillsQuery
    CompaniesPage --> useCompaniesQuery

    useApplicationsQuery --> queryKeys["queryKeys.applications.list"]
    useApplicationQuery --> queryKeys["queryKeys.applications.detail(id)"]
    useCompaniesQuery --> queryKeys["queryKeys.companies.all"]
    useSkillsQuery --> queryKeys["queryKeys.skills.all"]
    queryKeys --> TanStackQuery["TanStack Query cache"]
    TanStackQuery --> APIQueries["src/api/applications.ts, companies.ts, skills.ts"]
    APIQueries --> client["src/api/client.ts: request / requestVoid"]
    client --> RestApi["REST API (.NET 10 + PostgreSQL)"]
    RestApi --> client
    client --> fallbackRequest["fallbackRequest"]
    fallbackRequest --> dbJson["public/db.json (first run)"]
    fallbackRequest --> localStorage["localStorage demo database"]
    fallbackRequest --> client
    client --> Zod["Zod response schemas"]
    Zod --> TanStackQuery

    ApplicationForm --> useCreateApplication
    ApplicationForm --> useUpdateApplication
    StatusChangeForm --> useChangeStatus
    DocumentsPanel --> useUploadDocument
    DocumentsPanel --> useDeleteDocument
    CompanyForm --> useCreateCompany
    SkillsPicker --> useCreateSkill
    useCreateApplication --> mutationHooks["src/hooks/mutations.ts"]
    useUpdateApplication --> mutationHooks
    useChangeStatus --> mutationHooks
    useUploadDocument --> mutationHooks
    useDeleteDocument --> mutationHooks
    mutationHooks --> APIQueries
    mutationHooks --> useInvalidateApplications
    useInvalidateApplications --> invalidateApps["queryClient.invalidateQueries(applications)"]
    invalidateApps --> TanStackQuery
    useCreateCompany --> invalidateCompanies["invalidateQueries(companies)"]
    useCreateSkill --> invalidateSkills["invalidateQueries(skills)"]
    invalidateCompanies --> TanStackQuery
    invalidateSkills --> TanStackQuery

    ApplicationsPage --> usePinned
    usePinned --> usePinnedStore["usePinnedStore (persist)"]
    usePinned --> ApplicationsPage
    usePinnedStore --> Layout
    Layout --> useUiStore["useUiStore (theme, toasts)"]
    ToastRegion --> useUiStore
    ApplicationForm --> useUiStore
    StatusChangeForm --> useUiStore
    DocumentsPanel --> useUiStore

    FiltersBar --> handleChange["ApplicationsPage.handleChange"]
    handleChange --> searchParams["useSearchParams: q, status, work, type, pinned"]
    searchParams --> readFilters
    readFilters --> ApplicationsPage
    ApplicationsPage --> filterApplications
    filterApplications --> ApplicationList
```

## Доступність — axe DevTools (Рівень C)

## Доступність — axe DevTools (Рівень C)

Усі маршрути перевірено розширенням **axe DevTools** (axe-core 4.14) у світлій та темній темах: виявлено **0 порушень стандартів WCAG** (1 рекомендація Best Practices). Основний користувацький сценарій — перехід через skip-посилання («Перейти до вмісту»), пошук, фільтрація, створення відгуку, перемикання вкладок (`ArrowLeft`/`ArrowRight`), зміна статусу та закриття модального діалогу (`Escape`) — повністю пройдено лише з клавіатури.

| Маршрут                  | Світла тема                             | Темна тема                              | Дата / примітки                                                |
| ------------------------ | --------------------------------------- | --------------------------------------- | -------------------------------------------------------------- |
| `/`                      | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — пройдено, коректна семантика `search` та контраст |
| `/applications`          | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — доступний skip-link та живий регіон `role="status"` |
| `/applications/new`      | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — помилки прив'язані через `aria-invalid` / `aria-describedby` |
| `/applications/:id`      | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — WAI-ARIA `tablist` із клавіатурною навігацією     |
| `/applications/:id/edit` | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — заповнена форма пройшла перевірку без порушень    |
| `/companies`             | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — коректні мітки полів та контраст у обох темах     |
| `*` (404)                | 0 порушень WCAG (1 Best Practice)       | 0 порушень WCAG (1 Best Practice)       | 16.12.2026 — доступна навігація повернення на головну          |

## Патерн Compound Components для Tabs (Рівень B)

На сторінці деталей застосовано композицію `<Tabs>`, `<Tabs.List>`, `<Tabs.Tab>` і `<Tabs.Panel>`. `TabsRoot` зберігає активну вкладку в контексті `TabsContext`; дочірні компоненти читають або змінюють цей стан. Це дає змогу розміщувати різний вміст вкладок — огляд, документи й історію — без масиву пропсів із render-функціями та не прив'язує API компонента до фіксованої структури сторінки.

Патерн корисний тут, бо заголовок вкладки «Документи» містить динамічний лічильник, а вміст кожної панелі має окрему структуру. Компонент вкладок централізовано формує WAI-ARIA зв'язки та підтримує клавіатурні `ArrowLeft`, `ArrowRight`, `Home` і `End`. Альтернатива з одним компонентом і набором конфігураційних пропсів зробила б цю композицію менш зручною та передавала б внутрішній layout на рівень конфігурації.

## Оптимізація рендерів у React Profiler (Рівень A)

У `ApplicationsPage` фільтри URL читаються через `useMemo`, результати `filterApplications` обчислюються в `useMemo`, а `handleChange` стабілізований через `useCallback`. `ApplicationCard` і `FiltersBar` обгорнуті в `React.memo`; також мемоізовані `CompanyAvatar` і `StatusBadge`. Це допомагає не перемальовувати незмінені картки при зміні параметрів, що не впливають на їхні пропси. `ApplicationsPage` використовує `useMemo`/`useCallback`, але не обгорнута в `React.memo`.

Компонент `<DevProfiler>` у `ApplicationList` у режимі розробки використовує вбудований React `<Profiler>` і виводить у консоль фазу (`mount` або `update`), `actualDuration` та `baseDuration` у мілісекундах. У production піддерево рендериться без обгортки Profiler.

**Заміри потрібно внести після однакового відтворюваного прогону до й після оптимізації; значення не вигадувати.** Для порівняння використовуйте той самий набір відгуків, браузер і сценарій. Підставте фактичні мілісекунди та додайте знімки екрана у вказані місця:

| Сценарій                                                          |                 До оптимізації |              Після оптимізації |
| ----------------------------------------------------------------- | -----------------------------: | -----------------------------: |
| Введення пошукового запиту: `ApplicationList` / `ApplicationCard` | _Внести виміряне значення, ms_ | _Внести виміряне значення, ms_ |
| Закріплення одного відгуку: `ApplicationList` / `ApplicationCard` | _Внести виміряне значення, ms_ | _Внести виміряне значення, ms_ |

**Скріншоти React Profiler**

- До оптимізації: _додати скриншот із заміром і фазою mount/update_
- Після оптимізації: _додати скриншот із заміром і фазою mount/update_

## Підсумок за рівнями E → D → C → B → A

- **E:** React 19, Vite і TypeScript; компоненти з пропсами, керовані поля та форми, стани React і ефекти, списки зі стабільними ключами; ESLint і Prettier; дерево компонентів наведено вище.
- **D:** React Router 8 із головною, списком, формою, маршрутом деталей із `:id`, редагуванням, компаніями та 404; окремі API-модулі; стани завантаження, помилки й порожнього результату; передавання `AbortSignal` до `fetch`; SPA rewrite у `vercel.json`.
- **C:** React Hook Form + Zod для форм відгуків і компаній, помилки полів через `aria-invalid` / `aria-describedby`, обробка помилок API й сповіщення; власні хуки `usePinned` і `useServerErrors`; фільтри в URL; діаграма потоку даних і таблиця аудиту axe DevTools.
- **B:** Zustand-стори `usePinnedStore` і `useUiStore` для спільного клієнтського стану; Compound Components для `Tabs`.
- **A:** TanStack Query для запитів, мутацій, кешування та інвалідації; мемоізація `ApplicationCard`, `FiltersBar`, `CompanyAvatar`, `StatusBadge` і обчислень/обробника у `ApplicationsPage`; `<DevProfiler>`; Vitest + React Testing Library; TypeScript `strict: true`. Фактичні значення Profiler потрібно внести в таблицю та додати скриншоти.

## Використання AI-інструментів

Під час роботи над застосунком використовувався **GitHub Copilot у VS Code** як допоміжний AI-інструмент для аналізу структури коду, розробки й рефакторингу компонентів, тестів та документації. Результати перевірялися в контексті наявних типів і API-контрактів, а також командами `npm test`, `npm run lint`, `npm run format:check` і `npm run build`. Інші інструменти слід зазначати лише за умови їх фактичного використання.
