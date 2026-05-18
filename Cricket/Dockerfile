FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy project files
COPY . .

# Build the production bundle
RUN npm run build

# Configure environment variables
ENV NODE_ENV=production
ENV PORT=8080

# Expose target port
EXPOSE 8080

# Start the web service
CMD ["npm", "start"]
