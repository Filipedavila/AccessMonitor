FROM node:20-alpine AS base 

WORKDIR /app


COPY package*.json ./

RUN npm ci

FROM base AS development
COPY --from=base /app/node_modules ./node_modules

COPY . .

ARG ACCESSMONITOR_API_URL
ARG VITE_BASE_URL

ENV ACCESSMONITOR_API_URL=$ACCESSMONITOR_API_URL
ENV VITE_BASE_URL=$VITE_BASE_URL

EXPOSE 3001
CMD [ "npm", "run", "dev", "--", "--host" ]

FROM  base AS builder
WORKDIR /app
COPY . .
ARG ACCESSMONITOR_API_URL
ARG VITE_BASE_URL

ENV ACCESSMONITOR_API_URL=$ACCESSMONITOR_API_URL
ENV VITE_BASE_URL=$VITE_BASE_URL
RUN npm run build:noenv

FROM httpd:alpine AS production

RUN sed -i 's/#LoadModule rewrite_module/LoadModule rewrite_module/' /usr/local/apache2/conf/httpd.conf && \
    sed -i 's/AllowOverride None/AllowOverride All/g' /usr/local/apache2/conf/httpd.conf
RUN echo "AllowEncodedSlashes NoDecode" >> /usr/local/apache2/conf/httpd.conf
WORKDIR /usr/local/apache2/htdocs/
COPY --from=builder /app/build /usr/local/apache2/htdocs
COPY --from=builder /app/.htaccess /usr/local/apache2/htdocs

RUN printf '%s\n' \
    '#!/bin/sh' \
    'TARGET_FILE="/usr/local/apache2/htdocs/config.json"' \
    'echo "=== Generating Runtime Configuration ==="' \
    'cat << EOF > "$TARGET_FILE"' \
    '{' \
    '  "ACCESSMONITOR_API_URL": "${ACCESSMONITOR_API_URL}",' \
    '  "VITE_BASE_URL": "${VITE_BASE_URL:-/}"' \
    '}' \
    'EOF' \
    'echo "=== Configuration generated ==="' \
    'exec "$@"' > /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
EXPOSE 80
CMD ["httpd-foreground"]