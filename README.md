# Fullstack Recruitment Task

Monorepo z przykładową aplikacją SaaS: React + TypeScript, NestJS + TypeScript i MongoDB. Aplikacja pozwala zarejestrować organizację, zalogować użytkownika, zarządzać członkami organizacji oraz zapisać preferencje widoku.

Uruchomienie pełnego stacka:

```bash
docker compose up --build
```

Adresy:

- Frontend: http://localhost:5174
- API: http://localhost:3001
- MongoDB działa tylko wewnątrz sieci Docker Compose

## Testy

Frontend:

```bash
 npm --workspace apps/web run test
```

Backend:

```bash
 npm --workspace apps/api run test
```

Build:

```bash
 npm --workspace apps/web run build
 npm --workspace apps/api run build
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

Routing:

- `/login`
- `/register`
- `/`
- `/users`
- `/admin`

## Parę słów od Developera

- posłuzyłem sie AI by w pewnych kwestiach przyspieszyć sobie prace i nie marnować czasu np. na tworzenie designu
- zadanie powinno pokrywać wszystkie kryteria rekrutacyjne
- jest kilka unite testów na front i backend pokrywające najwaniesze funkcjonalnosci w realnym projekcie coverage powinien pokrywać ok 70% kodu
- w mozna było by pomyśeć o uzyciu msw (mock service worker) dla odpytywania backendu ale ze backend jest niewielki i funkcjonuje tylko lokalnie w dockerze uznałem ze nie było warto zaprzatać sobie tym głowy
- czesc frontendu nie jest wydzielona na mniejsze komponenty bo w wiekszosci przypadków nie przekraczały ok 150 linii. nie warto bylo na potrzeby taska rozdrabniac sie i marnowac czas, choc zdaje sobie sprawe ze w realnym projekcie sprawa wyglada inaczej
