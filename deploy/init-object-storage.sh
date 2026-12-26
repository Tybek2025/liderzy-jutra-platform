#!/bin/sh
set -eu

HOST="http://${S3_HOST:-object-storage}:9000"
BUCKET="${S3_BUCKET_NAME:-liderzyjutra}"
ORIGIN="${APP_ORIGIN:-https://beta.liderzyjutra.com}"

echo "Waiting for object storage at ${HOST}"

i=0
while [ "$i" -lt 30 ]; do
  if mc alias set local "${HOST}" "${S3_ACCESS_KEY_ID}" "${S3_SECRET_ACCESS_KEY}" >/dev/null 2>&1; then
    break
  fi
  i=$((i + 1))
  sleep 2
done

mc alias set local "${HOST}" "${S3_ACCESS_KEY_ID}" "${S3_SECRET_ACCESS_KEY}"

if mc ls "local/${BUCKET}" >/dev/null 2>&1; then
  echo "Bucket '${BUCKET}' already exists"
else
  mc mb "local/${BUCKET}"
  echo "Created bucket '${BUCKET}'"
fi

CORS_FILE="$(mktemp)"
cat >"${CORS_FILE}" <<EOF
{
  "CORSRules": [
    {
      "AllowedOrigins": ["${ORIGIN}"],
      "AllowedMethods": ["GET", "HEAD", "PUT", "POST"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag", "Content-Length", "x-amz-request-id"],
      "MaxAgeSeconds": 3600
    }
  ]
}
EOF

if mc cors set "local/${BUCKET}" "${CORS_FILE}" >/dev/null 2>&1; then
  echo "Configured CORS for ${ORIGIN}"
else
  echo "CORS set is not supported by this storage server; signed GET URLs still work"
fi

rm -f "${CORS_FILE}"
echo "Object storage setup complete"
