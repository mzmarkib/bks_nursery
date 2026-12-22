FROM nginx:1.27-alpine
RUN apk add --no-cache unzip
COPY nursery-studio-bundle.zip /tmp/nursery-studio-bundle.zip
RUN unzip -q /tmp/nursery-studio-bundle.zip -d /usr/share/nginx/html/ \
    && rm /tmp/nursery-studio-bundle.zip \
    && test -s /usr/share/nginx/html/index.html \
    && test -s /usr/share/nginx/html/app.js \
    && test -s /usr/share/nginx/html/book.json \
    && test -s /usr/share/nginx/html/assets/spreads/cover.webp
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1
