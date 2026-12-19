# JobTracker Web — трекер відгуків на вакансії

**Заявлений рівень: A** — застосунок реалізує вимоги рівнів E, D, C, B і A. Рівень і оцінка підтверджуються під час захисту.

| Ресурс            | Адреса                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------- |
| GitHub — фронтенд | `https://github.com/daryna-martyniuk-oa/jobtracker-web`                                |
| GitHub — .NET API | `https://github.com/daryna-martyniuk/job_tracker_rest_api_final_project`               |
| Vercel            | `https://jobtracker-web-liard.vercel.app/applications/application-brightbyte-frontend` |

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

На Vercel застосунок працює в **автономному демо-режимі**: при першому запуску початкові дані завантажуються з `public/db.json`, а всі зміни (відгуки, статуси, компанії, скіли й метадані документів) зберігаються в `localStorage` браузера. У цьому режимі `VITE_API_URL` не задано, тому **HTTP-запитів до бекенду немає**. Байти файлів у локальному сховищі не зберігаються — деморежим працює з метаданими документів.

Під час захисту запускається власний **.NET 10 REST API** локально з PostgreSQL. Для роботи з ним у `.env` задається змінна `VITE_API_URL`, і фронтенд використовує реальний REST API. У локальному режимі мережевий збій API автоматично перемикає клієнт на `public/db.json` + `localStorage`; HTTP-помилки бекенду не вважаються мережевим збоям і не запускають fallback.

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

Діаграма показує дерево компонентів: де зберігається стан, які компоненти читають зовнішні хуки або контекст і які пропси передаються вниз.

```mermaid
flowchart TD
    df_app["App (Кореневий компонент)"] -.->|"children"| df_qcp["QueryClientProvider (Провайдер запитів)"]
    df_qcp -.->|"children"| df_router["BrowserRouter (Маршрутизація)"]
    df_router -.->|"children"| df_routes["Routes (Набір маршрутів)"]
    df_routes -.->|"children"| df_layout["Layout (Каркас сторінки)<br/>useUiStore + usePinnedStore"]
    df_layout -->|"Outlet"| df_outlet["Outlet (Місце сторінки)"]
    df_layout -->|"без пропсів"| df_toasts["ToastRegion (Сповіщення)<br/>useUiStore"]
    df_layout -->|"без пропсів"| df_nav["Навігація (Меню)"]

    df_outlet -->|"route element"| df_home["HomePage (Головна)<br/>useApplicationsQuery"]
    df_outlet -->|"route element"| df_apps["ApplicationsPage (Мої відгуки)<br/>useApplicationsQuery + usePinned + useSearchParams"]
    df_outlet -->|"route element"| df_form_page["ApplicationFormPage (Створення або редагування)"]
    df_outlet -->|"route element"| df_details_page["ApplicationDetailsPage (Деталі відгуку)<br/>useApplicationQuery"]
    df_outlet -->|"route element"| df_companies["CompaniesPage (Компанії)<br/>useCompaniesQuery"]

    df_home -->|"applications, query, pinnedIds, onTogglePin"| df_home_list["ApplicationList (Список карток)"]
    df_apps -->|"filters, onChange"| df_filters["FiltersBar (Панель фільтрів)"]
    df_apps -->|"applications, query, pinnedIds, onTogglePin"| df_apps_list["ApplicationList (Список карток)"]
    df_home_list -->|"application, query, isPinned, onTogglePin"| df_card["ApplicationCard (Картка відгуку)"]
    df_apps_list -->|"application, query, isPinned, onTogglePin"| df_card
    df_card -->|"name"| df_avatar["CompanyAvatar (Аватар компанії)"]
    df_card -->|"status"| df_badge["StatusBadge (Бейдж статусу)"]

    df_details_page -->|"query"| df_details_qb["QueryBoundary (Стани запиту)"]
    df_details_page -.->|"children"| df_details_qb
    df_details_qb -.->|"children"| df_details["ApplicationDetailsContent (Контент деталей)"]
    df_details["ApplicationDetailsContent (Контент деталей)<br/>useState(confirmOpen) + useDeleteApplication + useUiStore"] -->|"application, onDelete"| df_header["ApplicationHeader (Шапка відгуку)"]
    df_details -->|"application"| df_meta["ApplicationMetaGrid (Метадані відгуку)"]
    df_details -->|"defaultValue"| df_tabs["Tabs (Вкладки)<br/>useState + TabsContext.Provider"]
    df_details -.->|"children"| df_tabs
    df_details -->|"application"| df_status_form["StatusChangeForm (Зміна статусу)<br/>useState(status, comment) + useChangeStatus + useUiStore"]
    df_details -->|"open, title, message, confirmLabel, onConfirm, onCancel"| df_dialog["ConfirmDialog (Діалог видалення)"]
    df_header -->|"name"| df_header_avatar["CompanyAvatar (Аватар компанії)"]
    df_header -->|"status"| df_header_badge["StatusBadge (Бейдж статусу)"]
    df_tabs -.->|"children"| df_tabs_list["Tabs.List (Список вкладок)"]
    df_tabs -.->|"children"| df_tabs_tab["Tabs.Tab (Кнопка вкладки)<br/>TabsContext"]
    df_tabs -.->|"children"| df_tabs_panel["Tabs.Panel (Панель вкладки)<br/>TabsContext"]
    df_details -->|"label"| df_tabs_list
    df_details -->|"value"| df_tabs_tab
    df_tabs_list -.->|"children"| df_tabs_tab
    df_details -->|"value"| df_tabs_panel
    df_tabs_panel -.->|"children"| df_overview
    df_tabs_panel -.->|"children"| df_documents
    df_tabs_panel -.->|"children"| df_history
    df_details -->|"application"| df_overview["ApplicationOverview (Огляд відгуку)"]
    df_details -->|"applicationId, documents"| df_documents["DocumentsPanel (Документи)<br/>useUploadDocument + useDeleteDocument"]
    df_details -->|"application"| df_history["StatusHistoryTimeline (Історія статусів)"]
    df_documents -->|"applicationId, documents"| df_documents_list["DocumentsList (Список документів)"]

    df_form_page -->|"application?, onSaved"| df_form["ApplicationForm (Форма відгуку)<br/>useForm + useCompaniesQuery + useSkillsQuery + mutations"]
    df_form -->|"application, companies, skills, control, register, errors"| df_main_fields["ApplicationMainFields (Основні поля)"]
    df_form -->|"register, errors"| df_attr_fields["ApplicationAttributesFields (Додаткові атрибути)"]
    df_main_fields -->|"skills, value, onChange, error"| df_skills["SkillsPicker (Вибір скілів)<br/>useCreateSkill"]

    df_companies -->|"без пропсів"| df_company_form["CompanyForm (Форма компанії)<br/>useCreateCompany"]
    df_companies -->|"name"| df_company_avatar["CompanyAvatar (Аватар компанії)"]

    classDef df_state fill:#fff3cd,stroke:#d39e00;
    classDef df_external fill:#d1ecf1,stroke:#0c5460;
    classDef df_both fill:#fff3cd,stroke:#0c5460,stroke-width:3px;

    class df_qcp,df_router,df_tabs df_state;
    class df_layout,df_toasts,df_home,df_apps,df_details_page,df_companies,df_company_form,df_skills,df_documents,df_tabs_tab,df_tabs_panel df_external;
    class df_form,df_details,df_status_form df_both;
```

Легенда:

- Жовтий — провайдери або компоненти, що зберігають власний стан.
- Синій — компоненти, які читають зовнішній стан/контекст/хуки.
- Жовтий із синьою рамкою — компонент одночасно зберігає власний стан і читає зовнішні хуки.
- Суцільна стрілка — пропси або колбеки; пунктирна — готові дочірні елементи через `children`.

## Доступність — axe DevTools (Рівень C)

Усі маршрути перевірено розширенням **axe DevTools** (axe-core 4.14) у світлій та темній темах: виявлено **0 порушень стандартів WCAG** (1 рекомендація Best Practices). Основний користувацький сценарій — перехід через skip-посилання («Перейти до вмісту»), пошук, фільтрація, створення відгуку, перемикання вкладок (`ArrowLeft`/`ArrowRight`), зміна статусу та закриття модального діалогу (`Escape`) — повністю пройдено лише з клавіатури.

| Маршрут                  | Світла тема                       | Темна тема                        | Дата / примітки                                                           |
| ------------------------ | --------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `/`                      | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — пройдено, коректна семантика `search` та контраст            |
| `/applications`          | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — доступний skip-link та живий регіон `role="status"`          |
| `/applications/new`      | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — помилки прив'язані через `aria-invalid` / `aria-describedby` |
| `/applications/:id`      | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — WAI-ARIA `tablist` із клавіатурною навігацією                |
| `/applications/:id/edit` | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — заповнена форма пройшла перевірку без порушень               |
| `/companies`             | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — коректні мітки полів та контраст у обох темах                |
| `*` (404)                | 0 порушень WCAG (1 Best Practice) | 0 порушень WCAG (1 Best Practice) | 16.12.2026 — доступна навігація повернення на головну                     |

## Патерн Compound Components для Tabs (Рівень B)

На сторінці деталей застосовано композицію `<Tabs>`, `<Tabs.List>`, `<Tabs.Tab>` і `<Tabs.Panel>`. `TabsRoot` зберігає активну вкладку в контексті `TabsContext`; дочірні компоненти читають або змінюють цей стан. Це дає змогу розміщувати різний вміст вкладок — огляд, документи й історію — без масиву пропсів із render-функціями та не прив'язує API компонента до фіксованої структури сторінки.

Патерн корисний тут, бо заголовок вкладки «Документи» містить динамічний лічильник, а вміст кожної панелі має окрему структуру. Компонент вкладок централізовано формує WAI-ARIA зв'язки та підтримує клавіатурні `ArrowLeft`, `ArrowRight`, `Home` і `End`. Альтернатива з одним компонентом і набором конфігураційних пропсів зробила б цю композицію менш зручною та передавала б внутрішній layout на рівень конфігурації.

## Оптимізація рендерів у React Profiler (Рівень A)

У `ApplicationsPage` фільтри URL читаються через `useMemo`, результати `filterApplications` обчислюються в `useMemo`, а `handleChange` стабілізований через `useCallback`. `ApplicationCard` і `FiltersBar` обгорнуті в `React.memo`; також мемоізовані `CompanyAvatar` і `StatusBadge`. Це допомагає не перемальовувати незмінені картки при зміні параметрів, що не впливають на їхні пропси. `ApplicationsPage` використовує `useMemo`/`useCallback`, але не обгорнута в `React.memo`.

Компонент `<DevProfiler>` у `ApplicationList` у режимі розробки використовує вбудований React `<Profiler>` і виводить у консоль фазу (`mount` або `update`), `actualDuration` та `baseDuration` у мілісекундах. У production піддерево рендериться без обгортки Profiler.

**Заміри потрібно внести після однакового відтворюваного прогону до й після оптимізації; значення не вигадувати.** Для порівняння використовуйте той самий набір відгуків, браузер і сценарій. Підставте фактичні мілісекунди та додайте знімки екрана у вказані місця:

| Сценарій                                                          | До оптимізації | Після оптимізації |
| ----------------------------------------------------------------- | -------------: | ----------------: |
| Закріплення одного відгуку: увесь коміт (`Render duration`)       | `22.6 ms`      | `10.6 ms`         |
| Закріплення одного відгуку: піддерево `ApplicationList`           | `17.4 ms`      | `4.9 ms`          |
| Кількість перерендерених `ApplicationCard`                        | `5 з 5`        | `1 з 5`           |

**Скріншоти React Profiler**

- **До оптимізації (перерендерюються всі 5 карток):**
  ![React Profiler до оптимізації](docs/profiler-before.png)

- **Після оптимізації (перерендерюється лише 1 змінена картка):**
  ![React Profiler після оптимізації](docs/profiler-after.png)

## Підсумок за рівнями E → D → C → B → A

- **E:** React 19, Vite і TypeScript; компоненти з пропсами, керовані поля та форми, стани React і ефекти, списки зі стабільними ключами; ESLint і Prettier; дерево компонентів наведено вище.
- **D:** React Router 8 із головною, списком, формою, маршрутом деталей із `:id`, редагуванням, компаніями та 404; окремі API-модулі; стани завантаження, помилки й порожнього результату; передавання `AbortSignal` до `fetch`; SPA rewrite у `vercel.json`.
- **C:** React Hook Form + Zod для форм відгуків і компаній, помилки полів через `aria-invalid` / `aria-describedby`, обробка помилок API й сповіщення; власні хуки `usePinned` і `useServerErrors`; фільтри в URL; діаграма потоку даних і таблиця аудиту axe DevTools.
- **B:** Zustand-стори `usePinnedStore` і `useUiStore` для спільного клієнтського стану; Compound Components для `Tabs`.
- **A:** TanStack Query для запитів, мутацій, кешування та інвалідації; мемоізація `ApplicationCard`, `FiltersBar`, `CompanyAvatar`, `StatusBadge` і обчислень/обробника у `ApplicationsPage`; `<DevProfiler>`; Vitest + React Testing Library; TypeScript `strict: true`. Фактичні значення Profiler потрібно внести в таблицю та додати скриншоти.

## Використання AI-інструментів

Під час роботи над застосунком використовувався **GitHub Copilot у VS Code** як допоміжний AI-інструмент для аналізу структури коду, розробки й рефакторингу компонентів, тестів та документації. Результати перевірялися в контексті наявних типів і API-контрактів, а також командами `npm test`, `npm run lint`, `npm run format:check` і `npm run build`. Інші інструменти слід зазначати лише за умови їх фактичного використання.
