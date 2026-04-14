#!/bin/bash
# tests/security/security-scan.sh

echo "🔒 Running Security Tests for Empathica"
echo "======================================"

# Dependency vulnerability scan
echo "1. Scanning for vulnerable dependencies..."
npm audit --audit-level=high
retire --path ./ --outputformat json --outputpath retire-report.json

# OWASP ZAP security scan
echo "2. Running OWASP ZAP security scan..."
docker run -v $(pwd):/zap/wrk -t owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:3000 \
  -g gen.conf \
  -r zap-report.html

# SSL/TLS configuration test
echo "3. Testing SSL/TLS configuration..."
testssl.sh --color 0 empathica.app:443

# Security headers test
echo "4. Testing security headers..."
curl -I https://empathica.app | grep -i "security\|x-"

# Rate limiting test
echo "5. Testing rate limiting..."
for i in {1..11}; do
  curl -X POST https://empathica.app/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}' \
    -w "Request $i: %{http_code}\n" \
    -o /dev/null \
    -s
done

# SQL injection test
echo "6. Testing SQL injection prevention..."
curl -X GET "https://empathica.app/api/reflections?emotion=' OR '1'='1"

# XSS test
echo "7. Testing XSS prevention..."
curl -X POST https://empathica.app/api/reflections \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text":"<script>alert(\"xss\")</script>Test"}' \
  -w "Status: %{http_code}\n"

echo "✅ Security tests completed!"