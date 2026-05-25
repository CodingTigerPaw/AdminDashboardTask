# Fullstack Recruitment Task

Monorepo z przykładową aplikacją SaaS: React + TypeScript, NestJS + TypeScript i MongoDB. Aplikacja pozwala zarejestrować organizację, zalogować użytkownika, zarządzać członkami organizacji oraz zapisać preferencje widoku.

## Szybki Start

Wymagania:

- Docker
- Docker Compose

Uruchomienie pełnego stacka:

```bash
docker compose up --build
```

Adresy:

- Frontend: http://localhost:5174
- API: http://localhost:3001
- MongoDB działa tylko wewnątrz sieci Docker Compose

Zatrzymanie aplikacji:

```bash
docker compose down
```

Usunięcie danych MongoDB:

```bash
docker compose down -v
```

Do pracy lokalnej w IDE warto zainstalować zależności na hoście:

```bash
npm install
```

Projekt ma `.nvmrc` ustawione na Node 22.

## Testy

Frontend:

```bash
nvm exec 22 npm --workspace apps/web run test
```

Backend:

```bash
nvm exec 22 npm --workspace apps/api run test
```

Build:

```bash
nvm exec 22 npm --workspace apps/web run build
nvm exec 22 npm --workspace apps/api run build
```

## Struktura

```text
apps/
  api/  - NestJS API
  web/  - React + Vite
docker-compose.yml
package.json
```

## Najważniejsze Założenia

Rejestracja tworzy nową organizację oraz pierwszego użytkownika z rolą `admin`. Admin może dodać kolejnych użytkowników do swojej organizacji. Nowi użytkownicy dostają domyślne preferencje i mogą od razu się zalogować.

Autentykacja używa JWT w HttpOnly cookie. Frontend nie zapisuje tokenu w `localStorage`; cookie jest ustawiane przez backend po rejestracji/logowaniu i wysyłane automatycznie przy requestach do API.

Backend nie ufa `organizationId` z frontendu. Zakres organizacji i rola użytkownika pochodzą z JWT:

- `JwtAuthGuard` weryfikuje token i ustawia `req.user`,
- `@CurrentUser()` udostępnia dane sesji w kontrolerach,
- `@Roles('admin')` i `RolesGuard` chronią endpointy admina.

## API W Skrócie

Auth:

- `POST /auth/register` - tworzy organizację, admina i preferencje
- `POST /auth/login` - loguje użytkownika
- `POST /auth/logout` - czyści cookie sesji
- `GET /auth/profile` - odbudowuje sesję frontendu

Preferences:

- `GET /preferences` - pobiera preferencje aktualnego użytkownika
- `PUT /preferences` - zapisuje preferencje i zwraca zapisany dokument z `updatedAt`

Users:

- `GET /users` - lista użytkowników z organizacji aktualnego użytkownika
- `POST /users` - tworzy użytkownika w tej samej organizacji, tylko dla `admin`

## Frontend W Skrócie

Frontend używa:

- Vite + React + TypeScript
- Tailwind CSS
- Zustand
- React Hook Form + Zod
- React Router
- Vitest + Testing Library

Po starcie aplikacji frontend próbuje odbudować sesję przez `GET /auth/profile` i równolegle pobiera `GET /preferences`. Preferencje są trzymane w osobnym store i sterują m.in. motywem oraz kolumnami tabeli użytkowników.

Routing:

- `/login`
- `/register`
- `/`
- `/users`
- `/admin`

## Dane

Główne kolekcje MongoDB:

- `Organization`: `name`, `createdAt`
- `User`: `firstName`, `lastName`, `email`, `password`, `organizationId`, `role`
- `Preferences`: `userId`, `theme`, `tablePreferences`, `updatedAt`

Hasła są hashowane przez `bcrypt`. Email użytkownika jest unikalny globalnie.

## Możliwa Rozbudowa

Kierunki, które naturalnie rozwijają projekt:

- test integracyjny rejestracji/logowania na backendzie z testową bazą MongoDB,
- test UI dla całego flow preferencji: save, reset, błędy walidacji,
- wspólny kontrakt typów API między frontendem i backendem,
- wydzielenie domyślnych preferencji backendu do jednej stałej,
- centralne komunikaty błędów backendu,
- obsługa wygasania sesji po stronie frontendu,
- prosty audit log dla zmian użytkowników,
- paginacja i wyszukiwanie użytkowników,
- E2E test Playwright dla rejestracji, logowania i dodania użytkownika.

Projekt celowo nie zawiera email verification, password reset, OAuth, zaawansowanego RBAC ani produkcyjnej infrastruktury. Zakres jest ograniczony do czytelnego, działającego slice'u rekrutacyjnego.
