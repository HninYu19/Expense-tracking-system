# Expense Tracking System 
A full-stack Expense Tracking application built with MongoDB, Express.js, React.js, and Node.js (MERN) – designed to help users manage personal finances with secure authentication, intuitive data visualization, and seamless data export capabilities.

## 🚀 Key Features
### 1. Secure User Authentication
- JWT (JSON Web Token) based authentication for login/sign-up.
- Password hashing (bcrypt) to ensure user credentials are stored securely.
- Protected routes: Unauthenticated users cannot access the dashboard/financial data.
- Session management: Automatic logout on token expiration for enhanced security.

### 2. Comprehensive Dashboard Overview
- At-a-glance summary cards displaying:
  - Total account balance (Income - Expenses).
  - Total monthly/yearly income.
  - Total monthly/yearly expenses.
- Quick access to key financial metrics without navigating to separate pages.

### 3. Income Management
- **Add Income**: Create new income entries with details (amount, source, date, description, category).
- **View Income**: List all income records with filter/sort options (by date, category, amount).
- **Delete Income**: Safe deletion of income entries with confirmation alerts to prevent accidental removal.
- **Export Income**: Download income data as Excel (.xlsx) files for offline record-keeping.

### 4. Expense Management
- **Add Expenses**: Log expenses with customizable categories (e.g., food, rent, utilities, entertainment).
- **View Expenses**: Tabular/ card-based view of expenses with search/filter functionality.
- **Delete Expenses**: Hover-based delete button for quick removal (with confirmation prompt).
- **Export Expenses**: Export all expense data to Excel for budgeting/ tax purposes.
- **Category-Based Tracking**: Categorize expenses to identify spending patterns.

### 5. Interactive Data Visualization
- **Pie Charts**: Breakdown of expenses by category (e.g., 30% food, 20% rent).
- **Bar Charts**: Compare monthly income vs. expenses.
- **Line Charts**: Track income/expense trends over time (weekly/monthly/yearly).
- Customizable chart legends and color coding for easy readability.

### 6. Recent Transactions
- Real-time display of the latest income/expense entries (sorted by date, newest first).
- Quick access to recent financial activity without navigating to full income/expense lists.
- Condensed card view for minimal scrolling and maximum usability.

### 7. Excel Report Exports
- One-click export of all income/expense data to Excel (.xlsx) format.
- Structured spreadsheets with columns for date, amount, category, description, and type (income/expense).
- Compatible with all Excel versions for offline analysis/reporting.

### 8. Intuitive Navigation
- Responsive sidebar menu with links to:
  - Dashboard (home)
  - Income Management
  - Expense Management
  - Logout (secure session termination)
- Mobile-friendly design (collapsible sidebar for smaller screens).

### 9. Safe Delete Functionality
- Hover-triggered delete buttons on income/expense cards (reduces accidental clicks).
- Confirmation modals/alerts before final deletion (prevents data loss).
- Immediate UI update after deletion (no page refresh required).

## 🛠️ Tech Stack
### Frontend
- React.js (Vite for bundling)
- React Router (navigation)
- Axios (API calls)
- Chart.js (data visualization)
- React Hooks (state management)
- CSS (responsive design)

### Backend
- Node.js
- Express.js (API routing)
- MongoDB (database)
- Mongoose (ODM for MongoDB)
- JWT (authentication)
- Bcrypt (password hashing)
- Multer (file uploads)
- XLSX (Excel export)
- Nodemon (development server)

## 📦 Installation & Setup
### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm/yarn

### Steps
1. Clone the repo:
   ```bash
   git clone https://github.com/HninYu19/Expense-tracking-system.git
   cd Expense-tracking-system
   
2. Install backend dependencies:
cd backend
npm install

3.Install frontend dependencies:
cd ../frontend/expense-tracker
npm install

4. Create a .env file in the backend folder (add these variables):
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key

5.Run the backend server:
cd backend
npm run dev

6.Run the frontend app:
cd ../frontend/expense-tracker
npm run dev

7.Open your browser: http://localhost:5173 (Vite default port)
