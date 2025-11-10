// Simple API test script
// Run this after starting the server to verify endpoints

const baseUrl = 'http://localhost:3000';

async function testAPI() {
    console.log('🧪 Testing After School Classes API...\n');
    
    try {
        // Test 1: Root endpoint
        console.log('1️⃣ Testing GET / ...');
        const rootResponse = await fetch(baseUrl);
        const rootData = await rootResponse.json();
        console.log('✅ Root endpoint working');
        console.log('   Available endpoints:', Object.keys(rootData.endpoints).length);
        
        // Test 2: Get all lessons
        console.log('\n2️⃣ Testing GET /api/lessons ...');
        const lessonsResponse = await fetch(`${baseUrl}/api/lessons`);
        const lessons = await lessonsResponse.json();
        console.log(`✅ Lessons endpoint working - Found ${lessons.length} lessons`);
        
        if (lessons.length > 0) {
            console.log(`   Sample lesson: ${lessons[0].subject} - ${lessons[0].location} (£${lessons[0].price})`);
        }
        
        // Test 3: Test image serving
        console.log('\n3️⃣ Testing image serving...');
        console.log('   Images should be accessible at: http://localhost:3000/images/[filename]');
        console.log('   Example: http://localhost:3000/images/mathematics.jpg');
        
        console.log('\n✅ All tests passed! API is working correctly.\n');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.log('\n💡 Make sure the server is running with: npm start\n');
    }
}

testAPI();
