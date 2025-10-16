#!/usr/bin/env node

console.log('🤖 ChatBox AI API Setup');
console.log('========================\n');

console.log('Choose your AI provider:');
console.log('1. Groq (FREE - Fast responses)');
console.log('2. OpenAI (Paid - High quality)');
console.log('3. Anthropic Claude (Paid - Advanced)');
console.log('4. Skip (Use fallback responses)\n');

const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter your choice (1-4): ', (choice) => {
  switch(choice) {
    case '1':
      setupGroq();
      break;
    case '2':
      setupOpenAI();
      break;
    case '3':
      setupAnthropic();
      break;
    case '4':
      console.log('✅ Using fallback responses. You can set up AI later by editing .env file.');
      rl.close();
      break;
    default:
      console.log('❌ Invalid choice. Please run the script again.');
      rl.close();
  }
});

function setupGroq() {
  console.log('\n🚀 Setting up Groq (FREE AI API)');
  console.log('==================================');
  console.log('1. Go to: https://console.groq.com/');
  console.log('2. Sign up for a free account');
  console.log('3. Go to API Keys section');
  console.log('4. Create a new API key');
  console.log('5. Copy the API key\n');
  
  rl.question('Enter your Groq API key: ', (apiKey) => {
    if (apiKey.trim()) {
      updateEnvFile('groq', apiKey.trim());
      console.log('✅ Groq API configured! Restart your server to use AI responses.');
    } else {
      console.log('❌ No API key provided. Setup cancelled.');
    }
    rl.close();
  });
}

function setupOpenAI() {
  console.log('\n🚀 Setting up OpenAI');
  console.log('====================');
  console.log('1. Go to: https://platform.openai.com/api-keys');
  console.log('2. Sign up or log in');
  console.log('3. Create a new API key');
  console.log('4. Copy the API key\n');
  
  rl.question('Enter your OpenAI API key: ', (apiKey) => {
    if (apiKey.trim()) {
      updateEnvFile('openai', apiKey.trim());
      console.log('✅ OpenAI API configured! Restart your server to use AI responses.');
    } else {
      console.log('❌ No API key provided. Setup cancelled.');
    }
    rl.close();
  });
}

function setupAnthropic() {
  console.log('\n🚀 Setting up Anthropic Claude');
  console.log('===============================');
  console.log('1. Go to: https://console.anthropic.com/');
  console.log('2. Sign up or log in');
  console.log('3. Go to API Keys section');
  console.log('4. Create a new API key');
  console.log('5. Copy the API key\n');
  
  rl.question('Enter your Anthropic API key: ', (apiKey) => {
    if (apiKey.trim()) {
      updateEnvFile('anthropic', apiKey.trim());
      console.log('✅ Anthropic API configured! Restart your server to use AI responses.');
    } else {
      console.log('❌ No API key provided. Setup cancelled.');
    }
    rl.close();
  });
}

function updateEnvFile(provider, apiKey) {
  const fs = require('fs');
  const path = require('path');
  
  let envContent = '';
  
  // Read existing .env file if it exists
  if (fs.existsSync('.env')) {
    envContent = fs.readFileSync('.env', 'utf8');
  } else {
    // Create from template
    envContent = fs.readFileSync('env.example', 'utf8');
  }
  
  // Update the configuration
  envContent = envContent.replace(/AI_PROVIDER=.*/, `AI_PROVIDER=${provider}`);
  
  if (provider === 'groq') {
    envContent = envContent.replace(/GROQ_API_KEY=.*/, `GROQ_API_KEY=${apiKey}`);
  } else if (provider === 'openai') {
    envContent = envContent.replace(/OPENAI_API_KEY=.*/, `OPENAI_API_KEY=${apiKey}`);
  } else if (provider === 'anthropic') {
    envContent = envContent.replace(/ANTHROPIC_API_KEY=.*/, `ANTHROPIC_API_KEY=${apiKey}`);
  }
  
  // Write the updated .env file
  fs.writeFileSync('.env', envContent);
  
  console.log('\n📝 Configuration saved to .env file');
  console.log('🔄 Please restart your server:');
  console.log('   Ctrl+C to stop the server');
  console.log('   npm run server (to restart)');
}
