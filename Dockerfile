FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css app.js book.json /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY artwork.sha256 /tmp/artwork.sha256
RUN cd /usr/share/nginx/html && sha256sum -c /tmp/artwork.sha256 && rm /tmp/artwork.sha256 && nginx -t
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1
