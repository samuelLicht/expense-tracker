# Expense Tracker 💰

Fullstack expense tracker with JWT authentication, CRUD operations and charts built with Node.js, Express, MongoDB and Chart.js.

## Tech Stack

**Backend**
- Node.js
- Express
- MongoDB + Mongoose
- JSON Web Token (JWT)
- bcryptjs

**Frontend**
- HTML5
- CSS3
- JavaScript (Vanilla)
- Chart.js

## Features

- User registration and login with JWT
- Add income and expense transactions
- Filter transactions by type and category
- Dashboard with total income, expenses and balance
- Doughnut chart with expenses by category
- Delete transactions
- Each user only accesses their own data

## Categories

Food, Transport, Housing, Health, Entertainment, Education, Shopping, Other

## Getting Started

1. Clone the repository
```bash
git clone https://github.com/samuelLicht/expense-tracker.git
```

2. Install dependencies
```bash
npm install
```

3. Create a `.env` file in the root directory
```env
PORT=3002
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=24h
```

4. Start the server
```bash
node server.js
```

5. Open `http://localhost:3002` in your browser

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | No |
| POST | /api/auth/login | Login | No |
| GET | /api/auth/profile | Get profile | Yes |

### Expenses
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/expenses | Create transaction | Yes |
| GET | /api/expenses | Get all transactions | Yes |
| GET | /api/expenses/summary | Get summary and totals | Yes |
| PUT | /api/expenses/:id | Update transaction | Yes |
| DELETE | /api/expenses/:id | Delete transaction | Yes |

## Author

Samuel Díaz — [GitHub](https://github.com/samuelLicht) · [LinkedIn](https://www.linkedin.com/in/samuel-díaz-67abbb374)