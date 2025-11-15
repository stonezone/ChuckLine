#!/bin/bash

# ChuckLine MCP Server Installation Script
# This script installs all required MCP servers for the ChuckLine project

set -e  # Exit on error

echo "========================================"
echo "ChuckLine MCP Server Installation"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm $(npm -v) detected"
echo ""

# Create necessary directories
echo "📁 Creating project directories..."
mkdir -p credentials
mkdir -p knowledge_base
mkdir -p mcp-servers
echo ""

# Install global MCP servers
echo "📦 Installing MCP servers..."
echo ""

# PostgreSQL MCP Server
echo "1️⃣ Installing PostgreSQL MCP Server..."
npm install -g @modelcontextprotocol/server-postgres
echo "   ✅ PostgreSQL MCP Server installed"
echo ""

# SendGrid MCP Server (multiple implementations available)
echo "2️⃣ Installing SendGrid MCP Server..."
# Try the main implementation
npm install -g sendgrid-mcp-server || {
    echo "   ⚠️  Standard sendgrid-mcp-server not available"
    echo "   Installing alternative: @cong/sendgrid-mcp..."
    npm install -g @cong/sendgrid-mcp
}
echo "   ✅ SendGrid MCP Server installed"
echo ""

# Calendly MCP Server
echo "3️⃣ Installing Calendly MCP Server..."
npm install -g calendly-mcp-server || {
    echo "   ⚠️  Installing from GitHub source..."
    git clone https://github.com/meAmitPatil/calendly-mcp-server.git mcp-servers/calendly
    cd mcp-servers/calendly && npm install && npm run build && cd ../..
}
echo "   ✅ Calendly MCP Server installed"
echo ""

# Google Calendar MCP Server
echo "4️⃣ Installing Google Calendar MCP Server..."
npm install -g @cocal/google-calendar-mcp || {
    echo "   ⚠️  Standard package not available"
    echo "   Installing from GitHub source..."
    git clone https://github.com/nspady/google-calendar-mcp.git mcp-servers/google-calendar
    cd mcp-servers/google-calendar && npm install && npm run build && cd ../..
}
echo "   ✅ Google Calendar MCP Server installed"
echo ""

# Filesystem MCP Server
echo "5️⃣ Installing Filesystem MCP Server..."
npm install -g @modelcontextprotocol/server-filesystem
echo "   ✅ Filesystem MCP Server installed"
echo ""

# HuggingFace MCP Server
echo "6️⃣ Installing HuggingFace MCP Server..."
npm install -g @llmindset/hf-mcp-server
echo "   ✅ HuggingFace MCP Server installed"
echo ""

# Install local dependencies for custom bridges
echo "7️⃣ Installing dependencies for custom MCP bridges..."
cd mcp-servers
npm init -y > /dev/null 2>&1
npm install aws-sdk @azure/identity @azure/keyvault-secrets express body-parser
cd ..
echo "   ✅ Custom bridge dependencies installed"
echo ""

echo "========================================"
echo "✅ MCP Server installation complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and fill in your API keys"
echo "2. Add your Google OAuth credentials to credentials/google-oauth.json"
echo "3. Configure your PostgreSQL connection string"
echo "4. Run the custom bridge scripts if using AWS/Azure secrets"
echo ""
echo "To verify installation, you can run:"
echo "  npx -y @modelcontextprotocol/server-postgres --help"
echo ""