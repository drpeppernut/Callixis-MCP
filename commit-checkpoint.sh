#!/bin/bash

# Checkpoint commit script for Callixis MCP

echo "Committing checkpoint: $1"

git add .
git commit -m "$1"
git push origin main