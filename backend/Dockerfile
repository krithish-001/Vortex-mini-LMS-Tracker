FROM node:20-alpine

WORKDIR /app

# Install dependencies with clean install for deterministic builds
COPY package*.json ./
RUN npm ci --prefer-offline

# Copy application source
COPY . .

# Expose the Express port
EXPOSE 5000

# Use node directly in production (nodemon is for development only)
CMD ["node", "server.js"]
