# User Guide - Wine Traceability Platform

## Introduction

Welcome to the Wine Traceability Platform. This guide will help you register and manage your winery and wine collections efficiently.

## Table of Contents

1. [Getting Started](#getting-started)
2. [User Registration](#user-registration)
3. [Winery Configuration](#winery-configuration)
4. [Wine Registration](#wine-registration)
5. [Public Explorer](#public-explorer)
6. [Control Panel](#control-panel)
7. [Frequently Asked Questions](#frequently-asked-questions)

## Getting Started

### What You Need

- A valid email account
- Your winery information
- Your wine data (collections)
- Images of your wines (optional but recommended)

### Recommended Workflow

1. **Sign up** or log in
2. **Configure your winery** with complete information
3. **Register your wines** one by one
4. **Publish wines** so they appear in the public explorer
5. **Manage your collection** from the control panel

## User Registration

### Create an Account

1. Go to the homepage
2. Click **"Sign Up"**
3. Complete the form:
   - **Email**: Your email address
   - **Password**: Minimum 6 characters (recommended: 8+ with uppercase, lowercase, and numbers)
4. Click **"Create Account"**
5. Verify your email if necessary (according to Firebase configuration)

### Log In

1. Go to the homepage
2. Click **"Log In"** or **"Login"**
3. Enter your email and password
4. Click **"Log In"**

### Recover Password

If you forgot your password:

1. Go to the login page
2. Click **"Forgot Password?"** (if available)
3. Enter your email
4. Check your email for the reset link

## Winery Configuration

### Access Winery Form

Once logged in:

1. Go to the **Control Panel** (main page after login)
2. Click **"Configure Winery"** or **"Register Winery"**
3. Or go directly to `/winery-form`

### General Information

**Basic Information:**

- **Winery Name**: Official name of your winery
- **Year Founded**: Year the winery was founded
- **Logo**: Logo image of your winery (format: JPG, PNG, WebP)

**Production Information:**

- **Number of Collections**: Number of wine collections you produce
- **Vineyard Surface**: In hectares
- **Bottles Produced per Year**: Total annual quantity
- **Grape Varieties**: Comma-separated list (e.g., "Tempranillo, Garnacha, Cabernet Sauvignon")
- **Certifications**: Select the EU certifications you have (PDO, PGI, etc.)

### Headquarters Location

The platform integrates Google Maps to select the location:

1. **Search Address**: Type an address in the search field
2. **Select on Map**: Click on the map to select precise coordinates
3. **Drag the Marker**: Adjust the marker position if needed
4. **Confirm**: The address and coordinates are saved automatically

### Winery Representative

Contact information for the representative:

- **Name**: Full name of the representative
- **Email**: Contact email
- **Phone**: Phone number

### Save and Update

1. Complete all required fields (marked with \*)
2. Click **"Save Winery"** or **"Update Winery"**
3. Wait for successful save confirmation
4. You can return at any time to update the information

## Wine Registration

### Access Wine Form

1. From the **Control Panel**, click **"Register New Wine"**
2. Or go directly to `/wine-form`

### Wine Information - Step 1: Basic Information

**Identifying Data:**

- **UPC Code**: Universal Product Code (required)
- **Collection Name**: Name of the wine collection
- **Country**: Country of origin (select from list)
- **Wine Type**: Select between "Still", "Sparkling", or "Fortified"
- **Bottle Size**: Select or enter (e.g., "750ml", "1.5L")
- **Wine Color**: "Red", "White", or "Rosé"

**Technical Information:**

- **Alcohol Level**: Alcohol percentage (ABV)
- **Residual Sugar**: Grams per liter
- **Controlled Designation of Origin**: PDO/PGI according to EU regulations

### Wine Information - Step 2: Ingredients

**Grapes and Varieties:**

1. Click **"Add Grape"**
2. Complete:
   - **Variety**: Name of the grape variety
   - **Percentage**: Percentage in the blend (0-100)
   - **Origin** (optional): Vineyard or region of origin
3. Repeat for all varieties
4. **Total must equal 100%**: The system validates that the sum equals 100%

**Additional Notes:**

- Additional information about the blend or ingredients

### Wine Information - Step 3: Image and Publication

**Wine Image:**

- **Upload Image**: Select a high-quality image of your wine
- **Supported Formats**: JPG, PNG, WebP
- **Recommended Size**: Minimum 800x800px
- **Recommendation**: Use professional images for better presentation

**Publication:**

- **Publish Wine**: Enable this option for the wine to appear in the public explorer
- **Draft**: Disable to keep the wine private (only visible to you)

### QR Code Generation

After saving the wine:

1. The system automatically generates a unique QR code
2. The QR code is uploaded to Firebase Storage
3. The QR code is displayed on the wine details page
4. You can download or print the QR code

**What is the QR code for?**

- Consumers can scan the code to see all traceability information
- Complies with EU traceability regulations
- Provides complete transparency to the consumer

### Edit Existing Wine

1. Go to the **Control Panel**
2. In the wine list, click on the wine you want to edit
3. Click **"Edit"**
4. Modify the necessary fields
5. Save the changes

## Public Explorer

### View Published Wines

The public explorer is available at `/explorer` and shows all published wines.

**Features:**

- **Filters**: Filter by country, type, color, etc.
- **Search**: Search by wine name or winery
- **Sorting**: Sort by date, name, etc.
- **Detailed View**: Click on a wine to see complete details

### Wine Details Page

Each published wine has a public page with:

- **Complete Information**: All wine data
- **Wine Image**: High-quality image
- **QR Code**: Scannable QR for traceability
- **Winery Information**: Data from the producing winery
- **Location Map**: Winery location on the map

## Control Panel

### Main Dashboard

From the control panel (`/home`) you can:

**Overview:**

- View your winery statistics
- View your recent wines
- Quickly access main functions

**Quick Actions:**

- **Register New Wine**: Wine registration form
- **Configure Winery**: Edit winery information
- **View Wines**: List of all your wines
- **Analytics**: View statistics and charts (if available)

### Wine Management

**Wine List:**

- View all your wines in a list
- Filter by status (published/draft)
- Search by name
- View quick details

**Operations:**

- **Edit**: Modify wine information
- **Publish/Unpublish**: Change public visibility
- **Delete**: Delete wine (with confirmation)

### Analytics

The analytics section (`/analytics`) provides:

- **Production Charts**: Visualization of your collections
- **Wine Statistics**: Number of wines by type, color, etc.
- **Trends**: Evolution of your collection

## Frequently Asked Questions

### Can I have multiple wineries?

Currently, each user can have one associated winery. If you need to manage multiple wineries, contact the administrator.

### How do I change my user information?

Your basic information (name, email) is synchronized with your Firebase account. You can update it from your user profile.

### Can I delete a wine after publishing it?

Yes, you can delete any wine from the control panel. Note that this will permanently delete it from the system.

### Are QR codes generated automatically?

Yes, QR codes are generated automatically when you save a wine. Each wine has a unique QR code that points to its public page.

### What information is required to register a wine?

Required fields:

- UPC Code
- Collection name
- Country
- Wine type
- Bottle size
- Wine color
- Alcohol level
- At least one grape variety with percentage
- The sum of grape percentages must equal 100%

### Can I update a wine after publishing it?

Yes, you can edit any wine at any time. Changes are reflected immediately on the public page.

### How does wine publication work?

- **Published**: The wine appears in the public explorer and is accessible via direct URL
- **Draft**: The wine is only visible to you in your control panel

### Is there a limit on the number of wines I can register?

There is no limit on the number of wines you can register. You can manage as many collections as you need.

### How do I get additional help?

For technical support or questions:

1. Review this documentation
2. Consult the developer guide
3. Contact the system administrator

## Best Practices

### For Wine Registration

1. **Quality Images**: Use professional, high-resolution images
2. **Complete Information**: Fill in all fields for better traceability
3. **Unique UPC**: Ensure each UPC code is unique
4. **Accurate Data**: Verify that grape percentages add up to exactly 100%
5. **Conscious Publication**: Only publish wines when you're sure of the information

### For Winery Management

1. **Updated Information**: Keep your winery information updated
2. **Precise Location**: Use the map to select the exact location
3. **Certifications**: Include all relevant EU certifications
4. **Contact**: Keep contact information updated

### Security

1. **Strong Password**: Use a secure and unique password
2. **Don't Share Access**: Don't share your account with other users
3. **Log Out**: Log out when using shared devices

---

**Last updated**: 2024

For more technical information, consult the [Developer Guide](./DEVELOPER_GUIDE.md).
