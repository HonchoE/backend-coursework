# Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- npm or yarn

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Update `MONGODB_URI` with your MongoDB Atlas connection string

3. **Seed the Database**
   ```bash
   npm run seed
   ```

4. **Start the Server**
   ```bash
   npm start
   ```
   or for development with auto-reload:
   ```bash
   npm run dev
   ```

## Testing the API
The server will run on `http://localhost:3000`

Visit the root endpoint to see all available API routes.
