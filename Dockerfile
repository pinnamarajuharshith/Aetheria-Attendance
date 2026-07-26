# Use Alpine Linux for an ultra-lightweight, secure base
FROM alpine:3.21

# Install Node.js, Python, build tools, and canvas native dependencies
RUN apk add --no-cache nodejs npm python3 build-base sqlite pkgconfig pixman-dev cairo-dev pango-dev libjpeg-turbo-dev giflib-dev

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm install --production

# Copy the application files (Backend, Compiled Frontend)
COPY server_obfuscated.js server.js
COPY db_migration_obfuscated.js db_migration.js
# The built frontend
COPY dist/ ./dist/
# Any models or uploads needed
COPY public/ ./public/
COPY uploads/ ./uploads/
COPY database/ ./database/
COPY src/utils/ ./src/utils/

# Secure the environment (Optional: remove build tools after install to shrink image)
RUN apk del build-base

# Expose the web portal port
EXPOSE 3001

# Start the Node.js backend
CMD ["node", "server.js"]
