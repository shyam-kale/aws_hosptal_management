# 🏥 Hospital Management System

A full-stack hospital management system built with React (frontend) and FastAPI (backend), integrated with AWS services.

## 🚀 Features

- **Patient Management** - Create, view, edit, and delete patient records
- **Appointment Scheduling** - Schedule and manage appointments
- **Bed Management** - Track and assign beds across 6 wards (80 beds total)
- **Dashboard** - Overview with statistics and charts
- **Doctors, Billing, Reports** - Additional management pages
- **AWS Integration** - RDS (PostgreSQL), S3 (file storage), Cognito (authentication)

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router v6
- Axios
- Recharts (for charts)
- Vite

### Backend
- Python 3.x
- FastAPI
- SQLAlchemy
- PostgreSQL (AWS RDS)
- Pydantic
- AWS SDK (boto3)

### AWS Services
- **RDS** - PostgreSQL database
- **S3** - Document storage
- **Cognito** - User authentication

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- AWS Account
- Git

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd hospital-system
```

### 2. Backend Setup

```bash
cd backend-python

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env with your AWS credentials
# DB_HOST=your-rds-endpoint
# AWS_ACCESS_KEY_ID=your-access-key
# AWS_SECRET_ACCESS_KEY=your-secret-key
# S3_BUCKET_NAME=your-bucket-name
# COGNITO_USER_POOL_ID=your-pool-id
# COGNITO_CLIENT_ID=your-client-id

# Initialize beds (run once)
python init_beds.py

# Start backend server
python -m uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# VITE_API_URL=http://localhost:8000
# VITE_COGNITO_USER_POOL_ID=your-pool-id
# VITE_COGNITO_CLIENT_ID=your-client-id

# Start frontend server
npm run dev
```

## 🌐 Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

## 🔐 Authentication

The system uses AWS Cognito for authentication. For development, a dev token is available:
- Login with any email/password
- System automatically uses dev-token with admin role

## 📊 Database Schema

### Patients Table
- Patient demographics
- Medical history
- Allergies
- Assigned bed
- Document references

### Appointments Table
- Patient ID
- Doctor ID
- Scheduled time
- Status (scheduled, completed, cancelled)
- Reason and notes

### Beds Table
- Bed ID and number
- Ward assignment
- Status (Available, Occupied, Reserved, Maintenance)
- Patient assignment
- Assignment timestamp

## 🗂️ Project Structure

```
hospital-system/
├── backend-python/
│   ├── config/          # Configuration files
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── main.py          # FastAPI app
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   └── styles/      # CSS styles
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔧 Useful Scripts

### Backend

```bash
# View all data in database
python view_data.py

# Initialize beds
python init_beds.py

# Start server
python -m uvicorn main:app --reload --port 8000
```

### Frontend

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 💰 AWS Costs

- **RDS (db.t4g.micro):** ~$15-20/month
- **S3:** ~$0.01/month (first 5GB free)
- **Cognito:** FREE (up to 50,000 users/month)

## 🛡️ Security Notes

- Never commit `.env` files
- Keep AWS credentials secure
- Use IAM roles with minimal permissions
- Enable MFA on AWS account
- Regularly rotate access keys

## 📝 License

This project is for educational purposes.

## 👨‍💻 Author

Created as a hospital management system demonstration project.
