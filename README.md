# After School Classes - Express.js API

RESTful API for managing after-school class bookings with MongoDB Atlas backend.

## Features
- ✅ Full CRUD operations for lessons
- ✅ Order management system
- ✅ MongoDB Atlas integration
- ✅ Advanced search functionality with text indexing
- ✅ Static image serving
- ✅ CORS enabled for frontend integration
- ✅ Environment-based configuration

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas
- **Dependencies:** cors, dotenv, mongodb driver

## Quick Start

### 1. Installation
```bash
npm install
```

### 2. Configuration
Copy `.env.example` to `.env` and add your MongoDB Atlas connection string:
```
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start the server: `npm start` (default port 3000)
5. Access API locally at: `http://localhost:3000`
6. Production API: `https://emma-backend-coursework.onrender.com`
```bash
npm run dev
```

Production mode:

## Documentation
- See `SETUP.md` for detailed setup instructions
- See `API_DOCUMENTATION.md` for complete API reference
- See `postman_sample.json` for Postman test collection

## Project Structure
```
express-app/
├── server.js           # Main server file
├── seed.js             # Database seeding script
├── lessons.json        # Lesson data
├── images/             # Images served from `/images` directory (ensure files are uploaded in deployment environment)
├── .env.example        # Environment variables template
└── package.json        # Dependencies and scripts
```

## API Endpoints

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:id` - Get lesson by ID
- `GET /api/lessons/search?q=query` - Search lessons
- `POST /api/lessons` - Create new lesson
- `PUT /api/lessons/:id` - Update lesson
- `DELETE /api/lessons/:id` - Delete lesson

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order

## Setup Instructions

See SETUP_INSTRUCTIONS.txt in the root folder for detailed setup steps.

## Technologies

- Node.js
- Express.js
- MongoDB Atlas (native driver)
- CORS

## License

ISC
