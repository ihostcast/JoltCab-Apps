#!/bin/bash

# JoltCab Mobile Apps - Push to GitHub Script

echo "🚀 Pushing JoltCab Mobile Apps to GitHub..."
echo "Repository: https://github.com/ihostcast/JoltCab-Apps.git"
echo ""

cd /workspace/mobile-apps

# Check if remote exists
if git remote | grep -q "origin"; then
    echo "✅ Remote 'origin' already configured"
else
    echo "➕ Adding remote 'origin'..."
    git remote add origin https://github.com/ihostcast/JoltCab-Apps.git
fi

# Ensure we're on main branch
echo "🔄 Switching to main branch..."
git branch -M main

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push -u origin main

# Create and push tag
echo "🏷️  Creating version tag..."
git tag -a v1.0.0 -m "JoltCab Mobile Apps v1.0.0 - Initial Release"
git push origin v1.0.0

echo ""
echo "✅ Successfully pushed to GitHub!"
echo "🌐 View at: https://github.com/ihostcast/JoltCab-Apps"