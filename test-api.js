// Simple API test script
// Run this after starting the server to verify endpoints

const baseUrl = process.argv[2] || process.env.API_BASE_URL || 'http://localhost:3000';

async function testAPI() {
    console.log('🧪 Testing After School Classes API...\n');
    console.log(`Base URL: ${baseUrl}\n`);
    
    try {
        // Test 1: Root endpoint
        console.log('1️⃣ Testing GET / ...');
        const rootResponse = await fetch(baseUrl);
        const rootData = await rootResponse.json();
        if (!rootResponse.ok) {
            throw new Error(`Root endpoint failed with status ${rootResponse.status}`);
        }

        console.log('✅ Root endpoint working');
        console.log('   Available endpoints:', Object.keys(rootData.endpoints || {}).length);
        
        // Test 2: Get all lessons
        console.log('\n2️⃣ Testing GET /api/lessons ...');
        const lessonsResponse = await fetch(`${baseUrl}/api/lessons`);
        const lessons = await lessonsResponse.json();
        if (!lessonsResponse.ok) {
            throw new Error(`Lessons endpoint failed with status ${lessonsResponse.status}`);
        }

        console.log(`✅ Lessons endpoint working - Found ${lessons.length} lessons`);
        
        if (lessons.length > 0) {
            console.log(`   Sample lesson: ${lessons[0].subject} - ${lessons[0].location} (£${lessons[0].price})`);
            if (lessons[0].imageUrl) {
                console.log(`   Image URL: ${lessons[0].imageUrl}`);
            }
        }
        
        if (lessons.length === 0) {
            throw new Error('No lessons found to continue testing.');
        }

        const sampleLesson = lessons[0];

        // Test 3: Get lesson by ID
        console.log('\n3️⃣ Testing GET /api/lessons/:id ...');
        const lessonByIdResponse = await fetch(`${baseUrl}/api/lessons/${sampleLesson._id}`);
        const lessonById = await lessonByIdResponse.json();
        if (!lessonByIdResponse.ok) {
            throw new Error(`Lesson by ID endpoint failed with status ${lessonByIdResponse.status}`);
        }
        console.log(`✅ Lesson by ID retrieved: ${lessonById.subject}`);

        // Test 4: Search lessons
        console.log('\n4️⃣ Testing GET /api/lessons/search?q=...');
        const searchQuery = encodeURIComponent(sampleLesson.subject.split(' ')[0]);
        const searchResponse = await fetch(`${baseUrl}/api/lessons/search?q=${searchQuery}`);
        const searchResults = await searchResponse.json();
        if (!searchResponse.ok) {
            throw new Error(`Lesson search failed with status ${searchResponse.status}`);
        }
        console.log(`✅ Lesson search returned ${searchResults.length} result(s)`);

        // Test 3: Test image serving
        if (sampleLesson.imageUrl) {
            console.log('\n5️⃣ Testing image accessibility...');
            const imageResponse = await fetch(sampleLesson.imageUrl);
            if (!imageResponse.ok) {
                throw new Error(`Image request failed with status ${imageResponse.status}`);
            }
            console.log('✅ Sample lesson image is accessible');
        } else {
            console.log('\nℹ️ Sample lesson did not include an imageUrl; skipped image test.');
        }

        // Test 6: Orders endpoints
        console.log('\n6️⃣ Testing POST /api/orders ...');
        const orderPayload = {
            name: 'Test User',
            phone: '01234567890',
            lessons: [
                {
                    _id: sampleLesson._id,
                    subject: sampleLesson.subject,
                    price: sampleLesson.price,
                    location: sampleLesson.location,
                    spaces: sampleLesson.spaces ?? 0
                }
            ],
            total: sampleLesson.price,
            date: new Date().toISOString()
        };

        const orderResponse = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderPayload)
        });

        const orderData = await orderResponse.json();
        if (!orderResponse.ok) {
            throw new Error(`Order creation failed with status ${orderResponse.status}: ${orderData.error || 'Unknown error'}`);
        }

        console.log(`✅ Order created successfully (ID: ${orderData.orderId})`);

        console.log('\n7️⃣ Testing GET /api/orders ...');
        const ordersResponse = await fetch(`${baseUrl}/api/orders`);
        const orders = await ordersResponse.json();
        if (!ordersResponse.ok) {
            throw new Error(`Orders endpoint failed with status ${ordersResponse.status}`);
        }
        console.log(`✅ Orders endpoint working - Found ${orders.length} order(s)`);
        
        console.log('\n✅ All tests passed! API is working correctly.\n');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.log('\n💡 Make sure the server is running with: npm start\n');
    }
}

testAPI();
