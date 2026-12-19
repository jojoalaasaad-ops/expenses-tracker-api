# Personal Expense Tracker API

## Run
1. Start MongoDB locally (default: `mongodb://127.0.0.1:27017/expense-tracker`)
2. `npm install`
3. `npm run dev` (or `npm start`)

Optional env vars: `PORT`, `MONGODB_URL`, `JWT_SECRET`.

## Endpoints
| Method | Path | Auth |
|---|---|---|
| POST | /users | no |
| POST | /login | no |
| GET / PATCH / DELETE | /profile | yes |
| DELETE | /logout, /logoutAll | yes |
| POST / GET | /expenses | yes |
| GET / PATCH / DELETE | /expenses/:id | yes |

Send `Authorization: Bearer <token>` on protected routes.

## Sample bodies
POST /users: `{"username":"Ann","email":"ann@test.com","password":"Passw0rd!"}`
POST /expenses: `{"title":"Lunch","amount":120,"category":"Food","notes":"work","isPaid":true}`
