#  SmartSeason Field Monitoring System

A full-stack solution for tracking agricultural field progress, managing agent assignments, and monitoring crop health.

##  Demo Credentials
- **Admin:** admin@test.com / password123
- **Field Agent:** agent@test.com / password123

## 🛠 Features
- **Dual-Role Access:** - **Admins** can create fields, assign them to agents, and see a global dashboard.
  - **Agents** see only their assigned fields and can update stages/notes.
- **Automated Status Logic:**
  - **Active:** Default status for growing crops.
  - **At Risk:** Automatically flagged if a field is >90 days old and not yet ready.
  - **Completed:** Automatically set when a field is marked as 'Harvested'.

##  Installation & Setup

### Prerequisites
- PHP 8.2+ & Composer
- Node.js & npm
- MySQL (XAMPP/WAMP)

### Backend Setup
1. `cd backend`
2. `composer install`
3. Create a `.env` file and set DB credentials.
4. `php artisan migrate --seed`
5. `php artisan serve`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Design Decisions
- **Backend:** Laravel 11 API using Sanctum for secure, token-based authentication.
- **Frontend:** React with Tailwind CSS for a clean, mobile-responsive monitoring interface.
- **Logic:** Used Laravel Model Observers (via the `booted` method) to ensure status logic is calculated on the server side for data integrity.