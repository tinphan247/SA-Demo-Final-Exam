#!/usr/bin/env bash
set -e
echo "1. Sync static MFE bundles to S3/MinIO..."
echo "aws s3 sync ./micro-frontends/cart s3://shopmini-mfe/cart/ --delete"
echo "2. Invalidate CDN CloudFront path..."
echo "aws cloudfront create-invalidation --distribution-id DIST_ID --paths '/cart/remoteEntry.js'"
