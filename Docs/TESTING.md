# Testing Guide

## Manual Testing Steps

### 1. Seed the Database (First Time Setup)

```bash
npm run seed
```

Expected output:
- Connection to MongoDB
- Deletion of existing lessons
- Insertion of 12 lessons
- Creation of search indexes

### 2. Start the Server

```bash
npm start
```

Server should start on port 3000 (or your configured PORT).

### 3. Test API Endpoints

#### Test with Browser
Visit: `http://localhost:3000/`

You should see the API documentation with all available endpoints.

#### Test Lessons Endpoint
Visit: `http://localhost:3000/api/lessons`

Should return JSON array of 12 lessons.

#### Test Image Serving
Visit: `http://localhost:3000/images/mathematics.jpg`

Should serve the image (404 if not added yet).

### 4. Run Automated Tests

```bash
node test-api.js
```

This will test:
- Root endpoint
- Lessons endpoint
- Image serving configuration

## Testing with Postman

Import `postman_sample.json` into Postman for comprehensive API testing.

### Key Test Cases:
1. GET all lessons
2. GET lesson by ID
3. Search lessons
4. Create order
5. Update lesson spaces

## Testing with Frontend

1. Start Express server: `npm start` (in express-app/)
2. Start Vue app: `npm run dev` (in vue-app/)
3. Open Vue app at `http://localhost:5173`
4. Test:
   - Browse lessons
   - Search functionality
   - Add to cart
   - Checkout process

## Common Issues

### MongoDB Connection Error
- Verify MONGODB_URI in .env file
- Check MongoDB Atlas IP whitelist
- Ensure database user has proper permissions

### CORS Error
- Server has CORS enabled by default
- If issues persist, check CORS configuration in server.js

### Port Already in Use
- Change PORT in .env file
- Or kill the process using port 3000
