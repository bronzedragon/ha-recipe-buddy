ARG BUILD_VERSION
ARG BUILD_ARCH

ARG UPSTREAM_IMAGE=ghcr.io/georgegebbett/recipe-buddy:v2.0.8
FROM ${UPSTREAM_IMAGE}

ARG BUILD_VERSION
ARG BUILD_ARCH

USER root

RUN apk add --no-cache jq

COPY run-addon.sh /run-addon.sh
RUN chmod 0755 /run-addon.sh

LABEL   io.hass.version="${BUILD_VERSION}"   io.hass.type="app"   io.hass.arch="${BUILD_ARCH}"

CMD ["/run-addon.sh"]

