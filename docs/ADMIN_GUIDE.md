# Admin Guide - Wine Traceability Platform

## Introduction

This guide is intended for system administrators who need to manage users, wineries, and wines on the platform.

## Table of Contents

1. [Administrator Access](#administrator-access)
2. [Administration Panel](#administration-panel)
3. [User Management](#user-management)
4. [Winery Management](#winery-management)
5. [Wine Management](#wine-management)
6. [Statistics and Reports](#statistics-and-reports)
7. [Best Practices](#best-practices)

## Administrator Access

### Requirements

To access the administration panel, you need:

1. **User Account**: An account registered in the system
2. **Administrator Role**: Your profile must have the `admin` role assigned
3. **Authentication**: You must be authenticated in the system

### Assign Administrator Role

The administrator role is assigned manually in Firestore:

1. Access Firebase Console
2. Go to Firestore Database
3. Open the `users` collection
4. Find the user document
5. Edit the `role` field and change it to `"admin"`
6. Save the changes

**Note**: Only users with the `admin` role can assign administrator roles to other users.

### Verify Role

After logging in:

1. Go to `/admin/dashboard`
2. If you have access, you'll see the administration panel
3. If you don't have access, you'll be redirected to the user dashboard

## Administration Panel

### Main Dashboard

The administration dashboard (`/admin/dashboard`) provides:

**Main Metrics:**

- **Total Users**: Total number of registered users
- **Total Wineries**: Number of registered wineries
- **Total Wines**: Total number of wines in the system
- **Published Wines**: Number of publicly visible wines

**Recent Activity:**

- **Recent Users**: Last 5 registered users
- **Recent Wineries**: Last 5 updated wineries

**Quick Actions:**

- Direct links to user, winery, and wine management

### Navigation

The administration panel includes:

- **Dashboard**: System overview
- **Users**: User management (`/admin/users`)
- **Wineries**: Winery management (`/admin/wineries`)
- **Wines**: Wine management (`/admin/wines`)

## User Management

### View All Users

1. Go to `/admin/users`
2. You'll see a complete list of all registered users
3. The list shows:
   - Username
   - Email
   - Role (winery_owner or admin)
   - Registration date
   - Last access

### User Information

For each user you can see:

- **UID**: Firebase unique identifier
- **Email**: Email address
- **Name**: Display name
- **Role**: Role assigned in the system
- **Associated Winery**: Winery ID (if exists)
- **Creation Date**: When they registered
- **Last Access**: Last time they logged in

### Change User Role

To change a user's role:

1. **From Firebase Console** (recommended method):

   - Go to Firestore Database
   - Open the `users` collection
   - Find the user document
   - Edit the `role` field
   - Change to `"winery_owner"` or `"admin"`
   - Save the changes

2. **From the Application** (if implemented):
   - Go to `/admin/users`
   - Click on the user
   - Select "Change Role"
   - Select the new role
   - Confirm the change

### Delete User

**⚠️ Warning**: Deleting a user is a permanent action.

To delete a user:

1. Go to `/admin/users`
2. Locate the user
3. Click "Delete" (if available)
4. Confirm the deletion

**Note**: Deleting users from the interface may require additional implementation. Currently, it's recommended to do it from Firebase Console.

### User Statistics

In the dashboard you can see:

- Total users
- New users this week
- Active users (with recent login)
- Distribution by role

## Winery Management

### View All Wineries

1. Go to `/admin/wineries`
2. You'll see a list of all registered wineries
3. The list shows:
   - Winery name
   - Owner (user)
   - Country
   - Creation date
   - Last update date

### Winery Information

For each winery you can see:

- **General Information**: Name, year founded, logo
- **Production**: Surface area, bottles per year, collections
- **Location**: Address, GPS coordinates
- **Representative**: Contact information
- **Certifications**: EU certifications

### Edit Winery

As an administrator you can edit any winery:

1. Go to `/admin/wineries`
2. Click on the winery you want to edit
3. Modify the necessary fields
4. Save the changes

**Note**: Changes will affect the winery's public information.

### Delete Winery

**⚠️ Warning**: Deleting a winery will also delete all its associated wines.

To delete a winery:

1. Go to `/admin/wineries`
2. Locate the winery
3. Click "Delete"
4. Confirm the deletion
5. Review the associated wines that will also be deleted

### Winery Statistics

In the dashboard you can see:

- Total wineries
- Active wineries (updated in the last 30 days)
- Distribution by country
- Recent wineries

## Wine Management

### View All Wines

1. Go to `/admin/wines`
2. You'll see a list of all wines in the system
3. The list shows:
   - Collection name
   - Winery
   - Country
   - Type and color
   - Publication status
   - Creation date

### Wine Information

For each wine you can see:

- **Basic Information**: UPC, name, type, color, country
- **Technical Information**: Alcohol, residual sugar, designation
- **Ingredients**: Grape varieties and percentages
- **Media**: Wine image, QR code
- **Status**: Published or draft
- **Owner**: User who created the wine

### Edit Wine

As an administrator you can edit any wine:

1. Go to `/admin/wines`
2. Click on the wine you want to edit
3. Modify the necessary fields
4. Save the changes

**Note**: Changes will be reflected immediately on the public page if the wine is published.

### Publish/Unpublish Wine

You can change the publication status of any wine:

1. Go to `/admin/wines`
2. Locate the wine
3. Click "Publish" or "Unpublish"
4. The status updates immediately

### Delete Wine

**⚠️ Warning**: Deleting a wine is a permanent action.

To delete a wine:

1. Go to `/admin/wines`
2. Locate the wine
3. Click "Delete"
4. Confirm the deletion

**Note**: The QR code and image will also be deleted from Firebase Storage.

### Wine Statistics

In the dashboard you can see:

- Total wines
- Published wines vs drafts
- Distribution by type (Still, Sparkling, Fortified)
- Distribution by color (Red, White, Rosé)
- Distribution by country
- Recent wines

## Statistics and Reports

### Statistics Dashboard

The main dashboard shows:

**General Metrics:**

- Total users, wineries, and wines
- Growth trends
- Recent activity

**Charts and Visualizations:**

- User distribution by role
- Winery distribution by country
- Wine distribution by type and color
- Temporal trends

### Export Data

To export data:

1. **From Firebase Console**:

   - Go to Firestore Database
   - Select the desired collection
   - Use Firebase export function

2. **From the Application** (if implemented):
   - Go to the reports section
   - Select the data type
   - Click "Export"
   - Download the file (CSV, JSON, etc.)

### Custom Reports

To generate custom reports:

1. Access Firestore directly
2. Use custom queries
3. Export the results
4. Process the data as needed

## Best Practices

### User Management

1. **Verify Identity**: Before assigning administrator role, verify the user's identity
2. **Audit**: Keep records of role changes
3. **Careful Deletion**: Only delete users after verifying they have no critical data
4. **Communication**: Notify users about important changes

### Winery Management

1. **Data Validation**: Verify that winery information is correct
2. **Precise Location**: Ensure GPS coordinates are accurate
3. **Certifications**: Verify that certifications are valid
4. **Deletion**: Consider the consequences before deleting wineries

### Wine Management

1. **UPC Validation**: Verify that UPC codes are unique and valid
2. **Data Consistency**: Ensure grape percentages are correct
3. **Publication**: Review content before publishing wines
4. **Moderation**: Regularly review published wines to maintain quality

### Security

1. **Limited Access**: Only assign administrator role to trusted users
2. **Audit**: Regularly review changes made
3. **Backups**: Ensure regular backups of Firestore
4. **Security Rules**: Verify that Firestore rules are correct

### Troubleshooting

1. **Blocked Users**: Verify authentication status in Firebase Console
2. **Incorrect Data**: Correct data directly from the administration panel
3. **Publication Problems**: Verify `isPublished` status in Firestore
4. **QR Codes**: Regenerate QR codes if necessary from the API

### Communication

1. **Notifications**: Notify users about important changes
2. **Documentation**: Keep documentation updated for processes
3. **Support**: Provide technical support to users when necessary

## Advanced Features

### Bulk Modification

To perform bulk changes:

1. Use Firebase Console for queries
2. Or use custom scripts (see `scripts/` directory)
3. Run migrations when necessary

### Data Migrations

To migrate data:

1. Review scripts in `scripts/`
2. Run migrations in development environment first
3. Verify the results
4. Run in production

**Example**: The `migrate-wines-ownerUserId.js` script migrates wine data.

### Firebase Admin SDK Integration

For advanced features, you can use Firebase Admin SDK:

```typescript
import { adminDb } from "@/lib/firebase/admin";

// Example: Change user role
await adminDb.collection("users").doc(userId).update({
  role: "admin",
});
```

## Troubleshooting

### User Cannot Access

1. Verify that the user has `admin` role in Firestore
2. Verify that the user is authenticated
3. Review Firestore rules
4. Check browser console for errors

### Data Not Updating

1. Verify Firestore permissions
2. Review security rules
3. Verify Firebase connection
4. Review console logs

### Incorrect Statistics

1. Clear browser cache
2. Verify that data in Firestore is correct
3. Reload the page
4. Verify calculations in the code

---

**Last updated**: 2024

For more technical information, consult the [Developer Guide](./DEVELOPER_GUIDE.md) and the [Architecture Documentation](./ARCHITECTURE.md).
