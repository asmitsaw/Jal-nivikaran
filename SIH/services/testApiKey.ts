/**
 * Test API Key Configuration
 * Run this to verify your API key is properly configured
 */

export const testApiKeyConfiguration = async () => {
  console.log("🔍 Testing API Key Configuration...\n");

  // Test 1: Check if API key is set
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
  
  console.log("Test 1: API Key Configuration");
  console.log("------------------------------");
  if (!apiKey || apiKey.trim() === "") {
    console.log("❌ FAIL: API key is not configured");
    console.log("   Fix: Add EXPO_PUBLIC_GEMINI_API_KEY to .env file");
    return false;
  } else {
    console.log("✅ PASS: API key is configured");
    console.log(`   Key (first 20 chars): ${apiKey.substring(0, 20)}...`);
  }

  // Test 2: Check API key format
  console.log("\nTest 2: API Key Format");
  console.log("---------------------");
  if (apiKey.startsWith("AIza")) {
    console.log("✅ PASS: API key format looks correct (starts with 'AIza')");
  } else {
    console.log("⚠️  WARNING: API key doesn't start with 'AIza'");
    console.log("   This might be incorrect. Check your key.");
  }

  // Test 3: Check for common formatting issues
  console.log("\nTest 3: Common Formatting Issues");
  console.log("--------------------------------");
  let hasIssues = false;

  if (apiKey.includes('"') || apiKey.includes("'")) {
    console.log("❌ FAIL: API key contains quotes");
    console.log("   Fix: Remove quotes from .env file");
    hasIssues = true;
  }

  if (apiKey.startsWith(" ") || apiKey.endsWith(" ")) {
    console.log("❌ FAIL: API key has leading/trailing spaces");
    console.log("   Fix: Remove spaces from .env file");
    hasIssues = true;
  }

  if (!hasIssues) {
    console.log("✅ PASS: No common formatting issues detected");
  }

  // Test 4: Test actual API call
  console.log("\nTest 4: API Connectivity");
  console.log("------------------------");
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Say 'Hello' in one word",
                },
              ],
            },
          ],
        }),
      }
    );

    console.log(`Response Status: ${response.status}`);

    if (response.status === 200) {
      console.log("✅ PASS: API is working correctly");
      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log(`   Response: "${content}"`);
      return true;
    } else if (response.status === 429) {
      console.log("❌ FAIL: API quota exceeded (429)");
      console.log("   Fix: Wait 24 hours or use a new API key");
      const errorData = await response.json().catch(() => ({}));
      console.log(`   Details: ${JSON.stringify(errorData).substring(0, 200)}`);
      return false;
    } else if (response.status === 401 || response.status === 403) {
      console.log(`❌ FAIL: API authentication failed (${response.status})`);
      console.log("   Fix: Check your API key is correct");
      const errorData = await response.json().catch(() => ({}));
      console.log(`   Details: ${JSON.stringify(errorData).substring(0, 200)}`);
      return false;
    } else {
      console.log(`❌ FAIL: API returned status ${response.status}`);
      const errorData = await response.json().catch(() => ({}));
      console.log(`   Details: ${JSON.stringify(errorData).substring(0, 200)}`);
      return false;
    }
  } catch (error) {
    console.log("❌ FAIL: Could not connect to API");
    console.log(`   Error: ${error}`);
    return false;
  }
};

// Test alternative models
export const testAlternativeModels = async () => {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
  
  if (!apiKey) {
    console.log("⚠️  Cannot test models without API key");
    return;
  }

  const models = [
    "gemini-2.0-flash",
    "gemini-1.5-pro",
    "gemini-1.5-flash",
    "gemini-pro",
  ];

  console.log("\nTesting Alternative Models");
  console.log("---------------------------");

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: "Hi",
                  },
                ],
              },
            ],
          }),
        }
      );

      if (response.status === 200) {
        console.log(`✅ ${model}: Available`);
      } else if (response.status === 429) {
        console.log(`⚠️  ${model}: Quota exceeded`);
      } else if (response.status === 404) {
        console.log(`❌ ${model}: Not available`);
      } else {
        console.log(`⚠️  ${model}: Status ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ ${model}: Error - ${error}`);
    }
  }
};

// Export a simple test function to call from component
export const runApiTest = async () => {
  console.log("\n" + "=".repeat(50));
  console.log("API KEY CONFIGURATION TEST");
  console.log("=".repeat(50) + "\n");

  const isConfigured = await testApiKeyConfiguration();

  if (isConfigured) {
    console.log("\n✅ All tests passed! Your API is ready to use.");
  } else {
    console.log("\n❌ Some tests failed. Please check the issues above.");
  }

  // Also test alternative models
  await testAlternativeModels();

  console.log("\n" + "=".repeat(50) + "\n");
};
