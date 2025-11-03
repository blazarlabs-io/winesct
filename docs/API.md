# Wine Traceability Platform API Documentation

## Overview

This document describes the REST API endpoints available in the Wine Traceability Platform. All endpoints require authentication unless otherwise specified.

**Base URL**: `https://your-domain.com/api`

> 📚 **Related Documentation**: See [Architecture Documentation](./ARCHITECTURE.md) for system architecture details, [Developer Guide](./DEVELOPER_GUIDE.md) for implementation details, and [Security Guide](./SECURITY.md) for API security best practices.

## Authentication

Most endpoints require Firebase Authentication. Include the Firebase Auth token in the request headers:

```
Authorization: Bearer <firebase-token>
```

## Endpoints

### QR Code Generation

#### Generate QR Code

Generate a QR code for a wine and upload it to Firebase Storage.

**Endpoint**: `POST /api/qr-code`

**Request Body**:

```json
{
  "wineId": "string",
  "wineUrl": "string"
}
```

**Response**:

```json
{
  "qrCodeUrl": "https://storage.googleapis.com/...",
  "success": true
}
```

**Example**:

```bash
curl -X POST https://your-domain.com/api/qr-code \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "wineId": "wine-123",
    "wineUrl": "https://your-domain.com/wine/wine-123"
  }'
```

## Data Models

### Wine

```typescript
interface Wine {
  id: string;
  wineCollectionName: string;
  wineryName: string;
  country: string;
  wineType: "Still" | "Sparkling" | "Fortified";
  wineColour: "Red" | "White" | "Rosé";
  upc: string;
  bottleSize: string;
  alcoholLevel: string;
  residualSugar?: string;
  controlledDesignationOfOrigin?: string;
  grapes?: Array<{
    variety: string;
    percentage: number;
  }>;
  wineImageUrl?: string;
  qrCodeUrl?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Winery

```typescript
interface WineryGeneralInfo {
  id: string;
  name: string;
  country: string;
  region?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  vineyardsSurface: number;
  noOfBottlesProducedPerYear: number;
  wineryHeadquarters?: {
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  createdAt: string;
  updatedAt: string;
}
```

### User Profile

```typescript
interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: "winery_owner" | "admin";
  createdAt: string;
  updatedAt: string;
}
```

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Common Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Authenticated users**: 100 requests per minute
- **Unauthenticated users**: 10 requests per minute

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1634567890
```

## Pagination

Endpoints that return lists support pagination:

**Query Parameters**:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response**:

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Webhooks (Future)

Webhooks allow you to receive real-time notifications when certain events occur:

**Supported Events**:

- `wine.created` - A new wine is created
- `wine.published` - A wine is published
- `wine.updated` - A wine is updated
- `wine.deleted` - A wine is deleted

**Webhook Payload**:

```json
{
  "event": "wine.published",
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "wineId": "wine-123",
    "wineName": "Château Example 2020",
    ...
  }
}
```

## SDKs and Libraries

### JavaScript/TypeScript

```typescript
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, getDocs } from "firebase/firestore";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Get wines
const winesSnapshot = await getDocs(collection(db, "wines"));
const wines = winesSnapshot.docs.map((doc) => ({
  id: doc.id,
  ...doc.data(),
}));
```

## Support

For API support, please contact:

- Email: api-support@your-domain.com
- Documentation: See [Documentation Index](./README.md) for complete guides
- Troubleshooting: See [Troubleshooting Guide](./TROUBLESHOOTING.md) for common issues
- GitHub Issues: https://github.com/your-org/winesct/issues

## Related Documentation

- [Architecture Documentation](./ARCHITECTURE.md) - System architecture and data models
- [Developer Guide](./DEVELOPER_GUIDE.md) - Implementation and development workflow
- [Security Guide](./SECURITY.md) - API security and authentication
- [Setup Guide](./SETUP.md) - Environment configuration

## Changelog

### Version 1.0.0 (2024-01-15)

- Initial API release
- QR code generation endpoint
- Wine data models
