#!/bin/bash
# Script to package Lambda deployment

set -e

echo "🔨 Building TypeScript..."
npm run build

echo "📦 Creating Lambda deployment package..."

# Create temporary directory
TEMP_DIR=$(mktemp -d)
echo "Using temp directory: $TEMP_DIR"

# Copy dist files
echo "Copying compiled files..."
cp -r dist/* "$TEMP_DIR/"

# Copy node_modules (production only)
echo "Copying node_modules..."
npm install --production --prefix "$TEMP_DIR" --package-lock-only=false 2>/dev/null || {
  # Fallback: copy from current directory
  echo "Installing production dependencies..."
  cp -r node_modules "$TEMP_DIR/" 2>/dev/null || {
    echo "⚠️  Warning: Could not copy node_modules. Make sure to run 'npm install' first."
  }
}

# Create zip file
ZIP_FILE="lambda-deployment.zip"
cd "$TEMP_DIR"
zip -r "$OLDPWD/$ZIP_FILE" . -q
cd "$OLDPWD"

# Cleanup
rm -rf "$TEMP_DIR"

echo "✅ Lambda package created: $ZIP_FILE"
echo "📊 Package size: $(du -h $ZIP_FILE | cut -f1)"
echo ""
echo "Next steps:"
echo "1. Go to AWS Lambda Console"
echo "2. Upload $ZIP_FILE to your function"
echo "3. Set handler to: lambda.handler"
echo "4. Configure environment variables (see LAMBDA_DEPLOYMENT.md)"


