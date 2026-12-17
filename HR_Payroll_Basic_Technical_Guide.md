# HR & Payroll Management System
## Basic Technical Guide for Project Postmortem and Viva

This guide describes the code in the current project checkout. The application has a React frontend and a Java Spring Boot backend that uses JPA/Hibernate with MySQL. The guide separates what is confirmed in source from details that need the live database to verify.

## Part 1 — Database

### Database ideas in plain English

| Concept | What it means and how this project uses it | Benefit | Limitation |
|---|---|---|---|
| Database | An organized place for application data. This system keeps employee, attendance, leave, salary, payroll, account, and payslip records in MySQL. | Data remains available across requests and application restarts. | A database needs backups, access control, and maintenance. |
| MySQL | A database server that stores and retrieves data using SQL. The backend includes the MySQL Connector/J runtime dependency. | Widely used, works well for structured business records, and integrates with Spring Data JPA. | The database server must be installed, running, secured, and configured. |
| RDBMS | A relational database management system. It stores data in tables and can connect records through identifiers. MySQL is an RDBMS. | Tables and constraints can help keep related business data consistent. | A poor table design or missing constraints can still allow inconsistent data. |
| Table, row, column | A table is one kind of record; a row is one record; a column is one property. In `employees`, a row represents one employee and columns include `employee_id`, `email`, and `joining_date`. | The structure is familiar and supports searching and reporting. | Changing a table definition needs care because application code depends on its columns. |
| Primary key | A column or column set that uniquely identifies each row. Entities mark ID fields with `@Id`; most use generated numeric IDs. | Other records and APIs can refer to one record reliably. | The numeric ID has no business meaning by itself; do not treat it as a secret. |
| Foreign key and relationship | A foreign key is a database constraint linking one table’s column to another table’s primary key. The code has logical links such as `employees.department_id` to `departments.department_id`. | Links make it possible to relate people to departments, pay, attendance, and other records. | The checked-in entities mostly store IDs as `Long` values and do not declare `@ManyToOne`/`@OneToMany`. No SQL schema or migration file was found, so actual foreign-key constraints in the live MySQL database cannot be confirmed from this checkout. |
| Normalization | Splitting different subjects into separate tables and connecting them by IDs. This project separates employees, departments, attendance, salaries, and payroll instead of putting everything in one table. | Reduces repeated data and makes each table’s purpose clearer. | The source alone does not prove a formal normal form or reveal every live database constraint. |
| SQL | Structured Query Language, used to read and change relational data. Spring Data JPA/Hibernate generates the database statements for repository operations in this application. | The application can use repository methods without hand-writing common SQL. | Generated queries and database errors can be less obvious than explicit SQL. |
| CRUD | Create, Read, Update, Delete. Examples are `POST /api/employees` (create) and `GET /api/employees` (read). Not every entity has all four operations in this project. | CRUD gives a simple way to describe data operations. | Do not claim complete CRUD: many controllers have no update or delete endpoint. |
| Connection and persistence | Spring reads `DB_URL` (defaulting to the local `hr_payroll_db` URL), `DB_USERNAME`, and `DB_PASSWORD` from `application.properties`. A request reaches a repository; JPA/Hibernate uses the MySQL driver to persist or retrieve entities. | Configuration is separate from source credentials, and repository code stays compact. | MySQL must be running and the database/schema must already exist. `spring.jpa.hibernate.ddl-auto=none` means the app does not create or update the schema automatically. |

### Tables mapped by the application

The following names come from the entities’ `@Table` annotations. They describe what the application expects; the live database should be checked to confirm that its schema matches.

| Table | Main purpose | Important fields or links in the entity |
|---|---|---|
| `employees` | Main employee/contact and work record. | `employee_id` primary key; employee code, name, email, phone, `branch_id`, `department_id`, `designation_id`, joining date, employment status. |
| `branches` | Organization locations. | `branch_id`; name, address, city, status. Employee rows carry `branch_id`. |
| `departments` | Organization units. | `department_id`; unique name, description, status. Employee rows carry `department_id`. |
| `designations` | Job titles. | `designation_id`; name, description, status. Employee rows carry `designation_id`. |
| `employee_details` | Extra personal details kept separately from the employee’s main record. | `employee_detail_id`; unique `employee_id`; date of birth, gender, address, emergency contact. |
| `users` | Login account and authorization data. | `user_id`; unique `employee_id`, unique username, BCrypt password hash, role, active flag. |
| `attendance` | Daily attendance entries. | `attendance_id`; `employee_id`, date, check-in, check-out, status. |
| `employee_documents` | Document metadata and a stored path string. | `document_id`; employee ID, type, name, file path, upload timestamp. The entity stores a path; this is not proof that a binary upload workflow exists. |
| `leave_requests` | Employee leave applications and decisions. | `leave_request_id`; employee ID, dates, days, reason, approval status, approver ID, decision and applied timestamps. |
| `employee_salary` | Salary rate and effective period. | `employee_salary_id`; employee ID, basic salary, effective dates, frequency. |
| `payroll_records` | Calculated payroll for one employee and period. | `payroll_id`; employee ID, month/year, basic pay, HRA, allowances, deductions, gross/net salary, status. |
| `payslips` | Payslip metadata and PDF filename/path. | `payslip_id`; unique payroll ID and payslip number, generated date, file path. |

### Logical relationship diagram

This is an **ID-link diagram inferred from Java entity fields**, not a verified diagram of MySQL foreign-key constraints.

```text
branches.branch_id ─────────────> employees.branch_id
departments.department_id ──────> employees.department_id
designations.designation_id ────> employees.designation_id

employees.employee_id ──────────> users.employee_id (unique in entity)
                 │               > employee_details.employee_id (unique in entity)
                 ├──────────────> attendance.employee_id
                 ├──────────────> employee_documents.employee_id
                 ├──────────────> leave_requests.employee_id
                 ├──────────────> employee_salary.employee_id
                 └──────────────> payroll_records.employee_id
                                            │
                                            └──> payslips.payroll_id (unique in entity)
```

The code represents these links as ID values. Check the actual MySQL DDL to confirm whether matching foreign-key constraints, indexes, and delete rules exist.

### Example: what happens when the system creates an employee or payroll record?

When an authorized HR user submits the employee form, React sends employee fields as JSON to `POST /api/employees`. The Spring controller accepts the request, the service checks business rules, and the employee repository saves an `Employee` entity. JPA/Hibernate generates the database statement; MySQL stores the row and returns its generated ID. The API serializes the result as JSON for React.

When a payroll manager or administrator generates payroll, the backend finds the applicable salary for the requested employee and month. The service checks required fields and duplicate periods, then calculates `gross = basic + HRA + allowances` and `net = gross − deductions`, using `BigDecimal`. It stores the result in `payroll_records`. This is why a salary assignment is needed before payroll can be generated.

## Part 2 — Backend

### Backend technology and concepts

| Technology or concept | What it is and this project’s example | Advantage | Limitation |
|---|---|---|---|
| Java 17 | The backend programming language. The Maven configuration sets Java release/version 17; Spring controllers, services, entities, and security are Java classes. | Strong typing and a mature ecosystem for business applications. | More structure and code than a small script-based server. |
| Spring Boot 3.5.0 | A Java framework that configures web, security, validation, and persistence components. `HrPayrollSystemApplication` starts the application. | Reduces setup work and provides production-ready conventions. | Framework conventions and configuration take time to learn. |
| Maven | Build and dependency-management tool, configured in `pom.xml` and launched with `mvnw`/`mvnw.cmd`. | Repeatable builds and a central dependency list. | A build can need network access to download dependencies; dependency versions need maintenance. |
| Dependency | A library the project uses rather than implementing itself. `pom.xml` lists Spring, MySQL, JWT, validation, and PDF libraries. | Reuses tested functionality. | Adds versions, security updates, and possible compatibility concerns to manage. |
| REST API | HTTP endpoints organized around resources. Examples include `GET /api/employees` and `POST /api/leave-requests/me`. | Frontend and backend can be developed separately and communicate over standard HTTP. | Client and server must agree on paths, methods, JSON fields, and status codes. |
| HTTP request/response | A request carries a method, URL, headers, and sometimes a body; the response returns a status, headers, and body. The frontend sends a bearer token in `Authorization`. | Standard way for browsers and services to communicate. | Network errors, expired tokens, and invalid input need clear handling. |
| JSON | Text format for structured values exchanged by the API. Login sends `username` and `password`; the login response includes token, username, role, and employee ID. | Readable and supported by JavaScript and Java libraries. | JSON needs validation and does not itself define authorization or data types rigorously. |
| Controller | HTTP-facing layer that maps routes and methods to Java functions. `EmployeeController` handles `/api/employees`. | Keeps HTTP details and role annotations at the API boundary. | Controllers should not become the place for complex business rules. |
| Service | Business-logic layer. `PayrollRecordService` validates the period, finds a salary, and calculates gross/net pay. | Reuses business rules independently of the UI. | Requires clear boundaries so logic is not duplicated between controllers and services. |
| Repository | Data-access interface. For example, `EmployeeRepository` extends `JpaRepository<Employee, Long>`. | Spring Data supplies common reads/writes without hand-writing each query. | Complex queries may need explicit query definitions and careful performance review. |
| Entity | Java class mapped to a database table using JPA annotations. `Employee` maps to `employees`. | Gives the backend a typed representation of stored records. | A Java entity is not a substitute for inspecting the live database schema. |
| DTO | Data Transfer Object: a class shaped for an API request or response instead of exposing a persistence entity. `LoginRequest`, `LoginResponse`, and `EmployeePayrollOption` are examples. | Controls which fields cross the API boundary; payroll options expose limited employee details. | DTOs add mapping and maintenance work when fields change. |
| JPA and Hibernate | JPA is the Java persistence specification; Hibernate is the implementation used by Spring Data JPA here. Repository calls are translated into database operations. | Maps Java entities to relational tables and reduces routine SQL. | Generated SQL can hide inefficiencies; entity/table mappings must match the real schema. |
| JDBC | Java’s standard low-level database connectivity API. The project includes MySQL Connector/J. Spring/Hibernate use JDBC under JPA; application services do not directly use `JdbcTemplate` in the inspected source. | Standard connection layer with driver support for MySQL. | Direct JDBC needs more manual SQL and mapping; here it is mostly handled by framework layers. |
| Dependency injection | Spring creates configured objects and supplies their dependencies through constructors. Services receive repositories; controllers receive services. | Reduces manual object creation and supports substitution/testing. | The application’s object flow can feel indirect to a beginner. |
| Spring Security | Authentication and authorization framework. `/api/auth/**` is public; other `/api/**` endpoints require authentication, and method annotations restrict roles. | Central, server-side access control. | Every new endpoint must be assigned and tested with the correct permissions. |
| JWT | Signed token containing the username and role claim. The backend signs with the configured `security.jwt.secret`; a filter validates bearer tokens and reloads the user’s current authorities. | Supports stateless API requests without a server-side web session. | Tokens must be protected, expire, and use a sufficiently long secret. This project has a 24-hour configured expiry and no refresh-token workflow found in the inspected code. |
| BCrypt | Password hashing algorithm supplied by `BCryptPasswordEncoder`. The `users` table stores `password_hash`, not the plain password. | One-way salted hashing slows password guessing compared with plain hashes. | Hashing is not encryption; lost passwords require a reset workflow, which was not found in the current API. |
| Role-based authorization | Rules that grant actions to named roles using `@PreAuthorize`. Example: only Admin/HR Manager can list all employees. | Keeps API permission decisions on the server. | Role names and rules must remain consistent across backend and frontend; UI hiding alone is not security. |

### Backend folder map

| Folder or file | Purpose |
|---|---|
| `src/main/java/.../controller` | API routes, HTTP handling, and endpoint role restrictions. |
| `src/main/java/.../service` | Business rules such as validation, payroll calculation, login, and payslip creation. |
| `src/main/java/.../repository` | Spring Data interfaces used to read and save table records. |
| `src/main/java/.../entity` | JPA classes mapped to the 12 tables listed in Part 1. |
| `src/main/java/.../dto` | Request and response shapes used by APIs. |
| `src/main/java/.../security` | JWT service/filter and user lookup used by Spring Security. |
| `src/main/java/.../config` | Security, password encoder, and API exception configuration. |
| `src/main/resources/application.properties` | Database, JWT, server-port, and payslip-storage settings. Credentials/secrets are read from environment variables. |
| `pom.xml` | Java version, library dependencies, and Spring Boot build setup. |

### Important Maven dependencies

| Dependency | Purpose in this project |
|---|---|
| `spring-boot-starter-web` | REST controllers, HTTP handling, and JSON conversion. |
| `spring-boot-starter-data-jpa` | JPA repositories and Hibernate persistence. |
| `mysql-connector-j` | Runtime JDBC driver for connecting to MySQL. |
| `spring-boot-starter-security` | Authentication, bearer-token filter chain, and endpoint authorization. |
| `jjwt-api`, `jjwt-impl`, `jjwt-jackson` | Create, sign, parse, and verify JWTs. |
| `spring-boot-starter-validation` | Request validation annotations such as `@NotBlank` and `@Valid`. |
| `openhtmltopdf-pdfbox` | Render the HTML payslip template into a PDF. |
| `spring-boot-devtools` | Optional development-time restart support. |
| `spring-boot-starter-test` | Test libraries; scoped to test builds. |

### How an API request travels through the backend

```text
HTTP request → Security filter/JWT check → Controller → Service → Repository
                                                               ↓
                                                     JPA/Hibernate → JDBC driver → MySQL
HTTP response ← JSON or PDF ← Controller ← Service ← Repository result
```

The controller handles the route and request shape. The service applies business rules. The repository performs persistence work. Spring/Hibernate use the MySQL JDBC driver to communicate with the database. The response returns as JSON for normal API calls or as PDF bytes for a payslip download.

### Four roles in this project

These permissions are based on controller `@PreAuthorize` annotations and the protected frontend routes. The backend is the authoritative security boundary.

| Role | Confirmed access in the current source |
|---|---|
| `ADMIN` | HR operations, all employee records, organization lookups/creation, user listing/creation, salary, payroll, payslips, attendance and leave administration. |
| `HR_MANAGER` | Employee management, branches/departments/designations, employee details/documents, attendance, and leave review/approval. No payroll or salary endpoints are granted. |
| `PAYROLL_MANAGER` | Salary assignments, payroll, payslip generation/download, and limited employee payroll options (`employeeId`, first name, last name). No general employee listing is granted. |
| `EMPLOYEE` | Self-service profile details, own documents, own attendance, own leave requests/application, and own payslips/download. The employee’s ID is derived from the authenticated account for these `/me` endpoints. |

### Authentication, token, and password example

The login controller accepts `POST /api/auth/login` with a `LoginRequest`. Spring Security checks the username and submitted password against the stored BCrypt hash. On success, the response contains a signed JWT, username, normalized role, and employee ID. Later requests send `Authorization: Bearer <token>`. The JWT filter validates the signature/expiry and reloads the user so the current account status and authorities are used.

JWT and BCrypt have different jobs: **JWT proves a logged-in request’s identity/claims**, while **BCrypt stores passwords as one-way hashes**. A JWT is not a password hash, and BCrypt does not create a session token.

## Part 3 — Frontend

### Frontend technology and concepts

| Technology or concept | What it is and this project’s example | Advantage | Limitation |
|---|---|---|---|
| Frontend | The browser-facing interface. This project’s React app contains login, dashboards, forms, tables, and navigation. | Gives users interactive access to backend features. | It cannot be trusted to enforce data permissions; the backend must check every request. |
| React | JavaScript library for composing screens from reusable components. `App`, `Login`, and `Dashboard` are components. | Reuse and state-driven UI updates make multi-page screens easier to manage. | Requires learning component state, props, hooks, and rendering behavior. |
| JSX | JavaScript syntax that describes UI with HTML-like tags. `Login.jsx` returns the login form and branding panels. | Keeps component markup close to its behavior. | It is transformed by Vite; it is not plain HTML that a browser reads directly. |
| Component | A reusable UI function. `Sidebar` and `Navbar` are used inside the authenticated layout. | Breaks the interface into maintainable pieces. | Poorly chosen boundaries can create large or tightly coupled components. |
| Props | Inputs passed from a parent component. `Dashboard` receives the signed-in role and username. | Lets one component be reused with different information. | Props flow from parent to child; shared state may need a deliberate owner. |
| State | A component’s changing data. A login page stores username, password, loading, and error state. | The UI can respond to user actions and request results. | State changes trigger renders, so updates should be kept predictable. |
| React Hooks | Functions such as `useState` and `useEffect` that let function components use React features. | Avoids class components and supports reusable logic. | Hook calls and dependencies must follow React’s rules. |
| `useState` | Stores component state. For example, `loading` controls a disabled submit button and spinner text. | Simple way to track UI state. | It is local to the component unless lifted/shared. |
| `useEffect` | Runs synchronization work after rendering, commonly API loading or event subscriptions. A dashboard effect requests the data allowed for the current role. | Connects a component to external systems. | Incorrect dependencies or stale async responses can cause repeated loads or outdated UI. |
| React Router | Maps browser paths to React pages. `App.jsx` routes `/login`, `/dashboard`, `/payroll`, and others. | Navigation does not require a full page reload. | Client route guards improve navigation but do not replace backend authorization. |
| Vite | Frontend development server and production bundler. `package.json` has `dev`, `build`, and `preview` scripts. | Fast local development and optimized production output. | Build configuration and environment-specific URLs still need management. |
| Axios | HTTP client used through `src/services/api.js`, with base URL `http://localhost:8081/api`. | Centralizes API requests and headers. | The current base URL targets local development; deployment needs the right backend URL. |
| API call | A browser request to a backend endpoint. Saving an employee sends a POST request with JSON to `/employees`. | The frontend can use backend business rules and stored data. | Requests can fail due to server, network, authorization, or validation errors. |
| Axios interceptor | A function that runs before or after requests. This app’s request interceptor attaches the session token; its response interceptor clears the session on a non-login 401. | Avoids repeating token/error handling in each page. | Interceptors must handle expired sessions carefully and must not expose credentials. |
| `sessionStorage` | Browser storage scoped to a tab/session. Login stores token, username, role, and employee ID there. | Survives page refresh while the tab session remains active. | JavaScript can access it, so an XSS vulnerability could expose stored tokens; it is not server-side storage. |

### Frontend folder map and dependencies

| Path | Purpose |
|---|---|
| `src/main.jsx` | Mounts React and renders `App` inside `StrictMode`. |
| `src/App.jsx`, `src/App.css` | Router, authenticated layout, protected routes, and global app layout. |
| `src/pages` | Page components and their styles: login, dashboards, employees, attendance, leave, salary, payroll, and payslips. |
| `src/components` | Shared navigation such as `Sidebar`, `Navbar`, and `ProtectedRoute`. |
| `src/config/roleConfig.js` | Role names, navigation labels, and permitted frontend routes. |
| `src/services/api.js` | Axios instance, API base URL, JWT request header, and 401 session handling. |
| `package.json` | Frontend dependencies and npm scripts. |

| Package | Purpose |
|---|---|
| `react`, `react-dom` | Component UI and browser rendering. |
| `react-router-dom` | Client-side route navigation and protected page routing. |
| `axios` | HTTP requests and interceptors. |
| `lucide-react` | Icons used by navigation, dashboards, and forms. |
| `vite` | Local development server and production build. |
| `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | Code-quality checks for JavaScript, React hooks, and refresh-safe component exports. |
| `@vitejs/plugin-react`, `@vitejs/devtools*`, `globals`, `@types/react*` | React/Vite build tooling, global definitions, and type declarations used by tooling. |

### Frontend-to-backend request path

```text
User action → React component/state → Axios API instance → HTTP + JSON + JWT
                                                     ↓
Browser screen ← React state update ← API response ← Spring Boot endpoint
```

For a normal save, a form’s submit handler validates the fields, sends JSON through Axios, displays success or an error, and refreshes the visible records after success. React controls the loading and message states while the backend performs the authoritative validation and database write.

### How login and role-specific pages work

1. The login form posts `{ "username": "...", "password": "..." }` to `/api/auth/login`. The current backend expects a username; it does not define a separate email login field.
2. The frontend stores the returned token, username, role, and employee ID in `sessionStorage` and navigates to the dashboard.
3. The Axios request interceptor adds the bearer token to later calls.
4. `roleConfig.js`, `ProtectedRoute`, and `App.jsx` show the signed-in role’s available navigation and route pages.
5. Spring Security independently validates the token and endpoint role. A frontend route being hidden does not grant or remove backend access.

### How all three parts work together

Use this path to explain a normal database-backed request:

```text
User → React Frontend → Axios → Spring Boot REST API → Controller → Service → Repository → MySQL
User ← React Frontend ← Axios ← HTTP response/JSON ← Controller ← Service ← Repository ← MySQL
```

### Six project workflows

| Workflow | Simple end-to-end explanation |
|---|---|
| Login | React posts username/password to `/api/auth/login`. Spring Security compares the password with the BCrypt hash. The backend returns a JWT and the user’s role. React stores the session values. Axios sends the JWT on later requests, and backend security checks it. |
| Employee creation | An authorized Admin or HR Manager fills the employee form. Axios posts employee JSON to `/api/employees`. Controller and service validate the request; the repository saves the entity to `employees`. The API returns the created record, and React refreshes the list. |
| Attendance | An Admin or HR Manager submits attendance to `POST /api/attendance`; the employee sees only `GET /api/attendance/me`. The backend uses the signed-in account to scope self-service data, and the repository reads/writes `attendance`. |
| Leave application and approval | An employee sends a leave request to `POST /api/leave-requests/me`; the backend assigns their employee ID from the account. Admin/HR can list requests and approve/reject them through `PUT /api/leave-requests/{id}/approve` or `/reject`. The service updates the request status. |
| Payroll processing | A Payroll Manager or Admin chooses an employee and period. The UI uses `/api/employees/payroll-options` for limited employee choices. The backend checks for a valid salary/period, calculates gross and net pay, and saves `payroll_records`. |
| Payslip generation/download | A Payroll Manager or Admin requests generation at `/api/payslips/generate/{payrollId}`. The backend creates an HTML-based PDF with OpenHTMLtoPDF, writes it under `PAYSLIP_STORAGE_DIR` (defaulting to `uploads/payslips` under the working directory), and stores the filename in `payslips.file_path`. Download endpoints return PDF bytes with an attachment header; the frontend uses the JWT-authenticated response as a Blob and starts a browser download. Employees use their own `/api/payslips/me` listing and `/api/payslips/me/{id}/download` endpoint. |

### Project limits to describe honestly

- The repository contains JPA mappings but no checked-in MySQL DDL or migration. Confirm table constraints and foreign keys in the actual database before describing them as guaranteed.
- Many resources have read/create operations but not full update/delete CRUD. The guide does not assume features that have no controller route.
- The `employee_documents` entity stores a file path and metadata; the inspected API does not establish a complete binary upload/download service.
- No password reset, refresh-token flow, or dedicated reporting API was found in the inspected source. Dashboards summarize existing API data.
- The frontend API base URL is currently a local development URL. A deployment needs its backend URL configured for that environment.
- The app sets Hibernate `ddl-auto=none`; database creation/versioning is outside the application startup path.

### Viva practice: 40 short project-specific questions

1. **What does your project do?** It manages employee records and supports attendance, leave, salary, payroll, and payslip workflows with role-based access.
2. **What is the technology stack?** React with Vite on the frontend; Java 17 and Spring Boot on the backend; MySQL through Spring Data JPA/Hibernate.
3. **Why MySQL?** The project stores structured records with clear relationships, and MySQL works with relational SQL and Spring’s persistence stack.
4. **What is an RDBMS?** A database system that organizes information into related tables; MySQL is the RDBMS used here.
5. **What is a primary key?** A value that uniquely identifies a row, such as `employee_id` in `employees`.
6. **What is a foreign key?** A database constraint linking one table’s value to another table’s key. In this code, employee and department links are represented by ID fields; live constraints need database inspection.
7. **What is a relationship?** A logical link between records, such as an employee ID on attendance records.
8. **What is normalization?** Organizing data into separate related tables to reduce duplication; employees and attendance are separate in this project.
9. **What does CRUD mean?** Create, Read, Update, Delete. This project supports different subsets per resource; not all endpoints implement all four.
10. **What happens when an employee is created?** React posts JSON to the employee API; controller/service validate it; a repository saves the entity through JPA/Hibernate to MySQL.
11. **Why Java?** It gives the backend a strongly typed language and a mature framework ecosystem.
12. **What is Spring Boot?** A framework that configures the Java web application and its common services with less manual setup.
13. **What is Maven?** The tool that builds the backend and downloads/manages the libraries listed in `pom.xml`.
14. **What is a dependency?** A library the project uses, such as Spring Web for APIs or JJWT for tokens.
15. **What is a REST API?** A set of HTTP endpoints that let the frontend request or change backend resources.
16. **What is JSON?** A text format used for request and response data, such as the login username and password fields.
17. **What does a controller do?** It maps an HTTP path and method to backend code and returns a response.
18. **What does a service do?** It applies the business rules, such as checking a payroll period and calculating pay.
19. **What does a repository do?** It provides methods to read and save entities in the database.
20. **What is an entity?** A Java class mapped to a database table, such as `Employee` to `employees`.
21. **What is a DTO?** A request/response object shaped for the API, such as `LoginResponse`.
22. **What is JPA?** A Java persistence specification for mapping objects to relational data.
23. **What is Hibernate?** The JPA implementation used here to generate and execute persistence operations.
24. **How do JPA and Hibernate differ?** JPA defines the standard; Hibernate implements that standard in this project.
25. **What is JDBC?** Java’s lower-level database connectivity API; Hibernate uses it with the MySQL driver under JPA.
26. **What is dependency injection?** Spring creates components and supplies their dependencies, such as a repository into a service.
27. **What does Spring Security do?** It validates authentication and applies access rules to backend endpoints.
28. **What is a JWT?** A signed token the frontend sends to prove the request belongs to an authenticated user.
29. **What is BCrypt?** The algorithm used to hash passwords before they are stored.
30. **What is the difference between JWT and BCrypt?** JWT authenticates API requests; BCrypt protects stored passwords by hashing them.
31. **What is authentication versus authorization?** Authentication checks who the user is; authorization checks what that user’s role may do.
32. **What can an Admin do?** Admin endpoints cover HR operations as well as users, salary, payroll, payslips, attendance, and leave management.
33. **What can an HR Manager do?** HR Managers manage employees and organization records, attendance, employee details/documents, and leave decisions; payroll routes are not granted.
34. **What can a Payroll Manager do?** They can work with salary assignments, payroll, payslips, and a limited employee-options response for payroll.
35. **What can an Employee do?** They can access their own profile details, attendance, documents, leave requests, and payslips through self-service endpoints.
36. **What is React?** A JavaScript library used to build the project’s browser interface from components.
37. **What is JSX?** HTML-like syntax inside JavaScript that React components use to describe the interface.
38. **What are props and state?** Props are inputs from a parent; state is changing data owned by a component, such as form text or loading status.
39. **What does an Axios interceptor do here?** It adds the JWT to requests and handles non-login 401 responses by clearing the frontend session.
40. **What are a key advantage and limitation?** The layered design separates UI, business rules, and persistence; its limitation is that permissions, database schema, endpoint coverage, and deployment configuration all need careful maintenance and testing.

