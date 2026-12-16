# Build the modified UI from the exact source revision used for v2.0.8.
ARG BUILD_VERSION
ARG BUILD_ARCH
FROM ghcr.io/georgegebbett/recipe-buddy:v2.0.8 AS builder
USER root
RUN apk add --no-cache git python3 make g++ gcompat
WORKDIR /build
RUN git clone --depth 1 --branch v2.0.8 https://github.com/georgegebbett/recipe-buddy.git . \
    && test "$(git rev-parse HEAD)" = "55474cb766bf70f6baabafce0383af2291046899"
COPY patches /tmp/ingredient-review
RUN node --test /tmp/ingredient-review/*.test.mjs \
    && cp -R /tmp/ingredient-review/overlay/. /build/ \
    && cp /tmp/ingredient-review/ingredient-parser.mjs /tmp/ingredient-review/ingredient-parser.d.mts /tmp/ingredient-review/recipe-media.mjs /tmp/ingredient-review/recipe-media.d.mts /build/src/lib/
RUN corepack enable && corepack prepare pnpm@10.6.3 --activate \
    && pnpm install --frozen-lockfile
ENV SKIP_ENV_VALIDATION=1
RUN pnpm check && pnpm build

FROM ghcr.io/georgegebbett/recipe-buddy:v2.0.8
ARG BUILD_VERSION
ARG BUILD_ARCH
USER root
RUN apk add --no-cache jq && rm -rf /home/node/app/.next
WORKDIR /home/node/app
COPY --from=builder /build/.next/standalone/ ./
COPY --from=builder /build/.next/static/ ./.next/static/
COPY --from=builder /build/LICENSE ./LICENSE
COPY run-addon.sh /run-addon.sh
RUN chmod 0755 /run-addon.sh
LABEL io.hass.version="${BUILD_VERSION}" io.hass.type="app" io.hass.arch="${BUILD_ARCH}"
CMD ["/run-addon.sh"]
